#!/usr/bin/env python3
"""
Builds public/downloads/military-financial-freedom-playbook.pdf from playbook.html.

Run from the repo root:  python3 scripts/playbook/build.py

Icons are written as {{icon:name:size}} in the HTML and filled in from the site's
own icon set (components/BrandIcon.tsx), so the PDF and the site stay matched.
Google Chrome prints the page to PDF.
"""
import os, re, subprocess, sys, tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'scripts', 'playbook', 'playbook.html')
OUT = os.path.join(ROOT, 'public', 'downloads', 'military-financial-freedom-playbook.pdf')
CHROME = os.environ.get('CHROME', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')


def load_icons():
    src = open(os.path.join(ROOT, 'components', 'BrandIcon.tsx')).read()
    icons = {}
    for m in re.finditer(r"^  (\w+): \{\n    base: \[(.*?)\],\n    accent: \[(.*?)\],\n  \},", src, re.M | re.S):
        icons[m.group(1)] = (re.findall(r"'([^']*)'", m.group(2)), re.findall(r"'([^']*)'", m.group(3)))
    return icons


def svg(icons, name, size):
    base, accent = icons[name]
    paths = ''.join(f'<path d="{d}"/>' for d in base) + ''.join(f'<path class="a" d="{d}"/>' for d in accent)
    return (f'<svg class="icon" width="{size}" height="{size}" viewBox="0 0 24 24" fill="none" '
            f'stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{paths}</svg>')


def main():
    icons = load_icons()
    html = open(SRC).read()
    html = re.sub(r"\{\{icon:(\w+):(\d+)\}\}", lambda m: svg(icons, m.group(1), m.group(2)), html)
    left = re.findall(r"\{\{[^}]*\}\}", html)
    if left:
        sys.exit(f'Unfilled placeholders: {left}')
    with tempfile.TemporaryDirectory() as tmp:
        page = os.path.join(tmp, 'playbook.html')
        open(page, 'w').write(html)
        subprocess.run([
            CHROME, '--headless=new', '--disable-gpu', f'--user-data-dir={tmp}/profile',
            '--no-pdf-header-footer', '--virtual-time-budget=8000',
            f'--print-to-pdf={OUT}', f'file://{page}',
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f'Saved {os.path.relpath(OUT, ROOT)} ({os.path.getsize(OUT) // 1024} KB)')


if __name__ == '__main__':
    main()
