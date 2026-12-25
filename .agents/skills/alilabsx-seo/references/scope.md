# Scope and measurement

**Version 2.0 — 25 December 2026.** This is the initial reusable SEO delivery scope. Treat priority as a hypothesis until actual search and conversion data establish it. The strategy evolves with evidence; no search engine result or commercial outcome is guaranteed.

Apply the [proof-before-production protocol](operating-protocol.md) and [measurement specification](measurement.md) in every phase. The [initial validated backlog](initial-backlog.md) records specific verified work; the scope is not blanket authorization to publish.

## North star and positioning
ALI LABS X builds customer-owned software, private AI and infrastructure. The primary objective is qualified inbound projects and private-demo enquiries from organizations seeking control of technology and data. Secondary objectives are discoverable engineering work, trustworthy brand identity and useful research. Retain the broader business software offering; private AI is an important theme, not the whole business.

Initial audiences: owners, technology leads, procurement and compliance teams at organizations in Pakistan, Saudi Arabia, UAE and wider international markets. Match language and sector to the prospect. Do not imply a local overseas office, a certification, regulatory compliance, paid deployment or customer endorsement unless verified and approved. In particular, explain how local deployment can support specific data-control requirements rather than claiming blanket PDPL compliance or legal advice.

## Phase 0 — Measurement and technical inventory
**Deliverable:** reproducible baseline and prioritized SEO issue register, with evidence and severity.

- Reconcile the live site with source and publishing pipeline. Inventory all public URLs, canonical and alternate clusters, HTTP response status, redirects, sitemap/robots, internal links, titles, headings, meta descriptions, indexability, schema and social cards. Separate private pages.
- Establish Search Console, Bing Webmaster Tools, consent-respecting analytics and current enquiry-measurement availability. Read-only audit first; report inability to obtain data rather than creating fictional baselines.
- Identify branded and nonbranded search terms, impressions, clicks, CTR, indexed preferred pages, exclusions, link discovery and Core Web Vitals. Segment by country/language and device. Compare rolling 28 days to preceding 28 days and 90-day trend when available.
- Review site for buyer journey from discovery to enquiry, on desktop and mobile with and without optional browser capabilities. Audit page performance using field data where available and repeatable lab checks as diagnostics.

Observed initial source baseline (2026-12-25, subject to change): GitHub Pages behind Cloudflare; static generator and four locales; sitemap in repo contains 171 URLs; robots permits public crawling; canonical/hreflang and Organization/WebSite/WebPage/Breadcrumb structured data are built by the generator. Existing CI tests and publish workflow include browser testing and IndexNow. Public search sample found brand results but did not surface the firm in sampled generic buyer searches. These are observations, not complete indexing, ranking or traffic measurements.

## Phase 1 — Buyer intent and information architecture
**Deliverable:** query-to-page map plus evidence inventory and prioritized editorial briefs.

Validate themes through real search results, query reports, buyer language and demand. Example initial clusters (not confirmed keyword rankings, volumes or approved page titles):
| Theme | Candidate audience | Starting destination |
|---|---|---|
| Private AI and on-premises deployment | IT leaders evaluating local inference and assistants | Services, private AI assistant and infrastructure sourcing |
| AI infrastructure, hardware sizing, GPU cost and model fit | Engineers, buyers, operations leads | Infrastructure intelligence and sourcing, LOCO and measured evidence |
| Self-hosted agents, agent governance and workflow automation | Technical leads and operations | NOVA, NOVA BOTS, workflow automation and security guides |
| Customer-owned software, CRM and subscription replacement | Owners, operations and finance leads | Services, solutions, open numbers calculator and product stories |
| Data residency and sensitive documents in Gulf markets | Privacy, compliance, IT, legal and regulated-industry decision makers | Private AI and governance/service pages; distinct local-language guides only when substantiated |
| Custom software engineering and delivery | Buyers comparing implementation firms | Services, approach, company and relevant solutions |

Keep branded product names searchable but pair them with plain problem descriptions. A brief defines objective, user problem, preferred locale/URL, evidence, differentiation, useful decision criteria, related content and CTA. Review overlapping destinations before adding URLs. Programmatic pages require genuine differentiated value and QA, not keyword permutations.

## Phase 2 — Technical and on-page improvement
**Deliverable:** small, tested PRs with clear acceptance criteria and live verification.
1. Resolve verified crawl/index/metadata/link errors first. Preserve existing public URL structure; use an explicit migration and redirect plan if change is necessary.
2. Refine existing homepage/services/solutions, product and infrastructure landing page titles, snippets, headings and internal navigation for human-readable buyer language. Avoid broad redesign. Keep localized pages aligned and preserve existing design, lead forms and consent.
3. Build evidence into the buyer journey: real benchmark conditions, measurements and limitations; relevant product stories, architecture or implementation approach; responsible CTA to a private demo or discovery. Confirm any claims with the source before publishing.
4. Strengthen structured data and brand consistency with official legal and public identity information (verified social profile links, organization details, product naming), not artificial review stars or unsupported schema.
5. Add regression checks for generator outputs and SEO properties: unique/existing canonical, reciprocal localized links, indexability and sitemap exclusivity, valid JSON-LD, metadata completeness, internal links and private-page exclusions. Keep production release gated by full existing CI.

## Phase 3 — Original editorial assets and authority
**Deliverable:** evidence-led editorial pipeline. Prioritize quality over frequency.

- Publish useful buyer guides, decision tables, measured benchmarks, cost calculators, technical explanations, implementation checklists and product demos only when they answer a genuine prospect need.
- Research localized English and Arabic content for Gulf audiences where evidence supports it; maintain language architecture and review translations for native usage. Regional regulatory assertions require official sources and careful scope; do not confuse privacy architecture with compliance certification.
- Link to verifiable sources, show methodology and update date, identify actual authors/reviewers without inventing credentials. Differentiate benchmark, prototype and customer deployment; link to public licensed code where relevant. Do not expose client material.
- Pursue legitimate citations, verified company directories, appropriate industry memberships, relevant open-source communities and partner opportunities with permission. No paid link schemes, fabricated reviews, spam outreach or mass directory submission. Check public entity consistency without changing external accounts unless authorized.

## Phase 4 — Conversion and measurement
**Deliverable:** private reporting and action backlog, not visitor tracking expansion.

| Metric | Method | Review |
|---|---|---|
| Qualified organic enquiries/private demo requests | Consent-compliant existing first-party funnel, reviewed in aggregate | Monthly; primary outcome |
| Nonbrand search clicks/impressions | Search Console query and page segments; separate brand | Weekly checks; monthly trends |
| Qualified search visibility by market/language | Compare relevant page/query/country groups; note data limitations | Monthly |
| CTR and relevant landing-page engagement | Search data and existing consented analytics; compare like-for-like | Monthly |
| Indexability and index coverage | Preferred/public URLs vs inspection and indexing reports; investigate exclusions | Weekly after changes |
| Broken links, canonical/hreflang regressions, private exposures | Automated and live URL checks | Every release |
| Core Web Vitals | Field LCP, INP, CLS where sufficient samples; lab diagnostics separately | Monthly and after material changes |
| Earned relevant referring sources and brand consistency | Webmaster links and independently verified public sources | Quarterly |

Tracking should not expose identities, form data or customer conversations. Keep exact account exports and lead metrics in a permitted private workspace; never commit them to the public repo. Use existing consent rules. Establish baseline before numerical targets; make 30/60/90-day checkpoints after launch, noting holidays, market shifts, low-volume uncertainty and search reporting delays. If organic visibility grows but qualified enquiries do not, improve relevance and conversion rather than simply publishing more.

## Definition of done for a release
An approved, reviewed PR; source and generated outputs reviewed; required CI green; no privacy, accessibility or design regression; deployed revision confirmed on production; priority URL/indexability verification completed; baseline and review date recorded. Next iteration derives from measured results. Search ranking or indexing changes may take time.

## Out of scope without separate approval
Domain/hosting migrations, DNS alterations, paid campaigns, third-party tracker additions, profile verification or changes, paid directory listings, bulk website generation, public disclosure of private company data, external outreach and public claims of certifications. Never circumvent application gates or website security controls.

## Primary reference sources
Recheck current versions each quarter and before materially changing the workflow:
- [Google Search Essentials](https://developers.google.com/search/docs/essentials)
- [SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
- [Google spam policies](https://developers.google.com/search/docs/essentials/spam-policies)
- [Multilingual and international sites](https://developers.google.com/search/docs/specialty/international)
- [Localized page versions](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Search Console reports and tools](https://developers.google.com/search/docs/monitor-debug/search-console-start)
- [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
- [AI search optimization guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [IndexNow](https://www.indexnow.org/)
- [Schema.org](https://schema.org/)
