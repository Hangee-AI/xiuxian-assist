# 06 · 大环境生成（Aholo World / SpatialGen）完整跑法

> 这一篇只讲「怎么把"环境"生成出来、怎么接进 Demo」。
> 小物件（山门、丹炉…）走 [05-props-playbook.md](05-props-playbook.md)。

---

## 一、它到底是什么

Aholo World 是平台里的**世界生成 / 3DGS 重建**能力，和 Lux3D（生成单个物体）是两套东西：

| | Lux3D | Aholo World |
|---|---|---|
| 输入 | 文字 / 图片 | 文字描述，或 20 张以上照片、视频 |
| 输出 | 单个 `.glb` 模型 | 一个**空间**：3DGS 泼溅（`.ply` / `.spz`）+ **全景图** `.jpg` |
| 在本作里的用途 | 五件小物件 | 整张地图 / 秘境 |

我们用的是「世界生成」这一路（`scene: ai_gen`）：一段文字 → 一个空间。

---

## 二、跑一次要多久、是什么流程

```
提交任务 → PENDING → RUNNING → SUCCEEDED → 下载 pano / ply / spz
         （我自己实测：约 6–12 分钟）
```

命令只有三条（不用改代码）：

```powershell
# 看历史任务 / 验证 Key
node scripts/gen-world.mjs list

# 提交一次生成（参数是提示词文件）
node scripts/gen-world.mjs world docs/prompts/world-a2.txt

# 查某个任务
node scripts/gen-world.mjs show <worldId>
```

Key 的读取顺序：
`AHOLO_API_KEY` 环境变量 → `C:\古风\apikey.txt` → 项目根 `.aholo-key` / `apikey.txt`。
**别把 Key 提交到 GitHub**（`.gitignore` 已经挡了 `.aholo-key`）。

---

## 三、产物在哪

```
public/assets/world/<worldId>/
  <worldId>-pano.jpg     ← 全景图（最重要，先用这个）
  <worldId>.ply          ← 3DGS 原始点云（20 MB 级）
  <worldId>.spz          ← 压缩后的 3DGS（5 MB 级，做 splat 渲染用这个）
  info.json              ← 任务信息（含 upAxis，Z 表示 3DGS 坐标系）
```

`upAxis: "Z"` 的意思是：3DGS 数据是 Z 轴朝上。以后接泼溅渲染器时要绕 X 轴转 -90°。

---

## 四、接进场景：只改一行

打开 [../assets/manifest.js](../assets/manifest.js)：

```js
world: {
  pano: 'world/3FO4K4RLFN2C/3FO4K4RLFN2C-pano.jpg',
  background: true,
},
```

然后双击 **`启动预览.cmd`**。

会发生什么（代码在 `src/scene.js` 的 `loadWorldPano()`）：

1. 全景图被载入成**天空盒**（等距柱状投影，`EquirectangularReflectionMapping`）；
2. 程序化的大环境（地面、远山、浮岛、崖体、楼阁）**自动隐藏**——不然会挡住真实环境；
3. 雾变淡，五个节点的光柱、标签、法阵环保留。

也就是说：**背景换成你生成的世界，玩法一点不变。**

---

## 五、写提示词的规则（这条很重要）

我实测踩了两个坑：

**① 提示词太长 / 太"玄"，会被内容审核拦掉。**

长版提示词（含"法坛""灵核""法阵"等词）直接返回：

```
AholoError: sensitive information
HTTP 403 · status PERMISSION_DENIED · bizCode 12002
```

这不是 Key 无效、也不是没权限，是**内容审核**。把提示词改成：

- 更短（100–200 字就够）
- 更**具体、写实**（说清楚"多大、什么材质、什么光线"）
- 少用玄学词（法阵、灵核、渡劫这种，审核模型容易误判）

之后 `world-a2.txt` 一次过审。

**② 它不认"构图指令"里的抽象词。**
写"电影感、广角深纵深"这类是有效的；写"仙气飘飘、意境悠远"基本无效——模型会自己发挥。

推荐的写法结构（照 `docs/prompts/world-a2.txt` 抄）：

```
<主体：多大、什么形状、什么材质>
<周边：三面是什么、上下是什么>
<细节：建筑/植被/水，具体到构件名（青瓦飞檐、朱红立柱、纸灯笼）>
<光线：时间、光源方向、冷暖对比>
<风格：写实/电影感/广角深纵深>
<负面：不要现代建筑，不要文字>
```

---

## 六、3DGS 泼溅（可选，进阶）

现在的做法是**用全景图当背景**——够用、稳、体积小（1 MB 级）。

想更进一步（真的能"走进去"、有视差），要接泼溅渲染器，把 `.spz` 加载进来：

```js
import { SplatMesh } from 'https://esm.sh/@sparkjsdev/spark';  // 或 mkkellogg/GaussianSplats3D
const splat = new SplatMesh({ url: './assets/world/<worldId>/<worldId>.spz' });
splat.rotation.x = -Math.PI / 2;   // upAxis=Z → 转成 Y 朝上
scene.add(splat);
```

代价：体积从 1 MB 变 5–20 MB，手机端要实测；而且要和五个节点的位置重新对齐（尺度不一样）。
**建议：比赛交作品前先不做，把全景图版做扎实；有余力再加。**

---

## 七、出问题对照表

| 现象 | 原因 | 怎么办 |
|---|---|---|
| `sensitive information` / 403 / 12002 | 提示词被内容审核拦了 | 改短、改具体、去玄学词 |
| `PENDING` 卡很久 | 排队 | 等，别重复提交（重复会扣积分） |
| `FAILED` / `TIMEOUT` | 生成失败 | 换提示词重试一次；还失败就是平台问题 |
| 背景不出现，还是夜空 | manifest 路径错 / 文件没放对 | 确认 `public/assets/world/.../xxx-pano.jpg` 存在，路径**不带** `public/` |
| 背景出现了但被山挡住 | 老版本代码 | 重新 `启动预览.cmd`（新版会自动隐藏程序化环境） |
| 全景图上下颠倒 | 相机仰角 | 调 `moonDir`/相机；pano 本身是标准等距柱状，不用动 |

---

## 八、积分提醒

每提交一次生成任务都会**消耗账号积分**，而且失败/重跑也算。
所以流程是：**先用短提示词跑 1 次看效果 → 满意再定稿 → 别反复重跑。**
