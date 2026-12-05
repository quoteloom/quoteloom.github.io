Source: https://quoteloom.github.io/airbnb-profit-calculator/

# Free Airbnb income and profit calculator for short-term rentals

Last reviewed: December 2026 · Quoteloom

Nightly rate × occupancy is the income starting point. This page then subtracts fees and costs to estimate cash flow, cash-on-cash return and the occupancy you would need to break even. No signup; everything runs in your browser and nothing is stored.

Quoteloom is not affiliated with, endorsed by, or sponsored by Airbnb.

Average nightly rate ($)
Occupancy (% of nights)
Average length of stay (nights)
Cleaning fee charged to the guest ($)
Platform + payment fees (% of gross)
Lodging tax you remit (% of lodging)
Cleaning cost you pay (per stay) ($)
Supplies per stay ($)
Co-host / manager fee (% of net)
Monthly housing payment ($)
Utilities per month ($)
Other fixed costs per month ($)
Property tax + insurance (per year) ($)
Cash invested ($)

Occupied nights—

Gross booking—

Net booking—

Variable contribution—

Fixed annual costs—

Cash flow (annual)—

Cash flow (monthly avg.)—

Cash-on-cash—

Break-even occupancy—

This page uses one average rate and occupancy over 365 days. Housing payment is the mortgage or rent you type in; tax, insurance and other fixed costs are annualized as entered. Example values shown; use your own. Month-by-month seasonality is in the spreadsheet.

## How this Airbnb income calculator works

This free Airbnb profit calculator uses one average nightly rate and one occupancy over a 365-day year, together with the fees and costs you type in. The steps are:

- **Occupied nights** = 365 × occupancy. **Stays** = occupied nights / average length of stay (0 if the stay length is 0).
- **Lodging revenue** = occupied nights × nightly rate. **Cleaning-fee revenue** = stays × guest cleaning fee. **Gross booking** = lodging + cleaning-fee revenue.
- **Platform fees** = gross booking × the platform percentage. **Lodging tax remitted** = lodging revenue × the lodging-tax percentage. **Net booking** = gross − platform fees − lodging tax.
- **Variable contribution** = net booking − (stays × (cleaning cost + supplies)) − (net booking × co-host percentage).
- **Fixed annual costs** = 12 × (housing payment + utilities + other monthly costs) + annual property tax and insurance.
- **Cash flow** = variable contribution − fixed annual costs. **Cash-on-cash** = annual cash flow / cash invested (n/a if cash invested is $0).
- **Break-even occupancy** = fixed annual costs / variable contribution at 100% occupancy (same rate and fees). If that contribution is $0 or less, the result is “Not reachable.”

**Not financial advice.** This is an educational estimate based only on what you enter. It ignores income taxes, depreciation, selling costs and changes in platform or tax rules. Verify numbers and talk to qualified professionals before you buy, lease or list a property.

## Airbnb revenue vs income vs profit

People looking for an Airbnb revenue calculator, an income figure or a profit figure are often naming three different totals. On this page they map to the lines the calculator already prints, from the formulas above:

- **Revenue** is the gross booking: what guests pay for the stay. That is lodging (occupied nights × the nightly rate) plus the cleaning fees you charge.
- **Income**, as used here, is the net booking: what is left after the platform and payment fee, and after lodging tax if you remit it. It is not a tax figure.
- **Profit** is cash flow: net booking minus cleaning and supply costs, any co-host or manager percentage, and your fixed annual costs (housing payment, utilities and the other fixed costs you enter).

The page does not add a separate “revenue” output line. Change the inputs and the three totals move together.

## Worked example: what $165 a night at 62% occupancy earns

These are the calculator’s own default inputs, labeled as examples, not a market survey or a typical listing. The nightly rate is $165, occupancy is 62%, the average stay is 3.5 nights, the guest cleaning fee is $125, platform and payment fees are 15% of gross booking, lodging tax is 6% of lodging, cleaning costs $85 and supplies $12 per stay, the co-host fee is 0%, the monthly housing payment is $1,362, utilities are $180 a month, other fixed costs are $149 a month, property tax and insurance are $4,400 a year, and cash invested is $92,000. Every figure below is produced by the same formula the page uses (`assets/airbnb.js`).

| Line | Amount |
| --- | --- |
| Occupied nights (365 × 62%) | 226.3 |
| Stays (occupied nights ÷ 3.5) | 64.657 |
| Lodging revenue | $37,339.50 |
| Cleaning-fee revenue | $8,082.14 |
| Gross booking (revenue) | $45,421.64 |
| Platform fee (15% of gross) | $6,813.25 |
| Lodging tax remitted (6% of lodging) | $2,240.37 |
| Net booking | $36,368.03 |
| Cleaning and supplies costs | $6,271.74 |
| Fixed annual costs | $24,692.00 |
| Cash flow (annual) | $5,404.28 |
| Cash flow (monthly average) | $450.36 |
| Cash-on-cash | 5.87% |
| Break-even occupancy | 50.87% |

Occupied nights = 365 × 0.62 = 226.3. Stays = 226.3 ÷ 3.5. Lodging = 226.3 × $165. Cleaning-fee revenue = stays × $125. Platform fees are 15% of gross booking; lodging tax is 6% of lodging only. Cleaning and supplies = stays × ($85 + $12). Fixed annual costs = 12 × ($1,362 + $180 + $149) + $4,400 = $24,692. Cash flow = variable contribution minus those fixed costs. Break-even occupancy is fixed costs divided by the variable contribution at 100% occupancy with the same $165 rate and fees. If you change any input, the results panel updates; the table above is the default example only.

## Airbnb host fee

Airbnb’s published single host fee is **15.5% for most hosts**. As of October 13, 2026, [Airbnb’s host fee article](https://www.airbnb.com/resources/hosting-homes/a/how-much-does-airbnb-charge-hosts-288) states that Airbnb has moved to a single service fee structure: a 15.5% fee paid by hosts, applied to the nightly price and to optional host-added fees such as a cleaning fee or pet fee, and deducted from the payout. The same article notes an exception: listings in Brazil and Mexico pay 16%. The [Airbnb service fees Help Center article](https://www.airbnb.com/help/article/1857) describes the same single-fee structure and the older split-fee structure that Airbnb has been phasing out, and says remaining hosts typically pay 14%–16%. Both pages were checked on December 4, 2026. Airbnb also says the information may have changed since publication, so confirm the fee on your own listing.

This page’s platform default is 15%, so type **15.5** to match if you are on that single-fee structure. Hosts on other fee structures, or on another platform, should type the percentage that applies to them. The worked example above uses the page default of 15%, not 15.5%. [The guide on calculating Airbnb profit](https://quoteloom.github.io/guides/calculate-airbnb-short-term-rental-profit/) walks through the same fee and a year of arithmetic.

## Methodology and limitations

This page uses one average rate and occupancy over 365 days. It does not model month-by-month seasonality, a calculated mortgage, rental arbitrage, income-tax filings, depreciation, refinancing, selling costs, or changes in platform or tax rules. Housing payment is the mortgage or rent you type in; tax, insurance and other fixed costs are annualized as entered. All numbers shipped as defaults are example data, not market rates, occupancy data or recommendations. The Airbnb occupancy and break-even figure is the year-round occupancy, at the rate and fees you entered, that makes cash flow zero; it is not a typical occupancy for any city. There is no named individual author. Last reviewed: December 2026. This is an educational estimate, not financial, investment, tax or legal advice. Quoteloom is not affiliated with, endorsed by, or sponsored by Airbnb.

## Need month-by-month seasonality, a rate planner, or templates to run the listing?

The Quoteloom **Short-Term Rental Profit & Launch Kit** includes the same profit calculator spreadsheet as before: a nightly rate and occupancy for each month, an owned property with a mortgage compared against a lease (rental arbitrage) side by side, and cash flow, break-even occupancy, cash-on-cash return and furnishing amortization. It also includes a nightly-rate and cleaning-fee planner, a monthly P&L with an owner statement, and templates for turnovers, a sample cleaner agreement, guest messages, house rules and year-end records. US$15. The files are planning tools and samples, not financial, tax or legal advice.

[Get the Short-Term Rental Profit & Launch Kit: US$15](https://quoteloom.gumroad.com/l/airbnb-profit-calculator)

Own or run more than one rental? The **Property Investor Business Kit** includes the rental analyzer and the same profit-calculator workbook that is in the Short-Term Rental Profit & Launch Kit (not the kit's rate planner, monthly P&L or templates), plus a 4-property deal comparison workbook, a rent roll and income/expense tracker with Schedule E-style categories (not tax advice), turnover and move-in/move-out inspection checklists, a sample lease addendum and sample short-term rental house rules (samples, not legal advice; check local law), and tenant/guest message scripts. US$24.

[Get the Property Investor Business Kit: US$24](https://quoteloom.gumroad.com/l/property-investor-calculator-bundle)

A related workbook, sold separately and not included in the Property Investor Business Kit, is the [House Flip Deal Analyzer](https://quoteloom.github.io/house-flip-calculator/) (US$15), for purchase, rehab, holding costs, profit, ROI and the 70% rule.

Want a Notion workspace for properties, bookings, turnovers and a monthly owner statement? [Rental Host OS](https://quoteloom.github.io/rental-host-os/) is a companion to the calculators and the kit, not a replacement. It is a planning template, not property-management software, and not legal or investment advice. US$29.

A free printable [vacation rental turnover checklist](https://quoteloom.github.io/rental-turnover-checklist/) is also on the site.

[About Rental Host OS](https://quoteloom.github.io/rental-host-os/)

[Get Rental Host OS: US$29](https://quoteloom.gumroad.com/l/rental-host-os)

[Read the guide on calculating Airbnb profit](https://quoteloom.github.io/guides/calculate-airbnb-short-term-rental-profit/)

[More about the spreadsheet](https://quoteloom.github.io/#airbnb-profit)

## Frequently asked questions

### How do I estimate Airbnb or short-term rental profit?

Start with the nightly rate and occupancy you actually expect, not a best-case month. Multiply occupied nights by the rate, add cleaning fees you charge guests, then subtract platform fees, lodging tax you remit, cleaning and supply costs, and your monthly housing payment, utilities and other fixed costs. The result is estimated cash flow, not a guarantee.

### How do I calculate Airbnb income or revenue?

Occupied nights are 365 times the occupancy you enter. Lodging is occupied nights times your nightly rate, and cleaning-fee bookings are stays times the guest cleaning fee you charge (stays equal occupied nights divided by average length of stay). That booking total is the income starting point. The calculator then subtracts platform and payment fees, lodging tax you remit, cleaning and supply costs, any co-host or manager percentage, and your monthly housing payment, utilities and other fixed costs. The result is estimated cash flow, not a tax figure and not a separate revenue line.

### What occupancy should I assume?

There is no typical rate that works everywhere. This page ships with an example occupancy of 62% and a $165 average nightly rate so the math is visible. Use your own figures, and remember occupancy and rates usually change by month — the spreadsheet lets you enter all 12 months.

### What is a good occupancy rate to break even?

There is no occupancy rate that is good in every market, and this page does not publish a typical occupancy. On the example inputs in the worked example ($165 a night, the costs on the form, and the 15% platform default), the calculator’s break-even occupancy is 50.87%. That is the year-round occupancy, at that $165 rate, that makes annual cash flow zero. If you change the rate, fees or costs, the break-even occupancy changes. Type your own figures.

### Does this include Airbnb or Vrbo fees and lodging tax?

Yes, as percentages you enter. The example uses 15% for platform and payment fees on gross booking (lodging plus the guest cleaning fee) and 6% lodging tax on lodging revenue only, assuming you remit it. Airbnb’s published single host fee is 15.5% for most hosts; type 15.5 if that applies to you. Replace both percentages with the rates that apply to your listing and jurisdiction.

### What is on this page versus the spreadsheet?

This free calculator uses one average nightly rate and one occupancy for a 365-day year, and you type the monthly housing payment yourself. The Quoteloom spreadsheet adds month-by-month seasonality, two scenarios side by side, own-versus-lease (rental arbitrage), a calculated mortgage payment, furnishing amortization and tax or maintenance reserves.

### Is this financial advice?

No. It is an educational estimate that uses only the numbers you enter, plus the example figures shown on the page. It is not financial, investment, tax or legal advice, and it is not a market survey. Platform fees, occupancy taxes and local short-term-rental rules change. Verify every number and consult qualified professionals before you buy, lease or list a property.

Other free calculators: [house flip](https://quoteloom.github.io/house-flip-calculator/), [pressure washing](https://quoteloom.github.io/pressure-washing-price-calculator/), [house cleaning](https://quoteloom.github.io/house-cleaning-price-calculator/), [lawn care](https://quoteloom.github.io/lawn-care-price-calculator/), [rental cash flow](https://quoteloom.github.io/rental-calculator/), [trucking cost per mile](https://quoteloom.github.io/trucking-cost-per-mile-calculator/).
