# K-19R dist 体积清单（最大可构部分构建）

- 基线：`lingxu/integration @ 46e25cf`
- 构建方式：`vite build` + 成功的 7 个构建脚本（`build-pixelfx` / `build-abyss` / `build-secret-realm` / `build-shijing` / `build-yujian` / `build-petal2d` / `build-viewer-test`）；`build-backhill` / `build-petal3d` / `build-standalone` 失败（见 REPORT_K-19R §2）
- **总大小：56,751,391 字节（54.12 MiB）· 文件数：66**
- **图片：30 个 / 27,174,551 字节（25.92 MiB）**；全部为 H-03 的 `assets/scenes/*-v3.{png,jpg}`，代码零引用
- **gzip：全量 34,408,760 字节（32.81 MiB）；文本（html/js/css/json，36 文件）7,264,340 字节（6.93 MiB）**
- 对照 ≤400MB 门禁：当前数字 54.12 MiB 远低于门禁；**但这是缺素材的残缺包，不代表完整发布包体积**
- 纯 `vite build` 阶段：33 文件 / 27,276,553 字节（26.01 MiB，其中图片 25.92 MiB）/ gzip 25.91 MiB

## 最大单文件 Top 10

| 字节 | MiB | 路径 |
|---:|---:|---|
| 4,439,732 | 4.23 | `scenes.js` |
| 3,973,654 | 3.79 | `pano.js` |
| 3,088,249 | 2.95 | `shijing.js` |
| 2,989,609 | 2.85 | `walk.js` |
| 2,942,671 | 2.81 | `viewer.js` |
| 2,166,315 | 2.07 | `assets/scenes/keyart-v3-a.png` |
| 2,155,462 | 2.06 | `assets/scenes/keyart-v3-b.png` |
| 2,120,519 | 2.02 | `assets/scenes/keyart-v3-c.png` |
| 1,750,867 | 1.67 | `secret-realm.js` |
| 1,579,694 | 1.51 | `petal3d.js` |

## 按扩展名

| 扩展名 | 文件数 | 字节 | MiB |
|---|---:|---:|---:|
| .js | 20 | 27,433,267 | 26.16 |
| .png | 15 | 22,413,620 | 21.38 |
| .jpg | 15 | 4,760,931 | 4.54 |
| .html | 14 | 2,100,512 | 2.00 |
| .css | 2 | 43,061 | 0.04 |

## 按顶层目录

| 目录 | 文件数 | 字节 | MiB |
|---|---:|---:|---:|
| `.` | 33 | 29,491,421 | 28.13 |
| `assets` | 32 | 27,259,659 | 26.00 |
| `src` | 1 | 311 | 0.00 |

完整 66 文件大小+sha256 见 `dist-sizes.json` / `dist-file-list.txt` / `dist-sha256.txt`。
