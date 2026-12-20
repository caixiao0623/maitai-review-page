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
function show(html,back,title){
 if(location.hash==='#red-publish'){
  try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}
 }
 el('msg').hidden=true
 app.innerHTML=(back?'<nav>'+btn('back','‹ 返回','')+'</nav><h2>'+title+'</h2>':'')+html
 if(back)on('back',back)
 window.scrollTo(0,0)
}
document.title=gym.name+'（'+gym.branch+'）'
function home(){
 show('<header><img src="gloves.svg" alt=""><div><small>'+esc(gym.branch)+'</small><h1>'+esc(gym.name)+'</h1><p>'+esc(gym.welcome)+'</p></div></header>'+
 btn('wifi',icon('wifi')+'<div>连接 WiFi<span>复制密码，查看步骤</span></div>','card')+
 btn('post',icon('edit')+'<div>写评价 / 发帖<span>分享你的训练体验</span></div>','card')+
 '<div class="banner">'+icon('gift')+esc(gym.banner)+'</div>'+storeEntry())
 if(el('store'))on('store',()=>say('请在大众点评搜索「'+document.title+'」'))
 if(el('storeCopy'))on('storeCopy',()=>copy(gym.dianping,'链接'))
 on('wifi',wifi);on('post',identity)
}
function wifi(){
 show('<div class="box">WiFi 名称<strong>'+esc(gym.wifi)+'</strong><br>密码<strong>'+esc(gym.password)+'</strong></div>'+btn('copy','复制密码')+
 '<h3>如何连接</h3>'+steps([['settings','打开手机「设置」'],['wifi','进入无线局域网或 WiFi，选择 '+esc(gym.wifi)],['paste','长按密码框，粘贴密码后点连接']]),home,'连接 WiFi')
 on('copy',()=>copy(gym.password,'密码'))
}
function identity(){
 const wxIcon='<span class="appicon wx"><svg viewBox="0 0 24 24" fill="#fff" stroke="none"><path d="M8.5 4C5 4 2 6.5 2 9.7c0 1.8 1 3.4 2.6 4.4L4 17l3-1.6c.5.1 1 .2 1.5.2h.4A6.2 6.2 0 0 1 8.7 13c0-3.2 2.9-5.8 6.5-5.8h.3C14.6 5.3 11.8 4 8.5 4Zm-2 4.2a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm4.5 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8ZM15.2 8.6c-3.1 0-5.6 2.1-5.6 4.8s2.5 4.8 5.6 4.8c.5 0 .9-.1 1.4-.2l2.6 1.4-.5-2.5c1.3-.9 2.1-2.2 2.1-3.5 0-2.7-2.5-4.8-5.6-4.8Zm-1.9 3.7a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Zm3.9 0a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6Z"/></svg></span>'
 show('<div class="apps">'+
 '<button class="appbtn" id="moments">'+wxIcon+'微信朋友圈</button>'+
 '<button class="appbtn" id="red"><span class="appicon xhs">小红书</span>小红书</button>'+
 '<button class="appbtn" id="dianping"><span class="appicon dp">点</span>大众点评</button></div>',home,'写评价 / 发帖')
 on('moments',()=>start('moments'));on('red',()=>start('red'));on('dianping',()=>start('dianping'))
}
let index,content,channel
function draw(){
 const list=drafts[channel]
 let n=Math.floor(Math.random()*(list.length-(index>=0?1:0)))
 if(index>=0&&n>=index)n++
 index=n
 content=list[n].replace(/\{(gym|c\d+|f\d+)\}/g,(_,key)=>key==='gym'?gym.name:(key[0]==='c'?gym.coaches:gym.features)[+key.slice(1)])
}
function start(k){channel=k;index=-1;draw();render(0)}
function storeEntry(){
 const label='大众点评 · '+esc(gym.name)+'主页'
 if(!/^https:\/\/.+/i.test(gym.dianping))return btn('store',label,'secondary')+'<p>门店链接待确认，请在大众点评搜索「'+esc(document.title)+'」。</p>'
 return '<a class="secondary" href="'+esc(gym.dianping)+'">'+label+'</a><p>打不开？点右上角在浏览器打开，或复制链接。</p>'+btn('storeCopy','复制链接','')+'<div class="box">'+esc(gym.dianping)+'</div>'
}
const inWechat=/MicroMessenger/i.test(navigator.userAgent)
const android=/Android/i.test(navigator.userAgent)
const statusBox='<div id="launchStatus" class="box" role="status" hidden></div>'
function momentsEntry(){
 const action=inWechat?btn('returnWx','关闭网页，返回微信'):'<a id="openWx" class="primary" href="weixin://">打开微信</a>'
 return '<p>请先复制文案、保存图片。回到微信后点「发现 → 朋友圈」。</p>'+action+statusBox+
 '<p>'+(inWechat?'网页没关闭？点左上角 × 返回微信。':'没有跳转？请从手机桌面打开微信。')+'</p>'
}
function redEntry(){
 if(!/^(https|xhsdiscover):\/\/.+/i.test(gym.red))return btn('missing','打开小红书 App')+'<p>请从桌面打开小红书。</p>'
 const target=android&&!inWechat&&gym.red==='xhsdiscover://home'
  ?'intent://home#Intent;scheme=xhsdiscover;package=com.xingin.xhs;end':gym.red
 if(inWechat)return btn('openRedGuide','打开小红书 App')+'<p>微信里不能直接跳 App，点红色按钮看引导，到浏览器后自动回到这一步。</p>'
 return '<a id="openRed" class="primary" href="'+esc(target)+'">打开小红书 App</a>'+statusBox+
 '<p>打开后点「+」，选相册里的训练照，粘贴文案。</p><p>无法打开时，请从桌面启动小红书。</p>'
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
 if(el('openRedGuide'))on('openRedGuide',()=>{try{history.replaceState(null,'','#red-publish')}catch(e){}el('guide').hidden=false})
 if(el('returnWx'))on('returnWx',()=>{
  const fail='请点左上角 × 关闭网页，再点「发现 → 朋友圈」。'
  launchFeedback('正在请求关闭网页…',fail)
  try{
   if(window.WeixinJSBridge&&typeof window.WeixinJSBridge.call==='function')window.WeixinJSBridge.call('closeWindow')
   else if(window.wx&&typeof window.wx.closeWindow==='function')window.wx.closeWindow()
   else el('launchStatus').textContent=fail
  }catch(e){el('launchStatus').textContent=fail}
 })
 if(el('openWx'))on('openWx',()=>launchFeedback('正在尝试打开微信…','仍在此页？请从桌面打开微信，点「发现 → 朋友圈」。'))
 if(el('openRed'))on('openRed',()=>launchFeedback('正在尝试打开小红书，请允许系统打开 App。',inWechat?
 '还在微信里？点屏幕最右上角「…」，选择在浏览器打开，再点「打开小红书 App」。也可以直接从手机桌面打开小红书。':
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
function render(step){
 const dp=channel==='dianping'
 const tabs=['选文案','选图片','去发布']
 let html=dp?'<p>进入大众点评商家页，按真实体验写评价。平台会核查照片信息，请自己拍照，不要使用图库图片。</p>':'<div class="bar">'+tabs.map((s,i)=>btn('t'+i,(i+1)+' '+s,i===step?'active':'')).join('')+'</div>'
 if(!step){
  html+='<div class="bar"><h3>'+(dp?'评价草稿（可选）':'编辑文案')+'</h3>'+btn('swap','换一条','')+'</div><p>请按亲身体验修改，核对教练姓名和内容。</p><textarea aria-label="文案" id="draft" rows="5"></textarea>'+btn('copy','复制文案',dp?'secondary':'primary')+(dp?jump(true):btn('next','下一步 · 选图片','secondary'))
 }else if(step===1){
  html+='<p>点图放大，长按大图保存到相册。</p><div class="grid">'+gym.images.map((im,i)=>btn('im'+i,'<img alt="'+esc(im.alt)+'" src="'+esc(im.src)+'">','')).join('')+'</div>'+btn('next','下一步 · 去发布')
 }else html+=channel==='red'?redEntry():momentsEntry()+steps([['chat','回到微信首页'],['compass','点底部「发现」'],['compass','进入「朋友圈」'],['camera','轻点右上角相机，发图文'],['paste','从相册选图片，长按输入框粘贴文案，确认后发表']])
 show(html,step?()=>render(step-1):identity,dp?'大众点评':channel==='red'?'小红书':'朋友圈')
 if(step===2&&channel==='red'){
  try{history.replaceState(null,'','#red-publish')}catch(e){}
 }
 bindLaunch()
 if(!dp)tabs.forEach((_,i)=>on('t'+i,()=>render(i)))
 if(!step){
  const field=el('draft')
  field.value=content
  field.oninput=()=>content=field.value
  on('swap',()=>{draw();field.value=content})
  on('copy',()=>copy(field.value,'文案'))
 }
 if(el('next'))on('next',()=>render(step+1))
 if(el('missing'))on('missing',()=>say(dp?'链接待配置，请在大众点评搜索门店':'链接待配置，请手动打开小红书'))
 if(el('link'))on('link',()=>copy(gym.dianping,'链接'))
 if(step===1)gym.images.forEach((im,i)=>on('im'+i,()=>{
  el('large').src=im.src
  el('modal').hidden=false
 }))
}
on('close',()=>el('modal').hidden=true)
el('large').onerror=()=>say('图片加载失败，请检查网络后重试')
if(location.hash==='#red-publish'){
 channel='red';index=-1;draw();render(2)
}else home()

on('guideClose',()=>el('guide').hidden=true)
el('guide').onclick=e=>{if(e.target.id==='guide')el('guide').hidden=true}
