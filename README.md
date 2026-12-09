# ULTRON

**An AI-assisted YouTube Shorts production workspace.**

ULTRON is a mobile-first control center for planning, producing, reviewing and eventually publishing short-form video. It is designed to be operated from an Android phone in Chrome, with compute and integrations handled by cloud services.

## Current foundation

- Responsive dark command-center dashboard.
- Create and save video briefs in the browser.
- Workflow queue and content library with local persistence.
- Deterministic brief-planning API endpoint.
- Health-check endpoint for deployment verification.
- Automated production-build workflow in GitHub Actions.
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

## Run in GitHub Codespaces

Requirements: Node.js 20.9+.

1. Open the repository on GitHub.
2. Choose **Code → Codespaces → Create codespace on main**.
3. In the terminal, run:

```bash
npm install
npm run dev
```

4. Open the forwarded port 3000 preview.

## Deploy with Vercel

1. Sign in at https://vercel.com/ using GitHub.
2. Import the `TechnoBin/Ultron` repository.
3. Keep the detected Next.js framework and default build settings.
4. Deploy. No environment variables are required for the current starter.
5. Add provider secrets later under Vercel Project Settings → Environment Variables.

## Environment

Copy `.env.example` to `.env.local` when configuring integrations. Never commit secrets.

## Important status

The current version is a working planning dashboard and API foundation. It does **not** claim to generate finished videos, call paid AI APIs, or publish to YouTube yet. Those production adapters require provider credentials, quota checks, storage and background-job infrastructure. Publishing must remain behind explicit user approval.

The connected vidIQ and Windsor.ai accounts in a separate ChatGPT workspace do not automatically authenticate this website. ULTRON needs its own approved integration setup.

## Zero-cost design principles

- Prefer free tiers and browser persistence during development.
- Never silently activate paid services.
- Keep provider keys server-side.
- Make usage limits and job failures visible.
- Require human approval before public uploads.


## AI script generation

The Workflows page can generate a production-ready Shorts script and scene-by-scene storyboard through an OpenAI-compatible Chat Completions API. The API key stays server-side.

Configure these environment variables in **Codespaces → Settings → Secrets and variables → Codespaces** (or your deployment host):

- `AI_API_KEY`: provider API key
- `AI_MODEL`: exact model identifier from that provider
- `AI_BASE_URL`: optional API base URL; defaults to `https://api.openai.com/v1`

After adding or changing Codespaces secrets, restart the dev server. No provider is enabled until you supply credentials. Free-tier quotas and rate limits depend on the provider; this does not promise unlimited free generation. The generated script is saved in this browser's local storage. Video/image generation, rendering, cloud persistence, and YouTube upload are still separate future stages. Publishing remains a manual approval step.
