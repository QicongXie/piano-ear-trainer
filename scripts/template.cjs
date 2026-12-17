// Expand the same local, literal Jinja includes for Node tests and the static build.
// All deployment paths use templates/index.html as the source of truth.
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..', 'templates');
module.exports = function readTemplate(filename = path.join(root, 'index.html')) {
    return fs.readFileSync(filename, 'utf8').replace(
        /\{% include 'practice\/([a-z-]+\.(?:js|css|html))' %\}/g,
        (_, file) => fs.readFileSync(path.join(root, 'practice', file), 'utf8').trimEnd());
};
