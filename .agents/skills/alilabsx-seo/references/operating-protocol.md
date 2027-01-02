# Operating protocol: proof before production

Use for every change considered for the business website. Decision quality matters more than task count.

## Work modes and evidence
- **Explore**: read-only audit. Parallelize independent technical, editorial, localization, evidence/AI discovery, authority, conversion and performance investigations. Deduplicate conflicting results. Every finding has a source, date, reproduction, severity, scope and confidence.
- **Validate**: independently reproduce each material defect or opportunity. Separate confirmed defects from hypotheses and unavailable data. Use permissioned Search Console/analytics for actual demand; public search samples are directional and never traffic forecasts. Red-team the plan and test harness before approving it.
- **Experiment**: use a small isolated branch or preview. Preserve the current experience and test a counterfactual (before/after reproduction, fixture, comparison group, or task-based usability). For clear defects, prove the failure and passing correction; for strategic content, prove relevance, differentiation, evidence and user understanding before release. Do not claim improvement in sales before observing it.
- **Ship**: only after the owner approves, repository CI passes and the mandatory gates are green. Verify deployed revision and selected live URLs. Keep rollback and decision records.
- **Learn**: check guardrails immediately, search metrics with 28/90-day windows and business impact over 30/60/90 days. Replicate promising outcomes; revise or retire ineffective changes. Avoid causal claims from uncontrolled comparisons.

## Issue / experiment record (one per meaningful change)
| Field | Required |
|---|---|
| ID, status, owner | Stable ID; observed, validated, proposed, tested, approved, released, measured, reverted or closed |
| Business problem and user | Who is affected, query/intent, market and language, decision or friction |
| Observation and evidence | Exact URL/source file and revision, date, reproduction, affected count, raw/public evidence; private measurements stay private |
| Hypothesis | Mechanism by which change helps discovery, accuracy, comprehension, trust or qualified enquiries |
| Baseline | Actual observation and denominator; unknown is N/A rather than zero |
| Candidate | Minimum change and affected pages/routes, risk, dependencies; alternatives |
| Pre-release acceptance | Explicit falsifiable checks, required build, localization, evidence and user task; negative test where applicable |
| Outcome measure | Primary business signal, guardrails and measurement window before release. Specify which causal claims are not supported |
| Release decision | Independent reviewer, owner approval, CI/run reference, preview, rollback mechanism and post-release check |
| Review | Comparable baseline/results, confidence, next action (keep, iterate, revert, gather evidence) |

A tested technical fix can be justified by removal of a reproducible defect, even before traffic changes. A content change can pass a usefulness test without yet proving search results. Neither permits promises of improved ranking or revenue.

## Severity and priority
- **P0**: privacy/security exposure, wrong public legal or material safety assertion, broad outage/deindex, primary enquiry failure. Stop and contain; verify and escalate privately.
- **P1**: broken public discovery path, misleading evidence/benchmark, wrong cross-language availability claim, important page indexing/metadata failure, proven accessibility/performance major issue. Fix before discretionary growth work.
- **P2**: evidence-backed buyer intent or conversion improvement with plausible measurable gain.
- **P3**: cosmetic, low-confidence or speculative growth. Do not ship solely on an SEO score.

For P2–P3, record business fit, verified demand and evidence readiness each on a 0–5 ordinal scale (0 = unsupported, 5 = strong); estimate effort S/M/L and confidence low/medium/high. Rank by high-value, high-confidence, low-complexity candidates first. Avoid false precision and manufactured search volume. P0/P1 precede scores. Do not create new content merely because competitors have it.

## Hard acceptance gates
1. Audit the actual generated site, not hand-edited HTML or just the sitemap. Run:
   `python3 .agents/skills/alilabsx-seo/scripts/test_audit_site.py`
   `python3 .agents/skills/alilabsx-seo/scripts/audit_site.py --root . --report-only --out /tmp/alx-seo-baseline.json`
   `npm run build`
   `python3 .agents/skills/alilabsx-seo/scripts/audit_site.py --root dist --out /tmp/alx-seo-candidate.json`
   `npm test`; follow repository CI, including required browser matrix, generated output review and applicable share-image and font generation. The static audit exits 1 on errors; report-only is baseline collection, not a release bypass. Exit 2 means it could not run. Its findings do not prove actual indexing, security, structured-data rich-result eligibility or user satisfaction. Fix pre-existing critical errors or document an owner-approved, time-limited exception for unrelated work; never silently reset the baseline.
2. Verify declared indexable route family against generated manifest/source, sitemap, canonical/hreflang and HTML; test each changed URL live after publish. Test HTTP redirects, actual status, X-Robots-Tag and robots policy with official inspection where permitted. Public client/team login shells are noindex and excluded, not private simply because noindex; verify authorization separately. No internal broken links or fragments. JSON-LD is truthful, visible, schema-valid and licensed; no fabricated offers/ratings.
3. Content evidence gate: each material factual/quantitative/regulatory claim has source permalink, source owner, date, unit, method, sample/system configuration, limits, classification (measured, estimate, specification, demo, independent or deployment), reviewer and review date. Fix inconsistent units everywhere, including calculator inputs/output, translations, visual proof, meta and machine-readable summaries. Before publishing new claim or dataset verify license and actual source; never add guarantees, unverified offices or customers.
4. User and language gate: accurate real-world terms, one preferred page per intent/language, meaningful contextual proof and CTA; no artificial doorway URLs. Maintain locale families and native review for commercial text. English-only tools must visibly indicate language and preserve or explain navigation. Test H1 and content in initial and rendered DOM, 360px and desktop layouts, Arabic/Urdu mixed-direction numbers, Chinese fonts, keyboard, reduced motion, no-WebGL/no-JS fallbacks. A human domain/language reviewer is needed for sensitive translation/claim changes.
5. Performance gate: define representative home/services/solution/product/infrastructure/contact templates, compare >=3 repeatable lab runs using same device/network/browser (median and variance); field p75 LCP <=2.5s, INP <=200ms, CLS <=0.1 where enough data exists. A >10% material lab regression flags investigation, not a universal SEO ranking rule. Report unavailable CrUX/field data. Maintain existing consent, accessibility, visual experience and no-connection fallbacks; don't flatten distinctive design without measured evidence.
6. Conversion/privacy gate: test valid, invalid, mock success/refusal/retry, resume and no-network paths without sending a real brief. Test no analytics before acceptance, withdrawal including asynchronous initialization, GPC, nonindexable login shells, no sensitive text or contact data in analytics; no new integrations or tracking without approved privacy policy/consent review. Verify funnel semantics against real acknowledgements, not clicks.
7. PR reviewer independent of author; public changes scoped to approved goal. Test results, limitations and release/rollback recorded. Production smoke after GitHub Pages deploy: canonical/public status, navigation, localized routing, social metadata, noindex shells and synthetic no-send enquiry path. Restore prior version on verified serious regression.

## External evidence and search discovery
Watch official search/platform guidance quarterly; use current policy instead of guessing a ranking factor. IndexNow should notify only changed/new/deleted URLs; keep full sitemap for discovery, avoid repeated unchanged submissions. For lastmod use reliable material updates, not build date or cosmetic churn. Earn mentions through real value, eligibility and author requirements; no purchased backlinks, manufactured engagement or invented reviews. Contacting external people and publishing to external accounts requires separate authorization. 
