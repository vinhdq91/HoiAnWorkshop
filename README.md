# Hoi An workshop

Website for Hoi An workshop: photo magnets, Kinusaiga art and workshops, and stories.
Vietnamese is the default language (`/`), English is at `/en`.

## Run it

```
npm run dev      # work on it at http://localhost:3000
npm run build    # check that it builds for production
npm run lint
```

## Where things are

| To change | Open |
|---|---|
| Order of the homepage sections | `src/app/[locale]/page.tsx` |
| Arrangement of the opening tiles | `grid-template-areas` in `src/styles/hero.css` |
| Brand colours | top of `src/styles/base.css` |
| Any text | `messages/vi.json` and `messages/en.json` (same keys in both) |
| Articles | `src/content/stories.ts` |
| Kinusaiga picture and fabric colours | `src/content/kinusaiga.ts` |
| Workshops, time slots, group size | top of `src/components/Booking.tsx` |
| Pictures | `public/art/` |
| Magnet physics and starting places | `src/lib/fridge-world.ts` |

Each section has one component in `src/components/` and one stylesheet in `src/styles/`.
`prototype/index.html` is the original single-page prototype, kept for reference.

## Built with

Next.js, Tailwind CSS, GSAP (scroll animation), Matter.js (magnets), next-intl (languages).

## Not real yet

- Booking does not send or save anything.
- Time slots, articles and illustrations are samples.
- Address, opening hours and contact details are missing.
