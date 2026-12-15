/* 御剑的剑修。
 * 侧身站姿：脚踩剑脊，腰背微前倾，头在肩上方，约五头半身。
 * 衣摆、发带、剑穗都往身后走，剪影干净，不再横成一只白鸟。
 */

const TAU = Math.PI * 2;

export function drawRider(ctx, flight, t) {
  const { x, y, bank, dash } = flight;
  const fast = dash > 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(bank * 0.5);

  /* ------------------------------ 速度线 ------------------------------ */
  const len = fast ? 210 : 122;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const g = ctx.createLinearGradient(-len, 0, -46, 0);
    g.addColorStop(0, 'rgba(246,238,214,0)');
    g.addColorStop(0.7, `rgba(246,238,214,${0.04 + i * 0.018})`);
    g.addColorStop(1, 'rgba(246,238,214,0.12)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-len - i * 22, 4 + i * 7);
    ctx.lineTo(-50, 7 + i * 7);
    ctx.stroke();
  }
  ctx.restore();

  /* ------------------------------ 身周光 ------------------------------ */
  const aura = ctx.createRadialGradient(16, -30, 6, 16, -30, 86);
  aura.addColorStop(0, 'rgba(255,238,198,0.13)');
  aura.addColorStop(0.5, 'rgba(228,240,226,0.045)');
  aura.addColorStop(1, 'rgba(228,240,226,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(16, -30, 86, 0, TAU);
  ctx.fill();

  /* ------------------------------ 后飘带 ------------------------------ */
  const rw = Math.sin(t * 3.1) * 6;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(240,232,210,0.26)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(14, -30);
  ctx.bezierCurveTo(-10, -40 + rw, -46, -26 - rw, -88, -34 + rw * 0.5);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(238,228,202,0.13)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(10, -18);
  ctx.bezierCurveTo(-10, -6 + rw, -24, -18 - rw, -40, -10 + rw * 0.4);
  ctx.bezierCurveTo(-48, -6, -54, -9, -58, -13 + rw * 0.3);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(198,86,70,0.42)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(12, -24);
  ctx.bezierCurveTo(-6, -38 - rw, -26, -8 + rw, -56, -24 - rw * 0.5);
  ctx.stroke();
  ctx.restore();

  /* ------------------------------- 剑 ------------------------------- */
  ctx.save();
  ctx.translate(6, 14);
  ctx.rotate(-0.03);

  // 剑光
  ctx.strokeStyle = 'rgba(255,246,212,0.06)';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(100, 0);
  ctx.stroke();

  // 剑身：青钢冷光，刃口一线白，下缘压深，浅色云海上也能看清
  const blade = ctx.createLinearGradient(0, -2, 0, 2.4);
  blade.addColorStop(0, '#e2ebe6');
  blade.addColorStop(0.35, '#a9c0bc');
  blade.addColorStop(0.62, '#6a8684');
  blade.addColorStop(1, '#3c5856');
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-26, -1.8);
  ctx.lineTo(88, -1.3);
  ctx.lineTo(112, 0);
  ctx.lineTo(88, 1.3);
  ctx.lineTo(-26, 1.8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,253,238,0.92)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-22, -1.2);
  ctx.lineTo(90, -0.6);
  ctx.stroke();
  // 剑脊暗线
  ctx.strokeStyle = 'rgba(16,34,34,0.55)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-20, 1.2);
  ctx.lineTo(86, 0.9);
  ctx.stroke();

  // 剑锋
  const tip = ctx.createRadialGradient(106, 0, 0, 106, 0, 13);
  tip.addColorStop(0, 'rgba(255,252,232,0.45)');
  tip.addColorStop(0.4, 'rgba(255,240,198,0.1)');
  tip.addColorStop(1, 'rgba(255,238,190,0)');
  ctx.fillStyle = tip;
  ctx.beginPath();
  ctx.arc(106, 0, 13, 0, TAU);
  ctx.fill();

  // 脚踩在剑脊上的接触影
  ctx.fillStyle = 'rgba(12,24,22,0.42)';
  ctx.beginPath();
  ctx.ellipse(-4, -0.4, 7.5, 1.3, 0, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(20, -0.4, 8, 1.4, 0, 0, TAU);
  ctx.fill();

  // 护手、柄、穗
  ctx.fillStyle = '#d9b878';
  ctx.beginPath();
  ctx.moveTo(-27, -6);
  ctx.quadraticCurveTo(-23.5, 0, -27, 6);
  ctx.quadraticCurveTo(-30, 0, -27, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#26201c';
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(-48, 0);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(226,193,132,0.8)';
  ctx.lineWidth = 0.9;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-32 - i * 4.2, -2.4);
    ctx.lineTo(-34.6 - i * 4.2, 2.4);
    ctx.stroke();
  }
  const sw = Math.sin(t * 2.8) * 4;
  ctx.strokeStyle = 'rgba(198,86,70,0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-48, 1);
  ctx.bezierCurveTo(-60, 9 + sw, -66, 22 - sw, -82, 24 + sw);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214,110,88,0.42)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-48, 2);
  ctx.bezierCurveTo(-58, 13 - sw, -62, 26 + sw, -74, 31 - sw);
  ctx.stroke();
  ctx.restore();

  /* ----------------------------- 衣摆 ----------------------------- */
  // 全部铺在腿后面，风把袍子往左后方拉
  const flap = Math.sin(t * 2.6) * 3;
  const skirt = ctx.createLinearGradient(16, -14, -30, 4);
  skirt.addColorStop(0, '#f3ecd9');
  skirt.addColorStop(0.55, '#cfc3a8');
  skirt.addColorStop(1, 'rgba(140,132,110,0.35)');
  ctx.fillStyle = skirt;
  ctx.beginPath();
  ctx.moveTo(19, -14);
  ctx.bezierCurveTo(16, -2, 6, 4, -8, 6 + flap);
  ctx.bezierCurveTo(-20, 8, -32, 3, -38, -2 + flap);
  ctx.bezierCurveTo(-24, -3, -8, -8, 2, -13);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(246,238,216,0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-8, 6 + flap);
  ctx.bezierCurveTo(-20, 8, -32, 3, -38, -2 + flap);
  ctx.stroke();

  // 里层：压深的窄摆，和主摆错开一线
  const under = ctx.createLinearGradient(10, -8, -34, 2);
  under.addColorStop(0, '#cfc2a6');
  under.addColorStop(1, 'rgba(104,98,82,0.35)');
  ctx.fillStyle = under;
  ctx.beginPath();
  ctx.moveTo(12, -10);
  ctx.bezierCurveTo(2, -1, -14, 2, -30, 2 - flap * 0.6);
  ctx.bezierCurveTo(-18, -3, -4, -8, 4, -12);
  ctx.closePath();
  ctx.fill();

  /* ----------------------------- 后臂 ----------------------------- */
  const backArm = ctx.createLinearGradient(6, -40, -8, -20);
  backArm.addColorStop(0, '#2c4741');
  backArm.addColorStop(1, '#14241f');
  ctx.fillStyle = backArm;
  ctx.beginPath();
  ctx.moveTo(10, -39);
  ctx.bezierCurveTo(3, -39, -2, -32, -4, -24);
  ctx.bezierCurveTo(0, -21, 4, -23, 7, -27);
  ctx.bezierCurveTo(9, -31, 11, -35, 13, -37);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e6d3b5';
  ctx.beginPath();
  ctx.ellipse(-4.4, -23, 2.6, 2.1, 0.3, 0, TAU);
  ctx.fill();

  /* ------------------------------ 腿 ------------------------------ */
  ctx.save();
  ctx.lineCap = 'round';
  // 后腿
  ctx.strokeStyle = '#1b2d28';
  ctx.lineWidth = 6.2;
  ctx.beginPath();
  ctx.moveTo(12, -9);
  ctx.quadraticCurveTo(6, 1, 3, 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(190,216,204,0.14)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(10, -10);
  ctx.quadraticCurveTo(4, 0, 1.4, 9);
  ctx.stroke();
  // 前腿：膝盖略弯
  ctx.strokeStyle = '#28423a';
  ctx.lineWidth = 6.8;
  ctx.beginPath();
  ctx.moveTo(16, -9);
  ctx.quadraticCurveTo(23, -1, 25.6, 12);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(204,228,214,0.16)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(14.4, -10);
  ctx.quadraticCurveTo(21, -2, 23.8, 9);
  ctx.stroke();
  // 裤脚
  ctx.fillStyle = '#152622';
  ctx.beginPath();
  ctx.ellipse(3.4, 10.6, 4.4, 2.6, -0.12, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(25.6, 10.6, 4.7, 2.7, -0.12, 0, TAU);
  ctx.fill();
  // 靴
  ctx.fillStyle = '#0c1714';
  ctx.beginPath();
  ctx.ellipse(2.2, 13.2, 5.6, 2.6, -0.08, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(26.2, 13.2, 5.9, 2.7, -0.08, 0, TAU);
  ctx.fill();
  ctx.restore();

  /* ------------------------------ 躯干 ------------------------------ */
  const body = ctx.createLinearGradient(6, -40, 22, -10);
  body.addColorStop(0, '#fbf4e4');
  body.addColorStop(0.5, '#e6dabf');
  body.addColorStop(1, '#b5a88c');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(15, -39);
  ctx.bezierCurveTo(20.5, -37, 21, -24, 18, -15);
  ctx.bezierCurveTo(15, -10, 9, -9.5, 5, -12.5);
  ctx.bezierCurveTo(2, -22, 5.5, -34, 10, -38.4);
  ctx.bezierCurveTo(11.6, -39.6, 13.4, -39.8, 15, -39);
  ctx.closePath();
  ctx.fill();

  // 交领
  ctx.strokeStyle = 'rgba(28,48,44,0.92)';
  ctx.lineWidth = 3.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(14.6, -38.6);
  ctx.lineTo(11.6, -29);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18.4, -36.4);
  ctx.lineTo(12.4, -29);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,201,138,0.5)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(17.4, -36.8);
  ctx.lineTo(13.6, -31.4);
  ctx.stroke();

  // 衣褶
  ctx.strokeStyle = 'rgba(120,110,86,0.26)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(8.4, -33);
  ctx.quadraticCurveTo(6, -24, 7.6, -15.6);
  ctx.stroke();

  // 腰封
  ctx.strokeStyle = '#1c3330';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(18.4, -16.6);
  ctx.quadraticCurveTo(11, -13.4, 3.4, -15.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,201,138,0.48)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(18.4, -19.2);
  ctx.quadraticCurveTo(11, -16, 3.6, -18.2);
  ctx.stroke();
  // 腰封垂带
  ctx.strokeStyle = 'rgba(29,52,49,0.75)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(9, -11.6);
  ctx.bezierCurveTo(0, -4, -16, -7 + flap, -26, -3);
  ctx.stroke();

  /* ------------------------------ 前臂 ------------------------------ */
  // 上臂：白袍窄袖
  const up = ctx.createLinearGradient(15, -38, 32, -26);
  up.addColorStop(0, '#f8f1df');
  up.addColorStop(0.6, '#d8ccb0');
  up.addColorStop(1, '#a99d81');
  ctx.fillStyle = up;
  ctx.beginPath();
  ctx.moveTo(14.6, -38.4);
  ctx.bezierCurveTo(23, -38.6, 30, -34, 34, -29.4);
  ctx.bezierCurveTo(31.4, -25.6, 28, -24.6, 24.6, -25.6);
  ctx.bezierCurveTo(21.4, -29.6, 17.6, -33.6, 13.6, -35.6);
  ctx.closePath();
  ctx.fill();
  // 袖口金边
  ctx.strokeStyle = 'rgba(232,201,138,0.45)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(33.6, -29.2);
  ctx.quadraticCurveTo(29.6, -25.4, 25, -25.9);
  ctx.stroke();

  // 小臂：露出的手腕与剑指
  ctx.strokeStyle = '#efdbc0';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(33, -28.6);
  ctx.lineTo(40, -26.2);
  ctx.stroke();
  ctx.strokeStyle = '#f2e0c8';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(40, -26.2);
  ctx.lineTo(46.4, -27.6);
  ctx.stroke();
  ctx.strokeStyle = '#e8d2b4';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(41, -26.6);
  ctx.lineTo(46.8, -24.8);
  ctx.stroke();

  /* ------------------------------- 头 ------------------------------- */
  // 脖子
  ctx.strokeStyle = '#e0c9ac';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(15, -39.4);
  ctx.lineTo(16.6, -43.4);
  ctx.stroke();

  // 脸：侧脸朝右，额头—鼻—唇—下巴一路收进去
  ctx.fillStyle = '#0e1818';
  ctx.beginPath();
  ctx.ellipse(15.2, -51.6, 7, 6.8, 0.1, 0, TAU);
  ctx.fill();

  const face = ctx.createLinearGradient(12, -55, 26, -43);
  face.addColorStop(0, '#f9ecd5');
  face.addColorStop(0.6, '#ead5b4');
  face.addColorStop(1, '#c8ad88');
  ctx.fillStyle = face;
  ctx.beginPath();
  ctx.moveTo(14.2, -55.6);
  ctx.bezierCurveTo(20.2, -56.4, 24.2, -54.4, 24.8, -52.2);
  ctx.lineTo(25.4, -50.8);
  ctx.lineTo(27.4, -48.9);
  ctx.lineTo(25.3, -47.9);
  ctx.bezierCurveTo(26.1, -46.8, 25.6, -45.6, 24.4, -44.8);
  ctx.bezierCurveTo(23.4, -43.6, 21.4, -43.4, 19.8, -44.2);
  ctx.bezierCurveTo(17.4, -45.6, 15.6, -48.4, 14.2, -51.4);
  ctx.closePath();
  ctx.fill();
  // 下颌一点暗，把侧脸托出来
  ctx.strokeStyle = 'rgba(150,116,88,0.34)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(24.8, -45);
  ctx.quadraticCurveTo(22.6, -43.6, 20, -44.4);
  ctx.stroke();

  // 额前碎发压住发际线
  ctx.fillStyle = '#0e1818';
  ctx.beginPath();
  ctx.moveTo(12.6, -55.8);
  ctx.bezierCurveTo(17.4, -57.2, 21.8, -56.4, 23.4, -54.6);
  ctx.bezierCurveTo(20.4, -54.6, 17.6, -53.6, 15.4, -52.4);
  ctx.bezierCurveTo(14.2, -53.6, 13.2, -54.6, 12.6, -55.8);
  ctx.closePath();
  ctx.fill();

  // 发髻
  ctx.beginPath();
  ctx.arc(11.4, -57.2, 3.1, 0, TAU);
  ctx.fill();
  // 玉簪
  ctx.strokeStyle = 'rgba(214,236,220,0.72)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(9.2, -58.2);
  ctx.lineTo(14.4, -55.8);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(232,201,138,0.45)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(9.8, -57.8);
  ctx.lineTo(13.8, -56);
  ctx.stroke();

  // 眉眼与唇
  ctx.strokeStyle = 'rgba(30,24,20,0.72)';
  ctx.lineWidth = 1.1;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(22.4, -51.4);
  ctx.lineTo(24.4, -51.2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(28,22,18,0.85)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(22.8, -49.8);
  ctx.lineTo(24.4, -49.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(170,96,80,0.55)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(24.4, -46.2);
  ctx.lineTo(25.2, -46.4);
  ctx.stroke();

  // 马尾：两缕，一粗一细
  const pw = Math.sin(t * 3.1) * 3.5;
  ctx.strokeStyle = 'rgba(14,24,24,0.95)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(10.4, -53.4);
  ctx.bezierCurveTo(-6, -58 + pw, -26, -50 - pw, -46, -55 + pw);
  ctx.bezierCurveTo(-56, -58, -64, -53, -72, -55 + pw * 0.6);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(48,66,58,0.5)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(10, -51.8);
  ctx.bezierCurveTo(-6, -55 + pw, -24, -47 - pw, -42, -51 + pw);
  ctx.stroke();

  // 发带：一根长一点，一根短一点，都带弧
  ctx.strokeStyle = 'rgba(198,88,72,0.82)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(10, -54.4);
  ctx.bezierCurveTo(-8, -48 + pw, -28, -45 - pw, -50, -47 + pw);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214,110,88,0.38)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(10, -52.6);
  ctx.bezierCurveTo(-8, -44 + pw, -30, -40 - pw, -54, -42 + pw);
  ctx.stroke();

  /* ------------------------------ 轮廓光 ------------------------------ */
  // 月光在右上：发顶、肩、前臂一线暖边
  ctx.strokeStyle = 'rgba(255,238,200,0.6)';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(23.8, -54.2);
  ctx.bezierCurveTo(22.6, -57.4, 17.6, -58.6, 13, -56.4);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,242,208,0.34)';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(18.6, -37.4);
  ctx.quadraticCurveTo(26, -36, 31.4, -31.6);
  ctx.stroke();
  // 背侧冷边
  ctx.strokeStyle = 'rgba(150,220,205,0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(5.4, -36.6);
  ctx.bezierCurveTo(2.4, -28, 2.6, -20, 6, -13.4);
  ctx.stroke();
  // 剑脊冷光
  ctx.strokeStyle = 'rgba(198,236,226,0.25)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(18, 15.2);
  ctx.lineTo(86, 15.6);
  ctx.stroke();

  // 剑锋星点
  const tw = 0.5 + 0.5 * Math.sin(t * 5.2);
  ctx.fillStyle = `rgba(255,250,226,${(0.4 + tw * 0.4).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(112, 1.6, 1.3, 0, TAU);
  ctx.fill();
  ctx.fillStyle = `rgba(255,244,200,${(0.18 + tw * 0.22).toFixed(3)})`;
  ctx.beginPath();
  ctx.arc(104, -3 + tw * 1.6, 0.8, 0, TAU);
  ctx.fill();

  ctx.restore();
}
