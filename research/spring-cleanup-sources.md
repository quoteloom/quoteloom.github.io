# Spring yard cleanup calculator — source re-check

Fetch date: 3 December 2026, about 10:55–11:00 PM America/Hermosillo (UTC-7).
Purpose: re-check the three cited cost-guide pages in `rnd/for-ceo-batch25.md` before publishing `/spring-cleanup-price-calculator/`. If a live page no longer supports a claim, the claim is dropped or adjusted on the calculator page.

This file records URL, visible title, HTTP status, page date, and what the live text still supports. It is research notes, not a rate card and not a quote.

## 1. HomeGuide

- URL fetched: https://homeguide.com/costs/yard-cleanup-cost
- HTTP status: 200 (curl, 3 Dec 2026)
- Visible title: How Much Does Yard Cleanup Cost? (2026)
- Page date: visible "February 4, 2026"; JSON-LD `dateModified` 2026-02-04T02:40:38.751Z; `datePublished` 2022-11-23
- What it still supports (used on the page, with this link):
  - Spring cleanup $125–$300; fall cleanup $150–$400; landscaper $50–$100 per hour
  - Average cost $20–$50 per 1,000 sq ft, typically including leaves, small branches and lightweight debris
  - Size table: 2,000 sq ft $40–$100; 3,000 $60–$150; 5,000 $100–$250; 1/5 acre $175–$400; 1/4 acre $220–$500; 1/2 acre $400–$1,000; 3/4 acre $650–$1,600; 1 acre $850–$2,000
  - Overgrown yard cleanup $400–$800 (and $50–$100 per hour)
  - Minimum service fees $100–$125 per visit; companies charge $100–$125 for small yards that take about an hour or less
  - Debris disposal $4–$8 per bag; some contractors include disposal in labor, others charge separately
  - Tree debris removal $75–$250 per trip; brush pile removal $150–$200 per trip
  - Flower bed cleanup $30–$60 for a 5'x12' bed
  - Lawn mowing and weed eating $30–$65 for an average lawn (typically includes weed eating around edges)
  - Gutter cleanup adds $100–$250; gutter cleaning $100–$250 extra
  - Shrub / bush trimming $5–$20 per bush
  - Hedge trimming $185–$450 for a 50–100 ft row
  - Typical spring package bullets: lawn mowing and edging, blow off driveways and walkways, winter-storm debris removal, basic garden weeding
  - Mulch, gutters, hedges and tree work priced as separate lines elsewhere on the same page
  - Start a spring yard cleanup in March or April, after the last winter frost, when temperatures stay at least 50°F to 60°F consistently
  - Local labor rates are highest in metropolitan areas
- Not supported / not used from this page: a 1/6-acre row (HomeGuide's size table starts at 2,000 sq ft; the 1/6-acre row is on Angi)

## 2. Angi

- URL fetched: https://www.angi.com/articles/yard-clean-up-cost.htm
- HTTP status: curl returned 403 (Cloudflare challenge, title "Just a moment..."). The same URL was then fetched with the site's WebFetch tool and returned the article body (treated as a successful live load, 3 Dec 2026).
- Visible title: How Much Does Yard Cleanup Cost? [2026 Data]
- Page date: "Updated Oct 29, 2026"
- What it still supports (used on the page, with this link):
  - National average cost $360; most homeowners pay $200–$600
  - Intro also says a quarter-acre typically $200–$500 and a full-acre $850–$1,100 (the size table, used for the formula cross-check, is $225–$400 for 1/4 acre and $850–$1,100 for 1 acre)
  - Per square foot $0.02–$0.10, lower end for standard debris (leaves and fallen sticks), higher end when junk removal is involved
  - Size table: 1/6 acre $150–$225; 1/5 $175–$275; 1/4 $225–$400; 1/2 $430–$700; 3/4 $650–$800; 1 acre $850–$1,100
  - Mowing $50–$200
  - State averages: CA $520, FL $370, GA $330, IL $340, MI $330, NY $440, NC $350, OH $340, PA $340, TX $330 (GA, MI and TX at $330; CA at $520)
  - Pricing method table: $30–$80 per hour, $200–$600 flat, $0.02–$0.05 per square foot
  - Spring cleanup $100–$300 (fall $200–$600 in the season paragraph; season table shows fall $200–$500)
  - Yard condition section: a well-maintained yard averaging $360 vs a neglected yard that can reach $600 or $1,500
  - Leaf and tree debris $5–$10 per bag
  - Gutter cleaning cost $120–$230
- No claim from this page was dropped. The $200–$500 quarter-acre sentence in the intro is wider than the table; the page cites the table figures when it compares the formula to published size rows.

## 3. LawnStarter

- URL fetched: https://www.lawnstarter.com/blog/cost/yard-cleanup-price/
- HTTP status: 200 (curl, 3 Dec 2026)
- Visible title: How Much Does Yard Cleanup Cost in 2026?
- Page date: visible "November 3, 2026" (`datetime="2026-11-03T22:23:36-03:00"`); JSON-LD `dateModified` 2026-11-04T01:23:36+00:00 (same instant)
- What it still supports (used on the page, with this link):
  - Average cost of a yard cleanup $169, described as based on completed LawnStarter jobs
  - A one-time cleanup costs around $198
  - Weekly or biweekly service $56–$86
  - Wet leaves are heavier, so the job takes longer and costs more than dry leaves (no numeric multiplier)
  - Hauling away debris costs more than leaving it curbside
  - Early spring is the second most popular time to clean the yard; most homeowners schedule a cleanup in the spring to clear away winter debris
  - Typical packages cover raking and mulching leaves, bagging and hauling yard waste, and cleaning garden beds; price varies with the services included
- Claims in the 3 Dec 2026 spec that this live page no longer supports (dropped or rewritten, not cited as LawnStarter):
  1. "After snowmelt and before the grass grows." The live page does not use "snowmelt" or "before the grass grows." The calculator page instead uses LawnStarter's winter-debris / early-spring wording, and keeps HomeGuide's March or April and 50–60°F timing (which HomeGuide still supports).
  2. "Full mulch installation and major brush removal are separate." The live page does not say that. It discusses mulch *removal* (pine straw and finer mulches taking more time) and cut limbs/branches as cost factors, and says trash or furniture removal may require a separate company. The calculator page does not attribute a mulch-installation or "major brush removal" split to LawnStarter. HomeGuide is still used for mulch, gutters, hedges and tree work as extras to its typical spring package.

## Formula constants

The low/high constants in `assets/spring-cleanup.js` (`RATES`) still match the live bands above. Midpoints remain our arithmetic (labeled "our modeling choice"). The heavy/overgrown $50–$100 per 1,000 sq ft band remains an assumption, using Angi's $0.10 high end when junk removal is involved as a modeling choice, not a published "heavy debris" rate. No constant was changed after this re-check.
