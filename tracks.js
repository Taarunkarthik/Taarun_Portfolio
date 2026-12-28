export const tracks = [
  ["Morning commute", "summit"],
  ["Rain on the glass", "photo2"],
  ["Lakeside trio", "photo0"],
  ["Midnight drive", "moon"],
];
export const current = (audio) =>
  Number(audio.src.match(/track(\d+)\.mp3/)?.[1] || 0);
