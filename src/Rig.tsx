import { memo, useId, useMemo } from "react";
import Svg, {
  Defs,
  LinearGradient,
  Stop,
  G,
  Path,
  Ellipse,
} from "react-native-svg";
import type { Exercise } from "./catalog";
import { pose, type V } from "./pose";
const round = (v: number) => Math.round(v * 10) / 10;
type Point = [number, number, number];
function segment(a: Point, b: Point, r: number, metal: boolean) {
  const [x, y] = a,
    dx = b[0] - x,
    dy = b[1] - y,
    l = Math.max(0.2, Math.hypot(dx, dy)),
    angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  const tail = metal ? r : r * 0.7;
  const body =
    "M0 " +
    -r +
    " Q " +
    l * 0.4 +
    " " +
    -r * 1.22 +
    " " +
    l +
    " " +
    -tail +
    " A " +
    tail +
    " " +
    tail +
    " 0 0 1 " +
    l +
    " " +
    tail +
    " Q " +
    l * 0.4 +
    " " +
    r * 1.22 +
    " 0 " +
    r +
    " A " +
    r +
    " " +
    r +
    " 0 0 1 0 " +
    -r;
  let wire = "";
  if (!metal) {
    for (let j = 1; j < 8; j++) {
      const f = j / 8,
        u = round(l * f),
        v = round(r * (1 - 0.3 * f + 0.13 * Math.sin(Math.PI * f)));
      wire +=
        "M" + u + " " + -v + "q" + round(-0.46 * r) + " " + v + " 0 " + 2 * v;
    }
    for (let j = -2; j <= 2; j++)
      wire +=
        "M0 " +
        round((r * j) / 3) +
        "Q" +
        round(l * 0.46) +
        " " +
        round(j * r * 0.38) +
        " " +
        round(l) +
        " " +
        round((j * tail) / 3);
  }
  return {
    body,
    wire,
    transform:
      "translate(" +
      round(x) +
      " " +
      round(y) +
      ") rotate(" +
      round(angle) +
      ")",
  };
}
function Skeleton({
  x,
  n,
  side,
  zoom,
}: {
  x: Exercise;
  n: number;
  side: number;
  zoom: boolean;
}) {
  const id = "rf" + useId().replace(/[^a-z0-9]/gi, "");
  const camera = useMemo(() => {
    const rear = [1, 7, 8, 11, 13].includes(x.g),
      angle = side ? 0.06 : rear ? -0.82 : 0.82;
    const c = Math.cos(angle),
      s = Math.sin(angle);
    function project([u, v, w]: V): Point {
      const z = u * s + w * c;
      return [u * c - w * s, -v * 0.985 + z * 0.17, z + v * 0.17];
    }
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity;
    for (let k = 0; k < 38; k += 1)
      for (const b of pose(x, k))
        for (const point of [b.a, b.b]) {
          const [u, v] = project(point);
          left = Math.min(left, u - b.r);
          right = Math.max(right, u + b.r);
          top = Math.min(top, v - b.r);
          bottom = Math.max(bottom, v + b.r);
        }
    const scale = Math.min(310 / (right - left), 322 / (bottom - top));
    return {
      scale,
      project: (p: V): Point => {
        const [u, v, z] = project(p);
        return [
          180 + (u - (left + right) / 2) * scale,
          177 + (v - (top + bottom) / 2) * scale,
          z,
        ];
      },
      floor: 177 + ((bottom - top) / 2) * scale,
    };
  }, [x, side]);
  const parts = pose(x, n)
    .map((b) => {
      const a = camera.project(b.a),
        end = camera.project(b.b);
      return {
        ...segment(a, end, round(b.r * camera.scale), b.metal),
        depth: (a[2] + end[2]) / 2,
        kind: b.metal ? 2 : b.hot ? 1 : 0,
      };
    })
    .sort((a, b) => a.depth - b.depth);
  return (
    <Svg
      width="100%"
      height="100%"
      viewBox={zoom ? "64 64 232 232" : "0 0 360 360"}
    >
      <Defs>
        {[
          ["#dad9ea", "#676777", "#272735", "#8c899b"],
          ["#ffc2a7", "#fe825a", "#a13724", "#ff9770"],
          ["#b2aebd", "#494954", "#19191e", "#737381"],
        ].map((colors, j) => (
          <LinearGradient key={j} id={id + j} x1="0%" y1="0%" x2="0%" y2="100%">
            {colors.map((color, k) => (
              <Stop key={k} offset={[0, 0.28, 0.8, 1][k]} stopColor={color} />
            ))}
          </LinearGradient>
        ))}
      </Defs>
      <Ellipse
        cx={180}
        cy={camera.floor}
        rx={102}
        ry={7}
        fill="#08070a"
        stroke="#ff8e65"
        strokeOpacity={0.28}
      />
      {parts.map((p, i) => (
        <G key={i} transform={p.transform}>
          <Path
            d={p.body}
            fill={"url(#" + id + p.kind + ")"}
            stroke={p.kind === 1 ? "#ffae89" : "#a19cae"}
            strokeWidth={p.kind === 1 ? 0.85 : 0.48}
            strokeOpacity={p.kind === 2 ? 0.32 : 0.84}
          />
          {!!p.wire && (
            <Path
              d={p.wire}
              fill="none"
              stroke={p.kind === 1 ? "#ffe6d3" : "#ccc9d7"}
              strokeWidth={0.52}
              strokeOpacity={
                p.kind === 1 ? 0.62 - 0.2 * Math.cos((n * Math.PI) / 19) : 0.33
              }
            />
          )}
        </G>
      ))}
    </Svg>
  );
}

export const Rig = memo(Skeleton);
