/* Adds transparent click targets over the supplied SAMMOHANA reference dashboard image. */
(function(){
  function mount(){
    const root=document.getElementById('view-dashboard');
    if(!root || root.querySelector('.sam-reference-hotspots')) return;
    const layer=document.createElement('div');
    layer.className='sam-reference-hotspots';
    layer.setAttribute('aria-label','SAMMOHANA game and navigation shortcuts');
    const targets=[
      ['sam-hit-itihasa','Itihasa Yatra','btn-play-itihasa'],
      ['sam-hit-word','Word Quest','btn-play-word'],
      ['sam-hit-mind','MindSprint','btn-play-mind'],
      ['sam-hit-daily','Daily Quest','btn-daily-challenge'],
      ['sam-hit-leaderboard','Leaderboard','btn-achievements'],
      ['sam-hit-rewards','Rewards','btn-daily-reward'],
      ['sam-hit-progress','Progress','btn-profile'],
      ['sam-hit-settings','Settings','btn-settings']
    ];
    targets.forEach(([cls,label,id])=>{
      const b=document.createElement('button');
      b.type='button';b.className=cls;b.setAttribute('aria-label',label);
      b.addEventListener('click',()=>{const target=document.getElementById(id);if(target)target.click();});
      layer.appendChild(b);
    });
    root.appendChild(layer);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',mount); else mount();
})();
