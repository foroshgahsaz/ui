#!/usr/bin/env python3
"""Make ajil HTML openable via file:// (no HTTP server, no ES modules)."""
from __future__ import annotations

import re
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parent
CSS_PATH = ROOT / "assets" / "index-B2AlEcQC.css"

ROUTE_MAP = {
    "/": "index.html",
    "/shop": "shop.html",
    "/shop/index.html": "shop.html",
}


def netlify_clean(html: str) -> str:
    html = html.replace("&amp;", "&")
    for _ in range(1000):
        m = re.search(r"\.netlify/images\?[^\"'<>\\s,]+", html)
        if not m:
            break
        chunk = m.group(0)
        mm = re.search(r"url=(?:%2F|/)(img/[^&]+)", chunk)
        if not mm:
            html = html[: m.start()] + html[m.end() :]
            continue
        img = unquote(mm.group(1)).replace("%2F", "/")
        html = html[: m.start()] + img + html[m.end() :]
    # simplify broken srcSet leftovers like "img/hero.jpg 1200w, img/hero.jpg 1800w"
    return html


def strip_spa(html: str) -> str:
    html = re.sub(
        r"<!-- This site is hosted on Netlify[\s\S]*?-->",
        "",
        html,
    )
    html = re.sub(r"</html>[\s\S]*$", "</html>", html)
    html = re.sub(r"<link rel=\"modulepreload\"[^>]*/>", "", html)
    html = re.sub(r"<script[^>]*data-tsr-stream-part[^>]*>[\s\S]*?</script>", "", html)
    html = re.sub(r'<script type="module"[^>]*src="[^"]*"[^>]*></script>', "", html)
    html = re.sub(
        r"<script>\(function\(a,f\)[\s\S]*?document\.currentScript\.remove\(\)</script>",
        "",
        html,
    )
    html = re.sub(r"<script>document\.currentScript\.remove\(\);[^<]*</script>", "", html)
    return html


def to_relative_assets(html: str, depth: int) -> str:
    prefix = "../" * depth if depth else ""
    html = html.replace('href="/assets/', f'href="{prefix}assets/')
    html = html.replace('src="/assets/', f'src="{prefix}assets/')
    html = html.replace('content="/img/', f'content="{prefix}img/')
    html = html.replace(
        "https://nuts-legumes-ecommerce.netlify.app/img/og.jpg",
        f"{prefix}img/og.jpg",
    )
    html = html.replace('href="/favicon', f'href="{prefix}favicon')
    # img src="/img -> relative
    html = re.sub(
        r'(src|srcSet|href)="(/img/[^"]+)"',
        lambda m: f'{m.group(1)}="{prefix}{m.group(2).lstrip("/")}"',
        html,
    )
    # already-relative img/ after netlify_clean
    html = re.sub(
        r'(src|srcSet|href)="(img/[^"]+)"',
        lambda m: f'{m.group(1)}="{prefix}{m.group(2)}"'
        if not m.group(2).startswith(prefix)
        else m.group(0),
        html,
    )
    html = html.replace(f'url(&quot;{prefix}', 'url(&quot;')
    html = html.replace("url(&quot;img/", f"url(&quot;{prefix}img/")
    html = html.replace("url('img/", f"url('{prefix}img/")
    return html


def map_href(href: str, from_depth: int) -> str:
    if href.startswith("#") or href.startswith("mailto:") or href.startswith("http"):
        return href
    base = href.split("?")[0].split("#")[0]
    if base in ROUTE_MAP:
        target = ROUTE_MAP[base]
    elif base.startswith("/products/"):
        slug = base.rsplit("/", 1)[-1]
        target = f"product-{slug}.html"
    else:
        return href
    if from_depth:
        # from product pages at root, shop at root
        return target
    return target


def rewrite_links(html: str, depth: int) -> str:
    def repl(m: re.Match) -> str:
        href = m.group(1)
        if "#" in href and not href.startswith("/"):
            return m.group(0)
        path_part, frag = (href.split("#", 1) + [""])[:2]
        new = map_href(path_part, depth)
        if frag:
            new += "#" + frag
        return f'href="{new}"'

    html = re.sub(r'href="(/[^"]*)"', repl, html)
    # /#anchors on same site
    html = re.sub(r'href="/(#[^"]*)"', lambda m: f'href="{m.group(1)}"', html)
    return html


def inject_offline_script(html: str) -> str:
    if 'aria-label^="سبد خرید"' in html and "dialog.drawer" in html:
        html = re.sub(
            r"<script>\s*\(function \(\) \{\s*var cartBtn[\s\S]*?</script>\s*",
            "",
            html,
        )
    script = """
<script>
(function () {
  var cartBtn = document.querySelector('button[aria-label^="سبد خرید"]');
  var dlg = document.querySelector('dialog.drawer');
  if (cartBtn && dlg) {
    cartBtn.addEventListener('click', function () { try { dlg.showModal(); } catch (e) { dlg.setAttribute('open',''); } });
    var close = dlg.querySelector('[aria-label="بستن سبد خرید"]');
    if (close) close.addEventListener('click', function () { dlg.close(); dlg.removeAttribute('open'); });
  }
})();
</script>
"""
    return html.replace("</body>", script + "\n</body>")


def process_file(path: Path, depth: int) -> str:
    html = path.read_text(encoding="utf-8")
    html = netlify_clean(html)
    html = strip_spa(html)
    html = to_relative_assets(html, depth)
    html = rewrite_links(html, depth)
    html = inject_offline_script(html)
    return html


def fix_css() -> None:
    css = CSS_PATH.read_text(encoding="utf-8")
    css = css.replace("url(/assets/", "url(")
    CSS_PATH.write_text(css, encoding="utf-8")


def flatten_pages() -> None:
    shop_dir = ROOT / "shop" / "index.html"
    if shop_dir.is_file():
        out = process_file(shop_dir, 0)
        (ROOT / "shop.html").write_text(out, encoding="utf-8")

    products = ROOT / "products"
    if products.is_dir():
        for d in sorted(products.iterdir()):
            idx = d / "index.html"
            if idx.is_file():
                out = process_file(idx, 0)
                (ROOT / f"product-{d.name}.html").write_text(out, encoding="utf-8")

    home = ROOT / "index.html"
    if home.is_file():
        raw = home.read_text(encoding="utf-8")
        # If still has netlify, process from content
        if "netlify/images" in raw or 'type="module"' in raw:
            tmp = ROOT / "_index_raw.html"
            tmp.write_text(raw, encoding="utf-8")
            out = process_file(tmp, 0)
            tmp.unlink()
            home.write_text(out, encoding="utf-8")
        else:
            home.write_text(process_file(home, 0), encoding="utf-8")


def main() -> None:
    fix_css()
    flatten_pages()
    print("Offline HTML ready at", ROOT)


if __name__ == "__main__":
    main()