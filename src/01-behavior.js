
var exerciseDetail;
/* ===== V5 behavior patch ===== */
(function(){
  const V5_DAYS=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const V5_SHORT=['Min','Sen','Sel','Rab','Kam','Jum','Sab'];
  if(!state.weekPlan||typeof state.weekPlan!=='object') state.weekPlan={};
  if(!state.splitPreset) state.splitPreset='custom';
  state.templates=(state.templates||[]).map(t=>({...t,exercises:(t.exercises||[]).map(x=>({...x,repMin:Number(x.repMin)||8,repMax:Number(x.repMax)||12}))}));
  if(state.active?.exercises) state.active.exercises=state.active.exercises.map(x=>({...x,repMin:Number(x.repMin)||8,repMax:Number(x.repMax)||12}));
  saveState();

  function v5PrimaryGroup(target=''){
    const t=String(target).toLowerCase();
    if(/quad/.test(t))return'Quads';
    if(/hamstring/.test(t))return'Hamstrings';
    if(/glute/.test(t))return'Glutes';
    if(/adductor/.test(t))return'Adductors';
    if(/abductor|gluteus medius/.test(t))return'Abductors';
    if(/calf|calves|soleus|gastrocnemius/.test(t))return'Calves';
    if(/lat/.test(t))return'Lats';
    if(/trap|upper back|rhomboid/.test(t))return'Upper Back';
    if(/lower back|erector/.test(t))return'Lower Back';
    if(/pectoral|chest/.test(t))return'Chest';
    if(/rear delt/.test(t))return'Rear Delts';
    if(/deltoid|shoulder/.test(t))return'Shoulders';
    if(/bicep/.test(t))return'Biceps';
    if(/tricep/.test(t))return'Triceps';
    if(/forearm|wrist/.test(t))return'Forearms';
    if(/abs|oblique|core/.test(t))return'Core';
    if(/hip flexor/.test(t))return'Hip Flexors';
    return displayName(target||'Lainnya');
  }
  function v5ExerciseGroup(id){let e=exerciseById(id);return v5PrimaryGroup(e?.target||'')}
  function v5DoneSets(we){return (we?.sets||[]).filter(s=>s.done)}
  function v5E1RM(weight,reps){weight=Number(weight)||0;reps=Number(reps)||0;return weight&&reps?weight*(1+reps/30):0}
  function v5ExerciseHistory(exerciseId){
    return [...state.workouts].sort((a,b)=>a.date.localeCompare(b.date)).flatMap(w=>{
      let we=w.exercises.find(x=>x.exerciseId===exerciseId);if(!we)return[];
      let sets=v5DoneSets(we).filter(s=>Number(s.weight)>0&&Number(s.reps)>0);if(!sets.length)return[];
      return [{date:w.date,workoutName:w.name,sets,maxWeight:Math.max(...sets.map(s=>Number(s.weight)||0)),e1rm:Math.max(...sets.map(s=>v5E1RM(s.weight,s.reps))),volume:sets.reduce((a,s)=>a+(Number(s.weight)||0)*(Number(s.reps)||0),0)}]
    })
  }
  function v5WeightIncrement(e,weight){let eq=String(e?.equipment||'').toLowerCase();if(/body weight/.test(eq))return 0;if(/dumbbell/.test(eq))return weight<10?1:2;if(/barbell/.test(eq))return 2.5;if(/machine|cable|lever/.test(eq))return 5;return 2.5}
  function v5ProgressionAdvice(exerciseId,repMin=8,repMax=12){
    repMin=Math.max(1,Number(repMin)||8);repMax=Math.max(repMin,Number(repMax)||12);
    let hist=v5ExerciseHistory(exerciseId);if(!hist.length)return{type:'no-data',title:'Belum ada rekomendasi',text:'Catat minimal satu sesi terlebih dahulu. Setelah itu aplikasi akan membandingkan beban dan repetisi secara otomatis.',last:''};
    let last=hist[hist.length-1],sets=last.sets;
    let freq={};sets.forEach(s=>{let k=Number(s.weight)||0;if(k>0)freq[k]=(freq[k]||0)+1});
    let weights=Object.keys(freq).map(Number).sort((a,b)=>(freq[b]-freq[a])||(b-a));let base=weights[0]||0;
    let working=sets.filter(s=>Number(s.weight)===base);if(working.length<2)working=sets.slice(-Math.min(3,sets.length));
    let reps=working.map(s=>Number(s.reps)||0),allTop=reps.length&&reps.every(r=>r>=repMax),allBottom=reps.length&&reps.every(r=>r>=repMin),e=exerciseById(exerciseId),inc=v5WeightIncrement(e,base);
    let lastText=working.map(s=>`${Number(s.weight)||0} kg × ${Number(s.reps)||0}`).join(' · ');
    if(allTop){
      if(inc===0)return{type:'ready',title:'Siap meningkatkan tantangan',text:`Semua working set mencapai ${repMax} repetisi. Gunakan variasi yang lebih sulit atau tambahkan beban kecil pada sesi berikutnya.`,last:lastText};
      return{type:'ready',title:`Siap naik ke ${+(base+inc).toFixed(2)} kg`,text:`Semua working set mencapai batas atas ${repMax} repetisi. Mulai dari target minimal ${repMin} repetisi pada beban baru.`,last:lastText};
    }
    if(allBottom){let low=Math.min(...reps);return{type:'steady',title:`Pertahankan ${base} kg`,text:`Semua set sudah masuk rentang ${repMin}–${repMax}. Kejar ${repMax} repetisi pada set yang masih ${low} repetisi.`,last:lastText};}
    let reduced=base?+(base*.95).toFixed(1):0;
    return{type:'caution',title:'Beban masih cukup menantang',text:`Sebagian set belum mencapai ${repMin} repetisi. Pertahankan ${base} kg sambil memperbaiki repetisi, atau turunkan sedikit${reduced?` ke sekitar ${reduced} kg`:''}.`,last:lastText};
  }
  function v5ProgressionHTML(exerciseId,min,max){let a=v5ProgressionAdvice(exerciseId,min,max);return `<div class="progression-assistant ${a.type}"><span class="tag">Progressive Overload · Rule Based</span><h5>${esc(a.title)}</h5><p>${esc(a.text)}</p>${a.last?`<div class="last">Sesi terakhir: ${esc(a.last)}</div>`:''}</div>`}
  function v5TemplateCoverage(t){let map={};(t?.exercises||[]).forEach(x=>{let g=v5ExerciseGroup(x.exerciseId);map[g]=(map[g]||0)+(x.sets?.length||3)});return map}
  function v5WeeklyCoverage(plan=state.weekPlan){let map={},freq={};Object.values(plan||{}).forEach(id=>{let t=state.templates.find(x=>x.id===id);if(!t)return;let day=v5TemplateCoverage(t);Object.entries(day).forEach(([g,n])=>{map[g]=(map[g]||0)+n;freq[g]=(freq[g]||0)+1})});return{map,freq}}
  function v5CoverageStatus(n,f){if(!n)return'Belum terjadwal minggu ini';if(n<6)return'Volume relatif rendah';if(n<=12)return f>=2?'Terlatih dua kali minggu ini':'Sudah mendapat porsi terencana';return'Banyak set dalam satu minggu'}
  function v5CoverageHTML(map,freq={},limit=10){let entries=Object.entries(map).sort((a,b)=>b[1]-a[1]).slice(0,limit),max=Math.max(1,...entries.map(x=>x[1]));if(!entries.length)return'<div class="muted">Belum ada direct working set yang direncanakan.</div>';return `<div class="coverage-table">${entries.map(([g,n])=>`<div class="coverage-row"><span>${esc(g)}</span><div class="coverage-track"><div class="coverage-fill" style="width:${Math.min(100,n/max*100)}%"></div></div><b>${n} set</b><div class="coverage-status">${esc(v5CoverageStatus(n,freq[g]||0))}${freq[g]?` · ${freq[g]} hari`:''}</div></div>`).join('')}</div>`}
  function v5TodayTemplate(){let id=state.weekPlan?.[new Date().getDay()];return state.templates.find(t=>t.id===id)||null}
  function v5NextScheduled(from=new Date()){
    for(let step=1;step<=7;step++){let d=new Date(from);d.setDate(d.getDate()+step);let id=state.weekPlan?.[d.getDay()],t=state.templates.find(x=>x.id===id);if(t)return{date:d,template:t}}
    return null
  }
  function v5EstimateTemplate(t){let sets=(t.exercises||[]).reduce((a,x)=>a+(x.sets?.length||3),0),rest=(t.exercises||[]).reduce((a,x)=>a+(x.restSec||60)*(x.sets?.length||3),0);return Math.max(20,Math.round((sets*45+rest)/60))}
  function v5PlanCardHTML(){
    let id=state.weekPlan?.[new Date().getDay()],t=v5TodayTemplate();
    if(id==='rest')return `<div class="today-plan rest"><div class="today-plan-top"><div class="today-plan-icon">☁</div><div class="today-plan-copy"><small>Jadwal Hari Ini</small><h3>Rest Day</h3><p>Pulihkan tubuh, lalu lanjutkan workout berikutnya sesuai split mingguan.</p></div></div><div class="today-plan-actions"><button class="btn secondary" data-v5-plan-open>Ubah Jadwal</button><button class="btn ghost" data-action="start-workout">Workout Opsional</button></div></div>`;
    if(!t)return `<div class="today-plan"><div class="today-plan-top"><div class="today-plan-icon">＋</div><div class="today-plan-copy"><small>Weekly Split Planner</small><h3>Belum ada workout hari ini</h3><p>Susun template untuk setiap hari agar Home langsung menunjukkan workout yang perlu dilakukan.</p></div></div><div class="today-plan-actions"><button class="btn primary" data-v5-plan-open>Atur Split Mingguan</button><button class="btn ghost" data-action="start-workout">Mulai Bebas</button></div></div>`;
    let coverage=v5TemplateCoverage(t),muscles=Object.keys(coverage).slice(0,3).join(', '),mins=v5EstimateTemplate(t);
    return `<div class="today-plan"><div class="today-plan-top"><div class="today-plan-icon">▶</div><div class="today-plan-copy"><small>Hari Ini · ${V5_DAYS[new Date().getDay()]}</small><h3>${esc(displayName(t.name))}</h3><p>${t.exercises.length} latihan · ±${mins} menit · ${esc(muscles||'Workout terjadwal')}</p></div></div><div class="today-plan-actions"><button class="btn primary" data-v5-start-scheduled="${t.id}">Mulai ${esc(displayName(t.name))}</button><button class="btn ghost" data-v5-plan-open>Ganti</button></div></div>`
  }
  function v5WeekStripHTML(){return `<div class="week-strip">${V5_SHORT.map((d,i)=>{let id=state.weekPlan?.[i],t=state.templates.find(x=>x.id===id),rest=id==='rest';return `<div class="week-day ${i===new Date().getDay()?'today':''} ${rest?'rest':''}"><b>${d}</b><span>${rest?'Rest':t?esc(displayName(t.name)):'—'}</span><div class="dot"></div></div>`}).join('')}</div>`}
  function v5RenderHomeExtras(){
    let mount=document.getElementById('v5TodayPlan');if(mount)mount.innerHTML=v5PlanCardHTML();
    let planner=document.getElementById('v5Planner');if(planner){let cov=v5WeeklyCoverage();planner.innerHTML=`<div class="card planner-card">${v5WeekStripHTML()}<div class="row" style="margin-top:12px"><div><b>Weekly Split</b><div class="muted">Template berulang setiap minggu</div></div><button class="btn small secondary" data-v5-plan-open>Atur Jadwal</button></div></div><div class="section-head"><div><h3>Weekly Muscle Coverage</h3><span class="sub">Direct working sets · primary target</span></div></div><div class="card planner-card">${v5CoverageHTML(cov.map,cov.freq,8)}</div>`}
    let t=v5TodayTemplate();if(t&&!state.active){document.getElementById('greeting').textContent=`Hari ini: ${displayName(t.name)}`}
  }
  function v5InjectHome(){
    if(!document.getElementById('v5TodayPlan')){let hero=document.querySelector('#homeView .hero'),m=document.createElement('div');m.id='v5TodayPlan';hero.insertAdjacentElement('afterend',m)}
    if(!document.getElementById('v5Planner')){let templates=document.getElementById('homeTemplates'),m=document.createElement('div');m.id='v5Planner';templates.insertAdjacentElement('afterend',m)}
  }
  v5InjectHome();
  const v5BaseRenderHome=renderHome;
  renderHome=function(){v5BaseRenderHome();v5InjectHome();v5RenderHomeExtras()};

  function v5PlannerSheet(){
    let options=`<option value="">Belum Dijadwalkan</option><option value="rest">Rest Day</option>${state.templates.map(t=>`<option value="${t.id}">${esc(displayName(t.name))}</option>`).join('')}`;
    let rows=V5_DAYS.map((d,i)=>`<div class="planner-day"><label>${d}</label><select data-v5-plan-day="${i}">${options}</select></div>`).join('');
    let cov=v5WeeklyCoverage();
    openSheet(`<h3>Weekly Split Planner</h3><p class="sheet-intro">Pilih template untuk tiap hari. Jadwal ini fleksibel dan dapat diubah kapan saja.</p><div class="preset-row"><button data-v5-preset="ppl">Push / Pull / Legs</button><button data-v5-preset="upperlower">Upper / Lower</button><button data-v5-preset="fullbody">Full Body</button><button data-v5-preset="bro">Bro Split</button><button data-v5-preset="clear">Kosongkan</button></div><div class="planner-days" style="margin-top:13px">${rows}</div><div class="planner-coverage" id="v5PlannerCoverage"><h4>Preview Coverage</h4>${v5CoverageHTML(cov.map,cov.freq,8)}</div><div class="form-actions"><button class="btn ghost" data-close-sheet>Batal</button><button class="btn primary" data-v5-save-plan>Simpan Jadwal</button></div>`,'center');
    document.querySelectorAll('[data-v5-plan-day]').forEach(s=>s.value=state.weekPlan?.[s.dataset.v5PlanDay]||'')
  }
  function v5TemplateByWords(words){words=words.map(x=>x.toLowerCase());return state.templates.find(t=>words.some(w=>String(t.name).toLowerCase().includes(w)))?.id||''}
  function v5ApplyPreset(type){let p={};
    if(type==='clear')p={};
    if(type==='ppl'){let push=v5TemplateByWords(['push']),pull=v5TemplateByWords(['pull','back']),legs=v5TemplateByWords(['leg']);p={1:push,2:pull,3:'rest',4:legs,5:push,6:pull,0:'rest'}}
    if(type==='upperlower'){let upper=v5TemplateByWords(['upper','push']),lower=v5TemplateByWords(['lower','leg']);p={1:upper,2:lower,3:'rest',4:upper,5:lower,6:'rest',0:'rest'}}
    if(type==='fullbody'){let full=v5TemplateByWords(['full']);p={1:full,2:'rest',3:full,4:'rest',5:full,6:'rest',0:'rest'}}
    if(type==='bro'){let chest=v5TemplateByWords(['push','chest']),back=v5TemplateByWords(['pull','back']),leg=v5TemplateByWords(['leg']),upper=v5TemplateByWords(['upper']);p={1:chest,2:back,3:leg,4:upper,5:'rest',6:'rest',0:'rest'}}
    document.querySelectorAll('[data-v5-plan-day]').forEach(s=>s.value=p[s.dataset.v5PlanDay]||'');v5UpdatePlannerPreview()
  }
  function v5ReadPlanner(){let p={};document.querySelectorAll('[data-v5-plan-day]').forEach(s=>{if(s.value)p[s.dataset.v5PlanDay]=s.value});return p}
  function v5UpdatePlannerPreview(){let el=document.getElementById('v5PlannerCoverage');if(!el)return;let c=v5WeeklyCoverage(v5ReadPlanner());el.innerHTML=`<h4>Preview Coverage</h4>${v5CoverageHTML(c.map,c.freq,8)}`}

  function v5TemplatePreview(){let map=v5TemplateCoverage(templateDraft);return `<div class="template-muscle-preview"><h4>Muscle Split Preview</h4><p>Hanya menghitung direct working sets berdasarkan primary target.</p>${v5CoverageHTML(map,{},10)}</div>`}
  renderTemplateDraft=function(){
    let el=document.getElementById('templateDraftList');if(!el||!templateDraft)return;
    if(!templateDraft.exercises.length){el.innerHTML='<div class="notice">Belum ada latihan. Tambahkan exercise dari library untuk membentuk rutinitas.</div>'+v5TemplatePreview();return}
    el.innerHTML=templateDraft.exercises.map((x,i)=>{let e=exerciseById(x.exerciseId),sets=x.sets?.length||3,rest=x.restSec||state.settings.setRest,min=Number(x.repMin)||8,max=Number(x.repMax)||12;return`<div class="template-draft-row"><div class="template-draft-main"><img src="${e?.image||''}" alt="${esc(displayName(x.name))}"><div class="template-draft-copy"><b>${esc(displayName(x.name))}</b><span>${esc(v5PrimaryGroup(e?.target||''))} · ${displayName(e?.equipment||'')}</span></div><div class="template-draft-tools"><button data-template-move="up" data-template-index="${i}" ${i===0?'disabled':''}>↑</button><button data-template-move="down" data-template-index="${i}" ${i===templateDraft.exercises.length-1?'disabled':''}>↓</button><button data-template-remove="${i}">×</button></div></div><div class="template-config"><div class="template-config-box"><small>Jumlah Set</small><div class="template-counter"><button data-template-sets="-1" data-template-index="${i}">−</button><b>${sets} set</b><button data-template-sets="1" data-template-index="${i}">＋</button></div></div><div class="template-config-box"><small>Target Reps</small><div class="rep-range-inputs"><input type="number" min="1" max="50" value="${min}" data-v5-rep-min="${i}"><span>–</span><input type="number" min="1" max="50" value="${max}" data-v5-rep-max="${i}"></div></div><div class="template-config-box"><small>Rest per Set</small><div class="template-counter"><button data-template-rest="-15" data-template-index="${i}">−</button><b>${clockShort(rest)}</b><button data-template-rest="15" data-template-index="${i}">＋</button></div></div></div></div>`}).join('')+v5TemplatePreview()
  };
  const v5BaseAddExerciseToTemplate=addExerciseToTemplate;
  addExerciseToTemplate=function(id){let before=templateDraft?.exercises?.length||0;v5BaseAddExerciseToTemplate(id);if(templateDraft?.exercises?.length>before){let x=templateDraft.exercises[templateDraft.exercises.length-1];x.repMin=8;x.repMax=12;saveState()}};
  startTemplate=function(id){let t=state.templates.find(x=>x.id===id);if(!t)return;state.active={id:uid(),name:displayName(t.name),date:isoDate(new Date()),startedAt:Date.now(),notes:t.notes||'',sourceTemplateId:t.id,exercises:t.exercises.map(x=>({id:uid(),exerciseId:x.exerciseId,name:displayName(x.name),restSec:x.restSec||state.settings.setRest,repMin:Number(x.repMin)||8,repMax:Number(x.repMax)||12,sets:(x.sets?.length?x.sets:[{},{},{}]).map(s=>({id:uid(),weight:s.weight||'',reps:s.reps||'',done:false,type:'normal',durationSec:null,restPlannedSec:null,restActualSec:null,restType:null}))})),currentSetId:null,currentSetStartedAt:null};saveState();closeSheet();setView('session');ensureNextSetTimer(true);toast(`${displayName(t.name)} dimulai`)};
  const v5BaseCreateWorkout=createWorkout;
  createWorkout=function(copyId=null){v5BaseCreateWorkout(copyId);if(state.active){state.active.exercises.forEach(x=>{x.repMin=Number(x.repMin)||8;x.repMax=Number(x.repMax)||12});saveState();renderSession()}};
  const v5BaseAddExercise=addExercise;
  addExercise=function(id){v5BaseAddExercise(id);if(state.active){state.active.exercises.forEach(x=>{x.repMin=Number(x.repMin)||8;x.repMax=Number(x.repMax)||12});saveState();renderSession()}};

  exerciseDetail=function(id){
    let e=exerciseById(id);if(!e)return toast('Panduan latihan tidak ditemukan');let hist=v5ExerciseHistory(id),latest=hist[hist.length-1],bestW=hist.length?Math.max(...hist.map(x=>x.maxWeight)):0,bestE=hist.length?Math.max(...hist.map(x=>x.e1rm)):0,a=v5ProgressionAdvice(id,8,12),media=e.gif||e.image||'';
    openSheet(`<div class="progress-detail-head"><img src="${media}" alt="${esc(displayName(e.name))}"><div><h3>${esc(displayName(e.name))}</h3><div class="guide-badges"><span class="meta-tag">${esc(v5PrimaryGroup(e.target))}</span><span class="meta-tag">${esc(displayName(e.equipment))}</span><span class="meta-tag">${esc(catMap[e.body_part]||displayName(e.body_part))}</span></div></div></div><div class="guide-hero"><div class="guide-media"><img src="${media}" alt="Panduan ${esc(displayName(e.name))}"></div></div>${v5ProgressionHTML(id,8,12)}<div class="progress-metrics"><div class="progress-mini"><b>${bestW?bestW+' kg':'—'}</b><span>Max Weight</span></div><div class="progress-mini"><b>${bestE?bestE.toFixed(1)+' kg':'—'}</b><span>Estimated 1RM</span></div><div class="progress-mini"><b>${hist.length}</b><span>Sesi Tercatat</span></div></div><div class="guide-steps">${(e.steps||[]).map((s,i)=>`<div class="guide-step"><b>${i+1}</b><p>${esc(s)}</p></div>`).join('')||'<div class="muted">Langkah gerakan belum tersedia pada dataset.</div>'}</div>${state.active?`<button class="btn primary" style="width:100%;margin-top:14px" data-add-exercise-id="${e.id}">＋ Tambahkan ke Workout</button>`:''}<div class="muted" style="margin-top:10px;font-size:9px">${esc(e.attribution||'')}</div>`,'center')
  };

  sessionExerciseHTML=function(we,idx){
    let prev=previousPerformance(we.exerciseId),prevSets=previousSetValues(we.exerciseId),doneCount=we.sets.filter(s=>s.done).length,allDone=we.sets.length>0&&doneCount===we.sets.length,meta=exerciseById(we.exerciseId),min=Number(we.repMin)||8,max=Number(we.repMax)||12;
    return `<details data-we-card="${we.id}" class="card session-exercise ${allDone?'completed-exercise':''}" ${allDone?'':'open'}><summary><div class="row"><div class="exercise-title-row"><span class="exercise-index">${allDone?'✓':idx+1}</span><img class="session-thumb" src="${meta?.image||''}" alt="${esc(displayName(we.name))}"><div class="exercise-title-text"><b>${esc(displayName(we.name))}<span class="rep-range-label">${min}–${max} reps</span></b><div class="muted" style="margin-top:4px">${doneCount} dari ${we.sets.length} Set Selesai · ${esc(v5PrimaryGroup(meta?.target||''))}</div>${prev?`<div class="prev-performance">Sesi sebelumnya: ${esc(prev)}</div>`:''}</div></div><div class="exercise-head-actions"><button class="reorder-trigger" data-reorder-toggle aria-label="Atur urutan latihan">☰</button><span style="color:var(--muted)">⌄</span></div></div></summary>${v5ProgressionHTML(we.exerciseId,min,max)}<table class="sets"><thead><tr><th>Set</th><th>Previous</th><th>Kg</th><th>Reps</th><th>✓</th></tr></thead><tbody>${we.sets.map((set,i)=>{let pk=prKind(we.exerciseId,set);return `<tr class="${set.done?'done-row':''} ${pk?'pr-row':''}"><td><span class="set-number">${i+1}</span>${pk?`<span class="pr-inline">${pk==='weight'?'WEIGHT PR':'REP PR'}</span>`:''}<span class="set-time ${state.active?.currentSetId===set.id&&!restContext?'live':''}" ${state.active?.currentSetId===set.id&&!restContext?`data-live-set="${set.id}"`:''}>⏱ ${setDurationText(set,we)}</span></td><td class="prevset-cell">${prevSets[i]||'—'}</td><td><input inputmode="decimal" value="${set.weight??''}" placeholder="0" data-set-field="weight" data-we="${we.id}" data-set="${set.id}"></td><td><input inputmode="numeric" value="${set.reps??''}" placeholder="0" data-set-field="reps" data-we="${we.id}" data-set="${set.id}"></td><td><button class="check ${set.done?'done':''}" data-check-set="${set.id}" data-we="${we.id}" aria-label="Tandai selesai">${set.done?'✓':''}</button></td></tr>`}).join('')}</tbody></table><div class="exercise-actions"><button class="btn small secondary" data-add-set="${we.id}">＋ Set</button><button class="btn small ghost" data-repeat-set="${we.id}">Salin Set Terakhir</button><button class="btn small ghost" data-exercise="${we.exerciseId}">Panduan</button><button class="btn small danger" data-remove-ex="${we.id}">Hapus</button></div></details>`
  };

  function v5PrimaryMusclesOfWorkout(w){let map={};(w.exercises||[]).forEach(we=>{let n=v5DoneSets(we).length;if(n){let g=v5ExerciseGroup(we.exerciseId);map[g]=(map[g]||0)+n}});return Object.entries(map).sort((a,b)=>b[1]-a[1])}
  function v5PreviousSimilar(w){return [...state.workouts].filter(x=>x.id!==w.id&&((w.sourceTemplateId&&x.sourceTemplateId===w.sourceTemplateId)||String(x.name).toLowerCase()===String(w.name).toLowerCase())).sort((a,b)=>b.date.localeCompare(a.date))[0]||null}
  finishWorkout=function(){
    if(!state.active)return;let w=state.active,duration=Math.floor((Date.now()-w.startedAt)/1000),sets=w.exercises.reduce((a,e)=>a+v5DoneSets(e).length,0),volume=w.exercises.reduce((a,e)=>a+v5DoneSets(e).reduce((b,s)=>b+(Number(s.weight)||0)*(Number(s.reps)||0),0),0),prs=activeWorkoutPRs(),muscles=v5PrimaryMusclesOfWorkout(w),prev=v5PreviousSimilar(w),prevSets=prev?prev.exercises.reduce((a,e)=>a+v5DoneSets(e).length,0):0,diff=prev?sets-prevSets:null,next=v5NextScheduled();
    openSheet(`<div class="post-summary-hero"><h3>${esc(displayName(w.name))} Selesai</h3><p>Workout sudah siap disimpan. Periksa hasilnya sebelum masuk ke riwayat.</p><div class="summary-muscles">${muscles.slice(0,4).map(([g,n])=>`<span>${esc(g)} · ${n} set</span>`).join('')}</div></div><div class="grid2" style="margin-top:11px"><div class="metric"><div class="label">Durasi</div><div class="value">${fmtDuration(duration)}</div></div><div class="metric"><div class="label">Latihan</div><div class="value">${w.exercises.length}</div></div><div class="metric"><div class="label">Working Sets</div><div class="value">${sets}</div></div><div class="metric"><div class="label">Total Volume</div><div class="value" style="font-size:17px">${Math.round(volume).toLocaleString('id-ID')} kg</div></div></div>${prs.length?`<div class="pr-summary"><b>🏆 ${prs.length} Personal Record</b><span>${prs.slice(0,3).map(p=>`${esc(displayName(p.name))}: ${p.weight} kg × ${p.reps}`).join(' · ')}</span></div>`:''}<div class="comparison-card"><b>${prev?'Dibanding '+esc(displayName(prev.name))+' sebelumnya':'Perbandingan akan muncul setelah sesi berikutnya'}</b><p>${prev?(diff===0?'Jumlah working set sama seperti sesi sebelumnya.':`${Math.abs(diff)} set ${diff>0?'lebih banyak':'lebih sedikit'} dibanding sesi sebelumnya.`):'Sesi ini akan menjadi baseline untuk progressive overload dan perbandingan berikutnya.'}</p></div>${next?`<div class="next-workout-card"><small>Workout berikutnya</small><b>${esc(displayName(next.template.name))} · ${next.date.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'short'})}</b></div>`:''}<div class="form-actions"><button class="btn ghost" data-close-sheet>Kembali</button><button class="btn primary" data-confirm-finish>Simpan Workout</button></div>`,'center')
  };

  function v5PRs(){
    let map={};state.workouts.forEach(w=>w.exercises.forEach(we=>v5DoneSets(we).forEach(s=>{let weight=Number(s.weight)||0,reps=Number(s.reps)||0;if(!weight||!reps)return;let k=we.exerciseId,m=map[k]||{exerciseId:k,name:we.name,maxWeight:0,maxWeightReps:0,maxReps:0,maxRepsWeight:0,e1rm:0,date:w.date};let er=v5E1RM(weight,reps);if(weight>m.maxWeight||(weight===m.maxWeight&&reps>m.maxWeightReps)){m.maxWeight=weight;m.maxWeightReps=reps;m.date=w.date}if(reps>m.maxReps){m.maxReps=reps;m.maxRepsWeight=weight}if(er>m.e1rm)m.e1rm=er;map[k]=m})));return Object.values(map).sort((a,b)=>b.date.localeCompare(a.date))
  }
  function v5CurrentWeek(){let now=new Date(),dow=(now.getDay()+6)%7,start=new Date(now);start.setDate(start.getDate()-dow);let end=new Date(start);end.setDate(end.getDate()+6);return[state.workouts.filter(w=>w.date>=isoDate(start)&&w.date<=isoDate(end)),start,end]}
  function v5LineSVG(points,key){if(!points.length)return'';let vals=points.map(x=>x[key]),min=Math.min(...vals),max=Math.max(...vals),range=max-min||1,w=300,h=110,pad=12,coords=vals.map((v,i)=>[pad+(w-2*pad)*(i/(Math.max(1,vals.length-1))),h-pad-(h-2*pad)*((v-min)/range)]),line=coords.map(p=>p.join(',')).join(' '),area=`${pad},${h-pad} ${line} ${w-pad},${h-pad}`;return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><line class="chart-grid" x1="${pad}" y1="${h-pad}" x2="${w-pad}" y2="${h-pad}"/><line class="chart-grid" x1="${pad}" y1="${pad}" x2="${w-pad}" y2="${pad}"/><polygon class="chart-area" points="${area}"/><polyline class="chart-line" points="${line}"/>${coords.map(p=>`<circle class="chart-dot" cx="${p[0]}" cy="${p[1]}" r="3"/>`).join('')}</svg>`}
  function v5ExerciseProgressSheet(id){let e=exerciseById(id),hist=v5ExerciseHistory(id);if(!e||!hist.length)return exerciseDetail(id);let bestW=Math.max(...hist.map(x=>x.maxWeight)),bestE=Math.max(...hist.map(x=>x.e1rm)),totalV=hist.reduce((a,x)=>a+x.volume,0),last=hist[hist.length-1];openSheet(`<div class="progress-detail-head"><img src="${e.image||''}" alt="${esc(displayName(e.name))}"><div><h3>${esc(displayName(e.name))}</h3><div class="muted">${esc(v5PrimaryGroup(e.target))} · ${hist.length} sesi tercatat</div></div></div><div class="progress-metrics"><div class="progress-mini"><b>${bestW} kg</b><span>Max Weight</span></div><div class="progress-mini"><b>${bestE.toFixed(1)} kg</b><span>Best e1RM</span></div><div class="progress-mini"><b>${Math.round(totalV).toLocaleString('id-ID')}</b><span>Total Volume</span></div></div>${v5ProgressionHTML(id,8,12)}<div class="line-chart"><h4>Grafik Beban Tertinggi</h4>${v5LineSVG(hist,'maxWeight')}</div><div class="line-chart"><h4>Estimated 1RM</h4>${v5LineSVG(hist,'e1rm')}</div><table class="history-table"><thead><tr><th>Tanggal</th><th>Best Set</th><th>Volume</th></tr></thead><tbody>${hist.slice(-8).reverse().map(x=>{let best=[...x.sets].sort((a,b)=>v5E1RM(b.weight,b.reps)-v5E1RM(a.weight,a.reps))[0];return `<tr><td>${fmtDate(x.date,{day:'numeric',month:'short'})}</td><td>${best.weight} kg × ${best.reps}</td><td>${Math.round(x.volume).toLocaleString('id-ID')} kg</td></tr>`}).join('')}</tbody></table><button class="btn secondary" style="width:100%;margin-top:12px" data-exercise="${id}">Buka Panduan Gerakan</button>`,'center')}
  renderStats=function(){
    let ws=statsWorkouts(),sets=ws.flatMap(w=>w.exercises.flatMap(e=>v5DoneSets(e))),duration=ws.reduce((a,w)=>a+(w.duration||0),0),volume=sets.reduce((a,s)=>a+(Number(s.weight)||0)*(Number(s.reps)||0),0);document.querySelectorAll('[data-stats-range]').forEach(b=>b.classList.toggle('active',b.dataset.statsRange===statsRange));document.getElementById('statsPeriodLabel').textContent=statsLabel();document.getElementById('statsMetrics').innerHTML=[['Workout',ws.length],['Durasi',fmtDuration(duration)],['Direct Sets',sets.length],['Volume',Math.round(volume).toLocaleString('id-ID')+' kg']].map(([a,b])=>`<div class="metric"><div class="label">${a}</div><div class="value" style="font-size:${String(b).length>8?'18px':'24px'}">${b}</div></div>`).join('');
    let [weekWs]=v5CurrentWeek(),scheduled=Object.values(state.weekPlan||{}).filter(x=>x&&x!=='rest').length,month=monthStats();document.getElementById('consistencyHeatmap').innerHTML=`<div class="consistency-summary"><div class="consistency-stat"><b>${weekWs.length}</b><span>Workout Minggu Ini</span></div><div class="consistency-stat"><b>${month.count}</b><span>Workout Bulan Ini</span></div><div class="consistency-stat"><b>${scheduled?Math.min(100,Math.round(weekWs.length/scheduled*100)):0}%</b><span>Jadwal Terpenuhi</span></div></div>${consistencyHeatmapHTML()}`;
    let muscle={};ws.forEach(w=>w.exercises.forEach(we=>{let n=v5DoneSets(we).length;if(n){let g=v5ExerciseGroup(we.exerciseId);muscle[g]=(muscle[g]||0)+n}}));document.getElementById('muscleChart').innerHTML=`<div class="muscle-direct-note">Distribusi ini menghitung primary target secara penuh. Secondary muscle belum dihitung agar hasil MVP tidak memberi presisi palsu.</div>${v5CoverageHTML(muscle,{},14)}`;
    let prs=v5PRs();document.getElementById('prList').innerHTML=prs.length?`<div class="recent-pr-list">${prs.slice(0,8).map(p=>`<button class="recent-pr-card" data-v5-progress-exercise="${p.exerciseId}"><div class="recent-pr-icon">🏆</div><div><h4>PR baru pada ${esc(displayName(p.name))}</h4><p>${p.maxReps} reps tertinggi pada ${p.maxRepsWeight} kg · e1RM ${p.e1rm.toFixed(1)} kg</p></div><div class="recent-pr-value"><b>${p.maxWeight} kg</b><span>${p.maxWeightReps} reps</span></div></button>`).join('')}</div>`:'<div class="card empty">Personal record akan muncul per exercise setelah ada beban tercatat.</div>';
    let counts={};state.workouts.forEach(w=>w.exercises.forEach(we=>{let h=v5ExerciseHistory(we.exerciseId);counts[we.exerciseId]={exerciseId:we.exerciseId,name:we.name,sessions:h.length,last:h[h.length-1]}}));let list=Object.values(counts).sort((a,b)=>b.sessions-a.sessions).slice(0,12);document.getElementById('mainExercisesList').innerHTML=`<div class="exercise-progress-list">${list.map(x=>{let e=exerciseById(x.exerciseId);return `<button class="exercise-progress-row" data-v5-progress-exercise="${x.exerciseId}"><img src="${e?.image||''}" alt="${esc(displayName(x.name))}"><div><h4>${esc(displayName(x.name))}</h4><p>${x.sessions} sesi · ${esc(v5PrimaryGroup(e?.target||''))}</p></div><b>${x.last?.maxWeight||0} kg ›</b></button>`}).join('')||'<div class="empty">Belum ada riwayat exercise.</div>'}</div>`
  };
  document.querySelector('#statsView .section-head:nth-of-type(1) h3')?.replaceChildren(document.createTextNode('Konsistensi & Jadwal'));
  let heads=document.querySelectorAll('#statsView .section-head h3');if(heads[1])heads[1].textContent='Weekly Muscle Sets';if(heads[2])heads[2].textContent='Recent Personal Records';if(heads[3])heads[3].textContent='Exercise Progress';

  document.addEventListener('click',function(e){let t=e.target.closest('[data-v5-plan-open],[data-v5-start-scheduled],[data-v5-preset],[data-v5-save-plan],[data-v5-progress-exercise]');if(!t)return;
    if(t.dataset.v5PlanOpen!==undefined){v5PlannerSheet();return}
    if(t.dataset.v5StartScheduled){startTemplate(t.dataset.v5StartScheduled);return}
    if(t.dataset.v5Preset){v5ApplyPreset(t.dataset.v5Preset);return}
    if(t.dataset.v5SavePlan!==undefined){state.weekPlan=v5ReadPlanner();saveState();closeSheet();renderHome();renderStats();toast('Jadwal mingguan tersimpan');return}
    if(t.dataset.v5ProgressExercise){v5ExerciseProgressSheet(t.dataset.v5ProgressExercise);return}
  });
  document.addEventListener('change',function(e){if(e.target.dataset.v5PlanDay!==undefined)v5UpdatePlannerPreview();if(e.target.dataset.v5RepMin!==undefined||e.target.dataset.v5RepMax!==undefined){let i=Number(e.target.dataset.v5RepMin??e.target.dataset.v5RepMax),x=templateDraft?.exercises?.[i];if(!x)return;let minEl=document.querySelector(`[data-v5-rep-min="${i}"]`),maxEl=document.querySelector(`[data-v5-rep-max="${i}"]`),min=Math.max(1,Number(minEl?.value)||8),max=Math.max(min,Number(maxEl?.value)||12);x.repMin=min;x.repMax=max;if(maxEl)maxEl.value=max}});

  renderAll();
})();
