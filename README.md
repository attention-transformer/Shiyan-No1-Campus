# 十堰一中 · 四季漫游

**[在线漫游 · 无需下载](https://attention-transformer.github.io/Shiyan-No1-Campus/)**　·　[从北校门出发](https://attention-transformer.github.io/Shiyan-No1-Campus/#place=28)　·　[直达智苑鱼塘](https://attention-transformer.github.io/Shiyan-No1-Campus/#place=66)　·　[在线对照 23 处改动](https://attention-transformer.github.io/Shiyan-No1-Campus/compare/)

从北校门进来，过了立石，沿右侧车道下坡。左手边的树隙里，高三教学楼一层层露出来。你可以沿着熟悉的路走回教室楼下，也可以飞到运动场上空，看一场十堰的日落。

![十堰一中三维校园全景。近处是蓝色跑道和运动场，左侧是屋顶球场和教学楼，北门坡道藏在树林里。](assets/overview.webp)

**3.3.0**　以 2026 年翻修扩建后的十堰市第一中学为原型。77 个可选地点、30 条步行路线、17 个导览镜头。支持第一人称、鸟瞰、自由飞行与自动导览。以上全景和下方图片均为网页内的模型画面。

[从第一版到 3.3.0，校园是怎样做出来的](docs/history.md)　·　[从雕塑前经过](https://attention-transformer.github.io/Shiyan-No1-Campus/#shot=1)　·　[沿坡道走向地下车库](https://attention-transformer.github.io/Shiyan-No1-Campus/#walk=28)　·　[在同一机位比较两版](https://attention-transformer.github.io/Shiyan-No1-Campus/compare/#23)

## 3.3.0 · 讲到哪里，就从哪里接着走

从[北门进入校园](https://attention-transformer.github.io/Shiyan-No1-Campus/#walk=9)，在立石旁按 `G` 暂停。按 `V` 把视角交给同学。等他走完，按 `Esc` 放开鼠标，再按 `G` 回到刚才那段导览。点错地点或误回全景，按 `Z` 撤销上一次跳转。沿原路退几步仍用 `R`。

[直接玩 3.2.1](https://attention-transformer.github.io/Shiyan-No1-Campus/v3.2.1/)　·　[旧版对照页](https://attention-transformer.github.io/Shiyan-No1-Campus/v3.2.1/compare/)　·　[原版下载与校验](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.2.1)　·　[实测数据和复测方法](docs/performance.md)

### 更新与优化记录

| 在哪里 | 这次改了什么 |
| --- | --- |
| 打开校园 | 17 个 GLB 在构建时无损压缩并逐字节校验。道路、光照和材质分批准备，校牌、旗面、竹叶和池壁复用相同贴图。 |
| 高三部鱼池 | 收回北门长坡下方穿出池面的地形。保留原池岸、题石和坡道，沿[池边散步](https://attention-transformer.github.io/Shiyan-No1-Campus/#walk=15)时能看清池中景物。 |
| 切换导览 | 再按导览可暂停或继续。手动接管保留路线和进度。雕塑广场镜头绕开树冠，题石和楼名在竖屏里更容易看清。 |
| 走动与光影 | 只略过整件藏在实墙后的物体，阴影与水面倒影保留全景物体。设备条件允许时提前上传导览首站贴图。重铺雕塑广场的环形砖缝。雕塑从自身位置采集周围的树影和天空，从不同方向过来、切换季节后都能看到一致的反射。 |
| 地图与手机 | 摇杆、升降键、跳跃键与地图、指南针、退回按钮错开。双指缩放围绕触点，搜索排除了已选位置就取消旧选择。 |
| 演示中断 | 同一标签页刷新或图形恢复后找回机位、季节、天气、时间和步行设置。导览暂停，鼠标保持可用。在线版从指南复制已确认的起点链接。 |
| 时间与拍照 | 同一分钟的重复输入不再反复生成阴影。拍照时锁定文件名和画面，失败可重试。自动画质在负载下降后恢复，手动选择不受影响。 |
| 动效和对照图 | 控件随系统深浅色和减少动态效果偏好切换。快速翻页时，标题与整对图片一起更新。网页版优先送达首对图，完整离线包仍含 149 张。 |

### 实测对比

| 同一台电脑，耗时取中位数 | 3.2.1 | 3.3.0 |
| --- | ---: | ---: |
| 本地首开到能操作 | 9.85 秒 | 6.72 秒 |
| Chrome 首切下一站 | 290.0 ms | 31.7 ms |
| Edge 首切下一站 | 291.2 ms | 33.1 ms |
| 124 个固定视角的绘制提交 | 402 次 | 341 次 |
| 124 个固定视角的显卡耗时，两轮 | 3.63 ms | 2.84 ms |
| 20 分钟巡游，间隔超过 50 ms | 15 次 | 11 次 |
| 控件中心被挡住的场景 | 52 / 328 | 0 / 328 |

在 Windows 11、RX 7700S 上测量。首次切站从点击计到下一帧回调，两种浏览器每版各测 10 次。这里记录的是本机测试，网络加载时间未测。

**进校园和切站的等待缩短了，连续走动的表现因场景而异。** 每版每处独立跑 4 轮，每轮 60 秒，智苑边看水景边调时间从 73.6 升到 79.4 帧/秒。另四处回调频率下降，其中全景从 87.4 降到 82.4 帧/秒，车库前场从 85.1 降到 79.9 帧/秒。自动画质倍率始终为 1。同页刷新时采样到的脚本堆峰值中位数从 532 升到 557 MiB。查看[各场景帧率与较慢的样本](docs/performance.md)或[下载逐轮记录和补充测量程序](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/download/v3.3.0/Shiyan-No1-Campus-v3.3.0-measurements.zip)。

| 3.2.1 · 长坡下方的地形穿过水面 | 3.3.0 · [从同一位置看高三部鱼池](https://attention-transformer.github.io/Shiyan-No1-Campus/#place=41) |
| --- | --- |
| ![旧版高三部鱼池，抬高的地面遮住部分池面](docs/views/pond-321.jpg) | ![新版同机位，露出水面、岸边和题石](docs/views/pond-330.jpg) |

| 3.2.1 · 地图被摇杆挡住 | 3.3.0 · 两个拇指都有落点 |
| --- | --- |
| ![640 × 480 触屏模拟，地图与升高键被遮挡](docs/views/ui-321.jpg) | ![同一车库视角，摇杆与升降键和上方按钮分开](docs/views/ui-330.jpg) |

[23 处校园对照](https://attention-transformer.github.io/Shiyan-No1-Campus/compare/)保留历次建模时的存档图，右侧标注 3.2.1。点击「同机位查看」进入当前版。新版保留原道路、池岸、楼体和车库位置。下方的尺寸与复测数字来自模型，没有新增现场测量数据。

## 顺着下坡走到球场下的车库

从坡道转向篮球场，顺着地面上的箭头下去，就能看到楼板下的车位。3.2 打开了球场下方的墙面，3.2.1 又拆掉了横在车道和车库之间的栏杆、挡墙和路缘，接平了整段坡面。高处的墙面合拢，留下一个双车道宽的入口。顺着黄线看进去，柱子、顶灯和车位一直延伸到深处。跑道一侧仍有台阶可以上来。

可以[直接走到入口](https://attention-transformer.github.io/Shiyan-No1-Campus/#place=75)，沿着排水沟左右走动。空气墙只设在库口。下坡通行关系由校友确认，具体坡度和车库内的布置均为示意。

| 白天，从前场看门洞 | 夜里，顶灯照亮车位 |
| --- | --- |
| ![球场下的窄入口前，双向车道从坡面接到柱列和灯光之间](docs/views/garage.jpg) | ![夜间车库入口，梁下灯带与地面反光](docs/views/garage-night.jpg) |

## 第一次来，怎么走

| 想怎么体验 | 打开方式 |
| --- | --- |
| 在线逛校园 | [打开网页版](https://attention-transformer.github.io/Shiyan-No1-Campus/)，浏览器会自动加载场景，无需登录。想直接看长下坡，点[北门进校导览](https://attention-transformer.github.io/Shiyan-No1-Campus/#walk=9)。 |
| 离线自由漫游 | 下载 [单文件 HTML](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/download/v3.3.0/Shiyan-No1-Campus-v3.3.0.html)（约 11.4 MB），用支持 WebGL 2 的桌面版 Chrome 或 Edge 打开。下载后可断网使用。 |
| 带去宣讲，或核对改动 | 解压 [完整离线包](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/download/v3.3.0/Shiyan-No1-Campus-v3.3.0-offline.zip)，双击 **十堰一中·四季漫游 3.3.0.html**。同目录的 **十堰一中·逐项对照.html** 可拖动分隔线比较两版，再跳进对应位置。请保留两个网页的文件名和相对位置。 |

首页点「北校门」即可进入第一人称。在全景中也可以按 `V` 切换。点击画面后光标隐藏，移动鼠标即可转头，按 `W A S D` 行走。按 `Esc` 释放鼠标。如果浏览器没有锁定光标，可以按住鼠标拖动或用方向键环视。

[离线版本与校验文件](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.3.0)　·　[修改前后对照图册](docs/changes.md)　·　[3.2 原版](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.2.0)　·　[3.1 原版](https://github.com/attention-transformer/Shiyan-No1-Campus/releases/tag/v3.1.0)

## 从北门到智苑

| 北校门 · 门房和校名墙 | 入校长坡 · 左侧林带，右侧挡墙 |
| --- | --- |
| ![蓝白门房紧接北门门柱，校名墙前是黄色网格线](docs/views/north-gate.jpg) | ![入校长坡，两股车道由中栏分开](docs/views/descent.jpg) |

**北门进校下坡**　门房到立石这一小段略微上坡，转弯后才是长下坡。想看看反方向的路，点导览站名，选择「沿左道出北门」。

| 高三部 · 秋日银杏园 | 高一楼后 · 智苑小鱼塘 |
| --- | --- |
| ![高三部鱼池，金黄的银杏树和池边步道](docs/views/ginkgo.jpg) | ![智苑鱼塘的弧形池岸、叠石瀑布与喷水口](docs/views/waterfall.jpg) |

**两处水景，两条入园路**　高三部鱼池在银杏园一带。要找假山瀑布，按 `M` 搜「智苑」。从临路推拉门进来是平路。从乒乓球馆出发，则沿着体育馆旁的小道，经过树带，从标语墙左侧的楼梯下到花园。

| 黄昏 · 运动场 | 冬雪 · 智苑瀑布 |
| --- | --- |
| ![夕阳下的蓝色跑道、足球场和看台](docs/views/evening.jpg) | ![雪落在智苑假山上，瀑布从叠石间流下](docs/views/snow.jpg) |

**换一个季节**　按 `T` 切换春夏秋冬，选择晴天、多云、阴天、薄雾、雨天或雪天。可以从六个时段开始，再把时间调到想看的那一分钟。

### 两分钟宣讲路线

按 `G` 打开导览，点站名依次选择 **北门进校下坡 → 沿高三鱼池散步 → 从推拉门到小鱼塘**。三段按默认速度合计约 2 分 10 秒。在瀑布前按空格暂停，按 `T` 切到冬雪，再按 `V` 接管镜头，沿池边走进花园。

投影电脑运行较慢时，按 `H` 把画质调到「流畅」。完整离线包的「实测画面」目录还备有 55 张全高清模型截图，可直接用于投屏。

## 操作速查

| 动作 | 按键 |
| --- | --- |
| 鸟瞰、第一人称、飞行、回到全景 | `1`、`V` 或 `2`、`3`、`0` |
| 移动、快跑、跳跃、下蹲、沿原路退回 | `W A S D`、按住 `Shift`、空格、按住 `C`、`R` |
| 飞行下降、上升 | `Q`、`E` |
| 地图搜索、撤销上次跳转 | `M`、`Z` |
| 打开或返回导览 | `G` |
| 导览中暂停或继续 | `G` 或空格 |
| 季节与天气、画质和操作设置 | `T`、`H` |
| 全屏、隐藏界面、保存纯画面 PNG | `F`、`I`、`P` |

触屏用左手摇杆移动，右手滑动转头。轻点画面恢复隐藏的控件。按 `H` 可调整步行视野、转向灵敏度、步行起伏和脚步声。打开地图或指南时导览停住，关闭后沿用原有播放状态。

分享时从指南复制起点链接。其他人从该地点、路线或机位开始，个人视角和天气只留在本标签页。地图自由落点没有固定编号。图形加速不可用时，可先看对照图或离线包的实测画面。

## 这个校园是怎么做的

先把老照片、规划图和翻修后的影像按时间分开，选出能同时认出跑道、看台和楼群的角度。再搭地形和楼体，沿上学的路线检查高差、转弯和出入口。路能走通后，逐个补齐有辨识度的构件、树种、水面和光影。最后回到同一机位看前后两版，换成第一人称再走一次。

[项目历程](docs/history.md)记录了从第一版到现在的做法与返工，包括上坡凹陷的原因、两处水景的区别、23 处校友反馈，以及怎样把草坡改成车库、再把车库接上道路。

## 还原依据

项目由个人制作。校方公开影像用于辨认楼群、道路、立面和景物，校友指认补充出入口、坡向与通行关系。历史画面与 2026 年现状有差异的地方，在[逐项图册](docs/changes.md)中分别注明了依据和仍待确认的细节。

目前缺少竣工测量总图、完整道路纵断面和部分楼背近照。坡度、池岸尺寸和植被分布有估算成分，水流、天气、日照与车辆为模拟。项目用于校园回忆、室外漫游与宣讲，未经校方审定或现场测绘验收。

- [资料出处与素材说明](CREDITS.md)　学校公开图文与视频保留原文链接，仓库不附实景原件或个人标注截图。
- [Three.js 许可](THREE-LICENSE.txt)与 [fflate 许可](FFLATE-LICENSE.txt)　模型、素材与第三方代码的来源见各自说明。

## 从源码运行

使用 Node.js 24、npm 和 Python 3。漫游由 Three.js r180 渲染，esbuild 生成单文件网页。模型目录含 16 份可编辑的 Sculta 工程和配套 GLB。

```sh
git clone https://github.com/attention-transformer/Shiyan-No1-Campus.git
cd Shiyan-No1-Campus
npm ci
npm test
npm run build
python -X utf8 qa/compare.py
python serve.py
```

打开 [本机漫游](http://127.0.0.1:8741/) 或 [逐项对照](http://127.0.0.1:8741/compare)。构建后的两个网页都在 `dist/`，关掉服务后也能双击打开。仅需漫游时，执行到 `npm run build` 即可。

具备桌面 Chrome、Edge 和 Python Playwright 的环境可运行 `npm run verify`，完成漫游和对照页构建与本地回归检查。

[开发与复测说明](DEVELOPMENT.md)　·　[场景代码](src/)　·　[模型和材质](assets/)　·　[自动测试](tests/)
