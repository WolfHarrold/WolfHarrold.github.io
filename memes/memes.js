// Wolf's Memes. Newest first.
// To add a meme:
// 1. Put the picture in memes/img/ (JPG, PNG, WebP, GIF or SVG). Remove location and camera data first.
// 2. Copy one block below to the top of the list and change it.
//    id: short name with no spaces. It links the meme to its comments on GitHub, so do not change it later.
//    alt: what the picture shows, for people who cannot see it.
//    section: one of the sections in app.js (3D Printing, Coding, Dogs, Weather, Gaming, Home Lab, Wholesome, Random).
//    date: the day it goes up, as YYYY-MM-DD.
//    top: true puts it in the Top tab (your best picks). Leave it out for the rest.
window.MEMES = [
  { id: "layer-shift", file: "img/layer-shift.svg", title: "Nine Hours In And Then This", section: "3D Printing",
    tags: ["3d printing", "layer shift", "pain"], date: "2027-01-02", top: true,
    alt: "A 3D printer with a print that shifts half way up. Text: Nine Hours In. Layer Shift." },
  { id: "nobody-touch-it", file: "img/nobody-touch-it.svg", title: "Do Not Touch The Code", section: "Coding",
    tags: ["coding", "bugs", "friday"], date: "2027-01-02",
    alt: "A laptop screen that says 0 errors, 0 idea why. Text: It Works. Nobody Touch It." },
  { id: "walk-time", file: "img/walk-time.svg", title: "Every Single Time", section: "Dogs",
    tags: ["dogs", "walkies", "wholesome"], date: "2027-01-02", top: true,
    alt: "A dog stares with wide eyes at a set of keys. Text: I Pick Up The Keys. The Dog: Walk Time." },
  { id: "four-seasons", file: "img/four-seasons.svg", title: "Local Forecast: Yes", section: "Weather",
    tags: ["weather", "aussie life", "gippsland"], date: "2027-01-02",
    alt: "Four panels show sun, rain, wind and hail between 9 AM and 11:30. Text: Four Seasons Before Lunch." },
  { id: "one-more-match", file: "img/one-more-match.svg", title: "Just One More", section: "Gaming",
    tags: ["gaming", "sleep", "late night"], date: "2027-01-02",
    alt: "A clock at 3 AM above a game controller. Text: One More Match. The Clock: 3 AM." },
  { id: "cable-management", file: "img/cable-management.svg", title: "I Will Tidy It Later", section: "Home Lab",
    tags: ["home lab", "cables", "soon"], date: "2027-01-02",
    alt: "One long white cable in a huge tangle. Text: Cable Management. Day One." },
];
