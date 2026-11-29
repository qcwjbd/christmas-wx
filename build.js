const fs = require('fs');
const path = require('path');

const root = __dirname;
const template = fs.readFileSync(path.join(root, 'canvas-reproduction.html'), 'utf8');
const font = fs.readFileSync(path.join(root, 'great-vibes.woff2')).toString('base64');
const music = fs.readFileSync(path.join(root, 'jingle-pop.mp3')).toString('base64');
const output = template
  .replace('__FONT_DATA__', 'data:font/woff2;base64,' + font)
  .replace('__MUSIC_DATA__', 'data:audio/mpeg;base64,' + music);

if (output.includes('__FONT_DATA__') || output.includes('__MUSIC_DATA__')) {
  console.error('placeholder not replaced');
  process.exit(1);
}

fs.writeFileSync(path.join(root, 'index.html'), output);
fs.writeFileSync('F:/小猪/圣诞树.html', output);
console.log('index.html ' + (output.length / 1024).toFixed(0) + 'KB');
