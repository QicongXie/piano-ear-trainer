// Generate a single-file version for offline use. Keep the 180 MP3s out of the Git diff.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..', 'docs');
const into = process.argv[2];
if (!into || !into.endsWith('.html') || path.resolve(into) === path.join(root, 'index.html')) {
    throw new Error('Usage: node scripts/standalone.cjs path/to/offline.html');
}
const sounds = Object.create(null);
for (const name of fs.readdirSync(path.join(root, 'samples'))) {
    if (/_(pp|p|mp|mf|f|ff)\.mp3$/.test(name)) {
        sounds['samples/' + name] = fs.readFileSync(path.join(root, 'samples', name)).toString('base64');
    }
}
if (Object.keys(sounds).length !== 180) throw Error('Expected 30 samples for each of 6 velocities');
const src = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const anchor = 'const embeddedSamples = null;';
if (!src.includes(anchor)) throw Error('First run node build-docs.js');
fs.writeFileSync(into, src.replace(anchor, () => 'const embeddedSamples = ' + JSON.stringify(sounds) + ';'));
