#!/usr/bin/env python3
"""Publish the Cybersecurity study vault folder to this repository.

The Obsidian vault is the source of truth. This script regenerates notes/
and hardening/ from it (CTF solutions are never published), converting Obsidian-only syntax into markdown
that GitHub renders:

- [[Note]] and [[Note|alias]] become relative links (plain text if the target
  is not published, e.g. slide PDFs);
- ![[image.svg]] becomes a standard image link, and the image is copied;
- [[simulator.html]] links to an interactive page: the file is copied to
  interactive/ and linked (download it and open it in a browser);
- callouts become GitHub alerts, folded callouts ("> [!question]- ...")
  become <details> blocks;
- frontmatter is dropped, keeping only the slide reference;
- flags matching flag{...} are redacted;
- code blocks whose first line is a "file:" marker (e.g. "# file: solve.sh")
  are also written out as real files next to the exercise README, so they
  can be run directly from a clone.

Usage:
    python3 tools/sync.py            # regenerate the published folders
    python3 tools/sync.py --commit   # regenerate, commit and push
"""

from __future__ import annotations

import argparse
import os
import re
import shutil
import subprocess
import sys
import unicodedata
from dataclasses import dataclass, field
from pathlib import Path
from urllib.parse import quote

REPO = Path(__file__).resolve().parent.parent
VAULT = Path(os.environ.get("CYSEC_VAULT", Path.home() / "Documents/Headquarter/10 Studio/Cybersecurity"))

# vault subfolder -> (repo folder, one folder per note?)
SECTIONS = {
    "Studio": ("notes", False),
    "Esercizi/Hardening": ("hardening", True),
}
# CTF solutions stay private: the training platforms (OliCyber, CyberChallenge)
# ask not to publish them. Esercizi/CTF is never synced, and neither is any
# note whose frontmatter marks it as a CTF (tipo: ctf, sottotipo: pratica-ctf).


def is_ctf(meta: dict) -> bool:
    return meta.get("tipo") == "ctf" or "ctf" in meta.get("sottotipo", "")
INDEX_NOTE = "Cybersecurity - Indice"  # linked to the repo README
SKIP_DIRS = {"Slides", ".obsidian", ".trash"}

ALERTS = {
    "note": "NOTE", "info": "NOTE", "abstract": "NOTE", "summary": "NOTE",
    "example": "NOTE", "quote": "NOTE", "question": "NOTE", "todo": "NOTE",
    "tip": "TIP", "hint": "TIP", "success": "TIP", "check": "TIP",
    "important": "IMPORTANT",
    "warning": "WARNING", "attention": "WARNING",
    "caution": "CAUTION", "danger": "CAUTION", "error": "CAUTION",
    "bug": "CAUTION", "failure": "CAUTION",
}

FENCE = re.compile(r"^\s*(```|~~~)")
FILE_MARKER = re.compile(r"^\s*(?:#|//|--|;|%)\s*file:\s*(\S+)\s*$")
FLAG = re.compile(r"""\b(flag|ptm|CCIT|openECSC)\{[^}\s"'+]+\}""", re.IGNORECASE)
CALLOUT = re.compile(r"^>\s*\[!(\w+)\]([-+]?)\s*(.*)$")
WIKILINK = re.compile(r"(!?)\[\[([^\]|#]*)(#[^\]|]*)?(?:\|([^\]]*))?\]\]")
SVG_BG = "#1e1e1e"  # Obsidian dark background, so light text stays readable on GitHub


@dataclass
class Page:
    src: Path
    title: str
    out: Path  # markdown file written in the repo
    section: str
    meta: dict = field(default_factory=dict)


def parse_frontmatter(text: str) -> tuple[dict, str]:
    if not text.startswith("---\n"):
        return {}, text
    end = text.find("\n---", 4)
    if end == -1:
        return {}, text
    meta = {}
    for line in text[4:end].splitlines():
        if ":" in line and not line.startswith(" "):
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip().strip('"')
    return meta, text[end + 4:].lstrip("\n")


def collect_pages() -> list[Page]:
    pages = []
    for sub, (dest, per_folder) in SECTIONS.items():
        folder = VAULT / sub
        if not folder.is_dir():
            continue
        for md in sorted(folder.glob("*.md")):
            title = nfc(md.stem)
            out = REPO / dest / title / "README.md" if per_folder else REPO / dest / nfc(md.name)
            meta, _ = parse_frontmatter(md.read_text(encoding="utf-8"))
            if is_ctf(meta):
                continue
            pages.append(Page(md, title, out, dest, meta))
    return pages


def find_attachment(name: str) -> Path | None:
    for root, dirs, files in os.walk(VAULT):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        if name in files:
            return Path(root) / name
    return None


def nfc(s: str) -> str:
    return unicodedata.normalize("NFC", s)


def rel_url(target: Path, from_file: Path) -> str:
    return quote(nfc(os.path.relpath(target, from_file.parent)))


def slug(heading: str) -> str:
    s = heading.strip().lower()
    s = re.sub(r"[^\w\- ]", "", s)
    return s.replace(" ", "-")


def copy_image(src: Path, dst: Path) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    if src.suffix.lower() == ".svg":
        svg = src.read_text(encoding="utf-8")
        if "data-sync-bg" not in svg:
            svg = re.sub(
                r"(<svg\b[^>]*>)",
                rf'\1<rect data-sync-bg="" width="100%" height="100%" rx="8" fill="{SVG_BG}"/>',
                svg, count=1,
            )
        dst.write_text(svg, encoding="utf-8")
    else:
        shutil.copy2(src, dst)


def convert_links(line: str, page: Page, by_title: dict[str, Page]) -> str:
    def repl(m: re.Match) -> str:
        embed, target, heading, alias = m.group(1), nfc(m.group(2).strip()), m.group(3), m.group(4)
        if embed:
            src = find_attachment(target)
            if src is None:
                return f"*(missing image: {target})*"
            dst = page.out.parent / "img" / src.name
            copy_image(src, dst)
            alt = Path(target).stem
            return f"![{alt}]({rel_url(dst, page.out)})"
        label = alias or (target + (heading or "").replace("#", " > ") if target else (heading or "")[1:])
        if not target and heading:  # link inside the same note
            return f"[{label}](#{slug(heading[1:])})"
        if target.lower().endswith(".html"):  # interactive simulator next to the note
            src = find_attachment(target)
            if src is None:
                return f"*(missing file: {target})*"
            dst = page.out.parent / "interactive" / src.name
            dst.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst)
            return f"[{alias or Path(target).stem}]({rel_url(dst, page.out)})"
        if target in by_title:
            url = rel_url(by_title[target].out, page.out)
            if heading:
                url += "#" + slug(heading[1:])
            return f"[{label}]({url})"
        if target == INDEX_NOTE:
            return f"[{label}]({rel_url(REPO / 'README.md', page.out)})"
        return label  # slide PDFs and unpublished notes stay as plain text
    return WIKILINK.sub(repl, line)


def render(page: Page, by_title: dict[str, Page]) -> tuple[str, dict[str, str]]:
    meta, body = parse_frontmatter(page.src.read_text(encoding="utf-8"))
    body = re.sub(r"%%.*?%%", "", body, flags=re.DOTALL)
    lines = body.splitlines()
    out: list[str] = []
    files: dict[str, str] = {}

    if meta.get("slide"):
        slide = WIKILINK.sub(lambda m: m.group(4) or m.group(2), meta["slide"])
        out.append(f"> Slides: {slide}\n")

    i = 0
    in_fence = False
    while i < len(lines):
        line = lines[i]

        # code blocks, possibly carrying a "file:" marker
        if not in_fence and FENCE.match(line):
            j = i + 1
            while j < len(lines) and not FENCE.match(lines[j]):
                j += 1
            block = lines[i + 1:j]
            if block and (m := FILE_MARKER.match(block[0])):
                files[m.group(1)] = "\n".join(block[1:]) + "\n"
            out.extend(lines[i:j + 1])
            i = j + 1
            continue

        # callouts: a run of lines starting with ">"
        m = CALLOUT.match(line)
        if m:
            kind, fold, title = m.group(1).lower(), m.group(2), m.group(3).strip()
            j = i + 1
            inner = []
            while j < len(lines) and lines[j].startswith(">"):
                inner.append(re.sub(r"^> ?", "", lines[j]))
                j += 1
            inner = [convert_links(x, page, by_title) for x in inner]
            title = convert_links(title, page, by_title)
            if fold:
                out.append(f"<details><summary>{title or kind.capitalize()}</summary>")
                out.append("")
                out.extend(inner)
                out.append("")
                out.append("</details>")
            else:
                out.append(f"> [!{ALERTS.get(kind, 'NOTE')}]")
                if title:
                    out.append(f"> **{title}**")
                    if inner:
                        out.append(">")
                out.extend(f"> {x}" if x else ">" for x in inner)
            i = j
            continue

        line = convert_links(line, page, by_title)
        line = re.sub(r"==([^=\n]+)==", r"<mark>\1</mark>", line)
        out.append(line)
        i += 1

    text = FLAG.sub(lambda m: m.group(1) + "{REDACTED}", "\n".join(out).rstrip() + "\n")
    files = {k: FLAG.sub(lambda m: m.group(1) + "{REDACTED}", v) for k, v in files.items()}
    return text, files


def write_index(pages: list[Page]) -> None:
    readme = REPO / "README.md"
    text = readme.read_text(encoding="utf-8")
    start, end = "<!-- index:start -->", "<!-- index:end -->"
    parts = []
    headings = {"notes": "Theory notes", "hardening": "Hardening exercises"}
    for section, heading in headings.items():
        items = [p for p in pages if p.section == section]
        parts.append(f"### {heading}\n")
        if not items:
            parts.append("*Nothing yet.*\n")
            continue
        for p in items:
            target = p.out.parent if p.out.name == "README.md" else p.out
            parts.append(f"- [{p.title}]({rel_url(target, readme)})")
        parts.append("")
    block = f"{start}\n" + "\n".join(parts).rstrip() + f"\n{end}"
    text = re.sub(re.escape(start) + r".*?" + re.escape(end), block, text, flags=re.DOTALL)
    readme.write_text(text, encoding="utf-8")


def sync() -> list[Page]:
    if not VAULT.is_dir():
        sys.exit(f"Vault folder not found: {VAULT}")
    for dest, _ in SECTIONS.values():
        shutil.rmtree(REPO / dest, ignore_errors=True)
    pages = collect_pages()
    by_title = {p.title: p for p in pages}
    for page in pages:
        text, files = render(page, by_title)
        page.out.parent.mkdir(parents=True, exist_ok=True)
        page.out.write_text(text, encoding="utf-8")
        for name, content in files.items():
            path = page.out.parent / name
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(content, encoding="utf-8")
            if content.startswith("#!"):
                path.chmod(0o755)
    write_index(pages)
    return pages


def git(*args: str) -> str:
    return subprocess.run(["git", "-C", str(REPO), *args], check=True,
                          capture_output=True, text=True).stdout


def commit() -> None:
    git("add", "-A")
    changed = git("diff", "--cached", "--name-status").splitlines()
    if not changed:
        print("Nothing to commit.")
        return
    touched = sorted({Path(line.split("\t")[-1]).parts[1] for line in changed
                      if line.split("\t")[-1].split("/")[0] in {"notes", "ctf", "hardening"}
                      and len(Path(line.split("\t")[-1]).parts) > 1})
    touched = [Path(t).stem for t in touched if t not in {"img", "interactive"}]
    msg = "Sync from vault" + (": " + ", ".join(touched) if touched else "")
    git("commit", "-q", "-m", msg[:200])
    subprocess.run(["git", "-C", str(REPO), "push", "-q"], check=True)
    print(f"Committed and pushed: {msg}")


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--commit", action="store_true", help="commit and push after syncing")
    args = ap.parse_args()
    pages = sync()
    print(f"Synced {len(pages)} pages from {VAULT}")
    if args.commit:
        commit()


if __name__ == "__main__":
    main()
