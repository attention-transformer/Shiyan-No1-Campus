# 开发与复测

[返回首页](README.md)　·　[查看 23 处对照](docs/changes.md)　·　[下载 3.2.1 交付文件](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.2.1)

当前分支保留 3.2.1 校园源码、Sculta 工程、静态资源、模型对照画面和交付时的复测记录。[3.2.0](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.2.0) 与 [3.1.0](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.1.0) 仍可下载，更早版本在仓库中只保留对照画面。要直接体验，请从发行页下载 HTML 或完整离线包。源码中的 `index.html` 是构建模板。

## 生成与打开网页

使用 Node.js 24、npm 和 Python 3。依赖版本由 `package-lock.json` 固定，Three.js 为 0.180.0，esbuild 为 0.25.12。请在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
python -X utf8 qa/compare.py
python serve.py
```

- `npm run build` 在 `dist/` 中生成 **十堰一中·四季漫游 3.2.1.html**。可以直接双击。也可以通过 `CAMPUS_DIST` 指定漫游页的输出目录。
- `qa/compare.py` 从 `compare/frames/` 的现成模型画面和公开资料链接生成 **十堰一中·逐项对照.html**，仅用 Python 标准库。生成两个网页时请使用默认目录，并保留原文件名。
- `python serve.py` 仅在本机监听。浏览 [校园](http://127.0.0.1:8741/) 和 [对照](http://127.0.0.1:8741/compare)。端口冲突时可以运行 `python serve.py 8742` 并相应更换地址。按 `Ctrl+C` 停止服务。

## 定位到指定地点

将下列片段加在漫游页地址末尾。例子为 [从北门进校](http://127.0.0.1:8741/#walk=9) 和 [智苑池边](http://127.0.0.1:8741/#place=66)。表格最后两行使用对照页地址。

| 片段 | 用途 |
|---|---|
| `#place=28` 和 `#walk=9` | 从北门自由行走或自动下坡 |
| `#place=41` 和 `#walk=15` | 高三部鱼池与池边步行 |
| `#place=66`、`#place=67` 和 `#match=16` | 智苑瀑布正前、临路门外、池岸与楼梯的俯视角度 |
| `#walk=22`、`#walk=23`、`#walk=24` | 乒乓球馆旁小道下楼、推拉门平进、由池边走向花园 |
| `#walk=25` 和 `#walk=26` | 楼间草坪弯路、小卖部棚下 |
| `#place=75`、`#match=23` | 车库外的第一人称与坡道原机位 |
| `#walk=28`、`#walk=29` | 从坡道或跑道台阶走向车库前场 |
| `/compare/#23` | 第 23 项，车库在 3.1 和 3.2.1 的同机位变化 |
| `/compare/#16` | 对照页第 16 项，小鱼塘和推拉门 |

## 场景与模型

- `src/site.js`、`src/ground.js` 共同定义可见地面与脚下高度。北门长坡的纵断面在 `src/north-profile.js`。南区车道在智苑围栏底下额外加了两列顶点，避免池底拉低路缘。
- `src/sidewalk-plan.js`、`src/gym-bank.js`、`src/west-terrace.js` 控制球馆高处小道、树带和左侧转折楼梯。保持与平进花园的推拉门分离。手扶栏杆只跟随阶梯和上层平台。
- `src/wisdom-plan.js` 统一智苑池沿、地图、碰撞、墙顶和主梯宽度。`src/wisdom-rock.js` 记录依据维修照定位的石面，`src/wisdom-flow.js` 驱动两段跌水及喷水。高三部鱼池的独立轮廓在 `src/fish-plan.js`。
- `src/teaching-garden-plan.js` 和 `src/shelter-plan.js` 对应两楼之间的草坪弯路与小卖部的棚子。对照页的每个条目分别保存在 `compare/guide.json`，出处在 `compare/sources.json`。`assets/stations.json` 是固定的 23 组前后镜头。
- `src/field.js` 分开建造楼板与周边实体，留出车库净空。`src/garage-plan.js` 定义唯一开口的净宽、两翼墙体、下行地坪及只对下层生效的透明边界。`src/garage.js` 布置柱梁、车位和挡轮器，`src/garage-light.js` 处理从室外到室内的光照衰减。调整开口时请同步检查地图、两条路线、雨雪遮蔽及屋顶通行。
- `src/lot-plan.js` 让坡道网格与行走取高使用相同的三角面。`src/ground.js` 沿主路网格与坡面交线裁切地面，`src/arena-lot.js` 铺出下坡并保留跑道侧楼梯。车道到库口之间不设挡墙、栏杆和台阶。`tests/garage-approach.test.mjs` 检查接缝、门槛全宽和转弯路径两侧的坡向。
- `assets` 包含 16 份 Sculta 可编辑工程、对应 GLB、通用植被与材质、数据和封面。`src/navigation.js`、`src/walking.js` 和 `src/trails.js` 管理 77 个地点、自由漫游及 30 条步行。时间、影子、倒影和天气分别见 `src/sun.js`、`src/near-shadow.js`、`src/lighting.js`、`src/weather.js`。

## 复测

交付版本的 [步行路线记录](qa/trails.json)、[季节天气检查](qa/validation.json) 和 [智苑通行记录](qa/review/garden-flat.json) 记录了程序内的测试结果。它们可以帮助定位通行和画面变化，不能替代现场测量。

- `npm test` 可离线检查地形、行走、池沿接点、楼梯、楼间花园、棚盖和车库边界。`qa/garage-check.js` 在整校实机中验证两侧封墙、单洞净空和纵深视线，以及车库前场通行、低空飞行和屋顶高度，结果位于 `qa/release.json` 的 `garage` 字段。
- 以下脚本使用 Python、Playwright 和已安装的桌面 Chrome 或 Edge。发布检查 `python -X utf8 qa/release.py` 会在实际 HTML 上取样，检查路面与碰撞、可达性、水景、天气组合和静帧变化。`qa/garden-flat.py` 另检查平进、楼梯和 30 组正反步行，结果写入 `qa/review/garden-flat.json`。
- `qa/firstperson.py`、`qa/interface.py desktop mobile`、`qa/compare-check.py` 检查键鼠、触控模拟和对照页跳转。`qa/verify_saved.py` 在浏览器断网状态下导出 55 张画面。`qa/new-pages.py`、`qa/grade-frames.py`、`qa/frames.py` 分别更新修改后画面、坡道序列与压缩预览。重新生成前后对照时保留 `compare/frames` 里第 1 至 22 项的 3.0 画面以及第 23 项的 3.1 画面。第 23 项的旧机位来自 3.1 发布版，参数同 `assets/stations.json` 的 `pos14b`。
- `qa/release.json` 的散列对应交付时的网页。更换源码后须重新构建并复测。还原研究脚本如 `qa/stereo.py` 和 `qa/solve_view.py` 另需参照图和科学计算环境，不影响普通构建。


## 发布文件

[发行页](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.2.1) 的 `-source.zip` 保存构建源码、[项目历程](docs/history.md)、[图册](docs/changes.md)和离线文档。生成目录 `dist/` 默认不纳入版本管理。

GitHub Pages 使用 `gh-pages` 分支。将单文件漫游改名为 `index.html`，运行 `python -X utf8 qa/compare.py --pages`，再将 `dist/pages/compare/index.html` 放到同一站点的 `compare/` 下。保留空的 `.nojekyll`。对照页会从当前项目路径返回漫游页。公开包只含模型画面和参考链接。

发布维护脚本 `qa/archive.py` 还依赖浏览器验收结果和完整的 55 张截图。普通构建不需要运行此脚本。若需复核原始离线包，可将发行页的 `SHA256SUMS.txt` 与下载文件放在同一目录。在 Windows PowerShell 运行下列命令，逐个比较输出值。

```powershell
Get-FileHash -Algorithm SHA256 -Path .\Shiyan-No1-Campus-v3.2.1*
Get-Content -LiteralPath .\SHA256SUMS.txt
```

[素材出处](CREDITS.md)和 [Three.js 许可文本](THREE-LICENSE.txt)随工程保留。实景原件、校友标注截图和研究用对照裁片未纳入仓库。
