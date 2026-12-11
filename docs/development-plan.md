# TranscriptAI Chrome Extension — Development Plan

**Written for:** Product owner and developers.

**Status:** Phased development proposal.

**Snapshot date:** 2026-12-11

**Project folder:** `transcriptai-extension/`

**Frontend:** React + TypeScript.

**Build tool:** Vite + CRXJS.

**Extension standard:** Chrome Manifest V3.

---

# 1. Product Vision

TranscriptAI Chrome Extension is a YouTube companion that helps users understand videos without leaving YouTube.

It provides a dedicated Chrome extension experience, website-based subscription and onboarding, and a right-side panel alongside YouTube videos.

The extension is a new frontend for the existing TranscriptAI platform. It must reuse existing accounts, subscriptions, and backend functionality.

**Tagline:** Watch Less. Understand More.

# 2. Phased Development Strategy

Development is divided into three independent phases.

Each phase must be implemented, tested, reviewed, and approved before proceeding to the next phase.

## Phase 1 — Chrome Extension Foundation and First Screen

**Status: Built 2026-12-11, waiting for product owner review.** Screenshot: `docs/screenshots/phase1-popup.png`.

Goal: Create the Chrome extension and implement its initial popup screen.

Scope:

1. Create the extension project.
2. Configure React and TypeScript.
3. Configure Vite and CRXJS.
4. Configure Chrome Manifest V3.
5. Create the extension popup.
6. Implement the first account/welcome screen.
7. Establish TranscriptAI branding and design tokens.
8. Build the extension.
9. Load the unpacked extension into Chrome.
10. Verify the popup works correctly.

### First Screen

The initial popup should follow the supplied account-screen reference.

It should contain:

- TranscriptAI branding.
- Welcome Back heading.
- User email placeholder or account information when available.
- User avatar or initials.
- Subscription status card.
- View Plans button.
- Settings or account access where appropriate.
- Dark navy background.
- Orange accent color.

For the first implementation, use controlled mock data if authentication integration is not yet approved.

Do not invent authentication endpoints or backend behavior.

### Phase 1 Deliverables

- Working Chrome extension.
- React popup interface.
- Manifest V3 configuration.
- Basic extension project structure.
- Successful production build.
- Successful local Chrome installation.
- Screenshots of the first screen.
- Build and test report.

### Phase 1 Out of Scope

Do not implement:

- Website pricing page.
- Payment or checkout.
- Subscription purchase flow.
- Post-signup onboarding.
- YouTube video detection.
- Transcript extraction.
- AI summary.
- AI chat.
- YouTube side panel functionality.

These belong to later phases.

---

## Phase 2 — Website Subscription and Onboarding

**Status: Started 2026-12-11 with the decisions below.**

Goal: Connect the extension experience to the existing TranscriptAI website and create a complete subscription and onboarding journey.

This phase primarily involves the existing website frontend.

### Step 1: Website Plan Selection

Use the supplied pricing-page screenshot as the visual reference.

The page contains three plans:

**Free**
- $0 forever.
- Free transcripts.
- Continue button.

**Monthly**
- $4.99/month.
- All AI tools.
- Up to 200 AI generations a day.
- No ads and no pop-ups.
- Chrome extension access.
- Save everything to the user's library.

**Yearly**
- $3.33/month equivalent.
- Billed $39.99/year.
- Save 33%.
- Includes the same AI features.

Important: These prices and entitlements must be verified against the existing backend subscription configuration. Do not introduce new pricing or plan limits independently.

### Step 2: Subscription and Checkout

- Reuse the existing website checkout.
- Reuse existing subscription management.
- Display appropriate success and failure states.
- Keep payment handling on the website.
- Refresh subscription status after successful checkout.

### Step 3: Post-Signup Onboarding

Use the supplied onboarding screenshot as the reference.

Main heading:

**Transcripts are ready! ✨**

Subtitle:

Free transcripts forever. No limits.

Next section:

**Next: Open a YouTube Video**

Explain that users can open any YouTube video and access TranscriptAI alongside it.

Include:

- Product preview.
- Open YouTube to Try It button.
- Free transcript feature explanations.
- AI feature upgrade information.
- Help or How does it work? section.

### Step 4: Activation

Users should understand:

1. Their account has been created.
2. Free transcripts are available.
3. AI features require an eligible subscription.
4. They can open YouTube to start using TranscriptAI.

### Phase 2 Deliverables

- Website plan-selection experience.
- Subscription flow integration.
- Post-signup success screen.
- Onboarding experience.
- Extension-to-website navigation.
- Subscription state synchronization.

### Decisions Required Before Phase 2

- Final pricing-page design.
- Exact onboarding trigger.
- Whether free users need an account.
- How users return to YouTube after checkout.
- Whether onboarding is shown once or can be reopened.
- How extension authentication is synchronized with website authentication.

Do not start Phase 2 until the product owner approves these decisions.

### Phase 2 Decisions (product owner, 2026-12-11)

| Question | Decision |
|---|---|
| Pricing page | Show the Free $0 / Monthly $4.99 / Yearly $39.99 design. This differs from `nodejs-service/docs/subscription-plans.md` (no prices, Pro set by an admin); that document is not changed. |
| Checkout | None yet. There is no payment provider in the code. Paid plan buttons send users to the Contact page; an admin assigns Pro as today. "Return to YouTube after checkout" is deferred with checkout. |
| Extension sign-in | Not in Phase 2. The popup keeps mock account data; extension sign-in is designed and security-reviewed separately before Phase 3. |
| Onboarding | Shown once, right after registering (register redirects to `/welcome`). It can be reopened from the footer link. |
| Free users need an account | Not changed: guests can still use the website without one. |

---

## Phase 3 — YouTube Side Panel and Video Understanding

**Status: 3a (side panel UI with sample data) started 2026-12-11. 3b (backend) waits for the extension sign-in design.**

Goal: Build the main TranscriptAI experience alongside YouTube.

The YouTube video remains the primary viewing area.

TranscriptAI appears in Chrome's right-side panel.

### Core Features

**1. YouTube Video Detection**
- Detect current YouTube video.
- Extract video ID.
- Extract title and thumbnail where available.
- Detect YouTube SPA navigation.
- Update video context when users navigate between videos.

**2. Right-Side Panel**

Initial proposed tabs:

- Transcript
- Summary
- Chat

**3. Transcript**
- Display transcript.
- Display timestamps.
- Click timestamp to navigate to video position.
- Copy transcript.
- Copy without timestamps.
- Support long transcripts.

**4. Summary**
- Generate AI summaries.
- Display TL;DR.
- Display key insights.
- Support available languages.

**5. Chat**
- Ask questions about the current video.
- Use transcript content as context.
- Display AI responses.
- Support follow-up questions.

**6. Additional Features**
- Translation.
- Search transcript.
- Save to library.
- Settings and preferences.

These features must follow existing website and backend capabilities.

### Chrome Behavior

Chrome Side Panel API requires appropriate user interaction when opening the panel programmatically.

Do not force the panel to open automatically without user interaction.

Initial proposed behavior:

1. User opens YouTube.
2. User clicks TranscriptAI extension icon.
3. Side panel opens.
4. Extension detects the current video.
5. User generates a transcript.
6. Navigating to another YouTube video updates the panel.

### Phase 3 Deliverables

- YouTube detection.
- Right-side panel.
- Transcript interface.
- Summary interface.
- Chat interface.
- Backend integration.
- Authentication and subscription enforcement.
- Responsive side panel UI.

### Decisions Required Before Phase 3

- Popup versus direct side-panel opening.
- Final side-panel layout.
- Tab navigation design.
- Transcript synchronization behavior.
- Video switching behavior.
- Loading and empty states.
- Feature access by subscription tier.

### Phase 3 Decisions (product owner, 2026-12-11)

| Question | Decision |
|---|---|
| Order of work | Split. **3a:** side panel, YouTube video detection, video switching, tabs, loading/empty/error states, click-to-seek, with sample data. **3b:** real backend, after the extension sign-in and website-proxy design (section 4) is approved. |
| Where the panel appears | **Changed 2026-12-11 by the product owner:** inside YouTube's watch page, at the top of the right-hand column next to the video (not Chrome's side panel). Shown automatically on video pages; the user can hide it (X) and show it again; the toolbar icon shows or hides it, or opens YouTube on other sites. The Phase 1 account screen is behind the panel's Account button. No popup. Permissions: `activeTab` only (no install warning), plus the content script on www.youtube.com. |
| Tabs | Transcript and Summary. Chat waits for a chat backend. |
| Video switching | The panel follows the new video. Nothing is fetched until the user asks. |
| Transcript sync | Click a timestamp to seek. Highlighting the line being played is not in 3a. |
| Feature access by plan | Enforced by the backend in 3b; 3a shows no plan gating. |

### Transcript-first V1 decisions (product owner, 2026-12-11)

These replace the Phase 3 Tabs row and start 3b.

| Question | Decision |
|---|---|
| Scope | Extension V1 is transcript viewing and translation only. No Summary, Chat or other AI features. |
| Backend access | Option A (section 4): the website server forwards the extension's requests to the existing backend routes and adds the API key. No new backend endpoints. The website accepts only requests that carry the extension header (see section 4). |
| Sign-in | The extension uses the user's website login (the website's session cookie). No new sign-in flow: users sign in on the website. |
| Guests (not signed in) | See no transcript. The panel shows a message, a Sign in button, and a link to chat with support on the website. |
| Signed in (Free or Pro) | Same transcript and translation flow as the website. The backend applies the plan rules. |
| Languages | Same as the website: Original, Thai, Burmese, German, Vietnamese, Japanese. |
| Loading | The transcript loads automatically when a video opens (signed-in users only). |

---

# 3. Technical Architecture

## Technology Stack

| Layer | Technology |
|---|---|
| UI | React |
| Language | TypeScript |
| Build | Vite |
| Extension | Chrome Manifest V3 |
| Vite integration | CRXJS |
| Styling | Tailwind CSS |
| Unit tests | Vitest |
| E2E tests | Playwright |
| Lint | oxlint |

## Proposed Folder Structure

```text
transcriptai-extension/
│
├── docs/
│   └── development-plan.md
│
├── public/
│   └── icons/
│
├── src/
│   ├── popup/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── components/
│   │
│   ├── background/
│   │   └── index.ts
│   │
│   ├── content/
│   │   └── youtube.ts
│   │
│   ├── sidepanel/
│   │   ├── App.tsx
│   │   └── components/
│   │
│   ├── components/
│   ├── services/
│   ├── lib/
│   └── types/
│
├── index.html
├── sidepanel.html
├── manifest.config.ts
├── vite.config.ts
├── package.json
└── CLAUDE.md
```

Only implement files required for the current phase. Do not create unnecessary placeholder modules for future functionality.

# 4. Backend Security

The existing backend requires an `x-api-key` header for non-public routes.

The extension is public code.

**Never put the backend API key in the extension.**

Recommended approach for future backend integration:

Option A: Extension calls the existing website server, which securely adds the API key and forwards requests to the Node.js API.

Option B: Introduce extension-specific authentication on the Node API after security review.

Option C: Embedding the API key in the extension is rejected.

Recommended for initial backend integration: Option A.

Implemented in V1 (2026-12-11): Option A. The website routes `fe/src/app/api/extension/{session,transcript,translate}` check the website login cookie and forward to `GET /videos/transcript` and `GET /videos/transcript/translate`. Only the extension's background worker calls them. Chrome sends no Origin header on these requests, so the website recognises the extension by the `X-TranscriptAI-Extension: 1` header and refuses cross-site browser requests. `EXTENSION_ORIGINS` (website env, optional) lists extension origins to accept if an Origin header is sent.

Phase 1 should not require backend integration unless an existing, approved authentication mechanism is necessary.

# 5. Design Direction

Use the supplied screenshots as design references.

Initial design tokens:

| Purpose | Color |
|---|---|
| Primary background | #171B25 |
| Secondary background | #202633 |
| Primary accent | #F36B0B |
| Primary text | #FFFFFF |
| Secondary text | #CBD5E1 |
| Border | #343B49 |

Reuse the existing website design system where appropriate.

The extension should have a consistent visual identity with TranscriptAI.

# 6. Development Rules

1. Inspect the existing workspace before implementation.
2. Follow existing project conventions.
3. Keep extension code isolated in `transcriptai-extension/`.
4. Do not modify unrelated applications.
5. Do not invent API endpoints.
6. Do not duplicate backend functionality.
7. Use TypeScript strictly.
8. Keep components reusable.
9. Keep browser APIs separate from React presentation logic.
10. Run build, lint, and tests after meaningful changes.
11. Update this document when approved decisions change.
12. Do not implement future phases without approval.

# 7. Testing Strategy

## Phase 1

- Build extension successfully.
- Load unpacked extension in Chrome.
- Verify toolbar popup.
- Verify first screen layout.
- Check responsive behavior.
- Check browser console.
- Verify no unnecessary permissions.

## Phase 2

- Test pricing-page navigation.
- Test checkout success and failure.
- Test free and paid user states.
- Test onboarding.
- Test return-to-YouTube journey.

## Phase 3

- Test YouTube video detection.
- Test video navigation.
- Test transcript generation.
- Test timestamp navigation.
- Test summary and chat.
- Test API errors.
- Test authentication expiration.

# 8. Definition of Completion

A phase is complete only when:

- Its approved scope is implemented.
- Acceptance criteria pass.
- Build succeeds.
- Relevant tests pass.
- Screenshots or other evidence are provided.
- Remaining issues are documented.
- Product owner reviews and approves the phase.

**Do not automatically advance to the next phase.**

---

# 9. Related Documents

- `CLAUDE.md` — Workspace development instructions.
- `nodejs-service/docs/product.md` — Product requirements.
- `nodejs-service/docs/subscription-plans.md` — Subscription rules.
- `nodejs-service/docs/developer-guide.md` — Backend documentation.
- `fe/CLAUDE.md` — Frontend development instructions.
- `fe/DESIGN.md` — Existing design system.
- `fe/src/content/legal/privacy-policy.md` — Privacy policy.

---

**TranscriptAI Chrome Extension**

*Watch Less. Understand More.*