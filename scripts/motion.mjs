// A projected, articulated bench press. Coordinates in centimetres, Y up.
// Render only one half-cycle. Playback runs both ways.
import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
function render(kind, side) {
  const bench = kind === "bench";
  const W = bench ? 540 : 400,
    H = bench ? 400 : 360,
    atlas = createCanvas(W * 4, H * 5),
    c = atlas.getContext("2d");
  const add = (a, b) => a.map((v, i) => v + b[i]),
    mul = (a, n) => a.map((v) => v * n),
    dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);
  const unit = (a) => mul(a, 1 / Math.hypot(...a)),
    cross = ([a, b, c], [x, y, z]) => [
      b * z - c * y,
      c * x - a * z,
      a * y - b * x,
    ];
  const eye = unit([
      ...(bench
        ? side
          ? [0.08, 0.12, 1]
          : [0.55, 0.36, 1]
        : [
            side
              ? 0.06
              : kind === "lat" || kind === "row" || kind === "stiff"
                ? -1
                : 1,
            0.13,
            side ? 1 : 0.78,
          ]),
    ]),
    right = unit(cross([0, 1, 0], eye)),
    up = cross(eye, right);
  const factor = ["lat", "row", "legs"].includes(kind) ? 1.72 : 1.45;
  const proj = (p) => [
    bench
      ? (side ? 180 : 202) + dot(p, right) * (side ? 2.5 : 2.02)
      : 200 + dot(p, right) * factor,
    bench
      ? (side ? 368 : 325) - dot(p, up) * (side ? 2.44 : 2.02)
      : 345 - dot(p, up) * factor,
    dot(p, eye),
  ];
  let faces = [];
  function tube(a, b, profile, color = "body", scale = 1) {
    const axis = add(b, mul(a, -1)),
      u = unit(
        cross(axis, Math.abs(unit(axis)[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]),
      ),
      v = unit(cross(axis, u));
    let last;
    for (const [f, r] of profile) {
      const ring = Array.from({ length: 24 }, (_, i) => {
        const theta = (i * Math.PI) / 12;
        return add(
          add(a, mul(axis, f)),
          add(mul(u, r * Math.cos(theta) * scale), mul(v, r * Math.sin(theta))),
        );
      });
      if (last)
        ring.forEach((p, j) => {
          const k = (j + 1) % 24,
            normal = cross(add(ring[k], mul(p, -1)), add(p, mul(last[j], -1)));
          if (!Math.hypot(...normal)) return;
          const n = unit(normal),
            front = dot(n, eye);
          if (front < 0) return;
          const points = [p, ring[k], last[k], last[j]].map(proj);
          const value =
            0.14 +
            0.54 * Math.max(0, dot(n, [-0.4, 0.82, 0.35])) +
            0.58 * (1 - front) ** 3;
          const rgb =
            color === "chest"
              ? [145 + 130 * value, 42 + 87 * value, 22 + 65 * value]
              : [100, 98, 110].map(
                  (z) => z * value * (color === "metal" ? 0.9 : 1),
                );
          faces.push({
            points,
            depth: points.reduce((s, p) => s + p[2] / 4, 0),
            color,
            fill: "rgb(" + rgb.map(Math.round).join(",") + ")",
          });
        });
      last = ring;
    }
  }
  const sphere = Array.from({ length: 13 }, (_, i) => [
    (1 - Math.cos((i * Math.PI) / 12)) / 2,
    Math.sin((i * Math.PI) / 12),
  ]);
  function oval(p, dx, dy, dz, col) {
    tube(
      add(p, [-dx, 0, 0]),
      add(p, [dx, 0, 0]),
      sphere.map(([t, r]) => [t, r * dy]),
      col,
      dz / dy,
    );
  }
  function rod(a, b, r) {
    tube(
      a,
      b,
      [
        [0, 0],
        [0, r * 0.88],
        [0.04, r],
        [0.96, r],
        [1, r * 0.88],
        [1, 0.01],
      ],
      "metal",
    );
  }
  function benchPose(t) {
    faces = [];
    rod([-42, 39, 0], [76, 39, 0], 4);
    for (const x of [-28, 60]) {
      rod([x, 38, 0], [x, 3, 0], 3);
      rod([x, 3, -21], [x, 3, 21], 3);
    }
    tube(
      [-41, 42, 0],
      [75, 42, 0],
      [
        [0, 0],
        [0, 2.7],
        [0.02, 3.3],
        [0.98, 3.3],
        [1, 2.7],
        [1, 0.01],
      ],
      "metal",
      4,
    );
    oval([-24, 56, 0], 12, 10, 8);
    oval([-19, 62, 0], 8, 5, 7);
    oval([-23, 66, 0], 2.5, 2.8, 2);
    oval([-10, 55, 0], 10, 6, 7);
    tube(
      [-7, 56, 0],
      [68, 54, 0],
      [
        [0, 5],
        [0.08, 10],
        [0.24, 12],
        [0.46, 10],
        [0.64, 8],
        [0.8, 10],
        [0.94, 9],
        [1, 3],
      ],
      "body",
      1.68,
    );
    const bar = [14 - 13 * t, 72 + 45 * t, 0];
    for (const side of [-1, 1]) {
      oval([9, 66, side * 8.5], 12.2, 4.4, 8.3, "chest");
      const hip = [60, 53, side * 10],
        knee = [101, 51, side * 19],
        ankle = [105, 8, side * 23];
      tube(hip, knee, [
        [0, 6],
        [0.16, 11],
        [0.5, 9],
        [0.88, 6],
        [1, 5],
      ]);
      oval(knee, 6, 5.5, 5);
      tube(knee, ankle, [
        [0, 5],
        [0.3, 7],
        [0.55, 5],
        [0.9, 3.4],
        [1, 3],
      ]);
      oval([111, 5, side * 23], 13, 5, 5, "metal");
      const shoulder = [0, 56, side * 19],
        hand = add(bar, [0, 0, side * 43]);
      const delta = add(hand, mul(shoulder, -1)),
        d = Math.hypot(...delta),
        axis = unit(delta);
      const out = [0.54, 0, 0.84 * side],
        bend = unit(add(out, mul(axis, -dot(axis, out))));
      const elbow = add(
        add(shoulder, mul(delta, 0.5)),
        mul(bend, Math.sqrt(33 ** 2 - (d * d) / 4)),
      );
      oval(shoulder, 8, 8, 7);
      tube(shoulder, elbow, [
        [0, 6],
        [0.3, 7],
        [0.54, 6.9],
        [0.86, 4.6],
        [1, 4],
      ]);
      oval(elbow, 4.5, 4.5, 4.5);
      tube(elbow, hand, [
        [0, 4],
        [0.2, 5.5],
        [0.4, 5],
        [0.8, 3],
        [1, 3],
      ]);
      oval(hand, 4.4, 5, 5);
      for (let j = -2; j <= 2; j++) oval(add(hand, [0, 3, 2 * j]), 3.2, 2.3, 1);
      for (const z of [68, 73])
        rod(add(bar, [0, 0, side * z]), add(bar, [0, 0, side * (z + 4)]), 19);
    }
    rod(add(bar, [0, 0, -86]), add(bar, [0, 0, 86]), 1.7);
  }

  function uprightPose(t) {
    faces = [];
    const squat = kind === "squat",
      stiff = kind === "stiff",
      seat = kind === "lat" || kind === "row" || kind === "legs",
      legs = kind === "legs",
      curl = kind === "curl",
      raise = kind === "raise",
      press = kind === "press",
      rope = kind === "rope",
      row = kind === "row",
      lat = kind === "lat";
    const angle = stiff
      ? t * 1.18
      : squat
        ? t * 0.56
        : legs
          ? -0.58
          : rope
            ? 0.17
            : 0;
    const hip = [
      squat ? -27 * t : stiff ? -15 * t : seat ? -24 : 0,
      seat ? 52 : squat ? 94 - 43 * t : stiff ? 94 - 9 * t : 94,
      0,
    ];
    const spine = [Math.sin(angle), Math.cos(angle), 0];
    const part = (n, z = 0) => add(add(hip, mul(spine, n)), [0, 0, z]);
    const pole = (a, b, r) => rod([a[0], a[1], -r], [a[0], a[1], r], b);
    if (seat) {
      rod([-45, 40, 0], [0, 40, 0], 4);
      rod([-23, 40, 0], [-23, 3, 0], 3);
      pole([-23, 3], 3, 28);
    }
    if (legs) rod([-36, 45, 0], [-70, 100, 0], 4);
    const head = part(79);
    oval(head, 10, 13, 9);
    oval(add(head, [8, -3, 0]), 4, 6, 6);
    oval(part(64), 7, 9, 7);
    tube(
      hip,
      part(60),
      [
        [0, 8],
        [0.15, 11],
        [0.32, 9],
        [0.59, 12],
        [0.8, 13],
        [0.96, 10],
        [1, 6],
      ],
      "body",
      1.55,
    );
    oval(hip, 11, 10, 16);
    if (lat || row)
      for (const z of [-1, 1])
        oval(add(part(39, z * 10), [-9, 0, 0]), 5, 15, 9, "chest");
    function limb(a, b, r, hot) {
      tube(
        a,
        b,
        [
          [0, r * 0.62],
          [0.25, r],
          [0.53, r * 0.9],
          [0.86, r * 0.61],
          [1, r * 0.52],
        ],
        hot ? "chest" : "body",
      );
    }
    for (const s of [-1, 1]) {
      const H = part(0, 10 * s),
        K = legs
          ? add(H, [10 + 24 * t, 46 - 12 * t, 6 * s])
          : [seat ? 21 : squat ? 17 * t : stiff ? 6 * t : 0, 48, 16 * s],
        F = legs
          ? add(K, [42 - 9 * t, -12 + 43 * t, 0])
          : [seat ? 22 : 0, 9, s * 17];
      limb(H, K, 10, squat || legs || stiff);
      oval(K, 6, 6, 6);
      limb(K, F, 7, false);
      oval(add(F, [6, -4, 0]), 13, 5, 6, "metal");
      if (legs) rod(add(F, [-6, 16, 0]), add(F, [20, -10, 0]), 3);
      const S = part(55, s * 20);
      let E = add(S, [2, -31, s * 4]),
        P;
      if (curl || rope) {
        const a = curl ? 0.12 + 2.37 * t : 1.67 - 1.55 * t;
        P = add(E, [30 * Math.sin(a), -30 * Math.cos(a), 0]);
        if (rope) {
          rod(P, [48, 195, 0], 1);
          oval(P, 5, 5, 5, "metal");
        }
      }
      if (raise) {
        let a = 0.1 + 1.46 * t;
        E = add(S, [0, -31 * Math.cos(a), 31 * s * Math.sin(a)]);
        P = add(E, [10, -27 * Math.cos(a), 27 * s * Math.sin(a)]);
      }
      if (press) {
        let a = 0.05 + 1.42 * t;
        E = add(S, [2, 31 * Math.sin(a), s * 31 * Math.cos(a)]);
        P = add(E, [0, 30, 0]);
      }
      if (lat) {
        let a = 1.2 + 1.98 * t;
        E = add(S, [3, 31 * Math.cos(a - 0.64), s * 31 * Math.sin(a - 0.64)]);
        P = add(S, [14, 53 - 55 * t, s * 23]);
        if (s === 1) {
          pole(P, 1.7, 56);
          rod([P[0], P[1], 0], [P[0], 220, 0], 1);
        }
      }
      if (row) {
        E = add(S, [29 - 49 * t, -9 - 14 * t, s * 3]);
        P = add(S, [58 - 47 * t, -15 - 7 * t, 0]);
        rod(P, [94, 84, 0], 1);
        pole(P, 1.7, 22);
      }
      if (stiff) {
        P = [15, S[1] - Math.sqrt(61 ** 2 - (15 - S[0]) ** 2), s * 24];
        E = mul(add(P, S), 0.5);
      }
      if (lat || row) {
        const diff = add(P, mul(S, -1)),
          mid = add(S, mul(diff, 0.5)),
          dir = unit(diff),
          bend = lat ? [0, -1, s] : [-1, -1, s * 0.1];
        E = add(
          mid,
          mul(
            unit(add(bend, mul(dir, -dot(dir, bend)))),
            Math.sqrt(Math.max(0, 31 * 31 - dot(diff, diff) / 4)),
          ),
        );
      }
      if (squat) {
        E = add(S, [-15, -22, s * 13]);
        P = add(S, [-7, 7, s * 21]);
      }
      if (legs) {
        E = add(S, [0, -31, 4 * s]);
        P = add(E, [19, -23, 0]);
      }
      oval(S, 8, 8, 8, raise || press ? "chest" : "body");
      limb(S, E, 6.6, curl || rope);
      oval(E, 4, 4, 4);
      limb(E, P, 5, false);
      oval(P, 4, 5, 4);
      if (curl || squat || stiff) {
        if (s === 1) pole(P, 1.6, 78);
        rod([P[0], P[1], s * 60], [P[0], P[1], s * 69], curl ? 10 : 17);
      }
      if (press || raise) {
        const axis = raise ? [1, 0, 0] : [0, 0, 1];
        const f = (k) => add(P, mul(axis, k));
        rod(f(-14), f(14), 1.7);
        for (const k of [-1, 1]) rod(f(k * 8), f(k * 13), 7);
      }
    }
  }
  function draw(t) {
    if (bench) benchPose(t);
    else uprightPose(t);
    for (const f of faces.sort((a, b) => a.depth - b.depth)) {
      c.beginPath();
      for (const [x, y] of f.points) c.lineTo(x, y);
      c.closePath();
      c.fillStyle = f.fill;
      c.fill();
      c.lineWidth = 0.72;
      c.strokeStyle =
        f.color === "metal"
          ? f.fill
          : f.color === "chest"
            ? "#ffb18dbb"
            : "#c6bfce77";
      c.stroke();
    }
  }
  for (let i = 0; i < 20; i++) {
    c.save();
    c.translate((i % 4) * W, Math.floor(i / 4) * H);
    c.fillStyle = "#100f12";
    c.fillRect(0, 0, W, H);
    draw(0.5 - 0.5 * Math.cos((Math.PI * i) / 19));
    c.restore();
  }
  writeFileSync(
    bench && !side ? "bench.jpg" : "assets/" + kind + Number(side) + ".jpg",
    atlas.toBuffer("image/jpeg", bench ? 91 : 83),
  );
}
for (const k of [
  "bench",
  "curl",
  "squat",
  "stiff",
  "raise",
  "press",
  "row",
  "lat",
  "rope",
  "legs",
])
  for (const side of [false, true]) render(k, side);
