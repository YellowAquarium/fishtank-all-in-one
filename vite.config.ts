import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';
import path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      'react/jsx-runtime': path.resolve(__dirname, 'src/types/react.ts'),
      'react': path.resolve(__dirname, 'src/types/react.ts'),
    },
  },
  esbuild: {
    jsx: 'automatic',
    jsxImportSource: 'react',
    keepNames: true,
  },
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/main.ts'),
      formats: ['iife'],
      name: 'SubwayMod',
      fileName: () => 'index.js',
    },
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    minify: false,
    rollupOptions: {
      output: {
        entryFileNames: 'index.js',
      },
    },
  },
  plugins: [
    viteStaticCopy({
      targets: [
        { src: 'manifest.json', dest: '.' },
        { src: 'README.md', dest: '.' },
        { src: 'LICENSE', dest: '.' },
        // Open Overlay proxy and launchers sit next to index.js so the launchers find proxy.js and manifest.json.
        { src: 'proxy/proxy.js', dest: '.' },
        { src: 'proxy/disk-cache.js', dest: '.' },
        { src: 'proxy/mlt-convert.js', dest: '.' },
        { src: 'proxy/.env.example', dest: '.' },
        { src: 'proxy/start-proxy-windows.cmd', dest: '.' },
        { src: 'proxy/start-proxy-macos.command', dest: '.' },
        { src: 'proxy/start-proxy-linux.sh', dest: '.' },
        { src: 'proxy/start-with-game.vbs', dest: '.' },
        { src: 'proxy/start-with-game.sh', dest: '.' },
        { src: 'proxy/start-with-game.command', dest: '.' },
        // Windows apps that work on saves outside the game; the game ignores this folder.
        { src: 'tools/Metro Savefile Doctor/*', dest: 'tools/Metro Savefile Doctor' },
        { src: 'tools/Line Tracer/*', dest: 'tools/Line Tracer' },
        // engine/node.exe is not in the repo (87 MB); it is copied from a local copy of the Line Tracer release when present.
        { src: 'tools/Line Tracer/engine/*', dest: 'tools/Line Tracer/engine' },
      ],
    }),
  ],
});
