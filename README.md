# Cybersecurity

Study notes and exercises for the Cybersecurity course (MSc Computer Engineering, Roma Tre, prof. Maurizio Pizzonia, 2026/27).

Notes are in Italian. CTF solutions are kept private, as the training platforms ask.

## hexbench: security labs you run with your hands

**[Open the labs](https://dnlsdn.github.io/cybersecurity/labs/)** (English and Italian, no install).

Each lab is a small machine you step through: you predict what happens, you run the attack one step at a time, then you write down why it worked and compare with the key points. The graphics carry the explanation, and every color means the same thing in every lab: blue for data where it belongs, red for bytes out of place, yellow for the value the attack goes for, green for a protection doing its job.

| Lab | What you do |
|---|---|
| [Buffer overflow](https://dnlsdn.github.io/cybersecurity/labs/buffer-overflow/) | watch `scanf` overrun a 16 byte buffer, hijack the return pointer, use a NOP sled, then switch on NX, ASLR and canaries (8 levels) |

Attacks are faithful models that run in the browser: the attacker's blocks are named, not real machine code. Plain HTML, CSS and JavaScript, no build step. The simulation logic of each lab is a pure module with its own tests:

```bash
node --test tests/*.test.js
```

New labs are added as the course goes on, when a topic is worth simulating.

## Layout

| Folder | Content |
|---|---|
| [`notes/`](notes) | Theory notes, one per block of slides |
| [`labs/`](labs) | hexbench, the interactive labs (`core/` is the shared engine and theme) |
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
- [06 - Principi di progetto della sicurezza](notes/06%20-%20Principi%20di%20progetto%20della%20sicurezza.md)

### Hardening exercises

*Nothing yet.*
<!-- index:end -->

## How this repo is updated

The notes are written in an Obsidian vault, which stays the source of truth. `tools/sync.py` regenerates `notes/` and `hardening/` from it, converting Obsidian syntax (wikilinks, embeds, callouts) into GitHub markdown and extracting every code block that starts with a `file:` marker into a real file:

```bash
python3 tools/sync.py --commit
```

Do not edit the generated folders by hand: the next sync overwrites them.
