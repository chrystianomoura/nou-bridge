import { cloudflare } from '@cloudflare/vite-plugin'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// O plugin da Cloudflare roda o Worker (API) junto com o site no `npm run dev`,
// do mesmo jeito que vai funcionar em produção: um Worker só serve os dois.
export default defineConfig({
  plugins: [react(), tailwindcss(), cloudflare()],
})
