
(function(){
  const V11_VERSION='11.0-active-workout-tab';
  let bannerTimer=null;

  function v11Elapsed(seconds){
    seconds=Math.max(0,Math.floor(Number(seconds)||0));
    const h=Math.floor(seconds/3600),m=Math.floor((seconds%3600)/60),s=seconds%60;
    return h?`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
  }
  function v11Summary(){
    const w=state.active;if(!w)return null;
    const exercises=w.exercises||[],allSets=exercises.flatMap(x=>x.sets||[]),doneSets=allSets.filter(x=>x.done).length;
    const doneExercises=exercises.filter(x=>(x.sets||[]).length>0&&(x.sets||[]).every(s=>s.done)).length;
    const next=exercises.find(x=>!(x.sets||[]).length||(x.sets||[]).some(s=>!s.done));
    const started=Number(w.startedAt)||Date.now();
    return{w,totalExercises:exercises.length,doneExercises,totalSets:allSets.length,doneSets,next,elapsed:Math.max(0,((w.isPaused ? (Number(w.pausedAt)||Date.now()) : Date.now())-started)/1000)};
  }
  function v11SetupNavigation(){
    const nav=document.querySelector('.bottomnav');if(!nav)return;
    const oldCalendar=nav.querySelector('.navbtn[data-view="calendar"]');
    if(oldCalendar){oldCalendar.dataset.view='session';oldCalendar.innerHTML='<i>◉</i>Workout';oldCalendar.setAttribute('aria-label','Buka workout yang sedang berjalan')}
    const sessionBtn=nav.querySelector('.navbtn[data-view="session"]');
    sessionBtn?.classList.toggle('v11-has-active',!!state.active);
  }
  function v11EnsureBanner(){
    let banner=document.getElementById('v11ActiveWorkoutBanner');
    if(banner)return banner;
    banner=document.createElement('button');banner.type='button';banner.id='v11ActiveWorkoutBanner';banner.className='v11-active-banner';banner.dataset.v11OpenActive='';banner.setAttribute('aria-live','polite');
    const topbar=document.querySelector('.app>.topbar');topbar?.insertAdjacentElement('afterend',banner);
    return banner;
  }
  function v11UpdateBanner(){
    v11SetupNavigation();
    const banner=v11EnsureBanner(),summary=v11Summary();if(!banner)return;
    const visible=!!summary&&currentView!=='session';banner.classList.toggle('show',visible);banner.classList.toggle('v13-banner-paused',!!summary?.w.isPaused);
    if(!summary)return;
    const percent=summary.totalSets?Math.round(summary.doneSets/summary.totalSets*100):0;
    const nextName=summary.next?displayName(summary.next.name):'Semua latihan sudah selesai';
    banner.innerHTML=`<span class="v11-active-pulse"></span><span class="v11-active-copy"><small>Workout sedang berjalan</small><b>${esc(displayName(summary.w.name))}</b><span>${summary.doneExercises}/${summary.totalExercises} latihan · ${summary.doneSets}/${summary.totalSets} set · Berikutnya: ${esc(nextName)}</span></span><span class="v11-active-time"><b>${v11Elapsed(summary.elapsed)}</b><span>${percent}% selesai ›</span></span>`;
  }
  window.airGymRefreshActiveBanner=v11UpdateBanner;
  function v11StartBannerTimer(){clearInterval(bannerTimer);bannerTimer=setInterval(v11UpdateBanner,1000)}

  const v11BaseRenderSession=renderSession;
  renderSession=function(){
    v11BaseRenderSession();
    const row=document.querySelector('#activeSession .session-top>.row:first-child'),timer=document.getElementById('workoutTimer');
    if(state.active&&row&&timer&&!row.querySelector('.v11-session-tools')){
      const tools=document.createElement('div');tools.className='v11-session-tools';
      timer.parentNode.insertBefore(tools,timer);tools.appendChild(timer);
      tools.insertAdjacentHTML('afterbegin','<button class="v11-exit-workout" data-v11-cancel-workout aria-label="Batalkan workout" title="Batalkan workout">×</button>');
    }
    v11UpdateBanner();
  };
  const v11BaseRenderAll=renderAll;
  renderAll=function(){v11BaseRenderAll();v11SetupNavigation();v11UpdateBanner()};

  function v11OpenCancelSheet(){
    const s=v11Summary();if(!s)return;
    const progress=s.totalSets?Math.round(s.doneSets/s.totalSets*100):0;
    const praise=s.doneExercises>0?`Kamu sudah keren—${s.doneExercises} dari ${s.totalExercises} latihan sudah kamu selesaikan.`:`Kamu sudah memulai ${esc(displayName(s.w.name))} dan waktumu sudah tercatat.`;
    openSheet(`<div class="v11-cancel-card"><div class="v11-cancel-icon">↩</div><h3>Yakin mau membatalkan?</h3><p>${praise} Sayang banget kalau progres sesi ini dibuang sekarang.</p><div class="v11-cancel-progress"><div class="row"><b>${s.doneSets} dari ${s.totalSets} set selesai</b><span>${v11Elapsed(s.elapsed)}</span></div><div class="v11-cancel-track"><span style="width:${progress}%"></span></div><div class="muted">${progress}% sesi tercatat · ${s.next?`Berikutnya: ${esc(displayName(s.next.name))}`:'Tinggal akhiri dan simpan workout'}</div></div><div class="v11-cancel-note"><b>Tidak perlu membatalkan hanya karena ingin keluar aplikasi.</b><br>Kamu bisa pindah tab atau menutup aplikasi; workout ini tetap tersimpan dan dapat dilanjutkan nanti.</div><div class="v11-cancel-actions"><button class="btn primary" data-v11-continue-workout>Tetap Lanjutkan Workout</button><button class="btn danger-outline" data-v11-confirm-cancel>Ya, Batalkan Workout</button></div></div>`,'center');
  }
  function v11CancelWorkout(){
    if(!state.active)return;
    clearInterval(workoutTick);clearInterval(restTick);clearInterval(setTimerTick);restContext=null;reorderMode=false;
    state.active=null;saveState();
    const rest=document.getElementById('restBar');rest?.classList.remove('show');
    closeSheet();setView('home');renderAll();toast('Workout dibatalkan');
  }
  function v11GuardNewWorkout(e){
    if(!state.active)return false;
    const start=e.target.closest('[data-template-start],[data-action="start-workout"],[data-copy-start]');
    if(!start)return false;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    toast('Workout-mu masih berjalan. Lanjutkan atau batalkan dulu.');setView('session');return true;
  }

  document.addEventListener('click',function(e){
    if(v11GuardNewWorkout(e))return;
    const open=e.target.closest('[data-v11-open-active]');if(open){e.preventDefault();setView('session');return}
    const cancel=e.target.closest('[data-v11-cancel-workout]');if(cancel){e.preventDefault();e.stopPropagation();v11OpenCancelSheet();return}
    const keep=e.target.closest('[data-v11-continue-workout]');if(keep){closeSheet();setView('session');return}
    const confirmCancel=e.target.closest('[data-v11-confirm-cancel]');if(confirmCancel){v11CancelWorkout();return}
  },true);

  // Make the template-guide action unmistakable: watch the move, then add it immediately.
  const guideObserver=new MutationObserver(()=>{
    document.querySelectorAll('.ag-template-guide-context:not(.v11-enhanced)').forEach(ctx=>{ctx.classList.add('v11-enhanced');ctx.innerHTML='<b>Gerakannya sudah cocok?</b><br>Tekan tombol biru untuk langsung menambahkan latihan ini ke rutinitas. Kamu akan kembali ke editor template secara otomatis.'});
    document.querySelectorAll('[data-template-guide-add]').forEach(btn=>{if(!btn.dataset.v11Ready){btn.dataset.v11Ready='1';btn.textContent='＋ Tambahkan Sekarang'}});
  });
  const sheetContent=document.getElementById('sheetContent');if(sheetContent)guideObserver.observe(sheetContent,{childList:true,subtree:true});

  window.addEventListener('storage',e=>{if(e.key===STORE_KEY){state=loadState();restoreRestFromState();renderAll();window.airGymRestoreRestUI?.()}});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){state=loadState();restoreRestFromState();renderAll();window.airGymRestoreRestUI?.();v11UpdateBanner()}});
  window.addEventListener('pageshow',()=>{state=loadState();restoreRestFromState();renderAll();window.airGymRestoreRestUI?.();v11UpdateBanner()});

  state.appVersion=V11_VERSION;saveState();v11SetupNavigation();v11EnsureBanner();renderSession();v11UpdateBanner();v11StartBannerTimer();
})();
