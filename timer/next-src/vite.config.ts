import { defineConfig, type Plugin } from 'vite';
import { offline } from './tools/offline.ts';

const PHONE_TEXT = 'A countdown timer in soft 3D. Great doors open into a hall of stained glass, and every window leads into one of eight worlds: badgers build a castle stone by stone, thieves carry off the gold of a sleeping dragon that wakes at zero, a diving bell sinks to a leviathan of stone that rises into the moonlight, a mouse family eats its larder empty and goes to bed, two lovers meet on a bridge of magpies, a keeper grows old beside a star until it is born again, '
  + 'a lone fighter brings down a colossus of the storm, or a song frees a winged war machine from a crystal. '
  + 'Choose 1 to 90 minutes, press Start, pause or hold the house to leave. This test version also shows how smoothly it runs.';

/** The test page for a real phone: with the frame rate readout, without the service worker, which its host does not allow. */
const phonePage: Plugin = {
  name: 'phone-page',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { name: 'claude:search', content: PHONE_TEXT }, injectTo: 'head' }],
};

export default defineConfig(({ mode }) => ({
  base: './',                 // the app is served from a subfolder of bobbylo.dk
  plugins: [mode === 'phone' ? phonePage : offline('tools/sw.js')],
  build: {
    outDir: mode === 'phone' ? 'dist-phone' : 'dist',       // tools/place.ts brings it to where the site serves it
    emptyOutDir: true,        // the folder only ever holds build output
    target: 'es2022',
    chunkSizeWarningLimit: 750,       // three.js is most of it, then the music and rules of eight worlds and the hall; 201 KB when compressed
  },
}));
