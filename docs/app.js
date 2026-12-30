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
/* Standalone pages use native links and details; no script needed. */


;
/* Viewport choreography: silent, local-only, finite illustrations; no data subscription. */
(()=>{'use strict';
const $=s=>document.querySelector(s), media=matchMedia('(prefers-reduced-motion: reduce)');
if(!('IntersectionObserver' in window))return;
const opts={threshold:[0,.12]}, specs=[];
const click=s=>()=>$(s)?.click();
const frame=(name,value)=>document.dispatchEvent(new CustomEvent('dg:'+name,{detail:value}));
function add(region,art,bar,duration,steps,draw){const root=$(region),target=$(art),mount=$(bar);if(root&&target&&mount)specs.push({root,target,mount,duration,steps,draw})}
add('.launch-stage','.launch-phone','.stage-caption',9,[[0,click('[data-stage="0"]')],[2.7,click('[data-stage="1"]')],[5.9,click('[data-stage="2"]')]],t=>frame('launch-frame',t));
add('.landscape','.landscape-art','.landscape-note',6,[],t=>frame('local-frame',t));
add('.routing-schematic','.route-signal-flow','.route-pair',7,[],t=>frame('branch-frame',t));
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
(()=>{'use strict';const $=s=>document.querySelector(s),stage=$('#launch-instrument');if(!stage)return;let last=-1,seq=0;
const model=['独立与转发数据通道并行接收','根据位置与分区模型估算本地烈度','首报符合设定阈值就启动提醒'];
const reading=stage.querySelector('.phone-reading'),phone=stage.querySelector('.launch-phone'),waves=stage.querySelector('#phone-wave'),ray=stage.querySelector('#hero-ray'),packet=stage.querySelector('#hero-packet'),packet2=stage.querySelector('#hero-packet-two'),wave=stage.querySelector('.launch-wave');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function show(i){if(i===last)return;last=i;stage.dataset.phase=i;$('#launch-phone-copy').textContent=model[i];reading.classList.remove('is-changing');phone.classList.remove('is-changing');if(!reduced.matches){const n=++seq;requestAnimationFrame(()=>{if(n!==seq)return;reading.classList.add('is-changing');phone.classList.add('is-changing')})}}
stage.querySelectorAll('[data-stage]').forEach(b=>b.addEventListener('click',()=>show(+b.dataset.stage)));show(0);
function pt(el,path,p){if(!el||!path)return;const xy=path.getPointAtLength(path.getTotalLength()*Math.min(1,Math.max(0,p)));el.setAttribute('cx',xy.x);el.setAttribute('cy',xy.y)}
function waveShape(t){let d='';for(let x=0;x<=216;x+=3){const envelope=Math.exp(-Math.pow((x-93)/47,2));const base=2.4*Math.sin(x/12+t*5.5);const energy=last===0?11:last===1?17:25;const y=36+base+energy*envelope*(Math.sin(x*1.24+t*12)*.8+Math.cos(x*.25-t*6.5)*.25);d+=(x?'L':'M')+x+' '+y.toFixed(1)}return d}
function homeFrame(t){const p=t/9;pt(packet,ray,Math.min(.92,p));pt(packet2,ray,Math.max(0,p-.106));if(waves)waves.setAttribute('d',waveShape(t));if(wave)wave.style.opacity=String(.48+.42*Math.sin(Math.PI*Math.min(t/3,1)));stage.style.setProperty('--phone-shift',(-7*Math.sin(Math.PI*p)).toFixed(2)+'px');stage.style.setProperty('--land-scale',(1+.035*Math.sin(Math.PI*p)).toFixed(3))}
document.addEventListener('dg:launch-frame',e=>homeFrame(e.detail));homeFrame(0);
function setTracer(el,path,t){if(!path||!el)return;pt(el,path,t)}
document.addEventListener('dg:local-frame',e=>{const t=e.detail/6;setTracer($('#near-marker'),$('#near-trace'),Math.min(1,t*1.9));setTracer($('#far-marker'),$('#far-trace'),Math.min(1,t));$('#near-caption')?.classList.toggle('is-arrived',t>=.53);$('#far-caption')?.classList.toggle('is-arrived',t>=.98)});
document.addEventListener('dg:branch-frame',e=>{const t=e.detail/7;setTracer($('#route-live-marker'),$('#route-live-track'),Math.min(1,t*1.2));setTracer($('#route-record-marker'),$('#route-record-track'),Math.min(1,Math.max(0,(t-.16)*1.25)));$('.route-signal-flow')?.classList.toggle('signal-done',t>.95)});
})();

;
(()=>{'use strict';
const d=document,root=d.querySelector('.feature-world');if(!root)return;
const $=s=>root.querySelector(s), media=matchMedia('(prefers-reduced-motion: reduce)');
const observe=(target,on)=>{if(!('IntersectionObserver'in window)){on(true);return;}new IntersectionObserver(entries=>on(entries.some(e=>e.isIntersecting)),{threshold:.08}).observe(target);};
const hero=$('.fx-hero-art'),data=$('#data-sources'),priv=$('#privacy'),alert=$('.fx-alert-stage'),phone=$('#fx-warning-phone');
[hero,data,priv].filter(Boolean).forEach(el=>observe(el,visible=>{el.classList.toggle('fx-in-view',visible);el.classList.toggle('fx-paused',!visible);}));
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
