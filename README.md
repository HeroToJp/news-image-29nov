# The World in One Day — Sunday 29 November 2026

A draw-by-code newspaper front page summing up the day's news in a single
1024×1024 image (`entry.png`).

## What the image sums up

- **Lead — Spain votes today:** a snap election called over housing and
  living costs. Polls open 9am to 8pm; the far right could enter government
  for the first time since 1975.
- **Israel:** Netanyahu offers Eisenkot the first turn as prime minister in
  a power-sharing deal; they meet today at 10am.
- **Myanmar (reported overnight):** at least 21 dead at a wedding, say
  rescuers; 20 died at a school on Thursday 26 November.
- **Falklands:** court rejects Argentina 18–3, so drilling at Sea Lion can
  go ahead.
- **Britain:** the DWP confirms a cyber attack; benefits systems are still
  offline, but payments go on as normal.
- **Sport:** Spain are into the Davis Cup final — Alcaraz seals a 2–0 win
  over Britain; the final against Italy is today.
- **Also this weekend:** Victoria — Conservatives end 12 years of Labor
  rule; Man Utd stay second bottom after the Brentford defeat; Macy's 100th
  parade marches after a storm delay.

Sources: Reuters, BBC, CNN, AP, ATP.

## How `main.ts` draws it

`main.ts` (Node 22, standard library only, no network) draws the whole
front page pixel by pixel on a 1024×1024 canvas: a paper-coloured page with
a masthead, a lead story on the Spain vote, five further story panels
(Israel, Myanmar, Falklands, Britain cyber, Davis Cup) and an
"Also this weekend" strip, each with its own small shape-only pictogram
(ballot box and Spanish flag, negotiation table, plane over a damaged
house, oil rig on waves, error screen with padlock, tennis ball, racket
and net). Text uses a built-in 5×7 bitmap font. The PNG is encoded by the
script itself (own encoder over `node:zlib`, deflate level 9), so the
output is deterministic — the same bytes on every run.

## How to run it

```sh
node main.ts
```

This writes `entry.png` to the directory in `MAKEFUN_OUTPUT_DIR`
(default `/output`):

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts
```

## License

MIT — see `LICENSE`.
