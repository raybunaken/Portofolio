<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes: APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` | verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Portfolio Content Management & MCP Publishing Rules

When the user requests to write an article, publish a blog post, upload a new project, edit a case study, or update their developer profile:
- Do NOT instruct the user to write code, edit JSON files manually, or execute Python scripts.
- Use the `porto-cms` MCP tools (`publish_article`, `publish_project`, `upload_media`, `update_project`, `update_article`, `deploy_portfolio`) to manage content directly.
- The MCP server automatically updates `data/portfolio-db.json`, syncs images to `public/uploads/`, pushes changes to GitHub (`origin/main`), and deploys live to Vercel production (`https://porto-ivory-six.vercel.app`).
- Strictly adhere to user rules: NO em dashes, NO emojis anywhere in responses, code, database, or commit messages.

