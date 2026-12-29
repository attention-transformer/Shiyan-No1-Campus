"""Rebuild 3.2.1, then isolate the surface corrections and plaza reflection fix.

Requires a checkout with v3.2.1 and npm ci. No checkout, branch, dependency
or tracked source is modified. This experiment belongs to the 3.3.0 release.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
import hashlib, io, json, subprocess, tarfile

root=Path(__file__).resolve().parents[1]
out=root/'qa/review/references'
expected='d41198f2150b81042acda10e868e2f12656861a6911a9eb217cf2591e25b8495'
commit='182f0e7d5f362f282c18551789f1af0ce655f36a'

def run(*cmd):
    return subprocess.check_output(cmd,cwd=root)

def digest(blob):
    return hashlib.sha256(blob).hexdigest()

def rebuild(folder):
    subprocess.run(['node','build.mjs'],cwd=folder,check=True)
    return (folder/'dist/十堰一中·四季漫游 3.2.1.html').read_bytes()

def light_control(scene):
    """Leave the old full-scene renderer, clocks, materials and shadow traversal in place."""
    def edit(file,*edits):
        text=file.read_text(encoding='utf8')
        for a,b in edits:
            assert text.count(a)==1,a
            text=text.replace(a,b)
        file.write_text(text,encoding='utf8',newline='\n')
    statue=scene/'src/statue.js'
    # Only transplant the capture code. The model itself remains in the old source.
    capture='const silhouette='
    old=statue.read_text(encoding='utf8')
    new=(root/'src/statue.js').read_text(encoding='utf8')
    code=new[new.index(capture):new.index('const steel=')]
    edit(statue,(old[old.index('export function reflectArt'):old.index('const steel=')],code))
    edit(statue,('prepareView,sight){','prepareView){'),
         ('   sight.probe(probe,renderer.shadowMap.needsUpdate)\n',''))
    edit(scene/'src/near-shadow.js',('function near(camera,quality){','function near(camera,quality,probe=false){'),
         ('if(last.distanceToSquared(eye)','if(!probe&&last.distanceToSquared(eye)'))
    edit(scene/'src/main.js',("""  climate.update(camera,t,quality)
  near(camera,quality)
  reflectArt(renderer,camera,climate.state,quality,climate.sky)""","""  function prepareView(eye){
   climate.update(eye,t,quality)
   near(eye,quality,eye!==camera)
  }
  reflectArt(renderer,camera,climate.state,quality,prepareView)
  prepareView(camera)"""))
    return rebuild(scene)

def main():
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    assert run('git','rev-parse','v3.2.1^{}').decode().strip()==commit
    files=['src','assets','build.mjs','CREDITS.md','THREE-LICENSE.txt','package.json',
           'package-lock.json','index.html','tokens.css','base.css','style.css']
    data=run('git','archive','--format=tar',commit,'--',*files)
    span=json.loads(run('node','--input-type=module','-e',
        "import {pondSpan} from './src/fish-plan.js';console.log(JSON.stringify(pondSpan))"))
    out.mkdir(parents=True,exist_ok=True)
    assert out.resolve().is_relative_to(root)
    with TemporaryDirectory(dir=out) as work:
        scene=Path(work).resolve()
        assert scene.parent==out.resolve()
        with tarfile.open(mode='r:',fileobj=io.BytesIO(data)) as archive:
            for entry in archive:
                path=(scene/entry.name).resolve()
                assert path.is_relative_to(scene) and (entry.isfile() or entry.isdir())
                if entry.isfile():
                    path.parent.mkdir(exist_ok=True,parents=True)
                    path.write_bytes(archive.extractfile(entry).read())
        # Node resolves the pinned dependencies from the parent checkout.
        license=Path('node_modules/three/LICENSE')
        (scene/license).parent.mkdir(parents=True)
        (scene/license).write_bytes((root/license).read_bytes())
        original=rebuild(scene)
        assert digest(original)==expected, 'Original build differs from the public release'
        profile='src/north-profile.js'
        plaza='src/plaza.js'
        line="import {pondSpan} from './fish-plan.js'"
        code=(root/profile).read_text(encoding='utf8')
        assert code.count(line)==1
        (scene/profile).write_text(code.replace(line,'const pondSpan='+json.dumps(span)),
                                   encoding='utf8',newline='\n')
        (scene/plaza).write_bytes((root/plaza).read_bytes())
        control=rebuild(scene)
        lit=light_control(scene)
    report=dict(source=digest(original),originalRebuilt=True,control=digest(control),
                patches=[profile,plaza],pondSpan=span,lit=digest(lit),
                additionalPatches=['src/statue.js','src/near-shadow.js','src/main.js'])
    (out/'3.2.1.html').write_bytes(original)
    (out/'surfaces-only.html').write_bytes(control)
    (out/'surfaces-and-light.html').write_bytes(lit)
    (out/'surface-reference.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8',newline='\n')
    print(report)

if __name__=='__main__':
    main()
