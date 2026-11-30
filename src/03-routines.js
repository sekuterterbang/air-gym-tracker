
/* ===== V7 focused routines & insight hub ===== */
(function(){
  let v7RoutineQuery='',v7InsightQuery='',v7PRQuery='',v7InsightRange='week',v7InsightAnchor=isoDate(new Date());
  const V7_DAY=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

  function v7PrimaryGroup(target=''){
    const t=String(target).toLowerCase();
    if(/quad/.test(t))return'Quads';if(/hamstring/.test(t))return'Hamstrings';if(/glute/.test(t))return'Glutes';if(/adductor/.test(t))return'Adductors';if(/abductor|gluteus medius/.test(t))return'Abductors';if(/calf|calves|soleus|gastrocnemius/.test(t))return'Calves';if(/lat/.test(t))return'Lats';if(/trap|upper back|rhomboid/.test(t))return'Upper Back';if(/lower back|erector/.test(t))return'Lower Back';if(/pectoral|chest/.test(t))return'Chest';if(/rear delt/.test(t))return'Rear Delts';if(/deltoid|shoulder/.test(t))return'Shoulders';if(/bicep/.test(t))return'Biceps';if(/tricep/.test(t))return'Triceps';if(/forearm|wrist/.test(t))return'Forearms';if(/abs|oblique|core/.test(t))return'Core';if(/hip flexor/.test(t))return'Hip Flexors';return displayName(target||'Lainnya')
  }
  function v7SortedTemplates(){return [...(state.templates||[])].sort((a,b)=>String(b.updatedAt||b.createdAt||'').localeCompare(String(a.updatedAt||a.createdAt||'')))}
  function v7RoutineMatches(t,q){q=normalizeQuery(q||'');if(!q)return true;const hay=[t.name,t.notes,...(t.exercises||[]).flatMap(x=>{const e=exerciseById(x.exerciseId);return[x.name,e?.target,e?.body_part,e?.equipment]})].join(' ').toLowerCase();return q.split(/\s+/).every(x=>hay.includes(x))}

  const v7OldTemplatesHome=renderTemplatesHome;
  renderTemplatesHome=function(){
    const el=document.getElementById('homeTemplates');if(!el)return;
    const list=v7SortedTemplates();
    const head=[...document.querySelectorAll('#homeView .section-head')].find(x=>x.querySelector('h3')?.textContent.trim()==='Rutinitas Kamu');
    if(head){head.classList.add('v7-routine-head');const btn=head.querySelector('button');if(btn){btn.className='linkbtn v7-home-seeall';btn.removeAttribute('data-action');btn.dataset.view='routines';btn.textContent=`Lihat Semua${list.length?' ('+list.length+')':''}`}}
    if(!list.length){v7OldTemplatesHome();return}
    el.innerHTML=list.slice(0,3).map(templateCardHTML).join('')+`<div class="v7-home-preview-note">Menampilkan 3 rutinitas terbaru. Buka “Lihat Semua” untuk mencari dan mengelola rutinitas lainnya.</div>`
  };

  function v7EnsureViews(){
    const main=document.querySelector('.app main');if(!main)return;
    if(!document.getElementById('routinesView')){
      const s=document.createElement('section');s.className='view';s.id='routinesView';s.innerHTML=`<div class="v7-page-top"><div><h2>Semua Rutinitas</h2><p>Cari, edit, dan mulai template latihan yang sudah kamu susun.</p></div><button class="btn primary small" data-action="create-template">＋ Buat</button></div><div class="v7-routine-tools"><div class="search"><span class="search-icon">⌕</span><input id="v7RoutineSearch" placeholder="Cari Push Day, kaki, dada…" autocomplete="off"></div><div class="v7-count-pill" id="v7RoutineCount">0</div></div><div id="v7RoutineList" class="routine-list"></div>`;main.appendChild(s)
    }
    if(!document.getElementById('insightsView')){
      const s=document.createElement('section');s.className='view';s.id='insightsView';s.innerHTML=`<div class="v7-page-top"><div><h2>Progres Latihan</h2><p>Rekor pribadi, set otot, dan perkembangan tiap latihan dalam satu halaman.</p></div></div><div class="v7-insight-toolbar"><div class="v7-range-tabs" id="v7InsightTabs"><button data-v7-range="day">Hari</button><button class="active" data-v7-range="week">Minggu</button><button data-v7-range="month">Bulan</button></div><div class="v7-period-row"><button data-v7-shift="-1" aria-label="Periode sebelumnya">‹</button><div class="v7-period-center"><b id="v7PeriodTitle">Minggu ini</b><span id="v7PeriodSub">Pilih tanggal untuk mengubah periode</span><input type="date" id="v7InsightDate" aria-label="Pilih tanggal"></div><button data-v7-shift="1" aria-label="Periode berikutnya">›</button></div></div><div class="v7-kpi-grid" id="v7InsightKPIs"></div><div class="v7-section"><div class="v7-section-head"><h3>Set Otot</h3><span id="v7MusclePeriod">Direct working sets</span></div><div class="v7-muscle-card" id="v7MuscleSets"></div></div><div class="v7-section"><div class="v7-section-head"><h3>Rekor Pribadi</h3><button class="v7-mini-action" id="v7OpenAllPR">Lihat Semua ›</button></div><div id="v7InsightPR"></div></div><div class="v7-section"><div class="v7-section-head"><h3>Progres per Latihan</h3><span>Ketuk untuk detail</span></div><div class="search v7-exercise-search"><span class="search-icon">⌕</span><input id="v7InsightSearch" placeholder="Cari nama latihan…" autocomplete="off"></div><div id="v7ExerciseProgress" class="v7-exercise-progress"></div></div>`;main.appendChild(s)
    }
    const center=document.querySelector('.bottomnav .navbtn[data-view="session"]');if(center){center.dataset.view='insights';center.innerHTML='<i>◫</i>Progres';const report=document.querySelector('.bottomnav .navbtn[data-view="stats"]');if(report)report.innerHTML='<i>▥</i>Laporan';const reportTitle=document.querySelector('#statsView .page-title h2');if(reportTitle)reportTitle.textContent='Laporan';const reportDesc=document.querySelector('#statsView .page-title p');if(reportDesc)reportDesc.textContent='Statistik rinci, konsistensi, distribusi otot, dan ekspor data latihan.'}
  }

  function v7RenderRoutines(){
    const listEl=document.getElementById('v7RoutineList'),count=document.getElementById('v7RoutineCount');if(!listEl)return;
    const all=v7SortedTemplates(),list=all.filter(t=>v7RoutineMatches(t,v7RoutineQuery));if(count)count.textContent=list.length;
    listEl.innerHTML=list.length?list.map(templateCardHTML).join(''):`<div class="v7-empty"><b>${all.length?'Rutinitas tidak ditemukan':'Belum ada rutinitas'}</b><p>${all.length?'Coba kata kunci lain atau hapus pencarian.':'Buat template latihan agar bisa dipakai kembali kapan saja.'}</p>${all.length?'':'<button class="btn primary small" data-action="create-template">Buat Rutinitas</button>'}</div>`
  }

  function v7Period(){
    const anchor=new Date(v7InsightAnchor+'T12:00:00');let start=new Date(anchor),end=new Date(anchor),title='',sub='';
    if(v7InsightRange==='day'){title=anchor.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'});sub='Satu hari latihan'}
    if(v7InsightRange==='week'){const diff=(anchor.getDay()+6)%7;start.setDate(anchor.getDate()-diff);end=new Date(start);end.setDate(start.getDate()+6);title=`${start.toLocaleDateString('id-ID',{day:'numeric',month:'short'})} – ${end.toLocaleDateString('id-ID',{day:'numeric',month:'short',year:'numeric'})}`;sub='Senin sampai Minggu'}
    if(v7InsightRange==='month'){start=new Date(anchor.getFullYear(),anchor.getMonth(),1,12);end=new Date(anchor.getFullYear(),anchor.getMonth()+1,0,12);title=anchor.toLocaleDateString('id-ID',{month:'long',year:'numeric'});sub='Satu bulan kalender'}
    return{start:isoDate(start),end:isoDate(end),title,sub}
  }
  function v7PeriodWorkouts(){const p=v7Period();return(state.workouts||[]).filter(w=>w.date>=p.start&&w.date<=p.end)}
  function v7PRRecords(workouts=state.workouts){
    const sorted=[...(workouts||[])].sort((a,b)=>(a.date+(a.finishedAt||'')).localeCompare(b.date+(b.finishedAt||''))),records={};
    sorted.forEach(w=>(w.exercises||[]).forEach(we=>{const sets=(we.sets||[]).filter(s=>s.done&&Number(s.reps)>0);if(!sets.length)return;let r=records[we.exerciseId]||{exerciseId:we.exerciseId,name:displayName(we.name),maxWeight:-1,repsAtWeight:0,maxReps:0,e1rm:0,date:w.date,weight:0,reps:0,type:'Rekor latihan'};sets.forEach(s=>{const weight=Number(s.weight)||0,reps=Number(s.reps)||0,e1=weight?weight*(1+reps/30):reps;if(weight>r.maxWeight||(weight===r.maxWeight&&reps>r.repsAtWeight)){r.maxWeight=weight;r.repsAtWeight=reps;r.weight=weight;r.reps=reps;r.date=w.date;r.type=weight?'Beban terbaik':'Repetisi terbaik'}if(reps>r.maxReps)r.maxReps=reps;if(e1>r.e1rm)r.e1rm=e1});records[we.exerciseId]=r}));
    return Object.values(records).sort((a,b)=>b.date.localeCompare(a.date)||b.e1rm-a.e1rm)
  }
  function v7PRItems(list,limit=5){list=(list||[]).slice(0,limit);if(!list.length)return'<div class="v7-muscle-empty">Belum ada rekor pada periode ini.</div>';return `<div class="v7-pr-list">${list.map(x=>{const img=exerciseThumb(x.exerciseId);return`<button class="v7-pr-item" data-v5-progress-exercise="${x.exerciseId}"><img class="v7-pr-thumb" src="${img}" alt="${esc(x.name)}"><span class="v7-pr-copy"><b>${esc(x.name)}</b><span>${esc(x.type)} · ${fmtDate(x.date,{day:'numeric',month:'short',year:'numeric'})}</span></span><span class="v7-pr-value"><b>${x.weight?x.weight+' kg':x.reps+' rep'}</b><span>${x.weight?x.reps+' repetisi':'Berat badan'}</span></span></button>`}).join('')}</div>`}
  function v7MuscleData(workouts){const map={};(workouts||[]).forEach(w=>(w.exercises||[]).forEach(we=>{const e=exerciseById(we.exerciseId),g=v7PrimaryGroup(e?.target||'Lainnya'),n=(we.sets||[]).filter(s=>s.done).length;if(n)map[g]=(map[g]||0)+n}));return map}
  function v7MuscleHTML(map){const list=Object.entries(map).sort((a,b)=>b[1]-a[1]),max=Math.max(1,...list.map(x=>x[1]));if(!list.length)return'<div class="v7-muscle-empty">Belum ada set selesai pada periode yang dipilih.</div>';return `<div class="v7-muscle-list">${list.map(([g,n])=>`<div class="v7-muscle-row"><span>${esc(g)}</span><div class="v7-muscle-track"><div class="v7-muscle-fill" style="width:${Math.max(5,n/max*100)}%"></div></div><b>${n} set</b></div>`).join('')}</div>`}
  function v7ExerciseRows(workouts){
    const map={};(workouts||[]).forEach(w=>(w.exercises||[]).forEach(we=>{const done=(we.sets||[]).filter(s=>s.done&&Number(s.reps)>0);if(!done.length)return;let r=map[we.exerciseId]||(map[we.exerciseId]={exerciseId:we.exerciseId,name:displayName(we.name),sessions:0,sets:0,volume:0,maxWeight:0,e1rm:0,dates:[]});r.sessions++;r.sets+=done.length;r.dates.push(w.date);done.forEach(s=>{const weight=Number(s.weight)||0,reps=Number(s.reps)||0;r.volume+=weight*reps;r.maxWeight=Math.max(r.maxWeight,weight);r.e1rm=Math.max(r.e1rm,weight?weight*(1+reps/30):reps)})}));
    return Object.values(map).filter(x=>!v7InsightQuery||normalizeQuery(x.name).includes(normalizeQuery(v7InsightQuery))).sort((a,b)=>b.volume-a.volume||b.sets-a.sets)
  }
  function v7ExerciseHTML(list){if(!list.length)return'<div class="v7-muscle-empty">Belum ada progres latihan pada periode atau pencarian ini.</div>';return list.slice(0,20).map(x=>`<button class="v7-progress-item" data-v5-progress-exercise="${x.exerciseId}"><img src="${exerciseThumb(x.exerciseId)}" alt="${esc(x.name)}"><span class="v7-progress-copy"><b>${esc(x.name)}</b><span>${x.sessions} sesi · ${x.sets} set · ${Math.round(x.volume).toLocaleString('id-ID')} kg volume</span></span><span class="v7-progress-trend"><b>${x.maxWeight?x.maxWeight+' kg':x.e1rm.toFixed(0)+' rep'}</b><span class="${x.sessions>1?'':'flat'}">${x.sessions>1?'Data bertambah':'Sesi pertama'}</span></span></button>`).join('')}

  function v7RenderInsights(){
    const root=document.getElementById('insightsView');if(!root)return;const p=v7Period(),ws=v7PeriodWorkouts(),sets=ws.flatMap(w=>(w.exercises||[]).flatMap(e=>(e.sets||[]).filter(s=>s.done))),volume=sets.reduce((a,s)=>a+(Number(s.weight)||0)*(Number(s.reps)||0),0),duration=ws.reduce((a,w)=>a+(Number(w.duration)||0),0);
    root.querySelectorAll('[data-v7-range]').forEach(b=>b.classList.toggle('active',b.dataset.v7Range===v7InsightRange));const title=document.getElementById('v7PeriodTitle'),sub=document.getElementById('v7PeriodSub'),date=document.getElementById('v7InsightDate');if(title)title.textContent=p.title;if(sub)sub.textContent=p.sub;if(date)date.value=v7InsightAnchor;
    document.getElementById('v7InsightKPIs').innerHTML=`<div class="v7-kpi"><b>${ws.length}</b><span>Workout</span></div><div class="v7-kpi"><b>${sets.length}</b><span>Working Set</span></div><div class="v7-kpi"><b>${volume>=1000?(volume/1000).toFixed(1)+'k':Math.round(volume)}</b><span>Volume kg · ${fmtDuration(duration)}</span></div>`;
    document.getElementById('v7MuscleSets').innerHTML=v7MuscleHTML(v7MuscleData(ws));document.getElementById('v7MusclePeriod').textContent=p.title;
    const prs=v7PRRecords(ws);document.getElementById('v7InsightPR').innerHTML=v7PRItems(prs.length?prs:v7PRRecords(state.workouts),4);document.getElementById('v7ExerciseProgress').innerHTML=v7ExerciseHTML(v7ExerciseRows(ws))
  }
  function v7RenderAllExtra(){v7RenderRoutines();v7RenderInsights();v7MoveHomeSections()}
  function v7MoveHomeSections(){
    ['Muscle Split','Personal Record'].forEach(label=>{const head=[...document.querySelectorAll('#homeView .section-head')].find(x=>x.querySelector('h3')?.textContent.trim()===label);if(head){head.classList.add('v7-moved-section');const next=head.nextElementSibling;if(next)next.classList.add('v7-moved-content')}});
    const hero=document.querySelector('#homeView .hero');if(hero){const primary=hero.querySelector('[data-action="start-workout"]');if(primary&&state.active){primary.textContent='Lanjutkan Workout';primary.removeAttribute('data-action');primary.dataset.v7Resume='1'}else if(primary){primary.textContent='Mulai Workout'}}
  }
  function v7OpenPRSheet(){
    const all=v7PRRecords(state.workouts),q=normalizeQuery(v7PRQuery),list=all.filter(x=>!q||normalizeQuery(x.name+' '+x.type).includes(q));openSheet(`<div class="v7-pr-sheet-head"><h3>Rekor Pribadi</h3><span class="pill">${all.length} latihan</span></div><div class="v7-pr-sheet-note">Setiap rekor dibandingkan pada latihan yang sama, sehingga Leg Press tidak dibandingkan dengan Lateral Raise.</div><div class="search v7-pr-search"><span class="search-icon">⌕</span><input id="v7PRSearch" value="${esc(v7PRQuery)}" placeholder="Cari nama latihan…" autocomplete="off"></div><div class="v7-pr-results" id="v7PRResults">${v7PRItems(list,100)}</div><button class="btn ghost" style="width:100%;margin-top:12px" data-close-sheet>Tutup</button>`,'center')
  }
  function v7RefreshPRResults(){const el=document.getElementById('v7PRResults');if(!el)return;const q=normalizeQuery(v7PRQuery),list=v7PRRecords(state.workouts).filter(x=>!q||normalizeQuery(x.name+' '+x.type).includes(q));el.innerHTML=v7PRItems(list,100)}
  function v7Shift(delta){const d=new Date(v7InsightAnchor+'T12:00:00');if(v7InsightRange==='day')d.setDate(d.getDate()+delta);else if(v7InsightRange==='week')d.setDate(d.getDate()+delta*7);else d.setMonth(d.getMonth()+delta);v7InsightAnchor=isoDate(d);v7RenderInsights()}

  v7EnsureViews();
  const v7OldRenderAll=renderAll;renderAll=function(){v7OldRenderAll();v7RenderAllExtra()};
  const v7OldRenderHome=renderHome;renderHome=function(){v7OldRenderHome();v7RenderRoutines();v7MoveHomeSections()};

  document.addEventListener('click',function(e){
    if(e.target.closest('#prInboxBtn')||e.target.closest('#v7OpenAllPR')){e.preventDefault();e.stopImmediatePropagation();v7OpenPRSheet();return}
    const range=e.target.closest('[data-v7-range]');if(range){v7InsightRange=range.dataset.v7Range;v7RenderInsights();return}
    const shift=e.target.closest('[data-v7-shift]');if(shift){v7Shift(Number(shift.dataset.v7Shift));return}
    if(e.target.closest('[data-v7-resume]')){setView('session');return}
  },true);
  document.addEventListener('input',function(e){if(e.target.id==='v7RoutineSearch'){v7RoutineQuery=e.target.value;v7RenderRoutines()}if(e.target.id==='v7InsightSearch'){v7InsightQuery=e.target.value;v7RenderInsights()}if(e.target.id==='v7PRSearch'){v7PRQuery=e.target.value;v7RefreshPRResults()}});
  document.addEventListener('change',function(e){if(e.target.id==='v7InsightDate'&&e.target.value){v7InsightAnchor=e.target.value;v7RenderInsights()}});
  renderAll();
})();
