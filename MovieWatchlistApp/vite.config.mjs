import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const rnWebNativeShim = {
  name: 'rn-web-native-shim',
  resolveId(id) {
    if (id.includes('codegenNativeComponent')) {
      return '\0codegenNativeComponent';
    }
  },
  load(id) {
    if (id === '\0codegenNativeComponent') {
      return 'export default function codegenNativeComponent() { return null; }';
    }
  },
};

export default defineConfig({
  plugins: [rnWebNativeShim, react()],
  define: {
    global: 'window',
    __DEV__: true,
  },
  resolve: {
    alias: [
      {
        find: /^react-native$/,
        replacement: path.resolve(__dirname, 'node_modules/react-native-web/dist/index.js'),
      },
    ],
  },
  optimizeDeps: {
    rolldownOptions: {
      plugins: [rnWebNativeShim],
    },
  },
});
