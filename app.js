const el=id=>document.getElementById(id), app=el('app')
const paths={
 wifi:'M2 8Q12 0 22 8M5 12Q12 6 19 12M8 16Q12 12 16 16M12 20h.1',
 edit:'M13 4H4V21H20V12M9 16L10 12L19 3L22 6L13 15Z',
 gift:'M3 9H21V13H3ZM5 13V21H19V13M12 9V21M12 9Q2 9 6 4Q10 1 12 9Q14 1 18 4Q22 9 12 9',
 settings:'M3 6H7M11 6H21M3 17H14M18 17H21M7 3H11V9H7ZM14 14H18V20H14Z',
 paste:'M8 5H4V22H20V5H16M8 3H16V7H8ZM8 14L11 17L16 11',
 chat:'M6 18L4 21L5 16A10 8 0 1 1 9 18ZM9 10H9.2M15 10H15.2',
 compass:'M2 12A10 10 0 1 0 22 12A10 10 0 1 0 2 12M8 16L10 10L16 8L14 14Z',
 camera:'M2 7H7L9 4H15L17 7H22V20H2ZM8 13A4 4 0 1 0 16 13A4 4 0 1 0 8 13'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[k]+'"/></svg>'
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')
const btn=(id,label,cls='primary')=>'<button class="'+cls+'" id="'+id+'">'+label+'</button>'
const on=(id,f)=>el(id).onclick=f
const steps=items=>items.map(([k,s],i)=>'<div class="line">'+icon(k)+'<b>0'+(i+1)+'</b><div>'+s+'</div></div>').join('')
let timer
function say(s){
 clearTimeout(timer)
 el('msg').textContent=s
 el('msg').hidden=false
 timer=setTimeout(()=>el('msg').hidden=true,3300)
}
async function copy(s,label){
 if(!s.trim())return say('请先填写'+label)
 try{
  await navigator.clipboard.writeText(s)
 }catch(e){
  const t=document.createElement('textarea')
  t.readOnly=true
  t.value=s
  t.style.cssText='position:fixed;left:0;top:0;opacity:0'
  document.body.appendChild(t)
  let ok=false
  try{t.focus();t.select();t.setSelectionRange(0,s.length);ok=document.execCommand('copy')}catch(e){}
  t.remove()
  if(!ok)return say('复制失败，请长按'+label+'手动复制')
 }
 say(label+'已复制')
}
// 每次点进下一级只写一条历史。浏览器后退、前进和页面内返回共用同一条路径。
const screens={
 home:     {hash:'',             parent:null},
 wifi:     {hash:'#wifi',        parent:'home'},
 post:     {hash:'#post',        parent:'home'},
 moments:  {hash:'#moments',     parent:'post'},
 red:      {hash:'#red-publish', parent:'post'},
 dianping: {hash:'#dianping',    parent:'post'}
}
let activeScreen
function screenFromURL(){
 return Object.keys(screens).find(key=>screens[key].hash===location.hash)||'home'
}
function writeHistory(method,screen,from){
 const url=location.href.split('#')[0]+screens[screen].hash
 try{
  history[method]({maitai:screen,from},'',url)
  return true
 }catch(e){
  // 某些内嵌预览禁止写历史，仍允许使用页面内的返回。
  return false
 }
}
function display(screen,restore=false){
 activeScreen=screen
 if(screen==='home')home()
 else if(screen==='wifi')wifi()
 else if(screen==='post')platformMenu()
 else if(restore&&screen===channel)render()
 else start(screen)
}
function enter(screen){
 if(screen===activeScreen)return
 writeHistory('pushState',screen,activeScreen)
 display(screen)
}
function goUp(){
 const parent=screens[activeScreen].parent
 if(!parent)return
 const state=history.state
 if(state&&state.maitai===activeScreen&&state.from===parent&&history.length>1){
  history.back()
  return
 }
 // 独立打开的网址可能没有站内上一页，避免页面内返回误退到其他网站。
 writeHistory('replaceState',parent,null)
 display(parent)
}
function restoreLocation(){
 const next=screenFromURL()
 if(next!==activeScreen)display(next,true)
}
function initNavigation(){
 if('scrollRestoration' in history)history.scrollRestoration='manual'
 const first=screenFromURL()
 // 微信转到浏览器时可能自带空白页或外站历史，不能靠 history.length 判断。
 // 仅在首次直接打开子页时补齐其站内上级。重载、前进、后退均不重复插入。
 if(first!=='home'&&!history.state){
  const trail=[first]
  while(screens[trail[0]].parent)trail.unshift(screens[trail[0]].parent)
  for(let i=0;i<trail.length;i++){
   if(!writeHistory(i?'pushState':'replaceState',trail[i],trail[i-1]||null))break
  }
 }
 window.addEventListener('popstate',restoreLocation)
 window.addEventListener('hashchange',restoreLocation)
 display(first)
}
function show(html,title){
 el('guide').hidden=true
 el('msg').hidden=true
 app.innerHTML=(title?'<nav>'+btn('back','‹ 返回','')+'</nav><h2>'+title+'</h2>':'')+html
 if(title)on('back',goUp)
 window.scrollTo(0,0)
}
document.title=gym.name+'（'+gym.branch+'）'
function home(){
 show('<header><img src="gloves.svg" alt=""><div><small>'+esc(gym.branch)+'</small><h1>'+esc(gym.name)+'</h1><p>'+esc(gym.welcome)+'</p></div></header>'+
 btn('wifi',icon('wifi')+'<div>连接 WiFi<span>复制密码，查看步骤</span></div>','card')+
 btn('post',icon('edit')+'<div>写评价 / 发帖<span>分享你的训练体验</span></div>','card')+
 '<div class="banner">'+icon('gift')+esc(gym.banner)+'</div>'+storeEntry())
 on('store',()=>say('若未打开，请在大众点评搜索「'+document.title+'」'))
 on('wifi',()=>enter('wifi'))
 on('post',()=>enter('post'))
}
function wifi(){
 show('<div class="box">WiFi 名称<strong>'+esc(gym.wifi)+'</strong><br>密码<strong>'+esc(gym.password)+'</strong></div>'+btn('copy','复制密码')+
 '<h3>如何连接</h3>'+steps([['settings','打开手机「设置」'],['wifi','进入无线局域网或 WiFi，选择 '+esc(gym.wifi)],['paste','长按密码框，粘贴密码后点连接']]),'连接 WiFi')
 on('copy',()=>copy(gym.password,'密码'))
}
const platforms=[
 ['moments','微信朋友圈','data:image/jpeg;base64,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'],
 ['red','小红书','data:image/jpeg;base64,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'],
 ['dianping','大众点评','data:image/jpeg;base64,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']
]
function platformMenu(){
 const buttons=platforms.map(([key,label,file])=>btn(key,'<img class="appicon" alt="" src="'+file+'">'+label,'appbtn'))
 show('<div class="apps">'+buttons.join('')+'</div>','写评价 / 发帖')
 platforms.forEach(([key])=>on(key,()=>enter(key)))
}
let index,content,channel
function draw(){
 const list=drafts[channel]
 let n=Math.floor(Math.random()*(list.length-(index>=0?1:0)))
 if(index>=0&&n>=index)n++
 index=n
 content=list[n].replace(/\{(gym|c\d+|f\d+)\}/g,(_,key)=>key==='gym'?gym.name:(key[0]==='c'?gym.coaches:gym.features)[+key.slice(1)])
}
function start(k){channel=k;index=-1;draw();render()}
function storeEntry(){
 const label='大众点评 · '+esc(gym.name)+'主页'
 if(!/^https:\/\/.+/i.test(gym.dianping))return btn('store',label,'secondary')+'<p>门店链接待确认，请在大众点评搜索「'+esc(document.title)+'」。</p>'
 return '<a class="secondary" id="store" href="'+esc(gym.dianping)+'">'+label+'</a>'
}
const inWechat=/MicroMessenger/i.test(navigator.userAgent)
const android=/Android/i.test(navigator.userAgent)
const statusBox='<div id="launchStatus" class="box" role="status" hidden></div>'
function shortcut(hint,action,help){
 return '<div id="publish"><p class="launch-hint">'+hint+'</p>'+action+statusBox+
  '<p class="launch-help">'+help+'</p></div>'
}
function momentsEntry(){
 if(inWechat)return shortcut('复制文案、保存图片后，点下方按钮返回微信。',
  btn('returnWx','关闭网页，返回微信'),'没关闭？点左上角 ×，再进入「发现 → 朋友圈」。')
 return shortcut('备好图文后，点下方按钮跳转到微信。',
  '<a id="openWx" class="primary" href="weixin://">打开微信</a>',
  '若未跳转，请从手机桌面打开微信。')
}
function redEntry(){
 if(!/^(https|xhsdiscover):\/\/.+/i.test(gym.red))return btn('missing','打开小红书 App')+'<p>请从桌面打开小红书。</p>'
 if(inWechat)return shortcut('点下方按钮，查看如何从微信跳转到小红书。',
  btn('openRedGuide','打开小红书 App'),'切换浏览器前，请先复制文案、保存图片。')
 const target=android&&!inWechat&&gym.red==='xhsdiscover://post'
  ?'intent://post#Intent;scheme=xhsdiscover;package=com.xingin.xhs;end':gym.red
 return shortcut('备好图文后，点下方按钮跳转到小红书。',
  '<a id="openRed" class="primary" href="'+esc(target)+'">打开小红书 App</a>',
  '若未跳转，请从手机桌面打开小红书。')
}
function launchFeedback(now,later){
 const box=el('launchStatus')
 box.hidden=false
 box.textContent=now
 clearTimeout(box.timeout)
 box.timeout=setTimeout(()=>{
  if(document.hidden)box.hidden=true
  else box.textContent=later
 },1500)
}
document.addEventListener('visibilitychange',()=>{
 const box=el('launchStatus')
 if(document.hidden&&box){clearTimeout(box.timeout);box.hidden=true}
})
function bindLaunch(){
 if(el('openRedGuide'))on('openRedGuide',()=>{el('guide').hidden=false})
 if(el('returnWx'))on('returnWx',()=>{
  const fail='请点左上角 × 关闭网页，再点「发现 → 朋友圈」。'
  launchFeedback('正在请求关闭网页…',fail)
  try{
   if(window.WeixinJSBridge&&typeof window.WeixinJSBridge.closeWindow==='function')window.WeixinJSBridge.closeWindow()
   else if(window.WeixinJSBridge&&typeof window.WeixinJSBridge.call==='function')window.WeixinJSBridge.call('closeWindow')
   else if(window.wx&&typeof window.wx.closeWindow==='function')window.wx.closeWindow()
   else el('launchStatus').textContent=fail
  }catch(e){el('launchStatus').textContent=fail}
 })
 if(el('openWx'))on('openWx',()=>launchFeedback('正在尝试打开微信…','仍在此页？请从桌面打开微信，点「发现 → 朋友圈」。'))
 if(el('openRed'))on('openRed',()=>launchFeedback('正在尝试打开小红书，请允许系统打开 App。',
  '还没打开？请确认手机已安装小红书，或从桌面手动打开。'))
}
function jump(dp){
 const label=dp?'去大众点评写评价':'打开小红书 App'
 const link=dp?gym.dianping:gym.red
 const valid=dp?/^https:\/\/.+/i.test(link):/^(https|xhsdiscover):\/\/.+/i.test(link)
 const manual=dp?'请手动打开大众点评，搜索「'+esc(document.title)+'」，进入商家页写评价。':'请手动打开小红书，点「+」，选择已保存的照片，粘贴文案后自行发布。'
 return (valid?'<a class="primary" href="'+esc(link)+'">'+label+'</a>':btn('missing',label))+
 '<p>'+(valid?'微信里打不开？点右上角「…」选择在浏览器打开。':'链接待配置。')+manual+'</p>'+
 (valid&&dp?btn('link','复制链接','secondary')+'<div class="box">'+esc(link)+'</div>':'')
}
// Stable selection for the current Shanghai date, without loading the other files.
function dailyPhotos(time=Date.now()){
 const pool=gym.images.slice()
 let seed=Math.floor((time+8*3600000)/86400000)
 const count=Math.min(pool.length,10)
 for(let i=0;i<count;i++){
  seed=(seed+0x6D2B79F5)|0
  let x=Math.imul(seed^(seed>>>15),1|seed)
  x^=x+Math.imul(x^(x>>>7),61|x)
  const r=((x^(x>>>14))>>>0)/4294967296
  const j=i+Math.floor(r*(pool.length-i))
  const pick=pool[j]
  pool[j]=pool[i]
  pool[i]=pick
 }
 return pool.slice(0,count)
}
function gallery(photos){
 const save='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3V15M6 9L12 15L18 9M4 16V21H20V16"/></svg>保存'
 return '<div class="grid">'+photos.map(({src,alt},i)=>
  '<div><img src="'+esc(src)+'" alt="'+esc(alt)+'" width="900" height="1200">'+
  '<a download href="'+esc(src)+'" aria-label="保存第'+(i+1)+'张图片">'+save+'</a></div>'
 ).join('')+'</div>'
}
async function savePhoto(event){
 const link=event.currentTarget
 const image=link.previousElementSibling
 const fallback='未保存？请长按上方图片，选择保存到相册。'
 if(!image.naturalWidth){
  event.preventDefault()
  return say(image.complete?'图片加载失败，请刷新后重试':'图片加载中，请稍后再试')
 }
 const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 if((ios||inWechat)&&navigator.share&&navigator.canShare&&window.File){
  event.preventDefault()
  try{
   const response=await fetch(link.href,{cache:'force-cache'})
   if(!response.ok)throw Error()
   const blob=await response.blob()
   const file=new File([blob],link.download,{type:blob.type})
   const data={files:[file]}
   if(navigator.canShare(data)){
    await navigator.share(data)
    return
   }
  }catch(e){
   if(e.name==='AbortError')return say('已取消分享，也可长按图片保存')
  }
  const download=link.cloneNode(false)
  document.body.appendChild(download)
  download.click()
  download.remove()
 }
 say('请查看下载项。'+fallback)
}
function render(){
 const dp=channel==='dianping'
 const photos=dp?[]:dailyPhotos()
 const heading=(n,label)=>'<h3><b>'+n+'</b>'+label+'</h3>'
 const editor='<section><div class="bar">'+(dp?'<h3>评价草稿（可选）</h3>':heading(1,'选文案'))+btn('swap','换一条','')+'</div>'+
  '<p>请根据亲身体验修改文案，核对教练姓名。</p><textarea id="draft" aria-label="文案" rows="3"></textarea>'+btn('copy','复制文案','secondary')+'</section>'
 const launch=dp?'':channel==='red'?redEntry():momentsEntry()
 const details=dp?'<section><h3>写真实评价</h3><p>平台会核查照片信息，请使用自己拍摄的照片，不要用图库图片。</p>'+jump(true)+'</section>':
  '<section>'+heading(2,'选图片')+'<p>点「保存」下载或分享。若出现分享面板，请选「存储图像」。保存不了时长按图片，或在浏览器中重试。</p>'+gallery(photos)+'</section>'+
  '<section>'+heading(3,'发布说明')+(channel==='red'?
   '<p>打开小红书，点「+」，选择保存的训练照，粘贴文案，确认后发布。</p>':
   steps([['chat','返回微信首页'],['compass','点「发现」→「朋友圈」'],['camera','轻点右上角相机，从相册选图'],['paste','长按粘贴文案，确认后发表']]))+'</section>'
 show(launch+editor+details,platforms.find(item=>item[0]===channel)[1])
 const field=el('draft')
 field.value=content
 // 浏览器前进回到本次草稿时保留编辑，但不会将其写进网址或本地存储。
 field.oninput=()=>{content=field.value}
 on('swap',()=>{draw();field.value=content})
 on('copy',()=>copy(field.value,'文案'))
 document.querySelectorAll('.grid a').forEach((link,i)=>{
  link.download='maitai-'+photos[i].id+'.jpg'
  link.onclick=savePhoto
 })
 if(el('link'))on('link',()=>copy(gym.dianping,'链接'))
 if(el('missing'))on('missing',()=>say(dp?'请在大众点评搜索门店':'请手动打开小红书'))
 bindLaunch()
}
on('guideClose',()=>el('guide').hidden=true)
initNavigation()
