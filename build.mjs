import {build} from 'esbuild'
import {deflateRawSync} from 'node:zlib'
import {dirname} from 'node:path'
import {inflateSync} from 'three/addons/libs/fflate.module.js'
import {readFile,writeFile,mkdir,rename} from 'node:fs/promises'
const read=(s)=>readFile(s,'utf8')
// Compress only binary model data. Use the same decoder at build time and
// in the single HTML file, and reject any non-identical round trip.
const models={name:'embedded-glb',setup(api){
 api.onLoad({filter:/\.glb$/,namespace:'file'},({path})=>({
  loader:'js',resolveDir:dirname(path),contents:`
   import bytes from ${JSON.stringify('deflated:'+path)}
   import {inflateSync} from 'three/addons/libs/fflate.module.js'
   export default inflateSync(bytes)
  `
 }))
 api.onResolve({filter:/^deflated:/},({path})=>({path:path.slice(9),namespace:'glb'}))
 api.onLoad({filter:/.*/,namespace:'glb'},async({path})=>{
  const input=await readFile(path)
  const contents=deflateRawSync(input,{level:9})
  if(!input.equals(inflateSync(contents)))throw Error('模型解压校验失败 '+path)
  return {contents,loader:'binary'}
 })
}}
async function bundle(entry){
 const out=await build({entryPoints:[entry],bundle:true,write:false,minify:true,format:'iife',target:'es2021',charset:'utf8',legalComments:'eof',plugins:[models],loader:{'.jpg':'dataurl','.webp':'dataurl'}})
 if(out.outputFiles.length!==1)throw Error('输出没有完整内嵌')
 return out.outputFiles[0].text
}
const {version}=JSON.parse(await read('package.json'))
const [html,css,js,license,compression,credits]=await Promise.all([read('index.html'),bundle('style.css'),bundle('src/main.js'),read('node_modules/three/LICENSE'),read('FFLATE-LICENSE.txt'),read('CREDITS.md')])
const result=html.replaceAll('{{VERSION}}',version).replace('/*STYLE*/',()=>css).replace('/*APP*/',()=>js.replace(/<\/script/gi,'<\\/script')+'\n/* Three.js\n'+license+'\nfflate\n'+compression+'\n'+credits.replaceAll('*/','* /')+'\n*/\n')
const dir=process.env.CAMPUS_DIST||'dist'
await mkdir(dir,{recursive:true})
const name=dir+'/十堰一中·四季漫游 '+version+'.html'
const next=name+'.pending'
await writeFile(next,result)
await rename(next,name)
console.log(name,Buffer.byteLength(result),'bytes')
