// Run from any directory with Node.js. No npm packages required.
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
global.window=global;
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
for(const [,file] of html.matchAll(/src="\.\/(data\/[^"]+\.js)"/g))require(path.join(root,file));
const ids=new Set(),titles=new Set(),refs=new Map(sources.map(x=>[x[0],x]));
assert.equal(refs.size,sources.length);
for(const x of bank){
 assert(Number.isInteger(x.id)&&!ids.has(x.id),'duplicate id '+x.id);
 ids.add(x.id);
 assert(!titles.has(x.q)&&x.q.trim()&&x.c.trim()&&x.a.trim().length>15,'check '+x.id);
 titles.add(x.q);
 assert(!x.s||refs.has(x.s),'unknown source '+x.s);
 assert(typeof x.p==='boolean');
}
for(const [k] of sources)assert(bank.some(x=>x.s===k),'unused source '+k);
const topics=[...new Set(bank.map(x=>x.c))];
for(const id of Object.keys(examples))assert(ids.has(Number(id)));
for(const id of Object.keys(cudaExamples))assert(ids.has(Number(id)));
const lines=['# AI 实习面试手册','',bank.length+' 道问答 · '+topics.length+' 个专题 · '+bank.filter(x=>x.s).length+' 道关联面经。★ 是复习建议。面经为个人回忆或汇编，题干经过改写，答案独立整理。',''];
for(const t of topics){
 lines.push('## '+t,'');
 for(const x of bank.filter(x=>x.c===t)){
  lines.push('### '+x.id+' '+(x.p?'★ ':'')+x.q,'');
  if(x.s){const [,name,url]=refs.get(x.s);lines.push('[面经 · '+name+']('+url+')','')}
  lines.push('**参考答案**　'+x.a.replace(/\n/g,'  \n'),'');
  if(examples[x.id])lines.push('```python',examples[x.id],'```','');
  if(cudaExamples[x.id])lines.push('```cpp',cudaExamples[x.id],'```','');
 }
}
lines.push('## 延伸阅读','',...reading.map(([t,n,url])=>'- '+t+' · ['+n+']('+url+')'));
fs.writeFileSync(path.join(root,'题库.md'),lines.join('\n')+'\n');
const coding=bank.filter(x=>x.coding===true||x.c==='手撕与算法'||/手写|手撕/.test(x.q));
for(const x of coding)assert(examples[x.id]||cudaExamples[x.id],'missing code '+x.id);
console.log({questions:bank.length,topics:topics.length,hot:bank.filter(x=>x.p).length,linked:bank.filter(x=>x.s).length,sources:sources.length,code:coding.length,linkedCoding:coding.filter(x=>x.s).length,python:Object.keys(examples).length,cuda:Object.keys(cudaExamples).length});
