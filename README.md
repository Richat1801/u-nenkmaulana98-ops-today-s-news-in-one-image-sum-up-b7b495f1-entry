[![make.fun](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[![Rank](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/Richat1801/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1-entry/rank.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)
[![Reward](https://make.fun/badge/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1/Richat1801/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1-entry/reward.svg)](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1)

# Today's News in One Image — Sunday 6 December 2026

A program that renders a single newspaper-style front page summing up the
world news of Sunday 6 December 2026, as one PNG image.

**Competition:** [Today's News in One Image: sum up Sunday 6 December 2026 in one image](https://make.fun/bounty/u-nenkmaulana98-ops-today-s-news-in-one-image-sum-up-b7b495f1) on [make.fun](https://make.fun/r/dss38k9p)

## The page

*The Sunday Globe* — one lead story plus six smaller stories, every story
naming its source and the date 6 December 2026:

- **Lead — China:** a truck fire in an expressway tunnel in Fujian province
  killed 26 people (Reuters / Xinhua / BBC).
- **Middle East:** the Saudi-led coalition launched a decisive military
  response after Houthi threats against Riyadh (Reuters).
- **Pakistan:** gunmen stormed a gold mine in Balochistan; eight killed,
  hostages taken (BBC).
- **Ukraine war:** the UK's MI6 chief says over 600,000 Russian troops have
  been killed in Ukraine (BBC).
- **Israel:** Gadi Eisenkot faces a Sunday deadline to form a government
  (Reuters).
- **Sport:** Igor Thiago's 88th-minute strike earned Brentford a 1–1 draw at
  Manchester City (BBC Sport).
- **Weather:** a heatwave pushed eastern Australia past 40C (news.com.au).
- **Yesterday in brief:** Fort Hood shooter Nidal Hasan was executed by
  firing squad in Texas (USA Today, 5 December 2026).

## How it works

`main.ts` (Node 22, standard library only) draws the whole page
procedurally — no borrowed or composited images, no network at run time:

- an own PNG encoder (`node:zlib` + a CRC32 table),
- a hand-laid 5×7 bitmap font for all text,
- SDF/shape-drawn scenes for every story (tunnel fire, Riyadh skyline,
  Balochistan mountains, night city, parliament, football pitch, heatwave).

The output is deterministic: two runs produce byte-identical PNGs.

## Run it

```sh
node main.ts
# writes /output/entry.png (1024×1024, under 1 MiB)
# or: OUTPUT=/tmp/entry.png node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
