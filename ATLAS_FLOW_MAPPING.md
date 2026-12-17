# Atlas (web.helloatlas.io) - Flow Mapping

Mapped Dec 2026 from Atlas's shipped web app. Atlas is an AI builder for
Shopify stores, product pages, pre-sell pages, bundles and cart upsells.

**How this was mapped**
- **Live:** login, the post-signup funnel (steps 1-2), and the billing and
  credits API, from a new free account. Every write call was blocked, so
  nothing was built, connected or paid for.
- **From code:** every screen behind the funnel, read from the app's 132
  JavaScript bundles (static analysis with REA, then manual reading). Screen
  copy and API calls are exact strings from the code. How the screens look with
  real data is not confirmed.

Stack: Vite + React SPA (React Router, TanStack Query) served by Rails on
Heroku behind Cloudflare. API base `/api/atlas_web`. Third parties: PostHog,
Meta Pixel, FirstPromoter, Sentry, Intercom, Stripe.

---

## Route map

| Route | Screen | Layout | Gate |
|-------|--------|--------|------|
| `/login` | Sign in / Create your account | full screen | signed out |
| `/i/:slug` | Influencer landing page | marketing | public |
| `/storebuild` → `/storebuild/store` | Funnel step 1: Shopify store | bare | not onboarded |
| `/storebuild/products` | Funnel step 2: product | bare | not onboarded |
| `/storebuild/design` | Funnel step 3: store design | bare | not onboarded |
| `/onboarding` | Funnel index (old chat onboarding when funnel is off) | bare | not onboarded |
| `/onboarding/plan` | Plan picker | full screen | signed in |
| `/` | Home (chat builder + dashboard) | app shell | onboarded |
| `/build/:assetId?` | Store Builder (page editor + chat) | full screen | onboarded |
| `/pages` (`?type=`) | Pages library | app shell | onboarded |
| `/projects` | Projects list | app shell | onboarded |
| `/projects/:projectId` | Project (research, personas, angles) | app shell | onboarded |
| `/offers` (`?type=Bundle` / `Cart+upsell`) | Offers library | app shell | Shopify store connected |
| `/bundles/new` | New bundle | app shell | store connected |
| `/bundles/ai` | Bundle AI | app shell | store connected |
| `/bundles/editor/:bundleId` | Bundle editor | full screen | store connected |
| `/cart-upsells/editor/:cartId` | Cart upsell editor | full screen | store connected |
| `/settings` (`?tab=`) | Integrations (store, theme extensions) | app shell | onboarded |
| `/connections` | Redirects to `/settings` | | |
| `/refer` | Refer & earn | app shell | onboarded |
| `/tutorial`, `/whats-new` | "Coming soon" placeholders | app shell | onboarded |
| `/privacy-policy`, `/terms-of-service` | Legal | full screen | public |
| `/stores`, `/pre-sell-pages`, `/bundles`, `/cart-upsells` | Redirect to `/pages?type=…` or `/offers?type=…` | | |

**Sidebar nav (app shell):** Home · Pages · Offers · Projects · Integrations,
plus Tutorial, What's new, Refer & earn, Settings dialog, Sign out.

**Settings is a dialog, not a page:** Profile (name, email, interface language,
time zone, email notifications), Billing & credits, Usage (credit activity,
CSV export).

---

## Key flows

### 1. Login / signup (live)
No passwords. Same screen for new and returning users.
1. Email → `POST /email/sign_in {email}` → `202 {"sent":true}`.
2. "Check your email": 6-digit code, valid 10 minutes, resend after 30s.
3. Code → `POST /email/verify {email, code, influencer?}` → `{onboarded}`.
4. Or **Continue with Google** → `POST /google/sign_in {return_to}` →
   `authorize_url`; failures come back as `/login?sign_in_error=…`.

Extras: detects TikTok/Instagram/Facebook/Snapchat/LinkedIn in-app browsers
and offers to reopen in Chrome or Safari; `?influencer=` referral carried
through signup and shown as an "Invited by" card.

### 2. Post-signup funnel (live, steps 1-2)
A new account (`onboarded: false`) is redirected here from **every** route.
Each step saves `PUT /funnel_progress {path}`.

1. **Step 1 of 3 - "Do you already have a Shopify store?"**
   - "No, I need one!" → Shopify affiliate signup (`shopify.affcon.io/?subid=atlas`),
     "$1/month for 3 months". Then "Come back to this tab", "Setting up your
     store", "Claim it with your Shopify account", "Skip for now".
   - "Yes, I have one." → Connect Shopify (`POST /shopify/connect`).
2. **Step 2 of 3 - "What do you want to sell?"**
   Type a product or paste an Amazon / AliExpress / Shopify link
   (`POST /product_links`). "Need ideas?" tabs: Best sellers, Beauty, Pets,
   Home, Fitness, Kitchen (`GET /product_ideas?category=`, AliExpress items
   with price and order counts).
3. **Step 3 of 3 - "Which look do you like?"** Store designs, "Most popular"
   badge, "Build my store". If Shopify isn't connected yet: "Connect Shopify to
   go live" gate (I need a store / Connect my store).

Exit: `POST /onboarding/complete` sets `onboarded: true` when the first build
starts. Also asks "Where did you hear about Atlas?" (`POST /onboarding/heard_about`).

### 3. Home - chat builder + dashboard (code)
- **Prompt box:** "Describe what you want to build", "Pick a template",
  starter prompts, voice input, attach a product (from Shopify, from a link,
  or "Use website" to clone a page), store language, project, "Audience &
  angle" (AI personas via `POST /audience_ideas`).
- **Build types:** Full store (3 credits), Product page (2), Pre-sell /
  landing page (1), Bundle, Cart upsell.
- **Dashboard cards:** revenue metrics (7/30/90 days, 12 months; `GET /metrics`),
  "Merchant leaderboard" (this month's revenue through Atlas, names hidden;
  `GET /leaderboard`), "Merchant achievements" milestones (`GET /milestones`).
- **Empty states:** "No store connected", "Pick a plan to publish to your store".

### 4. Store Builder - `/build/:assetId` (code)
Full-screen page editor with an Atlas chat panel.
- Build starts: "Build this page?" → credits check ("You're out of credits",
  "Your trial pages are used up", "This template needs a plan").
- **Editing:** by chat (message queue: pause, resume, run next), select
  element, edit text, section edits, image edits (up to 4 images, 10 MB),
  AI product photos, video replace (MP4/MOV/WebM, 250 MB, 3 min).
- **Versions:** undo, restore earlier version, published versions.
- **Review before you publish:** flags placeholder claims (sample reviews,
  ratings, experts, stock claims, "As seen on", leftover template text) and
  warns against medical claims.
- **Publish page** → Shopify theme (`POST /generations/:id/publishes/:id/online_store`).
  Publishing needs a paid plan (`can_publish`).
- Feedback: "How did the page turn out?" (Looks right / Something's off).

### 5. Pages library - `/pages` (code)
"Every page you've built, published or in draft." Filters: All, Live,
Drafts, Status, Store, Type (Full store, Product page, Pre-sell page), Sort.
Row actions: Open in new tab, Copy link, Continue editing, Preview,
Duplicate, Delete. Backed by `/runs`.

### 6. Projects (code)
Brand research workspace: "Research, personas and angles to build your
pages from."
- Upload research files → "Extract personas" ("Stick to my research" vs
  "Use as inspiration"), or "Generate with AI" from "Who are you selling to?".
- Persona fields: name, who they are, age range, pain points and desires,
  angles (name + hook).
- "Pages & offers" built with the project.

### 7. Offers: bundles and cart upsells (code)
Needs a connected Shopify store (`OffersStoreGate`). Scale plan feature.
- **Library:** "Bundles and cart upsells that run on your store."
- **New bundle:** "Which product is this bundle for?" → style presets →
  bundle editor. Bundle AI generates offers (`POST /bundles/ai_offers`).
- **Bundle editor:** offers (Buy 1 / Buy 1 get 1 free / 2 pack / Buy 2 + free
  gift…), extras, style, layout, price display, default variants, preview
  cart, **A/B test versions**, Save as draft / Publish.
- **Cart upsell editor:** cart drawer designer (header, announcement bar with
  countdown timer, free-shipping or discount progress bar, upsell carousel
  with rule-based or AI-recommended products, discount code field, payment
  icons, shipping protection, checkout button).

### 8. Integrations - `/settings` (code)
Shopify store (connect / disconnect), theme picker, theme extensions:
pages, bundle offers on product pages, cart upsells. "Shopify's theme editor
opens with the extension added." Models and tools: "Coming soon".

### 9. Billing, plans and credits (live data)
| | |
|---|---|
| Free | 15 credits / month, build and preview only (no publish) |
| Trial | 7 days, 130 credits, 50¢ card hold |
| Credit costs | Full store 3 · Product page 2 · Landing page 1 · Publish 0 |
| **Launch** | "For beginners building their first store and launching." 100 / 200 / 400 / 600 / 1000 credits at $25 / $39 / $59 / $79 / $109 per month |
| **Scale** | "For advanced users building and testing every month." Same credit tiers at $49 / $59 / $79 / $99 / $129 per month. Adds bundles & cart upsells, brand memory across pages |
| Yearly | 10× monthly ("2 months free") |
| Top-ups | 100 credits $22 · 250 $40 · 500 $69 |

Other plan lines: "Change anything by typing", "Unused credits roll over",
"Team access", "Live chat". Checkout and the billing portal are Stripe.

### 10. Refer & earn (code)
"Earn from every brand you bring to Atlas." 30% recurring for 12 months
(FirstPromoter).

---

## API inventory (`/api/atlas_web`)

| Area | Endpoints |
|------|-----------|
| Auth & session | `GET/DELETE /session`, `POST /email/sign_in`, `POST /email/verify`, `POST /google/sign_in`, `PATCH /profile` |
| Onboarding | `PUT /funnel_progress`, `POST /onboarding/complete`, `POST /onboarding/heard_about`, `GET /product_ideas`, `POST /product_links`, `GET /product_links/:id`, `GET/POST /store_starts`, `GET /store_plan` |
| Shopify | `POST /shopify/connect`, `DELETE /shopify/connections/:id`, `GET /store_check`, `GET /products`, `GET /themes`, `POST /theme_embed`, `GET /theme_extensions`, `POST /theme_extensions/bundle`, `GET /theme_templates` |
| Builds | `POST /generations`, `GET /generations/:id`, `…/conversation`, `…/edits`, `…/text_edits`, `…/section_edits`, `…/image_edits`, `…/page_photos`, `…/versions/:v/restore`, `…/publishes`, `…/publishes/:p/online_store`, `…/queue/resume`, `POST /page_clones`, `POST /presell_pages` |
| Library | `GET /runs`, `PATCH/DELETE /runs/:id`, `POST /runs/:id/duplicate`, `GET/DELETE /drafts/:id` |
| Projects | `GET/POST /projects`, `GET/PATCH/DELETE /projects/:id`, `GET/POST /projects/:id/files`, `DELETE /projects/:id/personas/:p`, `POST /audience_ideas` |
| Offers | `GET /offers`, `POST /bundles`, `GET/PUT/DELETE /bundles/:id`, `POST /bundles/ai_offers`, `/bundles/:id/ab_test…`, `GET /bundle_catalog/*`, `GET/DELETE /cart_upsells/:id`, `GET /cart_upsells/publishing` |
| Billing | `GET /billing`, `POST /billing/checkout`, `/subscribe`, `/plan`, `/top_up`, `/start_now`, `/cancel`, `/resume`, `/portal`, `/card`, `GET /billing/upgrade_preview` |
| Dashboard | `GET /metrics`, `GET /leaderboard`, `GET /milestones`, `POST /chat_reads`, `GET /intercom` |
| Telemetry | `POST /visit/events`, `POST /activity` |

Non-GET calls send `X-CSRF-Token`; on `422 invalid_csrf` the client refetches
`/session` and retries once.

## Gaps
- Screens behind the funnel are mapped from code, not seen with real data.
- Some endpoints built from helper prefixes (store videos, cart upsell
  create/update) are partly resolved.
- Shopify connect and Stripe checkout flows leave Atlas and weren't followed.
