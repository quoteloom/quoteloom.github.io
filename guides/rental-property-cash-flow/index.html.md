Source: https://quoteloom.github.io/guides/rental-property-cash-flow/

[Home](https://quoteloom.github.io/) · [Guides](https://quoteloom.github.io/guides/) · How to calculate rental property cash flow and cap rate

# How to calculate rental property cash flow and cap rate

Published 2026-11-22 · Quoteloom

**Not financial, investment, tax or legal advice.** A rental can look fine if you only subtract the mortgage from the rent, and still leave almost nothing — or go negative — once vacancy and operating expenses are in the picture. This guide walks through a cash-flow model you can compute by hand or in the [free Quoteloom rental cash flow calculator](https://quoteloom.github.io/rental-calculator/). The worked example uses the calculator’s example inputs. They are not market rents, not a typical cap rate, and not a deal you should copy.

Figures below come only from sources we opened, linked in the source list: the Census Bureau’s third-quarter 2026 vacancy release, Freddie Mac’s mortgage survey, the National Apartment Association’s CAM formula guide, Investopedia’s NOI and cap-rate entries, J.P. Morgan’s cash-on-cash note, and IRS Publication 527 (2025). Official averages are not your vacancy rate or the rate a lender will quote you on an investment property.

## The identities: NOI, cash flow, cap rate, cash-on-cash

Keep financing out of operating income, then bring the loan back when you measure cash in your pocket. That split is what makes two properties with different mortgages comparable. The National Apartment Association’s CAM formula guide defines net operating income as effective gross income minus operating expenses, “before mortgage debt service and capital expenditures (or replace reserve payments) are deducted.” Investopedia’s NOI entry says the same in plainer language: revenue minus operating expenses, excluding principal and interest, capital expenditures, depreciation and income tax.

The free calculator uses a simplified single-unit version of those identities:

- **Loan amount** = purchase price × (1 − down-payment percent).
- **Monthly mortgage payment** (principal and interest) = the standard fully amortizing payment on that loan, or loan / number of months if the interest rate is 0. If there is no loan, the payment is $0.
- **Monthly NOI** = monthly rent × (1 − vacancy rate) − monthly operating expenses.
- **Monthly cash flow** = monthly NOI − monthly mortgage payment.
- **Cap rate** = (monthly NOI × 12) / purchase price.
- **Cash-on-cash return** = (monthly cash flow × 12) / (down payment + closing costs).

NAA writes cap rate as NOI ÷ purchase price, and cash-on-cash return as cash flow ÷ down payment (or initial equity). J.P. Morgan’s commercial real estate note uses the same cash-on-cash formula with pre-tax annual cash flow defined as NOI minus debt service, and it includes down payment, closing costs and initial improvements in cash invested. The free calculator includes the down payment and closing costs; it does not have a separate “initial repairs” box. If you will spend money on work before the first lease, add that amount to closing costs, or use the spreadsheet, which can split expense lines and compare up to three properties.

Two traps follow directly from those definitions. First, property taxes, insurance, HOA dues, maintenance, management and owner-paid utilities are operating expenses, not “the mortgage.” If your bank payment is PITI (principal, interest, taxes and insurance), do not also put the same taxes and insurance in operating expenses, and do not leave them out of both places. Second, NAA’s full cash-flow formula is NOI minus debt service minus capital expenditures minus replacement reserves. The free calculator subtracts only the mortgage payment. A roof, an HVAC replacement or a reserve you should be funding will not appear unless you put them in the expense line yourself.

## Context from official sources — and what it is not

A vacancy allowance is a planning number for lost rent, not a forecast, and it is not the same statistic as the Census rental vacancy rate. The Census Bureau’s third-quarter 2026 Housing Vacancies and Homeownership release, dated October 28, 2026, reported a national rental vacancy rate of **7.6 percent**, higher than 7.1 percent in the third quarter of 2025 and 7.3 percent in the second quarter of 2026. That figure is the share of the rental inventory vacant and for rent, nationwide. Your building and your city can differ. The calculator’s example uses a 6 percent allowance so the formula is visible; that is not a recommended rate and it is not the Census number.

Mortgage rates move, and a survey rate is often not the rate on an investment loan. Freddie Mac’s Primary Mortgage Market Survey for the week of November 19, 2026, put the 30-year fixed-rate mortgage at **7.28 percent**, up from 7.11 percent the prior week and 6.26 percent a year earlier. The 15-year fixed rate averaged 6.66 percent. The survey is built from conventional, conforming, single-family purchase applications; the historical PMMS profile is an owner-occupied one-unit loan with good or excellent credit and about 20 percent down. It is not a quote for a 25 percent-down investment property, which often prices higher. The calculator’s example uses 7 percent so you can see the payment math. Replace it with the rate you are actually offered.

Investopedia notes that cap rate is most useful for comparing similar properties, not as a sole measure of a deal, because it ignores leverage, the time value of money and future improvements. J.P. Morgan makes the matching point about cash-on-cash return: it describes one period, usually a year, and does not capture loan paydown, appreciation, later capital spending or a sale. Neither source names a rate you should require.

## Worked example (calculator defaults, not a recommended deal)

The free calculator ships with this clearly labeled example so you can see the math and then overwrite every input.

| Example input | Value |
| --- | --- |
| Purchase price | $240,000 |
| Closing costs | $12,200 |
| Down payment | 25% ($60,000) |
| Interest rate / term | 7% / 30 years |
| Monthly rent | $2,100 |
| Vacancy allowance | 6% |
| Monthly operating expenses | $764 |

The loan is $240,000 × 0.75 = **$180,000**. The monthly principal-and-interest payment on a 30-year loan at 7% is **$1,197.54**.

Effective monthly rent after the 6% vacancy allowance is $2,100 × 0.94 = $1,974. Monthly NOI = $1,974 − $764 = **$1,210.00**, or **$14,520 a year**.

Monthly cash flow = $1,210.00 − $1,197.54 = **$12.46**, or about **$149 a year**.

Cap rate = $14,520 / $240,000 = **6.05%**. Cash invested = $60,000 + $12,200 = **$72,200**. Cash-on-cash return = $149 / $72,200 = **0.21%**.

The property produces a 6.05% cap rate and almost no cash after debt service. That is the lesson, not a rounding error. Rent minus the mortgage would have been $2,100 − $1,197.54 = $902.46 a month and would have looked comfortable. Vacancy and operating expenses ate nearly all of it. A cap rate above the loan rate also does not guarantee cash-on-cash return: interest is charged only on the $180,000 loan, but cash-on-cash is measured against the $72,200 you actually wrote checks for, and the vacancy and expense lines sit in between.

## Change one input and the leftover can disappear

Leave every other example input as it is and use Freddie Mac’s November 19, 2026, 30-year average of 7.28% instead of 7%. The payment rises to $1,231.58. Monthly cash flow becomes **−$21.58**, or about **−$259 a year**, and cash-on-cash return turns slightly negative. Cap rate does not move, because cap rate ignores the loan. That is why you need both numbers.

Alternatively, keep the 7% loan and raise the vacancy allowance from 6% to the Census national rental vacancy rate of 7.6%. Monthly NOI falls to $1,176.40. Cash flow becomes **−$21.14** a month. This is not a prediction that this property will be vacant 7.6% of the year. It is a sensitivity check: a planning allowance a point and a half higher is enough, on these inputs, to erase a thin leftover.

Other quick checks on the same example, using common rules of thumb (these are screens, not investment tests):

- **Debt service coverage (DSCR)** = monthly NOI / monthly debt service = $1,210.00 / $1,197.54 = **1.01**. There is almost no cushion. Lenders often want a higher ratio; the exact hurdle is theirs, not a number from this page.
- **Gross rent multiplier** = purchase price / (monthly rent × 12) = $240,000 / $25,200 = **9.52**.
- **The “1% rule”** asks whether monthly rent is at least 1% of the purchase price. Here $2,100 / $240,000 = **0.875%**, so the example fails that screen. Failing or passing a rule of thumb is not a buy or sell signal.

The spreadsheet reports DSCR, GRM, the 1% rule, break-even occupancy and a 10-year projection. NAA defines break-even occupancy as (operating expenses + debt service + replacement reserves) ÷ effective gross income: the occupancy you need to cover those costs. The free page does not compute that line.

## What this model leaves out

Income taxes, depreciation and selling costs are not in the free calculator or in the figures above. Depreciation is a tax concept, not a monthly check. IRS Publication 527 (2025) states that residential rental buildings and their structural components are depreciated under MACRS general depreciation system over **27.5 years**, straight-line, with a mid-month convention, and that land is not depreciated. That publication is about preparing tax returns; it is not a reason to treat depreciation as cash, and this guide is not tax advice. The model also leaves out refinancing, rent growth, expense inflation and vacancies that last longer than your allowance.

If you are comparing a long-term rental with a short-term listing of the same unit, use this calculator for the long-term case and the [free Airbnb profit calculator](https://quoteloom.github.io/airbnb-profit-calculator/) for the short-term case; the [Airbnb profit guide](https://quoteloom.github.io/guides/calculate-airbnb-short-term-rental-profit/) covers platform fees. They are different businesses. Open the [free calculator](https://quoteloom.github.io/rental-calculator/) and replace the example with a real asking price, a rent you can support, a vacancy allowance you can defend, and a loan quote you have actually been given. Side-by-side deals and a 10-year projection are in the spreadsheet.

**Run the cash flow, then look at cap rate and cash-on-cash together.** The free calculator uses the formulas in this guide. The spreadsheet compares up to three properties, with DSCR, GRM, the 1% rule, break-even occupancy and a 10-year projection.

[Open the free rental cash flow calculator](https://quoteloom.github.io/rental-calculator/)

[Get the rental analyzer spreadsheet: US$15](https://quoteloom.gumroad.com/l/rental-property-analyzer)

Also comparing deals or keeping the books? The **Property Investor Business Kit** has this spreadsheet and the Airbnb profit calculator, plus a deal comparison workbook, a rent roll and income/expense tracker, turnover and inspection checklists, sample house rules (not legal advice) and tenant/guest message scripts.

[Get the Property Investor Business Kit: US$24](https://quoteloom.gumroad.com/l/property-investor-calculator-bundle)

Want a Notion workspace for properties, bookings, turnovers and a monthly owner statement? [Rental Host OS](https://quoteloom.github.io/rental-host-os/) is a companion to the calculators and the kit, not a replacement. It is a planning template, not property-management software, and not legal or investment advice. US$29.

[About Rental Host OS](https://quoteloom.github.io/rental-host-os/)

[Get Rental Host OS: US$29](https://quoteloom.gumroad.com/l/rental-host-os)

**Not financial, investment, tax or legal advice.** This guide is an educational walkthrough of a cash-flow model. It does not tell you whether to buy, hold, finance or rent out a property. Official averages describe a national inventory or a survey of a particular kind of mortgage application. Verify every number and consult qualified professionals before you buy, borrow or list a property.

## Related guides

- [How to analyze a house flip deal](https://quoteloom.github.io/guides/how-to-analyze-a-house-flip-deal/)
- [Rental arbitrage: how to tell if leasing a unit to re-list it can cover the rent](https://quoteloom.github.io/guides/rental-arbitrage-can-it-cover-the-rent/)
- [How to create an owner statement for a vacation rental](https://quoteloom.github.io/guides/how-to-create-a-vacation-rental-owner-statement/)
- [How to track maintenance across rental properties](https://quoteloom.github.io/guides/how-to-track-rental-property-maintenance/)
- [Airbnb profit: how to calculate if a short-term rental will make money](https://quoteloom.github.io/guides/calculate-airbnb-short-term-rental-profit/)
- [Free Airbnb profit calculator](https://quoteloom.github.io/airbnb-profit-calculator/)

## Sources

- U.S. Census Bureau, “Quarterly Residential Vacancies and Homeownership, Third Quarter 2026,” released October 28, 2026 (CBDRB-FY26-027/CB26-161). <https://www.census.gov/housing/hvs/current/>. Figures cited: national rental vacancy rate 7.6% in 2026 Q3, versus 7.1% in 2025 Q3 and 7.3% in 2026 Q2.
- Freddie Mac, Primary Mortgage Market Survey, week of November 19, 2026. <https://www.freddiemac.com/pmms>. Figures cited: 30-year fixed-rate mortgage 7.28%, up from 7.11% the prior week and 6.26% a year earlier; 15-year fixed-rate mortgage 6.66%. Survey covers conventional, conforming single-family purchase applications; historical PMMS profile is an owner-occupied one-unit loan with good or excellent credit and about 20% down.
- National Apartment Association, “CAM Financial Terms and Formulas Quick Guide.” <https://naahq.org/cam-terms-formulas>. Formulas cited: NOI = EGI − OE (before debt service and capital expenditures or replacement reserves); cap rate = NOI ÷ purchase price; cash flow = NOI − DS − CE − RR; cash-on-cash return = cash flow ÷ down payment or initial equity; break-even occupancy = (OE + DS + RR) ÷ EGI.
- Investopedia, “Maximize Real Estate Profits: How to Calculate Net Operating Income (NOI),” updated May 8, 2026. <https://www.investopedia.com/terms/n/noi.asp>. NOI as revenue minus operating expenses, excluding principal and interest, capital expenditures, depreciation and income tax; cap rate = NOI / property cost; NOI also used in debt-coverage measures.
- Investopedia, “Capitalization Rate: Cap Rate Defined With Formula and Examples,” updated January 13, 2026. <https://www.investopedia.com/terms/c/capitalizationrate.asp>. Cap rate = NOI / current market value or property asset value; useful for comparing similar properties; does not account for leverage, time value of money or future cash flows from improvements.
- J.P. Morgan, “Using the cash-on-cash return in real estate,” August 12, 2024. <https://www.jpmorgan.com/insights/real-estate/commercial-term-lending/cash-on-cash-return-cocr-in-real-estate>. Cash-on-cash return = annual pre-tax cash flow / total cash invested; pre-tax cash flow = NOI − debt service; cash invested may include down payment, closing costs and initial improvements; does not capture paydown, appreciation or a sale.
- Internal Revenue Service, Publication 527 (2025), Residential Rental Property. <https://www.irs.gov/publications/p527>. Under MACRS GDS, residential rental buildings and structural components are depreciated over 27.5 years, straight-line, with a mid-month convention; land is not depreciated. Cited only to explain why depreciation is omitted from cash flow; not tax advice.

Example calculator inputs are not market data. This page is not financial, investment, tax or legal advice and not a prediction of rent, occupancy or return.
