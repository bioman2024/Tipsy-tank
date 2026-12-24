# Launching Tipsy Tank

The Drive buying list has no suppliers or prices filled in, so treat the kits as
unproven until step 1 is done. Do the steps in order; each protects the next.

## 1. Prove one kit (owner)

- Pick the Starter Kit only. Buy parts for the 10-unit test run on the buying list.
- Build one. Run heater and pump in a real bottle for at least two weeks and log the
  temperature. Note build time and anything that broke.
- Photograph the finished build and the box contents. Use unbranded bottles.
- Fill in the real cost of parts, box and postage.

What is left per order after card fees, to cover parts, box, postage and profit
(assumes Stripe's US rate of 2.9% + $0.30 and current site prices; check your rate):

| Order | Customer pays | Left after fee |
|---|---|---|
| Starter $39 + 9.99 shipping | 48.99 | 47.27 |
| Maze $29 + 9.99 | 38.99 | 37.56 |
| Window Bridge $39 + 9.99 | 48.99 | 47.27 |
| Deluxe $69 + 9.99 | 78.99 | 76.40 |
| Ultimate $99, ships free | 99.00 | 95.83 |

The Ultimate Bundle promises the contents of all four kits ($176 bought separately)
and pays its own postage. Cost it before selling it.

## 2. Business basics (owner, with professional advice)

- Business registration, bank account, sales tax registration.
- Product liability insurance: glass cutting, mains or USB heating, water, animals.
- Supplier proof that heater and pump are certified for sale in your market.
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
4. Set `is_sellable` to true on the Starter Kit only.
5. Build the site with `VITE_CHECKOUT_ENABLED=true`.
6. Buy with a Stripe test card. Check the Order record, address and total.

## 5. Go live

- Settle the claims listed in RECOVERY_PLAN.md.
- Add the photo and policies, then swap in live keys and a live webhook secret.
- Buy one kit yourself with a real card, ship it, refund it.
- Sell the 10 test units before ordering more.

## Daily running

Check Order for `paid`, pack, ship, add the tracking number, set `shipped`. Refund in
Stripe, then set `refunded`. Turn on Stripe's customer receipts; the site sends no
email itself. There is no stock count: set `is_sellable` to false when you run out.

## Not tested

The functions were tested in Node with fake Stripe and Base44. They have not run on
Base44 or against Stripe. Step 4 is that test.
