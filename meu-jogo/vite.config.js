import { defineConfig } from "vite";

// base "./" deixa o build com caminhos relativos, permitindo abrir o
// dist/index.html direto do disco (file://) ou em qualquer subpasta.
export default defineConfig({
  base: "./",
  server: {
    open: true,
  },
});
