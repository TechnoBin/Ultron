# ULTRON

**An AI-assisted YouTube Shorts production workspace.**

ULTRON is a mobile-first control center for planning, producing, reviewing and eventually publishing short-form video. It is designed to be operated from an Android phone in Chrome, with compute and integrations handled by cloud services.

## Current foundation

- Responsive dark command-center dashboard.
- Create and save video briefs in the browser.
- Workflow queue with local persistence.
- A deterministic brief-planning API endpoint.
- Health-check endpoint for deployment verification.
- Clear separation between working features and integrations that still need credentials.

## Planned production pipeline

1. Topic and trend research (vidIQ / YouTube data).
2. Script and storyboard generation.
3. Character, image and video asset generation.
4. Voice, music and sound design.
5. Vertical 9:16 video assembly and captions.
6. Human review and approval.
7. YouTube upload / scheduling.
8. Analytics and iteration.

## Run locally or in Codespaces

Requirements: Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Environment

Copy `.env.example` to `.env.local` when configuring integrations. Never commit secrets.

## Important status

The current version is a working planning dashboard and API foundation. It does **not** claim to generate finished videos, call paid AI APIs, or publish to YouTube yet. Those production adapters require provider credentials, quota checks, storage and background-job infrastructure. Publishing must remain behind explicit user approval.

## Zero-cost design principles

- Prefer free tiers and local/browser persistence during development.
- Never silently activate paid services.
- Keep provider keys server-side.
- Make usage limits and job failures visible.
- Require human approval before public uploads.
