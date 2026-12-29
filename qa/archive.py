"""Build a source archive and a presentation pack. No private photos in either."""
from version import game_file, version
from pathlib import Path
from handout import make_handout
from zipfile import ZipFile, ZIP_DEFLATED, ZIP_STORED
import hashlib, json, sys, subprocess, shutil
root=Path(__file__).resolve().parents[1]
dist=root/'dist'
qa=root/'qa'
log=qa/'review'
source=dist/f'十堰一中·{version}源文件.zip'
portable=dist/f'十堰一中·{version}离线包.zip'
page=dist/game_file
companion=dist/'十堰一中·逐项对照.html'
def digest(p):
    with p.open('rb') as f:
        h=hashlib.sha256()
        for block in iter(lambda:f.read(1024*1024), b''):h.update(block)
    return h.hexdigest()
def read(p):
    return json.loads(p.read_text(encoding='utf8'))
def pack(file,entries):
    temp=file.with_suffix('.zip.pending')
    with ZipFile(temp,'w',compression=ZIP_DEFLATED,compresslevel=6) as arc:
        for name,p in sorted(entries.items()):
            assert p.is_file() and not name.startswith('/') and '..' not in Path(name).parts
            compression=ZIP_STORED if p.suffix in ('.webp','.jpg','.png') else ZIP_DEFLATED
            arc.write(p,name,compress_type=compression)
    with ZipFile(temp) as arc:
        assert arc.testzip() is None and len(arc.namelist())==len(entries)
        for name,p in entries.items():
            assert hashlib.sha256(arc.read(name)).hexdigest()==digest(p)
    temp.replace(file)
    print(file.name,len(entries),file.stat().st_size,'CRC, SHA-256 OK',flush=True)
receipt=read(qa/'release.json')
assert digest(page)==receipt['sha256'] and not receipt['errors']
assert not receipt['garage']['bad'] and receipt['garage']['walks']==20
assert not receipt['garden']['issues'] and not receipt['landmarks']['bad']
passes=read(log/'garden-flat.json')
assert not passes['errors'] and len(passes['walks'])==30 and all(c['pass'] for c in passes['walks'])
assert all(not r['issues'] for r in read(qa/'trails.json'))
subprocess.run([sys.executable,'-X','utf8',str(qa/'notes.py')],check=True)
subprocess.run([sys.executable,'-X','utf8',str(qa/'compare.py'),'--links-only'],check=True)
shutil.copyfile(root/'CREDITS.md',dist/'资料来源.md')
for license_name in ('THREE-LICENSE.txt','FFLATE-LICENSE.txt'):
    shutil.copyfile(root/license_name,dist/license_name)
story_images=make_handout()
docs=['优化记录.md','实测数据.json','资料来源.md','项目历程.md','漫游指南与还原说明.md','23项实景核对.md','THREE-LICENSE.txt','FFLATE-LICENSE.txt']
paths=[root/n for n in ['README.md','DEVELOPMENT.md','CREDITS.md','THREE-LICENSE.txt','FFLATE-LICENSE.txt','package.json','package-lock.json','build.mjs','base.css','tokens.css','style.css','index.html','serve.py']]
for folder in ('src','assets','tests','compare','docs'):
    paths.extend(sorted(p for p in (root/folder).rglob('*') if p.is_file() and ".hallmark" not in p.parts and p.suffix in
        ('.md','.js','.mjs','.json','.css','.html','.webp','.hdr','.jpg','.png','.sculta','.glb')))
paths.extend(sorted(p for p in qa.iterdir() if p.suffix in ('.js','.mjs','.py','.json')))
paths.extend(dist/n for n in docs)
paths.extend(story_images.values())
paths.append(log/'garden-flat.json')
if '--preflight' not in sys.argv:
    checked=read(log/('check-'+version)/'receipt.json')
    streamed=dist/'pages/compare/index.html'
    assert checked['version']==version and checked['sha256']==digest(page)
    assert checked['offlineGallery']==digest(companion) and checked['pagesGallery']==digest(streamed)
    for s in ('compare-local.json','compare-web.json','compare-stream.json'):
        report=read(log/s)
        target=streamed if s=='compare-stream.json' else companion
        assert report['sha256']==digest(target) and report['game']==digest(page)
        assert not report['errors'] and len(report['pages'])==2 and all(row['items']==23 for row in report['pages'])
        paths.append(log/s)
byName={p.relative_to(root).as_posix():p for p in paths}
assert len(set(byName))==len(paths)
assert len([k for k in byName if k.endswith('.sculta')])==16
assert not any('/.hallmark/' in k or 'clipboard' in k or '/references/' in k or 'node_modules/' in k for k in byName)
pack(source,byName)
frames=sorted((dist/'实测画面').glob('*.jpg'))
assert len(frames)==55
# The presentation version contains only student-created renders and original
# source links. The full research companion remains available on this PC.
public=log/companion.name
assert digest(public)==digest(companion), 'Rebuild the public comparison page before archiving'
assert '"r-pond":' not in public.read_text(encoding='utf8')
assets=[page,*frames,*(dist/n for n in docs)]
contents={p.relative_to(dist).as_posix():p for p in assets}
contents.update(story_images)
contents[companion.name]=public
manifest=log/'离线包校验.sha256'
manifest.write_text(''.join(digest(p)+'  '+name+'\n' for name,p in sorted(contents.items())),encoding='utf-8',newline='\n')
contents['离线包校验.sha256']=manifest
pack(portable,contents)
check=dist/'校验清单.sha256'
items=[p for p in sorted(dist.rglob('*')) if p.is_file() and p!=check]
check.write_text(''.join(digest(p)+'  '+p.relative_to(dist).as_posix()+'\n' for p in items),encoding='utf-8',newline='\n')
for row in check.read_text(encoding='utf8').splitlines():
    want,name=row.split('  ',1)
    assert digest(dist/name)==want
print('Verified',len(items),'files,',len(frames),'renders')
