# Glossary

The domain language metatron speaks. README.md is the prose; this file names
the seams. Use these terms exactly — they are what future architecture
reviews should build on.

- **finding** — an observation a rule made about the tree:
  `{ id, tone, title, detail, items, instances }`. Tone is warn, note, or
  good. Aggregate findings carry `gate: false` and never become violations.
- **violation** — one instance of a warn finding, fingerprinted
  `rule|from|to`, so `baseline` can accept it and `check` can catch a new
  one — including a swap, one violation fixed and another introduced.
- **instances** — a finding's structured `{ from, to }` pairs. `from` is
  always a path in the tree; `to` is a path, a pattern, or a `VERB url`
  depending on the rule, so attribution reads `from` only. A finding
  without instances is aggregate, and is attributed nowhere.
- **attribution** — placing a finding on the modules and files its
  instances name, structurally, at build time (`attribute()` in
  src/build.js). Views read attribution; they never parse display strings.
- **lens** — one view: a template plus its adapter. Seven ship: atlas,
  traffic, city, layers, schema, hotspots, coupling.
- **adapter** — `adapters/<name>.js`, `(model) => payload`: the computation
  between a lens's template and the full model. An adapter receives the
  lens model — findings without instances, plus the attribution maps.