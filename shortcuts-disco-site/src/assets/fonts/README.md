# Site fonts

National Park (headings and keycap legends), Geist (text) and Geist Mono are variable, Latin-subset WOFF2 files, self-hosted through `next/font/local` so a build never depends on a font service. All three are distributed under the SIL Open Font License; the license text is in `OFL.txt`.

- National Park: Copyright 2024 The National Park Project Authors (https://github.com/benhoepner/National-Park)
- Geist: Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font)
- Geist Mono: Copyright 2024 The Geist Project Authors (https://github.com/vercel/geist-font.git)

Taken from the `@fontsource-variable` 5.3.1 npm packages. SHA-256:

- NationalPark-latin.woff2: `5c18a0c3a56045b5b2335a496b6ab860db066c2126576a02b6ac26cd84e00834`
- Geist-latin.woff2: `19f9c92546aa300c312235e3125af1b81394d8db9a4bc4a425cd5b641d2d54e1`
- GeistMono-latin.woff2: `684ad5b531f81d43c1e8c7038262d5db7cdc1f68006e04d6c7769efa8d33c8cc`

# Key symbols

KeySymbols.woff2 holds only the symbols on keys: ⌘ ⌃ ⌥ ⇧ ⇪ ⌫ ⇥ ⎋ ↩ ← → ↑ ↓. It is a subset of Inter 4.1 (Copyright 2016 The Inter Project Authors, https://github.com/rsms/inter) at weight 600 and optical size 20, made with `subset-font` from the `inter-ui` 4.1.1 npm package, under the SIL Open Font License. When a key gets a new symbol, add it here too; a test checks this.

- KeySymbols.woff2: `b4c04f56097c84d2682f2744b448f7a172771fcd70967d79712800cdb09f8bf6`

# Social-card fonts

Noto Sans Regular/Bold, Noto Sans Symbols Regular, Noto Sans Symbols 2 Regular, and Noto Sans Math Regular are distributed under the SIL Open Font License in `OFL.txt`. Downloaded from the [Noto font repository](https://github.com/notofonts/noto-fonts/tree/main/hinted/ttf) on 2026-09-07. Build-time rendering loads these local bytes only.

SHA-256:

- NotoSans-Regular.ttf: `b85c38ecea8a7cfb39c24e395a4007474fa5a4fc864f6ee33309eb4948d232d5`
- NotoSans-Bold.ttf: `c976e4b1b99edc88775377fcc21692ca4bfa46b6d6ca6522bfda505b28ff9d6a`
- NotoSansSymbols2-Regular.ttf: `630846d528dbe4c4981370a4d0a9475a1fd1491a129bb411f8e157cdb5de13c6`

- NotoSansSymbols-Regular.ttf: `8f02f31959bbdf6061547a188248e13f84dc5fdd940326ec494675f453f072bb`

- NotoSansMath-Regular.ttf: `80b61fd613d3519197e64fff6f7e71fdc7f3e6526440ea4115b554ef7fd59af7`
