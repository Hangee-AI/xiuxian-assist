# 《灵墟》v1.0.0-rc.1 试玩包 · 启动说明

> 包名：`lingxu-1.0.0-rc2-playable.zip`（解压目录 `lingxu-1.0.0-rc2-playable/`）
> 构建基线：`lingxu/integration@746dfc6`（LX-INT27，W7 全部 46 张卡 + 补给卡已合，含 W7-CX / W7-SS；版本 `1.0.0-rc.1`）
> 用途：5 人首轮真人试玩（15 分钟场）的离线包；线上地址 <https://xiuxian1-a10.pages.dev/> 仍为 0.4.0，未发布 rc.1，本轮以离线包为准。
> 隐私与授权：本包仅供内部试玩，不要转发放到公开网盘；真实姓名、手机号、社交账号不要写进反馈表。

---

## 1. 解压

把 `lingxu-1.0.0-rc2-playable.zip` 解压到任意**没有中文和空格的短路径**（例如 `D:\lingxu-1.0.0-rc2-playable` 或 `~/lingxu-1.0.0-rc2-playable`）：

- Windows：右键压缩包 →「全部解压缩」，或在 PowerShell 运行：`Expand-Archive .\lingxu-1.0.0-rc2-playable.zip -DestinationPath .`
- macOS / Linux：`unzip lingxu-1.0.0-rc2-playable.zip`

解压后的目录结构：

```text
lingxu-1.0.0-rc2-playable/
  START.md               本文件
  OFFLINE.md             离线说明、已知限制、AI 披露、口径与授权状态
  FEEDBACK.md            玩家反馈表
  feedback-template.csv  5 行空白回收模板（P01–P05，状态 BLOCKED）
  start.py / start.bat   本机静态服务器（只用 Python 3 标准库）
  dist/                  静态运行文件（224 个文件；index.html / scenes.html / assets/ ...）
```

---

## 2. 启动（主持人操作）

进入解压出来的 `lingxu-1.0.0-rc2-playable/` 目录，运行：

```bash
python3 start.py
```

- 脚本会监听 `127.0.0.1:4173` 并尝试自动打开浏览器；页面地址是 <http://127.0.0.1:4173/>。
- Windows 没有 `python3` 命令时，双击 `start.bat`（会尝试 `py -3 start.py` 或 `python start.py`）。
- 端口被占用时：`python3 start.py --port 4174`（注意：换端口 = 换浏览器源，旧存档不会跟过去）。
- 不想自动开浏览器：`python3 start.py --no-open`。
- 不想用脚本时，也可以进入 `dist/` 目录运行 `python3 -m http.server 8080`，再打开 <http://127.0.0.1:8080/>。

> **不要直接双击 `dist/index.html`。** 游戏由多个页面与 ES Module 组成，`file://` 会限制模块、`fetch()`、`localStorage` 与 Service Worker，容易白屏或裂图。必须通过本机 HTTP 服务打开。

---

## 3. 怎么玩（第一屏到主线）

1. 标题页应显示 **`v1.0.0-rc.1 · 存档只留本机`**；点 **启航** 开始新一世（会先播约 12 秒序章，可按 Esc 跳过）。
2. 按引导完成序章与首局（选身份、填名字、落第一笔），进入第一张事件卡（出身卡「你从哪儿来」）。
3. 首卡结算后弹出命格翻牌（发牌 → 翻面 → 选定）；定下后去广场测灵根，进入舆图。
4. 进入舆图后，底栏是年度行动；点 **行动卡 · 三张** 可打开年度行动卡（收益 / 风险 / 耗时）与确认页。
5. 道行到本境上限后，去洞府 **破境**；破境会播放演出（可点击 / 空格 / Esc 跳过）。
6. 存档只在本机浏览器 `localStorage`（主键 `lingxu.save.v1`）；清站点数据或换端口会新开一档。

---

## 4. 反馈与收尾

- 试完请填 `FEEDBACK.md`，或把 `feedback-template.csv` 对应编号行交回主持人。
- 反馈只用于内部改进，不用于宣传，不提供给第三方。
- 录屏/截图/录音只在另行签字同意时进行；不同意也可参加，只做文字记录。
- 结束后 7 天内可用玩家编号联系主持人要求删除原话或录屏。
- 主持人脚本、观察表、回收模板在仓库 `docs/packaging/P-21-v3/`，不发给玩家。

---

## 5. 排障

- **页面空白 / 404**：确认是在 `lingxu-1.0.0-rc2-playable/` 目录运行 `start.py`，访问地址是 `http://127.0.0.1:4173/`，不是 `file://`。
- **端口被占用**：`python3 start.py --port 4174`。
- **没有声音**：先点击页面一次（浏览器要求真实手势后才启用 WebAudio）；检查系统/标签页静音与游戏内「设置 → 音效音量 / 静音」。
- **版本号不是 `v1.0.0-rc.1`**：先停测并联系 lead，不要混样本；可用 `deliver/W7-GATE/manifest.json` 的 sha256 核对压缩包。
- 更多离线说明、浏览器要求与已知限制见 `OFFLINE.md`。
