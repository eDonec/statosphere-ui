const widths: [RegExp, number][] = [
  [/[ijl.,:;'|! ]/, 0.45],
  [/[Ifrt()\-/]/, 0.6],
  [/[mwMW%@]/, 1.45],
  [/[A-Z]/, 1.1],
  [/[\u0590-\u06ff]/, 0.65],
  [/[\u0000-\u024f\u0370-\u052f]/, 0.95],
];

export const textWidth = (text: string): number => Math.round([...text].reduce((sum, letter) => sum + (/\d/.test(letter) ? 1 : (widths.find(([test]) => test.test(letter))?.[1] ?? 1.7)), 0) * 100) / 100;
