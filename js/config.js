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

  // Programming blocks (provisional). Hours are 24-hour clock in the timezone above; end 24 = midnight.
  // Edit names, times, and descriptions here. Every page reads from this list.
  dayparts: [
    { id: "morning-light", name: "Morning Light", start: 4, end: 11,
      summary: "Light instrumentals, soft piano, and gentle jazz",
      description: "A calm, unhurried start to the day with light instrumental music.",
      sounds: ["Light instrumental music", "Soft piano and acoustic guitar", "Gentle instrumental jazz", "Relaxing background music"] },
    { id: "bossa-nova-afternoon", name: "Bossa Nova Afternoon", start: 11, end: 16,
      summary: "Classic and contemporary bossa nova, Brazilian jazz",
      description: "The heart of the station: bossa nova from the classics to today, with Brazilian jazz and Latin-inspired instrumentals.",
      sounds: ["Classic bossa nova", "Contemporary bossa nova", "Brazilian jazz", "Relaxed Latin-inspired instrumentals"] },
    { id: "easy-evenings", name: "Easy Evenings", start: 16, end: 20,
      summary: "Easy pop, contemporary jazz, and mellow vocals",
      description: "A warm, easygoing mix for the end of the day, with vocals joining the instrumentals.",
      sounds: ["Easy pop", "Contemporary jazz", "Mellow vocal music", "Soft instrumental selections"] },
    { id: "after-hours", name: "After Hours", start: 20, end: 24,
      summary: "Smooth jazz, lounge, and soft bossa nova",
      description: "Smooth and low-lit, for winding down the evening.",
      sounds: ["Smooth jazz", "Lounge music", "Mellow vocal selections", "Soft bossa nova", "Relaxed contemporary instrumentals"] },
    { id: "nightfall", name: "Nightfall", start: 0, end: 4,
      summary: "Quiet jazz, gentle piano, and atmospheric instrumentals",
      description: "Quiet and spacious music for the small hours.",
      sounds: ["Quiet instrumental jazz", "Gentle piano", "Acoustic guitar", "Soft bossa nova", "Calm, atmospheric instrumental music"] }
  ]
};
