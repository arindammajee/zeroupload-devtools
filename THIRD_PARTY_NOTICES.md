# Third-party notices

ZeroUpload is MIT licensed. Copyright (c) 2026 Arindam Majee. See `LICENSE`.

The pieces below are not part of that copyright. They stay under their own terms.

## Myers diff

`src/lib/diff/myers.ts` is adapted from `src/lib/myers.ts` in the public project [Anshs-12/toolspace](https://github.com/Anshs-12/toolspace).

```
Copyright (c) 2026 anshx12

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

The algorithm itself is described by Eugene W. Myers, “An O(ND) Difference Algorithm and Its Variations,” Algorithmica, 1986.

Page copy, layout, and visual design of this site are original. They are not taken from Toolspace.

## Dependencies used as libraries, not copied source

- [qrcode](https://github.com/soldair/node-qrcode) — MIT. Draws QR symbols in the browser.
- [@duckdb/duckdb-wasm](https://github.com/duckdb/duckdb-wasm) — MIT. Loaded from jsDelivr the first time the SQL tool runs, because the WASM binary is larger than Cloudflare Pages allows for a single file. The CSV is not sent with that request.
- [GoatCounter count.js](https://www.goatcounter.com/) — ISC. Loaded from `https://gc.zgo.at/count.js` to count anonymous page views. It is not vendored. The request sends the page path only.
- [Fraunces](https://github.com/undercasetype/Fraunces) and [Source Sans 3](https://github.com/adobe-fonts/source-sans), via Fontsource — SIL Open Font License 1.1.

Other packages in `package.json` are development or runtime dependencies under their own licenses.
