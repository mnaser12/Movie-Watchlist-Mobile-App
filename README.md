# Movie Watchlist React Native Mobile Application

A cross platform **Movie Watchlist Mobile Application** built with **React Native (TypeScript)** for **Android** (with optional web preview support), backed by an **ASP.NET Core Web API** and an **Oracle Database** powered by **PL SQL stored procedures**.

---

## Mobile Architecture

```
[ React Native Mobile App (Android) ]
               |  Axios (REST JSON)
               v
[ ASP.NET Core Web API (.NET) ]
               |  ODP.NET (Oracle.ManagedDataAccess.Core)
               v
[ Oracle Database MOVIE_PACKAGE (PL SQL) and MOVIES Table ]
```

### Mobile and Full Stack Highlights
* **Four Screen Native Navigation Flow:** Built with React Navigation and native stack transitions across **Movies List** (FlatList), **Add Movie**, **Movie Details**, and **Edit Movie** screens.
* **Typed Axios API Layer:** Centralized HTTP client in the services folder with platform aware base URL routing (10.0.2.2 for Android Emulator, adb reverse for physical USB devices), request timeouts, and structured error handling.
* **Form Validation and UX Feedback:** Controlled TextInput fields with client side validation for title, genre, director, release year, and watch status (To Watch or Watched), paired with user facing success and error alerts.
* **Oracle PL SQL Stored Procedures (MOVIE_PACKAGE):** Executes GET_ALL_MOVIES, GET_MOVIE_BY_ID, ADD_MOVIE, UPDATE_MOVIE, and DELETE_MOVIE via parameterized OracleCommand calls in ASP.NET Core.
* **Automated Android Build and Launch:** Includes a PowerShell launcher that automates API startup, Oracle schema bootstrap, Windows path length handling, and Android deployment.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Mobile App** | React Native, TypeScript, React Navigation, Axios, FlatList, TextInput |
| **Backend API** | C#, ASP.NET Core Web API, ODP.NET (Oracle.ManagedDataAccess.Core) |
| **Database** | Oracle Database, SQL, PL SQL Packages and Stored Procedures |
| **Android and Tooling** | Gradle, Android SDK, ADB, PowerShell Automation |

---

## API Endpoints

| Method | Endpoint | PL SQL Procedure | Description |
| :--- | :--- | :--- | :--- |
| GET | /api/movies | MOVIE_PACKAGE.GET_ALL_MOVIES | Fetch all watchlist entries |
| GET | /api/movies/{id} | MOVIE_PACKAGE.GET_MOVIE_BY_ID | Fetch full details for a single movie |
| POST | /api/movies | MOVIE_PACKAGE.ADD_MOVIE | Add a new movie to the watchlist |
| PUT | /api/movies/{id} | MOVIE_PACKAGE.UPDATE_MOVIE | Update movie details or watch status |
| DELETE | /api/movies/{id} | MOVIE_PACKAGE.DELETE_MOVIE | Remove a movie from the watchlist |

---

## Running the Mobile App Locally

### 1. Configure Oracle Connection
```powershell
Copy-Item MovieWatchlistApi\appsettings.Example.json MovieWatchlistApi\appsettings.json
```
Update appsettings.json inside MovieWatchlistApi with your local Oracle connection string.

### 2. Install Mobile Dependencies
```powershell
Set-Location MovieWatchlistApp
npm install
Set-Location ..
```

### 3. Launch API and Android App
Start an Android Emulator (or connect an Android device with USB debugging enabled), then run:
```powershell
.\start-all.ps1 -Mode android
```

*(Optional web browser preview is also supported via start-all.ps1.)*

---

## App Screenshots and CRUD Flows

* **Screenshots folder** — Captures of all four mobile screens (Movies List, Add Movie, Movie Details, Edit Movie).
* **CRUD Operations folder** — Step by step captures demonstrating Create, Read, Update, and Delete operations synced with Oracle Database.
