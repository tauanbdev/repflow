import { createCanvas } from "@napi-rs/canvas";
import { writeFileSync } from "node:fs";
const save = (c, name) =>
  writeFileSync("assets/" + name + ".png", c.toBuffer("image/png"));
let c = createCanvas(1024, 1024),
  p = c.getContext("2d");
function logo() {
  p.strokeStyle = "#ff704f";
  p.lineWidth = 88;
  p.lineCap = "round";
  p.lineJoin = "round";
  p.beginPath();
  p.moveTo(211, 637);
  p.lineTo(378, 385);
  p.bezierCurveTo(458, 265, 577, 345, 503, 462);
  p.lineTo(437, 562);
  p.bezierCurveTo(351, 701, 523, 773, 605, 644);
  p.lineTo(795, 360);
  p.stroke();
}
logo();
save(c, "mark");
p.globalCompositeOperation = "destination-over";
p.fillStyle = "#100f12";
p.fillRect(0, 0, 1024, 1024);
save(c, "icon");
for (let k = 0; k < 3; k++) {
  c = createCanvas(960, 420);
  p = c.getContext("2d");
  p.fillStyle = "#1b171a";
  p.fillRect(0, 0, 960, 420);
  p.globalCompositeOperation = "lighter";
  for (let j = 0; j < 140; j++) {
    p.beginPath();
    let b = j / 140;
    for (let x = -1; x < 970; x += 3) {
      let u = x / 960,
        y =
          177 +
          85 * Math.sin(u * 7.4 + k * 1.3 + 1.6 * b) +
          56 * Math.cos(4 * u - 2 * b + k) +
          b * 88;
      p.lineTo(x, y);
    }
    p.lineWidth = 1.4;
    p.strokeStyle =
      "rgba(247,78,40," + (0.14 + 0.34 * Math.pow(1 - b, 8)) + ")";
    p.stroke();
  }
  let g = p.createRadialGradient(550, 180, 4, 550, 160, 540);
  g.addColorStop(0, "#ff45172b");
  g.addColorStop(1, "#ff451700");
  p.fillStyle = g;
  p.fillRect(0, 0, 960, 420);
  save(c, "wave" + k);
}
