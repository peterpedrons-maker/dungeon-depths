import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Servido em https://<user>.github.io/dungeon-depths/vila-do-forno/ no GitHub Pages (o deploy faz o build de toda pasta em apps/).
// Para uma página solta, que abre de qualquer pasta: `npm run build:pagina` (= `npm run build -- --base=./`).
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/dungeon-depths/vila-do-forno/' : '/',
  server: { port: 5198 },
  plugins: [react()],
}));
