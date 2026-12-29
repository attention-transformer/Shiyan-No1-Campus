"""Build the per-location source log from the same information as the viewer."""
from version import game_file, version
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((root/name).read_text(encoding='utf8'))
rows=read('compare/guide.json')
sources=read('compare/sources.json')
summary=read('qa/release.json')
g=summary['garden']
doc=[f'# 十堰一中 {version} 的 23 项实景核对','',
     '依据最新可用的校方公开资料、历史照片和校友对 14 张旧模型截图的现场指认整理。截图只负责定位。标题下的链接会直接打开对应模型角度。每项的公开参考只支持照片或文字能辨认的部分，年份以资料标注为准。','',
     '全部 23 项都有模型改动与对应机位。部分项目只有口述和周边环境照，尚不能宣称全校经 2026 年实测或逐处实拍验收。第 19、21 项缺能看清目标本身的近照。','',
     '## 球场下面的车库','',
     '第 23 项在同一机位对比 3.1 和 3.2.1。车位已移到球场楼板下，车道一路下坡通到库口，沿途没有栏杆和台阶。门洞收窄为一个入口，柱列、车位和顶灯向内延伸。入口设空气墙，库内布置和尺寸只作示意。其余 22 项仍从 3.0 开始比较。','',
     '## 智苑与图 8','',
     '高一楼后是智苑。高三部另有独立的鱼池。亲历者确认的步行关系有两条。由临路推拉门进入时一直走平地。由球馆侧贴着原体育馆前进时，树带另一侧的车道逐渐降低，至标语墙左侧楼梯下行。平地敞开，扶手仅沿梯段和高处平台设置。','',
     '下表是网页几何检查，仅用于比较版本，不能代替现场尺寸。','',
     '| 检查位置 | 当前模型 |','|---|---|',
     f"| 智苑池岸围合的平面面积 | 约 {g['area']:.1f} 平方米，含叠石所占部分，约为前一稿的 {g['multiple']:.2f} 倍 |",
     f"| 假山最高点 | 低于标语墙压顶约 {g['difference']*100:.0f} 厘米 |",
     f"| 主楼梯 | 当前宽约 {g['centerWidth']:.1f} 米，占模型正面总宽约 {g['ratio']*100:.0f}% |",
     f"| 贴馆小道与车道 | 相对高度从约 {g['heightDifference'][0]:.1f} 米增至约 {g['heightDifference'][1]:.1f} 米 |",
     f"| 门口、池前和花园 | {summary['landmarks']['flat']['probes']:,} 次采样，未发现台阶或挡路物 |",
     '','模型里水流和鱼群是动画，喷头数量与流量未经现场清点。旧照片可以对照假山、弧岸、楼梯和植被，无法由照片量出精确水深、隐蔽管线或每块叠石的背面。','',
     '## 逐项记录','']
for row in rows:
    i=row['id']
    title=f"{i:02d}　{row['name']}"
    if row['figure']:title+='　图 '+str(row['figure'])
    game=game_file
    links=[f'[前后对照](<十堰一中·逐项对照.html#{i}>)',f'[修改后机位](<{game}#match={i}>)',f"[步行视角](<{game}#place={row['stops'][0]}>)"]
    if row['walk'] is not None:links.append(f"[路线](<{game}#walk={row['walk']}>)")
    doc.extend(['### '+title,'',' · '.join(links),'',row['change'],'',row['basis'],''])
    for key in row['refs']:
        source=sources[key]
        doc.append("- [{}，{}]({})".format(source['title'],source['when'],source['url']))
    doc.append('')
assert len(rows)==23 and not g['issues'] and not summary['errors']
(root/'dist'/'23项实景核对.md').write_text('\n'.join(doc),encoding='utf8',newline='\n')
print(len(rows),'locations',len(set(k for r in rows for k in r['refs'])),'references')
