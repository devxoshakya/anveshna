# AGENTS.md

## Commits

Every commit must credit Akshita Srivastava as co-author. Append this trailer as the last line of every commit message:

```text
Co-Authored-By: Akshita Srivastava <akshita.srivastava.1505@gmail.com>
```

Do not add any other co-author trailer.

## Ponytail

Use the `ponytail` skill for every coding task in this repository. Load it before editing (`skill` tool, name `ponytail`; default level `full`), and follow its rule: the smallest complete change that fully solves the request. Do not add unrequested features, abstractions, dependencies, or polish.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
