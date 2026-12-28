import {build} from 'esbuild'
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises'
const read=(s)=>readFile(s,'utf8')
async function bundle(entry){
 const out=await build({entryPoints:[entry],bundle:true,write:false,minify:true,format:'iife',target:'es2021',charset:'utf8',legalComments:'eof',loader:{'.glb':'binary','.jpg':'dataurl','.webp':'dataurl'}})
 if(out.outputFiles.length!==1)throw Error('输出没有完整内嵌')
 return out.outputFiles[0].text
}
const [html,css,js,license,credits]=await Promise.all([read('index.html'),bundle('style.css'),bundle('src/main.js'),read('node_modules/three/LICENSE'),read('CREDITS.md')])
const result=html.replace('/*STYLE*/',()=>css).replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script')+'\n/* Three.js\n'+license+'\n'+credits.replaceAll('*/','* /')+'\n*/\n')
const dir=process.env.CAMPUS_DIST||'dist'
await mkdir(dir,{recursive:true})
const name=dir+'/十堰一中·四季漫游 3.2.1.html'
const next=name+'.pending'
await writeFile(next,result)
await rename(next,name)
console.log(name,Buffer.byteLength(result),'bytes')
