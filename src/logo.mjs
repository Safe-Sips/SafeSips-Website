// The SAFE SIPS lettering as centre lines, traced from the hand-drawn logo (1125 px artboard).
// The build turns these into SVG; the 3D scene turns the same points into glass tubes.
export const RADIUS = 23.5;
export const WORDS = [
  {
    box: [205, 196, 712, 366],
    strokes: [
      [[376, 251], [338, 245], [290, 262], [246, 305], [231, 352], [246, 392], [288, 420], [338, 441], [367, 474], [354, 506], [318, 515], [288, 509]],
      [[420, 509], [430, 440], [452, 350], [476, 280], [501, 253], [526, 282], [541, 350], [548, 430], [549, 511]],
      [[446, 458], [494, 455], [545, 454]],
      [[614, 238], [612, 330], [611, 430], [615, 534]],
      [[594, 239], [660, 231], [732, 224]],
      [[620, 381], [668, 376]],
      [[770, 250], [815, 243], [859, 238]],
      [[784, 256], [774, 330], [767, 400], [769, 466], [785, 504], [818, 508], [852, 487], [889, 454]],
      [[780, 392], [823, 380]],
    ],
  },
  {
    box: [257, 550, 610, 356],
    strokes: [
      [[427, 597], [390, 589], [342, 605], [298, 646], [283, 695], [298, 737], [340, 765], [390, 786], [419, 818], [406, 850], [370, 860], [340, 853]],
      [[487, 598], [484, 700], [482, 845]],
      [[545, 579], [549, 680], [553, 790], [556, 879]],
      [[545, 579], [592, 584], [630, 612], [642, 662], [628, 716], [598, 756], [566, 784]],
      [[842, 597], [805, 589], [757, 605], [713, 646], [698, 695], [713, 737], [755, 765], [805, 786], [834, 818], [821, 850], [785, 860], [755, 853]],
    ],
  },
];

// Centripetal Catmull-Rom through points (any dimension), returned as a dense polyline.
export function smooth(pts, step = 6) {
  const n = pts.length, dim = pts[0].length, out = [];
  const g = (i) => (i < 0 ? pts[0].map((v, k) => 2 * v - pts[1][k]) : i >= n ? pts[n - 1].map((v, k) => 2 * v - pts[n - 2][k]) : pts[i]);
  const d = (a, b) => Math.max(1e-4, Math.sqrt(Math.hypot(a[0] - b[0], a[1] - b[1], (a[2] || 0) - (b[2] || 0))));
  for (let i = 0; i < n - 1; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    const t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    const m = Math.max(2, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
    for (let j = 0; j < m; j++) {
      const t = t1 + ((t2 - t1) * j) / m, q = [];
      for (let k = 0; k < dim; k++) {
        const a1 = ((t1 - t) * p0[k] + t * p1[k]) / t1;
        const a2 = ((t2 - t) * p1[k] + (t - t1) * p2[k]) / (t2 - t1);
        const a3 = ((t3 - t) * p2[k] + (t - t2) * p3[k]) / (t3 - t2);
        const b1 = ((t2 - t) * a1 + t * a2) / t2;
        const b2 = ((t3 - t) * a2 + (t - t1) * a3) / (t3 - t1);
        q[k] = ((t2 - t) * b1 + (t - t1) * b2) / (t2 - t1);
      }
      out.push(q);
    }
  }
  out.push([...pts[n - 1]]);
  return out;
}

export const strokePath = (s) => 'M' + smooth(s, 14).map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L');
