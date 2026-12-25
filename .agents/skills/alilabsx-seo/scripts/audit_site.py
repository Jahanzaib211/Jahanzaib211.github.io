#!/usr/bin/env python3
"""Audit a generated ALX site (checkout or dist) using Python standard library.
Read-only: no web requests, cookies, account access or file changes unless --out.
"""
import argparse
import collections
import json
import pathlib
import os
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.parse import unquote, urljoin, urlsplit

class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.lang = ''
        self.meta = collections.defaultdict(list)
        self.canon = []
        self.alt = collections.defaultdict(list)
        self.links = []
        self.h1 = []
        self.title = []
        self.schema = []
        self.capture = None
        self.feed(text)
        self.close()

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'html':
            self.lang = a.get('lang', '')
        elif tag == 'meta':
            key = a.get('name', a.get('property', '')).lower()
            self.meta[key].append(a.get('content', ''))
        elif tag == 'link':
            rel = a.get('rel', '').lower().split()
            if 'canonical' in rel:
                self.canon.append(a.get('href', ''))
            if 'alternate' in rel and a.get('hreflang'):
                self.alt[a['hreflang']].append(a.get('href', ''))
        elif tag == 'a' and a.get('href'):
            self.links.append(a['href'])
        elif tag in ('title', 'h1') or (tag == 'script' and a.get('type') == 'application/ld+json'):
            self.capture = (tag, [])

    def handle_data(self, data):
        if self.capture:
            self.capture[1].append(data)

    def handle_endtag(self, tag):
        if self.capture and tag == self.capture[0]:
            value = ''.join(self.capture[1]).strip()
            {'title': self.title, 'h1': self.h1, 'script': self.schema}[tag].append(value)
            self.capture = None

    @property
    def noindex(self):
        return any('noindex' in re.split(r'[\s,]+', v.lower()) for v in self.meta.get('robots', []))


def audit(root, origin):
    root = pathlib.Path(root).resolve()
    origin = origin.rstrip('/')
    target = urlsplit(origin)
    findings = set()
    def add(severity, code, url, detail):
        findings.add((severity, code, url, str(detail)))
    def issue(code, url, detail):
        add('error', code, url, detail)
    def warn(code, url, detail):
        add('warning', code, url, detail)

    excludes = {'.git', 'node_modules', 'content', 'public', 'dist', '.agents', 'tests', 'docs', 'scripts', 'src'}
    paths = []
    for directory, dirs, files in os.walk(root):
        dirs[:] = sorted(d for d in dirs if d not in excludes and not d.startswith('.'))
        paths.extend(pathlib.Path(directory) / f for f in files if f.endswith('.html'))
    pages = {}
    for path in sorted(paths):
        relative = path.relative_to(root)
        if set(relative.parts) & excludes:
            continue
        route = '/' + relative.as_posix()
        if route.endswith('/index.html'):
            route = route[:-len('index.html')]
        pages[origin + route] = Page(path.read_text(encoding='utf-8'))

    if not pages:
        raise ValueError(f'No generated HTML pages found within {root}')
    sitemap = root / 'sitemap.xml'
    if not sitemap.is_file():
        sitemap = root / 'public/sitemap.xml'
    doc = ET.parse(sitemap)
    entries = collections.defaultdict(list)
    for entry in doc.getroot().findall('{*}url'):
        loc = entry.findtext('{*}loc')
        if not loc:
            issue('missing-sitemap-loc', str(sitemap), 'URL entry has no loc')
            continue
        alts = collections.defaultdict(list)
        for link in entry.findall('{*}link'):
            if link.get('rel') == 'alternate' and link.get('hreflang'):
                alts[link.get('hreflang')].append(link.get('href', ''))
        entries[loc].append(dict(alts))

    robots = root / 'robots.txt'
    if not robots.is_file():
        robots = root / 'public/robots.txt'
    if not robots.is_file():
        issue('missing-robots', origin + '/robots.txt', 'robots.txt not present')
    elif origin + '/sitemap.xml' not in robots.read_text(encoding='utf-8'):
        warn('robots-sitemap-reference', origin + '/robots.txt', 'No reference to production sitemap')

    titles = collections.defaultdict(list)
    descriptions = collections.defaultdict(list)
    inbound = collections.Counter()
    for url, page in pages.items():
        if page.noindex:
            if url in entries:
                issue('noindex-in-sitemap', url, 'Noindex page is listed in sitemap')
            continue
        if url not in entries:
            issue('indexable-missing-sitemap', url, 'Indexable generated page not listed')
        if page.canon != [url]:
            issue('canonical-mismatch', url, page.canon)
        if not page.lang:
            issue('missing-language', url, 'html lang is empty')
        for name, values, index in [('title', page.title, titles), ('description', page.meta.get('description', []), descriptions)]:
            if len(values) != 1 or not values[0].strip():
                issue('invalid-' + name, url, values)
            else:
                index[(page.lang, values[0].strip())].append(url)
        if len(page.h1) != 1 or not page.h1[0]:
            warn('h1-review', url, f'{len(page.h1)} H1 elements')
        if page.meta.get('og:url') != [url]:
            warn('og-url-mismatch', url, page.meta.get('og:url'))
        if not page.schema:
            warn('missing-jsonld', url, 'No JSON-LD block found')
        for raw in page.schema:
            try:
                json.loads(raw)
            except json.JSONDecodeError as e:
                issue('invalid-jsonld', url, str(e))
        if page.alt:
            if page.alt.get(page.lang) != [url]:
                issue('hreflang-self-mismatch', url, page.alt.get(page.lang))
            for lang, dests in page.alt.items():
                if len(dests) != 1:
                    issue('hreflang-duplicate', url, lang)
                    continue
                dest = dests[0]
                other = pages.get(dest)
                if not other or other.noindex:
                    issue('hreflang-target-invalid', url, f'{lang}: {dest}')
                    continue
                if lang != 'x-default' and other.lang != lang:
                    issue('hreflang-language-mismatch', url, f'{lang}: {dest} has {other.lang}')
                if lang != 'x-default' and other.alt.get(page.lang) != [url]:
                    issue('hreflang-not-reciprocal', url, dest)
        for link in page.links:
            parsed = urlsplit(urljoin(url, link))
            if parsed.scheme != target.scheme or parsed.netloc != target.netloc:
                continue
            path = unquote(parsed.path)
            if path.endswith('/index.html'):
                path = path[:-len('index.html')]
            dest = origin + path
            if dest not in pages and dest + '/' in pages:
                dest += '/'
            if dest in pages:
                if dest != url:
                    inbound[dest] += 1
            elif path.endswith('/') or path.endswith('.html') or not pathlib.PurePosixPath(path).suffix:
                issue('broken-page-link', url, dest)

    for url, rows in entries.items():
        if len(rows) != 1:
            issue('duplicate-sitemap-url', url, len(rows))
        page = pages.get(url)
        if page is None:
            issue('sitemap-target-missing', url, 'No generated HTML matches sitemap URL')
            continue
        if rows[0] != dict(page.alt):
            issue('sitemap-hreflang-mismatch', url, 'Sitemap alternatives disagree with HTML')
        if not page.noindex and url != origin + '/' and not inbound[url]:
            warn('no-internal-inbound-link', url, 'No inbound HTML links from another indexable page')

    for code, index in [('duplicate-title', titles), ('duplicate-description', descriptions)]:
        for (lang, value), urls in index.items():
            if len(urls) > 1:
                warn(code, urls[0], f'{lang}: {len(urls)} pages: {", ".join(urls)}')

    for private in ('/client/', '/team/'):
        url = origin + private
        page = pages.get(url)
        if not page or not page.noindex or url in entries:
            issue('private-indexability-regression', url, 'Private client/team page must exist, be noindex and absent from sitemap')

    output = [{'severity': level, 'code': code, 'url': url, 'detail': detail}
              for level, code, url, detail in sorted(findings)]
    return {'origin': origin, 'generated_pages': len(pages),
            'indexable_generated_pages': sum(not p.noindex for p in pages.values()),
            'sitemap_urls': len(entries), 'errors': sum(x['severity']=='error' for x in output),
            'warnings': sum(x['severity']=='warning' for x in output),
            'findings': output,
            'limitations': 'Local HTML and sitemap only. Does not measure live HTTP status, actual search indexing, traffic, rankings, visual rendering, security or full schema eligibility.'}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', default='.', help='Generated site directory (checkout root or dist)')
    parser.add_argument('--origin', default='https://alilabsx.com')
    parser.add_argument('--out', type=pathlib.Path, help='Optional JSON output path')
    parser.add_argument('--report-only', action='store_true', help='Exit 0 despite findings; use for baseline collection, not release gating')
    args = parser.parse_args()
    try:
        report = audit(args.root, args.origin)
    except (OSError, ET.ParseError, ValueError) as e:
        print(f'Audit could not run: {e}', file=sys.stderr)
        return 2
    result = json.dumps(report, ensure_ascii=False, indent=2) + '\n'
    if args.out:
        args.out.write_text(result, encoding='utf-8')
        print(f"{report['indexable_generated_pages']} indexable pages, {report['sitemap_urls']} sitemap URLs; {report['errors']} errors, {report['warnings']} warnings")
    else:
        print(result, end='')
    return 0 if args.report_only or not report['errors'] else 1


if __name__ == '__main__':
    sys.exit(main())
