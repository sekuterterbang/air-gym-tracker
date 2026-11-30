
(function(){
  const V12_VERSION='12.0-smart-sets-template-page';
  let v12SwipeState=null;

  function v12EnsureTemplateView(){
    let view=document.getElementById('templateView');
    if(view)return view;
    view=document.createElement('section');view.className='view';view.id='templateView';
    document.querySelector('.app main')?.appendChild(view);
    return view;
  }
  const v12BaseSetView=setView;
  setView=function(v){
    document.body.classList.toggle('v12-template-page-active',v==='template');
    v12BaseSetView(v);
  };
  function v12RememberTemplateFields(){
    if(!templateDraft)return;
    const name=document.getElementById('templateName'),notes=document.getElementById('templateNotes');
    if(name)templateDraft.name=name.value;
    if(notes)templateDraft.notes=notes.value;
  }
  function v12FmtWeight(n){
    if(n===''||n==null||Number.isNaN(Number(n)))return'';
    const x=Math.round(Number(n)*100)/100;return Number.isInteger(x)?String(x):String(x).replace(/0+$/,'').replace(/\.$/,'');
  }
  function v12LatestExerciseSession(exerciseId){
    const workouts=[...(state.workouts||[])].sort((a,b)=>(String(b.date)+(b.finishedAt||'')).localeCompare(String(a.date)+(a.finishedAt||'')));
    for(const w of workouts){
      const we=(w.exercises||[]).find(x=>x.exerciseId===exerciseId);if(!we)continue;
      let sets=(we.sets||[]).filter(s=>s.done&&Number(s.reps)>0&&String(s.type||'normal')!=='warmup');
      if(!sets.length)sets=(we.sets||[]).filter(s=>s.done&&Number(s.reps)>0);
      if(sets.length)return{date:w.date,workoutName:w.name,sets:sets.map(s=>({weight:Number(s.weight)||0,reps:Number(s.reps)||0,type:s.type||'normal'}))};
    }
    return null;
  }
  function v12WeightIncrement(exercise,weight){
    const eq=String(exercise?.equipment||'').toLowerCase();
    if(/body weight|assisted/.test(eq))return 0;
    if(/dumbbell/.test(eq))return Number(weight)<10?1:2;
    if(/barbell/.test(eq))return 2.5;
    if(/machine|cable|lever|sled/.test(eq))return 5;
    if(/band/.test(eq))return 0;
    return 2.5;
  }
  function v12SmartPlan(exerciseId,repMin=8,repMax=12){
    repMin=Math.max(1,Number(repMin)||8);repMax=Math.max(repMin,Number(repMax)||12);
    const last=v12LatestExerciseSession(exerciseId);if(!last)return null;
    const meta=exerciseById(exerciseId),sets=last.sets.slice(0,8),reps=sets.map(s=>s.reps),allTop=reps.every(r=>r>=repMax),allMin=reps.every(r=>r>=repMin);
    const inc=v12WeightIncrement(meta,Math.max(...sets.map(s=>s.weight),0));
    let mode='stay',title='Pertahankan dulu',text=`Sebagian set belum mencapai ${repMin} repetisi. Gunakan beban yang sama dan prioritaskan repetisi yang rapi.`,planned=[];
    if(allTop&&inc>0){
      mode='increase';title='Naik beban, mulai dari batas bawah';text=`Semua set terakhir mencapai ${repMax} repetisi. Naikkan beban secara bertahap dan mulai lagi dari target ${repMin} repetisi.`;
      planned=sets.map(s=>({weight:s.weight?Number((s.weight+inc).toFixed(2)):'',reps:repMin}));
    }else if(allTop){
      mode='reps';title='Tambah repetisi atau variasi';text=`Semua set sudah mencapai ${repMax} repetisi. Tambahkan 1 repetisi atau pilih variasi yang sedikit lebih sulit.`;
      planned=sets.map(s=>({weight:s.weight||'',reps:Math.min(repMax+2,s.reps+1)}));
    }else if(allMin){
      mode='reps';title='Stay beban, tambah 1 repetisi';text=`Beban saat ini sudah masuk rentang ${repMin}–${repMax}. Pertahankan beban dan naikkan satu repetisi pada set yang masih tertinggal.`;
      planned=sets.map(s=>({weight:s.weight||'',reps:Math.min(repMax,s.reps+1)}));
    }else{
      planned=sets.map(s=>({weight:s.weight||'',reps:Math.max(repMin,s.reps)}));
    }
    const weights=planned.map(s=>Number(s.weight)||0).filter(Boolean),unique=[...new Set(weights.map(v12FmtWeight))];
    const weightText=!weights.length?'Body weight':unique.length===1?`${unique[0]} kg`:`${v12FmtWeight(Math.min(...weights))}–${v12FmtWeight(Math.max(...weights))} kg`;
    return{exerciseId,mode,title,text,repMin,repMax,sets:planned,last,weightText,summary:`${planned.length} set · ${weightText} · target ${repMin}–${repMax} reps`};
  }
  function v12PlanChips(plan,limit=5){
    if(!plan)return'';
    return `<div class="v12-plan-chips">${plan.sets.slice(0,limit).map((s,i)=>`<span>S${i+1} · ${s.weight!==''?v12FmtWeight(s.weight)+'kg':'BW'} × ${s.reps}</span>`).join('')}${plan.sets.length>limit?`<span>+${plan.sets.length-limit} set</span>`:''}</div>`;
  }
  function v12MuscleName(exerciseId){
    const e=exerciseById(exerciseId),raw=String(e?.target||e?.body_part||'').toLowerCase();
    const rules=[[/lat|upper back|spine|trap|back/,'Punggung'],[/chest|pectoral/,'Dada'],[/delt|shoulder/,'Bahu'],[/tricep/,'Triceps'],[/bicep|brachial/,'Biceps'],[/quad/,'Quads'],[/hamstring/,'Hamstrings'],[/glute/,'Glutes'],[/calf|soleus|gastro/,'Betis'],[/adductor/,'Adductors'],[/abductor/,'Abductors'],[/abs|core|waist|oblique/,'Core'],[/forearm|wrist/,'Forearms']];
    return(rules.find(([r])=>r.test(raw))||[])[1]||displayName(e?.target||e?.body_part||'Lainnya');
  }
  function v12TemplateSummary(){
    if(!templateDraft)return{name:'Rutinitas Baru',meta:'Belum ada latihan'};
    const name=displayName(templateDraft.name||'Rutinitas Baru'),count=templateDraft.exercises?.length||0;
    const sets=(templateDraft.exercises||[]).reduce((a,x)=>a+(x.sets?.length||3),0),rest=(templateDraft.exercises||[]).reduce((a,x)=>a+(Number(x.restSec)||Number(state.settings.setRest)||60)*(x.sets?.length||3),0),mins=count?Math.max(20,Math.round((sets*45+rest)/60)):0;
    const coverage={};(templateDraft.exercises||[]).forEach(x=>{const m=v12MuscleName(x.exerciseId);coverage[m]=(coverage[m]||0)+(x.sets?.length||3)});
    const muscles=Object.entries(coverage).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k])=>k);
    return{name,meta:count?`${count} latihan · ±${mins} menit${muscles.length?' · '+muscles.join(', '):''}`:'Belum ada latihan · Tambahkan latihan pertama'};
  }
  function v12RefreshTemplateSummary(){
    if(!templateDraft)return;const s=v12TemplateSummary();
    const n=document.getElementById('v12TemplateSummaryName'),m=document.getElementById('v12TemplateSummaryMeta');if(n)n.textContent=s.name;if(m)m.textContent=s.meta;
  }
  function v12RenderTemplateEditor(){
    const view=v12EnsureTemplateView(),found=templateEditId?state.templates.find(x=>x.id===templateEditId):null,s=v12TemplateSummary();
    view.innerHTML=`<div class="v12-template-page"><div class="v12-template-pagebar"><button class="v12-template-back" data-v12-template-cancel aria-label="Kembali">‹</button><div class="v12-template-heading"><small>Routine Builder</small><h2>${found?'Edit Rutinitas':'Buat Rutinitas'}</h2></div><button class="v12-template-save" data-template-save>Simpan</button></div><p class="v12-template-intro">Susun target set, beban, dan repetisi sebelum workout dimulai. Saran hanya muncul ketika latihan ini sudah pernah kamu catat.</p><div class="v12-template-form"><div class="field"><label>Nama Rutinitas</label><input class="template-name" id="templateName" value="${esc(templateDraft.name||'Rutinitas Baru')}" placeholder="Contoh: Push Day"></div><div class="field"><label>Catatan (Opsional)</label><input id="templateNotes" value="${esc(templateDraft.notes||'')}" placeholder="Contoh: Fokus upper chest dan triceps"></div></div><div class="v12-template-summary"><span class="v12-summary-icon">▶</span><div class="v12-summary-copy"><small>Preview Rutinitas</small><b id="v12TemplateSummaryName">${esc(s.name)}</b><span id="v12TemplateSummaryMeta">${esc(s.meta)}</span></div></div><button class="v12-add-exercise-page" data-template-add-exercise>＋ Tambah Latihan</button><div class="v12-builder-section-title"><h3>Susunan Latihan</h3><span>Target bisa diedit sebelum disimpan</span></div><div class="v12-template-list" id="templateDraftList"></div><div class="v12-template-footer"><button class="btn ghost" data-v12-template-cancel>Batal</button><button class="btn primary" data-template-save>Simpan Rutinitas</button></div>${found?`<button class="v12-delete-template" data-template-delete="${found.id}">Hapus Rutinitas</button>`:''}</div>`;
    renderTemplateDraft();
  }
  templateEditorSheet=function(id=null,preserve=false){
    closeSheet();
    if(preserve)v12RememberTemplateFields();
    templateEditId=id;
    if(!preserve){const found=id?state.templates.find(x=>x.id===id):null;templateDraft=found?JSON.parse(JSON.stringify(found)):{id:uid(),name:'Rutinitas Baru',notes:'',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),exercises:[]};}
    v12RenderTemplateEditor();setView('template');
  };
  renderTemplateDraft=function(){
    const el=document.getElementById('templateDraftList');if(!el||!templateDraft)return;
    if(!templateDraft.exercises.length){el.innerHTML='<div class="notice">Belum ada latihan. Tambahkan exercise dari library untuk membentuk rutinitas.</div>';v12RefreshTemplateSummary();return;}
    el.innerHTML=templateDraft.exercises.map((x,i)=>{
      const e=exerciseById(x.exerciseId),min=Number(x.repMin)||8,max=Number(x.repMax)||12,rest=x.restSec||state.settings.setRest;
      if(!Array.isArray(x.sets)||!x.sets.length)x.sets=[{weight:'',reps:''},{weight:'',reps:''},{weight:'',reps:''}];
      const plan=v12SmartPlan(x.exerciseId,min,max);
      return `<article class="v12-template-card"><div class="v12-template-card-head"><img src="${e?.image||''}" alt="${esc(displayName(x.name))}"><div class="v12-template-card-copy"><b>${esc(displayName(x.name))}</b><span>${esc(typeof v5PrimaryGroup==='function'?v5PrimaryGroup(e?.target||''):displayName(e?.target||''))} · ${esc(displayName(e?.equipment||''))}</span></div><div class="v12-template-tools"><button data-template-move="up" data-template-index="${i}" ${i===0?'disabled':''}>↑</button><button data-template-move="down" data-template-index="${i}" ${i===templateDraft.exercises.length-1?'disabled':''}>↓</button><button data-template-remove="${i}" aria-label="Hapus latihan">×</button></div></div><div class="v12-guide-line"><button data-template-guide="${x.exerciseId}" data-guide-return="editor">▶ Panduan Gerakan</button></div>${plan?`<div class="v12-smart-plan"><div class="v12-smart-plan-top"><div><small>Saran dari ${esc(fmtDate(plan.last.date))}</small><b>${esc(plan.title)}</b><p>${esc(plan.text)}</p></div><button class="v12-apply-plan" data-v12-apply-plan="${i}">Terapkan</button></div>${v12PlanChips(plan)}</div>`:''}<div class="v12-template-config"><div class="v12-config-box"><small>Jumlah Set</small><div class="template-counter"><button data-template-sets="-1" data-template-index="${i}">−</button><b>${x.sets.length} set</b><button data-template-sets="1" data-template-index="${i}">＋</button></div></div><div class="v12-config-box"><small>Target Reps</small><div class="rep-range-inputs"><input type="number" min="1" max="50" value="${min}" data-v5-rep-min="${i}"><span>–</span><input type="number" min="1" max="50" value="${max}" data-v5-rep-max="${i}"></div></div><div class="v12-config-box"><small>Rest per Set</small><div class="template-counter"><button data-template-rest="-15" data-template-index="${i}">−</button><b>${clockShort(rest)}</b><button data-template-rest="15" data-template-index="${i}">＋</button></div></div></div><div class="v12-target-label"><b>Target per set</b><span>Kosongkan jika belum ingin menentukan</span></div><div class="v12-target-rows">${x.sets.map((s,j)=>`<div class="v12-target-row"><span>Set ${j+1}</span><label><input inputmode="decimal" value="${esc(String(s.weight??''))}" placeholder="—" data-v12-template-weight="${i}" data-v12-set-index="${j}"><em>kg</em></label><label><input inputmode="numeric" value="${esc(String(s.reps??''))}" placeholder="—" data-v12-template-reps="${i}" data-v12-set-index="${j}"><em>reps</em></label></div>`).join('')}</div></article>`;
    }).join('');v12RefreshTemplateSummary();
  };
  templateAddExerciseSheet=function(){
    closeSheet();
    if(!templateDraft)return;v12RememberTemplateFields();addExerciseContext='template';
    const view=v12EnsureTemplateView();view.innerHTML=`<div class="v12-template-page v12-library-page"><div class="v12-library-head"><button class="v12-template-back" data-template-back-editor aria-label="Kembali ke rutinitas">‹</button><div><small>Routine Builder</small><h2>Tambah Latihan</h2></div></div><div class="v12-library-tip"><span>▶</span><div><b>Lihat gerakannya lebih dulu.</b><br>Tekan Panduan untuk membuka animasi dan langkah latihan, lalu tambahkan saat sudah cocok.</div></div><div class="search"><span class="search-icon">⌕</span><input id="addExerciseSearch" placeholder="Cari latihan atau otot…" autocomplete="off"></div><div class="chips" style="margin-top:12px">${['Back','Chest','Shoulders','Arms','Legs','Waist'].map(x=>`<button class="chip" data-add-query="${x}">${x}</button>`).join('')}</div><div class="exercise-list" id="addExerciseResults"></div></div>`;
    setView('template');renderAddExerciseResults();
  };
  saveTemplate=function(){
    if(!templateDraft)return;v12RememberTemplateFields();templateDraft.name=displayName(String(templateDraft.name||'').trim()||'Rutinitas Baru');templateDraft.notes=String(templateDraft.notes||'').trim();
    if(!templateDraft.exercises.length)return toast('Tambahkan minimal satu latihan');
    templateDraft.updatedAt=new Date().toISOString();const i=state.templates.findIndex(x=>x.id===templateDraft.id);if(i>=0)state.templates[i]=JSON.parse(JSON.stringify(templateDraft));else state.templates.unshift(JSON.parse(JSON.stringify(templateDraft)));
    saveState();closeSheet();templateDraft=null;templateEditId=null;setView('home');renderAll();toast('Rutinitas tersimpan');
  };
  addExerciseToTemplate=function(id){
    const e=exerciseById(id);if(!e||!templateDraft)return;const plan=v12SmartPlan(id,8,12);
    templateDraft.exercises.push({id:uid(),exerciseId:e.id,name:displayName(e.name),restSec:state.settings.setRest,repMin:8,repMax:12,sets:plan?plan.sets.map(s=>({weight:s.weight,reps:s.reps})):[{weight:'',reps:''},{weight:'',reps:''},{weight:'',reps:''}]});
    state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,20);saveState();closeSheet();templateEditorSheet(templateEditId,true);toast(plan?`${displayName(e.name)} ditambahkan dengan saran sesi terakhir`:`${displayName(e.name)} ditambahkan`);
  };
  function v12TemplateSetsForStart(x){
    const source=Array.isArray(x.sets)&&x.sets.length?x.sets:[];const hasValues=source.some(s=>String(s.weight??'').trim()||String(s.reps??'').trim());
    if(hasValues)return source;const plan=v12SmartPlan(x.exerciseId,Number(x.repMin)||8,Number(x.repMax)||12);return plan?plan.sets:(source.length?source:[{weight:'',reps:''},{weight:'',reps:''},{weight:'',reps:''}]);
  }
  startTemplate=function(id){
    const t=state.templates.find(x=>x.id===id);if(!t)return;
    state.active={id:uid(),name:displayName(t.name),date:isoDate(new Date()),startedAt:Date.now(),notes:t.notes||'',sourceTemplateId:t.id,exercises:t.exercises.map(x=>({id:uid(),exerciseId:x.exerciseId,name:displayName(x.name),restSec:x.restSec||state.settings.setRest,repMin:Number(x.repMin)||8,repMax:Number(x.repMax)||12,sets:v12TemplateSetsForStart(x).map(s=>({id:uid(),weight:s.weight??'',reps:s.reps??'',done:false,type:'normal',durationSec:null,restPlannedSec:null,restActualSec:null,restType:null}))})),currentSetId:null,currentSetStartedAt:null};
    saveState();closeSheet();setView('session');ensureNextSetTimer(true);toast(`${displayName(t.name)} dimulai`);
  };
  addExercise=function(id){
    if(addExerciseContext==='template'){addExerciseToTemplate(id);addExerciseContext='session';return;}
    const e=exerciseById(id);if(!e||!state.active)return;const plan=v12SmartPlan(id,8,12),sets=plan?plan.sets:[{weight:'',reps:''},{weight:'',reps:''},{weight:'',reps:''}];
    state.active.exercises.push({id:uid(),exerciseId:e.id,name:displayName(e.name),restSec:state.settings.setRest,repMin:8,repMax:12,sets:sets.map(s=>({id:uid(),weight:s.weight??'',reps:s.reps??'',done:false,type:'normal',durationSec:null,restPlannedSec:null,restActualSec:null,restType:null}))});
    state.recent=[id,...state.recent.filter(x=>x!==id)].slice(0,20);saveState();closeSheet();ensureNextSetTimer();renderSession();toast(plan?`${displayName(e.name)} ditambahkan dengan target sebelumnya`:`${displayName(e.name)} ditambahkan`);
  };
  function v12SessionPlanHTML(exerciseId,min,max){const p=v12SmartPlan(exerciseId,min,max);if(!p)return'';return `<div class="v12-session-plan"><small>Saran sesi ini · dari ${esc(fmtDate(p.last.date))}</small><b>${esc(p.title)}</b><p>${esc(p.text)}</p>${v12PlanChips(p,4)}</div>`;}
  sessionExerciseHTML=function(we,idx){
    const prev=previousPerformance(we.exerciseId),prevSets=previousSetValues(we.exerciseId),doneCount=we.sets.filter(s=>s.done).length,allDone=we.sets.length>0&&doneCount===we.sets.length,meta=exerciseById(we.exerciseId),min=Number(we.repMin)||8,max=Number(we.repMax)||12;
    return `<details data-we-card="${we.id}" class="card session-exercise ${allDone?'completed-exercise':''}" ${allDone?'':'open'}><summary><div class="row"><div class="exercise-title-row"><span class="exercise-index">${allDone?'✓':idx+1}</span><img class="session-thumb" src="${meta?.image||''}" alt="${esc(displayName(we.name))}"><div class="exercise-title-text"><b>${esc(displayName(we.name))}<span class="rep-range-label">${min}–${max} reps</span></b><div class="muted" style="margin-top:4px">${doneCount} dari ${we.sets.length} Set Selesai · ${esc(typeof v5PrimaryGroup==='function'?v5PrimaryGroup(meta?.target||''):displayName(meta?.target||''))}</div>${prev?`<div class="prev-performance">Sesi sebelumnya: ${esc(prev)}</div>`:''}</div></div><div class="exercise-head-actions"><button class="reorder-trigger" data-reorder-toggle aria-label="Atur urutan latihan">☰</button><span style="color:var(--muted)">⌄</span></div></div></summary>${v12SessionPlanHTML(we.exerciseId,min,max)}<div class="v12-sets-wrap"><table class="sets v12-sets"><thead><tr><th>Set</th><th>Previous</th><th>Kg</th><th>Reps</th><th>✓</th></tr></thead><tbody>${we.sets.map((set,i)=>{const pk=prKind(we.exerciseId,set);return `<tr class="v12-set-row ${set.done?'done-row':''} ${pk?'pr-row':''}" data-v12-set-row data-v12-we="${we.id}" data-v12-set="${set.id}"><td><span class="set-number">${i+1}</span>${pk?`<span class="pr-inline">${pk==='weight'?'WEIGHT PR':'REP PR'}</span>`:''}<span class="set-time ${state.active?.currentSetId===set.id&&!restContext?'live':''}" ${state.active?.currentSetId===set.id&&!restContext?`data-live-set="${set.id}"`:''}>⏱ ${setDurationText(set,we)}</span></td><td class="prevset-cell">${prevSets[i]||'—'}</td><td><input inputmode="decimal" value="${set.weight??''}" placeholder="0" data-set-field="weight" data-we="${we.id}" data-set="${set.id}"></td><td><input inputmode="numeric" value="${set.reps??''}" placeholder="0" data-set-field="reps" data-we="${we.id}" data-set="${set.id}"></td><td class="v12-check-cell"><div class="v12-check-zone"><button class="check ${set.done?'done':''}" data-check-set="${set.id}" data-we="${we.id}" aria-label="Tandai selesai">${set.done?'✓':''}</button><button class="v12-delete-set" data-v12-delete-set="${set.id}" data-v12-delete-we="${we.id}" aria-label="Hapus set ${i+1}">Hapus</button></div></td></tr>`}).join('')}</tbody></table></div><div class="v12-swipe-hint">Geser satu baris set ke kiri untuk menghapusnya.</div><div class="exercise-actions"><button class="btn small secondary" data-add-set="${we.id}">＋ Set</button><button class="btn small ghost" data-repeat-set="${we.id}">Salin Set Terakhir</button><button class="btn small ghost" data-exercise="${we.exerciseId}">Panduan</button><button class="btn small danger" data-remove-ex="${we.id}">Hapus</button></div></details>`;
  };
  function v12DeleteSet(weId,setId){
    const we=state.active?.exercises?.find(x=>x.id===weId);if(!we)return;if(we.sets.length<=1)return toast('Minimal satu set harus tetap ada');
    const index=we.sets.findIndex(x=>x.id===setId);if(index<0)return;
    if(state.active.currentSetId===setId){state.active.currentSetId=null;state.active.currentSetStartedAt=null;}
    if(restContext?.setId===setId){restContext=null;clearInterval(restTick);document.getElementById('restBar')?.classList.remove('show');}
    we.sets.splice(index,1);saveState();ensureNextSetTimer(true);renderSession();toast(`Set ${index+1} dihapus`);
  }
  function v12CloseSwipeRows(except=null){document.querySelectorAll('[data-v12-set-row].v12-swipe-open').forEach(r=>{if(r!==except){r.classList.remove('v12-swipe-open');r.style.transform='';}});}
  function v12StartSwipe(row,x,y){v12CloseSwipeRows(row);v12SwipeState={row,startX:x,startY:y,dx:0,active:false};row.classList.add('v12-swiping');}
  function v12MoveSwipe(x,y,event){if(!v12SwipeState)return;const dx=x-v12SwipeState.startX,dy=y-v12SwipeState.startY;if(!v12SwipeState.active&&Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)){v12SwipeState.active=true;}if(!v12SwipeState.active)return;if(event?.cancelable)event.preventDefault();v12SwipeState.dx=Math.max(-74,Math.min(8,dx));v12SwipeState.row.style.transform=`translateX(${v12SwipeState.dx}px)`;}
  function v12EndSwipe(){if(!v12SwipeState)return;const {row,dx,active}=v12SwipeState;row.classList.remove('v12-swiping');row.style.transform='';row.classList.toggle('v12-swipe-open',active&&dx<-34);v12SwipeState=null;}

  // Final swipe implementation shares the actual listener scope.
  const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
  const mix=(a,b,t)=>Math.round(a+(b-a)*t);

  function v14ClearRow(row,keepOpen=false){
    if(!row)return;
    row.classList.remove('v14-swipe-active','v14-delete-ready','v14-removing','v13-swiping','v13-delete-ready');
    row.classList.toggle('v14-swipe-open-tint',!!keepOpen);
    row.style.removeProperty('--v14-swipe-progress');
    row.querySelectorAll('td').forEach(td=>{
      td.style.backgroundColor='';
      td.style.color='';
    });
    row.querySelectorAll('input').forEach(input=>{
      input.style.backgroundColor='';
      input.style.borderColor='';
      input.style.color='';
    });
    const btn=row.querySelector('.v12-delete-set');
    if(btn){
      btn.classList.remove('v13-armed','v14-visible','v14-armed');
      btn.textContent='Hapus';
    }
  }

  function v14PaintRow(row,progress,armed,distance){
    const p=clamp(progress);
    const eased=p*p*(3-2*p); // smoothstep: red grows smoothly with the finger
    row.classList.add('v14-swipe-active');
    row.classList.toggle('v14-delete-ready',armed);
    row.classList.remove('v14-swipe-open-tint');
    row.style.setProperty('--v14-swipe-progress',eased.toFixed(3));

    // Begin with a very soft blush, then become solid red near the delete threshold.
    const strength=clamp(.035 + eased*.965);
    const start=[255,255,255];
    const end=armed?[213,35,51]:[239,82,96];
    const rgb=start.map((v,i)=>mix(v,end[i],strength));
    const color=`rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
    row.querySelectorAll('td').forEach(td=>{
      td.style.backgroundColor=color;
      td.style.color=eased>.58?'#fff':'';
    });
    row.querySelectorAll('input').forEach(input=>{
      if(eased>.44){
        input.style.backgroundColor=`rgba(255,255,255,${.92-eased*.70})`;
        input.style.borderColor=`rgba(255,255,255,${.45+eased*.35})`;
        input.style.color=eased>.64?'#fff':'';
      }else{
        input.style.backgroundColor='';input.style.borderColor='';input.style.color='';
      }
    });

    const btn=row.querySelector('.v12-delete-set');
    if(btn){
      btn.classList.toggle('v14-visible',distance>16);
      btn.classList.toggle('v14-armed',armed);
      btn.textContent=armed?'🗑 Lepas untuk hapus':'🗑 Hapus';
    }
  }

  // Also clear the red tint when another row is touched or the user taps elsewhere.
  v12CloseSwipeRows=function(except=null){
    document.querySelectorAll('[data-v12-set-row]').forEach(row=>{
      if(row===except)return;
      row.classList.remove('v12-swipe-open');
      row.style.transform='';
      v14ClearRow(row,false);
    });
  };

  v12StartSwipe=function(row,x,y){
    v12CloseSwipeRows(row);
    const width=Math.max(260,row.getBoundingClientRect().width);
    v12SwipeState={
      row,startX:x,startY:y,dx:0,active:false,width,
      deleteThreshold:Math.max(132,width*.56),
      armed:false
    };
    row.classList.add('v12-swiping','v13-swiping','v14-swipe-active');
  };

  v12MoveSwipe=function(x,y,event){
    if(!v12SwipeState)return;
    const dx=x-v12SwipeState.startX,dy=y-v12SwipeState.startY;
    if(!v12SwipeState.active&&Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy))v12SwipeState.active=true;
    if(!v12SwipeState.active)return;
    if(event?.cancelable)event.preventDefault();

    const min=-v12SwipeState.width*.98;
    v12SwipeState.dx=Math.max(min,Math.min(8,dx));
    const distance=Math.max(0,-v12SwipeState.dx);
    const progress=clamp(distance/v12SwipeState.deleteThreshold);
    const armed=distance>=v12SwipeState.deleteThreshold;
    v12SwipeState.row.style.transform=`translateX(${v12SwipeState.dx}px)`;
    v14PaintRow(v12SwipeState.row,progress,armed,distance);

    if(armed&&!v12SwipeState.armed){
      v12SwipeState.armed=true;
      try{navigator.vibrate?.(18)}catch(_){ }
    }else if(!armed){v12SwipeState.armed=false;}
  };

  v12EndSwipe=function(){
    if(!v12SwipeState)return;
    const {row,dx,active,deleteThreshold}=v12SwipeState;
    const distance=Math.max(0,-dx);
    const full=active&&distance>=deleteThreshold;
    v12SwipeState=null;
    row.classList.remove('v12-swiping','v13-swiping','v14-swipe-active');

    if(full){
      const we=state.active?.exercises?.find(x=>x.id===row.dataset.v12We);
      if(!we||we.sets.length<=1){
        row.style.transform='';
        v14ClearRow(row,false);
        toast('Minimal satu set harus tetap ada');
        return;
      }
      // Hold the solid-red state for a split second, then slide the row away.
      v14PaintRow(row,1,true,deleteThreshold);
      row.classList.add('v14-removing');
      setTimeout(()=>v12DeleteSet(row.dataset.v12We,row.dataset.v12Set),255);
      return;
    }

    const open=active&&dx<-34;
    row.style.transform='';
    row.classList.toggle('v12-swipe-open',open);
    v14ClearRow(row,open);
  };


  document.addEventListener('touchstart',e=>{const row=e.target.closest('[data-v12-set-row]');if(!row||e.target.closest('input,button'))return;const t=e.touches[0];v12StartSwipe(row,t.clientX,t.clientY);},{passive:true});
  document.addEventListener('touchmove',e=>{if(!v12SwipeState)return;const t=e.touches[0];v12MoveSwipe(t.clientX,t.clientY,e);},{passive:false});
  document.addEventListener('touchend',v12EndSwipe,{passive:true});
  function v12CancelSwipe(){if(!v12SwipeState)return;const row=v12SwipeState.row;v12SwipeState=null;row.style.transform='';row.classList.remove('v12-swiping','v12-swipe-open');v14ClearRow(row,false)}
  document.addEventListener('touchcancel',v12CancelSwipe,{passive:true});
  document.addEventListener('pointercancel',v12CancelSwipe);
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;const row=e.target.closest('[data-v12-set-row]');if(!row||e.target.closest('input,button'))return;v12StartSwipe(row,e.clientX,e.clientY);});
  document.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;v12MoveSwipe(e.clientX,e.clientY,e);});
  document.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')v12EndSwipe();});

  document.addEventListener('click',function(e){
    const del=e.target.closest('[data-v12-delete-set]');if(del){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();v12DeleteSet(del.dataset.v12DeleteWe,del.dataset.v12DeleteSet);return;}
    const apply=e.target.closest('[data-v12-apply-plan]');if(apply){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();v12RememberTemplateFields();const i=Number(apply.dataset.v12ApplyPlan),x=templateDraft?.exercises?.[i],p=x&&v12SmartPlan(x.exerciseId,Number(x.repMin)||8,Number(x.repMax)||12);if(p){x.sets=p.sets.map(s=>({weight:s.weight,reps:s.reps}));renderTemplateDraft();toast('Saran diterapkan')}return;}
    const cancel=e.target.closest('[data-v12-template-cancel]');if(cancel){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();v12RememberTemplateFields();openSheet(`<div class="v11-cancel-card"><div class="v11-cancel-icon">‹</div><h3>Keluar dari editor?</h3><p>Perubahan yang belum disimpan akan hilang. Rutinitas yang sudah tersimpan sebelumnya tetap aman.</p><div class="v11-cancel-actions"><button class="btn primary" data-v12-continue-template>Lanjut Mengedit</button><button class="btn danger-outline" data-v12-discard-template>Keluar Tanpa Menyimpan</button></div></div>`,'center');return;}
    if(e.target.closest('[data-v12-continue-template]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();closeSheet();return;}
    if(e.target.closest('[data-v12-discard-template]')){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();closeSheet();templateDraft=null;templateEditId=null;setView('home');return;}
    const back=e.target.closest('[data-template-back-editor]');if(back&&currentView==='template'){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();templateEditorSheet(templateEditId,true);return;}
    const deleteTemplate=e.target.closest('#templateView [data-template-delete]');if(deleteTemplate){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();if(confirm('Hapus rutinitas ini?')){state.templates=state.templates.filter(x=>x.id!==deleteTemplate.dataset.templateDelete);saveState();templateDraft=null;templateEditId=null;setView('home');renderAll();toast('Rutinitas dihapus')}return;}
    if(!e.target.closest('[data-v12-set-row]'))v12CloseSwipeRows();
  },true);
  document.addEventListener('click',e=>{if(currentView==='template'&&e.target.closest('[data-template-add-exercise]')){v12RememberTemplateFields();}},true);
  document.addEventListener('input',e=>{
    if(e.target.id==='templateName'){if(templateDraft)templateDraft.name=e.target.value;v12RefreshTemplateSummary();return;}
    if(e.target.id==='templateNotes'){if(templateDraft)templateDraft.notes=e.target.value;return;}
    if(e.target.dataset.v12TemplateWeight!==undefined){const x=templateDraft?.exercises?.[Number(e.target.dataset.v12TemplateWeight)],s=x?.sets?.[Number(e.target.dataset.v12SetIndex)];if(s)s.weight=e.target.value;return;}
    if(e.target.dataset.v12TemplateReps!==undefined){const x=templateDraft?.exercises?.[Number(e.target.dataset.v12TemplateReps)],s=x?.sets?.[Number(e.target.dataset.v12SetIndex)];if(s)s.reps=e.target.value;return;}
  });

  state.appVersion=V12_VERSION;saveState();v12EnsureTemplateView();renderSession();
})();

