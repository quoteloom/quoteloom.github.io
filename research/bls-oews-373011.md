# BLS OEWS fetch record — lawn care occupation choice

Fetched: 2 December 2026, America/Hermosillo (UTC-7), from this machine.  
Trade chosen for the site page: **lawn care**.  
Primary occupation: **37-3011 Landscaping and Groundskeeping Workers**.  
Related occupation also cited: **37-1012 First-Line Supervisors of Landscaping, Lawn Service, and Groundskeeping Workers**.

## Why lawn care, not house cleaning

National OEWS estimates for May 2025 are complete (employment, mean hourly, mean annual, and median hourly) for all five candidate occupations checked below. Completeness is therefore not the tie-breaker.

Lawn care is the better occupational match:

1. The official OEWS / Table 1 title for **37-1012** is “First-line supervisors of landscaping, **lawn service**, and groundskeeping workers.” The SOC title names lawn service.
2. The official Table 1 title for the crew occupation **37-3011** is “Landscaping and groundskeeping workers,” which is the wage-and-salary grounds crew an established lawn-care business employs.
3. The OEWS technical note for the May 2025 estimates states that the survey measures “wage and salary workers in nonfarm establishments,” and that it **excludes private households (NAICS 814)** and does **not include the self-employed, owners and partners in unincorporated firms, [or] household workers**. That is a material coverage limit for residential **house cleaning**, where private-household and self-employed work is common. The closest housekeeping codes (**37-2012 Maids and housekeeping cleaners** and **37-2011 Janitors and cleaners, except maids and housekeeping cleaners**) still have complete national estimates, but their official titles do not name a residential house-cleaning business, and 37-2011 is explicitly “except maids and housekeeping cleaners.”

No city or state estimates were used on the page. Percentile series were also retrieved from the API (data type codes 06, 07, 09, 10, 11–15) but are **not published on the page**, because the official data-type codebook (oe.datatype) could not be retrieved (bls.gov HTML and download.bls.gov returned 403 to curl). Data type labels used on the page are only those that can be confirmed by an exact numeric match to column headers in official Table 1 (Employment; Mean wages, Hourly; Mean wages, Annual; Median hourly wages).

## Official sources opened this session

| Source | URL | What it provided |
|---|---|---|
| BLS Public API v1 (no registration key) | `https://api.bls.gov/publicAPI/v1/timeseries/data/<series_id>` | Values, year 2025, period `A01` / periodName `Annual`, for each series below. `curl` HTTP 200, `status: REQUEST_SUCCEEDED`. Raw JSON saved under `research/bls-oews-raw/`. Messages noted no data for years 2023 and 2024 on these series in the default window; only 2025 was returned. |
| Occupational Employment and Wages news release, May 2025 | https://www.bls.gov/news.release/ocwage.nr0.htm | Header: “For release 10:00 a.m. (ET) Friday, May 15, 2026”, USDL-26-0725, title “OCCUPATIONAL EMPLOYMENT AND WAGES -- MAY 2025”. Last modified date on the page: May 15, 2026. Program contact www.bls.gov/oes. |
| Table 1, same release | https://www.bls.gov/news.release/ocwage.t01.htm | Official occupation titles and national Employment, mean hourly, mean annual, and median hourly wages, May 2025. Used to label data types 01, 03, 04, and 08 and to cross-check every figure published on the page. |
| Technical note, same release | https://www.bls.gov/news.release/ocwage.tn.htm | Scope (wage and salary workers in nonfarm establishments); exclusions (self-employed, unincorporated owners/partners, household workers, private households NAICS 814); wage concept (straight-time gross pay, exclusive of premium pay; employer cost for supplementary benefits is excluded); May 2025 estimates use six panels over three years and OMB’s 2018 SOC. Last modified: May 15, 2026. |
| OEWS program homepage | https://www.bls.gov/oes/ | Program description; charts and copy referring to May 2025 estimates. |
| OEWS tables index | https://www.bls.gov/oes/current/oes373011.htm (requested occupation profile; the fetch returned the May 2025 tables index, last modified May 15, 2026) | Confirms May 2025 is the current estimate year on the tables index. Occupation-profile HTML (oes373011.htm / oes371012.htm) could not be retrieved as a distinct profile (curl 403 to www.bls.gov; one WebFetch call returned the tables index). Profile URLs are still the official current-profile links and are cited as such. |

`www.bls.gov` and `download.bls.gov` HTML/XLS endpoints returned **HTTP 403** to `curl`. Figures were taken from the official Public API (200) and from the news-release HTML, which was opened successfully (WebFetch) this session.

## Series ID pattern used

25-character OEWS identifiers of the form `OEUN0000000000000` + 6-digit occupation (no dash) + 2-digit data type, for example `OEUN000000000000037301103`. This is the national (`N`), not-seasonally-adjusted (`U`), cross-industry (`000000`), national area (`0000000`) construction matching the BLS Public API and the job brief’s examples (`OEUN000000000000037201203` / `04` / `08`). The API catalog metadata flag was disabled for unregistered v2 requests, so series *titles* were not returned by the API; measure names come from Table 1 column headers matched to the values.

## Figures retrieved (May 2025, national, released 15 May 2026)

All values below were read from the API JSON (`year` 2025, `period` A01, `periodName` Annual) and, for employment, mean hourly, mean annual, and median hourly, confirmed against Table 1 (which prints the same numbers with grouping commas and a `$` on wage columns). Table 1 employment for 37-2011 is printed as 2,209,760; the API value is `2209760`.

### 37-3011 Landscaping and groundskeeping workers (primary — used on the page)

| Measure (Table 1 header) | Value | Series ID | API URL |
|---|---:|---|---|
| Employment | 952640 | OEUN000000000000037301101 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037301101 |
| Mean wages, Hourly | 20.33 | OEUN000000000000037301103 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037301103 |
| Mean wages, Annual | 42290 | OEUN000000000000037301104 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037301104 |
| Median hourly wages | 18.82 | OEUN000000000000037301108 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037301108 |

Table 1 line (opened this session): “Landscaping and groundskeeping workers 952,640 20.33 42,290 18.82”.

Occupation profile (official current URL, not independently parsed this session): https://www.bls.gov/oes/current/oes373011.htm

### 37-1012 First-line supervisors of landscaping, lawn service, and groundskeeping workers (related — used on the page)

| Measure (Table 1 header) | Value | Series ID | API URL |
|---|---:|---|---|
| Employment | 130760 | OEUN000000000000037101201 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037101201 |
| Mean wages, Hourly | 29.31 | OEUN000000000000037101203 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037101203 |
| Mean wages, Annual | 60960 | OEUN000000000000037101204 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037101204 |
| Median hourly wages | 28.09 | OEUN000000000000037101208 | https://api.bls.gov/publicAPI/v1/timeseries/data/OEUN000000000000037101208 |

Table 1 line: “First-line supervisors of landscaping, lawn service, and groundskeeping workers 130,760 29.31 60,960 28.09”.

Occupation profile URL: https://www.bls.gov/oes/current/oes371012.htm

### All occupations (Table 1 header row — used on the page for context)

From Table 1 only (no single occupation series ID): Employment 155,495,730; mean hourly $33.54; mean annual $69,770; median hourly $24.51. The news release text also states “the U.S. average wage of $69,770.”

### Candidate occupations compared but not used as the page’s primary trade

These were fetched from the same API and confirmed against Table 1 so the occupation choice can be verified. They may appear on the page only in a short comparison table, with the same citations.

**37-2012 Maids and housekeeping cleaners** (Table 1: 860,670; 17.83; 37,080; 17.07)

- OEUN000000000000037201201 = 860670
- OEUN000000000000037201203 = 17.83
- OEUN000000000000037201204 = 37080
- OEUN000000000000037201208 = 17.07

**37-2011 Janitors and cleaners, except maids and housekeeping cleaners** (Table 1: 2,209,760; 18.64; 38,760; 17.71)

- OEUN000000000000037201101 = 2209760
- OEUN000000000000037201103 = 18.64
- OEUN000000000000037201104 = 38760
- OEUN000000000000037201108 = 17.71

**37-1011 First-line supervisors of housekeeping and janitorial workers** (Table 1: 178,760; 25.64; 53,320; 23.61)

- OEUN000000000000037101101 = 178760
- OEUN000000000000037101103 = 25.64
- OEUN000000000000037101104 = 53320
- OEUN000000000000037101108 = 23.61

## API-only series fetched but not published on the page

Retrieved 2 December 2026 from the same Public API, year 2025, period A01. Official measure names were not confirmed against Table 1 or oe.datatype, so they are recorded here only as raw values.

37-3011: 06=14.98; 07=17.40; 09=22.52; 10=27.28; 11=31150; 13=39150; 12, 14, 15 also requested.  
37-1012: 06=19.50; 07=22.79; 09=34.90; 10=41.18; 11=40560; 13=58430.

## What the series is not (from the technical note and program)

A mean or median occupational wage is not a recommended customer price for a lawn visit or a seasonal contract. OEWS wages are straight-time gross pay and exclude overtime and “employer cost for supplementary benefits.” The estimates exclude the self-employed and unincorporated owners, so they are a labor-cost reference for wage-and-salary workers, not a billing rate and not a substitute for the operator’s own burden, equipment, travel, or margin.
