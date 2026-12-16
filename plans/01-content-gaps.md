# Content gaps — Structguard

Executable plan. Each phase can run in a fresh chat. Copy claims from the files cited below. Do not add claims from the reference sites.

## Strategy

Pinnacle and United-BIM show the site map a preconstruction firm is expected to have: a service hub, a page per offer, and a page per buyer. Gleeds shows the voice this site already uses: cost certainty, stage of work, and outputs you can check.

Structguard publishes only what `src/content/nav.ts` and the live pages already say. Named projects, client lists, sectors, headcount, certifications, founders, and an office stay unpublished until a fact sheet exists. About (`src/app/about/page.tsx`) and Careers (`src/app/careers/page.tsx`) already forbid inventing those.

## Phase 0 — What exists

Sources read:

- `src/content/nav.ts` — `SERVICES`, `ENGAGEMENT_STEPS`, `PRIMARY_NAV`
- `src/app/page.tsx` — home is a hero plus two links
- `src/app/services/page.tsx` — one hub, three anchors
- `src/app/about/page.tsx`, `src/app/careers/page.tsx`, `src/app/contact/page.tsx`
- `src/components/SiteHeader.tsx`, `src/components/SiteFooter.tsx`
- [Pinnacle sitemap](https://pinnacleinfotech.com/sitemap/) and [quantity takeoff](https://pinnacleinfotech.com/services/quantity-takeoff/)
- [United-BIM services](https://www.united-bim.com/bim-services/) and [our work](https://www.united-bim.com/our-work/)
- [Gleeds services](https://www.gleeds.com/en/expertise/services/) and [cost management](https://www.gleeds.com/en/expertise/services/commercial-independence/cost-management-and-quantity-surveying/)

Allowed claims (do not extend this list inside a phase):

- Firm: Structguard Construction Services LLP. Consulting practice. Email `info@structguards.com`. Phone `+1 (314) 479-3530`.
- Buyers already named: general contractors, subcontractors, owners. Architects are not named. Do not add them.
- Practices: estimation, BIM, project management / project controls.
- Estimation offerings and three-step process: `nav.ts` lines 26–33 and 21–25.
- BIM offerings, inputs, dimensions 4D–7D: `nav.ts` lines 54–73.
- Project-management offerings and process: `nav.ts` lines 94–106.
- Engagement: send the set by email, confirm coverage, produce the work, review and issue. No plan upload on the site. `nav.ts` lines 110–127.
- Tool name already used: Revit (family creation only). Do not add Navisworks, Bluebeam, CostX, or ISO numbers.

Anti-patterns for every phase:

- Do not invent project names, client names, quantities, years in business, headcount, certifications, testimonials, or an office.
- Do not add city or country landing pages. Pinnacle has them; this firm has no public office.
- Do not add digital twin, VR/AR, GIS, marketing renderings, or design engineering. They are on the Pinnacle sitemap and outside this practice.
- Do not split 4D, 5D, 6D, and 7D into four URLs.
- Do not add a blog, brochure library, or logo wall with no documents behind it.
- Keep the visual system in `src/app/globals.css`. New pages use the same header, footer, type, and buttons as About and Services.

## Phase 1 — Home

What to implement:

- Under the hero in `src/app/page.tsx`, add three blocks from `SERVICES` (kicker, title, headline, link to `/services#slug`).
- Add the three buyers using the audience strings in `nav.ts` (estimation line 11, BIM line 45, project management line 85). Do not merge them into a new audience the file does not name.
- Add the four `ENGAGEMENT_STEPS`.
- Keep both existing calls to action.

Documentation references:

- Copy structure from the services summary grid, `src/app/services/page.tsx` around the three-column block that starts near line 69.
- Copy step wording from `ENGAGEMENT_STEPS` only.

Verification:

- `/` shows three services, three buyers, and four steps, and both original links still work.
- Grep the new home JSX for client names, “ISO”, “years”, and tool names other than none. Expect no matches.

Anti-pattern guards:

- Do not add a project strip because Pinnacle and United-BIM have one.
- Do not change the hero headline unless a sentence is copied from an existing page.

## Phase 2 — Estimation leaves

What to implement:

- Add `src/content/services/` (or extend `nav.ts` if a new module is heavier than the page needs) with three entries whose body is assembled from the estimation object in `nav.ts`:
  - `/services/quantity-takeoff` — offerings lines 27–29, process steps “Read the set” and “Take off the work”, inputs line 20.
  - `/services/bid-package` — offerings lines 30–33 (trade estimate, bid preparation and filing, bid evaluation and leveling, tender management).
  - `/services/conceptual-budget` — offering line 30 only, audience line 11, process step “Price and level”.
- Each page: one h1 from that slice, the matching inputs, the matching process steps, and a link back to `/services#estimation` plus the contact link.
- Add the three links from the estimation section of `src/app/services/page.tsx`. Do not remove the hub section.

Documentation references:

- Page shell: `src/app/about/page.tsx` (narrow column, kicker, h1, contact button).
- Facts: `src/content/nav.ts` estimation object, lines 2–35.

Verification:

- Three routes resolve and are linked from `/services#estimation`.
- Each page’s visible offerings are a subset of the estimation `offerings` array. Diff the strings.

Anti-pattern guards:

- Do not copy Pinnacle’s commercial / residential / industrial / civil segment blocks. Those sectors are not in `nav.ts`.
- Do not describe labor rates, waste factors, or software the estimation copy does not mention.

## Phase 3 — BIM leaves

What to implement:

- Four routes, each a subset of the BIM object (`nav.ts` lines 37–75):
  - `/services/clash-coordination` — offering line 69, process step “Clash and coordinate”.
  - `/services/cad-scan-to-bim` — offering line 68, inputs line 54 (CAD, native models, point cloud).
  - `/services/shop-drawings` — offering line 70.
  - `/services/bim-dimensions` — `dimensions` lines 60–65 and offerings lines 71–72. One page. 4D schedule, 5D quantities, 6D energy, 7D as-built. No extra definition beyond those labels.
- Link them from `/services#bim`.

Documentation references:

- Same shell as Phase 2.
- United-BIM is the outline reference only (separate URLs for clash, scan, shop drawings). Wording stays from `nav.ts`.

Verification:

- Four routes, all linked from the BIM anchor.
- `/services/bim-dimensions` is the only dimensions URL. Grep for `4d`, `5d`, `6d`, `7d` route folders and expect one.

Anti-pattern guards:

- Do not add LOD 100–500, COBie, or ISO 19650. United-BIM states those; this brief does not.
- Do not promise energy results or as-built accuracy beyond the 6D and 7D labels.

## Phase 4 — Controls and audiences

What to implement:

- `/services/project-controls` from the project-management object, lines 77–107. Link it from `/services#project-management`.
- `/who-we-serve/general-contractors`, `/who-we-serve/subcontractors`, `/who-we-serve/owners`.
  - General contractors: estimation audience plus project-management audience.
  - Subcontractors: estimation audience and “Trade scope, if it is a package bid” (inputs line 20).
  - Owners: estimation audience (“owners preparing a bid or an early budget”) and project-management audience.
- Add “Who we serve” to `PRIMARY_NAV` only if the header can show three links without crowding. Otherwise link the three pages from a short index at `/who-we-serve` and from the home buyers added in Phase 1.
- Header source: `src/components/SiteHeader.tsx`. Footer reads `PRIMARY_NAV`.

Documentation references:

- Audience sentences: `nav.ts` lines 11, 45, 85.
- Nav pattern: `PRIMARY_NAV` lines 129–134.

Verification:

- Controls page offerings match the project-management `offerings` array exactly.
- Audience pages do not name architects, developers, or lenders.

Anti-pattern guards:

- Do not create Pinnacle-style verticals (airport, healthcare, data center, stadium, water, semiconductor).
- Do not turn the three audience pages into case studies.

## Phase 5 — How to hire

What to implement:

- On `src/app/contact/page.tsx`, list the union of `inputs` from the three services and the “Send the set” step. Repeat the existing rule: email files, do not upload plans on this site.
- Add `/faq` with only questions answerable from current copy:
  - What do you need from us? (`ENGAGEMENT_STEPS` step 1 and service inputs.)
  - Can we upload drawings here? No. Contact and engagement copy.
  - What comes back? “files you can check against the drawings”, then revision against comments (`ENGAGEMENT_STEPS` step 4).
  - Who is it for? The three buyers.
- Link FAQ from the footer.

Documentation references:

- `ENGAGEMENT_STEPS`, service `inputs`, `src/app/contact/page.tsx`.

Verification:

- Contact still has no file input. Grep `contact/page.tsx` for `type="file"` and expect none.
- Every FAQ answer cites a sentence that already exists. No new policy.

Anti-pattern guards:

- Do not add a form that stores drawings.
- Do not add pricing, turnaround days, or revision counts. None are in the brief.

## Phase 6 — Proof, after a fact sheet

Do not start this phase from a reference site.

Blocked until the firm writes down, in a file in this repo, any of:

- Sectors they will claim
- Projects they will name (client, location, service, what was delivered)
- Counts, years, certifications, software beyond Revit
- People, office, testimonials, client marks
- Insight articles or a real job opening

What to implement once a fact exists: one page per confirmed sector, one page per confirmed project, and proof figures only where the fact sheet states them. Gleeds-style project pages (client, scope, result) are the pattern. Pinnacle’s volume of project URLs is not a target.

Verification:

- Every proper noun on a new proof page appears in the fact sheet. Grep and compare.

Anti-pattern guards:

- A missing fact is not filled from Pinnacle, United-BIM, or Gleeds.
- An empty `/insights` or `/projects` index is not shipped.

## Final check (after any phase)

- New copy is a subset of `nav.ts` plus the five original pages, until Phase 6.
- `PRIMARY_NAV` and the footer match.
- No upload control.
- Desktop and a narrow viewport: header, new sections, and contact links still usable.
