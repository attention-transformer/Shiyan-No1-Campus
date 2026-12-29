"""Rebuild the 3.2.1 baseline and an isolated surface control from the original tag.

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
    report=dict(source=digest(original),originalRebuilt=True,control=digest(control),
                patches=[profile,plaza],pondSpan=span)
    (out/'3.2.1.html').write_bytes(original)
    (out/'surfaces-only.html').write_bytes(control)
    (out/'surface-reference.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8',newline='\n')
    print(report)

if __name__=='__main__':
    main()
