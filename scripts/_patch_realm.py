import io, re
p = r'C:/Users/18007/Documents/deepseek-harness/default-workspace/lingxu/src/realm3d.js'
s = io.open(p, encoding='utf-8').read()

# 1) import
s = s.replace("import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';",
"import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';\nimport { addEnvironment } from './realm-env.js';\nimport { addWolf } from './realm-wolf.js';")

# 2) 环境（在门与世界搭完之后、光照之前插）
s = s.replace("/* ------------------------------ 光照 ------------------------------ */",
"""/* ------------------------------ 环境细节 ------------------------------ */
const env = addEnvironment({ THREE, scene, ROOM, wallTex, gateZ });

/* ------------------------------ 光照 ------------------------------ */""")

# 3) 妖狼（loader 声明之后）
s = s.replace("const loader = new GLTFLoader();",
"""const loader = new GLTFLoader();
let wolfApi = null;""")

# 4) tick 接入
s = s.replace("  updateCamera(dt);\n  renderer.render(scene, camera);",
"""  env.tick(dt, t, camera);
  if (wolfApi) wolfApi.tick(dt, t);

  updateCamera(dt);
  renderer.render(scene, camera);""")

# 5) F 键驱散
s = s.replace("  if (e.code === 'KeyF') pulse();",
"""  if (e.code === 'KeyF') {
    pulse();
    if (wolfApi && wolfApi.group && wolfApi.group.position.distanceTo(player.position) < 8) wolfApi.scare();
  }""")

# 6) boot 里创建并加载
s = s.replace("  await loadHero();",
"""  await loadHero();
  wolfApi = addWolf({ THREE, scene, loader, ASSET_BASE, player, toast });
  setProgress(0.8, '雾里有什么在动…');
  await wolfApi.load();""")

io.open(p, 'w', encoding='utf-8').write(s)
print('wired')
