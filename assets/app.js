'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const modes={
 learn:['面试八股','按专题学习','默认展开参考答案。先看结论，再核对公式、假设和适用条件。'],
 real:['面试真题','公开面经回忆题','按公开帖子中的考点改写，含实习、校招和综合整理。点击题卡上的来源可查原帖。答案为独立整理。'],
 code:['手撕题','手撕与白板推导','先限时写代码，再核对解法、复杂度和边界。含 CUDA 归约与归一化。'],
 quiz:['面试自测','随机口述练习','先用 60 秒回答，再展开答案评分。每轮随机抽取，轮内不重复。'],
 review:['复习本','待复习与收藏','收录标为待复习或收藏的题。已掌握的收藏仍会保留。'],
 refs:['资料','面经与技术资料','面经用于定位考点。论文、框架文档用于核对原理和实现。各条目不代表厂商官方题库。']
};
const link=([k,t,u])=>'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+' ↗</a>';
const sourcesByKey=new Map(sources.map(x=>[x[0],x]));
const topics=[...new Set(bank.map(x=>x.c))];
const coding=x=>x.coding===true||x.c==='手撕与算法'||/手写|手撕/.test(x.q);
const option=(v,t)=>'<option value="'+esc(v)+'">'+esc(t)+'</option>';
$('category').innerHTML=option('','全部专题')+topics.map(t=>option(t,t)).join('');
$('source').innerHTML=option('','全部面经来源')+sources.map(([k,t])=>option(k,t)).join('');
let state={},mode,page=1,expanded=true,current,seen=new Set(),direct;
const key='ai-interview.progress.v1',size=12;
function storageError(){$('notice').textContent='本地存储不可用，本次记录仅在当前页面有效。'}
try{state=JSON.parse(localStorage.getItem(key))||{}}catch{storageError()}
const record=x=>state[x.id]||{};
function btn(txt,action,active=false){return '<button data-act="'+action+'" aria-pressed="'+active+'" class="'+(active?'chosen':'')+'">'+txt+'</button>'}
function card(x){
 const r=record(x),source=sourcesByKey.get(x.s);
 const label=source?link(source):x.id>=501&&x.id<=595?'专题笔记':'扩展练习';
 const title=esc(x.q);
 return '<article data-id="'+x.id+'"><div class="labels"><span class="id">#'+String(x.id).padStart(3,'0')+'</span>'+esc(x.c)+(x.p?'<span class="hot">重点</span>':'')+label+'</div><h2>'+title+'</h2>'+
 '<details '+(expanded?'open':'')+'><summary>参考答案</summary><div class="answer">'+esc(x.a)+'</div>'+
 (examples[x.id]?'<strong>Python · 示例与自检</strong><pre><code>'+esc(examples[x.id])+'</code></pre>':'')+
 (cudaExamples[x.id]?'<strong>CUDA C++ · 参考内核</strong><pre><code>'+esc(cudaExamples[x.id])+'</code></pre>':'')+'</details>'+
 '<div class="actions">'+btn(r.fav?'★ 已收藏':'☆ 收藏','fav',!!r.fav)+btn('待复习','retry',r.mark==='retry')+btn('已掌握','ok',r.mark==='ok')+
 (mode==='quiz'?'<button class="primary" data-act="next">下一题 →</button>':'<a href="#q/'+x.id+'">单题链接</a>')+'</div></article>';
}
function updateProgress(){
 const n=bank.filter(x=>record(x).mark==='ok').length;
 $('count').textContent=n+' / '+bank.length+' 已掌握 · '+bank.filter(x=>record(x).mark==='retry').length+' 待复习';
 $('progress').max=bank.length;$('progress').value=n;
}
function eligible(x){
 if(direct)return x.id===direct;
 if(mode==='real')return !!x.s;
 if(mode==='review')return record(x).fav||record(x).mark==='retry';
 return mode!=='code'||coding(x);
}
function render(){
 updateProgress();
 $('nav').innerHTML=Object.entries(modes).map(([id,[name]])=>'<a class="'+(mode===id?'active':'')+'" href="#'+id+'">'+name+'</a>').join('');
 const pool=bank.filter(eligible),cat=$('category').value;
 $('topics').innerHTML=['',...topics].map((c,i)=>{
  const n=mode==='refs'||direct?bank.filter(x=>!c||x.c===c).length:pool.filter(x=>!c||x.c===c).length;
  return n?'<button data-topic="'+i+'" class="'+(!direct&&cat===c?'chosen':'')+'">'+(c||'全部专题')+'<span>'+n+'</span></button>':''
 }).join('');
 const [,heading,desc]=modes[mode];
 $('hero').innerHTML='<small>AI / INFRA　·　'+bank.length+' 题　/　'+topics.length+' 专题</small><h1>'+(direct?'单题阅读':heading)+'</h1><p>'+(direct?'通过上方导航返回题库。':desc)+'</p>';
 $('tools').hidden=mode==='refs'||!!direct;
 $('meta').innerHTML='';$('pager').innerHTML='';
 if(mode==='refs'){
  $('cards').innerHTML='<article><h2>公开面经 · '+sources.length+' 份</h2>'+sources.map(r=>'<p>'+link(r)+'　<a href="#real/'+r[0]+'">练习 '+bank.filter(x=>x.s===r[0]).length+' 题</a></p>').join('')+'</article><article><h2>论文与官方文档</h2>'+reading.map(r=>'<p>'+r[0]+'　'+link(r)+'</p>').join('')+'</article>';return;
 }
 const words=$('search').value.trim().toLowerCase().split(/\s+/),src=$('source').value,status=$('status').value;
 const arr=pool.filter(x=>{
 if(($('fresh').checked && !(x.id>=601 && x.id<=757)) ||
    ($('linked').checked && !x.s) || ($('practice').checked && !coding(x)) ||
    ($('sample').checked && !examples[x.id] && !cudaExamples[x.id]))return false;
 const r=record(x),str=['#'+x.id,'#'+String(x.id).padStart(3,'0'),x.q,x.a,x.c,sourcesByKey.get(x.s)?.[1]].join(' ').toLowerCase();
 return (!cat||x.c===cat)&&(!src||x.s===src)&&(!$('priority').checked||x.p)&&(!status||(status==='fav'?r.fav:(r.mark||'new')===status))&&words.every(w=>str.includes(w))
 });
 const pages=Math.max(1,Math.ceil(arr.length/size));page=Math.min(page,pages);
 const quiz=mode==='quiz';
 $('meta').innerHTML='<span>共 '+arr.length+' 题'+(quiz?' · 本轮已抽 '+seen.size+' 题':'')+'</span>'+(arr.length&&!quiz?btn(expanded?'收起本页答案':'展开本页答案','toggle'):'');
 if(!arr.length){$('cards').innerHTML='<article>'+(mode==='review'&&!pool.length?'在题卡上点击「待复习」或「收藏」，就能在这里找到它。':'没有匹配题目，请更换关键词或筛选条件。')+' <a href="#learn">浏览八股</a></article>';return}
 if(quiz){
 if(!current){
 const left=arr.filter(x=>!seen.has(x.id));
 if(!left.length){$('cards').innerHTML='<article>本轮已完成。 '+btn('再练一轮','restart')+'</article>';return}
 current=left[Math.floor(Math.random()*left.length)];seen.add(current.id);
 }
 $('meta').textContent='本轮已抽 '+seen.size+' 题 · 当前范围 '+arr.length+' 题';
 $('cards').innerHTML=card(current);return;
 }
 $('cards').innerHTML=arr.slice((page-1)*size,page*size).map(card).join('');
 if(pages>1)$('pager').innerHTML='<button data-act="prev" '+(page===1?'disabled':'')+'>上一页</button><select id="page" aria-label="页码">'+Array.from({length:pages},(_,i)=>option(i+1,(i+1)+' / '+pages)).join('')+'</select><button data-act="more" '+(page===pages?'disabled':'')+'>下一页</button>';
 if($('page'))$('page').value=page;
}
function clearFilters(){
 for(const id of ['search','category','source','status'])$(id).value='';
 for(const id of ['priority','fresh','linked','practice','sample'])$(id).checked=false;
}
function reset(){page=1;current=null;seen.clear();render()}
function route(){
 const [m,arg]=location.hash.slice(1).split('/');
 direct=m==='q'?Number(arg):null;mode=Object.hasOwn(modes,m)?m:'learn';expanded=!['quiz','code'].includes(mode);
 clearFilters();
 if(mode==='real'&&arg)$('source').value=arg;
 if(mode==='learn'&&arg)$('category').value=topics[Number(arg)-1]||'';
 reset();window.scrollTo(0,0);
}
window.addEventListener('hashchange',route);
$('tools').oninput=reset;
$('clear').onclick=()=>{clearFilters();reset()};
$('pager').onchange=e=>{page=Number(e.target.value);render();window.scrollTo(0,0)};
document.addEventListener('click',e=>{
 const nav=e.target.closest('a[href^="#"]');
 if(nav&&nav.hash===location.hash){e.preventDefault();route();return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.topic!=null){
  const i=Number(b.dataset.topic);
  if(direct||mode==='refs'){location.hash='learn/'+i;return}
  $('category').value=topics[i-1]||'';reset();window.scrollTo(0,0);return;
 }
 const act=b.dataset.act;if(!act)return;
 if(act==='restart'){reset();return}
 if(act==='toggle'){expanded=!expanded;render();return}
 if(['more','prev','next'].includes(act)){
  if(act==='next')current=null;else page+=act==='more'?1:-1;
  render();window.scrollTo(0,0);return;
 }
 const el=b.closest('article'),id=el.dataset.id,r=state[id]??={};
 if(act==='fav')r.fav=!r.fav;else r.mark=r.mark===act?'':act;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{storageError()}
 if(mode==='quiz'||(mode!=='review'&&!$('status').value)){
 const box=document.createElement('div');box.innerHTML=card(bank.find(x=>x.id===Number(id)));
 el.querySelector('.actions').replaceWith(box.querySelector('.actions'));updateProgress();
 }else render();
});
route();
