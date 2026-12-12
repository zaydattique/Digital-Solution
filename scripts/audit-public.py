#!/usr/bin/env python3
"""Read-only public release audit. Does not request indexing or submit forms."""
import collections
import html.parser
import re
import sys
import urllib.error
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

ORIGIN = "https://havocxagency.site"
ADMIN = "https://admin.havocxagency.site"
errors = []

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

opener = urllib.request.build_opener(NoRedirect())

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": "HavocX-release-audit/1.0"})
    try:
        with opener.open(req, timeout=25) as response:
            return response.status, response.headers, response.read(8_000_000).decode("utf-8", "replace")
    except urllib.error.HTTPError as response:
        return response.code, response.headers, ""
    except (OSError, ValueError) as error:
        errors.append(f"{url}: {error}")
        return 0, {}, ""

class Page(html.parser.HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.canonicals, self.links, self.robots = [], [], []
        self.title, self.description, self.h1 = "", "", 0
        self.in_title = False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "title":
            self.in_title = True
        if tag == "h1":
            self.h1 += 1
        if tag == "link" and "canonical" in a.get("rel", "").lower().split():
            self.canonicals.append(a.get("href", ""))
        if tag == "meta":
            name = a.get("name", "").lower()
            if name == "description":
                self.description = a.get("content", "")
            if name in ("robots", "googlebot", "bingbot"):
                self.robots.append(a.get("content", ""))
        if tag == "a" and a.get("href"):
            self.links.append(a["href"])

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data

def normalize(url):
    return url.rstrip("/") if url == ORIGIN + "/" else url

def check(condition, message):
    if not condition:
        errors.append(message)

status, headers, _ = get("https://www.havocxagency.site/guides")
check(status in (301, 308) and headers.get("Location") == ORIGIN + "/guides", "www must permanently redirect to the canonical apex and preserve paths")
status, headers, _ = get("http://havocxagency.site/")
check(status in (301, 308) and normalize(headers.get("Location", "")) == ORIGIN, "HTTP apex must permanently redirect to HTTPS")
status, _, robots = get(ORIGIN + "/robots.txt")
check(status == 200, "Public robots.txt must return 200")
check(not re.search(r"(?im)^\s*Disallow:\s*/\s*(?:#.*)?$", robots), "Public robots.txt blocks the entire site")
check("Sitemap: " + ORIGIN + "/sitemap.xml" in robots, "Missing canonical sitemap declaration")
status, _, xml = get(ORIGIN + "/sitemap.xml")
if status != 200:
    sys.exit(f"Sitemap unavailable: HTTP {status}")
try:
    urls = [normalize(node.text or "") for node in ET.fromstring(xml).iter() if node.tag.split("}")[-1] == "loc"]
except ET.ParseError as error:
    sys.exit(f"Invalid sitemap XML: {error}")
check(len(urls) == len(set(urls)), "Duplicate sitemap URLs")
check(all(url.startswith(ORIGIN + "/") or url == ORIGIN for url in urls), "Unexpected sitemap origin")
check(ORIGIN in urls, "Homepage absent from sitemap")
check(sum("/guides/" in url for url in urls) >= 24, "Expected at least 24 published guides")
pages = {}
titles = collections.defaultdict(list)
descriptions = collections.defaultdict(list)
for url in dict.fromkeys(urls):
    parsed = urllib.parse.urlsplit(url)
    if f"{parsed.scheme}://{parsed.netloc}" != ORIGIN or parsed.query or parsed.fragment or parsed.path.startswith(("/admin", "/api/", "/checkout", "/services/software-tools")):
        errors.append(f"Noncanonical or private sitemap URL: {url}")
        continue
    status, headers, body = get(url)
    print(f"{status} {url}", flush=True)
    if status != 200:
        errors.append(f"{url}: sitemap URL must return 200 without redirects")
        continue
    page = Page()
    page.feed(body)
    check(page.h1 == 1, f"{url}: expected one H1, found {page.h1}")
    check(len(page.canonicals) == 1 and normalize(page.canonicals[0]) == url, f"{url}: canonical mismatch {page.canonicals}")
    check("noindex" not in " ".join(page.robots + [headers.get("X-Robots-Tag", "")]).lower(), f"{url}: noindex")
    check(bool(page.title.strip()), f"{url}: missing title")
    check(bool(page.description.strip()), f"{url}: missing description")
    titles[page.title.strip()].append(url)
    descriptions[page.description.strip()].append(url)
    pages[url] = {normalize(urllib.parse.urlunsplit((*urllib.parse.urlsplit(urllib.parse.urljoin(url, link))[:3], "", ""))) for link in page.links}
for label, groups in (("title", titles), ("description", descriptions)):
    for value, matches in groups.items():
        if value and len(matches) > 1:
            errors.append(f"Duplicate {label}: {', '.join(matches)}")
reachable, queue = set(), collections.deque([ORIGIN])
while queue:
    url = queue.popleft()
    if url in reachable:
        continue
    reachable.add(url)
    queue.extend(link for link in pages.get(url, ()) if link in pages and link not in reachable)
for url in urls:
    check(url in reachable, f"Orphaned sitemap URL: {url}")
    if "/guides/" in url and url in pages:
        check(any(link.startswith(ORIGIN + "/services/") and url in pages.get(link, ()) for link in pages[url]), f"Guide lacks reciprocal service link: {url}")
status, headers, body = get(ADMIN + "/robots.txt")
check(status == 200 and bool(re.search(r"(?im)^\s*Disallow:\s*/\s*$", body)), "Admin robots exclusion missing")
status, headers, _ = get(ADMIN + "/admin/login")
check(status == 200 and "noindex" in headers.get("X-Robots-Tag", "").lower(), "Admin login must return 200 with noindex")
print(f"\nAudited {len(pages)} pages; {len(errors)} findings")
for error in errors:
    print("FAIL:", error)
sys.exit(1 if errors else 0)
