# R51-T030 evidence

This directory records the Hill cipher key-matrix regression check.

- Node: `v26.13.0`
- npm: `11.20.0`
- Focused command: `npm test -- --runInBand src/algorithms/cryptography/hill-cipher/_test_/hillCipher.test.js`
- The focused Hill cipher tests passed.
- A temporary-copy mutant changed `keyStringIndex += 1` to `keyStringIndex += 0`; the zero-containing matrix regression test detected the incorrect ciphertext (`AA` instead of `CI`).
- Full command: `npm test -- --runInBand`
- Full-suite Jest test summary: `590 passed, 590`

See the adjacent `.txt` files for captured command output and `results.json` for fixture details.
