// Every playing surface on the site, drawn once and reused everywhere:
// the 3D hero floor, the Sports page stage and the page banners.
// Coordinates sit on a 300 x 200 board. `lines` are SVG path strings,
// `rally` is the route the ball takes when a surface is shown in 2D.

const net = "M150 20V180";

export const courts = {
  football: {
    label: "Football",
    floor: "#14713c",
    around: "#0c4a2c",
    lines: [
      "M15 15H285V185H15Z",
      "M150 15V185",
      "M150 72a28 28 0 1 0 .01 0Z",
      "M15 55H57V145H15M285 55H243V145H285",
      "M15 80H31V120H15M285 80H269V120H285",
      "M57 82a24 24 0 0 1 0 36M243 82a24 24 0 0 0 0 36",
      "M15 21a6 6 0 0 0 6-6M279 15a6 6 0 0 0 6 6M285 179a6 6 0 0 0-6 6M21 185a6 6 0 0 0-6-6",
    ],
    rally: "M70 150Q120 40 170 110T282 98Q200 180 70 150",
  },
  cricket: {
    label: "Cricket",
    floor: "#2c7a3f",
    around: "#154a2a",
    lines: [
      "M150 10C232 10 290 48 290 100S232 190 150 190 10 152 10 100 68 10 150 10Z",
      "M108 50H192A50 50 0 0 1 192 150H108A50 50 0 0 1 108 50Z",
      "M105 89H195V111H105Z",
      "M116 84V116M184 84V116",
      "M109 96V104M191 96V104",
    ],
    rally: "M110 100Q150 90 184 101Q230 20 282 84Q190 70 110 100",
  },
  basketball: {
    label: "Basketball",
    floor: "#b5651d",
    around: "#0f2f86",
    lines: [
      "M15 15H285V185H15Z",
      "M150 15V185",
      "M150 78a22 22 0 1 0 .01 0Z",
      "M15 72H72V128H15M285 72H228V128H285",
      "M72 78a22 22 0 0 1 0 44M228 78a22 22 0 0 0 0 44",
      "M15 28H40A78 78 0 0 1 40 172H15M285 28H260A78 78 0 0 0 260 172H285",
      "M26 92V108M274 92V108M30 96a4 4 0 1 0 .01 0ZM270 96a4 4 0 1 0 .01 0Z",
    ],
    rally: "M60 140Q100 70 140 130Q190 10 270 100Q180 190 60 140",
  },
  volleyball: {
    label: "Volleyball",
    floor: "#c9622b",
    around: "#14707a",
    lines: ["M30 30H270V170H30Z", net, "M110 30V170M190 30V170"],
    rally: "M55 140Q90 40 135 70Q190 50 245 130Q160 0 55 140",
  },
  throwball: {
    label: "Throwball",
    floor: "#7c4a8c",
    around: "#1d3a75",
    lines: ["M30 35H270V165H30Z", net, "M130 35V165M170 35V165", "M30 100H130M170 100H270"],
    rally: "M60 70Q150 10 240 120Q150 40 60 70",
  },
  badminton: {
    label: "Badminton",
    floor: "#157a5b",
    around: "#0d3f4f",
    lines: [
      "M20 40H280V160H20Z",
      "M150 32V168",
      "M20 50H280M20 150H280",
      "M36 40V160M264 40V160",
      "M112 40V160M188 40V160",
      "M20 100H112M188 100H280",
    ],
    rally: "M50 130Q150 -20 250 70Q160 40 50 130",
  },
  "table-tennis": {
    label: "Table tennis",
    floor: "#164fa3",
    around: "#0b2242",
    lines: ["M40 45H260V155H40Z", "M150 36V164", "M40 100H260"],
    rally: "M48 80Q90 50 120 120Q170 40 210 70Q240 40 256 120Q180 60 90 130Q60 90 48 80",
  },
  tennis: {
    label: "Tennis",
    floor: "#1c5fae",
    around: "#15713f",
    lines: [
      "M20 30H280V170H20Z",
      "M150 22V178",
      "M20 48H280M20 152H280",
      "M80 48V152M220 48V152",
      "M80 100H220",
      "M20 100H26M280 100H274",
    ],
    rally: "M30 140Q130 40 235 75Q262 70 278 130Q160 30 60 70Q40 80 30 140",
  },
  swimming: {
    label: "Swimming",
    floor: "#0f86b5",
    around: "#0b3a63",
    lines: [
      "M15 20H285V180H15Z",
      "M15 46.7H285M15 73.3H285M15 100H285M15 126.7H285M15 153.3H285",
      "M30 33.3H270M30 60H270M30 86.6H270M30 113.3H270M30 140H270M30 166.6H270",
      "M65 20V180M235 20V180",
    ],
    rally: "M22 86.6H278V90H22Z",
  },
  chess: {
    label: "Chess",
    floor: "#33405f",
    around: "#111a33",
    lines: [
      "M70 20H230V180H70Z",
      "M90 20V180M110 20V180M130 20V180M150 20V180M170 20V180M190 20V180M210 20V180",
      "M70 40H230M70 60H230M70 80H230M70 100H230M70 120H230M70 140H230M70 160H230",
    ],
    rally: "M100 170V130H120V90H160V110H200V70H180V30H140V70H100Z",
  },
  frisbee: {
    label: "Frisbee",
    floor: "#3b8a3a",
    around: "#1a5230",
    lines: ["M10 45H290V155H10Z", "M60 45V155M240 45V155", "M95 97l6 6m0-6l-6 6M199 97l6 6m0-6l-6 6"],
    rally: "M50 130Q120 20 200 80T275 70Q190 170 50 130",
  },
  snooker: {
    label: "Snooker",
    floor: "#0d6b3f",
    around: "#43210f",
    lines: [
      "M20 30H280V170H20Z",
      "M75 30V170",
      "M75 76a24 24 0 0 0 0 48",
      "M20 38a8 8 0 0 0 8-8M142 30a8 8 0 0 0 16 0M272 30a8 8 0 0 0 8 8M280 162a8 8 0 0 0-8 8M158 170a8 8 0 0 0-16 0M28 170a8 8 0 0 0-8-8",
      "M215 100l16-9v18ZM150 98.5v3M198 98.5v3M258 98.5v3",
    ],
    rally: "M60 110L215 100L277 60L200 167L60 110",
  },
};

export function courtFor(slug) {
  return courts[slug] || courts.football;
}
