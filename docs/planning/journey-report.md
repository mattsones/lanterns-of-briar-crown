# Journey observation report

Run from the repository root using the usual Playwright browser fixtures. This example observes a single chapter.

```powershell
npx.cmd playwright test tests/chapter5-full.spec.ts '--reporter=list,./scripts/review/journey.mjs'
```

To collect the playable chapter suites in one report, use a single invocation.

```powershell
npx.cmd playwright test tests/chapter1.spec.ts tests/chapter2.spec.ts tests/chapter3.spec.ts tests/chapter4.spec.ts tests/chapter5.spec.ts tests/chapter5-full.spec.ts '--reporter=list,./scripts/review/journey.mjs'
```

Open `review-output/journey.md` for a chapter summary and sequences. Use `review-output/journey.json` for individual events, timestamps and test-source locations. Reports replace the last run. Set `$env:LIAMS_JOURNEY_NAME='journey-baseline'` to choose a distinct filename stem for comparison. Only chapter browser specs contribute events. Each attempt, including retries and failures, is shown separately.

## How to read it

- Look for repeated dismissals, long chains of clicks before an apparent choice, or navigation back and forth. Check the surrounding gameplay before deciding to change anything. Combat and movement naturally repeat.
- Labels come from Playwright step titles. A choice identifier can represent several different lines of dialogue. Scripted state setup and page evaluation are not observed actions.
- Gaps include test waits and assertions. The summary counts action runs with a gap of at least two seconds. A repeated run displays its longest gap. This is useful for diagnosing a slow test or delayed transition. It does not estimate human reading time.
- Correlate observations with the [reading and route tools](chapter-self-review.md). A series of saves and chapter tests does not establish an uninterrupted playthrough or complete story coverage.
