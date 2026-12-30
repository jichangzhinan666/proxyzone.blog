import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://proxyzone.blog',
  trailingSlash: 'always',
  output: 'static',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  devToolbar: { enabled: false },
  server: { port: 4417 },
});
