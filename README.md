# DevQuest Studio

A bilingual React app for technical interview prep with a browser-based JavaScript and TypeScript editor, timed challenges, automated test cases, and cross-device progress tracking.

## Features

- A 90-day learning roadmap with daily missions, XP, and timed interviews
- CodeMirror 6 with separate JavaScript and TypeScript drafts
- Sample tests for selected algorithm problems, console output, and a 2.5-second worker timeout
- Job applications, income tracking, and JSON backup and restore
- Turkish and English UI, with device-local language preferences
- A single shared profile with cookie sessions and revision-checked Cloudflare D1 storage

## Local development

Use Node.js 24, npm, and Bash. From the project directory run:

~~~sh
npm ci
npm run build
node test.mjs
node editor-test.mjs
npx wrangler d1 migrations apply DB --local
npx wrangler dev
~~~

Before starting the dev server, create a local .dev.vars file containing DQ_PASS set to a strong unique password. The example username is developer. Open the local URL printed by Wrangler. Keep secrets out of Git.

## Architecture and scope

React and CodeMirror run in the browser. Sucrase strips TypeScript annotations without type checking. Code runs in a disposable web worker inside a sandboxed iframe. The editor does not run React previews, SQL or Node.js servers. Tests are client-side practice aids, not a secure grading service.

The Worker serves the application and authenticates requests. D1 stores one shared profile, login attempts and sessions. Do not use this single-profile template for multiple independent accounts. Before deploying, replace the local D1 identifier with your own database ID, apply migrations, and configure the DQ_PASS secret. Never run untrusted submissions on the server.
