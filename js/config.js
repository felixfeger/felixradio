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

  // Programming blocks, whole hours on a 24-hour clock in the timezone above (24 = midnight).
  // Provisional: edit freely. The schedule on every page is built from this list.
  dayparts: [
    { id: "morning-light", name: "Morning Light", start: 4, end: 11, summary: "Light instrumentals, soft piano and acoustic guitar, gentle jazz", feel: "Relaxing background music with an easy start to the day." },
    { id: "bossa-afternoon", name: "Bossa Nova Afternoon", start: 11, end: 16, summary: "Classic and contemporary bossa nova, Brazilian jazz, Latin-inspired instrumentals", feel: "The home of the station’s bossa nova, relaxed and sunny." },
    { id: "easy-evenings", name: "Easy Evenings", start: 16, end: 20, summary: "Easy pop, contemporary jazz, mellow vocals, soft instrumentals", feel: "A comfortable mix for the end of the working day." },
    { id: "after-hours", name: "After Hours", start: 20, end: 24, summary: "Smooth jazz, lounge, mellow vocals, soft bossa nova, contemporary instrumentals", feel: "Low lights and an unhurried lounge mood." },
    { id: "nightfall", name: "Nightfall", start: 0, end: 4, summary: "Quiet instrumental jazz, gentle piano, acoustic guitar, soft bossa nova", feel: "Calm, atmospheric music for the small hours." }
  ]
};
