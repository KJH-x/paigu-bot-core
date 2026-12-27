const $ = id => document.getElementById(id);
const symbols = {
  board:'M3 4h18v16H3zM3 10h18M10 10v10',
  shop:'M3 9 5 4h14l2 5M3 9q0 6 6 2 3 4 6 0 6 4 6-2ZM5 13v7h14v-7M10 20v-5h4v5',
  bill:'M5 3l3 1 4-1 4 1 3-1v18l-3-1-4 1-4-1-3 1ZM9 9h6m-6 4h4',
  replay:'M3 5v6h6M4 10a8.5 8.5 0 1 1 2 8m6-11v5l3 2',
  eye:'M2 12Q12-3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  settings:'M4 6h6m4 0h6M4 18h10m4 0h2M4 12h2m4 0h10M10 4h4v4h-4ZM6 10h4v4H6ZM14 16h4v4h-4Z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
  msg:'M4 4h16v13H9l-5 4zm4 5h8m-8 4h5',
  check:'m5 12 5 5L20 7', arrow:'m9 6 6 6-6 6', close:'m6 6 12 12M18 6 6 18',
  down:'m6 9 6 6 6-6', back:'m10 6-6 6 6 6M4 12h16',
  box:'m3 7 9-5 9 5v10l-9 5-9-5Zm0 0 9 5 9-5M12 12v10M7.5 4.5l9 5',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
  alert:'M12 3 2 20h20ZM12 9v4m0 3v.4', next:'M5 12h14m-6-6 6 6-6 6',
  people:'M15 21v-2a6 5 0 0 0-12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M17 4q5 3 0 7m0 4q5 0 4 6',
  plus:'M12 5v14M5 12h14', up:'M6 17v-2q0-6 6-6h8m-5-5 5 5-5 5',
  tag:'M3 3h9l9 9-9 9-9-9ZM8 8h.1', collapse:'M3 4h18v16H3zM14 4v16',
};
function icon(name, size=18) {
  return `<svg class="icon" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[name]}"/></svg>`;
}
const faces = [
  ['米露','#ffdacf','M9 20Q0-2 13 4L20 17M23 15Q28-4 34 6L31 20','M13 15 10 8m17 7 3-7'],
  ['绯绯','#ffa86d','M6 24 3 6l13 8m9 0L37 6l-3 18','M8 15l-1-4 6 4m15 0 5-4-1 5'],
  ['豆包','#e7b184','M4 21Q-1 5 15 12m11 0q15-7 10 9','M7 16h3m21 0h2'],
  ['乌丸','#a4a5d9','M6 24 5 7l11 7m8 0 11-7-1 16','M9 15v-3m22 3v-3'],
  ['泡泡','#8bcee3','M14 14Q9 8 17 8l3 4q7-8 6-1l-3 4',''],
  ['松松','#c3d788','M8 20Q-2 12 7 7l9 9m8 0 9-9q8 4-1 13','M9 15l-2-4m25 0-2 4'],
];
function face(i) {
  const [,color,ears,inner] = faces[i];
  return `<svg aria-hidden="true" width="36" height="36" viewBox="0 0 40 40" class="face">
    <g stroke="#4d4545" stroke-width="1.45" fill="${color}" stroke-linejoin="round">
    <path d="${ears}"/><ellipse cx="20" cy="23.5" rx="15.7" ry="12.5"/>
    <path d="${inner}" stroke="#de846d" stroke-width="2.6" stroke-linecap="round"/></g>
    <path d="M8 26Q9 16 20 21 31 16 32 26 32 34 20 34 8 34 8 26" fill="#fff5dd"/>
    <g fill="#453632"><ellipse cx="14" cy="24" rx="1.6" ry="2.1"/><ellipse cx="26" cy="24" rx="1.6" ry="2.1"/>
    <path d="M18 26q2-1 4 0l-2 2Z"/><path d="M17 28q1 2 3 0 1 2 3 0" stroke="#453632" fill="none" stroke-linecap="round"/></g>
    <path d="M10 28h2m16 0h2" stroke="#fa9888" stroke-linecap="round" stroke-width="2.4"/></svg>`;
}
const pages = [['board','排谷现场'],['shop','开团准备'],['bill','结算试算'],['replay','复盘']];
const products = [
  {name:'圆形徽章', price:25, slots:[
    ['小满','柠檬','冬青','阿梨','七七'],
    ['小禾','栗子','小满','桃子',''],
    ['南瓜','阿梨','星野','',''],
    ['阿梨','柚子','布丁','小满','米粒'],
    ['朵朵','小禾','木木','',''],
    ['冬青','七七','','','']
  ]},
  {name:'亚克力立牌',price:45,slots:[
    ['星野','木木','小禾'],['布丁','米粒','阿梨'],['小满','南瓜',''],
    ['米粒','', ''],['七七','柚子',''],['阿梨','桃子','']
  ]}
];
const events = [
  ['21:08:16','小满','排 徽章 乌丸 1',0,3,3],
  ['21:07:54','青团','排 徽章 松酥 1',0,5,2,'未识别「松酥」，可能是「松松」。'],
  ['21:06:21','阿梨','排 立牌 绯绯 1',1,1,2],
  ['21:05:40','星野','排 徽章 豆包 1',0,2,2],
  ['21:04:39','流萤','排 立牌 小黑 1',1,3,1,'「小黑」没有匹配到款式，请核对是否指乌丸。'],
  ['21:03:04','柠檬','排 徽章 米露 0',0,0,null,'数量必须在 1 到 99 之间。'],
  ['21:02:10','米粒','排 徽章 乌丸 1',0,3,4],
  ['21:01:05','小禾','排 立牌 米露 1',1,0,2]
];
const corrected = new Set();
let page = 'board', product = 0, filter = 0, focus = null, query = '', gaps = false;
let publicView = false, member = '', mobileBox = 2, replayAt = 7, strategy = 0;
let collapsed = false;
const count = p => products[p].slots[0].length;
function owner(p,r,b) {
  const original = products[p].slots[r][b];
  if (original) return original;
  for (const k of corrected) {
    const e = events[k];
    if (e[3]===p && e[4]===r && e[5]===b) return e[1];
  }
  return '';
}
const boxes = p => Array.from({length:count(p)},(_,i)=>i);
const missing = (p,b) => faces.map((f,i)=>owner(p,i,b) ? '' : f[0]).filter(Boolean);
const complete = p => boxes(p).filter(b=>!missing(p,b).length).length;
const num = i => String(i+1).padStart(2,'0');
const status = i => corrected.has(i) ? '已核对' : !events[i][6] ? '已排入' : events[i][5]===null ? '已拒绝' : '待核对';
const pending = () => events.filter((e,i)=>status(i)==='待核对').length;
const main = $('main'), modal = $('dialog');
const btn = (action, text, cls='', attr='') => `<button type="button" class="${cls}" data-act="${action}" ${attr}>${text}</button>`;
const selected = yes => `aria-pressed="${!!yes}"`;
const panelTitle = (s,right='') => `<div class="bar"><h2>${s}</h2>${right}</div>`;
const notice = s => `<div class="note">${icon('alert',17)}<span>${s}</span></div>`;
const back = (action='list',label='返回消息') => btn(action,icon('back',16)+label,'link');
function render() {
  $('nav').innerHTML = publicView ? '<b>团员查排位 · 只读</b>' : pages.map(([id,name])=>
    btn('go:'+id,icon(id)+name,'',page===id?'aria-current="page"':'')).join('');
  $('tools').innerHTML = publicView ? btn('public',icon('back')+'退出预览','outline') :
    btn('tools',icon('settings'),'plain','aria-label="设置与工具" title="设置与工具"')+
    btn('public',icon('eye')+'团员视角','outline');
  main.innerHTML = `<section class="hero">
    <div class="row"><span class="phase"><i></i>全员可改</span><span>明天 · 周日 22:00 转结算</span></div>
    <h1>月光邮局 <span>·</span> 冬日限定</h1>
    <div class="row sub">${publicView?'只读查询 · 群内排谷':btn('round','第 03 期'+icon('down',15))} <span class="rule"></span> 示例 · 21:08 更新</div>
  </section>
  <div id="work"></div>`;
  renderWork();
}
function renderWork() {
  const work = $('work');
  if(publicView) { work.innerHTML = memberPage(); return; }
  if(page!=='board') {
    work.innerHTML = page==='bill'?billPage():page==='shop'?shopPage():replayPage();
    return;
  }
  work.innerHTML = `<div class="workspace ${collapsed?'wide':''} ${focus?'inspecting':''}">
    <section class="sheet board">
      <div class="bar heading">
        <h2>拼团排位</h2>${collapsed?'':btn('pending',icon('msg',16)+'待核对 '+pending(),'shortcut link')}
        <div class="row">
          <label class="search">${icon('search',17)}<input id="query" type="search" placeholder="查团员或款式" aria-label="查团员或款式"></label>
          ${btn('gaps',icon('box',16)+'只看未满盒','outline',selected(gaps))}
          ${collapsed?btn('fold',icon('msg',16)+'消息 '+pending(),'outline'):''}
        </div>
      </div>
      <div id="tabs"></div><div id="grid"></div>
    </section>
    ${collapsed?'':`<aside id="side" class="sheet" aria-label="消息与排位详情">${side()}</aside>`}
  </div>`;
  $('query').value=query;
  drawGrid();
}
function productTabs() {
  return `<div class="product-tabs">${products.map((p,i)=>btn('product:'+i,icon(i?'tag':'box',16)+p.name+`<small>${complete(i)} 盒成团</small>`,'',selected(i===product))).join('')}</div>`;
}
function drawGrid() {
  $('tabs').innerHTML=productTabs();
  const p=product;
  const q=query.trim();
  const visibleBoxes=boxes(p).filter(b=>(!gaps||missing(p,b).length)&&
    (!q||faces.some(([name],r)=>name.includes(q)||owner(p,r,b).includes(q))));
  if(!visibleBoxes.includes(mobileBox)) mobileBox=visibleBoxes[0];
  const narrow=matchMedia('(max-width:600px)').matches;
  const rows=faces.map((_,r)=>r).filter(r=>!q||faces[r][0].includes(q)||visibleBoxes.some(b=>(!narrow||b===mobileBox)&&owner(p,r,b).includes(q)));
  const cols=visibleBoxes.map(b=>{
    const n=missing(p,b).length;
    return `<th scope="col" class="${b===mobileBox?'here':''}">${btn('box:'+b,`第 ${b+1} 盒<span class="${n?'open':'full'}">${n?'缺 '+n+' 位':icon('check',13)+'已成团'}</span>`)}</th>`;
  }).join('');
  const body=rows.map(r=>`<tr>
    <th scope="row">${btn('row:'+r,face(r)+faces[r][0])}</th>
    ${visibleBoxes.map(b=>{
      const who=owner(p,r,b);
      const hot=focus && focus.r===r && focus.b===b;
      const lit=q && (who.includes(q)||faces[r][0].includes(q));
      return `<td class="${b===mobileBox?'here':''}">${btn('slot:'+r+':'+b,who||'空位',
        [who?'taken':'empty',hot?'hot':'',lit?'found':''].join(' '),
        `aria-label="${faces[r][0]} 第${b+1}盒 ${who||'空位'}" ${selected(hot)}`)}</td>`;
    }).join('')}
  </tr>`).join('');
  const first=narrow?mobileBox:boxes(p).find(b=>missing(p,b).length);
  const full=first===undefined||!missing(p,first).length;
  const summary=first===undefined?'所有盒均已成团':full?`第 ${first+1} 盒已成团`:`第 ${first+1} 盒还缺 ${missing(p,first).length} 位 · ${missing(p,first).join('、')}`;
  $('grid').innerHTML=`<div class="mobile-box">${visibleBoxes.map(b=>btn('mobile:'+b,`${b+1} 盒`,'',selected(mobileBox===b))).join('')}</div>
  ${body && cols?`<table aria-label="${products[p].name}排位"><thead><tr><th scope="col">款式 <small>¥${products[p].price} / 件</small></th>${cols}</tr></thead><tbody>${body}</tbody></table>`:
    `<div class="nothing">${q?'没找到对应的团员或款式':'当前商品已经全部成团'}${btn('clear','显示全部排位','link')}</div>`}
  <div class="tip">${icon('box',20)}<b>${q?'匹配 '+visibleBoxes.length+' 盒':summary}</b>${q?btn('clear','取消筛选','link'):full?'':btn('box:'+first,'查看缺位'+icon('arrow',15),'link')}</div>`;
}
function side() {
  if(focus) return inspect();
  const shown=events.map((_,i)=>i).filter(i=>!filter||status(i)===(filter===1?'待核对':'已拒绝'));
  return `<div class="bar heading"><h2>消息动态</h2>${btn('fold',icon('collapse'),'plain','aria-label="折叠消息" title="折叠消息"')}</div>
    <div class="filters">${['全部','待核对 <b>'+pending()+'</b>','已拒绝 1'].map((s,i)=>btn('filter:'+i,s,'',selected(i===filter))).join('')}</div>
    <div class="messages">${shown.map(i=>{
      const [t,who,text]=events[i];
      const flag=status(i);
      return btn('event:'+i,`<span class="avatar v${i%5}">${who[0]}</span><span class="grow">
        <span class="row"><strong>${who}</strong><time>${t}</time></span>
      <span class="line">${text}</span></span><span class="flag ${flag==='待核对'?'warn':flag==='已拒绝'?'reject':''}">${flag}</span>`,'message');
    }).join('')||'<div class="nothing">没有待核对的消息</div>'}</div>`;
}
function inspect() {
  const {r,b,k} = focus;
  const p=product, prod=products[p].name;
  const miss=missing(p,b);
  const heading=`<div class="bar detail">${back()}${btn('list',icon('close'),'plain','aria-label="关闭详情"')}</div>`;
  if(r===null) {
    return heading+`<div class="read"><h2>${prod} · 第 ${b+1} 盒</h2>
      <p>${miss.length?'还缺 '+miss.length+' 位。点击款式查看对应空位。':'这盒已成团。点击款式查看认领人。'}</p>
      ${faces.map(([name],i)=>miss.length&&owner(p,i,b)?'':btn('slot:'+i+':'+b,face(i)+name+'<span class="push">'+(owner(p,i,b)||'空位')+'</span>'+icon('arrow',15),'linebtn')).join('')}</div>`;
  }
  const event=events[k];
  if(event && b===null) return heading+`<div class="read"><h2>未计入排位</h2><blockquote>${event[1]} · ${event[2]}</blockquote>${notice(event[6])}<p>请核对原始数量。该消息没有占用任何位置。</p></div>`;
  const who=owner(p,r,b);
  const msg=event?`<p>${event[1]} · ${event[0]}</p><blockquote>${event[2]}</blockquote>`:'';
  const pendingHere=event&&status(k)==='待核对';
  return heading+`<div class="read">
    <div class="row">${face(r)}<h2>${faces[r][0]} · 第 ${b+1} 盒</h2></div>
    <p>${prod}　·　${who?'认领人 '+who:'空位'}　·　${miss.length?'尚未成团':'已成团'}</p>
    ${msg}
    ${pendingHere ? notice(event[6])+`<p>这是候选位置，尚未排入。请先向团员核实本意。</p>
      <div class="impact"><b>若确认为「${faces[r][0]}」</b><p>第 ${b+1} 盒 · 缺 ${miss.length} 位 → ${miss.length===1?'整盒成团':'缺 '+(miss.length-1)+' 位'}</p></div>
      ${btn('review:'+k,'预览核对结果'+icon('next'),'solid block')}`:
      who?`${corrected.has(k)?'<p>已在本次演示中核对。刷新后恢复示例。</p>':''}
      ${btn('member:'+who,'查看 '+who+' 的全部认领'+icon('arrow'),'linebtn')}
      ${k>=0?btn('replay:'+k,'在复盘中查看原消息'+icon('arrow'),'linebtn'):''}`:
      `<p>没有匹配到待核对的消息。空位不计入试算。</p>`}
    ${btn('box:'+b,(miss.length?'查看本盒缺位':'查看本盒全部款式')+icon('arrow'),'linebtn')}
    </div>`;
}
function people() {
  const list=new Set();
  products.forEach((_,p)=>faces.forEach((_,r)=>boxes(p).forEach(b=>{
    const name=owner(p,r,b);
    if(name) list.add(name);
  })));
  return [...list];
}
function claims(name) {
  const rows=[];
  products.forEach((prod,p)=>faces.forEach(([variant],r)=>boxes(p).forEach(b=>{
    if(owner(p,r,b)===name) rows.push({title:prod.name,variant,r,b,p,ok:!missing(p,b).length});
  })));
  return rows;
}
function claimList(name) {
  const list=claims(name);
  return `<div class="summary"><strong>${name}</strong>　${list.filter(a=>a.ok).length} 件已成团 · ${list.filter(a=>!a.ok).length} 件待成团</div>
    ${list.map(a=>`<div class="linebtn">${face(a.r)}
      <div class="grow"><b>${a.title} · ${a.variant}</b><small>第 ${a.b+1} 盒 · 1 件</small></div>
      <span class="flag ${a.ok?'':'warn'}">${a.ok?'已成团':'待成团'}</span></div>`).join('')}`;
}
function memberPage() {
  return `<section class="sheet public">
    <h2>查我的认领</h2><p>按本期展示名查询，未成团的认领暂不计价。</p>
    <label class="search">${icon('search')}<input type="search" id="person" placeholder="输入团员展示名" aria-label="输入团员展示名"></label>
    <div id="results">${personResults('')}</div>
    <details><summary>看全团排位与缺位</summary>${products.map((prod,p)=>
      `<h3>${prod.name}</h3>${boxes(p).map(b=>`<details class="bybox"><summary>第 ${b+1} 盒 · ${missing(p,b).length?'缺 '+missing(p,b).join('、'):'已成团'}</summary>
      ${faces.map(([name],r)=>`<div class="linebtn">${face(r)} ${name}<b class="push">${owner(p,r,b)||'空位'}</b></div>`).join('')}</details>`).join('')}`).join('')}</details>
    <details><summary>排位动态</summary>${events.filter((e,i)=>status(i)==='已排入'||corrected.has(i)).map(e=>`<p>${e[0]}　${e[1]} · ${products[e[3]].name} ${faces[e[4]][0]} · 第 ${e[5]+1} 盒</p>`).join('')}</details>
  </section>`;
}
function personResults(text) {
  const names = people().filter(n=>n.includes(text));
  if(!names.length) return '<p>没有找到匹配的认领，请检查本期展示名。</p>';
  const target = names.length===1 ? names[0] : member;
  return `<div class="choices">${names.slice(0,text?names.length:4).map(n=>btn('choose:'+n,n,'outline',selected(target===n))).join('')}</div>
    ${target && names.includes(target)?claimList(target):''}`;
}
function shopPage() {
  return `<section class="sheet content">
    ${panelTitle('开团准备',btn('round','轮次库'+icon('down',15),'outline'))}
    <p>第 03 期 · 已启用　 /　 轮次标识 winter-03</p>
    <div class="split">
      <section><h3>商品目录</h3><p>只报角色名时，优先匹配靠前的拼团商品。</p>
      ${products.map((prod,i)=>btn('catalog:'+i,`<span class="index">${num(i)}</span><b>${prod.name}</b><span class="push">拼团 · 6 款</span>${icon('arrow')}`,'linebtn')).join('')}
      ${btn('check','校验本轮商品'+icon('check'),'solid')}</section>
      <section><h3>本轮安排</h3><p>开始时间按群消息时间判定。</p>
      ${[['周五 20:00','开放单领'],['周五 22:00','优先排谷'],['今天 · 周六 00:00','全员可改'],['明天 · 周日 22:00','开始结算']].map(([time,title],i)=>`<div class="linebtn ${i===2?'current':''}">${icon('clock')}<strong>${title}</strong><span class="push">${time}</span></div>`).join('')}</section>
    </div></section>`;
}
function billPage() {
  const totals = products.map((prod,p)=>complete(p)*faces.length*prod.price);
  const total = totals[0]+totals[1];
  const n = products.reduce((sum,prod,p)=>sum+complete(p),0);
  const plans=[[300,total-300],[total-150,150]];
  const amounts=plans[strategy];
  const first=amounts[0];
  const off=first>=400?30:0;
  return `<section class="sheet content">
    ${panelTitle('结算试算',btn('go:board',icon('back')+'返回排位','outline'))}
    <p>本期仅演示普通拼团。仅计入完整的盒，试算不会下单。</p>
    <div class="split">
      <section><h3>核对成团范围</h3><p>${n} 盒 · ${n*6} 件进入试算</p>
        ${products.map((prod,p)=>btn('locate:'+p,`<b>${prod.name}</b><span>${complete(p)} 盒 × ¥${prod.price*6}</span><b class="push">¥${totals[p]}</b>${icon('arrow')}`,'linebtn')).join('')}
        <div class="total">商品标价合计 <strong>¥${total}</strong></div>
        ${pending()?notice('还有 '+pending()+' 条待核对消息，核对后成团数量可能改变。')+btn('pending','查看待核对消息'+icon('arrow'),'link'):'<p>待核对消息已全部处理。</p>'}
      </section>
      <section><h3>比较下单方案</h3>
        <p>首包满 ¥400 减 ¥30，单包标价满 ¥250 赠 1 份特典。</p>
        <div class="choices">${['特典优先','折扣优先'].map((s,i)=>btn('plan:'+i,`<span>${s}<small>${plans[i].filter(v=>v>=250).length} 份 · ¥${total-(plans[i][0]>=400?30:0)}</small></span>`,'outline',selected(i===strategy))).join('')}</div>
        ${amounts.map((a,i)=>`<div class="linebtn"><b>第 ${i+1} 包</b><span>¥${a}</span><span class="push">${a>=250?'特典 × 1':'无特典'} · 减 ¥${i?0:off}</span></div>`).join('')}
        <div class="total">预计实付 <strong>¥${total-off}</strong></div>
        <small>示例仅比较两种分包方式，未计算个人减均。</small>
      </section>
    </div></section>`;
}
function replayPage() {
  const i=7-replayAt;
  const [t,who,text,p,r,b,reason]=events[i];
  return `<section class="sheet content">
    ${panelTitle('消息复盘',btn('go:board',icon('back')+'返回排位','outline'))}
    <p>最近 8 条原始消息 · 按时间顺序查看，不改变当前排位。</p>
    <div class="split">
      <section><h3>第 ${replayAt+1} 条 / 8</h3>
        <p>${t}　${who}</p><blockquote>${text}</blockquote>
        <div class="bar">${btn('step:-1','上一条','outline',replayAt===0?'disabled':'')}${btn('step:1','下一条','outline',replayAt===7?'disabled':'')}</div>
      </section>
      <section><h3>当时的处理结果</h3>
        <p>${products[p].name} · ${faces[r][0]}${b===null?'':reason?' · 候选位置（未排入）':' · 第 '+(b+1)+' 盒'}</p>
        ${reason?notice(reason):`<div class="impact">${face(r)} 空位　→　<b>${who}</b></div>`}
        <p>${reason?'原消息未计入当时的排位。':'认领成功，新增 1 件。'}</p>
        ${btn('event:'+i,'回到现场核对'+icon('arrow'),'link')}
      </section>
    </div></section>`;
}
function dialog(title,body) {
  modal.innerHTML=`<div class="bar"><h2 id="dialog-title">${title}</h2>${btn('dismiss',icon('close'),'plain','aria-label="关闭"')}</div>${body}`;
  if(!modal.open) modal.showModal();
}
function showOptions(action,i) {
  if(action==='member') dialog('本轮认领',claimList(i));
  if(action==='review') {
    const [,name,,p,r,b]=events[i];
    dialog('核对预览',`<p>仅演示核实后的排位变化，不改动原消息。</p>
      <div class="impact">${face(r)}${products[p].name} · ${faces[r][0]} · 第 ${b+1} 盒</div>
      <div class="linebtn">认领人 <b class="push">空位　→　${name}</b></div>
      <div class="linebtn">已成团 <b class="push">${complete(p)} 盒　→　${complete(p)+1} 盒</b></div>
      <div class="choices">${btn('dismiss','返回','outline')}${btn('apply:'+i,'仅在演示中应用','solid')}</div>`);
  }
  if(action==='row') dialog(faces[i][0]+' · '+products[product].name,
    boxes(product).map(b=>btn('slot:'+i+':'+b,`第 ${b+1} 盒 <b class="push">${owner(product,i,b)||'空位'}</b>${icon('arrow')}`,'linebtn')).join(''));
  if(action==='round') dialog('轮次库',`<p>当前演示只有一轮。切换轮次与重放消息分开操作。</p><div class="impact">月光邮局 · 冬日限定　 /　 已启用</div>
    <p>第 03 期　·　标识 winter-03</p>${btn('go:shop','查看开团安排'+icon('arrow'),'linebtn')}`);
  if(action==='tools') dialog('设置与工具',`<p>仅预览功能分组，演示数据不会写入本地服务。</p>
    <details><summary>群接入与解析</summary><p>群白名单、连接状态、模型与规则。演示未连接 QQ，也不会发送消息。</p></details>
    <details><summary>成员与别名</summary><p>成员展示名、匹配别名与成员缓存。本期用虚构名字演示。</p></details>
    <details><summary>数据与演练</summary><p>快照备份、导入和独立模拟环境。实团环境中不提供模拟重置。</p></details>
    ${btn('reset','还原本次演示','outline')}`);
  if(action==='catalog') dialog(products[i].name,`<p>拼团 · 调价只作用于变体。以下为当前价目预览。</p>
    ${faces.map(([n],r)=>`<div class="linebtn">${face(r)} ${n}<span class="push">¥${products[i].price} ＋ 0 ＝ ¥${products[i].price}</span></div>`).join('')}`);
  if(action==='check') dialog('示例目录校验',`<div class="impact">${icon('check')} 两个拼团商品均已填写款式和价格。</div><p>同名款式优先匹配「圆形徽章」。正式启用前还要检查别名、阶段和优先名单。</p>${btn('go:board','查看排位'+icon('next'),'solid')}`);
}
function inspectSlot(p,r,b,k) {
  if(product!==p || (gaps && b!==null && !missing(p,b).length)) gaps=false;
  if(query && (r===null||!faces[r][0].includes(query)&&!owner(p,r,b).includes(query))) query='';
  product=p;
  collapsed=false;
  page='board';
  if(b!==null) mobileBox=b;
  focus={r,b,k};
}
function resetView() {
  focus=null; query=''; gaps=false; collapsed=false;
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button[data-act]');
  if(!target) return;
  const [action,key,index]=target.dataset.act.split(':');
  const i=Number(key), j=Number(index);
  if(['row','round','check','catalog','member','tools','review'].includes(action)) {
    showOptions(action,action==='member'?key:i);
    return;
  }
  if(modal.open) modal.close();
  switch(action) {
    case 'dismiss':return;
    case 'reset':location.reload();return;
    case 'go':page=key;break;
    case 'public':publicView=!publicView; member='';break;
    case 'choose':member=key;$('results').innerHTML=personResults($('person').value.trim());return;
    case 'filter':filter=i;$('side').innerHTML=side();return;
    case 'pending':resetView();filter=1;page='board';break;
    case 'list':focus=null;break;
    case 'fold':collapsed=!collapsed;break;
    case 'locate':page='board';resetView();product=i;mobileBox=0;break;
    case 'product':resetView();product=i;mobileBox=boxes(i).find(b=>missing(i,b).length)??0;break;
    case 'gaps':gaps=!gaps;focus=null;break;
    case 'clear':resetView();break;
    case 'mobile':mobileBox=i;focus=null;break;
    case 'box':inspectSlot(product,null,i,-1);break;
    case 'slot': {
      const k=events.findIndex(ev=>ev[3]===product&&ev[4]===i&&ev[5]===j);
      inspectSlot(product,i,j,k);break;
    }
    case 'event': {
      const [,,,p,r,b]=events[i];
      query='';inspectSlot(p,r,b,i);break;
    }
    case 'apply':
      corrected.add(i);gaps=false;query='';
      $('announce').textContent='已在演示中应用，'+products[product].name+'现已成团 '+complete(product)+' 盒。';
      break;
    case 'plan':strategy=i;break;
    case 'replay':page='replay';replayAt=7-i;break;
    case 'step':replayAt=Math.min(7,Math.max(0,replayAt+i));break;
    default:return;
  }
  render();
  if(['event','slot','box'].includes(action) && (window.innerWidth<=940||$('side').getBoundingClientRect().top<0)) $('side').scrollIntoView({block:'start'});
  if(action==='pending') $('side').scrollIntoView({block:'start'});
  if(action==='apply'||action==='locate') $('grid').scrollIntoView({block:'nearest'});
  if(['go','public','replay'].includes(action)) window.scrollTo(0,0);
  if(e.detail===0) {
    const next=[...document.querySelectorAll('button[data-act]')].find(b=>b.dataset.act===target.dataset.act&&!b.disabled&&!b.closest('dialog'));
    (next||$('side')?.querySelector('button')||$('nav').querySelector('button')||$('tools').querySelector('button'))?.focus({preventScroll:true});
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='query') {
    query=e.target.value;
    if(focus){focus=null;$('side').innerHTML=side();}
    drawGrid();
  }
  if(e.target.id==='person') {
    member='';$('results').innerHTML=personResults(e.target.value.trim());
  }
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!modal.open&&page==='board'&&!publicView&&focus) {
    focus=null; renderWork();
  }
});
matchMedia('(max-width:600px)').addEventListener('change',()=>{
  if($('grid')) drawGrid();
});
render();
