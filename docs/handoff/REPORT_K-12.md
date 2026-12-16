# REPORT_K-12 · BGM 与音效

> 分支：`deliver/K-12`（基于 `deliver/K-11` @ `f680d53`）。
> 卡内文件：`src/bgm.js`、`src/scenes.js`；**卡外文件 `src/audio.js` 已单独拆成一个 commit**（`feat(K-12): 音效 voice 上限（卡外，待 lead 批）`，见 §7）。`src/main.js`、`scenes.html` 未改。
> 未碰 `src/life.js`、`src/data_*`、构建/发布脚本；未跑 vite/build/release；只推本分支。

## 给 lead 的短版

- **同一首不重放**：场景切换是整页跳转，原来每次 `new Audio()` 都从 0 开始。现在把「曲目 + 进度」写进 `sessionStorage['lingxu.bgm.v1']`（每 2s 一次 + `pagehide` 一次），回来按原进度接上：实测 `at 5.5 → 6.6`、`track` 不变、`attached` 仍 1 条。设置里再点同一首（`setPick` 同曲）直接返回，`at 1.6 → 2.8`、`attachedDelta 0`。
- **换曲是真的交叉淡入淡出**：文件曲全部改走一条 WebAudio 总线（`MediaElementSource → 每曲增益 → musicBus → AnalyserNode → destination`），换曲 0.7s 出 / 0.9s 入。采样里两首同时在响：`bgm-1 0.504→0`、`bgm-2 0.065→0.595`，AnalyserNode 的 rms 先落到 0.0114 再回到 0.0188——不是「先停再放」。
- **切后台不叠音轨**：`visibilitychange` 只 `pause()` 当前这一条，回前台原样 `play()`；实测隐藏时 `playing 0`、回来 `playing 1`、`attachedDelta 0`，进度 `6.6 → 7.5` 继续。
- **同类音效封顶 3 条**：点击 / 翻牌 / 结算三组各自最多 3 条同时发声，第 4 条进来掐掉这一组最旧的一条（连同它配方里的所有振荡器）。连发 6 条：`peak.click = 3`、`dropped.click = 3`；翻牌同理；结算 12 条（good+bad）`dropped.settle = 9`。总线末尾加了一级 `DynamicsCompressor`（-8dB / 12:1），连点时分析器峰值 **0.11 / 0.11 / 0.275**，离 1.0 削顶很远。
- **静音与两档音量记忆**：全部落在现有 `lingxu.settings.v1`（`sound / volume / musicVolume / sfxVolume`）。从设置面板真点：`musicVolume 100→0→25`、`sfxVolume 100→0`、`volume 70→25`、`sound on→off`，刷新后原样保留、`audioLevels()` 三档归 0、BGM 不起声；把 `sound` 打开后一次交互就接回原曲（`at 8.0`、增益 0.397 淡入）。
- **三档视口**：1024×536 / 390×844 / 1280×800 各跑「切场景 → 连点 12 下 → 静音刷新」，`pageerror 0 / console.error 0 / HTTP≥400 = 0`，连点后 `playing` 仍为 1，静音刷新后 `playing 0`。
- **自检**：`node --check` 全通过；`test-ledger` **169 PASS / 0 FAIL**；`test-save` **15 PASS / 0 FAIL**；`validate-content` **ERROR 0 / WARN 2**；`sim-events 40` **64.0 次/年、60 种事件**。
- **听感**：本机是 headless + 测试用正弦占位 mp3，**只做了代码 / 分析器验证，听感待真机**。
- **想请 lead 定**：见 §7（`src/audio.js` 越界、切后台暂停策略、音频行仍写「下一次进场生效」的旧文案）。

---

## 1. 场景切换不重启、同曲不重放

量测方式：headless Chrome 157 + CDP，真实 `pointerdown` 解锁音频，测试站把仓库 `assets/voice/bgm/*.mp3` 换成 30s 正弦占位（220–880Hz），`node server.mjs` 支持 Range（否则 Chrome 无法 seek，会把 currentTime 冲回 0）。

| 动作 | track | 元素进度 at | 现役 source 数 | 结论 |
|---|---|---|---|---|
| 首启（点一下后） | `bgm-1` | 1.6 | 1 | 首交互前不出声 |
| 同曲 `setPick('0')` 前后 | `bgm-1` → `bgm-1` | 1.6 → **2.8** | 1 → 1 | 不重建、不重放 |
| 切场景（整页重载）前 | `bgm-2` | 5.5 | 1 | — |
| 切场景后（点一下） | `bgm-2` | **6.6** | 1 | 接着放 |
| 进后台 | `bgm-2` | 6.6（paused） | 1 | 只暂停 |
| 回前台 | `bgm-2` | **7.5** | 1（`attachedDelta 0`） | 原轨续放 |

```
SCENE {"resumed":true,"before":[{"name":"bgm-2","paused":false,"at":5.5,"gain":0.595}],
       "after":[{"name":"bgm-2","paused":false,"at":6.6,"gain":0.595}],
       "seek":[{"want":5.5,"ready":4,"dur":30,"applied":true}]}
VIS   {"hidden":[{"name":"bgm-2","paused":true,"at":6.6,"gain":0.595}],
       "back":[{"name":"bgm-2","paused":false,"at":7.5,"gain":0.595}],"delta":0}
```

- 机制：`start()` 先读 `sessionStorage`；随机模式沿用上一页那首，指定曲目以设置为准。进度在 `playing` 事件后再 seek（`play()` 刚 resolve 时改 `currentTime` 会被 Chrome 冲掉），另留 400ms 兜底；太靠片尾（`duration - 1.5` 内）就从头上放。
- 换下来的旧曲在淡出结束后 `retire()`：`pause` + 断开增益与 source + 移出池子，不会越换越多条挂在 destination 上。
- 合成古琴回退路径不受影响：没有 `AudioContext` 时仍走原来的 `element.volume` 淡变。

## 2. 换曲交叉淡入淡出（0.7s / 0.9s）

`setPick('1')` 后每 100ms 采一次（`gain` 是每条曲子的总线增益，`rms` 是 `AnalyserNode` 的时域均方根）：

| t(ms) | rms | 在响的曲目 : 增益 |
|---|---|---|
| 101 | 0.0166 | `bgm-1:0.504` + `bgm-2:0.065` |
| 301 | 0.0123 | `bgm-1:0.333` + `bgm-2:0.198` |
| 501 | 0.0116 | `bgm-1:0.163` + `bgm-2:0.330` |
| 700 | 0.0136 | `bgm-1:0` + `bgm-2:0.462` |
| 900 | 0.0177 | `bgm-2:0.595` |
| 1501 | 0.0186 | `bgm-2:0.595` |

- 两首重叠 0.7s，旧曲 0.7s 线性到 0、新曲 0.9s 线性到目标；`rms` 的凹谷（0.0186 → 0.0114 → 0.0188）就是两首 220Hz/330Hz 相位叠加的结果，证明「淡」发生在输出上，不只是改了一个变量。
- 斗法 / 日常互切同样 0.7s / 0.7s；结束语让位 0.9s 出、0.9s 入。

## 3. 同类音效封顶 3 条 + 不爆音

分组：`click`（click/open）、`flip`（page/archive/thread/seal）、`settle`（good/bad/coin/wound/ascend/omen/bell/fog/thunder）。一次 `sfx()` 算一条，`good` 这种双音仍算一条。

连发（全部 `force=true`，绕开 110ms 节流，模拟最快的连点）：

```
SFX {"limit":3,
 "click":{"live":3,"peak":3,"dropped":3,"peakAmp":0.11},
 "flip" :{"live":3,"peak":3,"dropped":3,"peakAmp":0.11},
 "settle":{"live":3,"peak":3,"dropped":9,"peakAmp":0.275}}
```

- 6 条点击 → 峰值 3、丢 3；12 条结算（good×6 + bad×6）→ 丢 9。`live` 始终 ≤ 3。
- 峰值来自限制器之后的 `AnalyserNode`：0.11 / 0.11 / 0.275，均 < 1.0，没有削顶。
- 未分组的音效（斗法刀风、环境底噪等）不受 3 条上限约束，仍只受限制器保护——它们本来就是按「一次打斗层」设计的。

## 4. 静音 / 两档音量持久化（从设置面板真点）

| 操作 | 存档 `lingxu.settings.v1` | `audioLevels()` | BGM |
|---|---|---|---|
| 音乐 100→0→25 | `musicVolume:25` | music 0.25×master | 增益随档位 |
| 音效 100→0 | `sfxVolume:0` | sfx 0 | — |
| 总音量 70→25 | `volume:25` | master 0.25 | — |
| 音效开关 on→off | `sound:false` | master/music/sfx 全 0 | `playing 1 / gain 0 / rms 0`（保持进度，不销毁） |
| **刷新后** | `sound:false, volume:25, musicVolume:25, sfxVolume:0` | 全 0 | 不起声（首次交互也不起） |
| 打开音效 + 恢复音量 | 100/100/70 | 0.7 | `playing 1`，`at 8.0`、增益 0.397 正在淡入 |

- 首次交互前不自动播放：`kickBgm` 只在第一次 `pointerdown/keydown` 后调 `start()`；新增 `subscribeAudioSettings` 监听，若进场时音乐为 0、后来在设置里把音量调上来，同一次点击就把曲子接上，不用等下一次点屏幕。
- 静音只把总线压到 0，不 `stop()`，所以取消静音能接着原进度，而不是重头。

## 5. 三档视口（切场景 / 连点 12 下 / 静音刷新）

| 视口 | 切场景后曲目 | 连点后 playing | 静音刷新后 playing | pageerror | console.error | HTTP≥400 |
|---|---|---|---|---|---|---|
| 1024×536 | `bgm-2` | 1 | 0 | 0 | 0 | 0 |
| 390×844 | `bgm-2` | 1 | 0 | 0 | 0 | 0 |
| 1280×800 | `bgm-2` | 1 | 0 | 0 | 0 | 0 |

截图（命簿 → 设置 → 音频区）在 `docs/handoff/artifacts/K-12/`：`audio-1024x536.png`、`audio-390x844.png`、`audio-1280x800.png`。

## 6. 改动表

| 文件 | 位置 | 改动 |
|---|---|---|
| `src/bgm.js` | 文件头注释 | 补「跨页续放 / 切后台只暂停 / WebAudio 总线」三条约定 |
| `src/bgm.js` | L36–50 | 新增 `actx / musicBus / analyser / sourceOf / gainOf / fadeOf / attached / pool / SESSION_KEY` |
| `src/bgm.js` | L236–283 | `ensureGraph()` / `attach()` / `currentGain()`；`mkAudio` 建元素时挂总线并入池 |
| `src/bgm.js` | L299–360 | `fadeTo()` 改为增益线性包络（无总线时退回 `element.volume`）；新增 `retire()` / `silent()` |
| `src/bgm.js` | L363–407 | `readSession / saveSession / seekTo`（等 `playing` 再 seek） |
| `src/bgm.js` | L455–470 | 随机换曲 0.7s 出 / 0.9s 入，淡出结束 `retire` |
| `src/bgm.js` | L499–535 | `start()` 读会话续放；指定曲目优先 |
| `src/bgm.js` | L544–586 | 斗法互切 0.7s / 0.7s；结束语 0.9s / 0.9s |
| `src/bgm.js` | L587–600 | `setPick` 0.7s / 0.9s + `saveSession` |
| `src/bgm.js` | L617–700 | `stop()` 清池；`visibilitychange` 只暂停/恢复同一条；2s 落盘；`savePosition()` / `debugState()` |
| `src/audio.js` | L19–21、L63–80 | 总线末尾加 `DynamicsCompressor`（-8dB/12:1）+ 限制器后 `AnalyserNode` |
| `src/audio.js` | L123–160 | `tone/noise` 登记可掐断的 voice（`hold`） |
| `src/audio.js` | L160–221 | `GROUP_LIMIT=3`、分组表、`claim()` 丢最旧、`audioDebug()`（含 `peakAmp`） |
| `src/audio.js` | L531–555 | `sfx()` 每次调用聚成一条 voice，超限整条掐掉 |
| `src/scenes.js` | L187 | 引入 `subscribeAudioSettings` |
| `src/scenes.js` | L9482–9488 | 音量从 0 调上来时补起 BGM；`pagehide` 落盘进度 |

## 7. 残留 / 想请 lead 定

1. **越界文件 `src/audio.js`（已单独拆 commit，待 lead 批）**：卡里只列了 `bgm.js / main.js / scenes.js / scenes.html`，但「同类音效最多 3 条、超出丢最旧」必须能拿到正在响的 voice 才能掐断，只有 `audio.js` 有。本分支拆成两个 commit：
   - **卡内**：`bgm.js` + `scenes.js`（跨场景续放、交叉淡入淡出、切后台不叠轨、音量记忆、`pagehide` 落盘）；
   - **卡外**：`src/audio.js`（`feat(K-12): 音效 voice 上限（卡外，待 lead 批）`）——voice 分组上限 3 + 丢最旧 + 总线限幅 + `audioDebug()`。

   **若 lead 不批这个 commit**：`git revert` 卡外那一笔后，BGM 三条验收（同曲不重放 / 交叉淡变 / 切后台不叠轨）与静音音量记忆全部保留；音效只剩原有的 110ms 节流 + 大喊时的总线限幅（限幅也在卡外那笔里），**做不到「同类同时最多 3 条、超出丢弃最旧」**，要求 2 需要降级或由 lead 另批文件。未碰任何音色配方（`SOUND` 表一行未改）。
2. **切后台策略**：现在隐藏标签页会暂停 BGM，回前台续放。若希望「后台也继续放」，改一行即可，但会与「不要在 `visibilitychange` 后叠一条新音轨」的验收口径一起重测。
3. **设置页旧文案**：音频行仍写「设置已保存，下一次进场生效」，实际是即时生效（`audio-bus` 事件已同步）。这句是原有文案，K-12 没改；要不要顺手改，请 lead 定。
4. **图鉴预取 404**：打开「图鉴」会预取 `assets/pano/*` 里一批仓库内不存在的图（gallery-data 的历史条目），harness 下是 404。与 K-12 无关，未处理。
5. **听感**：headless 无声卡、测试用正弦占位，只做了代码与 `AnalyserNode` 验证；真实曲库的响度平衡、0.9s 淡入是否够快，**待真机**。

## 8. 回滚

- 卡外那笔单独回滚：`git revert <卡外 commit>`（只撤 `src/audio.js`，BGM 与音量记忆不受影响；音效回到「节流 + 无上限」，见 §7）。
- 整体回滚：按顺序 revert 两个 commit 即可（`src/audio.js` 与 `bgm.js/scenes.js` 互不牵连）。
- 只回滚 BGM：删 `src/bgm.js` 的 WebAudio 总线与会话续放，`fadeTo` 会自然走 `element.volume` 老路。
- 只回滚音效上限：把 `src/audio.js` 的 `GROUP_LIMIT` 调大（如 99）即可等价关闭，不必删代码。

## 9. 需实机确认

- 真机（有扬声器）上 0.7s/0.9s 交叉是否有「两首同时清楚可闻」的怪异感；必要时把重叠压到 0.5s。
- iOS Safari：`MediaElementSource` + 静音开关的行为、以及 `sessionStorage` 在整页跳转后的留存。
- 连续快速点击真实按钮（不是脚本 `sfx()`）时，110ms 节流与 3 条上限叠加后的手感。

## 10. 自检原始输出

```
$ for f in src/*.js; do node --check "$f"; done
（无输出，全部通过）

$ node scripts/test-ledger.mjs | tail -1
===== 169 PASS / 0 FAIL =====

$ node scripts/test-save.mjs | tail -1
===== 15 PASS / 0 FAIL =====

$ node scripts/validate-content.mjs | tail -2
汇总：ERROR 0 · WARN 2
全绿：内容校验通过（退出码 0）

$ node scripts/sim-events.mjs 40 | tail -2
一生 80 年平均 0.80 次/年，共 64.0 次
事件种类 60，最多：mt_calamity×760 o_pick×480 goal_pick×480 mt_strife×280 s07_stele×40 s09_seventh×40
```
