'use strict';
(() => {
  const root=document.querySelector('.case-explorer');
  if(!root)return;
  const tabs=[...root.querySelectorAll('[data-project-tab]')];
  const panels=[...root.querySelectorAll('[data-case-panel]')];
  if(!tabs.length || tabs.length!==panels.length)return;
  const ids=new Set(tabs.map(t=>t.dataset.projectTab));
  let activeId;
  function selectProject(id,focus=false,updateHash=false){
    if(!ids.has(id))return;
    const changed=activeId!==id;
    activeId=id;
    for(const tab of tabs){
      const selected=tab.dataset.projectTab===id;
      tab.setAttribute('aria-selected',String(selected));
      tab.tabIndex=selected?0:-1;
      if(selected&&focus)tab.focus();
    }
    for(const panel of panels){
      const selected=panel.dataset.casePanel===id;
      panel.hidden=!selected;
      if(selected&&changed){
        panel.classList.remove('case-arrival');
        void panel.offsetWidth;
        panel.classList.add('case-arrival');
      }
    }
    if(updateHash && location.hash!=='#case-'+id)history.replaceState(null,'','#case-'+id);
  }
  for(const [index,tab] of tabs.entries()){
    tab.addEventListener('click',()=>selectProject(tab.dataset.projectTab,false,true));
    tab.addEventListener('keydown',e=>{
      const dest=e.key==='ArrowRight'?(index+1)%tabs.length:e.key==='ArrowLeft'?(index+tabs.length-1)%tabs.length:e.key==='Home'?0:e.key==='End'?tabs.length-1:null;
      if(dest===null)return;
      e.preventDefault();
      selectProject(tabs[dest].dataset.projectTab,true,true);
    });
  }
  for(const panel of panels){
    const stages=[...panel.querySelectorAll('[data-stage]')];
    const details=[...panel.querySelectorAll('[data-stage-detail]')];
    function selectStage(id){
      for(const stage of stages)stage.setAttribute('aria-pressed',String(stage.dataset.stage===id));
      for(const detail of details)detail.hidden=detail.dataset.stageDetail!==id;
    }
    stages.forEach(stage=>stage.addEventListener('click',()=>selectStage(stage.dataset.stage)));
    panel.querySelector('.stage-track').hidden=false;
    if(stages.length)selectStage(stages[0].dataset.stage);
  }
  function onHash(){
    const hash=location.hash.slice(1);
    const id=hash.startsWith('case-')?hash.slice(5):null;
    if(ids.has(id))selectProject(id);
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('a[data-select-case]');
    if(!link || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey)return;
    selectProject(link.dataset.selectCase);
  });
  root.querySelector('.case-tabs').hidden=false;
  selectProject('mockstar');
  onHash();
  addEventListener('hashchange',onHash);
})();
