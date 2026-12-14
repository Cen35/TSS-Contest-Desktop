import {createRequire} from "node:module";
const require=createRequire(import.meta.url);
const {build}=require("esbuild");
import {readFileSync,writeFileSync} from "node:fs";
const postcss=require("postcss");
const tailwind=require("tailwindcss");
// Embed the project's skill so the dashboard can deploy the function as a single file.
const skill=readFileSync("skills/tss-contest/SKILL.md","utf8").split(/^---\s*$/m).slice(2).join("---").trim().replace(/\r\n/g,"\n");
const edgePath="supabase/functions/parse-document/index.ts";
const edge=readFileSync(edgePath,"utf8");
const embedded=edge.replace(/^const contestSkill = .*;$/m,()=> "const contestSkill = "+JSON.stringify(skill)+";");
if(edge!==embedded)writeFileSync(edgePath,embedded);
const {css}=await postcss([tailwind({content:["./*.jsx"]})]).process(readFileSync("style.css","utf8"),{from:"style.css"});
const js=await build({entryPoints:["App.jsx"],bundle:true,write:false,minify:true,define:{"process.env.NODE_ENV":'"production"'}});
writeFileSync("index.html",'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>TSS · 竞赛管理</title><style>'+css+'</style><div id="root"></div><script>'+js.outputFiles[0].text.replace(/<\/script/gi,"<\\/script")+'</script></html>');




const dir="../node_modules/onnxruntime-web/dist/";
let extra='<script>'+readFileSync(dir+'ort.wasm.min.js','utf8')+'\n</script>';
for(const [id,path] of Object.entries({ocrDet:'../det.onnx',ocrRec:'../rec.onnx',ocrChars:'../chars.txt',binary:dir+'ort-wasm-simd-threaded.wasm',module140:dir+'ort-wasm-simd-threaded.mjs',weights:'../../models140/bge.onnx',words:'../../models140/vocab.txt'}))extra+='<script type="application/octet-stream" id="'+id+'">'+readFileSync(path).toString('base64')+'</script>';
writeFileSync('index.html',readFileSync('index.html','utf8').replace('<div id="root">',()=>extra+'<div id="root">'));

