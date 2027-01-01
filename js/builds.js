// The builds on the home page. To add a build, copy one block and change it.
// live: true shows the card. live: false keeps the card hidden until it is ready.
// wide: true makes a card two columns wide (use it for one card only).
// tone: the colour of the icon tile. White icons need a tone with 3:1 or more against white.
// icon: a name from ICONS in site.js.
// url: "builds/..." and "den/" are pages on this site. Full addresses open other sites.
window.BUILDS = [
  { id: "wolf-den", title: "Step Into The Wolf Den", line: "My 3D room. Look around and open the things inside.", tag: "3D room", url: "den/", tone: "#34185c", icon: "den", wide: true, live: true },

  { id: "apollo-xi", title: "Apollo XI", line: "Look inside the Columbia capsule and fly over the Moon.", tag: "3D", url: "https://wolfharrold.github.io/Apollo-XI/", tone: "#5f6670", icon: "capsule", live: true },
  { id: "tranquility", title: "Tranquility At Ant Scale", line: "Fly over the Moon next to the Lunar Module, as small as an ant.", tag: "3D", url: "builds/tranquility/", tone: "#3b4048", icon: "moon", live: true },
  { id: "harbourview-square", title: "Harbourview Square", line: "Walk or fly around a 3D seaside town: a town hall square, streets, yards, a beach and a pier.", tag: "3D", url: "builds/harbourview-square/", tone: "#1d5f8a", icon: "harbour", live: true },
  { id: "knight-time", title: "Knight Time Test Arena", line: "A 3D knight with 313 moves. Play a move or drive it around.", tag: "3D", url: "builds/knight-time/", tone: "#a8322b", icon: "sword", live: true },
  { id: "ai-world-sim", title: "Wanna Play God?", line: "Play God to two people on a small island. Talk to them, give them things and teach them skills.", tag: "Sim", url: "builds/ai-world-sim/", tone: "#0396a6", icon: "island", live: true },
  { id: "world3", title: "World3 Explorer", line: "A world model of growth, climate, AI power and water to 2100.", tag: "Model", url: "builds/world3/", tone: "#027884", icon: "globe", live: true },

  { id: "wolf-memes", title: "Wolf's Memes", line: "Memes I made. New ones go up as I make them.", tag: "Memes", url: "memes/", tone: "#c42a5c", icon: "laugh", live: true },
  { id: "glitter-files", title: "The Glitter Files", line: "A joke blog about the great glitter plot.", tag: "Satire", url: "https://wolfharrold.github.io/The-Glitter-Files/", tone: "#a80d5a", icon: "sparkle", live: true },
  { id: "gods-eye-view", title: "God's Eye View", line: "Live data on a 3D world map, in Phosphor style.", tag: "Map", url: "https://wolfharrold.github.io/Dod-s-Eye-View---Phosphor/", tone: "#1f6fc5", icon: "eye", live: true },
  { id: "loot-terminal", title: "Loot Terminal", line: "Fortnite chest odds and stats on a retro screen.", tag: "Games", url: "builds/loot-terminal/", tone: "#6c3fa3", icon: "chest", live: true },
  { id: "leonida-ledger", title: "Leonida Ledger", line: "A GTA VI fan map, tracker and mission list.", tag: "Games", url: "builds/leonida-ledger/", tone: "#c4262e", icon: "pin", live: true },

  { id: "phi-lens", title: "Phi Lens", line: "Check a picture's layout with the golden ratio and other art rules.", tag: "Art", url: "builds/phi-lens/", tone: "#b8580f", icon: "spiral", live: true },
  { id: "colour-toolkit", title: "Colour Toolkit", line: "Pick colours, check contrast and build a palette.", tag: "Design", url: "builds/colour-toolkit/", tone: "#c42a5c", icon: "palette", live: true },
  { id: "texture-library", title: "Texture Library", line: "Free textures to look at on a ball or flat. Large files.", tag: "Design", url: "builds/texture-library/", tone: "#5f6670", icon: "texture", live: true },
  { id: "dragonfruit-phone", title: "DragonFruit Phone Demo", line: "A working phone screen in my own design system.", tag: "Design", url: "builds/dragonfruit-phone/", tone: "#6c3fa3", icon: "phone", live: true },

  { id: "duinotech-bench", title: "Duinotech Project Bench", line: "Arduino projects with steps, wiring and code.", tag: "Electronics", url: "https://wolfharrold.github.io/Duinotech-Project-Bench/", tone: "#027884", icon: "board", live: true },
  { id: "island-atlas", title: "Island Atlas Parts", line: "The 3D-printed parts of a board game storage book, one by one.", tag: "3D print", url: "builds/island-atlas/", tone: "#457a28", icon: "book", live: true },
  { id: "wrist-computer", title: "Fold-Out Wrist Computer", line: "A 3D-printed arm cradle with a phone screen that folds open over a small keyboard.", tag: "3D print", url: "builds/wrist-computer/", tone: "#b0245f", icon: "wrist", live: true },
  { id: "blink-mounts", title: "Blink Corner Mounts", line: "Two 3D-printed mounts that hold a small home camera on an inside or outside wall corner.", tag: "3D print", url: "builds/blink-mounts/", tone: "#027884", icon: "camera", live: true },
  { id: "melway-map-wall", title: "Melway Map Wall", line: "How to find old Melway books and join the maps into one wall.", tag: "Maps", url: "builds/melway-map-wall/", tone: "#8a5a00", icon: "map", live: true },
  { id: "barcode-atlas", title: "Barcode Atlas", line: "Scan a product barcode and see what open data says about it.", tag: "Tool", url: "builds/barcode-atlas/", tone: "#2e2e2e", icon: "barcode", live: true },

  { id: "resumex", title: "ResumeX", line: "Build a resume step by step, with examples.", tag: "Tool", url: "https://wolfharrold.github.io/ResumeX/", tone: "#6c3fa3", icon: "page", live: true },
  { id: "foi-builder", title: "FOI Request Builder", line: "Write a federal Freedom Of Information request in plain words.", tag: "Tool", url: "builds/foi-builder/", tone: "#1f6fc5", icon: "stamp", live: true },
  { id: "finance-tools", title: "Finance And Tax Tools", line: "Tools that help you get ready for tax time in Victoria.", tag: "Money", url: "https://wolfharrold.github.io/Wolf-Harrold-s-GitHub-Tools-Finance-and-Taxation/", tone: "#457a28", icon: "receipt", live: true },
  { id: "basic-rate", title: "Basic Rate Calculator", line: "Work out the basic rate of pay from Centrelink income.", tag: "Money", url: "https://wolfharrold.github.io/Centrelink-Basic-Rate-Calculator/", tone: "#b8580f", icon: "calc", live: true },
  { id: "gold-usd", title: "Gold And The US Dollar", line: "Gold and the US dollar on one chart, 1800 to 2026. Zoom in on any year.", tag: "Money", url: "builds/gold-usd/", tone: "#7a4100", icon: "chart", live: true },

];

// Subjects: each card tag belongs to one subject. The chips and the terminal use these.
window.SUBJECTS = [
  { id: "3d", label: "3D", tags: ["3D room", "3D"] },
  { id: "games", label: "Games And Fun", tags: ["Games", "Satire", "Memes"] },
  { id: "science", label: "Science", tags: ["Sim", "Model"] },
  { id: "maps", label: "Maps", tags: ["Map", "Maps"] },
  { id: "design", label: "Design And Art", tags: ["Design", "Art"] },
  { id: "making", label: "Making", tags: ["Electronics", "3D print"] },
  { id: "tools", label: "Tools", tags: ["Tool"] },
  { id: "money", label: "Money", tags: ["Money"] }
];

// New on the site. Newest first. date is YYYY-MM-DD.
window.NEWS = [
  { date: "2027-01-01", title: "Gold And The US Dollar", text: "New chart: gold and the US dollar side by side, from 1800 to 2026.", url: "builds/gold-usd/" },
  { date: "2027-01-01", title: "Three New Builds", text: "Three new builds: Harbourview Square, a 3D seaside town, plus the Fold-Out Wrist Computer and the Blink Corner Mounts.", url: "builds/harbourview-square/" },
  { date: "2027-01-01", title: "Wanna Play God?", text: "Wanna Play God? is the new name of the island sim. Now you can talk to the people, give them things and teach them skills.", url: "builds/ai-world-sim/" },
  { date: "2027-01-01", title: "Wolf's Memes", text: "Wolf's Memes has its own page now.", url: "memes/" },
  { date: "2027-01-01", title: "Knight Time Test Arena", text: "Knight Time Test Arena is here. A 3D knight with 313 moves.", url: "builds/knight-time/" },
  { date: "2026-12-31", text: "The site goes live with 21 builds." }
];
