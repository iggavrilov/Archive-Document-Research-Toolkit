# Third-party notices

Original project code is licensed under MIT; see [LICENSE](LICENSE). Dependencies retain their own terms. This inventory covers all 45 package entries in `package-lock.json`, including optional platform packages, using the SPDX identifiers recorded in the lockfile. It does not include separately installed OCR traineddata or user-installed Ollama models.

| Package | Version | License |
|---|---:|---|
| `@emnapi/runtime` | 1.11.3 | MIT |
| `@img/colour` | 1.1.0 | MIT |
| `@img/sharp-darwin-arm64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-darwin-x64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-freebsd-wasm32` | 0.35.6 | Apache-2.0 |
| `@img/sharp-libvips-darwin-arm64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-darwin-x64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-arm` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-arm64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-ppc64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-riscv64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-s390x` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-x64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linuxmusl-arm64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linuxmusl-x64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-linux-arm` | 0.35.6 | Apache-2.0 |
| `@img/sharp-linux-arm64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-linux-ppc64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-linux-riscv64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-linux-s390x` | 0.35.6 | Apache-2.0 |
| `@img/sharp-linux-x64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-linuxmusl-arm64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-linuxmusl-x64` | 0.35.6 | Apache-2.0 |
| `@img/sharp-wasm32` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later AND MIT |
| `@img/sharp-webcontainers-wasm32` | 0.35.6 | Apache-2.0 |
| `@img/sharp-win32-arm64` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later |
| `@img/sharp-win32-ia32` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later |
| `@img/sharp-win32-x64` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later |
| `bmp-js` | 0.1.0 | MIT |
| `detect-libc` | 2.1.2 | Apache-2.0 |
| `idb-keyval` | 6.3.0 | Apache-2.0 |
| `is-url` | 1.2.4 | MIT |
| `node-fetch` | 2.7.0 | MIT |
| `opencollective-postinstall` | 2.0.3 | MIT |
| `regenerator-runtime` | 0.13.11 | MIT |
| `semver` | 7.8.6 | ISC |
| `sharp` | 0.35.6 | Apache-2.0 |
| `tesseract.js` | 6.0.1 | Apache-2.0 |
| `tesseract.js-core` | 6.1.2 | Apache-2.0 |
| `tr46` | 0.0.3 | MIT |
| `tslib` | 2.9.1 | 0BSD |
| `wasm-feature-detect` | 1.10.1 | Apache-2.0 |
| `webidl-conversions` | 3.0.1 | BSD-2-Clause |
| `whatwg-url` | 5.0.0 | MIT |
| `zlibjs` | 0.3.1 | MIT |

Sharp's platform packages include LGPL-3.0-or-later components, including the libvips packages. Upstream npm package archives include license files. Anyone redistributing those binaries should follow the applicable upstream license terms and include required notices. This repository does not commit `node_modules` or binary dependencies; `npm ci` obtains packages according to `package-lock.json`.

See each package's `package.json` and included license files under `node_modules` after installation. This inventory is not legal advice.
