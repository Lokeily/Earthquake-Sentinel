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
})();
