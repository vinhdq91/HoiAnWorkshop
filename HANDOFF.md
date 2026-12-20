# Handoff: Hoi An workshop website

Written 2026-12-20 by a Claude Code session for another Claude session taking over. It covers what the user asked for, what was decided, what exists, and what is still open. Code details are only here where the code does not explain itself.

## Status in short

- A bilingual one-page website works locally. It was ported from an approved HTML prototype to Next.js.
- The user **loves the animation** but **wants to rethink the layout**. The layout is the next job, and no direction has been chosen yet.
- Nothing is deployed. Nothing is committed beyond the empty create-next-app commit, so **all the work is uncommitted**. There is no git remote and no backup.
- Booking is a front-end demo. The articles, time slots and pictures are samples.

## The user and the request

The user runs a business in Hoi An, Vietnam, with three parts:

1. **Photo magnets**
2. **Kinusaiga art and workshop** (Japanese craft: fabric pieces tucked into grooves in a board, no sewing)
3. **Articles and stories**

In the user's words, the site should be "different", with "lots of animation effect" and "a vibe of youth".

How the conversation went:

1. The user shared a reference image and asked for ideas and technology.
2. Claude proposed a concept, a stack and phases, and suggested starting with a clickable homepage prototype.
3. The user agreed: "we have to do both languages anyway, but Vietnamese is default".
4. Claude built the prototype as a single HTML page.
5. The user replied: "It looks very potential, and I love the animation, but I need to think more about the layout. We'll implement it anyway, but I think now we should create the project first and you execute the code for the prototype".
6. Claude created this Next.js project and ported the prototype.
7. The user asked where the project is, then for this file.

The user writes in English and does not appear to be a developer, so explain things in plain language.

### The reference image

It is not stored in the project. Ask the user to attach it again if you need it. It is a brand board for a Brazilian studio called "Serra Studio":

- a grid of rounded tiles on a grey-green ground
- deep green, mustard yellow and cream
- a chunky script wordmark with a pill reading "studio", and an S-shaped symbol drawn as one line
- large bold type and product mockups: business cards, street posters, a tote bag, a van, social media posts

Only its layout ideas and palette were borrowed. **Do not copy Serra's logo, lettering or name.**

## Decisions

| Topic | Decision | Who decided |
|---|---|---|
| Languages | Vietnamese default at `/`, English at `/en`. Browser language is ignored, so the site always opens in Vietnamese | User chose the languages and the default; Claude chose the URLs |
| Look | Mustard and deep green tiles. These also match Hoi An's yellow walls and green shutters | Reference from user, Hoi An link from Claude |
| Animation | Approved. Keep it when the layout changes | User |
| Layout | To be rethought | User |
| Logo | Lantern as the "o" in "Hoi An", and a symbol that is both a lantern and an H | Claude's proposal. **The user has not commented on it** |
| Fonts | Be Vietnam Pro for text, Lemonada for the wordmark. Both support Vietnamese | Claude |
| Stack | Next.js, Tailwind, GSAP, Matter.js, next-intl | Proposed by Claude; the user said to go ahead |

## Where it is

- Project: `D:\AI Websites\hoi-an-workshop`. It was created at `C:\Users\T14 gen 3\hoi-an-workshop` and has since been moved, so the old path no longer exists.
- Original prototype: `prototype/index.html`. It is also a private claude.ai artifact: https://claude.ai/artifact/HFy5tqvDsTMQt1DBLprRsE
- A neighbouring folder, `D:\AI Websites\kinusaigaweb`, may be related. This session never opened it, so ask the user.

```
npm run dev      # http://localhost:3000 (a dev server may already be running on that port)
npm run build
npm run lint
```

The machine runs Windows 11 with Node 24. `AGENTS.md` says to read the Next.js docs in `node_modules/next/dist/docs/` before writing code, because this version (16.5.3) differs from older ones.

## The homepage

In order, as set in `src/app/[locale]/page.tsx`:

| Section | What it does | Files |
|---|---|---|
| Header | Sticky. Menu, VI/EN switch, red Book button. The menu links are hidden on phones | `Header.tsx`, `LanguageSwitch.tsx` |
| Hero | Five tiles fly in and snap into a grid: brand, window, magnets, Kinusaiga, book. Green shutters open onto a river at dusk; clicking closes or opens them. Tiles tilt toward the mouse | `Hero.tsx`, `TiltGrid.tsx`, `WindowTile.tsx`, `hero.css` |
| Marquee | Scrolling text band with lanterns | `Marquee.tsx` |
| Fridge (`#magnet`) | Magnets to drag and throw on a fridge door. "Magnetism off" makes them fall, "Tidy up" returns them. Visitors can add up to 6 of their own photos, which never leave the device | `Fridge.tsx`, `lib/fridge-world.ts` |
| Kinusaiga (`#kinusaiga`) | Scrolling makes fabric pieces assemble into a picture of the Japanese Covered Bridge (Chùa Cầu). Three fabric colour sets | `Kinusaiga.tsx`, `FabricDefs.tsx`, `content/kinusaiga.ts` |
| Stories (`#stories`) | Four cards styled like social posts. Each opens a reader where lanterns light up as you scroll | `Stories.tsx`, `content/stories.ts` |
| Booking (`#book`) | Choose workshop, day, time and people; the ticket flips over. **Sends and saves nothing**, and says so on the ticket | `Booking.tsx` |
| Footer | Wordmark, links, note that this is a prototype | `Footer.tsx` |

Across the site, a mustard panel wipes over the screen when the language changes, and a label follows the mouse over interactive items. All motion is off for visitors who ask for reduced motion.

`README.md` has a "to change X, open Y" table. Components are in `src/components/`, with one stylesheet per section in `src/styles/`. All interface text is in `messages/vi.json` and `messages/en.json`, which must keep the same keys.

## Things that are easy to break

- **`cacheComponents` is off on purpose** in `next.config.ts`. When it was on, Next.js kept the old-language page hidden in the DOM after a switch. Every `#magnet` and `#book` then existed twice, so menu links could target the hidden copy.
- **Hero tile positions** are named areas in `grid-template-areas` in `hero.css`, defined three times: wide, under 1020px, under 600px. Change all three.
- **The opening animations are CSS**, not GSAP, so the tiles don't flash in place before the JavaScript loads.
- **The Kinusaiga sticky rule** has the same media query in `kinusaiga.css` and `Kinusaiga.tsx`. Keep them the same.
- **The fridge door height** (560px) is in both `fridge.css` and `fridge-world.ts`.
- **React draws the magnets, `FridgeWorld` moves them.** It finds `.mg` elements through their `data-kind` and `data-index`.
- **Switching language rebuilds the page.** Booking choices and the fabric set survive through small module-level `remembered` objects. Photos added to the fridge do not survive.
- **`FabricDefs` is rendered once**, in the layout. The Kinusaiga pictures refer to its pattern ids.
- **Styles sit in CSS layers**, so Tailwind utilities override them.
- **Booking dates** use Hoi An time and are worked out in the browser, because the pages are built ahead of time.

## What was tested

Automated checks in Microsoft Edge at 1280, 720 and 390px wide, against both the production build and the dev server:

- no page errors, console errors or sideways scrolling at any of the three widths
- at 1280px: dragging, falling and tidying magnets, photo upload, language switch, booking ticket, story reader, and the 404 page
- reduced motion: one visual check of the Kinusaiga section
- lint and the production build pass

Not tested: real phones, Safari, Firefox, screen readers, loading speed.

## Not real yet

- **Booking** has no backend.
- **The four articles** were written by Claude as samples. The user has been asked to check them before use.
- **Time slots** (9:00, 14:00, 17:00), the 7-day range and the maximum of 6 people are invented.
- **All pictures** are drawn SVG placeholders for real photos.
- **Address, opening hours and contact details** are missing.

## Open questions for the user

Already asked, not yet answered:

1. What should visitors do first: book a workshop, order magnets, or explore?
2. Should magnets and Kinusaiga get equal space, or does one lead?
3. One long page, or a short homepage with a page per product? Claude recommended the short homepage with separate pages.
4. Should the current version be committed before layout work starts? Claude recommended yes.
5. Is the lantern logo right, or is there an existing logo?
6. Real photos, prices, workshop length, time slots, group size, address, opening hours, and phone, Zalo or WhatsApp.

## Suggested next steps

1. With the user's OK, commit the current state. It is the only copy.
2. Settle the layout using questions 1 to 3, or a sketch or new reference from the user. Keep the animations.
3. Build the product pages and a page per story.
4. Add real booking and orders, then a way for the user to publish stories.
5. Deploy.

Ideas from the first proposal, none of them set up or confirmed: Supabase for bookings and orders, Sanity for articles, Vercel for hosting, PayPal with VNPay or MoMo for payment (Stripe was ruled out because it does not support businesses based in Vietnam), Korean and Japanese later, and online ordering in the magnet maker.
