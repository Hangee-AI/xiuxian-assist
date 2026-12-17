# K-19U dist 体积清单

口径：`find dist -type f` 全量递归；gzip 为逐文件 `zlib.gzipSync(buf,{level:9})` 之和；图片 = jpg/jpeg/png/webp/gif/avif/svg。

## 汇总（K-19S → K-19U）

| 指标 | K-19S (bc73919) | K-19U (deliver/K-19U) | 差值 |
|---|---:|---:|---:|
| 文件数 | 65 | 149 | +84 |
| 总大小 | 56,340,320 B (53.73 MiB) | 61,060,006 B (58.23 MiB) | +4,719,686 B (+4.50 MiB) |
| gzip 合计 | 34,510,201 B (32.91 MiB) | 38,959,987 B (37.16 MiB) | +4,449,786 B (+4.24 MiB) |
| 图片文件 | 30 (25.92 MiB) | 114 (30.15 MiB) | +84 (+4.23 MiB) |

## 按扩展名（K-19U）

| 扩展名 | 文件数 | 大小 (B) | gzip (B) |
|---|---:|---:|---:|
| .js | 20 | 27,379,787 | 6,699,639 |
| .png | 24 | 22,652,439 | 22,644,618 |
| .jpg | 84 | 8,805,804 | 8,717,748 |
| .html | 13 | 2,014,520 | 728,326 |
| .webp | 6 | 158,474 | 158,647 |
| .css | 2 | 48,982 | 11,009 |

## 最大单文件 Top10（K-19U）

| # | 文件 | 大小 (B) | gzip (B) |
|---:|---|---:|---:|
| 1 | scenes.js | 4,541,001 | 1,025,437 |
| 2 | pano.js | 4,045,615 | 843,601 |
| 3 | shijing.js | 3,158,638 | 757,163 |
| 4 | walk.js | 2,989,609 | 745,470 |
| 5 | viewer.js | 2,942,671 | 733,107 |
| 6 | assets/scenes/keyart-v3-a.png | 2,166,315 | 2,166,833 |
| 7 | assets/scenes/keyart-v3-b.png | 2,155,462 | 2,156,020 |
| 8 | assets/scenes/keyart-v3-c.png | 2,120,519 | 2,120,950 |
| 9 | secret-realm.js | 1,750,866 | 341,517 |
| 10 | assets/scenes/zhen-v3.png | 1,570,020 | 1,570,423 |

## 增量归因（K-19S → K-19U）

- 新增 86 个文件 / 4,549,258 B：assets/npc/h04r 24 个（H-04W 立绘/图标，754,034 B）；assets/scenes/resp 60 个（H-03W 响应式场景派生图，3,688,132 B）；assets 根 2 个（vite 新 hash index JS/CSS，107,092 B）。
- 替换旧 hash：assets/index-DcE9WfCo.css、assets/index-SKYkHkDu.js。
- 体积变化最大的已存在文件：scenes.js +101270 B；pano.js +71950 B；shijing.js +70389 B；index.html +6312 B；scenes.html +5496 B；yujian.html +329 B。
- 说明：K-19S 基线 2ee0c4a 早于 H-03W/LX-INT3，所以 60 张 resp 场景图也计入本次增量，并非全由 LX-INT4 带来；LX-INT4 新增图片为 H-04W 的 24 张 h04r。
