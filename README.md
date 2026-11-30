# favr-eu.com

Static site (8 languages) with Vercel Functions in `api/`.

## Editing the pages

The language pages `<lang>/index.html` are **generated**. Do not edit them directly.

- Text per language: `src/i18n/<lang>.json`
- Layout, styles and scripts (shared by all languages): `src/template.html`
- Build: `node scripts/build.mjs` (Node 18+, no dependencies), then commit the generated files too.
- Check before committing: `node scripts/build.mjs --check`

Placeholders in the template: `{{key}}` comes from the language file, `{{@lang}}`, `{{@canonical}}`,
`{{@sel.xx}}` and `{{@jsonld}}` are filled in by the build script.

Note: the language switcher on the page also has its own copy of the texts inside the scripts in
`src/template.html` (objects such as `translations`, `waitCopy`, `newCopy`). When you change a text that
the switcher uses, change it in both places.
