# GPT // EVOLUTION — MODEL DATA & SOURCE POLICY

**Status:** Schema and verification policy; NOT a verified release database.

## Purpose

Provide accurate public release timelines and model specifications without confusing marketing announcements, API availability, rollout phases, and product-specific names.

**Do not publish exact dates or technical figures from conversation summaries alone.** Verify each entry against primary sources (official release notes, model documentation, changelogs or archived official announcements). Distinguish release announcement vs first API release vs general availability vs regional/product rollout.

## Fields per model

- `id`: stable slug (e.g., `gpt-6-3-astra`), if real and sourced.
- `provider`: e.g., OpenAI.
- `family`: GPT.
- `generation`: 5.6 / 6 / 6.1 / 6.2 / 6.3.
- `variant`: verified model identity.
- `display_name`: name as written by the publisher.
- `description`: factual, sourced editorial summary.
- `events[]`: `{type, dateISO, geography, accessTier, sourceId, notes}`.
- `technical`: `{contextTokens, maxOutputTokens, inputModalities, outputModalities, reasoningLevels, knowledgeCutoff, toolSupport, APIModelId}`.
- `apiPricing[]`: `{effectiveDate, currency, inputPerMillion, cachedInputPerMillion, outputPerMillion, sourceId}`.
- `benchmarks[]`: `{name, version, score, unit, reasoningSetting, hardwareOrToolUse, date, sourceId, comparableGroup}`.
- `availability`: public/limited/unknown and product-specific qualifications.
- `relationships[]`: `{targetId, relation, sourceId}`; **do not infer evolutionary parentage merely from similar naming**.
- `sources[]`: URL, publisher, title, published/last checked date.
- `verification`: verified / needs-review / unavailable / contested.

## Display rules

- Display exact dates only for **verified events**. Label them `Announced`, `API access`, `ChatGPT rollout`, `Global availability`, etc. Do not call the first announcement a global release automatically.
- No fabricated zeros or invented values for missing context windows, token limits, prices, knowledge cutoffs or benchmarks. Show `Not publicly disclosed`.
- Label benchmarks as incomparable when method, version, reasoning setting or tooling differs.
- Historical prices must carry an **as-of** date, and not be shown as current without rechecking.
- If a model name is unofficial or hypothetical, keep it in a separate clearly labeled concept layer and exclude it from a factual historical chart.
- Display `Sources` and `Last verified` in every detail view.

## Source register (to be populated through targeted research)

| ID | Model | Claim | Primary-source URL | Verified at | Status |
|---|---|---|---|---|---|
| TBD | GPT-5.6 | Announcement, variants, specs | — | — | unverified |
| TBD | GPT-6 | Announcement, variants, specs | — | — | unverified |
| TBD | GPT-6.1 | Announcement, variants, specs | — | — | unverified |
| TBD | GPT-6.2 | Announcement, variants, specs | — | — | unverified |
| TBD | GPT-6.3 | Announcement, variants, specs | — | — | unverified |

## Version 1 content requirements

- A verified chronological list of generations and concrete variants.
- Per-variant release events, carefully distinguishing regional and product rollout from true global availability.
- Individual sourced technical plates.
- Missing-data behavior designed in advance.
- A revision log for changing specs or corrections.

## Future comparison policy

Provider-to-provider comparison is **deferred** to a later major version. If added, require equivalent tasks, benchmark versions, reasoning settings and access conditions; never conflate leaderboard ranks across different methods.
