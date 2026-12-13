param(
    [ValidateSet("web", "android")]
    [string]$Mode = "web"
)

$root = $PSScriptRoot

# Ensure Android SDK tools (adb, emulator) are on PATH
$sdkPath = if ($env:ANDROID_HOME) { $env:ANDROID_HOME } else { "$env:LOCALAPPDATA\Android\Sdk" }
if (Test-Path $sdkPath) {
    $env:PATH = "$sdkPath\platform-tools;$sdkPath\emulator;$env:PATH"
}

# 1. Start Oracle Database services
Get-Service *Oracle* -ErrorAction SilentlyContinue | Start-Service -ErrorAction SilentlyContinue

# 2. Clean up any existing processes on ports 5000 and 3000
Get-Process -Name "MovieWatchlistApi" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | ForEach-Object {
    Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue
}

# 3. Launch hardened ASP.NET Core Web API (port 5000)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\MovieWatchlistApi'; Remove-Item Env:MSBuildSDKsPath, Env:MSBUILD_EXE_PATH, Env:DOTNET_MSBUILD_SDK_RESOLVER_CLI_DIR, Env:DOTNET_ADDITIONAL_DEPS -ErrorAction SilentlyContinue; dotnet run -p:CustomAfterMicrosoftCommonTargets=''"

# 4. Wait until API (port 5000) is actively listening (up to 30 seconds)
Write-Host "Waiting for ASP.NET Core API (port 5000) and Oracle bootstrap to finish..."
$apiReady = $false
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    $tcp5000 = Test-NetConnection -ComputerName "localhost" -Port 5000 -WarningAction SilentlyContinue
    if ($tcp5000.TcpTestSucceeded) {
        $apiReady = $true
        break
    }
}

if (-not $apiReady) {
    Write-Warning "API on port 5000 did not respond within 30 seconds. Check the API PowerShell window for errors."
}

if ($Mode -eq "android") {
    # Map short drive M: to bypass Windows 260-char CMake/Ninja path limit during Android C++ build
    subst M: /D 2>$null | Out-Null
    subst M: "$root"

    if (Get-Command adb -ErrorAction SilentlyContinue) {
        adb reverse tcp:5000 tcp:5000 2>$null | Out-Null
    }
    Set-Location "M:\MovieWatchlistApp"
    npx react-native run-android
} else {
    # 5. Launch Vite Web Server bound explicitly to localhost:3000
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\MovieWatchlistApp'; npx vite --port 3000 --host localhost"

    # 6. Wait until port 3000 is actively accepting connections (up to 25 seconds) before opening Chrome
    Write-Host "Waiting for Web App (localhost:3000) to finish starting..."
    $webReady = $false
    for ($i = 0; $i -lt 25; $i++) {
        Start-Sleep -Seconds 1
        $tcp3000 = Test-NetConnection -ComputerName "localhost" -Port 3000 -WarningAction SilentlyContinue
        if ($tcp3000.TcpTestSucceeded) {
            $webReady = $true
            break
        }
    }

    if ($webReady) {
        Start-Process "http://localhost:3000"
    } else {
        Write-Warning "Port 3000 did not respond within 25 seconds. Check the Vite PowerShell window for errors."
    }
}
