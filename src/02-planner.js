
(function(){
  'use strict';
  const V6_DAYS=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
  const V6_PRESETS={
    ppl:{label:'Push / Pull / Legs',desc:'Pola dorong, tarik, dan kaki. Versi 4 hari menambahkan satu sesi seluruh tubuh agar cakupan mingguan lebih seimbang.'},
    upperlower:{label:'Upper / Lower',desc:'Tubuh atas dan tubuh bawah bergantian. Praktis untuk empat hari latihan setiap minggu.'},
    fullbody:{label:'Full Body',desc:'Seluruh tubuh dalam satu sesi, umumnya dua sampai tiga kali per minggu.'},
    bro:{label:'Bro Split',desc:'Satu atau dua kelompok otot utama per sesi. Mudah dipahami, tetapi volume per sesi dapat menjadi tinggi.'},
    arnold:{label:'Arnold Split',desc:'Dada dan punggung, bahu dan lengan, lalu kaki. Cocok untuk variasi dengan sesi berfokus otot.'},
    hybrid5:{label:'Hybrid 5 Hari',desc:'Upper, Lower, Push, Pull, Legs. Menggabungkan frekuensi upper/lower dengan fokus PPL.'},
    pplfull:{label:'PPL + Full Body',desc:'Empat hari: Push, Pull, Legs, lalu Full Body untuk menambah frekuensi tanpa enam sesi.'},
    clear:{label:'Kosongkan',desc:'Menghapus jadwal pada minggu yang sedang diedit.'}
  };
  const V6_GENERIC_STEPS=[
    'Atur posisi awal sesuai gambar atau animasi, lalu pastikan tubuh stabil.',
    'Pegang alat dengan mantap dan jaga posisi sendi tetap nyaman serta sejajar.',
    'Gerakkan beban secara perlahan dan terkontrol menuju posisi kontraksi.',
    'Tahan sejenak pada titik akhir, kemudian kembali ke posisi awal tanpa menghentakkan beban.',
    'Ulangi sesuai target repetisi sambil mempertahankan teknik yang rapi.'
  ];
  function v6MondayISO(date=new Date()){
    const d=new Date(date);d.setHours(12,0,0,0);const day=d.getDay();d.setDate(d.getDate()-(day===0?6:day-1));return isoDate(d)
  }
  function v6WeekDistance(a,b){return Math.floor((new Date(b+'T12:00:00')-new Date(a+'T12:00:00'))/604800000)}
  function v6CurrentCycleIndex(){const start=state.planCycleStart||v6MondayISO();return ((v6WeekDistance(start,v6MondayISO())%4)+4)%4}
  function v6TemplateId(words){const a=words.map(x=>x.toLowerCase());return state.templates.find(t=>a.some(w=>String(t.name).toLowerCase().includes(w)))?.id||''}
  function v6FindExercise(patterns,target){
    const regs=patterns.map(x=>new RegExp(x,'i'));
    for(const pattern of patterns){const exact=new RegExp('^(?:'+pattern+')$','i'),prefix=new RegExp('^(?:'+pattern+')','i'),any=new RegExp(pattern,'i');const match=EXERCISES.find(e=>exact.test(e.name))||EXERCISES.find(e=>prefix.test(e.name))||EXERCISES.find(e=>any.test(e.name));if(match)return match}return EXERCISES.find(e=>target&&new RegExp(target,'i').test(e.target||''))||null
  }
  function v6TemplateExercise(e,sets=3,rest=60,min=8,max=12){return {id:uid(),exerciseId:e.id,name:displayName(e.name),restSec:rest,repMin:min,repMax:max,sets:Array.from({length:sets},()=>({weight:'',reps:''}))}}
  function v6CreateTemplate(name,defs,notes){
    const ex=[];defs.forEach(d=>{const e=v6FindExercise(d[0],d[1]);if(e&&!ex.some(x=>x.exerciseId===e.id))ex.push(v6TemplateExercise(e,d[2]||3,d[3]||60,d[4]||8,d[5]||12))});
    if(!ex.length)return null;return{id:uid(),name,notes:notes||'',exercises:ex,createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),system:true}
  }
  function v6EnsureTemplates(){
    const additions=[];
    const has=n=>state.templates.some(t=>String(t.name).toLowerCase().includes(n));
    if(!has('push'))additions.push(v6CreateTemplate('Push Day',[
      [['dumbbell incline bench press','incline dumbbell press'],'pectorals',3,90,8,12],
      [['lever chest press','chest press'],'pectorals',3,90,8,12],
      [['shoulder press'],'delts',3,90,8,12],
      [['lateral raise'],'delts',3,60,10,15],
      [['triceps pushdown','pushdown'],'triceps',3,60,8,12]
    ],'Dada, bahu, dan trisep.'));
    if(!has('pull')&&!has('back day'))additions.push(v6CreateTemplate('Pull Day',[
      [['lat pulldown'],'lats',3,90,8,12],
      [['seated cable row','cable seated row'],'upper back',3,90,8,12],
      [['chest supported row','lever row'],'upper back',3,90,8,12],
      [['rear delt fly','reverse fly'],'delts',3,60,10,15],
      [['dumbbell curl','biceps curl'],'biceps',3,60,8,12]
    ],'Punggung, bisep, dan bahu belakang.'));
    if(!has('leg'))additions.push(v6CreateTemplate('Leg Day',[
      [['leg press'],'quads',4,120,8,12],
      [['romanian deadlift','rdl'],'hamstrings',3,120,8,12],
      [['leg curl'],'hamstrings',3,75,8,12],
      [['leg extension'],'quads',3,75,10,15],
      [['calf raise'],'calves',3,60,10,15]
    ],'Paha depan, paha belakang, bokong, dan betis.'));
    if(!has('upper body'))additions.push(v6CreateTemplate('Upper Body',[
      [['incline dumbbell press','chest press'],'pectorals',3,90,8,12],
      [['lat pulldown'],'lats',3,90,8,12],
      [['seated cable row'],'upper back',3,90,8,12],
      [['shoulder press'],'delts',3,90,8,12],
      [['biceps curl'],'biceps',2,60,8,12],
      [['triceps pushdown'],'triceps',2,60,8,12]
    ],'Seluruh tubuh bagian atas.'));
    if(!has('lower body'))additions.push(v6CreateTemplate('Lower Body',[
      [['leg press','squat'],'quads',4,120,8,12],
      [['romanian deadlift','rdl'],'hamstrings',3,120,8,12],
      [['leg curl'],'hamstrings',3,75,8,12],
      [['calf raise'],'calves',3,60,10,15]
    ],'Seluruh tubuh bagian bawah.'));
    if(!has('full body'))additions.push(v6CreateTemplate('Full Body',[
      [['leg press','squat'],'quads',3,120,8,12],
      [['chest press'],'pectorals',3,90,8,12],
      [['lat pulldown'],'lats',3,90,8,12],
      [['romanian deadlift','rdl'],'hamstrings',3,120,8,12],
      [['shoulder press'],'delts',2,75,8,12]
    ],'Latihan seluruh tubuh dalam satu sesi.'));
    if(!has('chest & back')&&!has('dada & punggung'))additions.push(v6CreateTemplate('Dada & Punggung',[
      [['incline dumbbell press','chest press'],'pectorals',3,90,8,12],
      [['lat pulldown'],'lats',3,90,8,12],
      [['cable fly'],'pectorals',3,60,10,15],
      [['seated cable row'],'upper back',3,90,8,12]
    ],'Template gaya Arnold: dada dan punggung.'));
    if(!has('shoulders & arms')&&!has('bahu & lengan'))additions.push(v6CreateTemplate('Bahu & Lengan',[
      [['shoulder press'],'delts',3,90,8,12],
      [['lateral raise'],'delts',3,60,10,15],
      [['biceps curl'],'biceps',3,60,8,12],
      [['triceps pushdown'],'triceps',3,60,8,12]
    ],'Template gaya Arnold: bahu dan lengan.'));
    additions.filter(Boolean).forEach(t=>state.templates.push(t));
    if(additions.some(Boolean))saveState()
  }
  function v6PresetPlan(type){
    const push=v6TemplateId(['push']),pull=v6TemplateId(['pull','back day']),legs=v6TemplateId(['leg day']),upper=v6TemplateId(['upper body']),lower=v6TemplateId(['lower body']),full=v6TemplateId(['full body']),chestBack=v6TemplateId(['dada & punggung','chest & back']),arms=v6TemplateId(['bahu & lengan','shoulders & arms']);
    if(type==='ppl')return{1:push,2:pull,3:'rest',4:legs,5:'rest',6:full,0:'rest'};
    if(type==='upperlower')return{1:upper,2:lower,3:'rest',4:upper,5:'rest',6:lower,0:'rest'};
    if(type==='fullbody')return{1:full,2:'rest',3:full,4:'rest',5:full,6:'rest',0:'rest'};
    if(type==='bro')return{1:push,2:pull,3:'rest',4:legs,5:arms||upper,6:'rest',0:'rest'};
    if(type==='arnold')return{1:chestBack||push,2:arms||upper,3:'rest',4:legs,5:'rest',6:full,0:'rest'};
    if(type==='hybrid5')return{1:upper,2:lower,3:'rest',4:push,5:pull,6:legs,0:'rest'};
    if(type==='pplfull')return{1:push,2:pull,3:'rest',4:legs,5:'rest',6:full,0:'rest'};
    return{}
  }
  function v6EnsureCycles(){
    if(!state.planCycleStart)state.planCycleStart=v6MondayISO();
    if(!Array.isArray(state.weekPlanCycles)||state.weekPlanCycles.length!==4){
      state.weekPlanCycles=[state.weekPlan&&Object.keys(state.weekPlan).length?{...state.weekPlan}:v6PresetPlan('ppl'),v6PresetPlan('upperlower'),v6PresetPlan('fullbody'),v6PresetPlan('arnold')]
    }
    if(!Array.isArray(state.weekCyclePresets)||state.weekCyclePresets.length!==4)state.weekCyclePresets=['ppl','upperlower','fullbody','arnold'];
    const idx=v6CurrentCycleIndex();state.weekPlan={...(state.weekPlanCycles[idx]||{})};saveState()
  }
  function v6SyncCurrentPlan(){if(!state.weekPlanCycles)return;state.weekPlan={...(state.weekPlanCycles[v6CurrentCycleIndex()]||{})}}
  function v6CycleLabel(index){return `Minggu ${index+1}`}
  function v6DateRangeForCycle(index){
    const current=v6CurrentCycleIndex(),base=new Date(v6MondayISO()+'T12:00:00');base.setDate(base.getDate()+(index-current)*7);const end=new Date(base);end.setDate(end.getDate()+6);return `${base.toLocaleDateString('id-ID',{day:'numeric',month:'short'})}–${end.toLocaleDateString('id-ID',{day:'numeric',month:'short'})}`
  }
  function v6TranslateStep(text,index){
    let s=String(text||'').trim();
    const exact=[
      [/Repeat for the desired number of repetitions\.?/gi,'Ulangi sesuai jumlah repetisi yang ditargetkan.'],
      [/Continue alternating sides for the desired number of repetitions\.?/gi,'Lanjutkan secara bergantian pada kedua sisi sesuai target repetisi.'],
      [/Return to the starting position/gi,'Kembali ke posisi awal'],
      [/slowly return to the starting position/gi,'kembali secara perlahan ke posisi awal'],
      [/Pause for a moment at the top/gi,'Tahan sejenak pada posisi atas'],
      [/Pause for a moment at the bottom/gi,'Tahan sejenak pada posisi bawah'],
      [/Lie flat on your back/gi,'Berbaring telentang'],
      [/Lie on your back/gi,'Berbaring telentang'],
      [/Lie face down/gi,'Berbaring tengkurap'],
      [/Stand with your feet shoulder-width apart/gi,'Berdiri dengan kaki selebar bahu'],
      [/Stand with your feet hip-width apart/gi,'Berdiri dengan kaki selebar pinggul'],
      [/Sit on the machine/gi,'Duduk pada mesin'],
      [/Sit on a bench/gi,'Duduk di bangku'],
      [/Keep your back straight/gi,'Jaga punggung tetap lurus'],
      [/Keep your core engaged/gi,'Kencangkan otot inti'],
      [/Engage your core/gi,'Kencangkan otot inti'],
      [/Grasp the handles/gi,'Pegang gagang'],
      [/Grab the handles/gi,'Pegang gagang'],
      [/Hold the handles/gi,'Pegang gagang'],
      [/with an overhand grip/gi,'dengan telapak tangan menghadap ke depan'],
      [/with an underhand grip/gi,'dengan telapak tangan menghadap ke arahmu'],
      [/slightly wider than shoulder-width apart/gi,'sedikit lebih lebar dari bahu'],
      [/shoulder-width apart/gi,'selebar bahu'],
      [/slowly lower/gi,'turunkan secara perlahan'],
      [/slowly raise/gi,'angkat secara perlahan'],
      [/slowly lift/gi,'angkat secara perlahan'],
      [/pull the/gi,'tarik'],[/push the/gi,'dorong'],[/lower the/gi,'turunkan'],[/raise the/gi,'angkat'],[/lift the/gi,'angkat'],
      [/towards your chest/gi,'ke arah dada'],[/towards your body/gi,'ke arah tubuh'],[/towards the floor/gi,'ke arah lantai'],
      [/squeeze your shoulder blades together/gi,'rapatkan tulang belikat'],[/keep your elbows close to your body/gi,'jaga siku tetap dekat dengan tubuh'],
      [/fully extend your arms/gi,'luruskan lengan sepenuhnya'],[/breathe out/gi,'buang napas'],[/breathe in/gi,'tarik napas']
    ];
    exact.forEach(([a,b])=>s=s.replace(a,b));
    const english=(s.match(/\b(the|your|and|with|then|until|while|from|into|position|movement|desired|repetitions|feet|hands|arms|knees|elbows|body|back|chest|shoulder|slowly|keeping)\b/gi)||[]).length;
    if(english>=3)return V6_GENERIC_STEPS[index]||V6_GENERIC_STEPS[Math.min(index,V6_GENERIC_STEPS.length-1)];
    s=s.replace(/\s+/g,' ').trim();return s.charAt(0).toUpperCase()+s.slice(1)
  }
  function v6ExerciseHistory(id){return [...state.workouts].sort((a,b)=>a.date.localeCompare(b.date)).flatMap(w=>{const we=(w.exercises||[]).find(x=>x.exerciseId===id);if(!we)return[];const sets=(we.sets||[]).filter(s=>s.done&&Number(s.reps)>0);if(!sets.length)return[];return[{date:w.date,sets,maxWeight:Math.max(...sets.map(s=>Number(s.weight)||0)),e1rm:Math.max(...sets.map(s=>{const weight=Number(s.weight)||0,reps=Number(s.reps)||0;return weight?weight*(1+reps/30):reps}))}]})}
  function v6GuideHTML(e){
    const gif=e.gif||'',image=e.image||gif||'',steps=(e.steps&&e.steps.length?e.steps:V6_GENERIC_STEPS).map(v6TranslateStep);
    const history=v6ExerciseHistory(e.id),bestW=history.length?Math.max(...history.map(x=>x.maxWeight)):0,bestE=history.length?Math.max(...history.map(x=>x.e1rm)):0;
    return `<div class="v6-guide-head"><img class="v6-guide-thumb" src="${image}" alt="${esc(displayName(e.name))}"><div><h3>${esc(displayName(e.name))}</h3><div class="v6-guide-meta"><span class="meta-tag">${esc(displayName(e.target||'Target'))}</span><span class="meta-tag">${esc(displayName(e.equipment||'Alat'))}</span></div></div></div>
      <div class="v6-guide-tabs"><button class="active" data-v6-guide-tab="animation">Animasi Gerakan</button><button data-v6-guide-tab="steps">Panduan Langkah</button></div>
      <div class="v6-guide-panel active" data-v6-guide-panel="animation"><div class="v6-animation-box">${gif?`<video class="v10-guide-video" src="${gif}" poster="${image}" autoplay loop muted playsinline preload="auto" controls aria-label="Animasi ${esc(displayName(e.name))}"></video><span class="v6-media-label">Animasi gerakan dari dataset</span><span class="v10-video-help">Ketuk ▶ bila belum berjalan</span>`:image?`<img src="${image}" alt="Posisi ${esc(displayName(e.name))}"><div class="v6-no-gif">Animasi belum tersedia untuk latihan ini. Gunakan gambar posisi dan tab panduan langkah.</div>`:'<div class="v6-no-gif">Media latihan belum tersedia pada dataset.</div>'}</div></div>
      <div class="v6-guide-panel" data-v6-guide-panel="steps"><div class="v6-step-list">${steps.map((x,i)=>`<div class="v6-step-row"><span class="v6-step-number">${i+1}</span><p>${esc(x)}</p></div>`).join('')}</div><div class="v6-guide-note">Gerakkan beban secara terkontrol. Hentikan latihan bila muncul nyeri tajam atau rasa tidak nyaman yang tidak biasa.</div></div>
      <div class="progress-metrics" style="margin-top:12px"><div class="progress-mini"><b>${bestW?bestW+' kg':'—'}</b><span>Beban Maksimal</span></div><div class="progress-mini"><b>${bestE?bestE.toFixed(1)+' kg':'—'}</b><span>Estimasi 1RM</span></div><div class="progress-mini"><b>${history.length}</b><span>Sesi Tercatat</span></div></div>
      ${state.active?`<button class="btn primary" style="width:100%;margin-top:13px" data-add-exercise-id="${e.id}">＋ Tambahkan ke Workout</button>`:''}<button class="btn ghost" style="width:100%;margin-top:9px" data-close-sheet>Tutup Panduan</button><div class="muted" style="margin-top:9px;font-size:9px">${esc(e.attribution||'')}</div>`
  }
  exerciseDetail=function(id){const e=exerciseById(id);if(!e)return toast('Panduan latihan tidak ditemukan');openSheet(v6GuideHTML(e),'center');document.getElementById('sheet')?.classList.add('v6-planner-sheet');requestAnimationFrame(()=>{document.querySelectorAll('#sheet .v10-guide-video').forEach(v=>{v.muted=true;v.defaultMuted=true;const play=()=>v.play().catch(()=>{});v.addEventListener('loadeddata',play,{once:true});play()})})};
  function v6PRRecords(){
    const sorted=[...state.workouts].sort((a,b)=>(a.date+(a.finishedAt||'')).localeCompare(b.date+(b.finishedAt||''))),records={},events=[];
    sorted.forEach(w=>(w.exercises||[]).forEach(we=>{
      const sets=(we.sets||[]).filter(s=>s.done&&Number(s.reps)>0);if(!sets.length)return;
      let r=records[we.exerciseId]||(records[we.exerciseId]={maxWeight:0,repsByWeight:{},e1rm:0});let event=null;
      sets.forEach(s=>{const weight=Number(s.weight)||0,reps=Number(s.reps)||0,e1=weight?weight*(1+reps/30):reps;
        if(weight>r.maxWeight){event={type:'Beban tertinggi baru',weight,reps,e1rm:e1};r.maxWeight=weight}
        const key=String(weight);if(reps>(r.repsByWeight[key]||0)){if(!event&&r.repsByWeight[key])event={type:`Rekor repetisi pada ${weight} kg`,weight,reps,e1rm:e1};r.repsByWeight[key]=reps}
        if(e1>r.e1rm)r.e1rm=e1;
      });
      if(event)events.push({...event,exerciseId:we.exerciseId,name:displayName(we.name),date:w.date,workoutName:w.name})
    }));
    const latest={};events.forEach(x=>latest[x.exerciseId]=x);return Object.values(latest).sort((a,b)=>b.date.localeCompare(a.date))
  }
  function v6PRListHTML(limit=8){const list=v6PRRecords().slice(0,limit);if(!list.length)return'<div class="v6-pr-empty">Belum ada rekor pribadi. Selesaikan set dengan beban dan repetisi untuk mulai mencatat PR.</div>';return `<div class="v6-pr-list">${list.map(x=>`<button class="v6-pr-row" data-v5-progress-exercise="${x.exerciseId}"><span class="v6-pr-icon">🏆</span><span class="v6-pr-copy"><b>${esc(x.name)}</b><span>${esc(x.type)} · ${fmtDate(x.date,{day:'numeric',month:'short',year:'numeric'})}</span></span><span class="v6-pr-value"><b>${x.weight?x.weight+' kg':x.reps+' rep'}</b><span>${x.weight?x.reps+' repetisi':'Berat badan'}</span></span></button>`).join('')}</div>`}
  function v6EnsureTopActions(){
    const avatar=document.getElementById('settingsBtn');if(!avatar||document.getElementById('prInboxBtn'))return;const wrap=document.createElement('div');wrap.className='top-actions';avatar.parentNode.insertBefore(wrap,avatar);wrap.appendChild(avatar);const btn=document.createElement('button');btn.id='prInboxBtn';btn.className='pr-inbox-btn';btn.setAttribute('aria-label','Buka notifikasi rekor pribadi');btn.innerHTML='🏆<span class="pr-inbox-count zero" id="prInboxCount">0</span>';wrap.insertBefore(btn,avatar)
  }
  function v6UpdatePRCount(){v6EnsureTopActions();const list=v6PRRecords(),last=state.prInboxReadAt||'',unread=list.filter(x=>x.date>last).length,el=document.getElementById('prInboxCount');if(el){el.textContent=Math.min(99,unread);el.classList.toggle('zero',!unread)}}
  function v6OpenPRInbox(){const list=v6PRRecords();state.prInboxReadAt=isoDate(new Date());saveState();v6UpdatePRCount();openSheet(`<div class="v6-inbox-head"><h3>Notifikasi PR</h3><span class="pill">${list.length} latihan</span></div><div class="v6-inbox-note">Setiap rekor dibandingkan dengan latihan yang sama—bukan membandingkan Leg Press dengan Lateral Raise.</div>${v6PRListHTML(12)}<button class="btn ghost" style="width:100%;margin-top:12px" data-close-sheet>Tutup</button>`,'center')}
  function v6Coverage(plan){const map={},freq={};Object.entries(plan||{}).forEach(([day,id])=>{if(!id||id==='rest')return;const t=state.templates.find(x=>x.id===id);if(!t)return;const seen=new Set();(t.exercises||[]).forEach(x=>{const e=exerciseById(x.exerciseId),g=(typeof v5PrimaryGroup==='function'?v5PrimaryGroup(e?.target||''):displayName(e?.target||'Lainnya')),n=x.sets?.length||3;map[g]=(map[g]||0)+n;seen.add(g)});seen.forEach(g=>freq[g]=(freq[g]||0)+1)});return{map,freq}}
  function v6CoverageHTML(plan){const c=v6Coverage(plan),entries=Object.entries(c.map).sort((a,b)=>b[1]-a[1]).slice(0,8),max=Math.max(1,...entries.map(x=>x[1]));if(!entries.length)return'<div class="muted">Belum ada latihan yang dijadwalkan pada minggu ini.</div>';return `<div class="coverage-table">${entries.map(([g,n])=>`<div class="coverage-row"><span>${esc(g)}</span><div class="coverage-track"><div class="coverage-fill" style="width:${Math.min(100,n/max*100)}%"></div></div><b>${n} set</b><div class="coverage-status">${c.freq[g]||0} hari latihan</div></div>`).join('')}</div>`}
  let v6EditingWeek=0,v6DraftCycles=null,v6DraftPresets=null;
  function v6PlannerOptions(){return `<option value="">Belum Dijadwalkan</option><option value="rest">Hari Istirahat</option>${state.templates.map(t=>`<option value="${t.id}">${esc(displayName(t.name))}</option>`).join('')}`}
  function v6PlannerRows(plan){const options=v6PlannerOptions();return V6_DAYS.map((d,i)=>`<div class="planner-day"><label>${d}</label><select data-v6-plan-day="${i}">${options}</select></div>`).join('')}
  function v6SetPlannerValues(){const plan=v6DraftCycles[v6EditingWeek]||{};document.querySelectorAll('[data-v6-plan-day]').forEach(s=>s.value=plan[s.dataset.v6PlanDay]||'');document.querySelectorAll('[data-v6-week]').forEach(b=>b.classList.toggle('active',Number(b.dataset.v6Week)===v6EditingWeek));document.querySelectorAll('[data-v6-preset]').forEach(b=>b.classList.toggle('active',b.dataset.v6Preset===v6DraftPresets[v6EditingWeek]));const info=document.getElementById('v6SplitInfo'),p=V6_PRESETS[v6DraftPresets[v6EditingWeek]];if(info)info.textContent=p?p.desc:'Pilih template secara manual untuk membuat split kustom.';v6UpdatePlannerPreview()}
  function v6ReadPlannerRows(){const p={};document.querySelectorAll('[data-v6-plan-day]').forEach(s=>{if(s.value)p[s.dataset.v6PlanDay]=s.value});return p}
  function v6UpdatePlannerPreview(){const p=v6ReadPlannerRows();v6DraftCycles[v6EditingWeek]=p;const el=document.getElementById('v6PlannerCoverage');if(el)el.innerHTML=`<h4>Pratinjau Cakupan Otot</h4>${v6CoverageHTML(p)}`}
  function v6OpenPlanner(){
    v6DraftCycles=state.weekPlanCycles.map(x=>({...x}));v6DraftPresets=[...state.weekCyclePresets];v6EditingWeek=v6CurrentCycleIndex();
    const tabs=Array.from({length:4},(_,i)=>`<button class="v6-week-tab" data-v6-week="${i}">${v6CycleLabel(i)}<br><small>${v6DateRangeForCycle(i)}</small></button>`).join('');
    const presets=Object.entries(V6_PRESETS).map(([id,p])=>`<button class="v6-preset" data-v6-preset="${id}">${p.label}</button>`).join('');
    openSheet(`<div class="v6-planner-head"><h3>Perencana Split 4 Minggu</h3><p>Setiap Senin aplikasi berpindah ke minggu berikutnya. Workout dan PR lama tetap tersimpan pada riwayat.</p></div><div class="v6-week-tabs">${tabs}</div><div class="v6-preset-label">Pilih pola untuk minggu ini</div><div class="v6-preset-row">${presets}</div><div class="v6-split-info" id="v6SplitInfo"></div><div class="v6-week-summary"><div><b>${v6CycleLabel(v6EditingWeek)}</b><span>Minggu yang sedang diedit</span></div><div><b>Rotasi otomatis</b><span>Berganti setiap hari Senin</span></div></div><div id="v6PlannerRows" class="planner-days">${v6PlannerRows(v6DraftCycles[v6EditingWeek])}</div><div class="planner-coverage" id="v6PlannerCoverage"></div><div class="v6-plan-foot"><div class="form-actions"><button class="btn ghost" data-close-sheet>Batal</button><button class="btn primary" data-v6-save-cycles>Simpan Program 4 Minggu</button></div></div>`,'center');
    document.getElementById('sheet')?.classList.add('v6-planner-sheet');v6SetPlannerValues()
  }
  function v6ApplyPreset(type){v6DraftCycles[v6EditingWeek]=v6PresetPlan(type);v6DraftPresets[v6EditingWeek]=type;const rows=document.getElementById('v6PlannerRows');if(rows)rows.innerHTML=v6PlannerRows(v6DraftCycles[v6EditingWeek]);v6SetPlannerValues()}
  function v6RenderCycleCard(){
    const mount=document.getElementById('v5Planner');if(!mount)return;let el=document.getElementById('v6CycleCard');if(!el){el=document.createElement('div');el.id='v6CycleCard';el.className='v6-cycle-card';mount.insertAdjacentElement('beforebegin',el)}
    const idx=v6CurrentCycleIndex(),next=(idx+1)%4,preset=V6_PRESETS[state.weekCyclePresets?.[idx]],nextPreset=V6_PRESETS[state.weekCyclePresets?.[next]];
    el.innerHTML=`<div class="v6-cycle-card-top"><div><b>Program Split 4 Minggu</b><p>${v6CycleLabel(idx)} aktif · ${preset?.label||'Split kustom'}</p></div><span class="v6-cycle-pill">${idx+1}/4</span></div><p>Minggu depan: <b>${nextPreset?.label||'Split kustom'}</b>. Riwayat, progres, dan PR tetap dihitung lintas minggu.</p>`;
    mount.querySelectorAll('.muted').forEach(x=>{if(/berulang setiap minggu/i.test(x.textContent))x.textContent='Rotasi program berganti otomatis setiap Senin'});
  }
  function v6SimplifyStats(){
    const pr=document.getElementById('prList');if(pr)pr.innerHTML=v6PRListHTML(7);
    const heads=document.querySelectorAll('#statsView .section-head h3');heads.forEach(h=>{const t=h.textContent.trim();if(t==='Weekly Muscle Sets')h.textContent='Set Otot Mingguan';if(t==='Recent Personal Records'||t==='Personal Record')h.textContent='Rekor Pribadi Terbaru';if(t==='Exercise Progress')h.textContent='Progres per Latihan';if(t==='Konsistensi & Jadwal')h.textContent='Konsistensi dan Jadwal'});
  }
  function v6Localize(){
    document.querySelectorAll('.progression-assistant .tag').forEach(x=>x.textContent='Progressive Overload · Berbasis Aturan');
    document.querySelectorAll('.progress-mini span').forEach(x=>{if(x.textContent==='Max Weight')x.textContent='Beban Maksimal';if(x.textContent==='Estimated 1RM'||x.textContent==='Best e1RM')x.textContent='Estimasi 1RM';if(x.textContent==='Total Volume')x.textContent='Total Volume'});
  }
  v6EnsureTemplates();v6EnsureCycles();v6EnsureTopActions();v6UpdatePRCount();
  const v6OldRenderHome=renderHome;renderHome=function(){v6SyncCurrentPlan();v6OldRenderHome();v6RenderCycleCard();v6UpdatePRCount();v6Localize()};
  const v6OldRenderStats=renderStats;renderStats=function(){v6OldRenderStats();v6SimplifyStats();v6UpdatePRCount();v6Localize()};
  const v6OldRenderSession=renderSession;renderSession=function(){v6OldRenderSession();v6Localize()};
  document.addEventListener('click',function(e){
    const oldPlanner=e.target.closest('[data-v5-plan-open]');if(oldPlanner){e.preventDefault();e.stopImmediatePropagation();v6OpenPlanner();return}
  },true);
  document.addEventListener('click',function(e){
    const tab=e.target.closest('[data-v6-guide-tab]');if(tab){document.querySelectorAll('[data-v6-guide-tab]').forEach(x=>x.classList.toggle('active',x===tab));document.querySelectorAll('[data-v6-guide-panel]').forEach(x=>x.classList.toggle('active',x.dataset.v6GuidePanel===tab.dataset.v6GuideTab));return}
    if(e.target.closest('#prInboxBtn')){v6OpenPRInbox();return}
    const week=e.target.closest('[data-v6-week]');if(week){v6DraftCycles[v6EditingWeek]=v6ReadPlannerRows();v6EditingWeek=Number(week.dataset.v6Week);const rows=document.getElementById('v6PlannerRows');if(rows)rows.innerHTML=v6PlannerRows(v6DraftCycles[v6EditingWeek]||{});v6SetPlannerValues();return}
    const preset=e.target.closest('[data-v6-preset]');if(preset){v6ApplyPreset(preset.dataset.v6Preset);return}
    if(e.target.closest('[data-v6-save-cycles]')){v6DraftCycles[v6EditingWeek]=v6ReadPlannerRows();state.weekPlanCycles=v6DraftCycles.map(x=>({...x}));state.weekCyclePresets=[...v6DraftPresets];v6SyncCurrentPlan();saveState();closeSheet();renderHome();renderStats();toast('Program split 4 minggu tersimpan');return}
  });
  document.addEventListener('change',function(e){if(e.target.matches('[data-v6-plan-day]')){v6DraftPresets[v6EditingWeek]='custom';v6UpdatePlannerPreview();v6SetPlannerValues()}});
  renderAll();
})();
