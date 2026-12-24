# Launching Tipsy Tank

No kit has been built and there is no stock. So the site is now a waitlist, and the
store stays hidden until there is a proven product (`VITE_STORE_OPEN=true` shows it).

## The decision

Start with one product: a planted bottle. The customer supplies a clear bottle. No
fish, heater, pump or glass cutting.

Why: heaters, cutting and live animals bring most of the risk, cost and testing. Cheap
USB heaters are listed for tanks up to about 1 gallon, and a liquor bottle is well
under that. Similar plant kits without fish are listed at roughly $20 to $70.
Fish kits, connected bottles and the $99 bundle wait until this one sells.

Not proven yet: that plants thrive in a narrow bottle, and that people will pay enough.

## 1. The next 30 days (owner)

**This week.** Buy retail parts for three bottles: aquarium gravel, plant substrate, long
tweezers, a funnel, a bottle brush, water conditioner, and two easy plant types from a
local aquarium shop. Keep the receipts. Build all three and time yourself. Film it.

**Days 7 to 30.** Put them in different light. Photograph each weekly. Note algae, smell,
cloudy water and dead plants. Do not add animals.

**Same time.** Put up the waitlist and post the build video where plant and aquarium
people already are. No paid ads.

**Day 30, decide:**

| Result | Do this |
|---|---|
| 2 of 3 bottles healthy, 50+ strangers signed up, 15+ would pay $35 or more | Make 10 kits by hand |
| People want it, bottles fail | Change the design, run 30 more days |
| Bottles work, few sign-ups | Change the offer or stop. You have only spent a small parts bill |

These thresholds are judgment calls, not industry figures. Friends do not count.

**Packaging.** Use a plain mailer with a printed sticker and card for the first 10. Order
custom boxes only after they sell, since printers usually want a large minimum order.

**Margin.** Put the receipts in the cost calculator. The remembered $10 to $20 margin is
for a different kit and has no records behind it.

## California notes (confirm before selling)

- CDTFA: a seller's permit is needed to sell goods; there is no fee for it.
- CDFA: selling plants needs a nursery licence, with a minimum fee cited at $150 a year.
  Leave plants out of the box at first, or ask nurseryservices@cdfa.ca.gov.
- A site that collects email addresses must post a privacy policy. A draft page is in
  the site; read it and correct it before publishing.
- Also ask a professional about business registration and Proposition 65.

## 2. Business basics (owner, with professional advice)

- Business registration, bank account, sales tax registration.
- Product liability insurance.
- If a heater or pump is ever added: supplier proof of electrical certification.
- Terms, privacy, returns and shipping policy.

## 3. Close the data exposure (owner, in Base44; do this first if the site is live)

The repo declared no access rules, and Base44's own CLI treats a missing rule as
"everyone". Check ContactMessage, CartItem and Product on the live app. This branch
adds rules: only admins read messages and orders, only admins change products.
Publishing the CartItem rule also stops the old site's cart, so publish rules and
site together. ContactMessage and Product rules are safe on their own.

## 4. Turn on checkout in Stripe test mode

1. Create a Stripe account. Never put its keys in this repo or in chat.
2. In Base44, set these function secrets:
   - `STRIPE_SECRET_KEY` (test key), `STRIPE_WEBHOOK_SECRET`
   - `SITE_URL`, for example the address of the test copy
   - `SHIPPING_COUNTRIES`, for example `US`
   - `STRIPE_AUTOMATIC_TAX` = `true` only once Stripe Tax is set up
   - `CHECKOUT_ENABLED` = `true`
3. In Stripe, add a webhook to the `stripeWebhook` function's URL (shown in Base44) for
   `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
4. Create the planted bottle product and set `is_sellable` to true on it only.
5. Rewrite the store pages for that product, then build with `VITE_STORE_OPEN=true` and
   `VITE_CHECKOUT_ENABLED=true`.
6. Buy with a Stripe test card. Check the Order record, address and total.

## 5. Go live

- Settle the claims listed in RECOVERY_PLAN.md.
- Add the photo and policies, then swap in live keys and a live webhook secret.
- Buy one kit yourself with a real card, ship it, refund it.
- Rewrite the privacy policy for orders, and sell the 10 test units before ordering more.

## Daily running

Check Order for `paid`, pack, ship, add the tracking number, set `shipped`. Refund in
Stripe, then set `refunded`. Turn on Stripe's customer receipts; the site sends no
email itself. There is no stock count: set `is_sellable` to false when you run out.

## Not tested

The functions were tested in Node with fake Stripe and Base44. They have not run on
Base44 or against Stripe. Step 4 is that test.
