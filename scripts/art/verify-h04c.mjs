#!/usr/bin/env node
// H-04C 交付自检（零依赖，仅读 PNG IHDR + manifest）
// 用法：node scripts/art/verify-h04c.mjs
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const out = path.join(root, "docs/art/gen/h04c");

function pngInfo(file) {
  const buf = fs.readFileSync(file);
  const sig = buf.subarray(0, 8).toString("hex");
  if (sig !== "89504e470d0a1a0a") throw new Error(`not a PNG: ${file}`);
  const width = buf.readUInt32BE(16);
  const height = buf.readUInt32BE(20);
  const bitDepth = buf[24];
  const colorType = buf[25];
  const mode = { 0: "Gray", 2: "RGB", 3: "Indexed", 4: "GrayA", 6: "RGBA" }[colorType] ?? `CT${colorType}`;
  return { width, height, bitDepth, colorType, mode, bytes: buf.length };
}

function sha256(file) {
  return crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
}

let fail = 0;
function check(cond, msg) {
  if (!cond) {
    fail += 1;
    console.log(`FAIL  ${msg}`);
  } else {
    console.log(`PASS  ${msg}`);
  }
}

const portraits = [
  "portrait_chen_danfeng",
  "portrait_sword_keeper",
  "portrait_qingwu",
  "portrait_baitang",
  "portrait_zongzhu",
];
const icons = ["icon_pill", "icon_talisman", "icon_sword_intent"];

for (const name of portraits) {
  const f = path.join(out, `${name}.png`);
  check(fs.existsSync(f), `${name}.png exists`);
  if (!fs.existsSync(f)) continue;
  const i = pngInfo(f);
  check(i.width === 1024 && i.height === 1024, `${name}.png 1024x1024 (got ${i.width}x${i.height})`);
  check(i.mode === "RGB", `${name}.png RGB white-bg (got ${i.mode})`);
}

for (const name of icons) {
  const f = path.join(out, `${name}.png`);
  check(fs.existsSync(f), `${name}.png exists`);
  if (!fs.existsSync(f)) continue;
  const i = pngInfo(f);
  check(i.width === 1024 && i.height === 1024, `${name}.png 1024x1024 (got ${i.width}x${i.height})`);
  check(i.mode === "RGBA", `${name}.png RGBA transparent (got ${i.mode})`);
}

{
  const f = path.join(out, "prop_su_law_ruler.png");
  check(fs.existsSync(f), "prop_su_law_ruler.png exists");
  if (fs.existsSync(f)) {
    const i = pngInfo(f);
    check(i.width === 1024 && i.height === 1024 && i.mode === "RGBA", `prop_su_law_ruler.png 1024x1024 RGBA (got ${i.width}x${i.height} ${i.mode})`);
  }
}

for (const sheet of ["separation-sheet.png", "overview-sheet.png", "thumbs-40px.png"]) {
  const f = path.join(out, sheet);
  check(fs.existsSync(f), `${sheet} exists`);
  if (fs.existsSync(f)) {
    const i = pngInfo(f);
    check(i.width > 800 && i.height > 300, `${sheet} ${i.width}x${i.height} ${i.mode}`);
  }
}

const thumbDir = path.join(out, "thumbs40");
for (const name of [...portraits, ...icons]) {
  const f = path.join(thumbDir, `${name}_40.png`);
  check(fs.existsSync(f), `thumbs40/${name}_40.png exists`);
  if (!fs.existsSync(f)) continue;
  const i = pngInfo(f);
  const want = icons.includes(name) ? "RGBA" : "RGB";
  check(i.width === 40 && i.height === 40 && i.mode === want, `thumbs40/${name}_40.png 40x40 ${want} (got ${i.width}x${i.height} ${i.mode})`);
}

let svgs = 0;
const svgDir = path.join(out, "layers/svg");
for (const name of [
  "chen_fan_scar",
  "sword_keeper_wrapped_broken_sword",
  "qingwu_scroll",
  "baitang_sword",
  "zongzhu_jade_pendant",
  "su_law_ruler",
  "icon_pill",
  "icon_talisman",
  "icon_sword_intent",
]) {
  const f = path.join(svgDir, `${name}.svg`);
  check(fs.existsSync(f), `layers/svg/${name}.svg exists`);
  if (fs.existsSync(f)) {
    const txt = fs.readFileSync(f, "utf8");
    check(txt.startsWith("<svg") && txt.includes("</svg>"), `layers/svg/${name}.svg valid svg wrapper`);
    svgs += 1;
  }
}

const manifestFile = path.join(out, "manifest.json");
check(fs.existsSync(manifestFile), "manifest.json exists");
if (fs.existsSync(manifestFile)) {
  const m = JSON.parse(fs.readFileSync(manifestFile, "utf8"));
  check(Array.isArray(m.assets) && m.assets.length === 9, "manifest assets length 9");
  for (const a of m.assets) {
    const f = path.join(root, a.output);
    check(fs.existsSync(f), `manifest output ${a.id} exists`);
    if (fs.existsSync(f)) {
      check(sha256(f) === a.output_sha256, `manifest sha256 ${a.id}`);
    }
  }
}

console.log(`\nsummary: svgs=${svgs} failures=${fail}`);
process.exit(fail === 0 ? 0 : 1);
