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
add('.hero-instrument','.atlas-art','.stage-caption',9,[[0,click('[data-stage="0"]')],[2.7,click('[data-stage="1"]')],[5.9,click('[data-stage="2"]')]]);
add('#alert-experience','.fx-alert-stage','.fx-alert-stage',12,['blue','yellow','orange','red'].map((c,i)=>[i*3,click('[data-fx-level="'+c+'"]')]));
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
 const repaint=()=>{track.style.setProperty('--demo-progress',(100*elapsed/duration).toFixed(1)+'%');button.textContent=done?'重播':paused?'继续':'暂停';button.setAttribute('aria-label',button.textContent+'本段自动演示');cap.textContent=done?'演示结束 · 静音':paused?'演示暂停 · 静音':'自动演示 · 静音';root.dataset.auto=done?'done':paused?'paused':'playing'};
 const cancel=()=>{if(raf)cancelAnimationFrame(raf);raf=0;last=0};
 const eligible=()=>visible&&!paused&&!done&&!document.hidden&&!media.matches;
 function tick(stamp){raf=0;if(!eligible()){cancel();return}if(last)elapsed=Math.min(duration,elapsed+Math.min(.15,(stamp-last)/1000));last=stamp;scripting=true;
 try{while(step<steps.length&&steps[step][0]<=elapsed)steps[step++][1]();if(draw&&(elapsed-lastDraw>.09||elapsed>=duration)){draw(elapsed);lastDraw=elapsed}}finally{scripting=false}
 if(elapsed>=duration){done=true;cancel();repaint();restoreLive();return}repaint();raf=requestAnimationFrame(tick)}
 function sync(){track.hidden=media.matches;if(!eligible()){cancel();if(media.matches)restoreLive();return}if(!raf){started=true;muteLive();raf=requestAnimationFrame(tick)}}
 function manual(ev){if(scripting||track.contains(ev.target)||!ev.target.closest('button,input,select'))return;paused=true;cancel();restoreLive();repaint()}
 root.addEventListener('click',manual,true);root.addEventListener('input',manual,true);root.addEventListener('keydown',ev=>{if(ev.key==='Tab')return;manual(ev)},true);
 button.addEventListener('click',()=>{if(done||!started){done=false;paused=false;elapsed=0;lastDraw=-.2;step=0}else paused=!paused;if(paused)restoreLive();repaint();sync()});
 const observer=new IntersectionObserver(entries=>{const q=entries[entries.length-1];visible=q.isIntersecting&&q.intersectionRatio>=.12;sync()},opts);observer.observe(target);
 document.addEventListener('visibilitychange',sync);if(media.addEventListener)media.addEventListener('change',sync);repaint();sync()
});
})();
