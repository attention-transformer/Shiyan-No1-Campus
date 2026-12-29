# 开发与复测

[返回首页](README.md)　·　[查看 23 处对照](docs/changes.md)　·　[下载 3.3.0 交付文件](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.3.0)

当前分支保留 3.3.0 校园源码、Sculta 工程、静态资源、模型对照画面和交付时的复测记录。[3.2.1](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.2.1)、[3.2.0](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.2.0) 与 [3.1.0](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.1.0) 仍可下载，更早版本在仓库中只保留对照画面。要直接体验，请从发行页下载 HTML 或完整离线包。源码中的 `index.html` 是构建模板。

## 生成与打开网页

使用 Node.js 24、npm 和 Python 3。依赖版本由 `package-lock.json` 固定，Three.js 为 0.180.0，esbuild 为 0.25.12。请在仓库根目录运行以下命令。

```sh
npm ci
npm test
npm run build
python -X utf8 qa/compare.py
python serve.py
```

- `npm run build` 在 `dist/` 中生成 **十堰一中·四季漫游 3.3.0.html**。可以直接双击。也可以通过 `CAMPUS_DIST` 指定漫游页的输出目录。
- `qa/compare.py` 从 `compare/frames/` 的现成模型画面和公开资料链接生成 **十堰一中·逐项对照.html**，校验时由 Node 读取地点列表，Python 部分只用标准库。生成两个网页时请使用默认目录，并保留原文件名。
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

## 跟着一次操作读源码

试着打开 `#walk=9`，按 `G` 暂停，点地图去智苑，按 `Z` 返回。沿这条路径就能了解输入、状态与画面的关系。

| 顺序 | 要回答的问题 | 代码入口 |
| --- | --- | --- |
| 1 | 当前版本和网页从哪里来 | [package.json](package.json) 是版本号来源。构建脚本 [build.mjs](build.mjs) 负责资源打包、GLB 无损压缩和校验。Python 工具经 [qa/version.py](qa/version.py) 读取同一版本。 |
| 2 | 先看到什么，什么时候可操作 | [main.js](src/main.js) 创建场景，穿插准备材质与程序，首次绘制完才开放输入。[tour-prep.js](src/tour-prep.js) 按导览首站的视锥与实墙筛选贴图，利用图形程序链接期间分批上传。不在前一站播放期间预画下一站。 |
| 3 | 打开链接、切换模式或按撤销会怎样 | [visit-session.js](src/visit-session.js) 解析公开起点、存一份跳转前的机位、同标签页恢复。[navigation.js](src/navigation.js) 管相机和中断的导览，[walking.js](src/walking.js) 保留沿原路退回的步行轨迹。三者有不同寿命。 |
| 4 | 操作会不会在弹窗或失焦后继续 | [ui.js](src/ui.js) 协调键鼠、对话框和动作。[gestures.js](src/gestures.js) 收拢多指手势，[map.js](src/map.js) 处理候选与确认，[hud.js](src/hud.js) 同步文字和辅助名称，[photo.js](src/photo.js) 单独处理快门与下载。 |
| 5 | 何时再画一帧 | [frame-loop.js](src/frame-loop.js) 区分环境运动、用户输入、暂停、失焦和图形中断。[quality.js](src/quality.js) 只在自动档按连续负载调节。手动档不参与自动调节。 |
| 6 | 对照图如何避免错配 | [compare/review.js](compare/review.js) 等一对图片可用再提交，快速翻页只接受最后一次选择。线上按对传入图片，离线直接读内嵌数据，二者共用同一套机位。 |

### 哪些约束要保留

- `#place`、`#walk`、`#shot` 从 0 开始，`#match` 和对照项从 1 开始。给列表加项目时保留原顺序。[独立的旧版索引](tests/entries-321.mjs) 用于检查旧书签，不能用当前数组自动覆盖它。
- 同一校园地点要分别说清拍摄年份、观察方向、可见边界、校友确认的关系和估算尺寸。先核对[这 23 处](docs/changes.md)的文字和固定机位。通行至少走一次来回，检查图像、脚下高度、碰撞、地图和导览。新增约束至少有一项独立预期，避免把建模参数读两遍就算通过。
- 只把安装后永不移动的物体放进静态批次。门、雨雪、摄像机、动物和光影仍需更新。共享纹理前查色彩空间、采样、重复、偏移和生命周期。时间相同也要区分手动时刻和时段选择。
- 更换机位时先保存上一处。再次输入、失焦、转屏、后台、图形中断都要能清理手势。打开指南时不要主动锁鼠。分享出去的 URL 只代表确定的入口，不携带个人游览记录。
- 改动多个行为时分开验证。保留上版成对的漫游页、对照页、源文件和散列。遇到可复现的画质、路线或功能退步，先撤下相应优化。替换了基准图必须记录原因、拍摄版本和机位。

## 场景与模型

- 坐标变换单独放在 `src/coordinates.js`。坡道和跑道旁的路灯共用 `src/road-lamp.js`，两条造景路径彼此不导入。
- `src/site.js`、`src/ground.js` 共同定义可见地面与脚下高度。北门长坡的纵断面在 `src/north-profile.js`。靠高三部的一侧，路床在挡墙内收住。改地形或池岸请同时跑 `qa/water-clearance.js` 的三角面相交检查，入口是 `qa/release.py`。南区车道在智苑围栏底下额外加了两列顶点，避免池底拉低路缘。
- `src/sidewalk-plan.js`、`src/gym-bank.js`、`src/west-terrace.js` 控制球馆高处小道、树带和左侧转折楼梯。保持与平进花园的推拉门分离。手扶栏杆只跟随阶梯和上层平台。
- `src/wisdom-plan.js` 统一智苑池沿、地图、碰撞、墙顶和主梯宽度。`src/wisdom-rock.js` 记录依据维修照定位的石面，`src/wisdom-flow.js` 驱动两段跌水及喷水。高三部鱼池的独立轮廓在 `src/fish-plan.js`。
- `src/teaching-garden-plan.js` 和 `src/shelter-plan.js` 对应两楼之间的草坪弯路与小卖部的棚子。对照页的每个条目分别保存在 `compare/guide.json`，出处在 `compare/sources.json`。`assets/stations.json` 是固定的 23 组前后镜头。
- `src/field.js` 分开建造楼板与周边实体，留出车库净空。`src/garage-plan.js` 定义唯一开口的净宽、两翼墙体、下行地坪及只对下层生效的透明边界。`src/garage.js` 布置柱梁、车位和挡轮器，`src/garage-light.js` 处理从室外到室内的光照衰减。调整开口时请同步检查地图、两条路线、雨雪遮蔽及屋顶通行。
- `src/lot-plan.js` 让坡道网格与行走取高使用相同的三角面。`src/ground.js` 沿主路网格与坡面交线裁切地面，`src/arena-lot.js` 铺出下坡并保留跑道侧楼梯。车道到库口之间不设挡墙、栏杆和台阶。`tests/garage-approach.test.mjs` 检查接缝、门槛全宽和转弯路径两侧的坡向。
- `assets` 包含 16 份 Sculta 可编辑工程、对应 GLB、通用植被与材质、数据和封面。`src/navigation.js`、`src/walking.js` 和 `src/trails.js` 管理 77 个地点、自由漫游及 30 条步行。时间、影子、倒影和天气分别见 `src/sun.js`、`src/near-shadow.js`、`src/lighting.js`、`src/weather.js`。

### 渲染时哪些工作可以省

- [geometry.js](src/geometry.js) 在安装完静态物体后登记固定根节点，实例矩阵由 [instances.js](src/instances.js) 按块收集。运动的根节点用 `scene.add`，在启用 [visibility.js](src/visibility.js) 前完成登记。场景就绪时统一计算一次世界矩阵，之后每次绘制仅让动态根节点更新矩阵。材质、天气、可见性和着色器驱动的风仍可变化。若未来需要运行时增删根节点，先扩展这里的登记过程。
- 遮挡矩形来自封闭、不透明的实体墙块内部。门窗、轮廓图、屋面轮廓不能直接当墙。只在整件物体与允许的观察范围之间的所有射线都会穿过同一块实墙时跳过绘制。视点移出缓存半径 2.35 米即重算。近裁面过大或高处俯瞰时回到全场景。
- 图层 0 保留全量物体，水面倒影仍使用它。图层 1 给主视角，图层 2 给固定在雕塑中心的反射相机，两路遮挡计算相互独立。图层 3 登记全部投影物。近景阴影直接绘制第 3 层，更新日照时主视角或反射相机也包含这一层。雕塑自身在生成反射时保留投影，不写入反射画面。修改相机、墙体、植被动画幅度或绘制图层后，先用 [visibility.py](qa/visibility.py) 跑横竖屏逐像素检查，再用 [probe.py](qa/probe.py) 直接比较四季下 24 个原始反射面，再用 [plaza.py](qa/plaza.py) 检查从不同方向进入广场或中途换季后的影像，最后人工复核移动中的视线。
- 广场环形镶嵌与菱形砖的覆盖关系见 [plaza.js](src/plaza.js)。新材质只按实际改变程序源码的参数创建编译变体，颜色与贴图仍分别传入。需要新增贴图时同时核对日夜、采样方法和显存占用，避免只比较白天。

## 复测

使用与交付时相同的环境，可按下列顺序复测。完整回归需要安装了 Chrome 与 Edge 的电脑、图形加速以及 Python Playwright。日常构建与普通漫游均不依赖测试浏览器。

```sh
python -m pip install playwright==1.65.2
npm run verify
```

`verify` 从单元测试开始，重建漫游页、离线对照页与线上对照页。随后验证校园几何、天气、行走、静帧、遮挡、导览、实按与错误恢复，最后在本地服务中打开两种对照页并核对三个网页的 SHA-256。结果写入 `qa/review/check-3.3.0/`。启动阶段另测图形标记超时、生成失败和首次绘制时丢失上下文。浏览器自动化覆盖触控模拟，真机的浏览器栏、手势、内存和功耗仍要另外验证。

[优化记录](docs/performance.md)给出前后测量的统计口径，附有[汇总数据](docs/measurements-3.3.0.json)。[实测数据包](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/download/v3.3.0/Shiyan-No1-Campus-v3.3.0-measurements.zip)内含每轮原始记录及补充测量程序，详见包内的 `method/methods.md`。使用保留的 3.2.1 单文件作对照。以下命令以仓库根目录为工作目录，将示例中的两个文件名换成对应下载路径。

```sh
python -X utf8 qa/measure.py startup before.html after.html runs/startup.json --rounds 10
python -X utf8 qa/measure.py switch before.html after.html runs/switch.json --rounds 10
python -X utf8 qa/measure.py switch before.html after.html runs/edge.json --rounds 10 --channel msedge
python -X utf8 qa/measure.py idle before.html after.html runs/idle.json --rounds 2
python -X utf8 qa/measure.py controls before.html after.html runs/controls.json --rounds 2
python -X utf8 qa/measure.py pixels before.html after.html runs/pixels.json --match-cameras --frames runs/frames --rounds 2
python -X utf8 qa/diff-frames.py runs/pixels.json runs/frames runs/diff.json
python -X utf8 qa/measure.py views before.html after.html runs/views.json --match-cameras --rounds 2
python -X utf8 qa/measure.py views before.html after.html runs/repeat-views.json --match-cameras --verify-views --rounds 4
python -X utf8 qa/measure.py same before.html after.html runs/same.json --rounds 4
python -X utf8 qa/measure.py routes before.html after.html runs/routes.json --rounds 4 --seconds 60
python -X utf8 qa/paired-routes.py before.html after.html runs/windows.json --groups 2 --seconds 8
python -X utf8 qa/endurance.py before.html runs/old.json 1200
python -X utf8 qa/endurance.py after.html runs/new.json 1200
```

`--match-cameras` 在性能和像素对比中使用旧版的地点、构图和镜头路径。新构图单独用 `qa/shots.py` 和浏览器实按检查。追加复测的 `--verify-views` 在每一组图形计时查询全部结束后读出相机矩阵、投影、环境时钟和画布实际尺寸。只要对应角度在两版间或不同轮次中有差别，命令就会报告不通过。像素检查会保留原始 PNG，先验相机、投影矩阵和时钟，再统计不同像素。帧率测试与像素读取分开执行。不要同时运行其他显卡任务。短窗口复测会把两个版本都载入同一浏览器，分别冻结，不轮到的页面应当没有绘制。先后顺序在同一场景交替。这个实验用来观察十几秒内的波动，和独立浏览器的长测分开统计。网页测试使用完整网址替换本地路径，对照页首对图测试将 `startup` 换成 `gallery` 并使用两版对照页网址。

### 分开核对模型、画质和页面恢复

交付仓库里保留了原标签。完整克隆后用 `npm ci` 安装锁定依赖，再执行以下命令。第一步会在临时目录重建 `v3.2.1`，核对发行网页的 SHA-256，再生成两份对照。第一份只替换北坡与广场两处表面，供几何、贴图检查使用。第二份另外移植雕塑反射修复，保留旧版全量渲染路径。检查优化本身有无改变画面时，用第二份。两份对照都不计入正式旧版成绩。若使用没有 Git 历史的源码压缩包，功能测试和常规构建仍可运行。

```sh
python -X utf8 qa/reference.py
python -X utf8 qa/geometry-check.py qa/review/references/surfaces-only.html after.html runs/meshes.json
python -X utf8 qa/quality-pairs.py qa/review/references/surfaces-and-light.html after.html runs/manual.json
python -X utf8 qa/plaza.py qa/review/references/3.2.1.html runs/plaza-old.json --baseline
python -X utf8 qa/plaza.py after.html runs/plaza-new.json
python -X utf8 qa/visibility.py after.html runs/sun.json --sun --steps 1
python -X utf8 qa/interruptions.py after.html runs/chrome.json
python -X utf8 qa/interruptions.py after.html runs/edge.json --channel msedge
```

- 几何检查读取两份网页生成的顶点、法线、颜色、索引、实例和世界变换，另对比 331,401 个地形高度。若误差来自新的实景依据，先按地点说明原因，再更新对照。请保留原始版本。
- 手动画质用新版的机位驱动两份网页。每个尺寸取 39 帧，记录相机矩阵、场景时钟、实际绘制尺寸与整帧颜色摘要。出现新差异时用 `--inspect winter-28` 这类参数复查对应帧，统计像素位置和各通道最大差。只看截图大小或整图平均值很容易漏掉扶手、题字和阴影的局部偏差。
- 中断检查启动本机临时服务，验证浏览器前进后退缓存实际触发冻结与恢复，另模拟三轮过载。若浏览器禁用这种缓存，应保留未恢复的原因，不能把重新载入当作冻结恢复通过。
- 若对照程序、相机、校时或浏览器环境发生变化，先复测旧版。重复采样时不覆盖上一组记录。重要位置另用普通鼠标与触控走一遍，尤其是北门的坡向、智苑进门的平地、贴体育馆的小道、楼梯和车库前场。

交付版本的 [步行路线记录](qa/trails.json)、[季节天气检查](qa/validation.json) 和 [智苑通行记录](qa/review/garden-flat.json) 记录了程序内的测试结果。它们可以帮助定位通行和画面变化，不能替代现场测量。

- `npm test` 可离线检查地形、行走、池沿接点、楼梯、楼间花园、棚盖和车库边界。`qa/garage-check.js` 在整校实机中验证两侧封墙、单洞净空和纵深视线，以及车库前场通行、低空飞行和屋顶高度，结果位于 `qa/release.json` 的 `garage` 字段。
- 以下脚本使用 Python、Playwright 和已安装的桌面 Chrome 或 Edge。发布检查 `python -X utf8 qa/release.py` 会在实际 HTML 上取样，检查路面与碰撞、可达性、水景、天气组合和静帧变化。`qa/garden-flat.py` 另检查平进、楼梯和 30 组正反步行，结果写入 `qa/review/garden-flat.json`。
- `qa/firstperson.py`、`qa/interface.py desktop mobile`、`qa/compare-check.py` 检查键鼠、触控模拟和对照页跳转。`qa/verify_saved.py` 在浏览器断网状态下导出 55 张画面。`qa/new-pages.py`、`qa/grade-frames.py`、`qa/frames.py` 分别更新修改后画面、坡道序列与压缩预览。重新生成前后对照时保留 `compare/frames` 里第 1 至 22 项的 3.0 画面以及第 23 项的 3.1 画面。第 23 项的旧机位来自 3.1 发布版，参数同 `assets/stations.json` 的 `pos14b`。
- `qa/release.json` 的散列对应交付时的网页。更换源码后须重新构建并复测。还原研究脚本如 `qa/stereo.py` 和 `qa/solve_view.py` 另需参照图和科学计算环境，不影响普通构建。


## 发布文件

[发行页](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.3.0) 的 `-source.zip` 保存构建源码、[项目历程](docs/history.md)、[图册](docs/changes.md)和离线文档。生成目录 `dist/` 默认不纳入版本管理。

GitHub Pages 使用 `gh-pages` 分支。将单文件漫游改名为 `index.html`，运行 `python -X utf8 qa/compare.py --pages`，再将 `dist/pages/compare/index.html` 放到同一站点的 `compare/` 下。保留空的 `.nojekyll`。将上版的两个原始网页原样保留在 `v3.2.1/index.html` 与 `v3.2.1/compare/index.html`。回退时成对更换两个入口，核对线上散列与返回链接。对照页会从当前项目路径返回漫游页。公开包只含模型画面和参考链接。

发布维护脚本 `qa/archive.py` 还依赖浏览器验收结果和完整的 55 张截图。普通构建不需要运行此脚本。若需复核原始离线包，可将发行页的 `SHA256SUMS.txt` 与下载文件放在同一目录。在 Windows PowerShell 运行下列命令，逐个比较输出值。

```powershell
Get-FileHash -Algorithm SHA256 -Path .\Shiyan-No1-Campus-v3.3.0*
Get-Content -LiteralPath .\SHA256SUMS.txt
```

[素材出处](CREDITS.md)、[Three.js 许可](THREE-LICENSE.txt)和 [fflate 许可](FFLATE-LICENSE.txt)随工程保留。实景原件、校友标注截图和研究用对照裁片未纳入仓库。
