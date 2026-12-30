/* Optional enhancements only. All content and inter-page links work without JS. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const toggle = document.getElementById('nav-toggle'), menu = document.getElementById('nav-links');
  if (toggle && menu) {
    const set = open => {menu.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open));toggle.setAttribute('aria-label',open?'关闭菜单':'打开菜单');};
    toggle.addEventListener('click',() => set(toggle.getAttribute('aria-expanded')!=='true'));
    menu.addEventListener('click',e => {if (e.target.closest('a')) set(false);});
    document.addEventListener('keydown',e => {if(e.key==='Escape'&&toggle.getAttribute('aria-expanded')==='true'){set(false);toggle.focus();}});
    const bp=window.matchMedia('(min-width:801px)');if(bp.addEventListener)bp.addEventListener('change',e=>{if(e.matches)set(false);});
  }
  const checks = [...document.querySelectorAll('.checklist input')], count = document.getElementById('check-count');
  if(count){const update=()=>{count.textContent='已勾选 '+checks.filter(x=>x.checked).length+' / '+checks.length+' 项（仅供对照，不代表检测结果）';};checks.forEach(i=>i.addEventListener('change',update));update();}

  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const bar=document.querySelector('.reading-progress'), header=document.querySelector('.siteheader');
  let requested=false;
  const updateScroll=()=>{requested=false;const d=document.documentElement,max=d.scrollHeight-window.innerHeight;const p=max>0?Math.min(1,Math.max(0,window.scrollY/max)):0;if(bar)bar.style.transform='scaleX('+p+')';if(header)header.classList.toggle('is-scrolled',window.scrollY>10);};
  window.addEventListener('scroll',()=>{if(!requested){requested=true;window.requestAnimationFrame(updateScroll);}},{passive:true});updateScroll();
  if(!motion.matches&&'IntersectionObserver' in window){
    const items=[...document.querySelectorAll('.chapter .split-heading,.track li,.reading-list>a,.note-slab,.downloadinner,.doc-section,.release-list>article,.legalbrief,.disclaimer-block')];
    const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in-view');io.unobserve(e.target);}}),{threshold:.06});
    document.documentElement.classList.add('reveal-ready');items.forEach(el=>{el.classList.add('motion-in');io.observe(el);});
  }
  const sim=document.getElementById('sim-toggle'),countEl=document.getElementById('sim-count'),simText=document.getElementById('sim-status'),simLabel=document.getElementById('sim-label'),instrument=document.querySelector('.instrument');
  if(sim&&countEl&&simText&&simLabel&&instrument){
    sim.disabled=false;let timer=null;
    function done(message){if(timer!==null)clearInterval(timer);timer=null;instrument.classList.remove('is-demo');sim.setAttribute('aria-pressed','false');sim.textContent='再次体验静音演示';countEl.textContent='终端示意';simLabel.textContent='概念图 · 非实时';simText.textContent=message;}
    sim.addEventListener('click',()=>{if(timer!==null){done('演示已停止 · 非实时');return;}let remaining=12;countEl.textContent=remaining+' 秒';simLabel.textContent='模拟倒计时';simText.textContent='静音模拟 · 非真实预警';sim.textContent='停止演示';sim.setAttribute('aria-pressed','true');instrument.classList.add('is-demo');timer=setInterval(()=>{remaining--;countEl.textContent=remaining+' 秒';if(remaining<=0)done('模拟完成 · 请以官方预警为准');},1000);});
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer!==null)done('页面隐藏，示例已停止');});
  }
  const lab=document.getElementById('signal-lab');
  if(lab){const buttons=[...lab.querySelectorAll('[data-step]')],track=lab.querySelector('.lab-path'),desc=document.getElementById('signal-description'),play=document.getElementById('signal-play');const captions=['01 · 接收：有效报文由上游数据通道进入应用。','02 · 归并：通过事件识别、报序保护与去重处理信息。','03 · 估计：使用震级、参考位置及分区模型估算本地影响。','04 · 响应：符合条件时尝试告警；实际到达和时效不保证。'];let step=0,timer=null;const show=n=>{step=n;track.style.setProperty('--step',n);buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));desc.textContent=captions[n]+' 本图是教学示意，非实时数据。';};const stop=()=>{if(timer!==null)clearInterval(timer);timer=null;play.textContent='播放信号路径';play.setAttribute('aria-pressed','false');};buttons.forEach((b,i)=>{b.disabled=false;b.addEventListener('click',()=>{stop();show(i);});});play.disabled=false;play.setAttribute('aria-pressed','false');play.addEventListener('click',()=>{if(timer!==null){stop();return;}show(0);play.textContent='停止演示';play.setAttribute('aria-pressed','true');timer=setInterval(()=>{if(step===3){stop();return;}show(step+1);},1400);});document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});}

  const releaseLink=document.getElementById('release-download');
  if(releaseLink&&typeof fetch==='function'){
    fetch('https://api.github.com/repos/Lokeily/Earthquake-Sentinel/releases/latest',{headers:{Accept:'application/vnd.github+json'}}).then(r=>{if(!r.ok)throw Error('release unavailable');return r.json();}).then(r=>{
      const assets=Array.isArray(r.assets)?r.assets:[];
      const apk=assets.find(a=>typeof a.name==='string'&&/\.apk$/i.test(a.name)&&!/debug|test|drill|\.idsig/i.test(a.name)&&typeof a.browser_download_url==='string'&&a.browser_download_url.startsWith('https://github.com/Lokeily/Earthquake-Sentinel/releases/download/'));
      if(!r.draft&&!r.prerelease&&apk){releaseLink.href=apk.browser_download_url;releaseLink.textContent='下载正式版 APK';}
    }).catch(()=>{/* Keep the verified project release page fallback. */});
  }
})();
