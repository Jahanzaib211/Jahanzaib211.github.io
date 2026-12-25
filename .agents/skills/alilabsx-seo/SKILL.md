---
name: alilabsx-seo
description: Audit and improve ALI LABS X search discovery, technical SEO, multilingual buyer journeys, evidence-led content, AI search and qualified inbound enquiries. Use for website SEO changes, growth experiments, regression checks or visibility reporting.
---

# SEO and discovery operating skill

**Objective:** qualified inbound enquiries for privately owned software, AI and infrastructure. Optimize for genuine buyer understanding, trust and measurable business impact. Every change that becomes part of the business must have evidence and a testable benefit. Do not equate traffic, a tool score, a citation, or a click with a qualified customer.

## Choose the mode

- **Audit and plan:** read [scope](references/scope.md), [operating protocol](references/operating-protocol.md), and the latest [initial backlog](references/initial-backlog.md) as historical context. Reproduce findings before reuse. Use independent workstreams where authorized, and red-team major decisions.
- **Implement and release:** read [operating protocol](references/operating-protocol.md) for issue/test cards and hard gates. Run the deterministic audit (below), baseline/candidate tests, source generation, and full repository CI. Keep changes small and traceable; owner approval before merge.
- **Measure and iterate:** read [measurement](references/measurement.md) for consent-compliant source-of-truth metrics, qualified lead definitions, AI citation tests, and 28/90-day trends plus 30/60/90-day checkpoints. No private data in the repo.
- **Localized or editorial work:** use the query-to-page mapping and evidence gates in the scope/protocol. Find native buyer terms, distinguish language from market, verify actual evidence and obtain suitable human editorial/domain review for consequential claims.

## Integrate existing company evidence

For every factual claim verification, publication, or benchmark update, read [Atlas integration](references/atlas-integration.md). Use the existing claim IDs and evidence levels, reconcile the underlying evidence, and keep nonpublic tiers out of website and public repositories. Do not create a parallel truth database.

## Non-negotiable site constraints

Read current AGENTS.md, CONTRIBUTING.md, docs/ARCHITECTURE.md and docs/OPERATIONS.md. ALI LABS X is a product/demo and engineering-delivery business, not a generic AI consultancy or a SaaS subscription catalog. Preserve the Vite/TypeScript/Three.js design, four languages, original attribution, self-hosted/ownership positioning, privacy-first tracking and the distinction between available demonstrations and deployed products. Do not edit generated HTML. Modify source content or generator and regenerate outputs, including required font/share-image assets. Keep canonical URLs and truthful localized alternates; do not advertise nonexistent translations.

Use actual source, live response, verified public company facts and checked search data. A claim ledger must specify units, configuration, date, source link, limitations and reviewer for any material numerical, legal or performance claim. Maintain correct upstream attribution; no fabricated certifications, offices, paying clients, partner listings, testimonials or guaranteed rankings. Use authoritative legal/regulatory sources and appropriate review. No indexable doorway pages, keyword spam, AI-targeted hidden prompts, paid links, artificial engagement or unauthorized outreach. Check primary platform docs when rules change. No new tracking, ads, DNS changes or external profile edits without authorization and privacy review.

## Executable validation

From the repo root (Python 3 standard library):
```sh
PYTHONDONTWRITEBYTECODE=1 python3 .agents/skills/alilabsx-seo/scripts/test_audit_site.py
python3 .agents/skills/alilabsx-seo/scripts/audit_site.py --root . --report-only --out /tmp/alx-seo-baseline.json
npm run build
python3 .agents/skills/alilabsx-seo/scripts/audit_site.py --root dist --out /tmp/alx-seo-candidate.json
npm test
git diff --check
```
The static audit inventories generated pages, sitemap, public robots policy, canonical/metadata, reciprocal locale clusters, JSON-LD syntax, H1/og:url, link/fragments, duplicate identifiers, home reachability, indexability and contextual link counts. It fails on errors (unless report-only) and on inability to run. It cannot establish actual indexing, search ranking, conversion, rich-result eligibility, security, or visual behavior; apply the full protocol and live smoke. Nonindexable public login shells are not proof of authenticated data security. For an existing failure, demonstrate reproducible before/after and avoid accepting a silent baseline reset. No green release with failing required checks.

## Proof and release

For each proposed change create the experiment record from the protocol: business hypothesis, affected user/intent, baseline and limitations, chosen minimal change, explicit acceptance tests, independent review, primary business metric and guardrails, release/rollback and review window. Correctness and hard safety gates must pass before merge; strategic commercial impact must be evaluated over a meaningful window after release. A local fix that eliminates a reproducible error proves technical benefit, not revenue or ranking.

A release must be an approved scoped PR from current main, required CI green, source and generated outputs reviewed, live deployment verified, and rollback available. Actions must be grounded in evidence, not simply performed because they appear in a roadmap. Stop, diagnose, and revert serious regressions; do not silently alter production based on fluctuating rank or a score.

## Output

A concise auditable work record: confirmed observations vs hypotheses; why this matters to a real buyer; test baseline and result; remaining limitations; PR/CI and live status; measurement/next decision. Record actual evidence rather than declaring an improvement that has not been proved.
