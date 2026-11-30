
(() => {
  if (window.__airGymV22HomeRedesign) return;
  window.__airGymV22HomeRedesign = true;

  const APP_ICON = 'assets/app-icon.png';
  let v22HomeTimer = null;

  function v22InstallIdentity(){
    const mark=document.querySelector('.topbar .brandmark');
    if(mark&&!mark.classList.contains('v22-app-icon')){
      mark.classList.add('v22-app-icon');
      mark.innerHTML=`<img src="${APP_ICON}" alt="Air Gym Tracker">`;
    }
    let icon=document.querySelector('link[data-v22-favicon]');
    if(!icon){
      icon=document.createElement('link');icon.rel='icon';icon.type='image/png';icon.dataset.v22Favicon='1';document.head.appendChild(icon);
    }
    icon.href=APP_ICON;
    let apple=document.querySelector('link[data-v22-apple-icon]');
    if(!apple){
      apple=document.createElement('link');apple.rel='apple-touch-icon';apple.dataset.v22AppleIcon='1';document.head.appendChild(apple);
    }
    apple.href=APP_ICON;
  }

  function v22Clock(seconds){
    seconds=Math.max(0,Math.floor(Number(seconds)||0));
    const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;
    return h>0
      ?[h,m,s].map((n,i)=>i?String(n).padStart(2,'0'):String(n)).join(':')
      :[m,s].map(n=>String(n).padStart(2,'0')).join(':');
  }
  function v22CompactDuration(seconds){
    seconds=Math.max(0,Math.round(Number(seconds)||0));
    if(!seconds)return'0m';
    const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60);
    if(h&&m)return`${h}j ${m}m`;
    if(h)return`${h}j`;
    return`${Math.max(1,m)}m`;
  }
  function v22TodayISO(){
    const d=new Date(),off=d.getTimezoneOffset();
    return new Date(d.getTime()-off*60000).toISOString().slice(0,10);
  }
  function v22DateLabel(date=new Date()){
    return date.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long'});
  }
  function v22TemplateMeta(template){
    const exercises=template?.exercises||[];
    const sets=exercises.reduce((sum,x)=>sum+(x.sets?.length||3),0);
    const rest=exercises.reduce((sum,x)=>sum+(Number(x.restSec)||60)*(x.sets?.length||3),0);
    const minutes=Math.max(20,Math.round((sets*45+rest)/60));
    const muscles=[];
    exercises.forEach(x=>{
      const meta=typeof exerciseById==='function'?exerciseById(x.exerciseId):null;
      const raw=meta?.body_part||meta?.target||'';
      const label=(typeof catMap!=='undefined'&&catMap[raw])||displayName(raw);
      if(label&&!muscles.includes(label))muscles.push(label);
    });
    return{exercises:exercises.length,sets,minutes,muscles:muscles.slice(0,3)};
  }
  function v22ScheduledToday(){
    const day=new Date().getDay();
    const id=state.weekPlan?.[day]??state.weekPlan?.[String(day)]??null;
    if(id==='rest')return{type:'rest'};
    const template=(state.templates||[]).find(x=>String(x.id)===String(id));
    return template?{type:'template',template}:null;
  }
  function v22NextScheduled(){
    for(let step=1;step<=7;step++){
      const date=new Date();date.setDate(date.getDate()+step);
      const day=date.getDay();
      const id=state.weekPlan?.[day]??state.weekPlan?.[String(day)]??null;
      if(!id||id==='rest')continue;
      const template=(state.templates||[]).find(x=>String(x.id)===String(id));
      if(template)return{date,template};
    }
    return null;
  }
  function v22MonthSummary(){
    const ym=v22TodayISO().slice(0,7);
    const workouts=(state.workouts||[]).filter(w=>String(w.date||'').startsWith(ym));
    return{
      count:workouts.length,
      duration:workouts.reduce((sum,w)=>sum+(Number(w.duration)||0),0)
    };
  }
  function v22ActiveSummary(){
    const a=state.active;if(!a)return null;
    const exercises=a.exercises||[];
    const allSets=exercises.flatMap(x=>x.sets||[]);
    const doneSets=allSets.filter(x=>x.done).length;
    const doneExercises=exercises.filter(x=>(x.sets||[]).length&&(x.sets||[]).every(s=>s.done)).length;
    let current=null;
    if(a.currentSetId){
      current=exercises.find(x=>(x.sets||[]).some(s=>String(s.id)===String(a.currentSetId)))||null;
    }
    if(!current)current=exercises.find(x=>(x.sets||[]).some(s=>!s.done))||exercises.at(-1)||null;
    const end=a.isPaused?(Number(a.pausedAt)||Date.now()):Date.now();
    const elapsed=Math.max(0,Math.floor((end-(Number(a.startedAt)||end))/1000));
    return{
      a,exercises,totalSets:allSets.length,doneSets,doneExercises,current,elapsed,
      percent:allSets.length?Math.round(doneSets/allSets.length*100):0
    };
  }
  function v22TodayCompleted(){
    const today=v22TodayISO();
    return[...(state.workouts||[])].filter(w=>w.date===today).sort((a,b)=>String(b.finishedAt||'').localeCompare(String(a.finishedAt||'')))[0]||null;
  }
  function v22WorkoutSetCount(workout){
    return(workout?.exercises||[]).reduce((sum,e)=>sum+(e.sets||[]).filter(s=>s.done).length,0);
  }

  function v22HeroHTML(){
    const active=v22ActiveSummary();
    const month=v22MonthSummary();
    const date=v22DateLabel();

    if(active){
      const paused=!!active.a.isPaused;
      const current=active.current?displayName(active.current.name):'Semua latihan selesai';
      return`<section class="v22-home-hero v22-active ${paused?'v22-paused':''}" data-v22-mode="active">
        <div class="v22-hero-top">
          <span class="v22-state-chip"><i class="v22-live-dot"></i>${paused?'Dijeda':'Workout berjalan'}</span>
          <span class="v22-hero-time" id="v22HomeElapsed">${v22Clock(active.elapsed)}</span>
        </div>
        <h2>${esc(displayName(active.a.name))}</h2>
        <p class="v22-active-current">${esc(current)}</p>
        <div class="v22-progress-wrap">
          <div class="v22-progress-meta"><span>${active.doneExercises}/${active.exercises.length} latihan</span><span>${active.doneSets}/${active.totalSets} set</span></div>
          <div class="v22-progress-track"><span style="width:${Math.min(100,active.percent)}%"></span></div>
        </div>
        <div class="v22-hero-bottom">
          <div class="v22-hero-facts">
            <div class="v22-hero-fact"><b>${active.percent}%</b><span>Selesai</span></div>
            <div class="v22-hero-fact"><b>${paused?'Pause':'Aktif'}</b><span>Status sesi</span></div>
          </div>
          <button class="v22-primary-action" data-v22-open-active>${paused?'Buka Workout':'Kembali ke Workout'}</button>
        </div>
      </section>`;
    }

    const completed=v22TodayCompleted();
    if(completed){
      const sets=v22WorkoutSetCount(completed);
      return`<section class="v22-home-hero v22-complete" data-v22-mode="complete">
        <div class="v22-hero-top"><span class="v22-date-chip">${esc(date)}</span><span class="v22-state-chip">✓ Selesai</span></div>
        <h2>${esc(displayName(completed.name))} selesai</h2>
        <p>${completed.exercises?.length||0} latihan · ${sets} set · ${v22CompactDuration(completed.duration||0)}</p>
        <div class="v22-hero-bottom">
          <div class="v22-hero-facts">
            <div class="v22-hero-fact"><b>${month.count}</b><span>Workout bulan ini</span></div>
            <div class="v22-hero-fact"><b>${v22CompactDuration(month.duration)}</b><span>Total durasi</span></div>
          </div>
          <button class="v22-primary-action" data-action="start-workout">Mulai Workout Lain</button>
        </div>
      </section>`;
    }

    const schedule=v22ScheduledToday();
    const next=v22NextScheduled();
    if(schedule?.type==='rest'){
      return`<section class="v22-home-hero v22-rest" data-v22-mode="rest">
        <div class="v22-hero-top"><span class="v22-date-chip">${esc(date)}</span><span class="v22-state-chip">Rest Day</span></div>
        <h2>Hari ini istirahat.</h2>
        <p>Tidak ada workout terjadwal. Pulihkan badan dan mulai sesi hanya saat kamu membutuhkannya.</p>
        <div class="v22-hero-bottom">
          ${next?`<div class="v22-next-info"><i>›</i><div><b>Berikutnya · ${esc(next.date.toLocaleDateString('id-ID',{weekday:'long'}))}</b><span>${esc(displayName(next.template.name))}</span></div></div>`:`<div class="v22-hero-facts"><div class="v22-hero-fact"><b>${month.count}</b><span>Workout bulan ini</span></div></div>`}
          <button class="v22-primary-action" data-action="start-workout">Mulai Workout</button>
        </div>
      </section>`;
    }

    if(schedule?.type==='template'){
      const meta=v22TemplateMeta(schedule.template);
      const detail=[`${meta.exercises} latihan`,`±${meta.minutes} menit`,meta.muscles.join(', ')].filter(Boolean).join(' · ');
      return`<section class="v22-home-hero" data-v22-mode="scheduled">
        <div class="v22-hero-top"><span class="v22-date-chip">${esc(date)}</span><span class="v22-state-chip">Jadwal hari ini</span></div>
        <h2>${esc(displayName(schedule.template.name))}</h2>
        <p>${esc(detail)}</p>
        <div class="v22-hero-bottom">
          <div class="v22-hero-facts">
            <div class="v22-hero-fact"><b>${meta.sets}</b><span>Target set</span></div>
            <div class="v22-hero-fact"><b>${month.count}</b><span>Workout bulan ini</span></div>
          </div>
          <button class="v22-primary-action" data-template-start="${esc(schedule.template.id)}">Mulai ${esc(displayName(schedule.template.name))}</button>
        </div>
      </section>`;
    }

    return`<section class="v22-home-hero" data-v22-mode="idle">
      <div class="v22-hero-top"><span class="v22-date-chip">${esc(date)}</span><span class="v22-state-chip">Hari ini</span></div>
      <h2>Mulai saat kamu siap.</h2>
      <p>Tidak ada workout aktif atau jadwal yang harus diselesaikan sekarang.</p>
      <div class="v22-hero-bottom">
        <div class="v22-hero-facts">
          <div class="v22-hero-fact"><b>${month.count}</b><span>Workout bulan ini</span></div>
          <div class="v22-hero-fact"><b>${v22CompactDuration(month.duration)}</b><span>Total durasi</span></div>
        </div>
        <button class="v22-primary-action" data-action="start-workout">Mulai Workout</button>
      </div>
    </section>`;
  }

  function v22HideLegacyPair(id){
    const element=document.getElementById(id);if(!element)return;
    element.classList.add('v22-hidden-home-section');
    const head=element.previousElementSibling;
    if(head?.classList.contains('section-head'))head.classList.add('v22-hidden-home-section');
  }
  function v22ArrangeVisibleHome(shell){
    const home=document.getElementById('homeView');if(!home)return;
    const search=home.querySelector(':scope>.search');
    const routines=document.getElementById('homeTemplates');
    const routineHead=routines?.previousElementSibling?.classList.contains('section-head')?routines.previousElementSibling:null;
    const routineNote=routines?.nextElementSibling?.classList.contains('v7-home-preview-note')?routines.nextElementSibling:null;
    const latest=document.getElementById('latestWorkout');
    const latestHead=latest?.previousElementSibling?.classList.contains('section-head')?latest.previousElementSibling:null;

    home.prepend(shell);
    let anchor=shell;
    for(const node of [search,routineHead,routines,routineNote,latestHead,latest]){
      if(node){anchor.insertAdjacentElement('afterend',node);anchor=node;}
    }

    if(search){search.querySelector('input')?.setAttribute('placeholder','Cari latihan atau panduan…')}
    if(routineHead){
      routineHead.classList.add('v22-routine-head');
      const title=routineHead.querySelector('h3');if(title)title.textContent='Rutinitas';
      const button=routineHead.querySelector('button');if(button){button.removeAttribute('data-action');button.dataset.view='routines';button.textContent='Lihat Semua';}
    }
    if(latestHead){latestHead.classList.add('v22-latest-head');const title=latestHead.querySelector('h3');if(title)title.textContent='Workout Terakhir';}
  }

  function v22RenderHome(){
    v22InstallIdentity();
    const home=document.getElementById('homeView');if(!home)return;
    let shell=document.getElementById('v22HomeShell');
    if(!shell){shell=document.createElement('div');shell.id='v22HomeShell';}
    const quote=document.querySelector('#v9DailyMotivation p')?.textContent?.trim()||'Fokus pada satu sesi yang bisa kamu selesaikan hari ini.';
    const active=!!state.active;
    shell.innerHTML=`${v22HeroHTML()}<div class="v22-home-insight ${active?'hide':''}"><div class="v22-insight-icon">↗</div><div><small>Catatan hari ini</small><p>${esc(quote)}</p></div></div>`;
    v22ArrangeVisibleHome(shell);

    v22HideLegacyPair('homeMuscleSplit');
    v22HideLegacyPair('homePR');
    v22HideLegacyPair('homeCalendar');
    const latest=document.getElementById('latestWorkout');
    const latestHead=latest?.previousElementSibling;
    const completed=!!v22TodayCompleted()&&!state.active;
    latest?.classList.toggle('v22-hidden-home-section',completed);
    latestHead?.classList.toggle('v22-hidden-home-section',completed);
  }

  function v22UpdateActiveClock(){
    if(currentView!=='home'||!state.active)return;
    const summary=v22ActiveSummary();
    const el=document.getElementById('v22HomeElapsed');
    if(el&&summary)el.textContent=v22Clock(summary.elapsed);
  }

  v22InstallIdentity();
  const v22BaseRenderHome=renderHome;
  renderHome=function(){v22BaseRenderHome();v22RenderHome();};

  const v22BaseSetView=setView;
  setView=function(view){
    v22BaseSetView(view);
    document.body.classList.toggle('v22-home-view',view==='home');
    if(view==='home')v22RenderHome();
  };

  document.addEventListener('click',event=>{
    if(event.target.closest('[data-v22-open-active]')){
      event.preventDefault();event.stopPropagation();setView('session');
    }
  },true);

  clearInterval(v22HomeTimer);
  v22HomeTimer=setInterval(v22UpdateActiveClock,1000);
  document.body.classList.toggle('v22-home-view',currentView==='home');
  renderHome();
})();
