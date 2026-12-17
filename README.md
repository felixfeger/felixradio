# Felix Radio — radio.felixfeger.com

A flat static site for Cloudflare Pages. No build step, no wrangler.toml, no Functions, and the audio never touches Cloudflare.

## Repo map

```
felix-radio/
├── index.html          Home: player, music identity, schedule preview, credits link
├── listen.html         Listen Live: large player
├── programming.html    Daypart schedule (Pacific Time, highlights what's on now)
├── about.html          About, influences, programming targets
├── credits.html        Music credits and licensing (reads data/credits.json)
├── 404.html            Not-found page
├── favicon.svg
├── _headers            Security headers + CSP (Cloudflare Pages reads this file)
├── css/
│   └── style.css       All styles (felixfeger.com tokens, dark mode, mobile menu)
├── js/
│   ├── config.js       STREAM URL, metadata endpoint, nav, dayparts, genre targets
│   └── app.js          Shell, single audio player, mini-player, page widgets
└── data/
    └── credits.json    Track credits (starts empty: no fake entries)
```

## Deploy (Cloudflare dashboard)

1. Push this folder to a GitHub repo.
2. Dashboard > Workers & Pages > Create > Pages > Connect to Git, pick the repo.
3. Framework preset: None. Build command: leave empty. Build output directory: `/` (or leave blank).
4. After the first deploy: project > Custom domains > Set up a domain > `radio.felixfeger.com`. Cloudflare adds the DNS record because felixfeger.com is on your account.

Local preview: `npx serve` in this folder (it supports the clean URLs like `/listen`).

## Common changes

- Stream URL: `streamUrl` in `js/config.js`. It is the only place it appears.
- Now-playing: `metadata` in `js/config.js`. Set `enabled: false` to turn it off. If it can't be read, the site shows "Now playing on Felix Radio".
- Schedule hours and descriptions: `dayparts` in `js/config.js`.

## Adding music credits

Add objects to `data/credits.json`:

```json
[
  {
    "title": "Track title",
    "artist": "Artist or creator",
    "source": "Jamendo",
    "sourceUrl": "https://...",
    "license": "CC BY-NC-SA",
    "licenseVersion": "3.0",
    "licenseUrl": "https://creativecommons.org/licenses/by-nc-sa/3.0/",
    "attribution": "Required attribution statement",
    "artworkCredit": "",
    "verified": false
  }
]
```

Set `"verified": true` only after you have checked the licence on the source page. Unverified tracks are labelled "Licence not yet verified" on the site.
