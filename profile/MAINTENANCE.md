# Maintaining the animated profile

- Edit `config.json` to update biographical text, toolkit labels, projects, and links.
- `npm run render` regenerates both SVG themes, README.md, and preview.html (Node.js 22+; no packages).
- Open `profile/preview.html` locally to compare both themes. `npm test` validates card generation.
- The **Profile cards** workflow runs daily, on manual dispatch and when source configuration changes.
- It fetches public GitHub data via GraphQL using the built-in token. GitHub may limit contribution data to what the token can see. If GraphQL is unavailable, the renderer uses verified public REST search totals and the visible contribution calendar. A failed fetch does not replace the previously published cards.
- Counts are for the rolling year (commits, PRs, issues; fallback uses public search totals); stars and repositories are public owned repositories; language percentages aggregate public non-fork code excluding the profile repo itself.
- A dash indicates unavailable statistics, not zero. The custom portrait is a pixelized copy of the public GitHub avatar, stored as 40 rows in config.json. It is not fetched each day.
- The former README is retained unchanged in `README.previous.md` (also in Git history).
- GitHub may cache SVGs. CSS animation support depends on the image renderer/browser; the finished card is the default and reduced-motion view.

Toolkit brand glyphs are embedded from [Simple Icons 14.15.0](https://github.com/simple-icons/simple-icons/tree/14.15.0) (CC0); remaining tiles use custom generic line symbols. Brand names and logos belong to their respective owners.
