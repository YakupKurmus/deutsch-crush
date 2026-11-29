
import { defineConfig } from 'vite';

export default defineConfig({
  base: '/deutsch-crush/',
  server: {
    host: '0.0.0.0',
    allowedHosts: [
      'warm-baboons-retire.loca.lt',
      'ugly-cheetah-42.loca.lt'
    ],
    hmr: { clientPort: 443 },
  },
});
