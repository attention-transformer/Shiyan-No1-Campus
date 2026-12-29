"""Make the presentation handout and a self-contained copy of the project story."""
from version import game_file, version
from pathlib import Path
import re,shutil

root=Path(__file__).resolve().parents[1]
dist=root/'dist'
web='https://attention-transformer.github.io/Shiyan-No1-Campus/'
source='https://github.com/attention-transformer/Shiyan-No1-Campus/'
game=game_file
review='十堰一中·逐项对照.html'
story='项目历程.md'
guide='漫游指南与还原说明.md'
optimization='优化记录.md'
photos='历程配图'

def make_handout():
    pictures={}
    readme=(root/'README.md').read_text(encoding='utf8')
    control=readme.split('## 操作速查\n',1)[1].split('\n## ',1)[0].strip()
    history=(root/'docs/history.md').read_text(encoding='utf8')
    def links(m):
        dest=m[1]
        if dest.startswith(web+'v'):
            return m[0]
        if dest.startswith(web+'compare/'):
            target=review+dest[len(web+'compare/'):]
        elif dest.startswith(web):
            target=game+dest[len(web):]
        elif dest.startswith(('views/','../compare/frames/')):
            original=(root/'docs'/dest).resolve()
            assert original.is_relative_to(root) and original.suffix in ('.webp','.jpg')
            target=photos+'/'+original.name
            local=dist/target
            local.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(original,local)
            pictures[target]=local
        elif dest in ('../README.md','changes.md','../CREDITS.md'):
            target={'../README.md':guide,'changes.md':'23项实景核对.md','../CREDITS.md':'资料来源.md'}[dest]
        elif dest in ('performance.md','history.md'):
            target=optimization if dest=='performance.md' else story
        elif dest=='measurements-'+version+'.json':
            target='实测数据.json'
        elif dest.startswith('../'):
            return ']('+source+('tree/' if dest.endswith('/') else 'blob/')+f'v{version}/'+dest[3:]+')'
        else:
            return m[0]
        return '](<'+target+'>)'
    history=re.sub(r'\]\(([^)]+)\)',links,history)
    history=history.replace('在线漫游','离线漫游').replace('返回首页','返回指南').replace('返回项目首页','返回指南')
    (dist/story).write_text(history,encoding='utf8',newline='\n')
    performance=(root/'docs/performance.md').read_text(encoding='utf8')
    (dist/optimization).write_text(re.sub(r'\]\(([^)]+)\)',links,performance),encoding='utf8',newline='\n')
    shutil.copyfile(root/'docs'/('measurements-'+version+'.json'),dist/'实测数据.json')
    text=f"""# 十堰一中 · 四季漫游 {version}

在电脑上解压整个离线包，用支持 WebGL 2 的 Chrome 或 Edge 打开 [{game}](<{game}>)。载入后点一下画面，移动鼠标就能转头，按 Esc 释放光标。也可以按住鼠标拖动。

漫游页可以单独带走。要从[逐项对照](<{review}>)跳进校园，请把两个网页留在同一个目录，保留原文件名。打开[项目历程](<{story}>)可离线查看历次改动和配图。原文、外部资料和仓库中的代码链接需要联网。

[优化记录](<{optimization}>)和[实测数据](<实测数据.json>)保留了本次与 3.2.1 的对比和复测条件。

## 交给同学体验，再接着讲

从[北门下坡](<{game}#walk=9>)。按 G 暂停，按 V 让同学自由走一段。交还鼠标时按 Esc，再按 G 接着播放。点错地点按 Z 回到刚才的机位。脚下走偏了按 R 沿原路退几步。

系统把位置、环境和操作设置保留在当前标签页。意外刷新后，导览先暂停，确认位置后再继续。在[高三部鱼池](<{game}#place=41>)可以看清坡道下方的完整水面。在[雕塑广场](<{game}#shot=1>)换个季节，观察树影和雕塑反射。

## 从球场下坡到地下车库

[在坡道上拖动比较两版](<{review}#23>)　·　[站在原截图位置](<{game}#match=23>)　·　[直接到入口](<{game}#place=75>)

[跟着路线下坡](<{game}#walk=28>)，从车道转进车库前场。沿街的栏杆和挡墙已经撤掉。门洞收窄为一个入口。走到洞口，顺着地面黄线能看到远处转弯和柱间车位。空气墙只设在洞口，坡度与内部布置为示意。

## 选择一段路

| 起点 | 漫游 |
| --- | --- |
| [北校门](<{game}#place=28>) | [从门房、立石沿右侧下坡](<{game}#walk=9>) · [从左道出校](<{game}#walk=16>) |
| [高三部侧入口](<{game}#place=54>) | [进高三部](<{game}#walk=17>) · [沿高三鱼池散步](<{game}#walk=15>) |
| [智苑小鱼塘](<{game}#place=66>) | [从临路推拉门平进](<{game}#walk=23>) · [池边到花园](<{game}#walk=24>) |
| [乒乓球馆](<{game}#place=62>) | [从球馆小道下楼](<{game}#walk=22>) · [从另一侧走玻璃连廊](<{game}#walk=20>) |
| [楼间小花园](<{game}#place=70>) | [草坪弯路](<{game}#walk=25>) · [小卖部棚下](<{game}#walk=26>) |
| [车库前场](<{game}#place=75>) | [从坡道走过来](<{game}#walk=28>) · [从跑道上台阶](<{game}#walk=29>) |

## 操作速查

{control}

## 寒假宣讲

用全景开场，接着走「北门进校下坡」，再选「沿高三鱼池散步」和「从推拉门到小鱼塘」。三段按默认速度合计约 2 分 10 秒。到瀑布前暂停，按 T 切换黄昏或冬雪。按 V 从镜头所在地接管漫游。想展示校友反馈如何改变模型，打开对照页第 23 项。

投影电脑较慢时按 H 选「流畅」。[实测画面](<实测画面/>)内有 55 张全高清模型截图，可作备用。第 29、53、54 和 55 张分别是地下车库正面、坡道原机位、入口近景和夜景。

## 还原边界

这是一份依据校方公开影像和校友指认重建的个人作品，未经校方审定或现场测绘验收。高三部鱼池与高一楼后智苑鱼塘位于不同区域。智苑的推拉门是平路，从球馆小道下来才走楼梯。坡道纵断面、池岸尺寸和部分楼背缺少实测依据。倒计时以北京时间 6 月 7 日为演示基准，水流、鱼、车辆、光照和天气均为模拟。

[23 项实景核对](<23项实景核对.md>)　·　[资料来源](<资料来源.md>)　·　[项目历程](<{story}>)　·　[在线仓库]({source})
"""
    (dist/guide).write_text(text,encoding='utf8',newline='\n')
    return pictures

if __name__=='__main__':
    print('Story pictures',len(make_handout()))
