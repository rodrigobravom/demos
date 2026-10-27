import type { Dictionary } from "../dictionary";

// The landing page in English: written for an English reader, with the same structure and examples as the
// Portuguese one (same artwork seeds, same numbers). Titles stay within two lines.
export const landing: Dictionary["landing"] = {
  hero: {
    title: ["Keep and send", "your demos"],
    sentence:
      "Upload the audio as it came out, sort it into albums, listen on your phone and send a link to whoever needs to hear it.",
    action: "Start free",
    login: "Sign in",
    screens: [
      { top: "First EP", title: "Scratch vocal", progress: 0.42, left: "1:21", right: "3:12" },
      { top: "First EP", title: "Beat 92 BPM", progress: 0.18, left: "0:30", right: "2:48" },
      { top: "Summer 2026", title: "Bridge v3", progress: 0.66, left: "0:43", right: "1:05" },
    ],
  },
  library: {
    title: ["All your demos", "in one place"],
    sentence: "The library keeps the original and a light version of every demo.",
  },
  steps: {
    title: "How it works",
    items: [
      {
        name: "Upload",
        clause: ["First, upload it", "as it came out"],
        detail:
          "WAV, MP3, M4A, FLAC, AIFF or a WhatsApp voice note, up to 200 MB. The original is kept just as it arrived.",
        screen: { top: "Uploading 64%", title: "New chorus.wav", progress: 0.64 },
        lit: "rec",
      },
      {
        name: "Group",
        clause: ["Then, group it", "into an album"],
        detail: "One project for each album or EP, with the tracks in the order you choose. Rename whenever you like.",
        screen: { top: "First EP", title: "3 tracks, 7:05", progress: 1 },
        lit: "stop",
      },
      {
        name: "Listen",
        clause: ["Next, listen", "anywhere"],
        detail: "Every track gets a light MP3 version that starts fast on your phone, one after another.",
        screen: { top: "First EP", title: "Scratch vocal", progress: 0.42, left: "1:21", right: "3:12" },
        lit: "play",
      },
      {
        name: "Send",
        clause: ["Finally, send", "the link"],
        detail: "One link for a single track or the whole album. Whoever gets it listens without an account.",
        screen: { top: "Link copied", title: "mydemos.app/s/Xk3p", progress: 1 },
        lit: "share",
      },
    ],
  },
  covers: {
    title: ["Every project", "gets a cover"],
    sentence: "The artwork comes from the project's name. Type yours and see. Don't like it? Ask for another.",
    initial: "First EP",
    initialSeed: 58903657,
    another: "New artwork",
    others: [
      { name: "Summer 2026", tracks: "4 tracks", seed: 27 },
      { name: "Open rehearsal", tracks: "2 tracks", seed: 142 },
      { name: "Bedroom tape", tracks: "7 tracks", seed: 44 },
    ],
  },
  link: {
    title: "The link is yours",
    beats: [
      ["Whoever gets it", "listens right away"],
      ["Downloads", "only if you allow them"],
      ["And the link is yours:", "switch it off anytime"],
    ],
    details: [
      "It opens on their phone, with no account and nothing to install.",
      "The download button only shows up when you turn the option on.",
      "Once it's off, the link stops working right away.",
    ],
    screen: { top: "Link copied", title: "mydemos.app/s/Xk3p" },
  },
  features: {
    title: ["What you", "get"],
    sentence: "The essentials to keep, play and show your demos, with nothing in the way.",
    items: [
      { id: "light", name: "Light version", fact: "A 128 kbps MP3 that starts fast." },
      { id: "original", name: "Original kept", fact: "The file as it arrived, up to 200 MB." },
      { id: "space", name: "2 GB free", fact: "The original and the light version both count." },
      { id: "phone", name: "On your phone like an app", fact: "Add it to your home screen." },
      { id: "whatsapp", name: "Straight from WhatsApp", fact: "On Android, share the audio with MyDemos." },
      { id: "formats", name: "Eight formats", fact: "mp3, wav, m4a, aac, flac, aiff, ogg and opus." },
    ],
    specimens: { file: "New chorus.wav", size: "48.2 MB", used: "412 MB used" },
  },
  closing: {
    title: ["Upload your", "first demo"],
    sentence: "Sign in with Google or your email. Free, with 2 GB for your demos.",
    action: "Start free",
    screen: { top: "First EP", title: "Scratch vocal" },
  },
  footer: {
    links: [
      { href: "#como-funciona", label: "How it works" },
      { href: "/privacidade", label: "Privacy" },
      { href: "/termos", label: "Terms" },
    ],
    line: "Made for anyone who records demos in a bedroom, a studio or on a phone.",
    legal: "© 2026 MyDemos",
  },
  fragments: {
    nav: ["Library", "Projects", "Account"],
    library: "Library",
    demos: "6 demos",
    upload: "+ Upload",
    search: "Search demos",
    storage: "412 MB of 2 GB",
    tracks: [
      { title: "Scratch vocal", project: "First EP", seed: 58903657, date: "Oct 25", time: "3:12" },
      { title: "Beat 92 BPM", project: "First EP", seed: 58903657, date: "Oct 24", time: "2:48" },
      { title: "Bridge v3", project: "First EP", seed: 58903657, date: "Oct 22", time: "1:05" },
      { title: "New chorus", project: "Summer 2026", seed: 1012963206, date: "Oct 19", time: "2:57" },
      { title: "Rehearsal audio", project: "Open rehearsal", seed: 629716487, date: "Oct 12", time: "0:48" },
      { title: "Guitar and vocal, take 2", date: "Oct 3", time: "4:31" },
    ],
    player: { project: "First EP", title: "Scratch vocal" },
    allowDownload: "Allow download",
    linkActive: "Link active",
    shared: {
      album: "First EP",
      seed: 58903657,
      summary: "3 tracks, 7:05 in total",
      playAll: "Play all",
      download: "Download",
      tracks: [
        { title: "Scratch vocal", time: "3:12" },
        { title: "Beat 92 BPM", time: "2:48" },
        { title: "Bridge v3", time: "1:05" },
      ],
      unavailable: "This link is no longer available",
    },
  },
  ui: {
    home: "MyDemos, home page",
    topNav: "Top",
    howItWorks: "How it works",
    footerNav: "Footer",
    stepsGroup: "Steps",
    stepRecorder: "Recorder at the {step} step",
    albumName: "Album name",
    otherProjects: "Other projects",
  },
  recorderLabel: "MyDemos recorder",
};
