# Tipsy Tank: recovery and finish plan

Base: `main` at `ef2f610`. Pushed branch: `claude/sleepy-fermat-i468u9` (e47b489). Later work is local only. Nothing here is deployed.

## Run it offline

    npm ci
    npm run catalog:import     # reads .local-backup/drive (or pass a folder)
    npm run preview:offline    # local catalog, local cart, no Base44 calls
    npm test
    npm run test:e2e           # needs Playwright + Chromium installed

`catalog:import` needs `Product_export.csv` and its three PNGs from the private Drive
backup. The data is gitignored: this repository is public and the raw CSV holds an
account email.

## Verified state

- Source: the Base44 export of 2026-12-21, 5 products. CSV and 3 PNGs match the
  backup manifest (size and SHA-256).
- This is a file-level restore. It has not been imported into Base44.
- Offline preview is a stand-in: it does not test Base44 auth, permissions or storage.

## Missing before it can sell

1. Checkout and orders: code exists, switched off and untested on Base44 or Stripe.
   See LAUNCH.md.
2. Stock counts and order emails. None exist.
3. Terms of Service and Privacy Policy. None exist.
4. Social links. Removed because they pointed nowhere.
5. Verified product photos for all five products, and images for the hero, About,
   How It Works and gallery sections. All show marked placeholders.
6. The historical Product export.

## Second offline pass

- Removed: home page ratings and counts, floating "100% Upcycled" and "Fish Safe"
  cards, eco-section counter and badges, made-up video captions and handle, the About
  origin story and "thousands of builders", and two FAQ statements about "most people".
- The three catalog images are withheld in `src/lib/product-images.js`
  (`UNVERIFIED_IMAGES`). The catalog and backup are unchanged. A new file name shows
  normally; delete an entry to restore an old image.
- The cart now stays in the shopper's browser in every build. Contact is offline only
  in `preview:offline`; the normal build sends messages to Base44.
- The offline client is type-cast to the SDK client type, so type-checking does not
  prove it covers every SDK method a page might call.
- Left alone: 3 lint and 5 type errors in the sign-in and calendar boilerplate
  (AuthLayout, UserNotRegisteredError, ui/calendar, OAuthConsent).

## Owner decisions (text below is still on the site and unverified)

1. FAQ, safety: fish are safe; heaters hold temperature and shut off automatically;
   bubblers give enough oxygen; bettas or endlers are suitable. Confirm with real
   product specs or remove. Decide this one first.
2. FAQ, care: cure silicone 24 hours; cycle the tank 1-2 weeks.
3. FAQ, policy: ships to US and Canada, international "coming soon"; 30-day return on
   unopened kits, 14 days on opened unused; newsletter signup (no form exists);
   replacement parts sold at cost; connector sizes fit most bottles.
4. Contact: is hello@tipsytank.com monitored, and is "within 24 hours" true?
5. Cart: 9.99 shipping, free over 75.
6. Catalog: prices, kit contents, "Safety gloves", "aquarium-safe silicone",
   "gift-ready box", Ultimate Bundle "discounted price".
7. How It Works and home: "precision" cutter, slim heater "fits perfectly in standard
   bottles", kits "include everything you need".
8. Images: replace the three AI images, or state that they show what a buyer gets?
9. Base44: publish the new access rules, and check the live ones now (LAUNCH.md step 3).

## Order of work

1. Almog: make the decisions above; supply photos.
2. Review this branch in the offline preview.
3. Confirm Base44 access rules, then test on a non-live Base44 copy.
4. Follow LAUNCH.md for checkout, in Stripe test mode first.
5. Publish only with Almog's explicit go-ahead.

## Undo

Each pass is its own commit; `main` is untouched.
