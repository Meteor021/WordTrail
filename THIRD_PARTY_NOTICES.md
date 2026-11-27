# Third-party notices

## ECDICT

The bundled offline dictionary (`data/dict.json`) is derived from ECDICT.

Source: https://github.com/skywind3000/ECDICT

```
MIT License

Copyright (c) 2025 Linwei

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

## GitHub CLI

The portable Windows build may bundle `resources/github/gh.exe`.

Source: https://github.com/cli/cli

```
MIT License

Copyright (c) 2019 GitHub Inc.
```

The full license text is kept at `resources/github/LICENSE` and is copied into
the portable package unchanged.

## CMU Pronouncing Dictionary

The pronunciation data in `data/cmudict.dict` is derived from the CMU
Pronouncing Dictionary.

Copyright (C) 1993-2015 Carnegie Mellon University. All rights reserved.
The full BSD-style license text is kept at `data/cmudict-LICENSE.txt`.

## Electron / Chromium

Packaged Windows builds include the Electron runtime and Chromium. Their license
files are distributed with the runtime as `LICENSE` and `LICENSES.chromium.html`.

## Online services

- Chinese Wiktionary (`zh.wiktionary.org`) supplies excerpts from English entries.
  WordTrail links the entry revision and the CC BY-SA 4.0 license and groups the extracted senses by part of speech.
- Tatoeba (`api.tatoeba.org`) supplies example sentences with CC BY 2.0 FR or CC0 1.0 licenses.
  Each retained sentence or translation includes its source ID, contributor and license.
- MyMemory public translation API (`api.mymemory.translated.net`) is used as a
  sentence-translation fallback.

These services are accessed at runtime and are not bundled. Their availability,
rate limits and terms are controlled by their respective providers.
