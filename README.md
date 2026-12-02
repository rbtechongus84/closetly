# Closetly 💗

A fashion & beauty app for iPhone: digital closet, outfit stylist, hair & nails, outfit calendar, prices and budget, and sharing with family.

Built with **Expo (React Native + TypeScript)**: one codebase that becomes an iPhone (and Android) app and can be published to the App Store without a Mac.

## What works today (v1)

| Feature | Status |
|---|---|
| Digital closet | Take or pick a photo; set type, color, occasions and price. Photos stay on the device. |
| Stylist | Builds outfits only from what you already own, by occasion and weather, and explains why it works. Runs offline and free. |
| Hair & nails | Hairstyles by occasion (step by step) and nail ideas derived from the outfit's colors. |
| Calendar | Monthly calendar: pick an outfit for each day. |
| Prices | Cost of each piece and outfit total (uses a per-type estimate when no price is entered). |
| Budget | Monthly limit, logged purchases and what's left. |
| Family | Share an outfit via iMessage/WhatsApp (pieces, hair, nails and cost). |
| Premium | Screen describing the optional $4.99/year plan (billing not wired yet). |

## Try it on an iPhone now (no App Store)

1. Install **Expo Go** (free) on the iPhone.
2. On the computer:
   ```bash
   cd ~/projects/closetly
   npx expo start            # same Wi-Fi network
   npx expo start --tunnel   # from anywhere
   ```
3. Scan the QR code with the iPhone camera.

## Commands

```bash
npm test            # logic tests (stylist, prices, nails)
npm run typecheck   # type checking
npx expo start      # dev server
```

## Path to the App Store

1. **Apple Developer account** — $99/year, in an adult's name (under-18s can't enroll).
2. **App icon and splash screen** (replace `assets/icon.png` and `assets/splash-icon.png`).
3. **Cloud build** with EAS (no Mac needed): `npx eas-cli build -p ios`.
4. **TestFlight** so the family can test on real iPhones.
5. **Privacy policy** (a simple page) and submit for review: `npx eas-cli submit -p ios`.
6. **Premium**: annual in-app subscription through Apple (Apple keeps 15% under the Small Business Program).

## Next ideas

- AI stylist that "sees" the photos (needs a server; cost per use must fit inside $4.99/year).
- Automatic background removal for clothing photos.
- Cloud backup and connected family accounts.

## Structure

```
src/app/          screens (Expo Router)
src/components/   reusable UI pieces
src/lib/          logic: stylist, beauty, prices, storage
```
