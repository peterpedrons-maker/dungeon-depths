import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Servido em https://<user>.github.io/dungeon-depths/contaveis/ no GitHub Pages (o deploy faz o build de toda pasta em apps/).
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/dungeon-depths/contaveis/' : '/',
  server: { port: 5197 },
  plugins: [react()],
}));
