
(function(){
  const V13_VERSION='13.0.0-pause-dataset-full-swipe';

  function v13IsPaused(){return !!state.active?.isPaused}
  function v13NowForTimers(){return v13IsPaused()?(Number(state.active.pausedAt)||Date.now()):Date.now()}
  function v13ElapsedFrom(start){return Math.max(0,Math.floor((v13NowForTimers()-(Number(start)||v13NowForTimers()))/1000))}

  function v13TickRest(){
    if(!restContext||v13IsPaused())return;
    const left=Math.max(0,Math.ceil((restEnds-Date.now())/1000));
    const time=document.getElementById('restTime');if(time)time.textContent=clockShort(left);
    if(left<=0)finishRest(false);
  }
  function v13StartRestTicker(){clearInterval(restTick);if(!restContext||v13IsPaused())return;v13TickRest();restTick=setInterval(v13TickRest,250)}

  function v13PauseSession(){
    if(!state.active||v13IsPaused())return;
    const now=Date.now();state.active.isPaused=true;state.active.pausedAt=now;
    if(restContext){restContext.v13Paused=true;restContext.v13Remaining=Math.max(0,Math.ceil((restEnds-now)/1000));}
    clearInterval(workoutTick);clearInterval(setTimerTick);clearInterval(restTick);saveState();v13UpdatePauseUI();window.airGymRefreshActiveBanner?.();
    toast('Workout dijeda');
  }
  function v13ResumeSession(){
    if(!state.active||!v13IsPaused())return;
    const now=Date.now(),pausedAt=Number(state.active.pausedAt)||now,delta=Math.max(0,now-pausedAt);
    state.active.startedAt=(Number(state.active.startedAt)||now)+delta;
    if(state.active.currentSetStartedAt)state.active.currentSetStartedAt=Number(state.active.currentSetStartedAt)+delta;
    state.active.totalPausedSec=(Number(state.active.totalPausedSec)||0)+Math.round(delta/1000);
    state.active.isPaused=false;state.active.pausedAt=null;
    if(restContext){restContext.startedAt=(Number(restContext.startedAt)||now)+delta;restEnds+=delta;restContext.v13Paused=false;}
    saveState();startWorkoutTicker();if(restContext)v13StartRestTicker();else startSetTimerTicker();v13UpdatePauseUI();window.airGymRefreshActiveBanner?.();
    toast('Workout dilanjutkan');
  }
  function v13TogglePause(){v13IsPaused()?v13ResumeSession():v13PauseSession()}

  // Replace ticker calculations so paused time never inflates workout/set duration.
  startWorkoutTicker=function(){
    clearInterval(workoutTick);if(!state.active)return;
    const tick=()=>{if(!state.active)return;const el=document.getElementById('workoutTimer');if(el)el.textContent=clock(v13ElapsedFrom(state.active.startedAt));v13UpdatePauseUI()};
    tick();if(!v13IsPaused())workoutTick=setInterval(tick,1000);
  };
  startSetTimerTicker=function(){
    clearInterval(setTimerTick);if(!state.active)return;if(!v13IsPaused())ensureNextSetTimer();
    const tick=()=>{
      if(!state.active)return;const status=document.getElementById('activeSetStatus');
      if(v13IsPaused()){if(status)status.textContent='Dijeda';return}
      if(restContext){if(status)status.textContent='Sedang istirahat — timer set dijeda.';return}
      const found=findSet(state.active.currentSetId);if(!found||!state.active.currentSetStartedAt){if(status)status.textContent='Semua set sudah selesai.';return}
      const sec=v13ElapsedFrom(state.active.currentSetStartedAt),el=document.querySelector(`[data-live-set="${state.active.currentSetId}"]`);if(el)el.textContent='⏱ '+clockShort(sec);if(status)status.textContent=`Set aktif: ${displayName(found.we.name)} · ${clockShort(sec)}`;
    };
    tick();if(!v13IsPaused())setTimerTick=setInterval(tick,1000);
  };
  const v13BaseSetDurationText=setDurationText;
  setDurationText=function(s,we){if(state.active?.currentSetId===s.id&&state.active?.currentSetStartedAt&&!restContext)return clockShort(v13ElapsedFrom(state.active.currentSetStartedAt));return v13BaseSetDurationText(s,we)};

  function v13EnhanceSession(){
    const active=document.getElementById('activeSession');if(!active)return;
    active.classList.toggle('v13-paused',v13IsPaused());
    const tools=active.querySelector('.v11-session-tools');
    if(state.active&&tools&&!tools.querySelector('[data-v13-pause]'))tools.insertAdjacentHTML('afterbegin','<button class="v13-pause-workout" data-v13-pause type="button" aria-label="Jeda workout" title="Jeda workout">Ⅱ</button>');
    const top=active.querySelector('.session-top');
    top?.querySelector('.v13-pause-strip')?.remove();
    const restControls=document.querySelector('#restBar .rest-controls');
    if(restControls&&!restControls.querySelector('[data-v13-pause]'))restControls.insertAdjacentHTML('afterbegin','<button class="v13-rest-pause" data-v13-pause type="button" aria-label="Jeda workout" title="Jeda workout">Ⅱ</button>');
    v13UpdatePauseUI();
  }
  function v13UpdatePauseUI(){
    const paused=v13IsPaused(),active=document.getElementById('activeSession');active?.classList.toggle('v13-paused',paused);
    active?.querySelector('.v13-pause-strip')?.remove();
    document.querySelectorAll('[data-v13-pause]').forEach(btn=>{btn.classList.toggle('is-paused',paused);btn.textContent=paused?'▶':'Ⅱ';btn.setAttribute('aria-label',paused?'Lanjutkan workout':'Jeda workout');btn.setAttribute('title',paused?'Lanjutkan workout':'Jeda workout')});
    const rest=document.getElementById('restBar');rest?.classList.toggle('v13-paused',paused&&!!restContext);
  }
  const v13BaseRenderSession=renderSession;
  renderSession=function(){v13BaseRenderSession();v13EnhanceSession()};

  // Reliable dataset URL resolution and MP4 playback with image fallback.
  function v13MediaUrl(path){
    if(!path)return'';try{const u=new URL(path,document.baseURI);u.searchParams.set('agtv','13');return u.href}catch{return path}
  }
  EXERCISES.forEach(e=>{if(e.gif)e.gif=v13MediaUrl(e.gif)});
  function v13TranslatedSteps(e){const raw=e.steps?.length?e.steps:(typeof V6_GENERIC_STEPS!=='undefined'?V6_GENERIC_STEPS:[]);return raw.map((s,i)=>typeof v6TranslateStep==='function'?v6TranslateStep(s,i):s)}
  function v13GuideHTML(e){
    const video=e.gif||'',image=e.image||'',steps=v13TranslatedSteps(e),history=typeof v6ExerciseHistory==='function'?v6ExerciseHistory(e.id):[],bestW=history.length?Math.max(...history.map(x=>x.maxWeight||0)):0,bestE=history.length?Math.max(...history.map(x=>x.e1rm||0)):0;
    return `<div class="v6-guide-head"><img class="v6-guide-thumb" src="${image}" alt="${esc(displayName(e.name))}"><div><h3>${esc(displayName(e.name))}</h3><div class="v6-guide-meta"><span class="meta-tag">${esc(displayName(e.target||'Target'))}</span><span class="meta-tag">${esc(displayName(e.equipment||'Alat'))}</span></div></div></div>
      <div class="v6-guide-tabs"><button class="active" data-v6-guide-tab="animation">Animasi Gerakan</button><button data-v6-guide-tab="steps">Panduan Langkah</button></div>
      <div class="v6-guide-panel active" data-v6-guide-panel="animation"><div class="v6-animation-box">${video?`<video class="v13-guide-video" poster="${image}" autoplay loop muted playsinline webkit-playsinline preload="auto"><source src="${video}" type="video/mp4"></video><img class="v13-video-fallback" src="${image}" alt="Media latihan ${esc(displayName(e.name))}"><div class="v13-play-row"><button type="button" data-v13-video-toggle>⏯ Putar / Jeda Animasi</button></div><div class="v13-dataset-status" data-v13-dataset-status>Memuat animasi dari dataset latihan…</div>`:image?`<img src="${image}" alt="Media latihan ${esc(displayName(e.name))}"><div class="v13-dataset-status error">Video tidak disertakan pada edisi publik; gunakan tab Panduan Langkah.</div>`:'<div class="v6-no-gif">Media latihan belum tersedia pada dataset.</div>'}</div></div>
      <div class="v6-guide-panel" data-v6-guide-panel="steps"><div class="v6-step-list">${steps.map((x,i)=>`<div class="v6-step-row"><span class="v6-step-number">${i+1}</span><p>${esc(x)}</p></div>`).join('')||'<div class="v6-no-gif">Langkah belum tersedia.</div>'}</div><div class="v6-guide-note">Gerakkan beban secara terkontrol. Hentikan latihan bila muncul nyeri tajam.</div></div>
      <div class="progress-metrics" style="margin-top:12px"><div class="progress-mini"><b>${bestW?bestW+' kg':'—'}</b><span>Beban Maksimal</span></div><div class="progress-mini"><b>${bestE?bestE.toFixed(1)+' kg':'—'}</b><span>Estimasi 1RM</span></div><div class="progress-mini"><b>${history.length}</b><span>Sesi Tercatat</span></div></div>
      ${state.active&&addExerciseContext!=='template'?`<button class="btn primary" style="width:100%;margin-top:13px" data-add-exercise-id="${e.id}">＋ Tambahkan ke Workout</button>`:''}<button class="btn ghost" style="width:100%;margin-top:9px" data-close-sheet>Tutup Panduan</button><div class="muted" style="margin-top:9px;font-size:9px">${esc(e.attribution||'')}</div>`;
  }
  function v13InitGuideVideo(){
    const video=document.querySelector('#sheet .v13-guide-video');if(!video)return;const status=document.querySelector('#sheet [data-v13-dataset-status]'),fallback=document.querySelector('#sheet .v13-video-fallback');
    video.muted=true;video.defaultMuted=true;
    const ready=()=>{if(status){status.classList.remove('error');status.textContent='Dataset aktif · animasi siap dan berulang otomatis.'}video.play().catch(()=>{if(status)status.textContent='Animasi siap. Ketuk tombol Putar jika Safari menahan autoplay.'})};
    const fail=()=>{video.style.display='none';fallback?.classList.add('show');if(status){status.classList.add('error');status.textContent='Video dataset gagal dimuat. Gambar posisi ditampilkan sebagai cadangan.'}};
    video.addEventListener('loadeddata',ready,{once:true});video.addEventListener('canplay',ready,{once:true});video.addEventListener('error',fail,{once:true});
    if(video.readyState>=2)ready();else video.load();
  }
  exerciseDetail=function(id){const e=exerciseById(id);if(!e)return toast('Panduan latihan tidak ditemukan');openSheet(v13GuideHTML(e),'center');document.getElementById('sheet')?.classList.add('v6-planner-sheet');requestAnimationFrame(v13InitGuideVideo)};

  document.addEventListener('click',e=>{
    const pause=e.target.closest('[data-v13-pause]');if(pause){e.preventDefault();e.stopPropagation();v13TogglePause();return}
    const videoToggle=e.target.closest('[data-v13-video-toggle]');if(videoToggle){const v=document.querySelector('#sheet .v13-guide-video');if(v){v.paused?v.play().catch(()=>{}):v.pause()}return}
    if(v13IsPaused()&&e.target.closest('[data-check-set],[data-action="finish-workout"]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();toast('Lanjutkan sesi dulu agar waktu set tercatat dengan benar');return}
  },true);

  // Restore an in-flight rest interval from the persisted workout after reload.
  window.airGymRestoreRestUI=function(){const bar=document.getElementById('restBar');if(!state.active||!restContext){clearInterval(restTick);bar?.classList.remove('show');return}bar?.classList.add('show');document.getElementById('restLabel').textContent=restContext.type==='exercise'?'Istirahat Antar Latihan':'Istirahat Antar Set';document.getElementById('restHint').textContent='Waktu istirahat dari sesi aktif.';const now=v13IsPaused()?Number(state.active.pausedAt)||Date.now():Date.now();document.getElementById('restTime').textContent=clockShort(Math.max(0,Math.ceil((restEnds-now)/1000)));if(!v13IsPaused())v13StartRestTicker();v13EnhanceSession()};
  // Restore paused appearance after reload/tab return.
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){v13EnhanceSession();if(v13IsPaused()){clearInterval(workoutTick);clearInterval(setTimerTick);clearInterval(restTick)}}});
  window.addEventListener('pageshow',()=>{v13EnhanceSession();if(v13IsPaused()){clearInterval(workoutTick);clearInterval(setTimerTick);clearInterval(restTick)}});

  state.appVersion=V13_VERSION;saveState();renderSession();v13EnhanceSession();window.airGymRestoreRestUI();
})();
