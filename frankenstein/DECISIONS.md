# Decisions Log — Frankenstein

Started 2026-07-14. Records real decisions as they're made — what was chosen, what the alternative was, and why — so the reasoning isn't lost the way it was for earlier work (see `SUMMARY.md` for what had to be reconstructed from file/git archaeology instead). Newest entries at the top.

---

## 2026-08-11 — Built Forside as a new Frankenstein view, not a standalone static prototype
**Decision:** New `src/forside/` view recreating the real Helsenorge forside (Figma `OOhkNC18f5jrwa1C3TT4wV`, node 230:3677 default / 230:3673 expanded) inside the shared React app, reusing real design-system components throughout (LinkList, Tile, PromoPanel, Toggle where it was briefly used).
**Alternative considered:** A hand-rolled static HTML/CSS prototype at the repo root, matching the convention used by `behandlingshjelpemidler/`, `gravid/`, etc.
**Why:** User explicitly chose the Frankenstein-view route. It also made the rest of the day's work possible: activation state and deep-linking between Forside and Psykisk helse only work as *real* shared React state because both live in one app on one origin — a standalone static prototype would have needed to fake all of that.

## 2026-08-11 — New "Valgbare tjenester" section for growing set of optional tjenester (Psykisk helse, Gravid, Småbarnsliv)
**Decision:** A new section inserted after "Kvalitet og styring" inside the "Se alle tjenester" expander lists all 3 candidate tjenester as plain navigation rows (icon + label + chevron, same layout as every other group). Not in the Figma reference at all — designed fresh.
**Alternative considered:** Two separate sections — "Valgbare tjenester" as a toggle-driven activate/deactivate list, and an always-visible "Valgbare fliser" tile grid mirroring the same 3 items regardless of activation status. Built and shipped this first, then reworked it twice more (moved fliser inside the expander and converted it from a Tile grid to a plain LinkList row per feedback, then deleted the toggle-based Valgbare tjenester section entirely once "activated"/"deactivated" stopped needing a manual control at all).
**Why:** Once Psykisk helse's activation became fully derived (see next entry), a manual toggle list had nothing left to toggle for it, and duplicating the same 3 rows in two visually different sections (tiles vs. list) added complexity without a clear reason once both were pure navigation. One list, no toggles, is simpler and matches how the rest of the expander already behaves.

## 2026-08-11 — Psykisk helse's Snarveier presence is derived from hasCompletedVeiviser(), not a manually toggled flag
**Decision:** Whether Psykisk helse appears as a Snarveier on Forside is computed live from the same `ph-veiviser-completed` localStorage flag that already drives the "deep-link straight to results" decision — reaching results sets it, confirming "Avslutt tjenesten" clears it (and now always navigates back to Forside). No separate activation state to keep in sync.
**Alternative considered:** A generic `activatedTjenester` Set (localStorage-persisted) shared across all 3 valgbare tjenester, toggled explicitly via UI — this was the original design and is still how Gravid/Småbarnsliv work, since neither has a "results" concept to derive activation from.
**Why:** User's own framing: "when the psykisk helse tjeneste is activated (when there exists a results page, in other words)." Psykisk helse already had a real, meaningful signal for "has this been used" — reusing it removes an entire category of possible bugs (the two states silently drifting out of sync) for free. Gravid/Småbarnsliv don't have an equivalent signal yet, so they're still on the generic Set with no activate/deactivate UI at all currently — a known gap, not yet addressed.

## 2026-08-11 — Gravid gets a thin Frankenstein placeholder view, not a full port
**Decision:** `src/gravid/` is a minimal view (header, breadcrumb, H1, one status panel) — just enough for Forside to have a real in-app destination. The existing static `gravid/index.html` prototype (countdown ring, weekly content, sticky notes, growth chart) is untouched and stays separate.
**Alternative considered:** Port the full tracker into Frankenstein as part of this work.
**Why:** User's explicit scoping call — porting the full tracker is a distinctly larger, separate task, not a side effect of building Forside.

## 2026-08-11 — Småbarnsliv is a placeholder tile only, no real prototype
**Decision:** Småbarnsliv appears in Valgbare tjenester with real copy/icon and is inert (no navigation target). Its icon (`ChildIcon.tsx`) is a temporary hand-traced stand-in from a Figma node, since no "Child" icon exists yet in `@helsenorge/designsystem-react` — swap for the real shipped icon once it lands.
**Alternative considered:** Also stub out a minimal Småbarnsliv prototype so all 3 tjenester link somewhere real.
**Why:** User's explicit scoping call, keeping this task bounded to Forside itself.

## 2026-08-11 — Din fastlege uses the real PromoPanel component, not a hand-rolled HighlightPanel+Illustration layout
**Decision:** Rebuilt using `PromoPanel` (`illustration="Doctor"`, `color="cherry"`), which natively supports illustration + title-as-link + subtext-via-children + trailing arrow — exactly this pattern.
**Alternative considered:** The original build used `HighlightPanel` with an `Illustration` component manually laid out via custom CSS, since `HighlightPanel`'s own `svgIcon` slot only accepts small icons, not illustrations.
**Why:** User caught that a purpose-built component existed for this. Real component > hand-rolled equivalent whenever one exists — same principle applied throughout this repo already (e.g. the Resepter/PLL rebuilds from real Figma references).

## 2026-08-11 — Psykisk helse results: temporarily show all matches, not just top 3
**Decision:** Removed the "show 3, hide the rest behind a 'Se flere...' Expander" pattern from both the Verktøy and Artikler result sections — both now render every matched resource in a single flat list.
**Alternative considered:** Keep the top-3-plus-expander pattern as is.
**Why:** The original top-3 cut relied on a prioritizing/ranking engine to decide which 3 resources actually deserved the promoted spot. That engine won't be ready before Christmas, so the "top 3" shown today would just be whatever happens to sort first — not a meaningful recommendation. Showing everything avoids implying a false prioritization. Revisit once the engine exists: restore the top-3 cut (or similar) once results can be genuinely ranked rather than arbitrarily truncated.

## 2026-07-17 — Resepter expanded detail replaced with the real "E-resept" field set
**Decision:** Dropped the invented Forskrivende lege/Reseptnummer/Gyldig til fields and the per-card "Forny resept" button from `Panel.ExpandedContent`, replacing them with the real field list from a reference the user shared (Figma file `UAhljteF5I4yI9lwrpxta7`, node `3398:1004`): Legemiddel, Bruksområde, Dosering, Virkestoff, ATC-kode, Pakningsstørrelse, Antall, Rekvirert av/dato, Gyldig til, Reiterasjoner, Antall utleveringer, Refusjonshjemmel, Reseptstatus, Resepten er hentet fra. `Prescription.kanFornyes`/`fornyesNote` (my own invented fields) are gone; `reiterasjoner: 0` on Metoprolol now expresses "no refills left, needs a new legetime" using a real field instead.
**Alternative considered:** Keep the invented fields since they conveyed similar information.
**Why:** A real reference exists now — matching it is strictly better than an approximation, and the reference doesn't show a per-card renew button at all (only the top-of-page one), so removing it isn't a loss, it's a correction.

## 2026-07-17 — Resepter view rebuilt from a real reference, kept PLL's medications instead of the screenshot's own
**Decision:** Recreated the Resepter list page structure/fields from a real reference screenshot the user shared (Figma file `UAhljteF5I4yI9lwrpxta7`, node `3396:937`) using Frankenstein/design-system components (`Tabs`, `Select`, `StatusDot`, `Panel.ExpandedContent`, `LinkList`), but populated it with the existing PLL medication catalog (Lamotrigin, Rivaroksaban, Metoprolol, Kandesartan, Paracetamol, Valporinsyre) rather than the reference's own drug names (Lipitor, Norvasc, Aerius, and two vaccines). Added a `pllInfoFor()` lookup in `data.ts` so Resepter cards source their indikasjon/dosering/dispensed-brand text from the same PLL entries instead of a separate copy.
**Alternative considered:** Use the reference's own medications verbatim, matching the screenshot exactly including vaccines.
**Why:** User explicitly asked to "use the same medicines as those in the PLL so that the two lists are harmonized" — the point is demonstrating one coherent patient record across both views, not maximum fidelity to an unrelated screenshot's mock data. Vaccines were dropped rather than inventing new unrelated PLL entries for them.

## 2026-07-17 — Tjeneste name is always "Resepter", regardless of PLL presence
**Decision:** Landing page H1, browser tab title, and breadcrumb label from sub-pages all changed from "Legemiddelliste" to "Resepter". Landing ingress changed to "Medisiner som er forskrevet for deg og hvordan du skal bruke dem." The PLL sub-page keeps its own "Legemiddelliste" H1 (verbatim from the Figma reference) — that's a page title, not the service name.
**Alternative considered:** Keep the vault note's original "Design proposal" — name it "Legemiddelliste" when both Resepter and PLL are present, "Resepter" only when PLL is absent.
**Why:** User explicitly overrode the earlier proposal — the tjeneste should always be called "Resepter". Not otherwise justified in the note (design direction still evolving); recorded as the current decision, superseding the conditional-naming proposal.

<!-- Template for new entries:

## YYYY-MM-DD — Short decision title
**Decision:** what was chosen
**Alternative considered:** what else was on the table
**Why:** the reason this one won

-->

## 2026-07-15 — Built Sykdom og kritisk informasjon inside Frankenstein, not as a static-HTML prototype
**Decision:** New prototype lives at `src/sykdom-kritisk-info/` as a Frankenstein React page, using real `@helsenorge/designsystem-react` components (Panel, Tag, Expander, EmptyState, Tabs, Title).
**Alternative considered:** A hand-rolled static HTML/CSS folder at the repo root, matching the convention used by `behandlingshjelpemidler/`, `egenregistreringer/`, etc.
**Why:** User explicitly chose "use Frankenstein" when Figma's Code Connect step found no codebase match for the design outside of Frankenstein's design-system dependency. Code Connect mapping itself failed server-side ("published component not found") since these components were never registered via Figma's publish flow — abandoned that path and built directly from `get_design_context` output instead.

## 2026-07-15 — No dedicated Netlify site for Sykdom og kritisk informasjon yet
**Decision:** Shipped only via Frankenstein's existing combined deploy (reachable at `#sykdom-kritisk-info`); did not create a new Netlify site.
**Alternative considered:** Provision a new site the way `psykisk-helse` and `behandlingshjelpemidler` each got their own hostname-detected dedicated deploy.
**Why:** Creating a new Netlify site is an external, harder-to-reverse action — deferred until the user confirms they want a standalone shareable link for this prototype.

## 2026-07-15 — Empty vs. populated state get separate URLs, not an in-page toggle
**Decision:** Reverted an in-page "Har registreringer / Ingen registreringer" toggle button and replaced it with hash-based routing (`#populert`, `#tom`) inside `SykdomKritiskInfo`, mirroring how `psykisk-helse` handles its own sub-views.
**Alternative considered:** The toggle button (shipped briefly, then reverted same day).
**Why:** User feedback — selector controls inside the page aren't part of the Figma design; each design frame should be independently shareable at its own URL instead.

## 2026-07-15 — Category titles/descriptions sourced verbatim from the vault note
**Decision:** Replaced the placeholder category descriptions (invented for the 8 categories the Figma frames didn't show detail for) with the real text from `Helsenorge/Sykdom og kritisk info.md`'s "Kategori-tekster" section, added by the user after the initial build.
**Alternative considered:** Keep the placeholder copy.
**Why:** User explicitly asked to pull category text from the Obsidian note. One category id/title was renamed (`annen-prosedyreending` → `annen-prosedyreendring`) to match the note's corrected spelling; the Implantat description's leading "I" (dropped in the note — "nnopererte...") was restored as an obvious typo fix, not a wording change.

## 2026-07-16 — Rebuilt PLL view from a real Figma reference, dropped the custom discrepancy callout
**Decision:** Replaced the invented flat PLL mock with content transcribed from a real reference design the user shared (Figma file `UAhljteF5I4yI9lwrpxta7`, node `3393:7599`), including fields not previously modeled (Virkestoff, Sist utlevert, indication tags, MULTIDOSE badge, Fast/Ved behov grouping, Avsluttet legemidler + Legemiddelreaksjoner as collapsible sections with count badges). Dropped the earlier hand-built "discrepancy" warning box (red flag + cross-link) in favor of letting the same medication (now Valporinsyre, matching the reference's own "avsluttet" example) simply appear as active in Resepter and discontinued in PLL — the mismatch is demonstrated by the data itself, not a bespoke UI element.
**Alternative considered:** Keep the custom discrepancy callout, just re-skin it to match the new visual style.
**Why:** User asked to "refer to my current Figma selection for design direction" — the reference has no inline cross-reference/warning pattern between Resepter and PLL entries, so inventing one there would contradict the instruction to follow the actual design rather than my own earlier guess. The conceptual-divide point from `Helsenorge/Legemidler.md` still holds, just demonstrated more subtly (compare the two tabs) instead of flagged explicitly.

## 2026-07-16 — Legemiddelliste: reframe Resepter vs. PLL by task, not service name
**Decision:** Landing page links are labeled by the question a patient actually has ("Hva kan jeg hente på apoteket?" / "Hva skal jeg bruke, og hvordan?") rather than by service name ("Resepter" / "Pasientens legemiddelliste"), and the PLL view carries an explicit discrepancy flag + cross-link back to Resepter when the two disagree (demonstrated with the Ibux mock data — active resept, but seponert in PLL).
**Alternative considered:** Just implement the note's "Design proposal" section literally (umbrella name + two links naming each component), without the discrepancy flag.
**Why:** The note documents real patient confusion about what "resept" vs. "legemiddelliste" even mean; task-framed language sidesteps that jargon. But hiding the vocabulary risks burying the case where the two sources genuinely disagree — which is clinically the most important moment to surface, not paper over. Added the discrepancy UI so the prototype demonstrates the tradeoff instead of just the happy path.

## 2026-07-16 — No Figma design for Legemiddelliste — built directly from the vault note
**Decision:** All content (medication mock data, view structure, discrepancy demo) derived from `Helsenorge/Legemidler.md` directly; no Figma frames existed to reference, unlike Sykdom og kritisk informasjon.
**Alternative considered:** Wait for a design before prototyping.
**Why:** The vault note's own to-do explicitly asked for "a prototype demonstrating a new conceptual divide" — the prototype *is* the design exploration here, not an implementation of a prior design decision.

## 2026-09-29 — Måledata: blood pressure as a floating bar chart (morning/evening)
**Decision:** Per a user-supplied spec, the Blodtrykk panel's single-value line chart was replaced with a floating bar chart. Each reading is one bar from diastolic (bottom) to systolic (top), and morning (#2a78d6) and evening (#1baf7a) bars are grouped side by side per day. A missing reading leaves its slot empty.
- **Axis:** fixed y-axis 60–160 mmHg (expands only if a value falls outside) with an "mmHg" axis title, light gridlines every 20 (#e1e0d9) and muted tick labels (#898781). No vertical gridlines.
- **Bars:** max 20px wide with a small gap, rounded 4px at both ends.
- **Legend:** HTML above the chart, 12px muted text, 10×10 swatches, plus the bottom/top hint.
- **Tooltip:** on hover or tap, e.g. "Tirsdag 29. sep / Morgen: 140/88". The SVG has an aria-label summarizing the chart.
- **Built as custom SVG instead of Chart.js** (the spec allows any library with floating bars): every other Måledata panel is hand-drawn SVG, and this avoids a new dependency. It's drawn in real pixels, with the width measured via ResizeObserver, so the 20px/4px sizes hold at any width.
- **Norwegian labels** (Morgen/Kveld, man/tir…, "Stolpens bunn = undertrykk, topp = overtrykk"), since the prototype is Norwegian. Weekday labels for the 7-day view; thinned "21. sep" dates for longer ranges, with today's label end-anchored so it isn't clipped.
- **Data:** new `BP_DAYS` (90 days of morning/evening readings) in data.ts. The last 7 days are the spec's sample week; earlier days are seeded in the same pattern. The existing "Blodtrykk (over)" series (card, chip, CSV) now takes each day's latest systolic reading from `BP_DAYS`, so it agrees with the chart.
- **Table:** the "Vis som tabell" table for this panel now has Dato / Morgen / Kveld columns ("140/88 mmHg").
- **Not done:** dark mode is skipped, because the Måledata page itself has no dark mode, so only the light-mode gridline/text colors are used. The optional reference bands and week/month toggle are also not done; the existing timeframe select already covers the latter.
**Why:** Direct user request to try a different kind of graph for blodtrykk, with a detailed spec.

## 2026-09-29 — Måledata BP chart: evening bars hollow, outlined in kiwi900
**Decision:** Evening bars are no longer solid #1baf7a. They are now hollow (white fill) with a Frankenstein **kiwi900** (#078141) outline, while morning bars stay solid #2a78d6. The legend swatch matches: a hollow square.
- **Why a shape difference:** a colorblindness check (Machado simulation) found blue/green works well for protanopia and deuteranopia (ΔE 74–77). But the two converge for tritanopia (ΔE 22), are nearly the same brightness (1.57:1, so hard to tell apart in greyscale/print/low vision), and #1baf7a has only 2.82:1 contrast on white, below WCAG 1.4.11's 3:1. The shape difference works for every color-vision type.
- **Why kiwi900:** among the kiwi tokens it has the strongest contrast on white (4.97:1) and stays distinct from the blue for protan/deutan (ΔE 82–86). It's also the design system's success-border color. The token page on frankenstein.helsenorge.design requires login, so tokens were taken from the installed package's `scss/_palette.scss`.
- **Outline width:** 2px, drawn inside the bar's bounds so both bar types occupy the same box. It thins to 1px on narrow bars (under 6px, e.g. the default 1-month view's ~3.6px bars) so the hollow stays visible. Only under 3px (the 3-month view's ~1px bars) do evening bars fall back to solid kiwi900.
**Why:** Direct user request (option 2 of the suggested fixes, using a Frankenstein color token).

## 2026-09-29 — Måledata BP chart: both bar types in blueberry700
**Decision:** Per direct request, both bar types now use the same color as the other Måledata charts, blueberry700 (#08667C; 6.56:1 on white). This replaces the spec's blue for morning and the kiwi900 evening outline from the previous entry. Morning stays solid and evening hollow (outlined), so the two now differ by shape only, which works for any color-vision type. In the 3-month view the bars are too narrow for a hollow; evening bars there fall back to solid **blueberry300** (#7ABECC), so they differ by brightness (3.14:1 against blueberry700) instead of becoming identical. That fallback is only 2.09:1 on white, below WCAG 1.4.11's 3:1, but it applies only to that dense view, which is hard to read for everyone anyway.
**Also fixed:** in the 3-month view, a thinned date label that would overlap today's end-anchored label at the right edge is now skipped.
**Why:** Direct user request to match the green used in the other charts.

## 2026-09-29 — Måledata BP chart: solid grey evening bars tried and rejected
**Decision:** A comparison variant with solid neutral600 (#7D7C79) evening bars (`?kveld=gra`) was tried and rolled back at the user's request ("not good"). Evening bars stay hollow blueberry700 outlines, as in the "both bar types in blueberry700" entry above.
**Why:** Direct user judgment after viewing both versions side by side.

## 2026-09-29 — Måledata BP chart: evening bars light blueberry300 fill with a blueberry700 outline
**Decision:** Per the request to "try a lighter green", evening bars changed from hollow (white fill) to a **blueberry300** (#7ABECC) fill with a 1px **blueberry700** outline. Morning stays solid blueberry700. The light fill makes evening clearly lighter than morning (3.14:1 between them, so they stay distinct in greyscale and for every color-vision type). The dark outline gives the bar edge 6.56:1 on white, satisfying WCAG 1.4.11, which the light fill alone (2.09:1) wouldn't. A plain lighter-green fill wasn't compliant: blueberry400 and lighter fail 3:1 on white, and blueberry500 passes but is nearly as dark as morning (1.43:1). In the 3-month view the bars are too thin for an outline, so they're plain blueberry300. The legend swatch matches (light fill, 1px outline).
**Why:** Direct user request after rejecting solid grey.

## 2026-09-29 — Måledata BP chart: back to solid/hollow, both in lighter blueberry500
**Decision:** The previous entry's light-fill evening bars were a misunderstanding of "try a lighter green" and are reverted. The user meant a lighter color for both the solid (morning) bars and the hollow (evening) outline. Both now use **blueberry500** (#188097), the lightest blueberry token that still clears WCAG 1.4.11's 3:1 on white (4.59:1; blueberry400 is 2.66:1). The shape difference (solid vs hollow) is unchanged. The 3-month fallback for too-thin evening bars stays blueberry300 (2.20:1 against blueberry500).
**Why:** Direct user clarification.

## 2026-09-29 — Måledata cards: trend as a sparkline + neutral change text
**Decision:** Each "Siste målinger" card now shows a trend. There's a **sparkline** on the right, and for continuous measurements a **neutral change line** under the timestamp, e.g. "+1,7 kg siste 14 dager", "−3 % siste 14 dager", "Omtrent uendret siste 14 dager".
- **Neutral by design:** per the vault working notes (Måledata.md §4, §8), Helsenorge doesn't compute verdicts: no red/green, no "bedre/verre", no arrows. Direction is stated only by the sign and number. The change text is the same subdued grey whatever the direction, and whether "up" is good depends on the series and the patient. The only colour is the existing amber latest-point dot when it's outside the target band, matching the panel charts and the card's own "Utenfor" text.
- **Calculation:** fixed 14-day window (`TREND_DAYS`), independent of the "Vis tidsrom" selector below, so the cards always mean the same thing. It compares **averages**: the readings in the most recent 3 days vs. the first 3 days of the window, so one noisy reading can't flip it. Below a per-series threshold it reads "Omtrent uendret" (vekt 0,5 kg, blodtrykk 5 mmHg, puls 5 /min, SpO₂ 1 %, temperatur 0,3 °C). These thresholds are placeholders to be clinically validated. Real minus sign (U+2212), non-breaking space before the unit.
- **Sparkline:** 120×40, last 14 days, target band as a faint blueberry-50 strip, line in blueberry700, latest point marked. It's scaled to the window's own values plus the band (standard sparkline practice); the panels' fixed scale made it too flat to read. Gaps break the line (no solid line across missing days).
- **Form scales** (Tungpust, CFS) get dots only on their real scale endpoints (0–4, 1–9), never a line, and no change text (§8: ordinal data isn't a vital sign).
- **Accessibility:** the sparkline is aria-hidden; the change text is real text inside the card button, so it's read out.
**Not done:** a per-card "Stabil" arrow, percentages (§8 calls them a trap), and a whole-period trend.
**Why:** Direct user request to indicate a trend in the cards; sparkline + neutral text chosen from the options discussed.

## 2026-09-29 — Måledata: sparklines removed from cards (text trend kept); "Blodtrykk (over)" → "Blodtrykk"
**Decision:** Per direct request, the card sparklines from the previous entry were removed, and the neutral change line ("+1,7 kg siste 14 dager", "Omtrent uendret siste 14 dager"…) is kept on its own. The card layout is back to plain stacked text. The blood pressure series is renamed from "Blodtrykk (over)" to "Blodtrykk" everywhere it appears (card, chip, CSV). Its card value is still the latest systolic reading only ("125 mmHg").
**Why:** Direct user request.

## 2026-09-29 — Måledata: Blodtrykk card shows the full reading (125/79 mmHg)
**Decision:** Now that the card is named just "Blodtrykk", it shows the latest full reading, "125/79 mmHg", instead of the systolic value alone. That's the day's evening reading if present, else morning, the same reading the series' daily value comes from. Its change line reports both parts, e.g. "+4/+2 mmHg siste 14 dager", computed like the other cards (mean of the most recent 3 days vs. the first 3 days of the 14-day window). It reads "Omtrent uendret" only if both parts are below their thresholds: systolic 5 mmHg, diastolic 3 mmHg (the latter a new placeholder, same caveat as the others). With the current sample data the real 14-day change is −3/−2 mmHg, so the card shows "Omtrent uendret"; the two-part format was checked separately with thresholds forced to 0. "Utenfor" and the amber still follow the systolic target band.
**Why:** Direct user request.


## 2026-10-12 — Måledata renamed "Målinger"
**Decision:** The prototype's visible name is now "Målinger": the page H1 (was "Måledata"), the browser tab title (`prototypeMeta`), and the combined app's prototype-switcher button. Internal names (route/hash `maledata`, folder `src/maledata`, `md-` classes, favicon letters "MD", the `maaledata` Netlify site) are unchanged.
**Alternative considered:** Keeping "Måledata".
**Why:** Direct user request.


## 2026-10-13 — Behandlingshjelpemidler: "Leveres på døra" delivery option
**Decision:** The Leveringsmåte dropdown (order step 2) has a new option "Leveres på døra" after "Send i posten" (mode `dor`). Like post it delivers to the user's address: the address form is shown and validated, and the summary, the order card under Aktive bestillinger and the history card label the address "Leveres til" (post keeps "Sendes til"). Shared helpers `tilAdresse` / `adresseEtikett` in `data.ts`. The deprecated static `behandlingshjelpemidler/` prototype is not changed.
**Alternative considered:** —
**Why:** Direct user request.


## 2026-10-13 — Behandlingshjelpemidler: name fixed to the logged-in user; optional C/O field
**Decision:** In the address form (Send i posten / Leveres på døra), "Navn" is no longer an input: the logged-in user is the only possible recipient, so it's shown as a DS Label with the name as plain text below (DS Input's `readOnly` has no read-only styling and would still look editable). A new optional "C/O" Input sits between Navn and Gateadresse, labelled with a DS Label + FormFieldTag `optional` ("Valgfritt"). Because not every field is required any more, the form's "Alle feltene må fylles ut" FormFieldTag is removed (DS approach: mark the optional field). If filled in, "c/o …" is shown under the name in the summary and on the order cards. The "Navn er påkrevd" validation is gone.
**Alternative considered:** A read-only Input for the name; keeping the all-required tag.
**Why:** User: the recipient can only be the logged-in user; add an optional C/O field.


## 2026-10-15 — Psykisk helse: veiviser restarts blank; aborting keeps earlier results
**Decision:** The quiz now works on draft answers, separate from the saved answers that the results (and Forside's recommendations) use. "Prøv veiviseren" and "Start veiviseren på nytt" always open a blank form. Completing the quiz (Neste on question 2) replaces the saved answers with the draft. Avbryt discards the draft and goes back to the results if the veiviser has been completed before (otherwise to the front page), with the earlier results unchanged; leaving mid-quiz any other way (back button, breadcrumb, closing) also leaves them unchanged. "Avslutt tjenesten" still clears everything. The draft isn't persisted, so reloading mid-quiz starts that run over.
**Alternative considered:** Pre-filling the restart with the previous answers (the old behaviour, which also changed the results as soon as anything was ticked).
**Why:** Direct user request.


## 2026-10-15 — Behandlingshjelpemidler: order cards labelled with the chosen Leveringsmåte
**Decision:** On the order cards under Aktive bestillinger and in Bestillingshistorikk, the address field's label is now the Leveringsmåte option that was chosen — "Send i posten" (renamed "Sendes i posten" the same day), "Leveres på døra", "Hentes på lokasjon1" or "Hentes på lokasjon2" — instead of "Sendes til" / "Leveres til" / "Hentested". The option texts live in one place (`LEVERINGSMATE` in data.ts), which also renders the dropdown. The Oppsummering step (Levering section) uses the same labels too (added the same day, at the user's request); the old `adresseEtikett` helper is removed.
**Alternative considered:** The descriptive labels.
**Why:** Direct user request.


## 2026-10-16 — Behandlingshjelpemidler: C/O hidden behind "Legg til c/o-adresse" (variant to compare)
**Decision:** By default the C/O field is hidden; a borderless DS Button with the PlusSmall icon, "Legg til c/o-adresse" (renamed "Legg til c/o eller virksomhet" the same day), sits under Navn. Clicking it shows the field (label "C/O eller virksomhet", was "C/O"; with its "Valgfritt" tag) in the button's place and moves focus into it. If the field already has a value (e.g. back from Oppsummering), it stays open. C/O variants are switchable for comparison with `?co=…` before the `#`: `legg-til` (default, this) or `synlig` (always visible, previous).
**Alternative considered:** Always-visible optional field (kept as `?co=synlig`).
**Why:** User wants to try out a couple of options for the C/O field, starting with hidden-by-default.


## 2026-10-16 — Psykisk helse: new front-page texts
**Decision:** Front page (main version): preamble "Det er vanlig å ha det vanskelig i perioder. Det kan være en naturlig reaksjon på det som skjer i livet. På Helsenorge finner du informasjon og verktøy som kan være til hjelp. Svar på noen spørsmål og finn noe som passer til din situasjon."; button "Finn verktøy og informasjon som passer for deg" (the DS arrow icon stays; was "Prøv veiviseren"); section "Om veiviseren" becomes "Om tjenesten Psykisk helse" with "Tjenesten hjelper deg med å finne relevante verktøy og informasjon tilpasset deg og hvordan du har det. Du kan for eksempel få råd om hvordan du kan:", the list (sove bedre / håndtere stress / få bedre kontroll over følelsene dine) and "Svarene dine sendes ikke til noen og blir ikke lagret." User's "valig" and "Om tjeneste" read as "vanlig" and "Om tjenesten". The psykiskhelse-demo copy is not changed.
**Alternative considered:** —
**Why:** User supplied the texts.


## 2026-10-16 — Behandlingshjelpemidler: text pass (no abbreviations, clearer labels)
**Decision:** Per user list:
- Utstyr pages: "Sist bestilt" → "Sist levert" (then "Sist utlevert", the same day, matching Legemiddelliste); no abbreviations: "Modellnr." → "Modellnummer", "Serienr." → "Serienummer".
- Step 2: "Postnr." → "Postnummer"; "Telefonnummer" → "Telefon".
- Status tag "aktiv bestilling" → "Allerede bestilt" (step 1, and the utstyr page's tag, which is currently switched off).
- Oppsummering: title "Bekreft bestilling"; ingress "Du er i ferd med å bestille følgende forbruksmateriell. Sjekk om alt er riktig før du sender bestillingen."; forward button "Send bestilling" with no arrow (was "Send" + arrow).
- "Annet" → "Forbruksmateriell uten utstyr" (name and title); its page loses the ingress "Følgende forbruksvarer er selvstendige, …".
- Aktive bestillinger and Bestillingshistorikk: "forbruksvare(r)" → "forbruksmateriell" ("2 forbruksmateriell"; section heading "Forbruksmateriell").
- Quantities "N stk." → "N stykk" (cards and summary), as part of avoiding abbreviations.
Follow-up the same day (user "yes and yes"): the Oppsummering section "Forbruksvarer" → "Forbruksmateriell", and the subtitle "Forbruksmateriell uten tilhørende utstyr" is removed (the overview list and step 1 now show no second line when there is nothing beyond the title). Unchanged: product names from the catalogue (e.g. "[Frp 10 stk/pk]"), the validation text "Telefonnummer er påkrevd".
**Alternative considered:** —
**Why:** User's text review.


## 2026-10-16 — Behandlingshjelpemidler: "Aktive bestillinger" → "Allerede bestilt"
**Decision:** The overview's section heading "Aktive bestillinger" is now "Allerede bestilt" (same wording as the status tag), and the "Bestilling er mottatt" dialog's text follows: "Du kan se status på bestillingen din under Allerede bestilt."
**Alternative considered:** —
**Why:** Direct user request.


## 2026-10-19 — Behandlingshjelpemidler: heading back to "Aktive bestillinger"
**Decision:** The overview's section heading is "Aktive bestillinger" again, and the "Bestilling er mottatt" dialog points to it by that name. Reverts the heading part of the 2026-10-16 change; the "Allerede bestilt" status tag in order step 1 stays.
**Alternative considered:** "Allerede bestilt" as the heading.
**Why:** Direct user request.


## 2026-10-19 — Behandlingshjelpemidler: same help expander on "Forbruksmateriell uten utstyr"
**Decision:** The "Forbruksmateriell uten utstyr" page now uses the same HelpExpanderStandalone as the other utstyr pages: trigger "Har du spørsmål om utstyret eller forbruksmateriellet?" and the text "Kontakt behandleren din eller helseforetaket som eier utstyret. Du finner serienummeret og informasjon om hvem som eier utstyret i oversikten over." plus the behandlingshjelpemiddelenheter link. (Its own variant was "Har du spørsmål om forbruksmateriell?" / "Kontakt behandleren din eller helseforetaket som har bestilt forbruksmateriellet, …".) Note: that page has no serial number or owner overview, so the second sentence doesn't apply there.
**Alternative considered:** Keeping the page-specific variant.
**Why:** Direct user request.


## 2026-10-19 — Behandlingshjelpemidler: C/O removed; "Adresselinje 1" + optional "Adresselinje 2"
**Decision:** In Leveringsdetaljer (Sendes i posten / Leveres på døra) the C/O field is gone entirely — the hidden-by-default "Legg til c/o eller virksomhet" button, the field itself and the `?co=` variant switch. "Gateadresse" is now "Adresselinje 1" (required; error "Adresselinje 1 er påkrevd"), and a new optional "Adresselinje 2" (DS Label + FormFieldTag "Valgfritt") sits beneath it. When filled in, line 2 shows under line 1 in the Oppsummering and on the order cards (Aktive bestillinger, Bestillingshistorikk). Data: `co` replaced by `gate2`.
**Alternative considered:** The C/O variants of 2026-10-13/16.
**Why:** Direct user request.


## 2026-10-19 — Behandlingshjelpemidler: "Må fylles ut" on required address fields
**Decision:** In Leveringsdetaljer the required fields — Adresselinje 1, Postnummer, Poststed, Telefon — carry the DS FormFieldTag `required-field` ("Må fylles ut") in their Label; Adresselinje 2 keeps `optional` ("Valgfritt"). The Leveringsmåte dropdown (always has a value) is not tagged.
**Alternative considered:** Marking only the optional field (DS pattern used since the C/O field, 2026-10-13).
**Why:** Direct user request.


## 2026-10-20 — Målinger: card title in title4 SemiBold, measurement in normal weight
**Decision:** On the summary cards at the top of Målinger, the title (Vekt, Blodtrykk, Puls …) now uses the style the measurement had — 20px / 1.3, SemiBold, black (was 18px regular grey). The measurement (e.g. "81,9 kg") keeps 20px but drops to normal weight (400).
**Alternative considered:** Previous hierarchy — grey regular title, bold measurement.
**Why:** Direct user request.


## 2026-10-20 — Målinger: summary cards two per row
**Decision:** The cards at the top of Målinger are half-width tiles in a two-column grid (was one full-width card per row). Tile content is top-aligned so tiles sharing a row line up, and long titles hyphenate (Oksygen-metning) instead of running past the card edge — the card list carries `lang="nb"` for Norwegian hyphenation.
**Alternative considered:** One full-width card per row.
**Why:** Direct user request.


## 2026-10-20 — Målinger: summary card design from Figma
**Decision:** Cards follow the Figma frame (node 2078:1066). The date sits inline after the title: 16px regular grey, amber when the reading is stale. The reading is 36px regular, in amber when out of range. The unit stays 16px grey and the trend line stays below. The visible "Utenfor ·" text is gone. Screen readers still get ", utenfor målområdet" (hidden text), so out-of-range isn't conveyed by colour alone. "Oksygenmetning" breaks as "Oksygen-metning", as in Figma.
**Alternative considered:** Previous layout: title, 20px value, date line with "Utenfor ·", then trend.
**Why:** Direct user request (Figma design).


## 2026-10-20 — Målinger: no unit after blood pressure on the card
**Decision:** The Blodtrykk summary card shows "125/79" without "mmHg"; other cards keep their unit. Chart/table unchanged.
**Alternative considered:** "125/79 mmHg".
**Why:** Direct user request (matches Figma).


## 2026-10-20 — Målinger: all summary cards the same height
**Decision:** The card grid uses equal row heights (`grid-auto-rows: 1fr`). The lone CFS tile in the last row now matches the others instead of shrinking to its content.
**Alternative considered:** Each row sized to its own content.
**Why:** Direct user request.


## 2026-10-20 — Målinger: card titles 16px SemiBold
**Decision:** The summary card titles are 16px / 1.5 SemiBold (was 20px). The inline date matches the line height and never splits across lines; on Oksygenmetning, "i dag" drops whole to the next line.
**Alternative considered:** 20px titles from the Figma design.
**Why:** Direct user request.


## 2026-10-20 — Målinger: "Vis målinger" → "Målinger over tid"
**Decision:** The heading above the measurement chips and chart now reads "Målinger over tid".
**Alternative considered:** "Vis målinger".
**Why:** Direct user request.


## 2026-10-21 — Front page: "Situasjonstjenester" → "Støtte til situasjon"
**Decision:** The services group under "Se alle tjenester" (Psykisk helse, Gravid, Småbarnsliv) is now headed "Støtte til situasjon" on every front page: the Psykisk helse demo's Forside, the Frankenstein Forside, and the Gravid onboarding (dhg-onboarding) scenario 1, 3 and 4 front pages. Position unchanged; on the Frankenstein Forside it's still last.
**Alternative considered:** "Situasjonstjenester".
**Why:** Direct user request (applied to all three front pages by choice).


## 2026-10-22 — Målinger: "Din behandler tar kontakt…" info message removed
**Decision:** The info NotificationPanel under the ingress ("Din behandler tar kontakt dersom dine målinger krever noe oppfølging") is gone, along with its `.md-followup-panel` style. "Siste målinger" now follows the ingress directly. The vault note (Måledata.md §8) wants a per-patient "who is following this up" statement above the numbers; the removed text was generic, so for now nothing stands in that spot.
**Alternative considered:** Keeping the generic message.
**Why:** Direct user request.


## 2026-10-22 — Behandlingshjelpemidler: note under shared forbruksmateriell in the order form
**Decision:** Forbruksmateriell that fits several utstyr has the same ID, so it's listed under each of them. In "Velg antall forbruksmateriell", once any occurrence of such an item has a quantity above 0, every occurrence that isn't "Allerede bestilt" gets a compact info NotificationPanel under its row (Figma 133:915; basic style, 16/24 regular): "Denne forbruksvaren passer også til {other utstyr's model} og vises derfor der også. Du bestiller {total} stk til sammen." The total is the sum of the quantities across all occurrences. The prototype matches occurrences by name, which stands in for the shared ID. In the demo data that covers both nesekateter (Inogen Rove 6 / EverFlo Q) and Plaster film PodPals (OmniPod 5 PDM / OmniPod DASH PDM). Three or more utstyr would be listed as "A, B og C". Quantities per occurrence are still independent.
**Alternative considered:** One synced quantity shared by every occurrence.
**Why:** Direct user request (Figma), to reduce confusion over the same item showing up more than once.


## 2026-10-22 — Behandlingshjelpemidler: shared-item note in the outlined style
**Decision:** The "Denne forbruksvaren passer også til …" note under shared forbruksmateriell uses the compact NotificationPanel's outline style (2px blueberry border, 4px corners), replacing basic, to match the updated Figma node 133:915. Text and logic are unchanged.
**Alternative considered:** Basic style (no border).
**Why:** Direct user request (updated Figma).


## 2026-10-22 — Behandlingshjelpemidler: one shared quantity for shared forbruksmateriell
**Decision:** A shared item (same ID under several utstyr) now has one quantity. Pressing −/+ under any utstyr sets the same number at every occurrence, so the numeral between "−" and "+" always shows the total ordered, and the note's "Du bestiller N stk til sammen" is that same number (no longer a sum). On "Bekreft bestilling" and in the placed order the item counts once. It's kept on its first occurrence, so it's one line, and the order card counts it once. After ordering, every occurrence shows "Allerede bestilt". Helpers `sharedOccurrences` and `countSharedOnce` live in `data.ts`, and occurrences are still matched by name.
**Alternative considered:** Separate quantities per occurrence summed in the note (earlier the same day).
**Why:** Direct user request: the total should show in the quantity field.


## 2026-10-22 — Behandlingshjelpemidler: shared-item note no longer names the utstyr
**Decision:** The note under shared forbruksmateriell now reads "Denne forbruksvaren passer til flere av dine utstyr og tallet her viser den samlede bestillingen." It no longer names the other utstyr or repeats the count, since the synced numeral already shows the total. Same conditions as before: shown at every occurrence once the shared quantity is above 0, and not on "Allerede bestilt" rows.
**Alternative considered:** "Denne forbruksvaren passer også til {modell} og vises derfor der også. Du bestiller {n} stk til sammen."
**Why:** Direct user request: keep the message non-specific about which machine.


## 2026-10-22 — Behandlingshjelpemidler: shared-item note reworded
**Decision:** The note under shared forbruksmateriell now reads "Denne forbruksvaren passer til flere av hjelpemidlene dine. Tallet viser hvor mange du bestiller til sammen."
**Alternative considered:** "…passer til flere av dine utstyr og tallet her viser den samlede bestillingen."
**Why:** Direct user request (better wording).

## 2026-11-05 — Behandlingshjelpemidler: historical orders show Telefon, like aktive bestillinger
**Decision:** Each card in Bestillingshistorikk now has a "Telefon" field under the delivery address or hentested, as the aktive bestillinger card does. The seeded history orders carry "987 65 432" (it was "98765432", and empty on the one pickup order), so all four show a number.
**Alternative considered:** Showing it only on postal orders.
**Why:** Direct user request ("Historical orders should also have a telephone number displayed, as with aktive bestillinger"). The aktive card shows it for every delivery method, so history does too.

## 2026-11-27 — Behandlingshjelpemidler: 15.01.2026 history order shows only Bestillingsdato and Status above the line
**Decision:** Above the line, the Bestillingshistorikk card for 15.01.2026 now shows only "Bestillingsdato 15.01.2026" and "Status Utlevert". The order's delivery and Telefon fields are no longer shown. The other history cards are unchanged. A per-order `kunDatoOgStatus` flag turns this on, because submitted orders also have a `status` and appear in the history list.
**Why:** Direct user request.

## 2026-11-27 — Behandlingshjelpemidler: Bekreft bestilling shows Telefon as its own row under Levering
**Decision:** On Bekreft bestilling, an order sent by post or delivered to the door now shows the address and "Telefon" as two separate rows. Before, "Telefon: …" was the last line of the address. Aktive bestillinger and Bestillingshistorikk already do it this way. Pickup orders still show the hentested's phone number inside the hentested block, because that is the location's number, not the user's.
**Why:** Direct user request.

## 2026-12-02 — Måledata KOLS: a separate branch with a measurement set for patients with KOLS
**Decision:** New branch `maaledata-kols` (pushed, with its own Netlify site) holds a KOLS version of Måledata. It shows six series: Oksygenmetning, Puls and Temperatur (device), plus Tungpust (daily, 0–3), Slim (daily, 0–3, with yellow/green colour drawn as a diamond marker) and CAT-score (weekly questionnaire, 0–40). Vekt, Blodtrykk and CFS are gone. The Oksygenmetning target band is 88–94 %, an individual KOLS-type target rather than the population 95–100 %. The demo data tells one story: an exacerbation about 10 days ago that shows up across all six panels. Symptom cards and tables show words ("Litt verre", "Lite, gult/grønt") instead of bare numbers. Days off CAT's weekly schedule are not drawn as missing.
**Alternatives considered:** Keeping mMRC (0–4) as the daily breathlessness measure. It's a grading done at clinic visits, so it was replaced by a daily "som vanlig / verre" question. PEF and Vekt were considered as additions.
**Why:** The user asked for a branch for patients with KOLS, showing måledata relevant to that group. The six series were the user's choice, from a list based on typical KOLS home monitoring (digital hjemmeoppfølging, TeleCare Nord). Leaving CFS out follows the vault's Måledata note §1.

#helsenorge
