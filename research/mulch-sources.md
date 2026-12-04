# Mulch installation calculator — source re-check

Fetch date: Friday 4 December 2026, about 3:00–3:15 AM America/Hermosillo (UTC-7).
Purpose: re-open every page cited in `rnd/for-ceo-batch27.md` before publishing `/mulch-installation-price-calculator/`. The spec only had search excerpts for LawnStarter and the extension pages. A claim the live page does not support is dropped from the calculator page. This is research notes, not a rate card.

## LawnStarter (opened in full)

### 1. https://www.lawnstarter.com/blog/cost/mulch-price/
- HTTP 200 (curl). Title: "How Much Does Mulch Cost in 2026?". Updated October 5, 2026 (JSON-LD dateModified 2026-10-05T20:56:10+00:00).
- Still supports (used on the page, with this link): professionally installed mulch $77–$94 per cubic yard, including delivery and labor (spreading, basic site prep); typical 2–3 in layer; 1 cu yd covers 162 sq ft at 2 in and 108 at 3 in; bulk $30–$135 per cu yd; bag $3.25–$6.50 (a bag is 2 cu ft, 13.5 bags per yard); delivery $70–$140; pickup truck carries about 2–3 yd; bulk volume discounts 15%–30%.
- The spec's "$192–$402 per cubic yard" figure (from a third-party roundup): NOT on this page (searched the full page text and HTML for 192 and 402; zero hits). The spec said to add a "LawnStarter is inconsistent" sentence only if it was present, so no such sentence was added. LawnStarter is not used in any formula constant.
- Not used: LawnStarter's removal pricing ($50–$75 per hour plus $50–$100 disposal) because the unit differs from our per-yard model, as the spec said.

### 2. https://www.lawnstarter.com/blog/landscaping/how-often-should-you-replace-mulch/
- HTTP 200 (curl). Title: "How Often Should You Replace Mulch?". Page date October 19, 2026 (the spec said Oct 5, 2026; that date belongs to page 1, so the date of this one is corrected).
- Supports: more than 4 in of mulch can suffocate roots and hamper water penetration; 2–4 in guidance; $77–$94 per yard installed and $30–$135 DIY material range repeated; organic mulch usually replaced about yearly. Only the 4-in warning and the repeated cost bands are used, on the page as LawnStarter figures.

## Other cited pages

### HomeGuide mulch — https://homeguide.com/costs/mulch-prices
- HTTP 200 (curl). Title "How Much Does Mulch Cost? (2026)". Page date April 30, 2025 (JSON-LD dateModified 2025-04-30). The page says so even though the title says 2026.
- Supports: $2–$8 per bag; $25–$100 per cu yd materials; $50–$150 per cu yd with delivery + install; organic $25–$100; inorganic $30–$180; delivery fee $50–$150; labor $25–$50 per cu yd; bags 1–3 cu ft, so 9–27 bags per yard; depth 2–4 in for most areas, 2–3 in on previously mulched areas and 3–4 in on new mulched areas; fine mulch like pine needles 1–2 in; removing old mulch "may charge more"; forestry mulching $400–$800 per acre; regrading $0.40–$2.00 per sq ft; fabric $0.05–$0.25 per sq ft.

### HomeGuide yard cleanup — https://homeguide.com/costs/yard-cleanup-cost
- HTTP 200. Title "How Much Does Yard Cleanup Cost? (2026)". Dated Feb 4, 2026.
- Supports weed control $50–$125 **per treatment** (the spec said "per visit"; the page now says "per treatment", so the page wording uses "per treatment" and treats it as a flat fee per visit, labeled our modeling choice).

### Angi — https://www.angi.com/articles/how-much-does-mulch-delivery-and-install-cost.htm
- curl 403 (Cloudflare challenge "Just a moment..."); not bypassed. WebFetch returned the article. Title "How Much Does Mulch Delivery and Installation Cost? [2026 Data]". Updated Oct 6, 2026.
- Supports: national average $120; most pay $75–$325; project size table (100 sq ft/1 yd $90–$200; 500/5 $350–$700; 1,000/10 $700–$1,200; 2,000/20 $1,200–$2,200); labor $20–$50 per cu yd (or $35–$65 per hour); permits $25–$100 (rare); about one hour per cubic yard for DIY spreading and clean-up; small projects may hit minimum fees (no figure); add-on table: edging $1–$5 per linear ft, weed barrier fabric $0.40–$0.80 per sq ft, specialty mulch (dyed, rubber or organic blends) $10–$30 per cu yd, old mulch removal $20–$50 per cu yd.

### Colorado State Extension — https://extension.colostate.edu/resource/mulches-for-home-gardens/
- HTTP 200 (curl). Title "Mulches for Home Gardens | CSU Extension". Supports Table 1: one cubic yard covers 81 sq ft at 4 in, 108 at 3 in, 162 at 2 in, 324 at 1 in. Also: "Apply most mulches... to a depth of 3 to 4 inches. More is not better! Mulch that is too deep can weaken trees and shrubs and prevent water and air from reaching the soil."

### University of Minnesota Extension — https://extension.umn.edu/garden-and-home/yard-and-garden/gardening-in-minnesota/mulching-for-soil-and-garden-health
- curl 403 (bot check; not bypassed). WebFetch returned the page, "Mulching for soil and garden health | UMN Extension", marked "Reviewed in 2026". Supports "Remove existing weeds before applying mulch" and "Apply mulch at a depth of 2 to 4 inches".

### Iowa State Extension — https://yardandgarden.extension.iastate.edu/how-to/how-determine-amount-mulch-needed-garden-bed
- HTTP 200 (curl). Title "How to Determine the Amount of Mulch Needed for a Garden Bed | Yard and Garden". Last reviewed November 2026. Supports: volume = area × depth in feet; divide cubic feet by 27 for cubic yards; bags commonly 2 or 3 cu ft; bags = volume ÷ bag size, rounded up.

### USDA NRCS Texas PDF — https://www.nrcs.usda.gov/sites/default/files/2022-09/Texas_conservation_in_Your_Backyard_Mulching_Accessible.pdf
- NOT verified. curl failed (HTTP/2 stream error, then a hung retry) and WebFetch returned HTTP 500. **Dropped:** every claim that rested only on NRCS (the "2 in rule of thumb", "fine textures no more than 3 in", the "circle: 3.14 × radius × radius" helper line, and the NRCS link). The area × depth ÷ 324 formula stays because CSU's coverage table and Iowa State's volume method (÷ 27, depth in feet) both support it; 324 = 27 × 12.

## Dropped or adjusted claims (summary)
1. LawnStarter "$192–$402 per cubic yard": not on the live page; no inconsistency sentence added.
2. LawnStarter replace-mulch page date: Oct 19, 2026, not Oct 5.
3. HomeGuide weed control: "per treatment", not "per visit".
4. NRCS citation and the NRCS-only claims: dropped (source unreachable).
5. Nothing else changed. The rate constants in `assets/mulch.js` still match the live bands above.
