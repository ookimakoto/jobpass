// @ts-check
// 採点（目安の点）。公式は 1 問ごとの配点を出していない（分野ごとの問数と配点だけ）ので、
// 点 = Σ（分野の配点 × その分野の正解数 ÷ その分野の問数）。小数第 1 位まで。

export const PASS_LINE = 70;

/**
 * @param {import('./bank.js').Exam} exam
 * @param {Record<string, string|null|undefined>} answers  問題 id → 選んだ記号
 */
export function scoreExam(exam, answers) {
  /** @type {Record<string, { n: number, ok: number }>} */
  const byCat = {};
  let correct = 0;
  let total = 0;
  for (const g of exam.groups) {
    for (const q of g.questions) {
      total++;
      const ok = answers[q.id] === q.answer;
      if (ok) correct++;
      const c = (byCat[q.cat] ??= { n: 0, ok: 0 });
      c.n++;
      if (ok) c.ok++;
    }
  }
  const sc = exam.scoring ?? {};
  const cats = Object.keys(byCat);
  const pointsSum = cats.reduce((s, k) => s + (sc[k]?.points ?? 0), 0);
  const usePoints = cats.length > 0 && cats.every((k) => (sc[k]?.points ?? 0) > 0) && pointsSum > 0;
  let raw = 0;
  if (usePoints) {
    for (const k of cats) raw += (sc[k].points * byCat[k].ok) / byCat[k].n;
    raw = (raw / pointsSum) * 100;
  } else {
    raw = total ? (correct / total) * 100 : 0;
  }
  const score = Math.round(raw * 10) / 10;
  return { score, correct, total, pass: score >= PASS_LINE, byCat, usePoints };
}

/** 「72.5」のように @param {number} n */
export function fmtScore(n) {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}
