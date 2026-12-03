# Cybersecurity

Study notes and exercises for the Cybersecurity course (MSc Computer Engineering, Roma Tre, prof. Maurizio Pizzonia, 2026/27).

Notes are in Italian. CTF solutions are kept private, as the training platforms ask.

## Layout

| Folder | Content |
|---|---|
| [`notes/`](notes) | Theory notes, one per block of slides |
| [`hardening/`](hardening) | Server hardening exercises: the task, a runnable solution and how to verify it |

Every exercise folder holds a `README.md` and the scripts it uses, so a solution can be run straight from a clone:

```bash
git clone https://github.com/dnlsdn/cybersecurity.git
cd "cybersecurity/hardening/<exercise>"
sudo ./solution.sh
```

## Index

<!-- index:start -->
### Theory notes

- [01 - Introduzione alla sicurezza e terminologia](notes/01%20-%20Introduzione%20alla%20sicurezza%20e%20terminologia.md)
- [02 - Vulnerabilità del software - introduzione](notes/02%20-%20Vulnerabilit%C3%A0%20del%20software%20-%20introduzione.md)
- [03 - Buffer overflow](notes/03%20-%20Buffer%20overflow.md)
- [04 - Vulnerabilità delle reti](notes/04%20-%20Vulnerabilit%C3%A0%20delle%20reti.md)
- [05 - Pianificazione della sicurezza e analisi dei rischi](notes/05%20-%20Pianificazione%20della%20sicurezza%20e%20analisi%20dei%20rischi.md)

### Hardening exercises

*Nothing yet.*
<!-- index:end -->

## How this repo is updated

The notes are written in an Obsidian vault, which stays the source of truth. `tools/sync.py` regenerates `notes/` and `hardening/` from it, converting Obsidian syntax (wikilinks, embeds, callouts) into GitHub markdown and extracting every code block that starts with a `file:` marker into a real file:

```bash
python3 tools/sync.py --commit
```

Do not edit the generated folders by hand: the next sync overwrites them.
