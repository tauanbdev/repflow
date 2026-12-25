import type { Exercise } from "./catalog.ts";
export type V = [number, number, number];
export type Bone = { a: V; b: V; r: number; hot: boolean; metal: boolean };
const { sin, cos, PI, sqrt } = Math;
const add = (v: V, x: number, y: number, z = 0): V => [
  v[0] + x,
  v[1] + y,
  v[2] + z,
];
const mid = (a: V, b: V, t = 0.5): V => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
// Solve a two-link chain in the plane defined by the desired bend direction.
function joint(a: V, b: V, pole: V, length: number): V {
  const unit = (v: number[]) => v.map((k) => k / (Math.hypot(...v) || 1));
  const d = b.map((k, i) => k - a[i]),
    u = unit(d),
    q = pole.reduce((n, k, i) => n + k * u[i], 0);
  const h = unit(pole.map((k, i) => k - q * u[i])),
    l = sqrt(Math.max(0, length ** 2 - Math.hypot(...d) ** 2 / 4));
  return mid(a, b).map((k, i) => k + h[i] * l) as V;
}
export function pose(x: Exercise, n: number) {
  const g = x.g,
    i = Number(x.id.split("-")[2]),
    at = (...ids: number[]) => ids.includes(i);
  // Controlled return while preserving continuous cycles for alternating movements.
  const cycle = (n * PI) / 19;
  const phase = cycle + 0.12 * (1 - cos(cycle)),
    t = (1 - cos(phase)) / 2,
    wave = sin(phase),
    breath = sin(phase) * 0.8;
  const bones: Bone[] = [];
  const part = (a: V, b: V, r: number, hot = false, metal = false) =>
    bones.push({ a, b, r, hot, metal });
  const rod = (a: V, b: V, r = 1.6) => part(a, b, r, false, true);
  const seat = (x: number, y: number, width = 42) => {
    rod([x - width / 2, y, 0], [x + width / 2, y, 0], 3);
    rod([x, y, 0], [x, 0, 0], 2);
  };
  const bench =
    (g === 0 && at(1, 2, 3, 4, 5, 16, 17, 19)) ||
    (g === 4 && at(1, 7, 13)) ||
    (g === 1 && i === 15);
  const push =
    (g === 0 && at(10, 11, 12, 13)) ||
    (g === 4 && i === 8) ||
    (g === 2 && i === 14) ||
    (g === 1 && i === 24);
  const dip = (g === 0 && i === 14) || (g === 4 && at(9, 10, 11));
  const hanging =
    (g === 1 && at(11, 12, 14, 21)) ||
    (g === 5 && i === 10) ||
    (g === 10 && i === 5) ||
    (g === 11 && i === 4);
  const sit =
    (g === 0 && at(6, 7)) ||
    (g === 1 && at(6, 8, 9, 17, 18, 19, 22, 23)) ||
    (g === 2 && at(5, 8, 9, 18)) ||
    (g === 3 && at(3, 4, 5, 10)) ||
    (g === 4 && i === 2) ||
    (g === 5 && i === 18) ||
    (g === 6 && at(2, 13)) ||
    (g === 7 && at(2, 13)) ||
    (g === 9 && at(1, 7)) ||
    (g === 10 && at(1, 2, 3, 4)) ||
    (g === 12 && at(0, 1)) ||
    (g === 13 && i === 5);
  const squat = (g === 6 && at(3, 4, 5, 6, 7, 11)) || (g === 8 && at(7, 10));
  const lunge = (g === 6 && at(8, 9, 10)) || (g === 8 && i === 9);
  const hinge =
    (g === 7 && at(3, 4, 5, 14)) ||
    (g === 8 && at(6, 8)) ||
    (g === 13 && at(3, 4));
  const bridge =
    (g === 8 && at(0, 1, 3, 4, 11, 13, 14)) || (g === 7 && at(7, 11, 12));
  const floor = g === 5 && at(0, 1, 5, 6, 7, 9, 14, 15, 17, 19);
  const prone = (g === 13 && at(1, 6, 7)) || (g === 7 && i === 0);
  const crawl =
    (g === 5 && at(3, 8, 11)) || (g === 8 && i === 5) || (g === 13 && i === 2);
  const lateral = (g === 12 && at(6, 7)) || (g === 5 && i === 4);
  const row = g === 1 && at(2, 3, 4, 5, 6, 7, 16, 17, 18, 20, 24);
  let hip: V = [0, sit ? 52 : 91, 0],
    lean = 0,
    twist = 0,
    tilt = 0;
  if (sit) seat(5, 42);
  if (bench) {
    lean =
      at(1, 5, 16) && g === 0 ? -1.03 : g === 0 && i === 4 ? -1.78 : -PI / 2;
    hip = [0, g === 0 && i === 17 ? 12 : 53, 0];
    if (hip[1] > 15) {
      seat(6, 42, 28);
      rod([-74 * -sin(lean), 42 + 74 * cos(lean), 0], [0, 42, 0], 4);
    }
  }
  if (push) {
    const a =
      g === 0 && i === 11
        ? 0.63 - 0.22 * t
        : g === 0 && i === 12
          ? 0.04 - 0.21 * t
          : g === 1
            ? 0.42
            : 0.39 - 0.21 * t;
    hip = [
      0,
      (g === 0 && i === 12 ? 55 : 10) + 80 * sin(a),
      g === 0 && i === 13 ? 15 * t : 0,
    ];
    lean = PI / 2 - a;
    if (g === 2) {
      hip = [0, 81, 0];
      lean = 2.03 + 0.34 * t;
    }
  }
  if (g === 1 && i === 13) {
    lean = -1.18 + 0.31 * t;
    hip = [0, 38 + 22 * t, 0];
    rod([-48, 109, -55], [-48, 109, 55], 2);
  }
  if (dip) {
    hip = [0, 94 - 27 * t, 0];
    lean = g === 0 ? 0.4 : 0.07;
    for (const s of [-1, 1]) rod([-30, 85, s * 26], [28, 85, s * 26], 2);
  }
  if (hanging) {
    hip = [0, 92 + (g === 1 ? 47 * t : g === 11 ? 8 * t : breath), 0];
    rod([0, 208, -65], [0, 208, 65], 2);
  }
  if (row && !sit && !push) {
    lean = i === 4 ? 1.47 : at(7, 16) ? 0.83 : 1.12;
    hip = [-13, 81, 0];
    if (at(7, 16)) rod([5, 83, 0], [56, 126, 0], 4);
  }
  if ((g === 2 && at(2, 17)) || (g === 4 && at(3, 14)) || (g === 11 && i === 5))
    lean = 1.12;
  if (g === 3 && i === 3) lean = 0.52;
  if (g === 3 && i === 5) lean = -0.36;
  if (g === 3 && i === 6) {
    lean = 0.82;
    rod([0, 79, 0], [47, 126, 0], 4);
  }
  if (squat) {
    const depth = g === 6 && i === 11 ? 1 : t;
    hip = [-32 * depth, 90 - 39 * depth, 0];
    lean = depth * (g === 6 && at(4, 5, 11) ? 0.14 : 0.48);
    if (i === 11) rod([-45, 0, 0], [-45, 170, 0], 2);
  }
  if (lunge) hip = [g === 6 && i === 10 ? 12 * wave : 0, 80 - 29 * t, 0];
  if (g === 6 && i === 14) hip = [13 * t, 86 + 39 * t, 0];
  if (hinge) {
    hip = [-21 * t, 90 - (g === 13 && i === 4 ? 30 : 11) * t, 0];
    lean = 1.19 * t;
  }
  if (g === 7 && i === 6) {
    lean = 0.87 * t;
    hip = [41 * sin(lean), 8 + 41 * cos(lean), 0];
  }
  if (bridge) {
    const high = g === 8 && at(0, 4, 13);
    lean = -PI / 2 + (high ? 0.58 : 0) - 0.58 * t;
    hip = [0, (high ? 47 : 12) - 55 * cos(lean), 0];
    if (high) seat(-56, 36);
  }
  if (floor) {
    lean =
      -PI / 2 +
      (i === 7
        ? 1.12 * t
        : at(0, 14)
          ? 0.54 * t
          : at(5, 15, 17)
            ? 0.32
            : i === 19
              ? 0.95
              : 0);
    hip = [0, (i === 14 ? 51 : 13) + (i === 6 ? 12 * t : 0), 0];
    if (i === 14) part([-27, 24, 0], [-27, 25, 0], 23, false, true);
    if (at(5, 19)) twist = 0.78 * wave;
    if (i === 17) hip[2] = 6 * wave;
  }
  if (prone) {
    hip = [0, i === 0 ? 56 : i === 6 ? 94 : 13, 0];
    lean = PI / 2 - (g === 13 && i !== 6 ? 0.35 * t : 0);
    if (at(0, 6)) seat(23, hip[1] - 12, 90);
  }
  if (crawl) {
    lean = PI / 2;
    hip = [0, g === 5 ? (i === 3 ? 36 : i === 11 ? 49 - 24 * t : 63) : 55, 0];
    if (i === 11 && g === 5) lean = 1.52 + 0.22 * t;
  }
  if (lateral) {
    lean = PI / 2;
    hip = [0, g === 5 ? 54 : 21, 0];
  }
  if (g === 5) {
    if (i === 2) {
      hip = [0, 48, 0];
      lean = 0.45 + 0.95 * t;
    }
    if (i === 18) lean = 0.72 * t;
    if (i === 16) tilt = 0.44 * t;
    if (at(12, 13)) twist = i === 12 ? wave : 0;
  }
  if (g === 9) {
    hip[1] += 9 * t;
    if (i === 2) {
      hip = [0, 46, 0];
      lean = -0.7;
      seat(0, 35);
    }
  }
  if (g === 12 && at(4, 5)) {
    hip = [0, at(4) ? 78 : 90 - 27 * t, 23 * t];
    lean = 0.28;
  }
  if (g === 13) {
    if (i === 0) {
      hip = [0, 88, 0];
      lean = 1.86 - 1.07 * t;
      rod([0, 77, 0], [0, 0, 0], 4);
    }
    if (i === 5) lean = 0.64 - 0.82 * t;
  }
  if (g === 2 && i === 19) hip[1] -= 12 * (1 - t);
  const torso = (l: number, z = 0): V =>
    lateral
      ? add(hip, l, z, 0)
      : add(
          hip,
          l * sin(lean) - z * sin(twist),
          l * cos(lean) * cos(tilt) - z * sin(tilt),
          l * sin(tilt) + z * cos(twist),
        );
  const chest = torso(54),
    head = torso(75);
  part(hip, torso(15), 14, g === 8);
  part(torso(9), torso(34), 12, g === 5 || g === 13);
  part(torso(29), chest, 14, g === 0 || g === 1);
  const forward = (l: number, z: number, offset: number) =>
    add(torso(l, z), offset * cos(lean), -offset * sin(lean));
  for (const side of [-1, 1]) {
    part(forward(32, side * 6, -5), forward(50, side * 11, -6), 8, g === 1);
    part(forward(43, side * 7, 7), forward(51, side * 9, 7), 8, g === 0);
    part(torso(12, side * 7), torso(5, side * 9), 7, g === 8);
  }
  part(chest, head, 6, g === 11);
  part(torso(71), torso(81), 9);
  part(
    add(head, 7 * cos(lean), -7 * sin(lean)),
    add(head, 10 * cos(lean), -10 * sin(lean)),
    2,
  );
  for (const s of [-1, 1]) {
    const side = s === 1,
      alt = side ? t : 1 - t,
      leg = torso(0, 9 * s);
    let foot: V = [0, 8, 14 * s],
      knee: V | undefined;
    if (sit) foot = [43, 8, 15 * s];
    if (bench) foot = hip[1] < 15 ? [64, 8, 17 * s] : [52, 8, 20 * s];
    if (push || crawl) {
      foot = [-79, g === 0 && i === 12 ? 52 : 8, s * 13];
      if (g === 2) foot = [-34, 8, 14 * s];
      if (g === 0 && i === 12) seat(-79, 44);
    }
    if (g === 1 && i === 13) foot = [65, 8, 12 * s];
    if (dip)
      foot = g === 4 && i === 9 ? [32, 8, s * 11] : [-30, hip[1] - 70, 10 * s];
    if (hanging) {
      foot = [0, hip[1] - 83, s * 11];
      if (g === 5) {
        knee = add(leg, 42 * sin(1.74 * t), -42 * cos(1.74 * t));
        foot = add(knee, 0, -42);
      }
      if (g === 1 && i === 14) rod(add(foot, -12, -6), add(foot, 15, -6), 3);
    }
    if (squat) foot = [0, 8, (g === 8 ? 32 : 18) * s];
    if (lunge)
      foot = [side ? 32 : -39, !side && g === 6 && i === 8 ? 40 : 8, 13 * s];
    if (g === 6 && i === 14) {
      foot = side ? [32, 48, 13] : [0, 8 + 40 * t, -12];
      if (side) seat(34, 39);
    }
    if ((g === 6 && at(2, 13)) || (g === 7 && at(2, 13))) {
      const a = (i === 13 && !side ? 0 : g === 6 ? t : 1 - t) * 1.49;
      knee = add(leg, 42, 0);
      foot = add(knee, 42 * sin(a), -42 * cos(a));
      rod(add(foot, 2, 6, -9), add(foot, 2, 6, 9), 5);
    }
    if ((g === 6 && i === 12) || (g === 9 && i === 2)) {
      const d = g === 6 ? (side ? 52 + 29 * t : 26) : 79 + 4 * t;
      foot = add(leg, d * 0.78, d * 0.62);
      rod(add(foot, -6, 19), add(foot, 19, -11), 2);
      if (g === 6 && !side) foot = [43, 8, -13];
    }
    if (g === 7 && i === 5 && !side)
      foot = add(leg, -82 * sin(lean), -82 * cos(lean));
    if (g === 7 && i === 6) {
      knee = [0, 8, s * 10];
      foot = add(knee, -41, 0);
    }
    if (bridge) {
      foot = [
        i === 12 || i === 7 ? 78 - 36 * t : i === 11 ? 51 + 20 * alt : 44,
        i === 7 ? 42 : 8,
        14 * s,
      ];
      if (g === 8 && at(3, 13) && !side) foot = add(leg, 62, 52);
      if (i === 7) part(add(foot, 0, -21), add(foot, 1, -21), 19, false, true);
    }
    if (floor) {
      foot = [64, 8, s * 12];
      if (at(1, 7, 15))
        foot = add(
          leg,
          82 * cos(i === 15 ? 0.27 : 0.1 + 1.31 * t),
          82 * sin(i === 15 ? 0.27 : 0.1 + 1.31 * t),
        );
      if (at(5, 6, 9)) {
        const f = i === 6 ? t : alt;
        knee = add(leg, 41 * cos(0.25 + 1.49 * f), 41 * sin(0.25 + 1.49 * f));
        foot = add(knee, 41 * cos(0.18 + 0.86 * f), 41 * sin(0.18 + 0.86 * f));
      }
    }
    if (prone) {
      foot = add(leg, -82, 0);
      if (i === 0) {
        knee = add(leg, -42, 0);
        foot = add(knee, -42 * cos(1.85 * t), 42 * sin(1.85 * t));
      } else
        foot = add(
          leg,
          -82 * cos(i === 6 ? 0.85 * (1 - t) : 0.31 * (i === 7 ? alt : t)),
          i === 6 ? -82 * sin(0.85 * (1 - t)) : 26 * (i === 7 ? alt : t),
        );
    }
    if (g === 7 && at(8, 9, 10) && side) {
      knee = add(leg, 0, -42);
      foot = add(knee, -42 * sin(1.65 * t), -42 * cos(1.65 * t));
      if (i !== 8) rod(foot, [i === 9 ? 32 : 60, 7, 10], i === 9 ? 1.8 : 0.9);
    }
    if (crawl && g === 5 && i === 8)
      foot = [-76 + 77 * alt, 8 + 20 * alt, s * 12];
    if (crawl && (g !== 5 || i === 11)) {
      knee = [0, 9, s * 10];
      foot = [-42, 8, s * 10];
      if (side && g !== 5) {
        knee = add(leg, -42 * sin(t * 1.53), -42 * cos(t * 1.53));
        foot =
          g === 8
            ? add(knee, -42 * cos(t * 1.53), 42 * sin(t * 1.53))
            : add(knee, -42, 0);
      }
    }
    if (lateral) {
      foot = [g === 5 ? -66 : -78, 10 + (side ? 10 : 0), 0];
      if (g === 12 && i === 7 && side)
        foot = add(leg, -80 * cos(0.65 * t), 80 * sin(0.65 * t));
      if (g === 12 && i === 6) {
        knee = [-30, 12 + (side ? 25 * t : 0), 25];
        foot = [-56, 7, 0];
      }
    }
    if (g === 9 && i !== 2) {
      foot = [sit ? 43 : 0, 8 + 9 * t, s * 12];
      if (i === 4 && !side) foot = [-28, 26, -10];
      if (i === 3) rod([4, 1, 12 * s], [34, 1, 12 * s], 2);
    }
    if (g === 10 && i === 6)
      foot = [24 * s * wave, 10 + 6 * Math.max(0, s * cos(phase)), s * 12];
    if (g === 12) {
      if (at(0, 1)) {
        const a = 0.15 + 0.87 * (i === 0 ? 1 - t : t);
        knee = add(leg, 42 * cos(a), 0, 42 * s * sin(a));
        foot = add(knee, 0, -42);
      }
      if (at(2, 3) && side) {
        const a = i === 2 ? 0.47 - 0.74 * t : 0.56 * t;
        foot = add(leg, 3, -82 * cos(a), 82 * sin(a));
        rod(foot, [0, 7, i === 2 ? 76 : -50], 1);
      }
      if (at(4, 5)) foot = [0, 8, side ? 22 + 43 * t : -21];
    }
    if (g === 5 && i === 2) {
      knee = [0, 7, 10 * s];
      foot = [-42, 7, 10 * s];
    }
    if (g === 13 && i === 0) foot = [-56, 25, s * 12];
    if (g === 8 && at(2, 12) && side) {
      knee = add(leg, -42 * sin(0.61 * t), -42 * cos(0.61 * t));
      foot = add(knee, -42 * sin(0.79 * t), -42 * cos(0.79 * t));
      rod(foot, [72, 3, 12], i === 12 ? 3 : 1);
    }
    knee ??= joint(
      leg,
      foot,
      [cos(lean), -sin(lean), g === 8 && i === 14 ? s : 0],
      42,
    );
    if (
      bridge ||
      (floor && !at(5, 6, 9)) ||
      bench ||
      sit ||
      (g === 1 && i === 13)
    )
      knee = joint(leg, foot, [0.4, 1, i === 14 && bridge ? s : 0], 42);
    if (
      (push && g !== 2) ||
      (crawl && g === 5 && i === 3) ||
      (prone && g === 13) ||
      (lateral && i !== 6)
    )
      knee = mid(leg, foot);
    if (sit && (g === 12 || g === 6 || g === 7 || g === 9))
      knee =
        g === 12
          ? add(leg, foot[0], 0, foot[2] - leg[2])
          : g === 6 && i === 12
            ? joint(leg, foot, [-1, 1, 0], 42)
            : add(leg, 42, 0);
    part(leg, knee, 9, g === 6 || g === 7 || g === 12);
    part(mid(leg, knee, 0.94), mid(knee, foot, 0.04), 6.3);
    part(knee, foot, 5, g === 9);
    part(mid(knee, foot, 0.14), mid(knee, foot, 0.53), 6.6, g === 9);
    part(
      foot,
      add(
        foot,
        bench || floor || bridge ? 12 : 14 * cos(lean),
        bench || floor || bridge ? -4 : -14 * sin(lean) - (g === 9 ? 8 * t : 0),
      ),
      4.5,
    );
    const S = add(
      torso(54, s * 19),
      0,
      g === 11 && i !== 4 ? (i === 7 && !side ? 0 : 8 * t) : 0,
    );
    let P = add(S, 5, -61, 5 * s),
      E: V | undefined,
      pole: V = [-1, -1, s * 0.16],
      load = x.e;
    if ((g === 0 && !push && !dip) || (bench && g === 4 && i === 7)) {
      const fly = g === 0 && at(2, 7, 8, 9, 16, 18),
        a = fly ? 1.41 * (1 - t) : 0;
      const reach = fly ? 58 * cos(a) : 18 + 41 * t;
      P = add(
        S,
        bench ? (fly ? reach * cos(lean) : 4) : reach,
        bench
          ? fly
            ? -reach * sin(lean)
            : reach
          : g === 0 && i === 8
            ? 30 - 59 * t
            : g === 0 && i === 9
              ? -39 + 53 * t
              : 0,
        s * (fly ? 53 * sin(a) - 14 * t : g === 4 ? -4 : 15 - 6 * t),
      );
      pole = [bench ? 1 : -1, -0.7, s * 1.5];
      if (i === 18 && !side) P = add(S, 0, -61);
      if (!bench && at(8, 9, 15, 18))
        rod(P, [-33, i === 9 ? 2 : i === 8 ? 200 : 140, 77 * s], 0.8);
      if (g === 0 && at(6, 7)) rod(P, add(P, 0, 38), 2);
    }
    if (push) {
      P = [
        54,
        g === 0 && i === 11 ? 43 : 6,
        g === 4 ? s * 5 : g === 0 && i === 13 ? s * 53 : s * 29,
      ];
      pole = [-1, 0, s * 0.8];
      if (i === 11) seat(54, 38);
      if (g === 1 && side) P = add(P, -15 * t, 45 * t);
    }
    if (g === 1 && i === 13) {
      P = [-48, 109, 26 * s];
      pole = [1, -1, s];
    }
    if (dip) {
      P = [-7, 85, 26 * s];
      if (g === 4 && i === 11) rod([22, 0, s * 33], [22, 115, s * 33], 3);
      if (g === 4 && i === 9 && side) seat(-22, 81);
      pole = [-1, 0, 0];
    }
    if (hanging) {
      P = [0, 208, (g === 1 && at(11, 14) ? 44 : i === 21 ? 16 : 21) * s];
      pole = [0.2, -1, s];
      load = 0;
    }
    if (row && !push) {
      const f = at(2, 16, 20) && !side ? 0 : t;
      P = add(
        S,
        (sit ? 60 : 15) - (sit ? 43 : 32) * f,
        (sit ? -4 : -58) + (sit ? -14 : 41) * f,
        s * (i === 5 ? -15 : 4),
      );
      pole = [-1, i === 18 ? 0 : 1, i === 18 ? s : 0];
      if (sit) rod(P, add(S, 92, i === 17 ? -26 : 0, 0), i === 17 ? 1.8 : 1);
      if (i === 5) rod(P, [-100, 4, 0], 2);
      if (!side && at(2, 16)) {
        P = add(S, 15, -59);
        seat(P[0], P[1] - 4);
      }
    }
    if (g === 1 && at(8, 9, 19, 22)) {
      const f = i === 19 && !side ? 0 : t;
      P = add(S, 13, 57 - 55 * f, (i === 8 ? -9 : i === 9 ? 0 : 14) * s);
      pole = [0, -1, s];
      rod(P, [8, 191, 13 * s], 1);
    }
    if (g === 1 && at(10, 15, 23)) {
      const a = i === 10 ? 0.22 + 2.22 * (1 - t) : 1.54 + 1.32 * (1 - t);
      P = add(S, 60 * sin(a + lean), -60 * cos(a + lean), -10 * s);
      if (i !== 15) rod(P, [62, 213, 0], 1);
    }
    if (g === 2 && !push) {
      if (at(2, 9, 17)) {
        const a = 1.39 * t;
        P = add(
          S,
          58 * cos(lean) * cos(a),
          -58 * sin(lean) * cos(a),
          s * 57 * sin(a),
        );
        pole = [0, -1, s];
      }
      if (i === 17) rod(P, [94, 36, -s * 32], 0.9);
      if (at(3, 6, 11, 12, 13, 18)) {
        const a = 0.1 + (i === 13 ? 2.22 : 1.43) * t,
          front = at(3, 12);
        P = add(
          S,
          front ? 61 * sin(a) : 6,
          -61 * cos(a),
          front ? 0 : s * 60 * sin(a),
        );
        if (i === 6 && !side) P = add(S, 0, -60);
      }
      if (at(4, 5, 8, 15, 16, 19)) {
        P = add(
          S,
          i === 15 ? 46 - 18 * t : i === 5 ? 20 * (1 - t) : 4,
          5 + 55 * t,
          s * (i === 5 ? -7 + 14 * sin(PI * t) : 13 - 7 * t),
        );
        pole = [0, -1, s];
        if (at(15, 16) && !side) P = add(S, 0, -60);
        if (i === 15 && side) rod(P, [154, 0, s * 21], 2);
      }
      if (i === 7) {
        P = add(S, 60 - 46 * t, 5 * t, 13 * t * s);
        pole = [-0.5, 0, s];
        rod(P, [110, 153, 0], 1);
      }
      if (i === 10) {
        P = add(S, 14, -59 + 56 * t, 0);
        pole = [0, 1, s];
      }
      if (at(6, 11, 12) && (side || i !== 6)) rod(P, [6, 3, s * 8], 1);
    }
    if (g === 3 || (g === 10 && i === 0)) {
      const f =
        g === 3 && i === 1 ? alt : g === 3 && at(3, 14) && !side ? 0 : t;
      const a =
        (g === 3 && at(3, 4, 10) ? 0.65 : 0.08) +
        (g === 3 && at(3, 4, 10) ? 1.97 : 2.45) * f;
      E = add(
        S,
        g === 3 && at(4, 10) ? 20 : 3,
        g === 3 && at(4, 10) ? -24 : -31,
        g === 3 && i === 3 ? -10 * s : 3 * s,
      );
      P = add(
        E,
        (g === 3 && i === 14 ? 23 : 30) * sin(a),
        -30 * cos(a),
        g === 3 && i === 14 ? -s * 18 * sin(a) : 0,
      );
      if (g === 3 && i === 13) {
        E = add(S, 0, 0, 31 * s);
        P = add(E, 0, 30 * sin(2.48 * t), s * 30 * cos(2.48 * t));
        rod(P, [0, 165, s * 110], 1);
      }
      if (g === 3 && at(7, 8, 12))
        rod(
          P,
          [i === 12 ? 0 : 42, 0, i === 8 ? 0 : s * 11],
          i === 12 ? 1.6 : 1,
        );
      if (g === 3 && at(4, 10)) rod(add(E, -3, -6), add(E, -22, 14), 5);
    }
    if (g === 4 && at(1, 2, 3, 4, 5, 6, 12, 13, 14)) {
      const f = at(3, 5, 14) && !side ? 0 : t;
      if (at(1, 2, 6, 13)) {
        E = add(S, -5, 31);
        P = add(E, -30 * sin(2.17 * (1 - f)), -30 * cos(0.97 + 2.17 * f));
        if (i === 6) rod(P, [-65, 70, 0], 1);
      } else if (at(3, 14)) {
        E = add(S, -30, -6);
        P = add(E, -30 * sin(f * 1.4), -30 * cos(f * 1.4));
        if (i === 14) rod(P, [90, 12, 0], 1);
      } else {
        E = add(S, 0, -31);
        P = add(E, 30 * cos(1.47 * f), -30 * sin(1.47 * f));
        if (side || i !== 5)
          rod(P, [48, 202, i === 12 ? s * 16 : 0], i === 12 ? 1.6 : 1);
      }
    }
    if (g === 5) {
      if (floor) {
        P = add(S, 45, 36, -s * 9);
        if (at(0, 5, 14)) P = add(head, 0, 0, s * 12);
        if (at(1, 6, 17)) P = add(S, 59, 0, 0);
        if (i === 7) P = add(S, -49 + 91 * t, 25 + 13 * sin(PI * t));

        if (i === 15) P = add(S, -55, 22);
        if (i === 19) P = add(S, 42, -20, -s * 13 + 34 * wave);
      }
      if (at(2, 18)) {
        P = add(head, 5, 0, s * 12);
        if (i === 2) rod(P, [21, 166, 0], 1);
      }
      if (i === 3 || i === 4) {
        E = add(S, 0, -30);
        P = add(E, 30, 0);
        if (i === 4 && side) {
          E = add(S, 0, 31);
          P = add(E, 0, 31);
        }
      }
      if (i === 8) P = add(S, 0, -59);
      if (i === 11) {
        P = [72 + 37 * t, 10, 11 * s];
        if (side) rod([P[0], 10, -4], [P[0], 10, 4], 10);
      }
      if (at(12, 13)) {
        P = [
          i === 13 ? 18 + 39 * t : 53 * cos(twist),
          143,
          (i === 13 ? 0 : -53 * sin(twist)) + s * 5,
        ];
        rod(P, [10, 143, 100], 0.9);
      }
    }
    if (squat || (g === 13 && i === 3) || (g === 9 && at(5, 6))) {
      P = add(S, -3, 4, s * 18);
      if (g === 6 && at(4, 5)) P = add(S, 16, 0, i === 5 ? -13 * s : 8 * s);
      if (g === 8 && i === 7) P = add(S, -10, -58, -8 * s);
      if (g === 6 && at(3, 11) && x.e === 0) P = add(S, 56, -16);
    }
    if (hinge && !(g === 13 && i === 3)) {
      P = add(S, 10 - 18 * t, -59);
      if (g === 8) {
        P = add(S, 60 * cos(1.95 * t), -60 * sin(1.95 * t), -13 * s);
        if (i === 8) rod(P, [-87, 4, 0], 1);
      }
    }
    if (bridge) {
      P = add(hip, 0, 7, 24 * s);
      if (g === 8 && i === 11) rod(knee, add(knee, 0, 0, -18 * s), 2);
    }
    if (sit && g >= 6 && g !== 10) {
      P = add(hip, 14, 1, s * 22);
      if (g === 9) P = add(knee, 0, 9);
    }
    if ((g === 8 && i === 5) || (g === 13 && i === 2)) {
      P = add(S, 1, -51);
      if (g === 13 && !side)
        P = add(S, 59 * sin(1.54 * t), -53 * cos(1.54 * t));
    }
    let wristPoint: V | undefined;
    if (g === 10 && i === 7) rod(add(P, 0, 0, -2), add(P, 0, 0, 2), 10);
    if (g === 10 && at(1, 2, 3, 4)) {
      E = add(S, 2, -31);
      const a = (i === 2 ? -1 : 1) * (t - 0.5) * 1.5;
      const wrist = add(E, 24, 0);
      wristPoint = wrist;
      P = add(wrist, 9 * cos(a), at(3, 4) ? 0 : 9 * sin(a));
    }
    if (g === 11 && at(2, 6))
      rod(P, [28, 4, i === 6 ? s * 16 : 0], i === 6 ? 2 : 1);
    if (g === 13 && at(1, 7)) P = add(S, 57, 22 * (i === 7 ? 1 - alt : t));
    if (g === 13 && at(0, 5)) P = add(chest, 6, 0, -8 * s);
    if (g === 13 && i === 6) P = add(S, 16, -51);
    if ((g === 12 && i === 6) || (lateral && g === 12))
      P = side ? add(hip, 4, 20, 4) : add(S, 25, 4, 27);
    if (prone && g === 7) P = add(S, 24, -35);
    if (g === 7 && i === 6) P = add(S, 30, -36);
    if ((g === 7 && at(8, 9, 10)) || (g === 8 && at(2, 12)) || g === 12)
      load = 0;
    if (g === 6 && i === 8 && !side) seat(-39, 35);
    if (g === 6 && i === 6) rod([-54, 24, s * 38], [14, 177, s * 38], 3);
    if ((g === 6 && i === 7) || (g === 9 && i === 6) || (g === 0 && i === 19))
      rod([P[0], 0, s * 60], [P[0], 178, s * 60], 1);
    if (g === 5 && i === 17) P = add(S, 55, -15, 10 * s + wave * 17);

    if (g === 2 && i === 15) load = 0;

    if (g === 5 && i === 9)
      P = add(S, -60 * sin(1.4 * (1 - alt)), 60 * cos(1.4 * (1 - alt)));
    E ??= joint(S, P, pole, 31);
    part(torso(49), S, 8, g === 11 || g === 0 || g === 1);
    part(S, mid(S, E, 0.27), 7.7, g === 2);
    part(mid(S, E, 0.16), E, 6, g === 3 || g === 4);
    part(E, wristPoint || P, 4.6, g === 10);
    part(mid(S, E, 0.91), mid(E, wristPoint || P, 0.07), 4.9);
    part(
      mid(E, wristPoint || P, 0.06),
      mid(E, wristPoint || P, 0.42),
      5.2,
      g === 10,
    );
    if (wristPoint) part(wristPoint, P, 3.7, true);
    part(P, add(P, 0, 1), 4.3);
    if (load === 1 && side && !hanging) {
      rod([P[0], P[1], -74], [P[0], P[1], 74], 1.5);
      for (const j of [-1, 1]) {
        rod([P[0], P[1], 54 * j], [P[0], P[1], 57 * j], 5);
        rod([P[0], P[1], 58 * j], [P[0], P[1], 62 * j], g === 3 ? 10 : 15);
        rod([P[0], P[1], 65 * j], [P[0], P[1], 67 * j], 4);
      }
    }
    if (
      (load === 2 || load === 6) &&
      !(
        (g === 11 && i === 7 && !side) ||
        (g === 2 && i === 16 && !side) ||
        (g === 3 && at(3, 14) && !side) ||
        (g === 1 && at(2, 16, 20) && !side)
      )
    ) {
      const a =
        g === 10 && at(3, 4)
          ? (i === 3 ? 1 : -1) * (t - 0.5) * 2.9
          : g === 3 && i === 11
            ? PI * t
            : g === 3 && at(2, 14)
              ? PI / 2
              : 0;
      const point = (v: number) => add(P, 0, v * sin(a), v * cos(a));
      if (load === 6) rod(add(P, 0, -12), add(P, 0, -15), 9);
      else {
        rod(point(-14), point(14));
        for (const j of [-1, 1]) rod(point(9 * j), point(14 * j), 6);
      }
    }
  }
  return bones;
}
