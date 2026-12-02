# Astro Wisdom | Base 1 responsive web approval plan

**Client review draft · 1 December 2026 · Project: astro-wisdom-site**

Open the [clickable Base 1 wireframes](./first-base-web.html#wireframes) for all walkthroughs and annotated screens. The calculator in this version uses the corrected calendar boundaries. The inventory below describes the prototypes used to prepare the brief.

**Approval requested.** Review all six customer journeys on one responsive website, at desktop and phone-browser widths. Sign off the flow for each module and record the decisions that affect its delivery. The first engineering milestone is narrower: a guest generates one Parashari/Lahiri Kundli with Prokerala, signs in, saves their birth profile and can regenerate the chart. Independently sourced golden charts will test that calculation.

## 1. What you can review today

**Working** means the named browser interaction is implemented in the reviewed project. **Demo** means the interaction shows sample data or has a known limitation. **Proposed** means the specified journey still needs implementation or integration. **Client decision** identifies a choice needed for delivery. The statuses below apply to the current web project. The screen tables describe the design submitted for approval. [Main web prototype](https://astro-wisdom-site.vercel.app/web.html) · [Phone-layout browser prototype](https://astro-wisdom-site.vercel.app/app.html)

| Module | Working or demo today | Proposed for Base 1 | Client decision |
|---|---|---|---|
| Kundli | **Working:** birth fields and navigation. **Demo:** Generate redraws a predefined chart. | Calculate from the supplied time and place, explore three result tabs, claim and reopen a saved birth profile. | Chart style, treatment of unknown times and launch languages. |
| Horoscope Matching | **Working:** visitors can type two profiles side by side. **Demo:** the gauge always reaches 26/36. | Collect both partners’ birth details directly. Calculate the match using the team’s matching guidance together with the Prokerala API, then show the score and factors. | Unknown-time handling (block vs warn), Mangal dosha badge and Tamil 10-Porutham option. |
| Calculator | **Working:** the phone-layout browser prototype computes Life Path locally. **Demo with known error:** Sun sign returns Pisces for 1 August. The main site's Calculators tile opens Kundli. | A dedicated calculator page on the responsive site, a corrected date-based Sun sign, and four shortcuts. | Approve the date conventions and master-number examples. |
| Stores | **Proposed:** the reviewed main site has no end-to-end shop purchase flow. | Feature the client's own products on the main site, sell on the store subdomain and take Razorpay payments. | Commerce platform, merchant operating policies and customer account handoff. |
| Numerology | **Demo:** the main site's Numerology Calculator link opens Kundli. The local Life Path tool is available in the phone-layout prototype. | Free preview, web subscription purchase and account-based access to all result sections. | Gateway, price, renewal terms, paid sections and name spelling rule. |
| Vasthu | **Proposed:** the assessment journey is a design for client review. | Use an authorized property record, collect missing measurements and show an illustrative room finding. RoxyAPI is a candidate. | Record availability, authorized role, provider and sample result. |

## 2. Shared web screens

Use the same screen IDs and browser URLs across desktop and phone layouts. On desktop, keep summaries beside the active form where space permits. On a phone, stack fields in one column, keep the primary action in reach and retain entries when navigating back. English and Tamil are proposed for launch. The current language switch changes selected labels. The approval frames should also show translated field labels, validation, results and payment states.

| ID | Screen | Design for approval |
|---|---|---|
| H1 | Home and module directory | Six named entries and a language selector. Show featured products and categories. A product opens its detail page on the shop subdomain. |
| H2 | Sign in | Unified Sign in via **Mobile + OTP** (with country selector, default `IN +91`) or **Continue with Google**, with an `18+ & Terms / Privacy` consent line. No separate registration screen or password: first-time login creates the account automatically and routes to **My profile (H3)** (or returns to an interrupted profile, reading or checkout flow). Closing returns to the originating screen. |
| H3 | My profile | Editable profile details form (`Full name`, `Email`, `Mobile`, `Gender (optional)`, `City`), owned birth profiles, Numerology subscription status and store orders. Show an empty state and a next action for each. |
| H5 | Birth details | `New Kundli` header with `Saved Kundli →` pill, full name, segmented **Gender** pills (`Male` / `Female` / `Prefer not to say`, optional), date, local time (labelled optional with helper text), unknown-time toggle and searchable birthplace with clear button. Disambiguate places by region and country and confirm the time zone for the birth date. Include a data-use notice when entering another person's details. Keep the language control accessible here. At phone width, verify that **பிறந்த இடம்** and longer Tamil validation text wrap without hiding the input or Continue action. |

**Data permissions & consent.** Before sending fields to Prokerala (Matching) or a selected Vasthu provider, the server verifies consent and the permitted purpose. A confirmation on screen records the user's action. The client and its counsel must establish the applicable notice, authority or consent for each person's data, who records it, and how revocation stops future use. Use anonymized examples for approval.

## 3. Kundli

**Walkthrough:** H1 → K1 → K2 → K3 → K4 or K5. A guest can read the result before choosing to save. [Current Kundli demo](https://astro-wisdom-site.vercel.app/web.html#kundli)

| ID | Screen | Design for approval |
|---|---|---|
| K1 | Create Kundli | Enter H5 details or select an owned profile. Display the R1 method, Parashari with Lahiri ayanamsa. If time is unknown, explain which outputs require it. |
| K2 | Review and generate | Confirm local time, resolved place and method. Edit preserves inputs. Show calculating, provider timeout and retry. When a guest reaches the usage limit, explain when to try again. Apply server-side attempt limits, bot-abuse controls and a daily provider-credit budget. |
| K3 | Chart & Basic summary | Keep `<Name>'s Kundli` and method in the header. Name the four tabs **Basic** (Birth Details with Lat/Long/Timezone, Panchang, and Avakhada grid), **Chart** (D1 Lagna / D9 Navamsha & **North Indian / South Indian** toggles, ascendant, Moon sign, Nakshatra, and text equivalents), **Planets** and **Dasha**. **Save birth profile** goes through H2 and confirms in H3. Returning users can regenerate the chart from their inputs. |
| K4 | Planets | Show planet, sign, degree, house, Nakshatra and retrograde motion. Use a table on desktop and labelled rows on a phone. A selected row opens its details. |
| K5 | Dasha | Show Mahadasha periods with Antardasha sub-periods in an expandable timeline. If one tab is unavailable, preserve the rest of the reading. |

## 4. Horoscope Matching

**Calculation requirement.** The user enters the birth date, time and place for each partner. Astro Wisdom will use the team’s matching guidance together with Prokerala’s external calculations to produce the result. The team will supply its calculation rules and a worked example for approval. The clickable walkthrough shows a fixed sample of 26/36.

**Baseline walkthrough:** H1 or C4 → MT1 (enter both partners) → MT4 (sample match) → MT5 (eight factors). Use **Change pair** to review the entries in MT3 and edit them in MT1. [Open the Matching walkthrough](./first-base-web.html#MT1)

| ID | Screen | Design for approval |
|---|---|---|
| MT1 | Horoscope Matching (side-by-side) | Side-by-side Partner A and Partner B panels (`Name`, `DOB`, `Time`, `Place`), data-use consent confirmation, **Submit** (previews a sample match) and **Reset**. |
| MT2 | Second partner fallback | Alias route returning to side-by-side Partner B entry in MT1. |
| MT3 | Review pair | Optional review state confirming both inputs and unknown-time handling (block vs warn) before Prokerala submission. |
| MT4 | Match summary | Show Partner A & B Moon sign, Nakshatra and Mangal dosha summary, the Ashta Kuta score out of 36 from the agreed matching procedure, and method (plus a client decision note for Tamil 10-Porutham). Preserve the pair after a timeout. |
| MT5 | Factor breakdown | Show all eight factors, points earned, points possible and available explanations. The points must add to the displayed total. **Change pair** opens MT3 to review the entered details. |

## 5. Calculator

**Walkthrough:** H1 → C1 → C2 or C3. A shortcut opens the relevant module and Back preserves the date. [Browser calculator prototype](https://astro-wisdom-site.vercel.app/app.html#tools)

| ID | Screen | Design for approval |
|---|---|---|
| C1 | Quick calculators | Two date-input cards (Sun sign, Life Path) plus categorized shortcuts to Kundli-backed tools (Moon sign/Rashi, Ascendant, Nakshatra, Dasha, Birth Chart), Full Numerology (`N1`), and Love match (`MT1`), with Phase 2 calculators listed in a roadmap note. Give the responsive website a dedicated Calculator entry. |
| C2 | Sun sign | Compute the Western tropical calendar-date estimate in the browser. Label boundary dates as estimates. Show empty and invalid-date states. Verify all twelve date ranges and their transitions before marking this tool working. |
| C3 | Life Path | Sum the birth-date digits and reduce, retaining 11, 22 and 33. Run locally. **Explore full Numerology** carries the date to N1. Use one versioned calculation for C3 and N2. |
| C4 | Shortcuts | Moon sign/Rashi, Ascendant, Nakshatra, Dasha and Birth Chart lead through K1 to the requested K3/K5 value; Full Numerology opens N1; Love match opens MT1. Reuse data the user has already supplied where appropriate. Phase 2 calculators (Shani Sade Sati, Kaal Sarp Dosh, standalone Mangal Dosha, Transit Chart, Moon Phase, Atmakaraka & Darakaraka, Ishta Devata, Ayanamsa, Lo Shu Grid, Lucky Vehicle Number, Name/FLAMES Compatibility) sit outside Base 1. |

Acceptance examples for C3 and N2 are 8 January 2000 → 11, 1 February 1990 → 22 and 4 January 1999 → 33. For C2, 1 August should show Leo under the displayed calendar convention.

## 6. Stores

**Walkthrough:** H1 featured product → S2, or H1 **Visit store** → S1 → S2 → S3 → S4 → S5 → S6 → S7. The merchant's own products appear on the main site. Use `shop.<client-domain>` until the client confirms the hostname.

| ID | Screen | Design for approval |
|---|---|---|
| S1 | Store home and listing | Branded header, return to Astro Wisdom, categories, prices, stock and cart count. Include empty categories. |
| S2 | Product detail | Images, description, variants, quantity, price, availability, optional PIN delivery/COD check and delivery window. For a sold-out variant, offer another variant or a return to the listing. |
| S3 | Cart | Change quantity, remove items and review totals. Handle empty cart and require confirmation when stock or price changes. |
| S4 | Delivery and order review | Contact name, 10-digit mobile number, email, split address (line 1, landmark, city, state, serviceable 6-digit postcode — annotated as an illustrative demo rule), shipping and total. Show invoice fields required by merchant policy. Include cash on delivery only if offered. |
| S5 | Razorpay Checkout | The store creates the priced order and hands off to Razorpay. Return to that same order, preserving the cart on cancellation or failure. |
| S6 | Payment outcome | Show verifying, paid, failed and cancelled. A pending customer can check status. Confirm after server verification and capture. Refresh or repeated notification resolves to the same order. |
| S7 | Order detail, tracking and after-sales | Guests reopen a secure order link. Signed-in users can access orders from H3. Show fulfilment, tracking and applicable invoice. Include structured after-sales fields (reason, selected items, note) for eligible cancellation, return request, refund pending/completed and ineligible states with a support route. |

**Merchant decisions.** Identify who operates the catalogue, inventory, shipping, invoicing, returns and refunds, and whether an existing commerce platform can supply them. Choose shared sign-in across the two domains or separate shop access with secure order lookup. Confirm guest checkout, COD, GST invoice requirements and policy windows before approving the relevant controls. [Razorpay web checkout](https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/)

## 7. Numerology

**Walkthrough:** H1 or C3 → N1 → N2. A free user selects a locked section → H2 if needed → N3 → N4 → the chosen N5 section. An active subscriber signs in from any browser and resumes access.

The public [Pricing page](./first-base-web.html#pricing) also offers Free, Plus Monthly (₹349) and Plus Annual (₹3,490). Both Plus options unlock the same four Numerology sections. Prices and renewal terms are proposals for client approval. Visitors can select a plan before entering reading details.

| ID | Screen | Design for approval |
|---|---|---|
| N1 | Reading details | Prefill the date from C3. Show the proposed Pythagorean method. For name-based sections, collect the entered Tamil or Hindi name and ask the user to confirm the spelling used by the method, including the Latin spelling if required. |
| N2 | Free preview | Show the local C3 Life Path and Mulank (birth day) values with a short summary. Show premium section titles and a lock. Return only preview data to a free account. |
| N3 | Web subscription offer | Show included sections, price, period, renewal, cancellation and the chosen web checkout. Offer **Subscribe**, **Already subscribed? Sign in** and **Back to preview**. |
| N4 | Purchase status | Show pending verification, active, failed and cancelled. On verified success, return to the originally requested section. If payment is pending, provide status lookup before retry. |
| N5 | Full reading | Proposed views are Life Path interpretation, Expression, Soul Urge and Personality. Show value, method and explanation. Check active subscription on every paid request, including direct URLs. |
| N6 | Manage subscription | Show the next renewal or access-until date, confirm cancel/resume renewal and renew after expiry. A returning customer signs into the same account. Paid access lasts through the paid period. |

Razorpay is confirmed for the physical store. The client still selects the Numerology web billing route. Prokerala lists the four numbers individually. Measure credits for the actual paid calls and agree permitted reuse before promising access to a historical reading. Test the proposed spelling convention with client-reviewed Tamil names. [Prokerala credit table](https://api.prokerala.com/api-credits) · [Provider storage terms](https://api.prokerala.com/tos)

## 8. Vasthu

**Walkthrough for design approval:** H1 → H2 if needed → V1 → V2 → V3 → V4. RoxyAPI is a candidate. Use one fictional residential example for the walkthrough.

| ID | Screen | Design for approval |
|---|---|---|
| V1 | Add or choose property | Allow users to add their own property (`Property name *`, optional `City / Location`) and continue directly to `V2`, or pick from saved/sample properties. |
| V2 | Review measurements | Select property type (`Residential`, `Commercial`, `Office`). For a rectangular plot, show width, depth and units. Use pickers for building facing and main entrance direction, and add one row per room for type (`Kitchen`, `Master Bedroom`, `Bedroom`, `Pooja Room`, `Bathroom / Toilet`, `Living`, `Study`, `Dining`, `Entrance`, `Office Cabin`, `Reception`) and direction. Mark each value as prefilled, entered or unknown. Missing required measurements block submission. Ask whether irregular outlines need a later input design. |
| V3 | Confirm and submit | Review the property, purpose and permitted fields. Show processing, unavailable provider, missing input and retry. |
| V4 | Illustrative assessment | Label the example **Illustrative assessment**. Group findings by room, showing the directional Five-Element (*Pancha Mahabhuta*) zone, measured input and the provider's source or practice convention. **Review inputs** returns to V2. |

The client can approve these four screens now. Live findings depend on mapping an anonymized, authorized client property to the provider request, reviewing one response and approving the provider and language. [Roxy room and entrance documentation](https://roxyapi.com/docs/guides/vastu)

## 9. Client walkthrough and sign-off

Run each walkthrough at desktop and phone-browser widths. Record **Approve**, **Approve with changes** or **Revisit** per row. Use the screen ID for requested changes. A wireframe approval confirms the intended experience; production acceptance also requires testing the connected services.

| Review order | What the client should try | Decision to record | Disposition |
|---|---|---|---|
| 1 · Kundli | Resolve an ambiguous place, edit the time, inspect Chart, Planets and Dasha, save the birth profile, and view the limit/retry state. | Chart presentation, unknown-time behaviour, launch languages and reviewed Tamil copy. | _____ |
| 2 · Calculator | Change a boundary date, check the three master-number examples and follow all four shortcuts. | Date-based estimate, Life Path convention and consistent preview. | _____ |
| 3 · Horoscope Matching | Enter Partner A & B details side by side, test unknown-time block/warn variants, then inspect the total and eight factors. | Matching guidance and worked example, unknown-time handling, consent notice, Mangal dosha and Tamil 10-Porutham. | _____ |
| 4 · Vasthu | Select a permitted property, supply a missing direction and trace an illustrative finding to its input. | Sample record, approved measurements, provider, language and access basis. | _____ |
| 5 · Stores | Open a featured product, check out, revisit a pending payment and request a return from the order. | Platform and operator, shop domain and sign-in, shipping, invoice, COD and refund policy. | _____ |
| 6 · Numerology | Go from free preview to a locked section, return from web checkout, sign in again and test expiry. | Web gateway, price, period, renewal and cancellation terms, result list and name spelling. | _____ |

**Reviewer:** ____________________   **Date:** ____________________   **Screen IDs and requested changes:** ____________________
