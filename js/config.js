// js/config.js — every setting you are likely to change lives here.
window.RADIO = {
  name: "Felix Radio",

  // The ONLY place the audio stream URL appears. Change it here and the whole site updates.
  streamUrl: "https://eu8.fastcast4u.com/proxy/felixfeger/stream",

  // Now-playing info. Polled only while someone is listening and the tab is visible.
  // Centova Cast's public JSON endpoint is tried first; if it is blocked or empty the
  // site quietly falls back to "Now playing on Felix Radio". Set enabled:false to turn off.
  metadata: {
    enabled: true,
    url: "https://eu8.fastcast4u.com/rpc/felixfeger/streaminfo.get",
    intervalSeconds: 30
  },

  timezone: "America/Los_Angeles",
  mainSite: "https://felixfeger.com",
  copyright: "© 2026 Felix Feger. Felix Radio is a noncommercial personal station.",

  pages: [
    { id: "home",        label: "Home",        href: "/" },
    { id: "programming", label: "Programming", href: "/programming" },
    { id: "about",       label: "About",       href: "/about" },
    { id: "credits",     label: "Music credits", href: "/credits" },
    { id: "listen",      label: "Listen live", href: "/listen", cta: true }
  ],

  // Planned dayparts, 24-hour clock in the timezone above. Edit freely.
  dayparts: [
    { id: "morning",   name: "Morning",   start: 6,  end: 11, summary: "Upbeat mellow pop, acoustic music, light jazz", feel: "Bright and gentle, for easing into the day." },
    { id: "midday",    name: "Midday",    start: 11, end: 15, summary: "Adult contemporary pop, soft rock, contemporary R&B", feel: "Familiar favorites that keep the day moving." },
    { id: "afternoon", name: "Afternoon", start: 15, end: 18, summary: "Relaxed pop and soulful jazz", feel: "A slower pace as the light turns golden." },
    { id: "evening",   name: "Evening",   start: 18, end: 23, summary: "Smooth jazz, mellow R&B, slower pop", feel: "Warm and unhurried, for winding down." },
    { id: "overnight", name: "Overnight", start: 23, end: 6,  summary: "Instrumental jazz, ambient music, soft acoustic selections", feel: "Quiet and spacious, for late nights and early starts." }
  ],

  // Programming TARGETS (not live statistics).
  genres: [
    { label: "Adult contemporary pop", pct: 30 },
    { label: "Smooth jazz", pct: 20 },
    { label: "Soft rock", pct: 15 },
    { label: "Acoustic pop", pct: 10 },
    { label: "Jazz instrumentals", pct: 10 },
    { label: "Bossa nova and easy listening", pct: 10 },
    { label: "Soul and mellow R&B", pct: 5 }
  ]
};
