# Wolf Harrold: Tools And Builds

The home page for wolfharrold.com. It shows a grid of cards. Each card opens one build.

Look: Phosphor DragonFruit (Aqua by day, Launch at night). Words: ASD-100. UI: HCD-100.
Light: one key light at the top left. Gloss shapes come from the DragonFruit light tools.

## Files

| File | What It Does |
|---|---|
| `index.html` | The page |
| `css/site.css` | The look |
| `js/builds.js` | The list of builds. Edit this file to add or hide a card. |
| `js/site.js` | Draws the cards and the icons |
| `fonts/` | Source Sans 3 and Fira Sans (SIL Open Font Licence), kept on the site so no font service sees visitors |
| `robots.txt`, `<meta name="robots">` | Ask search engines not to list the site |
| `CNAME` | Tells GitHub Pages to use wolfharrold.com |
| `404.html` | The "Page Not Found" page |
| `den/` | The 3D room (the Wolf Den), the first card |
| `builds/` | Copies of builds that were only on claude.ai, with names and work items taken out |

## After You Change The Look Or The Code

Phones keep old copies of `css/site.css` and the `js` files. When you change one of them, raise the number after `?v=` in `index.html` (for example `?v=2` to `?v=3`). Then every phone gets the new file.

## Add A Build

1. Open `js/builds.js`.
2. Copy one block.
3. Change `id`, `title`, `line`, `tag`, `url`, `tone` and `icon`.
4. Set `live: true` to show the card.

## Put It On wolfharrold.com (Not Done Yet)

1. Make the repo `WolfHarrold.github.io` public (Settings > General > Danger Zone > Change visibility).
2. The files are already in the root of the repo.
3. In the repo, open Settings > Pages. Set the source to the `main` branch, root folder.
4. In Settings > Pages > Custom domain, type `wolfharrold.com`.
5. In Tailor Brands, set the DNS records for wolfharrold.com:
   - 4 `A` records for `@`: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
   - 1 `CNAME` record for `www`: `wolfharrold.github.io`
6. Wait for the DNS check to pass. Then tick "Enforce HTTPS".

Note: when the user site has a custom domain, GitHub moves the project sites too.
For example, `wolfharrold.github.io/Apollo-XI/` then opens at `wolfharrold.com/Apollo-XI/`.
