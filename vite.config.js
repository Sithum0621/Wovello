import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Vercel stores the public Supabase keys as NEXT_PUBLIC_*. Vite only exposes VITE_ by default.
  envPrefix: ['VITE_', 'NEXT_PUBLIC_'],
})
