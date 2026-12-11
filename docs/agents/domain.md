# Domain Docs

## Before exploring, read these

- `GLOSSARY.md` at the repo root.
- Relevant decisions in `docs/adr/`.

If these files do not exist, proceed silently. The domain-modeling skill creates them when terms or decisions are resolved.

## File structure

This is a single-context repo:

- `GLOSSARY.md` contains the project vocabulary.
- `docs/adr/` contains architecture decision records.

## Use the glossary's vocabulary

Use terms as defined in `GLOSSARY.md` in issue titles, proposals, and tests. Avoid synonyms listed there.

## Flag ADR conflicts

If a proposal contradicts an ADR, call out the conflict explicitly rather than silently overriding it.
