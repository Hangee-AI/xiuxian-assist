import io
p = r'C:/Users/18007/Documents/deepseek-harness/default-workspace/lingxu/src/realm3d.js'
s = io.open(p, encoding='utf-8').read()

s = s.replace("import { addWolf } from './realm-wolf.js';",
"import { addWolf } from './realm-wolf.js';\nimport { createSense } from './realm-sense.js';")

# 创建 sense（妖狼加载后注册目标）
s = s.replace("let wolfApi = null;", "let wolfApi = null;\nlet sense = null;")

# tick 接入
s = s.replace("  env.tick(dt, t, camera);\n  if (wolfApi) wolfApi.tick(dt, t);",
"""  env.tick(dt, t, camera);
  if (wolfApi) wolfApi.tick(dt, t);
  if (sense) {
    sense.tick(dt, t);
    const fogOn = sense.inFog;
    // 雾区：雾密度拉高、门口天光变暗
    const targetD = fogOn ? 0.085 : 0.0105;
    scene.fog.density += (targetD - scene.fog.density) * (1 - Math.pow(0.2, dt));
    document.body.classList.toggle('in-fog', fogOn);
  }""")

# F 键：先灵识
s = s.replace("""  if (e.code === 'KeyF') {
    pulse();
    if (wolfApi && wolfApi.group && wolfApi.group.position.distanceTo(player.position) < 8) wolfApi.scare();
  }""",
"""  if (e.code === 'KeyF') {
    pulse();
    if (sense) sense.pulse();
    if (wolfApi && wolfApi.group && wolfApi.group.position.distanceTo(player.position) < 8) wolfApi.scare();
  }""")

# boot：建立雾区与可感知目标
s = s.replace("  setProgress(1, '');",
"""  sense = createSense({ THREE, scene, player, toast });
  // 两片雾区：北侧门洞前、西侧廊下
  sense.addZone(new THREE.Vector3(0, 0, -6.5), 7.4);
  sense.addZone(new THREE.Vector3(-11.5, 0, 4.5), 6.2);
  if (wolfApi && wolfApi.group) sense.addTarget(wolfApi.group, 0xff3a2a);
  for (const a of anchors) sense.addTarget(a.group, 0xffd27a);

  setProgress(1, '');""")

io.open(p, 'w', encoding='utf-8').write(s)
print('sense wired')

# HTML: 雾区遮罩 + 神识提示
p2 = r'C:/Users/18007/Documents/deepseek-harness/default-workspace/lingxu/realm.html'
h = io.open(p2, encoding='utf-8').read()
if 'in-fog' not in h:
    h = h.replace("  #vignette { transition: background .18s; }",
"""  #vignette { transition: background .18s; }

  #fog-layer { position: fixed; inset: 0; pointer-events: none; opacity: 0; transition: opacity .6s;
    background:
      radial-gradient(80% 60% at 50% 60%, rgba(150,170,190,.16), transparent 70%),
      radial-gradient(60% 50% at 20% 40%, rgba(160,180,200,.12), transparent 70%),
      radial-gradient(70% 55% at 80% 45%, rgba(150,170,195,.12), transparent 72%);
    backdrop-filter: blur(1.2px); }
  body.in-fog #fog-layer { opacity: 1; }
  body.in-fog #vignette { background:
    radial-gradient(100% 80% at 50% 45%, rgba(10,16,22,.2) 20%, rgba(4,7,10,.72) 80%, rgba(2,4,6,.9) 100%); }""")
    h = h.replace("  <div id=\"hint\">按 E · 拾取</div>",
"  <div id=\"fog-layer\"></div>\n  <div id=\"hint\">按 E · 拾取</div>")
    io.open(p2, 'w', encoding='utf-8').write(h)
print('html fog layer')
