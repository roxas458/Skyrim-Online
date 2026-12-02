const paths = {
  map: "M3 5l6-2 6 3 6-2v15l-6 2-6-3-6 2z M9 3v15m6-12v15",
  book: "M3 5q5-2 9 2 4-4 9-2v14q-5-2-9 2-4-4-9-2z M12 7v14",
  profile: "M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21q0-7 8-7t8 7",
  people:
    "M15 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z M4 20q0-6 7.5-6t7.5 6 M17 5q5 1 2 6m1 4q3 1 3 5",
  compass: "M12 2a10 10 0 1 0 .1 0 M16.5 7.5l-3 6-6 3 3-6z",
  chat: "M3 4h18v13H9l-5 4v-4H3z M7 9h10m-10 4h6",
  sun: "M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  moon: "M19 17A9 9 0 0 1 8 4 9.5 9.5 0 1 0 19 17z",
  layers: "M2 8l10-5 10 5-10 5z M3 12l9 5 9-5 M3 16l9 5 9-5",
  castle: "M3 21V7h3V4h3v3h6V4h3v3h3v14z M10 21v-6a2 2 0 0 1 4 0v6",
  tower: "M5 21h14M7 20l1-11-3-3V3h3v3h3V3h3v3h3V3h2v4l-3 2 1 11 M10 15h4",
  horse:
    "M5 21l3-6-3-1-2-3 4-4 4-2 2-4 1 5 4 1 3 5-3-1 2 4-3-1 1 5-3-2-1 4z M8 9h1",
  bear: "M4 11 2 8l2-3 4 1 4-2 4 2 4-1 2 3-2 3v5l-5 5H9l-5-5z M8 11l2 1m4 0 2-1m-6 5 2 2 2-2",
  hammer: "M4 19l10-11m-2-3 3-3 7 6-3 4-2-1-3-4z M3 18l3 3",
  snow: "M12 2v20M3 7l18 10M3 17 21 7 M9 4l3 3 3-3m-6 16 3-3 3 3M3 10l4-1-1-4m12 14-1-4 4-1",
  star: "m12 2 2.5 7 7.5 3-7.5 2.5-2.5 7.5-2.5-7.5L2 12l7.5-3z",
  tree: "M12 2 5 11h3l-5 7h7v4h4v-4h7l-5-7h3z",
  fish: "M3 12q6-10 15-2l4-3v10l-4-3q-9 8-15-2z M8 11h.5",
  boot: "M6 3h7v6l3 4 5 2v4H3v-6l3-3z M3 21h18",
  plus: "M12 4v16M4 12h16",
  minus: "M4 12h16",
  target: "M12 1v4m0 14v4M1 12h4m14 0h4 M19 12a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
  x: "M5 5l14 14m0-14L5 19",
  coin: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6l4 6-4 6-4-6z",
  bag: "M7 3h10l-2 5q7 6 6 11-2 4-9 3-7 1-9-3-1-5 6-11z M8 8h8",
  flag: "M5 22V3q4-3 7 0t8 0v10q-5 3-8 0t-7 0",
  gem: "M3 7l4-4h10l4 4-9 14z M3 7h18",
  flower: "M12 12q-10-1-7-7 3-3 7 4 3-9 7-5 4 4-4 8 9 1 5 6-4 3-7-3l-1 8",
  pin: "M19 9c0 5-7 13-7 13S5 14 5 9a7 7 0 0 1 14 0z M14.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z",
  feather: "M3 21 17 7 M7 17l-1-5 4-7q4-5 10-3 3 8-5 13l-6 2z M11 12h5",
  clock: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6v6l4 2",
  check: "M3 12l6 6L21 5",
  expand: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  door: "M3 21h12V3H3z M10 12h1m8-3 3 3-3 3m-3-3h6",
};
export const icon = (name, size = 20) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  (paths[name] || paths.star) +
  '"/></svg>';
export const emblem =
  '<svg viewBox="0 0 36 52" width="31" height="46" aria-hidden="true" fill="currentColor"><path d="M17 1 7 17l5 8-4 3-6-10 3 19 9 6 4 8 3-13-5-9 3-7-5-6 4-9 1 10 6 6-4 6 3 8 8-13-1-14-4 10-4-6 1-10-4 6z"/><path d="m3 8 5 5 4-8-4 3-4-5z"/></svg>';
