// Where the server reads its files from. Every other module takes a directory from here or is given one.
const path = require('node:path');

const ROOT = path.resolve(__dirname, '../..');

module.exports = {
  ROOT,
  // The mirrored client: its CDN and its web host.
  CDN: path.join(ROOT, 'client/cdn-mct.tepaylink.vn/h5'),
  WEB: path.join(ROOT, 'client/h5.mongchiton.vn'),
  // The generated, readable copy of the client's JS (docs/CLIENT-CHUNKS.md).
  READABLE_CLIENT: path.join(ROOT, 'client-readable'),
  WORLD_DATA: path.join(ROOT, 'resolved-data'),
  REGISTER_PAGE: path.join(ROOT, 'server/public/dang-ky.html'),
  RESOURCE_KEY: path.join(ROOT, 'server/config/resources.json'),
  STATE_FILE: process.env.STATE_FILE || path.join(ROOT, 'server/storage/state.json'),
};
