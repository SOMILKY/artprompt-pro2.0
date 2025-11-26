import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  define: {
    // Correctly stringify the process.env.API_KEY for Vercel injection
    'process.env.API_KEY': JSON.stringify(process.env.API_KEY)
  }
});