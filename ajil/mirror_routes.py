#!/usr/bin/env python3
"""Fetch SSR HTML for linked routes and normalize asset paths."""
from __future__ import annotations

import re
import subprocess
from pathlib import Path
from urllib.parse import unquote

BASE = "https://nuts-legumes-ecommerce.netlify.app"
ROOT = Path(__file__).resolve().parent


def netlify_clean(html: str) -> str:
    while True:
        m = re.search(r"/\.netlify/images\?[^\"'<>\\s]+", html)
        if not m:
            break
        chunk = m.group(0)
        mm = re.search(r"url=(?:%2F|/)(img/[^&]+)", chunk)
        if not mm:
            break
        img = unquote(mm.group(1)).replace("%2F", "/")
        html = html[: m.start()] + img + html[m.end() :]
    return html


def normalize(html: str) -> str:
    html = netlify_clean(html)
    html = re.sub(
        r"<!-- This site is hosted on Netlify[^>]*-->",
        "",
        html,
    )
    html = re.sub(
        r'<script async src="/.netlify/scripts/hud[^<]*</script>',
        "",
        html,
    )
    html = html.replace(
        "https://nuts-legumes-ecommerce.netlify.app/img/og.jpg",
        "/img/og.jpg",
    )
    html = html.replace('href="/favicon', 'href="/favicon')
    return html


def fetch(path: str) -> str:
    url = BASE + path
    out = subprocess.check_output(["curl", "-sfL", url], text=True)
    return normalize(out)


def save(html: str, rel_path: str) -> None:
    dest = ROOT / rel_path.strip("/") / "index.html"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(html, encoding="utf-8")
    print("wrote", dest.relative_to(ROOT))


def collect_paths(html: str) -> set[str]:
    paths: set[str] = set()
    for m in re.finditer(r'href="(/[^"#]*)"', html):
        p = m.group(1).split("#")[0]
        if not p or p == "/":
            continue
        if p.startswith(("/assets/", "/img/", "/favicon")):
            continue
        if "." in Path(p).name and not p.startswith("/products/"):
            # Skip static files linked as paths (favicon, etc.)
            if p.rsplit("/", 1)[-1].count(".") == 1:
                continue
        if "?" in p:
            p = p.split("?")[0]
        paths.add(p)
    return paths


def main() -> None:
    home = fetch("/")
    save(home, "")
    pending = collect_paths(home)
    done = {""}

    while pending:
        path = pending.pop()
        if path in done:
            continue
        done.add(path)
        try:
            html = fetch(path)
        except subprocess.CalledProcessError:
            print("skip", path)
            continue
        save(html, path)
        pending |= collect_paths(html) - done

    print("routes", len(done))


if __name__ == "__main__":
    main()