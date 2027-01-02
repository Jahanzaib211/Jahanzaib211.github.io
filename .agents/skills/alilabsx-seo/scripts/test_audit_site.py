"""Behaviour tests for the static audit, with isolated synthetic fixtures."""
import pathlib
import tempfile
import unittest
from audit_site import audit

ORIGIN = 'https://alilabsx.com'

def html(url, title='Site', links='', robots='', other='', lang='en'):
    return f'''<!doctype html><html lang="{lang}"><head><title>{title}</title>
    <meta name="description" content="{title} description">
    <meta property="og:url" content="{url}">
    <link rel="canonical" href="{url}">{robots}{other}
    <script type="application/ld+json">{{"@type":"WebPage"}}</script></head>
    <body><h1>{title}</h1>{links}</body></html>'''

class AuditTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.root = pathlib.Path(self.tmp.name)
        self.put('index.html', html(ORIGIN + '/', links='<a href="/contact/">Contact</a>'))
        self.put('contact/index.html', html(ORIGIN + '/contact/', title='Contact'))
        for route in ('client', 'team'):
            self.put(f'{route}/index.html', html(ORIGIN + f'/{route}/', robots='<meta name="robots" content="noindex, nofollow">'))
        self.put('robots.txt', f'User-agent: *\nAllow: /\nSitemap: {ORIGIN}/sitemap.xml\n')
        self.sitemap(['/', '/contact/'])

    def tearDown(self):
        self.tmp.cleanup()

    def put(self, relative, body):
        path = self.root / relative
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(body, encoding='utf-8')

    def sitemap(self, routes):
        self.put('sitemap.xml', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
                 ''.join(f'<url><loc>{ORIGIN}{r}</loc></url>' for r in routes) + '</urlset>')

    def codes(self):
        return {x['code'] for x in audit(self.root, ORIGIN)['findings']}

    def test_healthy_site(self):
        report = audit(self.root, ORIGIN)
        self.assertEqual(report['errors'], 0)
        self.assertEqual(report['warnings'], 0)
        self.assertEqual(report['indexable_generated_pages'], 2)

    def test_exact_google_verification_file_is_not_a_page(self):
        filename = 'google0123456789abcdef.html'
        self.put(filename, f'google-site-verification: {filename}\n')
        report = audit(self.root, ORIGIN)
        self.assertEqual(report['errors'], 0)
        self.assertEqual(report['warnings'], 0)
        self.assertEqual(report['indexable_generated_pages'], 2)
        self.sitemap(['/', '/contact/', '/' + filename])
        self.assertIn('sitemap-target-missing', self.codes())

    def test_google_like_files_are_still_audited(self):
        filename = 'google0123456789abcdef.html'
        for path, body in (
            (filename, html(ORIGIN + '/' + filename, title='Genuine page')),
            (filename, 'google-site-verification: googleffffffffffffffff.html'),
            (filename, f'google-site-verification: {filename}\n<article>Extra HTML</article>'),
            ('ar/' + filename, f'google-site-verification: {filename}'),
            ('google-not-a-token.html', 'google-site-verification: google-not-a-token.html'),
        ):
            with self.subTest(path=path, body=body):
                self.put(path, body)
                report = audit(self.root, ORIGIN)
                self.assertTrue(any(
                    x['code'] == 'indexable-missing-sitemap'
                    and x['url'] == ORIGIN + '/' + path
                    for x in report['findings']
                ))
                (self.root / path).unlink()

    def test_missing_sitemap_target_and_excluded_page(self):
        self.sitemap(['/', '/missing/', '/client/'])
        self.assertTrue({'sitemap-target-missing', 'indexable-missing-sitemap', 'noindex-in-sitemap', 'private-indexability-regression'} <= self.codes())

    def test_canonical_duplicate_and_broken_link(self):
        self.put('contact/index.html', html(ORIGIN + '/', title='Contact', links='<a href="/missing/">Missing</a>'))
        self.assertTrue({'canonical-mismatch', 'broken-page-link'} <= self.codes())

    def test_hreflang_mismatch(self):
        self.put('index.html', html(ORIGIN + '/', links='<a href="/contact/">Contact</a>',
                                     other=f'<link rel="alternate" hreflang="en" href="{ORIGIN}/"><link rel="alternate" hreflang="ar" href="{ORIGIN}/ar/">'))
        self.assertTrue({'hreflang-target-invalid', 'sitemap-hreflang-mismatch'} <= self.codes())

    def test_robots_and_missing_entire_locale_cluster(self):
        self.put('robots.txt', f'User-agent: *\nDisallow: /\nSitemap: {ORIGIN}/sitemap.xml')
        self.put('ar/index.html', html(ORIGIN + '/ar/', 'Arabic', lang='ar'))
        self.sitemap(['/', '/ar/', '/contact/'])
        self.assertTrue({'robots-blocks-public-page', 'locale-family-incomplete'} <= self.codes())

    def test_fragments(self):
        self.put('contact/index.html', html(ORIGIN + '/contact/', 'Contact', links='<a id="good" href="#missing">Broken</a><i id="good"></i>'))
        self.assertTrue({'broken-fragment', 'duplicate-html-id'} <= self.codes())

    def test_home_private_robots_regression(self):
        self.put('team/index.html', html(ORIGIN + '/team/', title='Team'))
        self.assertIn('private-indexability-regression', self.codes())

if __name__ == '__main__':
    unittest.main()
