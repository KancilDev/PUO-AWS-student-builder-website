const { mkdirSync, copyFileSync, cpSync } = require('node:fs');

// The Three.js bundle is checked in. Only ship the static site.
mkdirSync('dist', { recursive: true });
copyFileSync('index.html', 'dist/index.html');
cpSync('assets', 'dist/assets', {
  recursive: true,
  filter: source => !/(ask\.js|cloud-drift\.mp3)$/.test(source)
});
