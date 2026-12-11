// The shipped client stores string literals in a javascript-obfuscator table:
// UTF-8 bytes, base64 with a lowercase-first alphabet, no padding.
// encodeLiteral() yields the table entry for a string so the server can swap literals when serving JS.
function encodeLiteral(text) {
  return Buffer.from(text, 'utf8')
    .toString('base64')
    .replace(/=+$/, '')
    .replace(/[A-Za-z]/g, (letter) =>
      letter === letter.toUpperCase() ? letter.toLowerCase() : letter.toUpperCase(),
    );
}
module.exports = { encodeLiteral };
