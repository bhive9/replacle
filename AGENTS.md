<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Display copy tokens (repo-wide convention)

Every string a user can see or hear lives in a `copy` object at the bottom of its file (`as const`) — never inline between JSX tags. Names describe meaning (`copy.tagline`, `copy.restartAria`), strings that interpolate become functions in the same block (plurals and grammar stay inside the copy block), and everything user-facing counts: JSX text, aria-labels, titles, placeholders, helper-text defaults, toasts, validation errors (libs and API routes included), and layout `metadata`. See the `display-copy-tokens` skill for the full procedure.
