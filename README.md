# Kcal

Personal calorie counter. Installable web app (PWA) + three Cloudflare Pages Functions.

- `src/` – the app (Preact). Data lives in the phone's browser storage; use Settings → Export backup now and then.
- `functions/api/` – `search` (USDA), `barcode` (Open Food Facts), `estimate` (Claude vision). All require the passcode header.
- `shared/` – food mapping shared by both sides.

## Deploy (Cloudflare Pages)

1. Push this folder to a private GitHub repo on your own account.
2. Cloudflare dashboard → Workers & Pages → Create → Pages → Connect to Git → pick the repo.
   - Build command: `npm run build`
   - Output directory: `dist`
3. Settings → Variables and Secrets (Production), add as **secrets**:
   - `APP_PASSCODE` – any long string; type the same into the app's Settings
   - `ANTHROPIC_API_KEY` – your own key from console.anthropic.com
   - `USDA_API_KEY` – free key from https://fdc.nal.usda.gov/api-key-signup
   - `CLAUDE_MODEL` (optional) – defaults to `claude-opus-5-5`; `claude-haiku-5-5` is much cheaper
4. Redeploy, open the `*.pages.dev` URL in Safari on the iPhone → Share → Add to Home Screen.

Set a monthly spend limit on the Anthropic key in the Console.

## Local

Needs Node 20+ (`.node-version` pins 22).

```
npm install
npm test
npm run dev                                         # app on :5173
cp .dev.vars.example .dev.vars && npm run dev:api   # functions on :8788
```
