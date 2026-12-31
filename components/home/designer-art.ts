import type { Profile } from "./designer-profile";

const dark = "#192f28";
const ivory = "#fffaf0";
const tau = Math.PI * 2;

function sticker(ctx: CanvasRenderingContext2D, { art, ink }: Profile) {
  function oval(x: number, y: number, w: number, h: number, fill: string) {
    ctx.beginPath();
    ctx.ellipse(x, y, w, h, 0, 0, tau);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  const shape = new Path2D();
  if (art === "bolt") {
    shape.addPath(new Path2D("M45 -242 L-211 64 L-50 64 L-110 245 L209 -74 L57 -74 L122 -242 Z"));
  } else if (art === "cross") {
    shape.addPath(new Path2D("M-87 -218 H87 V-87 H218 V87 H87 V218 H-87 V87 H-218 V-87 H-87 Z"));
  } else if (art === "rainbow" || art === "dial") {
    shape.arc(0, 49, 222, Math.PI, tau);
    shape.lineTo(222, 149);
    shape.lineTo(-222, 149);
    shape.closePath();
  } else {
    const [lobes, amplitude] = art === "star" ? [10, 42] : art === "flower" ? [8, 34] :
      art === "cloud" ? [6, 24] : art === "sun" ? [16, 30] : [0, 0];
    for (let i = 0; i < 512; i++) {
      const theta = tau * i / 512;
      const radius = 217 - amplitude + Math.cos(theta * lobes) * amplitude;
      shape.lineTo(radius * Math.cos(theta) * (art === "cloud" ? 1.2 : 1), radius * Math.sin(theta));
    }
    shape.closePath();
  }

  ctx.save();
  ctx.translate(540, 414);
  ctx.rotate(art === "bolt" ? .08 : -.14);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.save();
  ctx.translate(8, 13);
  ctx.lineWidth = 31;
  ctx.strokeStyle = dark;
  ctx.stroke(shape);
  ctx.restore();
  ctx.lineWidth = 30;
  ctx.strokeStyle = ivory;
  ctx.stroke(shape);
  ctx.fillStyle = ink;
  ctx.fill(shape);
  ctx.lineWidth = 7;
  ctx.strokeStyle = dark;
  ctx.stroke(shape);
  if (art === "rainbow") {
    for (const [i, color] of ["#ffb938", "#adce9e", "#9f88ff"].entries()) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(0, 49, 183 - i * 36, Math.PI, tau);
      ctx.lineTo(183 - i * 36, 145);
      ctx.lineTo(-183 + i * 36, 145);
      ctx.fill();
    }
  } else if (art === "dial") {
    for (let i = -8; i <= 8; i++) {
      ctx.save();
      ctx.translate(0, 49);
      ctx.rotate(i * Math.PI / 17);
      ctx.fillStyle = dark;
      ctx.fillRect(-3, -206, 6, i % 2 ? 22 : 39);
      ctx.restore();
    }
  } else if (art === "target") {
    oval(0, 0, 165, 165, ivory);
    oval(0, 0, 124, 124, ink);
  }
  if (art === "bolt") ctx.scale(.7, .7);
  if (art === "dial" || art === "rainbow") ctx.translate(0, 41);
  for (const side of [-1, 1]) {
    const x = side * 41;
    oval(x, -21, 40, 59, dark);
    oval(x, -21, 34, 53, ivory);
    oval(x + 11, -15, 19, 35, dark);
    oval(x + 16, -30, 6, 8, ivory);
    if (art !== "bolt") oval(side * 92, 35, 18, 10, "#f89198");
  }
  ctx.beginPath();
  ctx.moveTo(-35, 48);
  ctx.quadraticCurveTo(-5, 82, 36, 44);
  ctx.lineWidth = 9;
  ctx.strokeStyle = dark;
  ctx.stroke();
  ctx.restore();
}

// Render once at social-post resolution. The preview, download and share sheet use these same pixels.
export function drawCard(canvas: HTMLCanvasElement, profile: Profile, name: string) {
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  const { paper, results, title, line } = profile;
  function text(label: string, x: number, y: number, size: number, width: number,
    face = "560", align: CanvasTextAlign = "center") {
    if (!ctx) return;
    ctx.fillStyle = dark;
    ctx.textAlign = align;
    const font = () => face === "italic" ? "italic " + size + "px Georgia, serif" :
      face + " " + size + 'px "Work Sans Variable", Arial, sans-serif';
    ctx.font = font();
    if (ctx.measureText(label).width > width) {
      size = Math.floor(size * width / ctx.measureText(label).width);
      ctx.font = font();
    }
    ctx.fillText(label, x, y, width);
  }
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "#192f281c";
  for (let y = 160; y < 670; y += 32) {
    for (let x = 60; x < 1040; x += 32) ctx.fillRect(x, y, 4, 4);
  }
  ctx.fillStyle = dark;
  ctx.fillRect(56, 124, 968, 3);
  text("DESIGN PLAYGROUND", 58, 87, 36, 540, "680", "left");
  text(results.length + " / 8 MODES", 1022, 87, 30, 310, "620", "right");

  const spark = new Path2D("M0 -52 Q5 -5 47 0 Q5 5 0 52 Q-5 5 -47 0 Q-5 -5 0 -52");
  for (const [x, y, scale] of [[202, 275, 1.1], [131, 334, .42], [898, 557, 1.16], [954, 467, .5]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = dark;
    ctx.fill(spark);
    ctx.restore();
  }
  for (const [x, y, tilt] of [[186, 552, -.33], [900, 267, .68]]) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.lineCap = "round";
    ctx.strokeStyle = dark;
    ctx.lineWidth = 10;
    ctx.stroke(new Path2D("M-58 0 Q-44 -32 -29 0 T0 0 T29 0 T58 0"));
    ctx.restore();
  }
  sticker(ctx, profile);
  text(name ? name + "’s designer type" : "My designer type", 540, 733, 39, 906, "570");
  text("The " + title, 540, 848, 112, 955, "italic");
  text(line, 540, 924, 38, 950, "480");

  ctx.fillStyle = ivory;
  ctx.fillRect(0, 992, 1080, 358);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  ctx.setLineDash([13, 14]);
  ctx.beginPath();
  ctx.moveTo(0, 992);
  ctx.lineTo(1080, 992);
  ctx.stroke();
  ctx.setLineDash([]);
  const columns = results.slice(0, 3).map(r => [r.label, r.value + " " + r.unit]);
  if (columns.length === 1) {
    columns[0][0] = "Personal best";
    columns.unshift(["Game", results[0].label]);
  }
  const width = 990 / columns.length;
  columns.forEach(([label, value], i) => {
    const x = 45 + width * (i + .5);
    text(label, x, 1081, 31, width - 30);
    text(value, x, 1158, 56, width - 36, "670");
    ctx.fillStyle = "#193b3060";
    if (i > 0) ctx.fillRect(x - width / 2, 1045, 2, 126);
  });
  ctx.fillStyle = dark;
  ctx.fillRect(56, 1214, 968, 3);
  text("M.Design", 56, 1301, 46, 305, "710", "left");
  text("What’s your designer type?", 1024, 1296, 34, 640, "500", "right");
}
