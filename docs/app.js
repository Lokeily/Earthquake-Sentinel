(() => {
 'use strict';
 const root=document.documentElement, nav=document.getElementById('site-menu'), menu=document.getElementById('menu-toggle'), pref=document.getElementById('theme-mode');
 const mq=window.matchMedia('(prefers-color-scheme: dark)');
 let mode=root.dataset.themePref||'auto';
 const apply=()=>{root.dataset.theme=mode==='auto'?(mq.matches?'dark':'light'):mode;root.dataset.themePref=mode;if(pref)pref.value=mode};
 apply();pref?.addEventListener('change',()=>{mode=['auto','light','dark'].includes(pref.value)?pref.value:'auto';try{localStorage.setItem('dianguard-theme',mode)}catch(_){}apply()});
 if(mq.addEventListener)mq.addEventListener('change',apply);else if(mq.addListener)mq.addListener(apply);
 const close=()=>{nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false')};
 menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav?.classList.contains('open')){close();menu.focus()}});
 nav?.addEventListener('click',e=>{if(e.target.closest('a'))close()});
 const stages=[['STAGE 01 / INPUT','01','接收首报','01 / 实时通道收到首份报文；不等待第二个来源。'],['STAGE 02 / MODEL','02','估算烈度','02 / 用分区模型估算此处的震感，而不是把震级当作烈度。'],['STAGE 03 / ALERT','03','达标提醒','03 / 首报满足本地阈值就全屏提醒；未达阈值则保留记录。']];
 const buttons=[...document.querySelectorAll('[data-stage]')];buttons.forEach((b,i)=>b.addEventListener('click',()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));['dial-kicker','dial-num','dial-title','stage-copy'].forEach((id,k)=>{const el=document.getElementById(id);if(el)el.textContent=stages[i][k]})}));
 const owner='/Lokeily/Earthquake-Sentinel', base='https://github.com'+owner, api='https://api.github.com/repos'+owner+'/releases', link=document.getElementById('apk-link'), hint=document.getElementById('release-hint'), live=document.getElementById('release-live'), liveList=document.getElementById('release-live-list');
 function safeReleaseUrl(raw,tail){try{const u=new URL(raw);return u.origin==='https://github.com'&&u.pathname.startsWith(owner+'/releases/'+tail)&&!u.username&&!u.password?u.href:null}catch(_){return null}}
 async function get(url){const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),5500);try{const r=await fetch(url,{signal:ctl.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!r.ok)throw Error(String(r.status));return await r.json()}finally{clearTimeout(timer)}}
 if(link&&hint)get(api+'/latest').then(r=>{if(r.draft||r.prerelease||!Array.isArray(r.assets))return;const asset=r.assets.find(a=>/\.apk$/i.test(a.name||'')&&safeReleaseUrl(a.browser_download_url,'download/'));if(!asset)return;link.href=safeReleaseUrl(asset.browser_download_url,'download/');link.textContent='下载 '+String(r.tag_name).slice(0,40)+' APK ↓';hint.textContent=asset.name+(asset.size>0?' · '+(asset.size/1048576).toFixed(1)+' MiB':'')+' · GitHub 正式发布'}).catch(()=>{/* Native official release link remains. */});
 if(live&&liveList)get(api+'?per_page=10').then(rows=>{if(!Array.isArray(rows))return;const releases=rows.filter(r=>!r.draft&&!r.prerelease&&safeReleaseUrl(r.html_url,'tag/')&&typeof r.tag_name==='string');if(!releases.length)return;live.textContent='已同步：GitHub 正式发布（最多 10 条）';for(const r of releases){const a=document.createElement('a');a.href=safeReleaseUrl(r.html_url,'tag/');a.textContent=r.tag_name;liveList.append(a)} }).catch(()=>{/* Archive and official links remain. */});
})();

;
(() => {
  'use strict';
  const root = document.querySelector('.feature-world');
  if (!root) return;
  const by = id => document.getElementById(id);
  const levels = {
    blue: ['蓝色预警','<3','Ⅰ–Ⅱ','蓝色｜预估烈度低于 3 度。属于告知性等级；也可能低于全屏提醒阈值。'],
    yellow: ['黄色预警','3–4','Ⅲ–Ⅳ','黄色｜预估烈度 3—4 度。属于告知性等级，室内多数人可能感到震动。'],
    orange: ['橙色预警','5–6','Ⅴ–Ⅵ','橙色｜预估烈度 5—6 度。属于灾害性预警等级。实际影响取决于当地情况。'],
    red: ['红色预警','≥7','Ⅶ+','红色｜预估烈度达到 7 度或以上。属于灾害性等级，实际影响因地区、建筑与环境而异。']
  };
  const levelButtons = Array.from(root.querySelectorAll('[data-fx-level]'));
  function selectLevel(level) {
    if (!levels[level]) return;
    const [title,intensity,roman,desc] = levels[level];
    by('fx-warning-phone').dataset.level = level;
    by('fx-warning-heading').textContent = title;
    by('fx-warning-intensity').textContent = intensity;
    by('fx-side-level').textContent = roman;
    by('fx-level-description').textContent = desc;
    levelButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.fxLevel === level)));
  }
  levelButtons.forEach(b => b.addEventListener('click', () => selectLevel(b.dataset.fxLevel)));

  const play = by('fx-voice-play'), display = by('fx-sound-display');
  const phaseButtons = Array.from(root.querySelectorAll('[data-fx-phase]'));
  let phase = 0, seconds = 10, timer = null;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  function phaseView() {
    const texts = [['等级提示','提示本地预估烈度与告警级别'], [String(seconds) + ' 秒','声音倒数 10 到 1；实际流程随剩余时间调整'],['抵达提醒','真实应用持续提醒至用户确认；这里自动结束']];
    display.dataset.phase = String(phase);
    by('fx-sound-value').textContent = texts[phase][0];
    by('fx-sound-detail').textContent = texts[phase][1];
    phaseButtons.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.fxPhase)===phase)));
  }
  function stop() {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    display.classList.remove('is-playing');
    play.setAttribute('aria-pressed','false');
    play.textContent = '播放静音演示';
  }
  function setPhase(p) {
    stop(); phase = p; seconds = 10; phaseView();
  }
  function tick() {
    if (phase === 0) { phase = 1; seconds = 10; phaseView(); timer = setTimeout(tick,1000); }
    else if (phase === 1) {
      if (seconds > 1) { seconds--; phaseView(); timer = setTimeout(tick,1000); }
      else { phase = 2; phaseView(); timer = setTimeout(tick,2200); }
    } else stop();
  }
  play.addEventListener('click',() => {
    if (timer !== null) {stop(); return;}
    phase = 0; seconds = 10; phaseView();
    display.classList.toggle('is-playing', !reduced.matches);
    play.setAttribute('aria-pressed','true'); play.textContent = '停止演示';
    timer = setTimeout(tick,2200);
  });
  by('fx-voice-reset').addEventListener('click',() => setPhase(0));
  phaseButtons.forEach(b => b.addEventListener('click',() => setPhase(Number(b.dataset.fxPhase))));
  document.addEventListener('dg:voice-frame',e=>{stop();phase=e.detail[0];seconds=e.detail[1];phaseView()});
  document.addEventListener('visibilitychange',() => {if(document.hidden) stop();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{if(!entries.some(entry=>entry.isIntersecting) && timer!==null) stop();},{threshold:.08}).observe(display);
  }
})();

;
(() => {
  'use strict';
  const d=document,$=id=>d.getElementById(id);
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  if(!$('waves')) return;
  const duration=40;
  let elapsed=0,frame=0,previous=0,running=false;
  function waveRender(){
    const t=Math.min(elapsed,duration);
    $('lab-wave-time').textContent=t.toFixed(1);
    $('lab-wave-p').setAttribute('r',Math.max(1,t*6*3.5));
    $('lab-wave-s').setAttribute('r',Math.max(1,t*3.5*3.5));
    $('lab-wave-progress').style.width=(t/duration*100)+'%';
    $('lab-wave-status').textContent=t>=120/3.5?'S 波已抵达示例终端。':t>=20?'P 波已抵达；S 波正在接近。':t>0?'地震波传播中，信息路径有机会先抵达。':'等待启动模拟。';
  }
  function waveStop(){running=false;cancelAnimationFrame(frame);frame=0;$('lab-wave-toggle').textContent=elapsed>=duration?'重新开始':elapsed>0?'继续模拟':'开始模拟';}
  function waveTick(now){
    if(!running) return;
    elapsed+=Math.min(.1,(now-previous)/1000)*3;previous=now;
    if(elapsed>=duration){elapsed=duration;waveRender();waveStop();return;}
    waveRender();frame=requestAnimationFrame(waveTick);
  }
  $('lab-wave-toggle').addEventListener('click',()=>{
    if(running){waveStop();return;}
    if(elapsed>=duration) elapsed=0;
    if(media.matches){elapsed=duration;waveRender();waveStop();return;}
    running=true;previous=performance.now();$('lab-wave-toggle').textContent='暂停';frame=requestAnimationFrame(waveTick);
  });
  $('lab-wave-reset').addEventListener('click',()=>{elapsed=0;waveStop();waveRender();});
  d.addEventListener('visibilitychange',()=>{if(d.hidden&&running)waveStop();});
  d.addEventListener('dg:wave-frame',e=>{waveStop();elapsed=Math.min(duration,Math.max(0,Number(e.detail)||0));waveRender();});
  waveRender();
  const coefficients={
    sw:['川滇西南',2.941,1.363,-1.494,7,.67],basin:['四川盆地',3.456,1.280,-1.608,7,.61],
    tibet:['青藏区',3.368,1.275,-3.312,9,.66],xinjiang:['新疆区',3.611,1.435,-3.848,13,.59],
    east:['东部强震区',3.659,1.363,-3.541,13,.58],central:['中强地震区',3.944,1.071,-2.845,7,.52]
  };
  const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
  const formula=(m,r,c)=>c[1]+c[2]*m+c[3]*Math.log10(r+c[4])+c[5]*.5;
  function calc(){
    const c=coefficients[$('lab-region').value]||coefficients.sw,m=Number($('lab-mag').value),r=Number($('lab-dist').value);
    const intensity=clamp(formula(m,r,c),0,12),x=46+r/300*434,y=190-intensity/12*170;
    $('lab-mag-out').textContent=m.toFixed(1);$('lab-dist-out').textContent=r+' km';
    $('lab-intensity-result').textContent=intensity.toFixed(1);
    $('lab-coeff').textContent=c[0]+'：A='+c[1]+' · B='+c[2]+' · C='+c[3]+' · R₀='+c[4]+' · σ='+c[5];
    const pts=[];for(let n=0;n<=300;n+=5){pts.push((n?'L':'M')+(46+n/300*434).toFixed(1)+' '+(190-clamp(formula(m,n,c),0,12)/12*170).toFixed(1));}
    $('lab-curve').setAttribute('d',pts.join(' '));$('lab-guide').setAttribute('x1',x);$('lab-guide').setAttribute('x2',x);$('lab-guide').setAttribute('y1',y);$('lab-calc-dot').setAttribute('cx',x);$('lab-calc-dot').setAttribute('cy',y);
  }
  ['lab-region','lab-mag','lab-dist'].forEach(id=>$(id).addEventListener('input',calc));calc();
  let route='live',timers=[];
  const routeSteps={
    live:[['多路接收','ICL / 机构转发','收到实时首报：示意报文到达。'],['解析归并','归一化 / 去重','解析与归并：检查事件、报序和重复信息。'],['本地估算','烈度 / S 波走时','本地计算：示例烈度达到用户所设阈值。'],['即时响应','阈值达标才告警','首报即响应；修正报随后更新。不等待第二源。']],
    record:[['目录接收','CENC / 震后备用','收到历史目录数据：不具备实时预警角色。'],['解析归并','事件身份 / 去重','归并目录条目、保留来源。'],['本地记录','历史 / 回放','同步至历史记录与回放。'],['不触发告警','仅展示状态','完成归档：震后目录不得触发全屏告警。']]
  };
  const stages=Array.from(d.querySelectorAll('#lab-route-stages li'));
  function routeReset(){
    timers.forEach(clearTimeout);timers=[];
    stages.forEach((el,i)=>{el.classList.remove('is-live','is-done');el.querySelector('span').textContent=routeSteps[route][i][0];el.querySelector('small').textContent=routeSteps[route][i][1];});
    $('lab-route-output').textContent=route==='live'?'实时路径已就绪。例示首报达到所设阈值；不等待第二源。':'目录路径已就绪，仅记录历史；不触发全屏告警。';
  }
  d.querySelectorAll('[data-route]').forEach(btn=>btn.addEventListener('click',()=>{route=btn.dataset.route;d.querySelectorAll('[data-route]').forEach(n=>n.setAttribute('aria-pressed',String(n===btn)));routeReset();}));
  $('lab-route-run').addEventListener('click',()=>{
    routeReset();
    stages.forEach((el,i)=>{
      const run=()=>{stages.forEach((s,j)=>{s.classList.toggle('is-live',i===j);s.classList.toggle('is-done',j<i);});$('lab-route-output').textContent=routeSteps[route][i][2];};
      if(media.matches){run();}else{timers.push(setTimeout(run,i*850));}
    });
  });
  d.addEventListener('dg:route-stage',e=>{const i=Number(e.detail);timers.forEach(clearTimeout);timers=[];stages.forEach((s,j)=>{s.classList.toggle('is-live',i===j);s.classList.toggle('is-done',j<i)});$('lab-route-output').textContent=routeSteps[route][i][2]});
  const faultStates={
    normal:[['实时','实时','待命','待命'],'正常示例：ICL 直连和机构转发并行接收。'],
    gateway:[['实时','故障','降级实时','待命'],'网关故障示例：WS 连续故障后尝试同机构 HTTP 降级；ICL 独立链路仍可继续（假设可用）。'],
    all:[['故障','故障','故障','历史备援'],'全断示例：实时链路均失效，30s 后启用备用目录探测，仅记录历史，不产生全屏预警。']
  };
  d.querySelectorAll('[data-fault]').forEach(btn=>btn.addEventListener('click',()=>{
    const state=faultStates[btn.dataset.fault];if(!state)return;
    d.querySelectorAll('[data-fault]').forEach(n=>n.setAttribute('aria-pressed',String(n===btn)));
    d.querySelectorAll('.lab-fault-channel i').forEach((el,i)=>{el.textContent=state[0][i];el.dataset.status=state[0][i].includes('故障')?'error':state[0][i].includes('实时')?'active':state[0][i].includes('备援')?'backup':'idle';});
    $('lab-fault-caption').textContent=state[1];
  }));
})();

;
/* Read-only document navigation: precise sticky offsets and robust scrollspy. */
(() => {
  'use strict';
  const d=document;
  const archive=d.querySelector('.atlas-release');
  const legal=d.querySelector('.atlas-legal');
  if(!archive&&!legal)return;
  const links=[...d.querySelectorAll(archive?'.archive-stop':'.legal-index a[href^="#"]')].filter(a=>a.hash&&d.getElementById(a.hash.slice(1)));
  const entries=links.map(a=>({a,el:d.getElementById(a.hash.slice(1))}));
  if(!entries.length)return;
  const rail=archive?d.querySelector('.archive-rail-shell'):null;
  const mast=d.querySelector('.mast');
  let request=0,current='',preferred=location.hash,clickTime=-Infinity;
  const mark=chosen=>{if(chosen&&current!==chosen.a.hash){current=chosen.a.hash;links.forEach(a=>{if(a===chosen.a)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');if(archive)a.classList.toggle('active',a===chosen.a);});}};
  const stickyRail=()=>!!rail&&window.getComputedStyle(rail).position==='sticky';
  const syncOffset=()=>{
    if(!archive)return;
    const scrollPad=parseFloat(window.getComputedStyle(d.documentElement).scrollPaddingTop)||0;
    const mastH=mast?mast.getBoundingClientRect().height:64;
    const railH=stickyRail()?rail.getBoundingClientRect().height:0;
    const target=Math.max(12,mastH+railH+22-scrollPad);
    archive.style.setProperty('--archive-local-offset',Math.ceil(target)+'px');
  };
  const update=()=>{
    request=0;
    const mastBottom=mast?Math.max(0,mast.getBoundingClientRect().bottom):64;
    const rr=rail&&rail.getBoundingClientRect();
    const stuck=stickyRail()&&rr.top<=mastBottom+3;
    const edge=stuck?rr.bottom+30:Math.max(mastBottom+30,Math.min(177,window.innerHeight*.23));
    const rects=entries.map(e=>({e,r:e.el.getBoundingClientRect()})).sort((a,b)=>a.r.top-b.r.top||a.r.left-b.r.left);
    const intended=rects.find(x=>x.e.a.hash===preferred);
    if(intended&&(performance.now()-clickTime<900||intended.r.top<=edge+26&&intended.r.bottom>edge)){mark(intended.e);return;}
    const active=rects.filter(x=>x.r.top<=edge+6&&x.r.bottom>edge);
    const earlier=rects.filter(x=>x.r.top<=edge+6);
    const found=active[0]||earlier[earlier.length-1]||rects[0];
    mark(found&&found.e);
  };
  const schedule=()=>{if(!request)request=requestAnimationFrame(update)};
  const locateHash=()=>{preferred=location.hash;clickTime=performance.now();const hit=entries.find(e=>e.a.hash===preferred);if(hit)mark(hit);schedule()};
  links.forEach(a=>a.addEventListener('click',()=>{preferred=a.hash;clickTime=performance.now();mark(entries.find(e=>e.a===a));schedule()}));
  window.addEventListener('scroll',schedule,{passive:true});
  window.addEventListener('resize',()=>{syncOffset();schedule()});
  window.addEventListener('hashchange',locateHash);
  if(typeof ResizeObserver==='function'&&archive){const observer=new ResizeObserver(()=>{syncOffset();schedule()});if(mast)observer.observe(mast);if(rail)observer.observe(rail);}
  syncOffset();
  if(preferred)locateHash();else schedule();
})();

;
/* Viewport choreography: silent, local-only, finite illustrations; no data subscription. */
(()=>{'use strict';
const $=s=>document.querySelector(s), media=matchMedia('(prefers-reduced-motion: reduce)');
if(!('IntersectionObserver' in window))return;
const opts={threshold:[0,.12]}, specs=[];
const click=s=>()=>$(s)?.click();
const frame=(name,value)=>document.dispatchEvent(new CustomEvent('dg:'+name,{detail:value}));
function add(region,art,bar,duration,steps,draw){const root=$(region),target=$(art),mount=$(bar);if(root&&target&&mount)specs.push({root,target,mount,duration,steps,draw})}
add('#alert-experience','.fx-alert-stage','.fx-alert-stage',12,['blue','yellow','orange','red'].map((c,i)=>[i*3,click('[data-fx-level="'+c+'"]')]));
add('#history-replay','.fx-replay-card','.fx-replay-card',8,[[0,()=>frame('replay-frame',0)],[2.7,()=>frame('replay-frame',1)],[5.4,()=>frame('replay-frame',2)]]);
add('#voice-experience','.fx-sound-lab','.fx-sound-lab',14,[[0,()=>frame('voice-frame',[0,10])],...Array.from({length:10},(_,i)=>[2+i,()=>frame('voice-frame',[1,10-i])]),[12,()=>frame('voice-frame',[2,0])]]);
add('#waves','.lab-wave-deck','.lab-wave-deck',13.4,[],t=>frame('wave-frame',Math.min(40,t*3)));
add('#intensity','.lab-calc-grid','.lab-calc-grid',9,[],t=>{const x=$('#lab-dist'),amount=t<6?50+150*(1-Math.cos(Math.PI*t/6))/2:200-135*(1-Math.cos(Math.PI*(t-6)/3))/2;const v=String(5*Math.round(amount/5));if(x.value!==v){x.value=v;x.dispatchEvent(new Event('input',{bubbles:true}))}});
add('#architecture','.lab-route','.lab-route',12,[[0,click('[data-route="live"]')],...[0,1,2,3].map((i)=>[.2+i*1.08,()=>frame('route-stage',i)]),[6,click('[data-route="record"]')],...[0,1,2,3].map(i=>[6.2+i*1.08,()=>frame('route-stage',i)])]);
add('#failover','.lab-fault-deck','.lab-fault-deck',9.4,[[0,click('[data-fault="normal"]')],[3.0,click('[data-fault="gateway"]')],[6.2,click('[data-fault="all"]')]]);
specs.forEach(({root,target,mount,duration,steps,draw})=>{
 const track=document.createElement('div'),cap=document.createElement('span'),meter=document.createElement('i'),button=document.createElement('button');
 track.className='demo-transport';cap.className='demo-legend';cap.textContent='自动演示 · 静音';button.type='button';button.textContent='暂停';button.setAttribute('aria-label','暂停本段自动演示');meter.setAttribute('aria-hidden','true');track.append(cap,meter,button);mount.insertAdjacentElement('afterend',track);
 let visible=false,paused=false,done=false,started=false,scripting=false,elapsed=0,last=0,lastDraw=-.2,step=0,raf=0,reader=[];
 const muteLive=()=>{if(reader.length)return;reader=Array.from(root.querySelectorAll('[aria-live]')).map(el=>[el,el.getAttribute('aria-live')]);reader.forEach(([el])=>el.setAttribute('aria-live','off'))};
 const restoreLive=()=>{reader.forEach(([el,v])=>el.setAttribute('aria-live',v));reader=[]};
 const repaint=()=>{track.style.setProperty('--demo-progress',(100*elapsed/duration).toFixed(1)+'%');const tag=done?'done':paused?'paused':document.hidden||!visible?'offscreen':'playing';if(root.dataset.auto!==tag){button.textContent=done?'重播':paused?'继续':'暂停';button.setAttribute('aria-label',button.textContent+'本段自动演示');cap.textContent=done?'演示结束 · 静音':paused?'演示暂停 · 静音':'自动演示 · 静音';root.dataset.auto=tag}};
 const cancel=()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0};
 const eligible=()=>visible&&!paused&&!done&&!document.hidden&&!media.matches;
 function tick(stamp){raf=0;if(!eligible()){cancel();return}if(last)elapsed=Math.min(duration,elapsed+Math.min(.15,(stamp-last)/1000));last=stamp;scripting=true;
 try{while(step<steps.length&&steps[step][0]<=elapsed)steps[step++][1]();if(draw&&(elapsed-lastDraw>.09||elapsed>=duration)){draw(elapsed);lastDraw=elapsed}}finally{scripting=false}
 if(elapsed>=duration){done=true;cancel();repaint();restoreLive();return}repaint();raf=requestAnimationFrame(tick)}
 function sync(){track.hidden=media.matches;if(!eligible()){cancel();repaint();if(media.matches)restoreLive();return}if(!raf){started=true;muteLive();raf=requestAnimationFrame(tick)}}
 function manual(ev){if(scripting||track.contains(ev.target)||!ev.target.closest('button,input,select'))return;paused=true;cancel();restoreLive();repaint()}
 root.addEventListener('click',manual,true);root.addEventListener('input',manual,true);root.addEventListener('keydown',ev=>{if(ev.key==='Tab')return;manual(ev)},true);
 button.addEventListener('click',()=>{if(done||!started){done=false;paused=false;elapsed=0;lastDraw=-.2;step=0}else paused=!paused;if(paused)restoreLive();repaint();sync()});
 const observer=new IntersectionObserver(entries=>{const q=entries[entries.length-1];visible=q.isIntersecting&&q.intersectionRatio>=.12;sync()},opts);observer.observe(target);
 document.addEventListener('visibilitychange',sync);if(media.addEventListener)media.addEventListener('change',sync);repaint();sync()
});
})();

;
(()=>{'use strict';
const d=document,root=d.querySelector('.feature-world');if(!root)return;
const $=s=>root.querySelector(s), media=matchMedia('(prefers-reduced-motion: reduce)');
const observe=(target,on)=>{if(!('IntersectionObserver'in window)){on(true);return;}new IntersectionObserver(entries=>on(entries.some(e=>e.isIntersecting)),{threshold:.08}).observe(target);};
const hero=$('.fx-hero-art'),data=$('#data-sources'),priv=$('#privacy'),alert=$('.fx-alert-stage'),phone=$('#fx-warning-phone');
[hero,data,priv].filter(Boolean).forEach(el=>{
 let visible=false;
 const sync=()=>{const active=visible&&!d.hidden&&!media.matches;el.classList.toggle('fx-in-view',active);el.classList.toggle('fx-paused',!active)};
 observe(el,flag=>{visible=flag;sync()});d.addEventListener('visibilitychange',sync);if(media.addEventListener)media.addEventListener('change',sync);sync();
});
if(alert&&phone){
 const rings=d.createElement('div');rings.className='fx-level-rings';rings.setAttribute('aria-hidden','true');for(let i=0;i<3;i++)rings.append(d.createElement('i'));alert.prepend(rings);
 const colors={blue:'#70caff',yellow:'#f8df75',orange:'#ffae6b',red:'#ff7992'};let last='';let effect;
 const update=()=>{const level=phone.dataset.level;if(level===last)return;last=level;alert.style.setProperty('--fx-level-glow',colors[level]||colors.orange);const idx=Object.keys(colors).indexOf(level);alert.querySelectorAll('.fx-alert-meter i').forEach((n,i)=>n.classList.toggle('fx-current',i===idx));if(media.matches)return;alert.classList.remove('fx-level-shift');void alert.offsetWidth;alert.classList.add('fx-level-shift');clearTimeout(effect);effect=setTimeout(()=>alert.classList.remove('fx-level-shift'),1800);};
 new MutationObserver(update).observe(phone,{attributes:true,attributeFilter:['data-level']});update();
}
if(data){const map=$('.fx-signal-map'),label=d.createElement('span');label.className='fx-map-label';label.textContent='模拟信号路径 · 非实时数据';map.prepend(label);data.querySelectorAll('.fx-signal-arrow').forEach(arrow=>{const dot=d.createElement('i');dot.className='fx-packet';dot.setAttribute('aria-hidden','true');arrow.append(dot);});}
const display=$('#fx-sound-display'),soundVal=$('#fx-sound-value'),play=$('#fx-voice-play');
if(display&&play){
 const wave=$('.fx-wave');wave.replaceChildren(...Array.from({length:39},()=>d.createElement('i')));
 const patterns=[[.12,.28,.47,.31,.65,.88,.31,.22,.57,.82,.97,.38,.7,.56,.27,.1,.22,.68,.94,.51,.33,.2,.33,.67,.31,.55,.77,.94,.51,.46,.18,.47,.26,.79,.84,.42,.23,.19,.12],[.09,.16,.22,.45,.87,.37,.13,.08,.04,.09,.16,.22,.45,.87,.37,.13,.08,.04,.09,.16,.22,.45,.87,.37,.13,.08,.04,.09,.16,.22,.45,.87,.37,.13,.08,.04,.07,.1,.15],[.28,.54,.82,.92,.43,.3,.11,.13,.22,.47,.74,1,.68,.41,.1,.11,.24,.45,.76,.92,.65,.39,.15,.14,.28,.52,.85,1,.64,.38,.12,.13,.22,.47,.74,.94,.58,.35,.16]];
 const track=d.createElement('div');track.className='fx-voice-progress';track.setAttribute('aria-hidden','true');track.append(d.createElement('i'));display.insertAdjacentElement('afterend',track);
 const clock=d.createElement('div');clock.className='fx-voice-clock';const left=d.createElement('span'),right=d.createElement('span');left.textContent='01 等级';right.textContent='03 抵达';clock.append(left,right);track.insertAdjacentElement('afterend',clock);
 let visible=true;
 const update=()=>{const phase=Number(display.dataset.phase)||0,val=soundVal.textContent,n=parseInt(val,10),auto=$('#voice-experience').dataset.auto==='playing',active=visible&&!d.hidden&&!media.matches&&(auto||play.getAttribute('aria-pressed')==='true');display.classList.toggle('fx-voice-active',active);Array.from(wave.children).forEach((bar,i)=>{bar.style.setProperty('--amp',String(patterns[phase][i]||.1));bar.style.setProperty('--j',String(i));});track.style.setProperty('--voice-progress',phase===0?'.12':phase===2?'1':String(.2+(10-Math.min(10,Number.isFinite(n)?n:10))*.073));left.textContent=['01 等级提示','02 倒计时','03 抵达提醒'][phase];right.textContent=phase===1?val:'静音示意';};
 new MutationObserver(update).observe(display,{attributes:true,attributeFilter:['data-phase']});new MutationObserver(update).observe(soundVal,{childList:true,characterData:true,subtree:true});new MutationObserver(update).observe(play,{attributes:true,attributeFilter:['aria-pressed']});new MutationObserver(update).observe($('#voice-experience'),{attributes:true,attributeFilter:['data-auto']});observe(display,v=>{visible=v;update()});d.addEventListener('visibilitychange',update);update();
}
const localNav=$('.fx-show-nav'),mast=d.querySelector('.mast');
if(localNav&&mast){
 const linkBox=$('.fx-show-links'),links=Array.from(linkBox.querySelectorAll('a[href^="#"]')).map(a=>[a,d.getElementById(a.getAttribute('href').slice(1))]).filter(pair=>pair[1]);let pending=0,last=null;
 const update=()=>{pending=0;const mastHeight=Math.ceil(mast.getBoundingClientRect().height),navHeight=Math.ceil(localNav.getBoundingClientRect().height);let current=null;for(const [a,target] of links){if(target.getBoundingClientRect().top<=mastHeight+navHeight+45)current=a;else break}if(current===last)return;last=current;links.forEach(([a])=>{if(a===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});if(current&&!linkBox.contains(d.activeElement)){const b=linkBox.getBoundingClientRect(),c=current.getBoundingClientRect();if(c.left<b.left)linkBox.scrollLeft+=c.left-b.left-12;else if(c.right>b.right)linkBox.scrollLeft+=c.right-b.right+12}};
 const schedule=()=>{if(!pending)pending=requestAnimationFrame(update)};
 window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});if('ResizeObserver'in window){const ro=new ResizeObserver(schedule);ro.observe(mast);ro.observe(localNav)}schedule();
}
const replay=$('.fx-replay-card');
if(replay){
 const frames=[['5.8','4.5','01','首报：先用现有数据估算本地影响。'],['6.0','5.2','02','修正报：预估烈度随新报文修正；仍为同一个事件。'],['5.9','4.9','03','再次修正：震级和烈度可以下修；旧报不能倒灌。']];
 const values=d.createElement('div');values.className='fx-replay-values';const labels=['示例震级 M','预估烈度','报数'];labels.forEach(l=>{const x=d.createElement('div'),b=d.createElement('b'),s=d.createElement('small');s.textContent=l;x.append(b,s);values.append(x);});
 const controls=d.createElement('div');controls.className='fx-replay-control';const input=d.createElement('input'),button=d.createElement('button');input.type='range';input.min='0';input.max='2';input.step='1';input.value='0';input.setAttribute('aria-label','浏览模拟的三个报文序列');button.type='button';button.textContent='▶ 播放示意';button.setAttribute('aria-pressed','false');controls.append(input,button);
 const state=d.createElement('p');state.className='fx-replay-state';state.setAttribute('aria-live','polite');replay.querySelector('.fx-replay-track').insertAdjacentElement('afterend',values);values.insertAdjacentElement('afterend',controls);controls.insertAdjacentElement('afterend',state);
 const blurb=replay.querySelector('strong');if(blurb)blurb.textContent='同一事件 · 三次报文';
 const note=replay.querySelector(':scope > small');if(note)note.textContent='虚构参数，仅展示首报与修正报机制；非真实地震记录。';
 let index=0,timer=null;const render=()=>{frames[index].slice(0,3).forEach((v,i)=>values.children[i].querySelector('b').textContent=v);input.value=String(index);replay.querySelectorAll('.fx-replay-track b').forEach((b,i)=>b.classList.toggle('is-selected',i===index));state.textContent=frames[index][3];};
 const stop=()=>{if(timer!==null)clearTimeout(timer);timer=null;button.textContent='▶ 播放示意';button.setAttribute('aria-pressed','false')};
 const next=()=>{if(index===frames.length-1){stop();return;}index++;render();timer=setTimeout(next,1800)};
 button.addEventListener('click',()=>{if(timer!==null){stop();return;}index=0;render();button.textContent='暂停';button.setAttribute('aria-pressed','true');timer=setTimeout(next,1800)});
 input.addEventListener('input',()=>{stop();index=Number(input.value);render()});observe(replay,v=>{if(!v)stop()});d.addEventListener('visibilitychange',()=>{if(d.hidden)stop()});d.addEventListener('dg:replay-frame',e=>{const n=Number(e.detail);if(!Number.isInteger(n)||n<0||n>=frames.length)return;stop();index=n;render()});render();
}
})();

;
(()=>{'use strict';
const d=document,q=(s,e=d)=>e.querySelector(s),qa=(s,e=d)=>Array.from(e.querySelectorAll(s));
const root=q('.lab-page');if(!root)return;const visibleSections=qa('#waves,#intensity,#architecture,#failover');if('IntersectionObserver'in window){new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('lab-offscreen',!e.isIntersecting)),{threshold:0}).observe(visibleSections[0]);visibleSections.slice(1).forEach(el=>{new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('lab-offscreen',!e.isIntersecting)),{threshold:0}).observe(el)})}
const ns='http://www.w3.org/2000/svg',S=(tag,attrs,parent)=>{const e=d.createElementNS(ns,tag);Object.entries(attrs||{}).forEach(([k,v])=>e.setAttribute(k,v));if(parent)parent.appendChild(e);return e};
const put=(node,cls,markup)=>{const e=d.createElement('div');e.className=cls;e.innerHTML=markup;node.appendChild(e);return e};
// Tektronix-like receiver: visible radio packet, arrival lamps, signal paths.
const wave=q('#lab-wave-svg'),timer=q('#lab-wave-time');
if(wave&&timer){
 const halo=S('circle',{cx:500,cy:180,r:32,class:'polish-receiver-halo'},wave);
 const track=S('path',{d:'M80 160V93H500V148',class:'polish-radio-path',fill:'none'},wave);
 const text=S('text',{x:290,y:82,'text-anchor':'middle',class:'polish-wave-tag'},wave);text.textContent='信息链路 · 仅示意';
 const packet=S('circle',{cx:80,cy:160,r:5,class:'polish-radio-packet'},wave);
 const traces=put(q('.lab-wave-screen'),'polish-traces','<div class="polish-trace-head"><span>接收端 / 波形示意</span><b id="polish-receiver-status">等待示例信号</b></div><svg viewBox="0 0 540 65" aria-hidden="true"><path d="M0 32H540" class="polish-baseline"/><path class="polish-trace-p" d="M0 32H540"/><path class="polish-trace-s" d="M0 32H540"/><path class="polish-cursor" d="M0 5V60"/></svg>');
 const curve=(t,arrival,amplitude)=>{const length=540,dur=40,pts=[];for(let x=0;x<=length;x+=3){let time=x/length*dur,a=time-arrival,env=a>0?Math.exp(-a/4):0,y=time<=t?32+Math.sin(a*9)*amplitude*env:32;pts.push((x?'L':'M')+x+' '+y.toFixed(2));}return pts.join(' ')};
 function update(){let t=Number(timer.textContent)||0;const p=t>=20,s=t>=120/3.5,radio=t>=5;wave.dataset.arrival=s?'s':p?'p':radio?'radio':'none';let dist=Math.max(0,Math.min(1,(t-1)/4))*track.getTotalLength();let xy=track.getPointAtLength(dist);packet.setAttribute('cx',xy.x);packet.setAttribute('cy',xy.y);packet.style.opacity=t<1||radio?'0':'1';
 q('.polish-trace-p',traces).setAttribute('d',curve(t,20,12));q('.polish-trace-s',traces).setAttribute('d',curve(t,120/3.5,28));q('.polish-cursor',traces).setAttribute('transform','translate('+Math.min(540,t/40*540)+' 0)');q('#polish-receiver-status').textContent=s?'S 波抵达 · 教学示例':p?'P 波抵达，S 波仍在传播':radio?'信息先抵达（假设）':'等待示例信号';traces.dataset.arrival=s?'s':p?'p':radio?'radio':'none';}
 new MutationObserver(update).observe(timer,{childList:true,characterData:true,subtree:true});update();
}
// Draw the recent attenuation response visibly; chart marker animates on input.
const chart=q('.lab-chart-box'),point=q('#lab-calc-dot'),curve=q('#lab-curve');
if(chart&&point&&curve){
 const region=q('#lab-region'),dist=q('#lab-dist'),mag=q('#lab-mag');
 const note=put(chart,'polish-calc-readout','<span>模型参数已就绪</span><i></i>');
 let pending=0;
 function pulse(){chart.classList.remove('polish-calc-active');void chart.offsetWidth;chart.classList.add('polish-calc-active');q('span',note).textContent='正在重算衰减距离 · '+region.selectedOptions[0].textContent+' / '+dist.value+' km';clearTimeout(pending);pending=setTimeout(()=>{q('span',note).textContent='模型结果已更新 · M '+Number(mag.value).toFixed(1)+' / '+dist.value+' km';chart.classList.remove('polish-calc-active');},530);}
 [dist,mag,region].forEach(e=>e.addEventListener('input',pulse));
 const draw=()=>{try{curve.style.setProperty('--trace-length',curve.getTotalLength());curve.classList.remove('polish-draw');void curve.getBoundingClientRect();curve.classList.add('polish-draw')}catch(e){}};
 if('IntersectionObserver'in window){const ob=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){draw();ob.disconnect()}},{threshold:.25});ob.observe(chart);}else draw();
}
// Moving packets on an uninterrupted physical bus connecting four visible stages.
const route=q('.lab-route'),stages=q('#lab-route-stages');
if(route&&stages){const rail=d.createElement('div');rail.className='polish-route-rail';rail.innerHTML='<svg viewBox="0 0 800 90" role="img" aria-label="报文沿四层系统架构向右传输"><defs><linearGradient id="labBus"><stop stop-color="#5a8fbc"/><stop offset="1" stop-color="#4de5cd"/></linearGradient></defs><path class="bus-bed" d="M90 44H710"/><path class="bus-lit" d="M90 44H710"/><g class="bus-nodes"><circle cx="90" cy="44" r="13"/><circle cx="297" cy="44" r="13"/><circle cx="503" cy="44" r="13"/><circle cx="710" cy="44" r="13"/></g><g class="bus-packet"><rect x="80" y="35" width="20" height="18" rx="5"/><path d="M85 40H95M85 44h7m-7 4h5"/></g></svg><div class="polish-route-foot"><span>INPUT / 报文</span><b>链路概念图 · 等待演示</b><span>OUTPUT / 响应</span></div>';stages.before(rail);
 const nodes=qa('.bus-nodes circle',rail),packet=q('.bus-packet',rail),lit=q('.bus-lit',rail);
 function update(){const li=qa('li',stages),n=li.findIndex(x=>x.classList.contains('is-live')),k=Math.max(0,n);rail.dataset.route=q('[data-route][aria-pressed="true"]').dataset.route;rail.dataset.running=n<0?'false':'true';packet.style.transform='translateX('+[0,207,413,620][k]+'px)';lit.style.strokeDasharray=(k/3*620)+'px 620px';nodes.forEach((el,i)=>el.classList.toggle('passed',n>=0&&i<=k));q('.polish-route-foot b',rail).textContent=n<0?'链路概念图 · 等待演示':('正在处理 '+String(n+1).padStart(2,'0')+' / '+q('span',li[n]).textContent);}
 new MutationObserver(update).observe(stages,{attributes:true,subtree:true,attributeFilter:['class']});qa('[data-route]').forEach(b=>b.addEventListener('click',update));update();}
 // Interactive topology, clearly showing live and archive branches.
const fault=q('.lab-fault-display');
if(fault){
 const panel=d.createElement('div');panel.className='polish-topology';
 panel.innerHTML='<div class="polish-top-head"><span>NETWORK TOPOLOGY</span><small>故障路径模拟 · 非实时状态</small></div><svg viewBox="0 0 660 280" role="img" aria-label="独立官方直连、网关降级和目录备援拓扑"><defs><pattern id="labTopoGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M0 0h20v20" stroke="#95cfcd" opacity=".08" fill="none"/></pattern><marker id="labArrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0l6 3-6 3" fill="#a8c5c5"/></marker></defs><rect width="660" height="280" fill="url(#labTopoGrid)"/><g class="topo-rails" fill="none" stroke-width="3"><path data-topo="icl" d="M147 44H238Q252 44 252 58V104Q252 116 266 116H341"/><path data-topo="wolfx" d="M147 108H341"/><path data-topo="http" d="M147 172H238Q252 172 252 158V134Q252 122 266 122H341"/><path data-topo="backup" d="M147 236H487Q501 236 501 222V217H519"/><path data-topo="live" d="M429 117H470Q480 117 480 107V81Q480 71 490 71H519"/></g><g class="topo-source-labels"><rect x="10" y="26" width="138" height="37" rx="7"/><rect x="10" y="90" width="138" height="37" rx="7"/><rect x="10" y="154" width="138" height="37" rx="7"/><rect x="10" y="218" width="138" height="37" rx="7"/><text x="22" y="49">ICL 官方</text><text x="22" y="113">Wolfx WS</text><text x="22" y="177">HTTP 降级</text><text x="22" y="241">备用目录</text></g><g class="topo-other"><rect x="341" y="90" width="89" height="54" rx="10"/><text x="385" y="112" text-anchor="middle">解析 /</text><text x="385" y="130" text-anchor="middle">估算</text><rect x="520" y="47" width="128" height="49" rx="9"/><text x="584" y="77" text-anchor="middle">即时响应</text><rect x="520" y="193" width="128" height="49" rx="9"/><text x="584" y="222" text-anchor="middle">历史记录</text></g></svg><div class="polish-top-key"><span><i></i> 可用路径</span><span><i></i> 故障</span><span><i></i> 仅记录</span></div>';fault.prepend(panel);
 function update(){let btn=q('[data-fault][aria-pressed="true"]'),key=btn?.dataset.fault||'normal',state=key==='all'?['down','down','down','archive','down']:key==='gateway'?['up','down','up','off','up']:['up','up','off','off','up'];qa('[data-topo]',panel).forEach((e,i)=>e.dataset.path=state[i]);panel.dataset.scenario=key;}
 qa('[data-fault]').forEach(e=>e.addEventListener('click',update));update();
}
})();
/* Keep the page-level section navigator synced, without changing the document scroll position. */
(()=>{
 'use strict';
 const page=document.querySelector('.lab-page'),nav=page?.querySelector('.lab-local-nav');
 if(!nav)return;
 const mast=document.querySelector('.mast'),links=Array.from(nav.querySelectorAll('a[href^="#"]')),sections=links.map(a=>document.getElementById(a.hash.slice(1))).filter(Boolean);
 let mastHeight=0,navHeight=0,schedule=0,active=null;
 const measure=()=>{
   mastHeight=Math.ceil(mast?.getBoundingClientRect().height||64);navHeight=Math.ceil(nav.getBoundingClientRect().height||60);
   requestUpdate();
 };
 function update(){
   schedule=0;
   const threshold=mastHeight+navHeight+Math.min(180,Math.max(60,window.innerHeight*.22));
   const current=sections.reduce((best,section)=>section.getBoundingClientRect().top<=threshold?section:best,null);
   if(current===active)return;
   active=current;links.forEach((a)=>{if(current&&a.hash==='#'+current.id){a.setAttribute('aria-current','location');const strip=nav.querySelector('.lab-directory');if(strip&&strip.scrollWidth>strip.clientWidth){const r=a.getBoundingClientRect(),p=strip.getBoundingClientRect();if(r.left<p.left||r.right>p.right){strip.scrollTo({left:Math.max(0,strip.scrollLeft+r.left-p.left-(strip.clientWidth-r.width)/2),behavior:'auto'});}}}else a.removeAttribute('aria-current')});
 }
 function requestUpdate(){if(!schedule)schedule=requestAnimationFrame(update);}
 measure();window.addEventListener('scroll',requestUpdate,{passive:true});window.addEventListener('resize',measure,{passive:true});
 if('ResizeObserver' in window){const ro=new ResizeObserver(measure);if(mast)ro.observe(mast);ro.observe(nav);}
})();

;
(()=>{'use strict';
const d=document,root=d.documentElement,$=id=>d.getElementById(id),q=s=>d.querySelector(s);
const stretch=$('journey-stretch'),pin=$('journey-pin'),stage=$('journey-viewport');if(!stretch||!pin||!stage)return;
const media=matchMedia('(prefers-reduced-motion: reduce)');
const buttons=[...d.querySelectorAll('[data-journey]')],play=$('journey-pause'),label=$('journey-label'),ray=$('journey-transmit'),lit=$('journey-transmit-active'),dot=$('journey-dot'),camera=$('journey-camera'),pWave=$('journey-p'),sWave=$('journey-s');
const beats=[['01 / 地震发生','地震已经发生。','监测网络发现地震；地震波开始向四周传播。地震预警不是事先预测。','等待报文','—','实时通道监听'],['02 / 信息抵达','让信息走在震波之前。','预警报文经数据通道传至手机；结合位置、震源与分区模型，估算本地影响。','首报接收','06','本地分区模型估算'],['03 / 设定阈值达标','在需要时，即刻回应。','首报符合本地阈值，便启动全屏提醒、真实录音与震动；不代表实际必然获得提前量。','橙色预警示意','18 秒','预计本地烈度 Ⅴ–Ⅵ']];
const clamp=(n,l=0,h=1)=>Math.min(h,Math.max(l,n));const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
let beat=-1,progress=0,target=0,last=0,raf=0,visible=false,paused=false,done=false,mode='auto',prevScroll=0,started=false,oldFrame=0,seq=0;
function text(e,v){if(e.textContent!==v)e.textContent=v}
function syncBeat(i){if(i===beat)return;beat=i;stage.dataset.beat=String(i);const b=beats[i];['journey-kicker','journey-statement','journey-explain','journey-phone-status','journey-phone-value','journey-phone-detail'].forEach((id,k)=>text($(id),b[k]));buttons.forEach((e,k)=>e.setAttribute('aria-pressed',String(k===i)));label.classList.remove('j-change');if(!media.matches&&visible&&!d.hidden){let token=++seq;requestAnimationFrame(()=>{if(token===seq&&visible&&!d.hidden)label.classList.add('j-change')})}}
function update(p){p=clamp(p);const t=ease(p);const signal=ease((p-.14)/.62),f=ray.getTotalLength();const pt=ray.getPointAtLength(signal*f);dot.setAttribute('cx',pt.x);dot.setAttribute('cy',pt.y);dot.style.opacity=String(.35+.65*ease((p-.11)/.13));lit.style.strokeDasharray=f;lit.style.strokeDashoffset=f*(1-signal);
 const travel=ease(p/.96);pWave.setAttribute('rx',String(28+470*travel));pWave.setAttribute('ry',String(12+188*travel));sWave.setAttribute('rx',String(15+270*travel));sWave.setAttribute('ry',String(7+108*travel));pWave.style.opacity=String(1-.53*t);sWave.style.opacity=String(1-.33*t);
 const pan=Math.sin(Math.PI*p)*(-20+40*p),scale=1+.13*Math.sin(Math.PI*p);camera.setAttribute('transform','translate('+(pan+625*(1-scale)).toFixed(2)+' '+(240*(1-scale)).toFixed(2)+') scale('+scale.toFixed(3)+')');
 stage.style.setProperty('--j-phone-scale',(.74+.3*ease((p-.45)/.5)).toFixed(3));$('journey-progress').style.width=(p*100).toFixed(2)+'%';
 const next=beat===0?(p>=.76?2:p>=.365?1:0):beat===1?(p<=.31?0:p>=.745?2:1):beat===2?(p<=.31?0:p<=.68?1:2):(p<.34?0:p<.72?1:2);syncBeat(next);
}
function decorate(){const state=done?'重播':paused?'继续':'暂停';text(play,state);play.setAttribute('aria-label',state+'原理动画');stage.dataset.playstate=done?'complete':paused?'paused':'playing'}
function cancel(){if(raf)cancelAnimationFrame(raf);raf=0;last=0}
function canRun(){return visible&&!d.hidden&&!paused&&!media.matches&&(!done||mode==='scroll'&&Math.abs(progress-target)>.002)}
function tick(now){raf=0;if(!canRun())return;const dt=last?Math.min(.09,(now-last)/1000):0;last=now;
 if(mode==='auto'){progress=clamp(progress+dt/12);if(progress>=1){progress=1;done=true;}}
 else {progress+=(target-progress)*(1-Math.exp(-dt*8));if(Math.abs(target-progress)<.0015)progress=target;if(progress>.997&&target===1)done=true;}
 update(progress);decorate();if(canRun()&&(mode==='auto'||Math.abs(progress-target)>.001))raf=requestAnimationFrame(tick);else last=0}
function start(){if(canRun()&&!raf)raf=requestAnimationFrame(tick)}
function scrollValue(){const a=stretch.getBoundingClientRect(),y=pin.getBoundingClientRect().top,offset=parseFloat(getComputedStyle(pin).top)||124;return clamp((offset-a.top)/Math.max(1,a.height-pin.offsetHeight))}
function onScroll(){if(media.matches||!visible||paused||d.hidden)return;const next=scrollValue();if(Math.abs(next-prevScroll)<.004)return;started=true;done=false;prevScroll=next;mode='scroll';target=next;last=0;start()}
window.addEventListener('scroll',onScroll,{passive:true});
window.addEventListener('resize',()=>{if(visible&&mode==='scroll'){target=scrollValue();done=false;start()}},{passive:true});
buttons.forEach((b,i)=>b.addEventListener('click',()=>{paused=true;done=false;cancel();mode='auto';progress=[.12,.54,.9][i];target=progress;update(progress);decorate()}));
play.addEventListener('click',()=>{if(media.matches)return;if(done){progress=0;target=0;done=false;paused=false;mode='auto';update(0)}else{paused=!paused;if(!paused){mode='auto';done=false}}decorate();if(paused)cancel();else start()});
function mediaState(){if(media.matches){paused=true;cancel();play.hidden=true;update(progress)}else{play.hidden=false;decorate();start()}}
if(media.addEventListener)media.addEventListener('change',mediaState);
d.addEventListener('visibilitychange',()=>{if(d.hidden)cancel();else start()});
if('IntersectionObserver' in window){new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>.06;if(visible){prevScroll=scrollValue();if(!started){started=true;mode='auto'}else if(mode==='scroll'&&!paused){target=prevScroll;if(Math.abs(progress-target)>.005)done=false}start()}else cancel()},{threshold:[0,.08]}).observe(stage)}else{visible=true;start()}
const navLinks=[...d.querySelectorAll('.local-product-nav a[href^="#"]')],sections=navLinks.map(a=>$(a.hash.slice(1))).filter(Boolean);
if(navLinks.length){let navFrame=0,lock=null,lockUntil=0;const mark=a=>navLinks.forEach(n=>{if(n===a)n.setAttribute('aria-current','location');else n.removeAttribute('aria-current')});const navUpdate=()=>{navFrame=0;const off=parseFloat(getComputedStyle(pin).top)||124,t=Date.now();if(lock&&t<lockUntil){const e=$(lock.hash.slice(1));if(e&&Math.abs(e.getBoundingClientRect().top-off)<36)lock=null;else{mark(lock);return}}else lock=null;let chosen=0;sections.forEach((e,i)=>{if(e.getBoundingClientRect().top<=off+65)chosen=i});const section=sections[chosen];if(section){const a=navLinks.find(n=>n.hash==='#'+section.id);if(a)mark(a)}};const navSchedule=()=>{if(!navFrame)navFrame=requestAnimationFrame(navUpdate)};navLinks.forEach(a=>a.addEventListener('click',()=>{lock=a;lockUntil=Date.now()+1600;mark(a);navSchedule()}));window.addEventListener('scroll',navSchedule,{passive:true});window.addEventListener('resize',navSchedule,{passive:true});window.addEventListener('wheel',()=>{lock=null;navSchedule()},{passive:true});navSchedule()}
if('IntersectionObserver'in window){const reveal=q('.product-reveal');if(reveal){let inViewport=false;const syncReveal=()=>reveal.classList.toggle('reveal-paused',!inViewport||d.hidden);new IntersectionObserver(entries=>{inViewport=entries[0].isIntersecting;if(inViewport)reveal.classList.add('reveal-running');syncReveal()},{threshold:.15}).observe(reveal);d.addEventListener('visibilitychange',syncReveal)}}
update(0);decorate();if(media.matches)mediaState();
})();

;
(()=>{'use strict';
const root=document.documentElement,mast=document.querySelector('.mast'),sub=document.querySelector('.local-product-nav,.fx-show-nav,.lab-local-nav');
function measure(){const h=mast?Math.ceil(mast.getBoundingClientRect().height):0,s=sub?Math.ceil(sub.getBoundingClientRect().height):0;root.style.setProperty('--mast-h',h+'px');root.style.setProperty('--subnav-h',s+'px')}
measure();if(typeof ResizeObserver==='function'){const observer=new ResizeObserver(measure);if(mast)observer.observe(mast);if(sub)observer.observe(sub)}else window.addEventListener('resize',measure,{passive:true});
document.getElementById('menu-toggle')?.addEventListener('click',measure);
document.getElementById('site-menu')?.addEventListener('click',measure);
})();
