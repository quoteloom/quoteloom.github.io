Source: https://quoteloom.github.io/guides/calculate-airbnb-short-term-rental-profit/

[Home](https://quoteloom.github.io/) · [Guides](https://quoteloom.github.io/guides/) · Airbnb profit: how to calculate if a short-term rental will make money

# Airbnb profit: how to calculate if a short-term rental will make money

Published 2026-11-21 · Quoteloom

**Not financial, investment, tax or legal advice.** A short-term rental can look like a high nightly rate and still lose money once empty nights, platform fees, lodging tax, cleaning, utilities, and the mortgage or lease are in the picture. This guide walks through a straightforward annual model you can compute by hand or in the [free Quoteloom Airbnb profit calculator](https://quoteloom.github.io/airbnb-profit-calculator/). The numbers in the worked example are the calculator’s example inputs, not market rates, not a typical occupancy, and not a prediction that a property will earn what the example earns.

If someone quotes you a national average occupancy or a “typical” cash-on-cash return and cannot show a source, do not build an offer on it. This page does not invent those figures. It shows the formulas, then plugs in a clearly labeled example so you can replace every input with your own.

Some links on this page are affiliate links. If you buy or subscribe through them, Quoteloom may earn a commission, at no extra cost to you. See our [affiliate disclosure](https://quoteloom.github.io/affiliate-disclosure/).

## The cash-flow identity

For a year of 365 days, with one average nightly rate and one occupancy rate (a simplification; real listings move by month):

- **Occupied nights** = 365 × occupancy.
- **Stays** = occupied nights / average length of stay (or 0 if the stay length is 0).
- **Lodging revenue** = occupied nights × nightly rate.
- **Cleaning-fee revenue** = stays × the cleaning fee you charge guests.
- **Gross booking** = lodging revenue + cleaning-fee revenue.
- **Platform and payment fees** = gross booking × the platform fee percentage.
- **Lodging tax remitted** = lodging revenue × the lodging-tax percentage, if you are the one who remits it. (Some jurisdictions tax more than the nightly rate; use the rule that applies to you.)
- **Net booking** = gross booking − platform fees − lodging tax remitted.
- **Variable contribution** = net booking − stays × (your cleaning cost + supplies per stay) − (net booking × co-host or manager percentage).
- **Fixed annual costs** = 12 × (monthly housing payment + utilities + other monthly fixed costs) + annual property tax and insurance.
- **Cash flow** = variable contribution − fixed annual costs.
- **Cash-on-cash return** = annual cash flow / cash invested, or “n/a” if cash invested is $0.

Housing payment, on this free-page model, is the mortgage or rent *you type in*. The paid spreadsheet can calculate a mortgage payment from price, down payment, rate, and term, and it can compare an owned property with a lease (rental arbitrage) on the same sheet.

## Fees you can actually look up

Platform fees are not a guess, and they are not the same on every channel. As of October 13, 2026, [Airbnb’s host fee article](https://www.airbnb.com/resources/hosting-homes/a/how-much-does-airbnb-charge-hosts-288) states that Airbnb has moved to a single service fee structure: a **15.5% fee paid by hosts**, applied to the nightly price and to optional host-added fees such as a cleaning fee or pet fee, and deducted from the payout. The same article notes an exception: listings in Brazil and Mexico pay **16%**. Airbnb also says the information may have changed since publication, so confirm the fee on your own listing before you rely on it. The [Airbnb service fees Help Center article](https://www.airbnb.com/help/article/1857) describes the same single-fee structure and the older split-fee structure that Airbnb has been phasing out.

That official 15.5% (or 16% in Mexico and Brazil) is a better default than a round 15% if you host on Airbnb today — but only if you are actually on the single-fee structure, and only for Airbnb. A second channel (for example Vrbo) may use a different fee. If a guest books off-platform, the fee may be zero and you may pay payment processing separately. Put the percentage that applies to the booking you are modeling in the formula, not a blended number you cannot explain.

Lodging or occupancy tax is local. There is no single U.S. rate that belongs in a national guide, and this page will not invent one. Look up the rate and the tax base for the city and county of the property (and whether the platform remits it or you do). The worked example uses 6% of lodging revenue only because that is the free calculator’s editable example, not because 6% is typical.

## Worked example (example inputs, not a forecast)

The free calculator ships with these example figures so the math is visible: $165 average nightly rate, 62% occupancy, 3.5-night average stay, $125 guest cleaning fee, $85 cleaning cost and $12 supplies per stay, 0% co-host fee, $1,362 monthly housing payment, $180 utilities, $149 other monthly fixed costs, $4,400 a year for property tax and insurance, and $92,000 cash invested. We will use Airbnb’s published 15.5% host fee in the arithmetic below (the calculator’s default field is a round 15% you can edit).

Occupied nights = 365 × 0.62 = **226.3 nights**.

Stays = 226.3 / 3.5 = **64.66 stays**.

Lodging revenue = 226.3 × $165 = **$37,339.50**.

Cleaning-fee revenue = 64.6571 × $125 = **$8,082.14**.

Gross booking = **$45,421.64**.

Platform fees = $45,421.64 × 0.155 = **$7,040.35**.

Lodging tax remitted = $37,339.50 × 0.06 = **$2,240.37**.

Net booking = $45,421.64 − $7,040.35 − $2,240.37 = **$36,140.92**.

Variable stay costs = 64.6571 × ($85 + $12) = **$6,271.74**. There is no co-host percentage in this example, so variable contribution = $36,140.92 − $6,271.74 = **$29,869.18**.

Fixed annual costs = 12 × ($1,362 + $180 + $149) + $4,400 = 12 × $1,691 + $4,400 = $20,292 + $4,400 = **$24,692**.

**Annual cash flow** = $29,869.18 − $24,692 = **$5,177.18**, or about **$431.43** per month on average.

**Cash-on-cash** = $5,177.18 / $92,000 = **5.63%**.

That is the result of this set of example inputs. Change occupancy, the nightly rate, the housing payment, or the fee percentage and the cash flow can change sign. It is not a return you should expect from “an Airbnb.”

## Break-even occupancy

A useful companion number is the occupancy that would make annual cash flow exactly zero, holding the nightly rate, stay length, fees, and fixed costs constant:

**Break-even occupancy = fixed annual costs / variable contribution at 100% occupancy.**

If the contribution at 100% occupancy is zero or negative, break-even is not reachable: even a full calendar cannot cover the fixed costs at that rate and cost structure.

In the example, a full 365 nights would be 365 / 3.5 = 104.29 stays. Lodging would be 365 × $165 = $60,225.00. Cleaning-fee revenue would be $13,035.71. Gross booking would be $73,260.71. Platform fees at 15.5% would be $11,355.41. Lodging tax would be $3,613.50. Net booking would be $58,291.80. Variable stay costs would be $10,115.71. Variable contribution at 100% occupancy would be **$48,176.09**.

Break-even occupancy = $24,692 / $48,176.09 = **51.25%**.

The example’s 62% occupancy sits above that floor, which is why the cash flow is positive. If realized occupancy came in at the floor, cash flow would be about zero before any surprise repairs. If it came in below, the year would be cash-flow negative on this model. The 51.25% figure is also not a goal to advertise; it is a stress test of the rate and the cost stack you entered.

## What a single annual average will miss

Real listings are seasonal. A midweek January rate is not a June weekend rate, and a 62% year-round occupancy can hide a packed summer and a hollow winter. An annual average is good enough to see whether the story is even close. It is not good enough to decide on a purchase or a lease by itself.

The [Short-Term Rental Profit & Launch Kit](https://quoteloom.github.io/#airbnb-profit) includes that spreadsheet: a nightly rate and occupancy for each month, two scenarios side by side, an owned property with a mortgage (including 0% interest and all-cash) or a lease you re-list (rental arbitrage), furnishing setup with an amortization line that is shown but not subtracted from cash flow (because that cash is already in cash invested), and the same break-even and cash-on-cash results, plus a nightly-rate and cleaning-fee planner, a monthly P&L with an owner statement, and templates for turnovers, a sample cleaner agreement, guest messages, house rules and year-end records. The free page leaves the month-by-month and own-versus-lease pieces out on purpose.

Cash flow on this model is also not profit after income tax, depreciation, or a future sale. Local short-term-rental rules can limit nights, require permits, or ban the use altogether. None of that is in the arithmetic above. Verify the numbers and the rules, and talk to qualified professionals, before you buy, lease, or list a property.

**Run the annual model with your own rate, occupancy, and costs.** The free calculator uses the formulas in this guide for a 365-day year. The Short-Term Rental Profit & Launch Kit includes a spreadsheet with month-by-month seasonality and an own-versus-lease comparison, plus a rate planner, a monthly P&L and templates. It is an educational estimating tool, not a forecast. US$15.

[Open the free Airbnb profit calculator](https://quoteloom.github.io/airbnb-profit-calculator/)

[Get the Short-Term Rental Profit & Launch Kit: US$15](https://quoteloom.gumroad.com/l/airbnb-profit-calculator)

Also comparing deals or keeping the books? The **Property Investor Business Kit** includes the rental analyzer and the same profit-calculator workbook that is in the Short-Term Rental Profit & Launch Kit (not the kit's rate planner, monthly P&L or templates), plus a deal comparison workbook, a rent roll and income/expense tracker, turnover and inspection checklists, sample house rules (not legal advice) and tenant/guest message scripts.

[Get the Property Investor Business Kit: US$24](https://quoteloom.gumroad.com/l/property-investor-calculator-bundle)

Want a Notion workspace for properties, bookings, turnovers and a monthly owner statement? [Rental Host OS](https://quoteloom.github.io/rental-host-os/) is a companion to the calculators and the kit, not a replacement. It is a planning template, not property-management software, and not legal or investment advice. US$29.

[About Rental Host OS](https://quoteloom.github.io/rental-host-os/)

[Get Rental Host OS: US$29](https://quoteloom.gumroad.com/l/rental-host-os)

## Calendars, messages, and more than one channel

The annual model tells you whether the story is even close. It will not sync calendars, answer guest messages, or post the same listing on more than one booking site. If you want software for that operational layer, look at [Hospitable](https://hospitable.com/partners/refer?utm_source=affiliates&utm_medium=blog&utm_campaign=SHSMMSSQ). Hospitable also has a free plan; a referral still has to connect an active listing to qualify. If you sign up through that link, Hospitable pays Quoteloom a $200 commission, and you get 25% off your Hospitable bill for three months, per [Hospitable’s affiliate page](https://hospitable.com/affiliates). Compare current features and pricing with your own property count. This is not a forecast, and the software does not change local short-term-rental rules.

## Related guides

- [Rental arbitrage: how to tell if leasing a unit to re-list it can cover the rent](https://quoteloom.github.io/guides/rental-arbitrage-can-it-cover-the-rent/)
- [Short-term rental turnover cleaning checklist (with cost math)](https://quoteloom.github.io/guides/short-term-rental-turnover-cleaning-checklist/)
- [How to create an owner statement for a vacation rental](https://quoteloom.github.io/guides/how-to-create-a-vacation-rental-owner-statement/)
- [How to track short-term rental income records](https://quoteloom.github.io/guides/how-to-track-airbnb-income-for-taxes/)
- [How to set cleaning fees for a vacation rental](https://quoteloom.github.io/guides/how-to-set-vacation-rental-cleaning-fees/)
- [How to track maintenance across rental properties](https://quoteloom.github.io/guides/how-to-track-rental-property-maintenance/)
- [How to calculate rental property cash flow and cap rate](https://quoteloom.github.io/guides/rental-property-cash-flow/)
- [Free long-term rental cash flow calculator](https://quoteloom.github.io/rental-calculator/)
- [How much to charge for pressure washing (2026 pricing guide)](https://quoteloom.github.io/guides/how-much-to-charge-for-pressure-washing/)
- [How to price house cleaning jobs](https://quoteloom.github.io/guides/how-to-price-house-cleaning-jobs/)

## Sources

- Airbnb, “How much does Airbnb charge hosts?,” published October 13, 2026. <https://www.airbnb.com/resources/hosting-homes/a/how-much-does-airbnb-charge-hosts-288>. Figures cited: single 15.5% host service fee on nightly price and host-added fees; 16% for listings in Brazil and Mexico.
- Airbnb Help Center, “Airbnb service fees.” <https://www.airbnb.com/help/article/1857>. Describes the single-fee structure and the older split-fee structure being phased out.

Example calculator inputs are not market data. This page is not financial, investment, tax or legal advice and not a prediction of occupancy or return.
