# Tipsy Tank: recovery and finish plan

Base: `main` at `ef2f610`. Work branch: `claude/sleepy-fermat-i468u9`. Nothing here is deployed.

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

1. Checkout and payment. None exists; the button is now disabled. Stripe packages are
   installed but unused.
2. Orders, stock, tax and order confirmation email. None exist.
3. Terms of Service and Privacy Policy. None exist.
4. Social links. Removed because they pointed nowhere.
5. Photos for Window Bridge Kit and Maze Extension Kit, and for the hero, About,
   How It Works and video sections. All show marked placeholders.
6. The historical Product export.

## Check before launch (left unchanged; not verified by anyone here)

- Home page figures: 10K+ bottles saved, 5K+ builders, 4.9 rating, 12,847 counter.
  They are hard-coded. About also says "thousands of builders" and tells an origin story.
- FAQ: US/Canada shipping, 30/14-day returns, heater auto shut-off, newsletter,
  replacement parts, fish advice. Contact: hello@tipsytank.com, 24-hour replies.
- Cart: 9.99 shipping, free over 75.
- Product images: the file names say they are ChatGPT images, so confirm they show
  what a buyer receives. They carry Tito's and Jameson branding, and two show
  goldfish in a single bottle, which conflicts with the site's own small-species note.
- `base44/entities/CartItem.jsonc` and `ContactMessage.jsonc` declare no access rules.
  Check in Base44 that visitors cannot read other people's carts or messages.

## Order of work

1. Almog: decide the claims and images above; supply the missing files.
2. Review this branch in the offline preview.
3. Confirm Base44 access rules, then test on a non-live Base44 copy.
4. Add checkout (needs a payment account and a spending/legal decision).
5. Publish only with Almog's explicit go-ahead.

## Undo

All changes are local commits on the work branch; `main` is untouched.
