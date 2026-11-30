
/* Air Gym Tracker V9 — final guided progress photo module */
(function(){
  'use strict';
  const V9_VERSION='10.0.0-rc.1';
  const V9_PHOTO_DB='air-gym-tracker-photo-db-public-v10';
  const V9_PHOTO_STORE='photos';
  const V9_QUOTATIONS=[
    'Motivasi tidak selalu datang duluan. Kadang kamu harus mulai, baru semangat menyusul.',
    'Badanmu tidak tahu kamu sedang malas. Ia hanya mengenali latihan yang benar-benar kamu selesaikan.',
    'Satu set yang dikerjakan hari ini lebih berharga daripada program sempurna yang terus ditunda.',
    'Hari ini tidak harus spektakuler. Yang penting kamu tetap muncul dan mencatatnya.',
    'Konsistensi kelihatan membosankan sampai hasilnya membuat orang bertanya kamu latihan apa.',
    'Jangan kejar rasa capek. Kejar repetisi yang rapi, progres yang tercatat, dan kebiasaan yang bertahan.',
    'Kamu tidak perlu mengalahkan orang lain. Cukup jangan biarkan versi kemarin terus menang.',
    'Set terakhir sering kali bukan soal otot—tetapi soal keputusan untuk tidak berhenti terlalu cepat.',
    'Tubuh yang kamu inginkan dibangun dari latihan biasa yang dilakukan berkali-kali.',
    'Tidak semua sesi terasa kuat. Tetap datang adalah bentuk progres yang sering tidak terlihat.',
    'Beban boleh tetap. Repetisi boleh lambat naik. Selama catatanmu bergerak, kamu tidak diam.',
    'Rest day menjaga programmu. Hari latihan membuktikan komitmenmu. Keduanya sama penting.',
    'Jangan menunggu mood yang tepat. Jadwalmu sudah lebih bisa dipercaya daripada mood-mu.',
    'Teknik yang bersih hari ini adalah izin untuk mengangkat lebih berat nanti.',
    'Progres bukan satu PR besar. Progres adalah puluhan keputusan kecil yang tidak kamu lewatkan.',
    'Selesaikan sesi ini untuk dirimu yang akan melihat foto progres beberapa minggu lagi.',
    'Yang membuatmu berubah bukan workout terbaikmu, tetapi workout yang tetap kamu lakukan saat biasa saja.',
    'Catat dengan jujur. Angka yang nyata lebih berguna daripada ego yang terlihat kuat.',
    'Kamu boleh bergerak pelan. Jangan kembali menjadi orang yang selalu menunda mulai.',
    'Bukan tentang sempurna setiap minggu—tentang selalu tahu cara kembali ke jalur.',
    'Kalau hari ini berat, kecilkan targetnya. Jangan hilangkan kebiasaannya.',
    'Badanmu sedang mencatat semua repetisi, bahkan ketika cermin belum menunjukkannya.',
    'Latihan hari ini adalah suara paling jelas bahwa kamu serius pada tujuanmu.',
    'Jangan habiskan energi membandingkan awalmu dengan hasil akhir orang lain.',
    'Satu workout tidak mengubah tubuh. Tetapi satu workout dapat menjaga rangkaian yang mengubah hidupmu.',
    'Datang, angkat dengan benar, simpan catatan, pulang. Biarkan waktu mengerjakan sisanya.',
    'Kamu tidak kekurangan potensi. Yang sedang dibangun adalah bukti bahwa kamu bisa konsisten.',
    'Saat progres terasa lambat, lihat kembali catatanmu—bukan hanya perasaanmu.',
    'Tidak perlu menyukai setiap latihan. Cukup hormati alasan kenapa kamu memulainya.',
    'Hari ini adalah kesempatan lain untuk membuat versi minggu depan sedikit lebih kuat.',
    'Berhenti ketika program selesai, bukan ketika rasa malas mulai berbicara.'
  ];

  const V9_POSES=[
    {id:'front_relaxed',name:'Front Relaxed',label:'Front Relaxed',category:'standard',type:'standard',orientation:'front',primaryMuscles:['full body'],instructions:['Berdiri menghadap kamera dengan kaki selebar pinggul.','Biarkan bahu rileks dan lengan berada di sisi tubuh.','Tarik napas normal tanpa menarik perut berlebihan.']},
    {id:'side_left_relaxed',name:'Side Relaxed',label:'Side Relaxed',category:'standard',type:'standard',orientation:'side',primaryMuscles:['full body'],instructions:['Putar tubuh menyamping terhadap kamera.','Jaga kepala, bahu, pinggul, dan kaki dalam satu garis.','Berdiri natural tanpa memutar pinggang.']},
    {id:'side_right_relaxed',name:'Side Relaxed',label:'Side Relaxed',category:'standard',type:'standard',orientation:'side',primaryMuscles:['full body'],instructions:['Putar tubuh menyamping terhadap kamera.','Jaga postur tetap tegak dan bahu rileks.','Gunakan jarak kamera yang sama dengan foto sebelumnya.']},
    {id:'back_relaxed',name:'Back Relaxed',label:'Back Relaxed',category:'standard',type:'standard',orientation:'back',primaryMuscles:['back','legs'],instructions:['Berdiri membelakangi kamera dengan kaki selebar pinggul.','Biarkan lengan rileks di sisi tubuh.','Jaga bahu sejajar dan jangan memutar pinggang.']},
    {id:'three_quarter_back',name:'Three Quarter Back',label:'Three Quarter Back',category:'standard',type:'workout',orientation:'back',primaryMuscles:['back','glutes'],instructions:['Putar tubuh sekitar tiga per empat menghadap belakang.','Biarkan dada sedikit terbuka sambil mempertahankan bahu sejajar.','Gunakan sudut yang sama setiap kali memotret.']},
    {id:'push_chest_flex',name:'Front Double Biceps',label:'Front Double Biceps',category:'push',type:'workout',orientation:'front',primaryMuscles:['chest','shoulders','arms'],instructions:['Berdiri menghadap kamera dengan kaki stabil.','Angkat kedua lengan lalu tekuk siku ke atas.','Kontraksikan dada, bahu, dan lengan tanpa mengangkat bahu ke telinga.']},
    {id:'push_side_chest',name:'Side Chest',label:'Side Chest',category:'push',type:'workout',orientation:'side',primaryMuscles:['chest','biceps'],instructions:['Berdiri menyamping terhadap kamera.','Tarik lengan depan ke arah tubuh untuk menonjolkan dada.','Jaga pinggang tetap menghadap samping.']},
    {id:'push_front_shoulder',name:'Most Muscular',label:'Most Muscular',category:'push',type:'workout',orientation:'front',primaryMuscles:['chest','shoulders','triceps'],instructions:['Berdiri menghadap kamera dengan kaki kuat dan stabil.','Rapatkan kedua tangan di depan tubuh.','Kontraksikan dada, bahu, dan lengan secara maksimal namun tetap terkontrol.']},
    {id:'push_side_triceps',name:'Side Triceps',label:'Side Triceps',category:'push',type:'workout',orientation:'side',primaryMuscles:['triceps','shoulders','chest'],instructions:['Berdiri menyamping terhadap kamera.','Luruskan lengan yang menghadap kamera dan tarik bahu ke belakang.','Kontraksikan triceps tanpa memutar pinggang.']},
    {id:'pull_back_relaxed',name:'Back Relaxed',label:'Back Relaxed',category:'pull',type:'standard',orientation:'back',primaryMuscles:['upper back','lats'],instructions:['Berdiri membelakangi kamera.','Biarkan lengan tetap rileks di sisi tubuh.','Jaga punggung tetap tegak dan simetris.']},
    {id:'pull_back_lat_spread',name:'Back Lat Spread',label:'Back Lat Spread',category:'pull',type:'workout',orientation:'back',primaryMuscles:['lats','upper back'],instructions:['Berdiri membelakangi kamera dengan tangan dekat pinggang.','Lebarkan siku dan dorong punggung keluar.','Jaga pinggang tetap lurus dan bahu sejajar.']},
    {id:'pull_rear_double_biceps',name:'Rear Double Biceps',label:'Rear Double Biceps',category:'pull',type:'workout',orientation:'back',primaryMuscles:['upper back','biceps','rear delts'],instructions:['Berdiri membelakangi kamera.','Angkat kedua lengan dan tekuk siku sekitar 90 derajat.','Kontraksikan punggung, rear delts, dan biceps secara bersamaan.']},
    {id:'pull_front_double_biceps',name:'Front Double Biceps',label:'Front Double Biceps',category:'pull',type:'workout',orientation:'front',primaryMuscles:['biceps','shoulders'],instructions:['Berdiri menghadap kamera dengan kaki stabil.','Angkat kedua lengan dan tekuk siku.','Kontraksikan biceps sambil menjaga bahu tetap rendah.']},
    {id:'pull_front_lat_spread',name:'Front Double Biceps',label:'Front Double Biceps',category:'pull',type:'workout',orientation:'front',primaryMuscles:['biceps','shoulders'],instructions:['Berdiri menghadap kamera dengan kedua lengan terangkat.','Tekuk siku dan buka dada agar bentuk tubuh terbaca jelas.','Kontraksikan lengan sambil menjaga bahu tetap turun.']},
    {id:'legs_front_relaxed',name:'Front Leg Relaxed',label:'Front Leg Relaxed',category:'legs',type:'standard',orientation:'front',primaryMuscles:['quads','adductors'],instructions:['Berdiri menghadap kamera dengan kaki selebar pinggul.','Arahkan ujung kaki lurus ke depan.','Jaga berat badan seimbang pada kedua kaki.']},
    {id:'legs_side',name:'Side Leg Relaxed',label:'Side Leg Relaxed',category:'legs',type:'workout',orientation:'side',primaryMuscles:['quads','hamstrings','glutes'],instructions:['Berdiri menyamping terhadap kamera.','Jaga satu kaki sedikit di depan untuk membaca garis paha.','Pertahankan bahu dan pinggul tetap sejajar.']},
    {id:'legs_back_hamstring',name:'Back Leg Relaxed',label:'Back Leg Relaxed',category:'legs',type:'workout',orientation:'back',primaryMuscles:['hamstrings','glutes'],instructions:['Berdiri membelakangi kamera.','Jaga kaki tetap natural namun rapi.','Biarkan garis paha belakang dan betis terlihat jelas.']},
    {id:'legs_quad_flex',name:'Three Quarter Leg',label:'Three Quarter Leg',category:'legs',type:'workout',orientation:'back',primaryMuscles:['quads','hamstrings','glutes'],instructions:['Putar tubuh sekitar tiga per empat untuk menunjukkan depan dan belakang kaki.','Majukan satu kaki sedikit secara natural.','Jaga bahu tetap santai dan fokuskan sudut pada garis paha.']},
    {id:'legs_calf_flex',name:'Three Quarter Leg',label:'Three Quarter Leg',category:'legs',type:'workout',orientation:'back',primaryMuscles:['calves','hamstrings'],instructions:['Putar tubuh tiga per empat dan berdiri stabil.','Biarkan satu kaki lebih dominan agar bentuk betis terbaca.','Jaga sudut kamera tetap konsisten.']},
    {id:'arms_front_double_biceps',name:'Front Double Biceps',label:'Front Double Biceps',category:'arms',type:'workout',orientation:'front',primaryMuscles:['biceps','shoulders'],instructions:['Berdiri menghadap kamera dan angkat kedua lengan.','Tekuk siku dan kontraksikan biceps.','Jaga posisi bahu simetris.']},
    {id:'arms_side_biceps',name:'Side Biceps',label:'Side Biceps',category:'arms',type:'workout',orientation:'side',primaryMuscles:['biceps'],instructions:['Berdiri menyamping terhadap kamera.','Tekuk lengan yang menghadap kamera.','Kontraksikan biceps tanpa mengangkat bahu.']},
    {id:'arms_side_triceps',name:'Side Triceps',label:'Side Triceps',category:'arms',type:'workout',orientation:'side',primaryMuscles:['triceps'],instructions:['Berdiri menyamping terhadap kamera.','Luruskan lengan dan tarik ke belakang tubuh.','Kontraksikan triceps sambil menjaga dada tetap terangkat.']},
    {id:'arms_rear_double_biceps',name:'Rear Double Biceps',label:'Rear Double Biceps',category:'arms',type:'workout',orientation:'back',primaryMuscles:['biceps','rear delts','upper back'],instructions:['Berdiri membelakangi kamera.','Angkat kedua lengan dan tekuk siku ke atas.','Kontraksikan lengan dan punggung bagian atas secara bersamaan.']},
    {id:'full_body_flex',name:'Front Double Biceps',label:'Front Double Biceps',category:'full',type:'workout',orientation:'front',primaryMuscles:['full body'],instructions:['Berdiri menghadap kamera dengan kaki stabil.','Angkat kedua lengan lalu tekuk siku.','Kontraksikan seluruh tubuh secara natural sambil menjaga jarak kamera konsisten.']}
  ];


  function v9EnsureState(){
    state.progressPhotos=Array.isArray(state.progressPhotos)?state.progressPhotos:[];
    state.settings=state.settings||{};
    state.settings.driveEndpoint='';
    state.settings.driveRoot=state.settings.driveRoot||'Air Gym Tracker/Progress Photos';
    state.appVersion=V9_VERSION;
  }
  v9EnsureState();
  try{saveState()}catch(_){ }

  function v9OpenDB(){return new Promise((resolve,reject)=>{const req=indexedDB.open(V9_PHOTO_DB,1);req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains(V9_PHOTO_STORE))db.createObjectStore(V9_PHOTO_STORE,{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
  async function v9PhotoTransaction(mode,work){const db=await v9OpenDB();try{return await new Promise((resolve,reject)=>{const tx=db.transaction(V9_PHOTO_STORE,mode);let result;try{result=work(tx.objectStore(V9_PHOTO_STORE))}catch(err){tx.abort();reject(err);return}tx.oncomplete=()=>resolve(result?.result);tx.onerror=()=>reject(tx.error||Error('Storage transaction failed'));tx.onabort=()=>reject(tx.error||Error('Storage transaction aborted'))})}finally{db.close()}}
  async function v9PutPhoto(id,dataUrl){await v9PhotoTransaction('readwrite',store=>store.put({id,dataUrl,updatedAt:Date.now()}));return id}
  async function v9GetPhoto(id){if(!id)return'';try{return (await v9PhotoTransaction('readonly',store=>store.get(id)))?.dataUrl||''}catch{return''}}
  async function v9DeleteBlob(id){return v9PhotoTransaction('readwrite',store=>store.delete(id))}
  async function v9ClearBlobs(){return v9PhotoTransaction('readwrite',store=>store.clear())}
  async function v9DeleteMany(ids){return v9PhotoTransaction('readwrite',store=>{for(const id of ids)store.delete(id)})}

  // Public edition: photos never leave this browser.
  window.uploadProgressPhotos=async function(checkin,files){
    if(!Array.isArray(files)||!files.length||files.length>30)throw Error('Jumlah foto tidak valid');
    const photos=files.map(f=>{if(typeof f.dataUrl!=='string'||!/^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(f.dataUrl)||f.dataUrl.length>28*1024*1024)throw Error('Format foto tidak valid');return {...f,blobKey:`photo_${uid()}`,dataUrl:undefined,driveFileId:null}});
    await v9PhotoTransaction('readwrite',store=>photos.forEach((p,i)=>store.put({id:p.blobKey,dataUrl:files[i].dataUrl,updatedAt:Date.now()})));
    return{mode:'local',photos,folderId:null};
  };
  window.listProgressPhotos=async function(){v9EnsureState();return [...state.progressPhotos].sort((a,b)=>String(b.date+b.createdAt).localeCompare(String(a.date+a.createdAt)))};
  window.deleteProgressPhoto=async function(checkinId,photoId=null){
    const check=state.progressPhotos.find(x=>x.id===checkinId);if(!check)return false;
    const targets=photoId?check.photos.filter(x=>x.id===photoId):check.photos;
    if(!targets.length)return false;await v9DeleteMany(targets.map(p=>p.blobKey).filter(Boolean));
    if(photoId){check.photos=check.photos.filter(x=>x.id!==photoId);if(!check.photos.length)state.progressPhotos=state.progressPhotos.filter(x=>x.id!==checkinId)}else state.progressPhotos=state.progressPhotos.filter(x=>x.id!==checkinId);
    const w=state.workouts.find(x=>x.progressPhotoCheckInId===checkinId);if(w&&(!photoId||!check.photos.length))delete w.progressPhotoCheckInId;
    saveState();renderAll();return true;
  };



  window.airGymClearLocal=async function(){try{await v9ClearBlobs();clearInterval(workoutTick);clearInterval(restTick);clearInterval(setTimerTick);restContext=null;document.getElementById('restBar')?.classList.remove('show');state=blankState();state.seeded=true;state.templatesSeeded=true;v9EnsureState();saveState();closeSheet();renderAll();toast('Data dan foto lokal dihapus')}catch{toast('Gagal menghapus data lokal; coba lagi')}};
  window.airGymDeleteWorkout=async function(id){try{const related=(state.progressPhotos||[]).filter(c=>c.workoutId===id);await v9DeleteMany(related.flatMap(c=>c.photos.map(p=>p.blobKey)).filter(Boolean));state.progressPhotos=(state.progressPhotos||[]).filter(c=>c.workoutId!==id);state.workouts=state.workouts.filter(w=>w.id!==id);saveState();closeSheet();renderAll();toast('Workout dan foto terkait dihapus')}catch{toast('Gagal menghapus workout; coba lagi')}};
  function v9PhotoForWorkout(id){v9EnsureState();return state.progressPhotos.find(x=>x.workoutId===id)||null}
  function v9PhotosForDate(date){v9EnsureState();return state.progressPhotos.filter(x=>x.date===date)}
  function v9Pose(id){return V9_POSES.find(x=>x.id===id)||V9_POSES[0]}
  function v9PrimaryGroup(target=''){
    const s=String(target).toLowerCase();
    if(/pect|chest/.test(s))return'chest';if(/deltoid|shoulder/.test(s))return'shoulders';if(/tricep/.test(s))return'triceps';
    if(/lat/.test(s))return'lats';if(/trap|upper back|rhomboid|spine/.test(s))return'upper back';if(/bicep|brachialis/.test(s))return'biceps';if(/rear delt/.test(s))return'rear delts';
    if(/quad/.test(s))return'quads';if(/hamstring/.test(s))return'hamstrings';if(/glute/.test(s))return'glutes';if(/calf|soleus|gastro/.test(s))return'calves';if(/adductor/.test(s))return'adductors';if(/abductor/.test(s))return'abductors';
    if(/abs|oblique|core/.test(s))return'core';if(/forearm/.test(s))return'forearms';return s||'lainnya';
  }
  function v9WorkoutMuscles(w){const m={};(w?.exercises||[]).forEach(we=>{const e=exerciseById(we.exerciseId)||{};const g=v9PrimaryGroup(e.target||e.body_part);const n=(we.sets||[]).filter(s=>s.done).length||(we.sets||[]).length;m[g]=(m[g]||0)+n});return m}
  function v9WorkoutCategory(w){const m=v9WorkoutMuscles(w),sum=(keys)=>keys.reduce((a,k)=>a+(m[k]||0),0),scores={push:sum(['chest','shoulders','triceps']),pull:sum(['lats','upper back','biceps','rear delts']),legs:sum(['quads','hamstrings','glutes','calves','adductors','abductors']),arms:sum(['biceps','triceps','forearms'])};const entries=Object.entries(scores).sort((a,b)=>b[1]-a[1]);if(!entries[0]||entries[0][1]===0)return'full';if(entries[0][1]===entries[1]?.[1]&&entries[0][1]>0)return'full';return entries[0][0]}
  function v9Recommended(category,mode='quick'){
    const fast={push:['push_chest_flex','push_side_chest'],pull:['pull_back_relaxed','pull_back_lat_spread'],legs:['legs_front_relaxed','legs_side'],arms:['arms_front_double_biceps','arms_side_biceps'],full:['front_relaxed','side_left_relaxed']};
    const full={push:['push_chest_flex','push_side_chest','push_front_shoulder','push_side_triceps'],pull:['pull_back_relaxed','pull_back_lat_spread','pull_rear_double_biceps','pull_front_double_biceps'],legs:['legs_front_relaxed','legs_side','legs_back_hamstring','legs_quad_flex'],arms:['arms_front_double_biceps','arms_side_biceps','arms_side_triceps','arms_rear_double_biceps'],full:['front_relaxed','side_left_relaxed','back_relaxed','full_body_flex']};
    return(mode==='full'?full:fast)[category]||fast.full;
  }

  const V9_POSE_ART={
    'front_relaxed':'assets/poses/overlay-front_relaxed.webp',
    'side_left_relaxed':'assets/poses/overlay-side_left_relaxed.webp',
    'side_right_relaxed':'assets/poses/overlay-side_right_relaxed.webp',
    'back_relaxed':'assets/poses/overlay-back_relaxed.webp',
    'three_quarter_back':'assets/poses/overlay-three_quarter_back.webp',
    'push_chest_flex':'assets/poses/overlay-push_chest_flex.webp',
    'push_side_chest':'assets/poses/overlay-push_side_chest.webp',
    'push_front_shoulder':'assets/poses/overlay-push_front_shoulder.webp',
    'push_side_triceps':'assets/poses/overlay-push_side_triceps.webp',
    'pull_back_relaxed':'assets/poses/overlay-pull_back_relaxed.webp',
    'pull_back_lat_spread':'assets/poses/overlay-pull_back_lat_spread.webp',
    'pull_rear_double_biceps':'assets/poses/overlay-pull_rear_double_biceps.webp',
    'pull_front_double_biceps':'assets/poses/overlay-pull_front_double_biceps.webp',
    'pull_front_lat_spread':'assets/poses/overlay-pull_front_lat_spread.webp',
    'legs_front_relaxed':'assets/poses/overlay-legs_front_relaxed.webp',
    'legs_side':'assets/poses/overlay-legs_side.webp',
    'legs_back_hamstring':'assets/poses/overlay-legs_back_hamstring.webp',
    'legs_quad_flex':'assets/poses/overlay-legs_quad_flex.webp',
    'legs_calf_flex':'assets/poses/overlay-legs_calf_flex.webp',
    'arms_front_double_biceps':'assets/poses/overlay-arms_front_double_biceps.webp',
    'arms_side_biceps':'assets/poses/overlay-arms_side_biceps.webp',
    'arms_side_triceps':'assets/poses/overlay-arms_side_triceps.webp',
    'arms_rear_double_biceps':'assets/poses/overlay-arms_rear_double_biceps.webp',
    'full_body_flex':'assets/poses/overlay-full_body_flex.webp',
  };

  function v9Silhouette(pose){
    const asset=V9_POSE_ART[pose?.id];
    if(asset)return asset;
    const side=pose?.orientation==='side',back=pose?.orientation==='back';
    const body=side?`<ellipse cx="150" cy="82" rx="24" ry="28"/><path d="M145 112 C120 155 128 230 145 285 M151 112 C175 158 170 228 154 285"/><path d="M140 145 L95 205 M158 145 L190 205"/><path d="M145 285 L120 390 M154 285 L172 390"/>`:`<circle cx="150" cy="78" r="27"/><path d="M150 108 L150 285 M150 128 L86 218 M150 128 L214 218 M150 285 L105 400 M150 285 L195 400"/><path d="M113 143 Q150 ${back?180:165} 187 143 M118 255 Q150 276 182 255"/>`;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 440"><g fill="none" stroke="white" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" opacity=".92">${body}</g><path d="M45 120 H255 M45 270 H255" stroke="white" stroke-width="2" stroke-dasharray="8 8" opacity=".55"/><circle cx="85" cy="405" r="7" fill="white" opacity=".7"/><circle cx="215" cy="405" r="7" fill="white" opacity=".7"/></svg>`;
    return'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg)
  }


  function v9DailyQuote(){const d=new Date(),start=new Date(d.getFullYear(),0,0),day=Math.floor((d-start)/86400000);return V9_QUOTATIONS[day%V9_QUOTATIONS.length]}
  function v9RenderMotivation(){
    const plan=document.getElementById('v5TodayPlan');if(!plan)return;
    let el=document.getElementById('v9DailyMotivation');if(!el){el=document.createElement('div');el.id='v9DailyMotivation';el.className='v9-motivation card';plan.insertAdjacentElement('afterend',el)}
    el.innerHTML=`<div class="v9-motivation-icon">↗</div><div><small>MOTIVASI HARI INI</small><p>${esc(v9DailyQuote())}</p></div>`;
  }
  const v9BaseRenderHome=renderHome;
  renderHome=function(){v9BaseRenderHome();v9RenderMotivation();v9MarkPhotoHeatmaps()};

  function v9PruneReport(){
    const root=document.getElementById('statsView');if(!root)return;
    const remove=new Set(['Progres Kekuatan','Direct Set per Otot','Rekor Pribadi Terbaru','Riwayat Terbaru']);
    root.querySelectorAll('.v8-section').forEach(sec=>{const h=sec.querySelector('.v8-section-head h3')?.textContent.trim();if(remove.has(h)){sec.style.display='none';sec.dataset.v9Hidden='1'}});
    const long=Array.from(root.querySelectorAll('.v8-section')).find(sec=>sec.querySelector('h3')?.textContent.trim()==='12 Minggu Terakhir');
    if(long&&!document.getElementById('v9PhotoReportSection')){const section=document.createElement('div');section.className='v8-section';section.id='v9PhotoReportSection';section.innerHTML=`<div class="v8-section-head"><h3>Progress Photos</h3><button class="v9-text-btn" data-v9-open-gallery>Lihat Semua</button></div><div id="v9PhotoPreview"></div>`;long.insertAdjacentElement('afterend',section)}
  }
  async function v9HydrateImages(root=document){
    const imgs=[...root.querySelectorAll('img[data-v9-blob]')];for(const img of imgs){const src=await v9GetPhoto(img.dataset.v9Blob);if(src)img.src=src;else img.closest('.v9-photo-thumb')?.classList.add('missing')}
  }
  function v9CheckinCard(c,compact=false){const photos=(c.photos||[]).slice(0,3);return `<button class="v9-checkin-card ${compact?'compact':''}" data-v9-view-checkin="${c.id}"><div class="v9-checkin-copy"><b>${fmtDate(c.date,{day:'numeric',month:'short'})} · ${esc(displayName(c.workoutName))}</b><span>${c.photos.length} foto · ${esc((c.primaryMuscles||[]).slice(0,3).map(displayName).join(', ')||'Progress check-in')}</span></div><div class="v9-thumb-row">${photos.map(p=>`<span class="v9-photo-thumb"><img data-v9-blob="${esc(p.blobKey||'')}" alt="${esc(p.poseName)}"><em>${esc(p.poseName)}</em></span>`).join('')}</div></button>`}
  async function v9RenderPhotoPreview(){
    const el=document.getElementById('v9PhotoPreview');if(!el)return;const list=(await listProgressPhotos()).slice(0,3);
    if(!list.length){el.innerHTML=`<div class="v9-photo-empty"><div class="v9-camera-empty">◉</div><b>Belum ada foto progress</b><p>Setelah workout selesai, kamu dapat mengambil foto dengan pose yang konsisten.</p><button class="btn secondary small" data-v9-photo-recent>Tambahkan dari Workout Terakhir</button></div>`;return}
    el.innerHTML=`<div class="v9-report-gallery">${list.map((c,i)=>v9CheckinCard(c,i>0)).join('')}</div>`;await v9HydrateImages(el)
  }
  function v9MarkPhotoHeatmaps(){
    document.querySelectorAll('[data-v8-heat-date]').forEach(cell=>{const has=v9PhotosForDate(cell.dataset.v8HeatDate).length>0;cell.classList.toggle('v9-has-photo',has);if(has&&!cell.querySelector('.v9-camera-dot'))cell.insertAdjacentHTML('beforeend','<span class="v9-camera-dot">●</span>')});
  }
  const v9BaseRenderStats=renderStats;
  renderStats=function(){v9BaseRenderStats();v9PruneReport();v9RenderPhotoPreview();v9MarkPhotoHeatmaps()};

  function v9PhotoSummary(w,prs){const done=(w.exercises||[]).flatMap(e=>(e.sets||[]).filter(s=>s.done)),vol=done.reduce((a,s)=>a+(Number(s.weight)||0)*(Number(s.reps)||0),0),muscles=Object.entries(v9WorkoutMuscles(w)).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>displayName(x[0]));return `<div class="v9-finish-overlay"><div class="v9-finish-card"><div class="v9-finish-check">✓</div><h2>${esc(displayName(w.name))} Selesai</h2><p>Workout sudah tersimpan. Semua set, rest, dan progresmu aman.</p><div class="v9-finish-metrics"><div><b>${fmtDuration(w.duration)}</b><span>Durasi</span></div><div><b>${done.length}</b><span>Working Set</span></div><div><b>${Math.round(vol).toLocaleString('id-ID')}</b><span>Volume kg</span></div><div><b>${prs.length}</b><span>Personal Record</span></div></div><div class="v9-finish-muscles">${muscles.map(x=>`<span>${esc(x)}</span>`).join('')}</div><div class="v9-photo-cta"><div class="v9-photo-cta-icon">◉</div><div><b>Foto Progress Hari Ini</b><p>Ambil foto setelah latihan agar perubahan tubuhmu dapat dibaca bersama riwayat workout.</p></div></div><button class="btn primary" style="width:100%" data-v9-photo-workout="${w.id}">Ambil Foto Progress</button><button class="btn ghost" style="width:100%;margin-top:8px" data-v9-finish-skip>Lewati untuk Sekarang</button></div></div>`}
  showCompletionOverlay=function(w,prs=[]){document.querySelector('.completion-overlay')?.remove();document.body.insertAdjacentHTML('beforeend',v9PhotoSummary(w,prs))};

  let v9PhotoSession=null,v9Stream=null,v9Viewer={checkinId:null,index:0},v9GalleryMode='timeline',v9GalleryQuery='',v9GalleryFilter='all',v9CameraRequest=0;
  function v9StopCamera(){v9CameraRequest++;if(v9Stream){v9Stream.getTracks().forEach(t=>t.stop());v9Stream=null}}
  const v10BaseCloseSheet=closeSheet,v10BaseOpenSheet=openSheet;
  closeSheet=function(){v9StopCamera();v10BaseCloseSheet()};
  openSheet=function(html,mode){v9StopCamera();v10BaseOpenSheet(html,mode)};
  window.addEventListener('pagehide',v9StopCamera);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)v9StopCamera()});
  function v9OpenPhotoMode(workoutId){
    const w=state.workouts.find(x=>x.id===workoutId);if(!w)return toast('Workout tidak ditemukan');const category=v9WorkoutCategory(w),muscles=Object.entries(v9WorkoutMuscles(w)).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>displayName(x[0]));
    openSheet(`<div class="v9-photo-mode-head"><span>PROGRESS PHOTO · ${esc(displayName(w.name))}</span><h3>${muscles.join(' · ')||'Full Body'}</h3><p>Pose dipilih dari template referensi sesuai workout yang paling dominan pada sesi ini.</p></div><button class="v9-mode-card selected" data-v9-photo-mode="quick" data-workout-id="${w.id}"><b>Mode Cepat</b><span>2 foto · ±40 detik</span><em>${v9Recommended(category,'quick').map(id=>v9Pose(id).label).join(' · ')}</em></button><button class="v9-mode-card" data-v9-photo-mode="full" data-workout-id="${w.id}"><b>Mode Lengkap</b><span>4 foto · ±2 menit</span><em>${v9Recommended(category,'full').map(id=>v9Pose(id).label).join(' · ')}</em></button><button class="v9-mode-card" data-v9-photo-custom="${w.id}"><b>Pilih Sendiri</b><span>Pilih pose dari directory tetap</span><em>Standard · Push · Pull · Legs · Arms · Full Body</em></button><button class="btn ghost" style="width:100%;margin-top:12px" data-close-sheet>Batal</button>`,'bottom')
  }
  function v9CustomPoseSheet(workoutId){openSheet(`<h3>Pilih Pose</h3><p class="sheet-intro">Pilih pose yang ingin kamu foto. Semua overlay menggunakan template pose referensi yang sudah kamu tentukan.</p><div class="v9-pose-directory">${['standard','push','pull','legs','arms','full'].map(cat=>`<div class="v9-pose-group"><h4>${cat==='standard'?'Standard Progress':displayName(cat)+' Pose'}</h4>${V9_POSES.filter(p=>p.category===cat).map(p=>`<label class="v9-pose-option"><input type="checkbox" data-v9-pose-check value="${p.id}"><img src="${v9Silhouette(p)}"><span><b>${esc(p.label)}</b><small>${p.type==='standard'?'Standard':'Workout Pose'}</small></span></label>`).join('')}</div>`).join('')}</div><div class="form-actions"><button class="btn ghost" data-close-sheet>Batal</button><button class="btn primary" data-v9-start-custom="${workoutId}">Mulai Foto</button></div>`,'bottom')}
  function v9StartPhotoSession(workoutId,mode,poseIds=null){const w=state.workouts.find(x=>x.id===workoutId);if(!w)return;const category=v9WorkoutCategory(w),ids=poseIds?.length?poseIds:v9Recommended(category,mode);v9PhotoSession={workoutId,workout:w,category,poses:ids.map(v9Pose),index:0,captures:[],facing:'environment',timer:10,opacity:.52};v9RenderCapture()}
  function v9RenderCapture(){
    const s=v9PhotoSession,p=s.poses[s.index];v9StopCamera();openSheet(`<div class="v9-capture-head"><span>Foto ${s.index+1} dari ${s.poses.length}</span><h3>${esc(p.label)}</h3></div><div class="v9-camera-stage"><video id="v9CameraVideo" autoplay muted playsinline></video><div id="v9CameraFallback"><img src="${v9Silhouette(p)}"><p>Kamera live memerlukan HTTPS/localhost. Kamu tetap dapat memakai kamera HP melalui tombol Pilih/Ambil Foto.</p></div><img class="v9-pose-overlay" id="v9PoseOverlay" src="${v9Silhouette(p)}" style="opacity:${s.opacity}"><div class="v9-camera-grid"></div><div class="v9-countdown" id="v9Countdown"></div></div><div class="v9-pose-live-help">${p.instructions.slice(0,3).map(x=>`<span>• ${esc(x)}</span>`).join('')}</div><div class="v9-camera-controls"><button data-v9-camera-flip>Ganti Kamera</button><button data-v9-camera-timer>Timer ${s.timer}s</button><label>Opacity <input id="v9Opacity" type="range" min="10" max="70" value="${Math.round(s.opacity*100)}"></label></div><div class="v9-capture-actions"><button class="btn secondary" data-v9-start-camera>Aktifkan Kamera</button><label class="btn secondary">Pilih/Ambil Foto<input id="v9FileCapture" type="file" accept="image/*" capture="environment" hidden></label><button class="btn primary" data-v9-capture-live>Ambil Foto</button></div><button class="btn ghost" style="width:100%;margin-top:9px" data-v9-photo-cancel>Batalkan Sesi Foto</button>`,'center');document.getElementById('sheet')?.classList.add('v9-photo-sheet')}
  async function v9StartCamera(showToast=true){const video=document.getElementById('v9CameraVideo'),fallback=document.getElementById('v9CameraFallback');if(!video)return;let token;try{if(!navigator.mediaDevices?.getUserMedia)throw new Error('Kamera live tidak tersedia');v9StopCamera();token=v9CameraRequest;const requested=v9PhotoSession?.facing||'environment';const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:requested},aspectRatio:{ideal:.75}},audio:false});if(token!==v9CameraRequest||document.getElementById('v9CameraVideo')!==video){stream.getTracks().forEach(t=>t.stop());return}v9Stream=stream;const track=v9Stream.getVideoTracks?.()[0],settings=track?.getSettings?.()||{},label=String(track?.label||'');const detectedFacing=settings.facingMode||((requested==='user'||/front|facetime|selfie|user/i.test(label))?'user':requested);if(v9PhotoSession){v9PhotoSession.actualFacing=detectedFacing;v9PhotoSession.correctMirror=detectedFacing==='user'}video.srcObject=v9Stream;await video.play();if(token!==v9CameraRequest)return;video.style.transform=v9PhotoSession?.correctMirror?'scaleX(-1)':'none';video.classList.add('active');fallback?.classList.add('hidden')}catch(err){if(token!==undefined&&token!==v9CameraRequest||document.getElementById('v9CameraVideo')!==video)return;v9StopCamera();video.style.transform='none';video.classList.remove('active');fallback?.classList.remove('hidden');if(showToast)toast('Gunakan Pilih/Ambil Foto pada browser ini') }}
  async function v9ProcessImage(source){
    const img=source instanceof HTMLVideoElement?source:await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=source});
    const sw=source instanceof HTMLVideoElement?source.videoWidth:img.naturalWidth,sh=source instanceof HTMLVideoElement?source.videoHeight:img.naturalHeight;if(!sw||!sh)throw new Error('Gambar tidak valid');
    const ratio=.75;let sx=0,sy=0,cw=sw,ch=sh;if(sw/sh>ratio){cw=sh*ratio;sx=(sw-cw)/2}else{ch=sw/ratio;sy=(sh-ch)/2}
    const maxH=1600,h=Math.min(maxH,Math.round(ch)),w=Math.round(h*ratio),canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const ctx=canvas.getContext('2d',{alpha:false}),isLive=source instanceof HTMLVideoElement,correctMirror=isLive&&v9PhotoSession?.correctMirror;if(correctMirror){ctx.translate(w,0);ctx.scale(-1,1)}ctx.drawImage(isLive?source:img,sx,sy,cw,ch,0,0,w,h);return canvas.toDataURL('image/webp',.83)
  }
  function v9Countdown(){return new Promise(resolve=>{let n=v9PhotoSession?.timer||0;const el=document.getElementById('v9Countdown');if(!n){resolve();return}el.classList.add('show');el.textContent=n;const id=setInterval(()=>{n--;if(n<=0){clearInterval(id);el.classList.remove('show');resolve()}else el.textContent=n},1000)})}
  async function v9CaptureLive(){const video=document.getElementById('v9CameraVideo');if(!video?.classList.contains('active'))return toast('Aktifkan kamera atau pilih foto dari perangkat');const token=v9CameraRequest;await v9Countdown();if(token!==v9CameraRequest||!v9PhotoSession)return;try{const data=await v9ProcessImage(video);if(token===v9CameraRequest&&v9PhotoSession)v9PreviewCapture(data)}catch{toast('Foto belum dapat diambil')}}
  function v9ReadFile(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsDataURL(file)})}
  async function v9HandleFile(file){if(!file)return;if(file.size>20*1024*1024||!/^image\/(jpeg|png|webp|gif|heic|heif)$/.test(file.type))return toast('Pilih foto gambar maksimal 20 MB');const token=v9CameraRequest,session=v9PhotoSession;try{const raw=await v9ReadFile(file),data=await v9ProcessImage(raw);if(token===v9CameraRequest&&session&&session===v9PhotoSession)v9PreviewCapture(data)}catch{toast('File foto tidak dapat dibaca')}}
  function v9PreviewCapture(dataUrl){v9StopCamera();const p=v9PhotoSession.poses[v9PhotoSession.index];openSheet(`<div class="v9-preview-head"><span>PREVIEW</span><h3>${esc(p.label)}</h3></div><div class="v9-preview-photo"><img src="${dataUrl}" alt="Preview ${esc(p.label)}"></div><div class="v9-preview-actions"><button class="btn ghost" data-v9-retake>Ulangi Foto</button><button class="btn primary" data-v9-use-photo>Gunakan Foto</button></div>`,'center');v9PhotoSession.pending=dataUrl}
  function v9UsePhoto(){const s=v9PhotoSession,p=s.poses[s.index];s.captures.push({id:uid(),poseId:p.id,poseName:p.label,type:p.type,fileName:`${p.id}.webp`,dataUrl:s.pending,blobKey:`photo_${uid()}`});delete s.pending;s.index++;if(s.index<s.poses.length)v9RenderCapture();else v9ReviewCheckin()}
  function v9ReviewCheckin(){const s=v9PhotoSession,w=s.workout;openSheet(`<div class="v9-checkin-review-head"><span>PROGRESS CHECK-IN</span><h3>${esc(displayName(w.name))}</h3><p>${fmtDate(w.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div><div class="v9-review-grid">${s.captures.map(x=>`<div><img src="${x.dataUrl}"><b>${esc(x.poseName)}</b><span>${x.type==='standard'?'Standard':'Workout Pose'}</span></div>`).join('')}</div><div class="v9-drive-status"><b>Penyimpanan lokal</b><span>Foto disimpan di browser ini, bukan cloud.</span></div><button class="btn primary" style="width:100%" data-v9-save-checkin>Simpan Foto Progress</button><button class="btn ghost" style="width:100%;margin-top:8px" data-v9-edit-photos>Edit Pilihan</button><button class="btn danger" style="width:100%;margin-top:8px" data-v9-photo-cancel>Batalkan Foto</button>`,'center')}
  async function v9SaveCheckin(){
    const s=v9PhotoSession,w=s.workout,category=s.category,muscles=Object.entries(v9WorkoutMuscles(w)).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>x[0]);
    const date=w.date,folder=`${state.settings.driveRoot}/${date.slice(0,4)}/${date.slice(0,7)}/${date}_${displayName(w.name).replace(/[^A-Za-z0-9]+/g,'-')}`;
    const checkin={id:`photo_checkin_${date.replace(/-/g,'')}_${Date.now()}`,workoutId:w.id,date,workoutName:displayName(w.name),primaryMuscles:muscles,category,folderPath:folder,createdAt:new Date().toISOString(),photos:[]};
    const btn=document.querySelector('[data-v9-save-checkin]');if(!s?.captures?.length||btn?.disabled)return;if(btn){btn.disabled=true;btn.textContent='Menyimpan…'}
    let result,committed=false;const oldLink=w.progressPhotoCheckInId;try{result=await uploadProgressPhotos(checkin,s.captures);checkin.storageMode=result.mode;checkin.driveFolderId=null;checkin.photos=result.photos;state.progressPhotos.unshift(checkin);w.progressPhotoCheckInId=checkin.id;saveState();committed=true;v9PhotoSession=null;closeSheet();renderAll();toast('Foto progress tersimpan pada perangkat');setView('home')}catch(err){if(!committed&&result){state.progressPhotos=state.progressPhotos.filter(c=>c.id!==checkin.id);if(oldLink)w.progressPhotoCheckInId=oldLink;else delete w.progressPhotoCheckInId;try{await v9DeleteMany(result.photos.map(p=>p.blobKey))}catch{}}if(btn){btn.disabled=false;btn.textContent='Coba Simpan Lagi'}toast(committed?'Foto tersimpan; muat ulang untuk melihatnya':'Foto belum berhasil disimpan')}
  }

  function v9GalleryFiltered(){let list=[...state.progressPhotos].sort((a,b)=>String(b.date+b.createdAt).localeCompare(String(a.date+a.createdAt)));if(v9GalleryFilter!=='all')list=list.filter(x=>x.category===v9GalleryFilter);if(v9GalleryQuery){const q=v9GalleryQuery.toLowerCase();list=list.filter(x=>`${x.date} ${x.workoutName} ${(x.primaryMuscles||[]).join(' ')}`.toLowerCase().includes(q))}return list}
  function v9OpenGallery(mode='timeline'){v9GalleryMode=mode;openSheet(`<div class="v9-gallery-head"><div><h3>Progress Photos</h3><p>Foto selalu terhubung dengan tanggal dan workout.</p></div><button class="v9-drive-button" data-v9-drive-settings>Privasi Foto</button></div><div class="v9-gallery-tabs"><button data-v9-gallery-mode="timeline">Timeline</button><button data-v9-gallery-mode="calendar">Kalender</button><button data-v9-gallery-mode="compare">Bandingkan</button></div><div class="search"><span class="search-icon">⌕</span><input id="v9GallerySearch" placeholder="Cari tanggal atau workout…" value="${esc(v9GalleryQuery)}"></div><div class="chips v9-gallery-filter">${[['all','Semua'],['push','Push'],['pull','Pull'],['legs','Legs'],['arms','Arms'],['full','Full Body']].map(([id,l])=>`<button class="chip" data-v9-gallery-filter="${id}">${l}</button>`).join('')}</div><div id="v9GalleryBody"></div><button class="btn ghost" style="width:100%;margin-top:12px" data-close-sheet>Tutup</button>`,'bottom');v9RenderGalleryBody()}
  async function v9RenderGalleryBody(){const el=document.getElementById('v9GalleryBody');if(!el)return;document.querySelectorAll('[data-v9-gallery-mode]').forEach(b=>b.classList.toggle('active',b.dataset.v9GalleryMode===v9GalleryMode));document.querySelectorAll('[data-v9-gallery-filter]').forEach(b=>b.classList.toggle('active',b.dataset.v9GalleryFilter===v9GalleryFilter));const list=v9GalleryFiltered();if(v9GalleryMode==='compare'){v9RenderComparePicker(el,list);return}if(!list.length){el.innerHTML='<div class="v9-photo-empty"><b>Belum ada check-in yang cocok</b><p>Selesaikan workout atau ubah filter pencarian.</p></div>';return}if(v9GalleryMode==='calendar'){const groups={};list.forEach(c=>(groups[c.date]||(groups[c.date]=[])).push(c));el.innerHTML=`<div class="v9-gallery-calendar">${Object.entries(groups).map(([date,cs])=>`<div class="v9-calendar-checkin"><div class="v9-calendar-date"><b>${new Date(date+'T12:00:00').getDate()}</b><span>${fmtDate(date,{month:'short',year:'numeric'})}</span></div><div>${cs.map(c=>v9CheckinCard(c,true)).join('')}</div></div>`).join('')}</div>`}else el.innerHTML=`<div class="v9-gallery-timeline">${list.map(c=>v9CheckinCard(c)).join('')}</div>`;await v9HydrateImages(el)}
  function v9RenderComparePicker(el,list){const opts=list.map(c=>`<option value="${c.id}">${fmtDate(c.date,{day:'numeric',month:'short',year:'numeric'})} — ${esc(displayName(c.workoutName))}</option>`).join('');el.innerHTML=`<div class="v9-compare-picker"><div class="field"><label>Foto Pertama</label><select id="v9CompareA"><option value="">Pilih check-in</option>${opts}</select></div><div class="field"><label>Foto Kedua</label><select id="v9CompareB"><option value="">Pilih check-in</option>${opts}</select></div><div class="field"><label>Pose yang Sama</label><select id="v9ComparePose"><option value="">Pilih dua check-in dahulu</option></select></div><button class="btn primary" style="width:100%" data-v9-run-compare>Tampilkan Perbandingan</button></div><div id="v9CompareResult"></div>`}
  function v9UpdateComparePoses(){const a=state.progressPhotos.find(x=>x.id===document.getElementById('v9CompareA')?.value),b=state.progressPhotos.find(x=>x.id===document.getElementById('v9CompareB')?.value),sel=document.getElementById('v9ComparePose');if(!sel)return;const common=a&&b?(a.photos||[]).filter(x=>(b.photos||[]).some(y=>y.poseId===x.poseId)).map(x=>x.poseId):[];sel.innerHTML=common.length?common.map(id=>`<option value="${id}">${esc(v9Pose(id).label)}</option>`).join(''):'<option value="">Tidak ada pose yang sama</option>'}
  async function v9RunCompare(){const a=state.progressPhotos.find(x=>x.id===document.getElementById('v9CompareA')?.value),b=state.progressPhotos.find(x=>x.id===document.getElementById('v9CompareB')?.value),poseId=document.getElementById('v9ComparePose')?.value,el=document.getElementById('v9CompareResult');if(!a||!b||!poseId)return toast('Pilih dua check-in dengan pose yang sama');const pa=a.photos.find(x=>x.poseId===poseId),pb=b.photos.find(x=>x.poseId===poseId),[sa,sb]=await Promise.all([v9GetPhoto(pa.blobKey),v9GetPhoto(pb.blobKey)]);el.innerHTML=`<div class="v9-compare-result"><div><img src="${sa}"><b>${fmtDate(a.date,{day:'numeric',month:'short',year:'numeric'})}</b></div><div><img src="${sb}"><b>${fmtDate(b.date,{day:'numeric',month:'short',year:'numeric'})}</b></div></div><p class="muted" style="text-align:center">${esc(v9Pose(poseId).label)} · Side by Side</p>`}

  async function v9OpenViewer(checkinId,index=0){v9Viewer={checkinId,index};const c=state.progressPhotos.find(x=>x.id===checkinId);if(!c)return;const p=c.photos[index]||c.photos[0],src=await v9GetPhoto(p.blobKey);openSheet(`<div class="v9-viewer-head"><span>${fmtDate(c.date,{day:'numeric',month:'long',year:'numeric'})}</span><h3>${esc(displayName(c.workoutName))}</h3></div><div class="v9-viewer-photo" id="v9ViewerSwipe"><img src="${src}" alt="${esc(p.poseName)}"><button class="v9-viewer-arrow left" data-v9-viewer-step="-1" ${index===0?'disabled':''}>‹</button><button class="v9-viewer-arrow right" data-v9-viewer-step="1" ${index===c.photos.length-1?'disabled':''}>›</button></div><div class="v9-viewer-caption"><b>${esc(p.poseName)}</b><span>${index+1} dari ${c.photos.length} · ${p.type==='standard'?'Standard Progress':'Workout Pose'}</span><div class="v9-viewer-dots">${c.photos.map((_,i)=>`<i class="${i===index?'active':''}"></i>`).join('')}</div></div><div class="v9-viewer-actions"><button class="btn secondary" data-v9-view-workout="${c.workoutId}">Lihat Workout</button><button class="btn secondary" data-v9-compare-from="${c.id}">Bandingkan</button><button class="btn secondary" data-v9-download-photo="${esc(p.blobKey)}">Unduh Foto</button><button class="btn danger" data-v9-delete-photo="${c.id}" data-photo-id="${p.id}">Hapus Foto</button></div><button class="btn ghost" style="width:100%;margin-top:9px" data-close-sheet>Tutup</button>`,'center')}

  function v9DriveSettings(){openSheet(`<h3>Privasi Foto</h3><p class="sheet-intro">Foto disimpan di IndexedDB pada browser ini. Tidak ada pengiriman ke Google Drive. Data dapat hilang jika data situs dihapus.</p><p>Backup JSON mencakup riwayat workout, bukan file foto. Simpan foto asli secara terpisah.</p><button class="btn primary" data-close-sheet>Tutup</button>`,'center')}

  function v9PhotoBlockForCheckins(list){if(!list.length)return'';return `<div class="v9-day-photo-block"><div class="row"><div><b>Foto Progress</b><span>${list.reduce((a,c)=>a+c.photos.length,0)} foto tersedia</span></div><button class="v9-text-btn" data-v9-view-checkin="${list[0].id}">Lihat Foto</button></div><div class="v9-thumb-row">${list[0].photos.slice(0,3).map(p=>`<span class="v9-photo-thumb"><img data-v9-blob="${p.blobKey}" alt="${esc(p.poseName)}"><em>${esc(p.poseName)}</em></span>`).join('')}</div></div>`}
  function v9EnhanceDaySheet(date){const sheet=document.getElementById('sheet');if(!sheet)return;const list=v9PhotosForDate(date);if(!list.length)return;const actions=sheet.querySelector('.form-actions');if(!actions||sheet.querySelector('.v9-day-photo-block'))return;actions.insertAdjacentHTML('beforebegin',v9PhotoBlockForCheckins(list));v9HydrateImages(sheet);sheet.querySelector('[data-v8-heat-date]')?.classList.add('v9-has-photo')}
  const v9BaseDetailWorkout=detailWorkout;
  detailWorkout=function(id){v9BaseDetailWorkout(id);setTimeout(()=>{const sheet=document.getElementById('sheet'),w=state.workouts.find(x=>x.id===id);if(!sheet||!w)return;const c=v9PhotoForWorkout(id),actions=sheet.querySelector('.form-actions');if(!actions||sheet.querySelector('.v9-workout-photo-section'))return;actions.insertAdjacentHTML('beforebegin',`<div class="v9-workout-photo-section"><div class="row"><div><b>Foto Progress</b><span>${c?c.photos.length+' foto terhubung':'Belum ada foto untuk workout ini'}</span></div>${c?`<button class="v9-text-btn" data-v9-view-checkin="${c.id}">Lihat Semua</button>`:`<button class="v9-text-btn" data-v9-photo-workout="${w.id}">Tambahkan Foto</button>`}</div>${c?`<div class="v9-thumb-row">${c.photos.slice(0,3).map(p=>`<span class="v9-photo-thumb"><img data-v9-blob="${p.blobKey}"><em>${esc(p.poseName)}</em></span>`).join('')}</div>`:''}</div>`);v9HydrateImages(sheet)},0)};

  async function v9PhotoFromRecent(){const w=[...state.workouts].sort((a,b)=>String(b.date+b.finishedAt).localeCompare(String(a.date+a.finishedAt)))[0];if(!w)return toast('Belum ada workout selesai');v9OpenPhotoMode(w.id)}

  document.addEventListener('click',function(e){
    const heat=e.target.closest('[data-v8-heat-date]');if(heat&&!heat.disabled)setTimeout(()=>v9EnhanceDaySheet(heat.dataset.v8HeatDate),0);
    const photoBtn=e.target.closest('[data-v9-photo-workout]');if(photoBtn){document.querySelector('.v9-finish-overlay')?.remove();closeSheet();v9OpenPhotoMode(photoBtn.dataset.v9PhotoWorkout);return}
    if(e.target.closest('[data-v9-finish-skip]')){document.querySelector('.v9-finish-overlay')?.remove();return}
    const mode=e.target.closest('[data-v9-photo-mode]');if(mode){v9StartPhotoSession(mode.dataset.workoutId,mode.dataset.v9PhotoMode);return}
    const custom=e.target.closest('[data-v9-photo-custom]');if(custom){v9CustomPoseSheet(custom.dataset.v9PhotoCustom);return}
    const startCustom=e.target.closest('[data-v9-start-custom]');if(startCustom){const ids=[...document.querySelectorAll('[data-v9-pose-check]:checked')].map(x=>x.value);if(!ids.length)return toast('Pilih minimal satu pose');v9StartPhotoSession(startCustom.dataset.v9StartCustom,'custom',ids);return}
    if(e.target.closest('[data-v9-start-camera]')){v9StartCamera(true);return}
    if(e.target.closest('[data-v9-camera-flip]')){if(v9PhotoSession){v9PhotoSession.facing=v9PhotoSession.facing==='environment'?'user':'environment';v9StartCamera(true)}return}
    if(e.target.closest('[data-v9-camera-timer]')){if(v9PhotoSession){v9PhotoSession.timer=v9PhotoSession.timer===10?5:v9PhotoSession.timer===5?0:10;e.target.textContent=`Timer ${v9PhotoSession.timer}s`}return}
    if(e.target.closest('[data-v9-capture-live]')){v9CaptureLive();return}
    if(e.target.closest('[data-v9-retake]')){v9RenderCapture();return}
    if(e.target.closest('[data-v9-use-photo]')){v9UsePhoto();return}
    if(e.target.closest('[data-v9-save-checkin]')){v9SaveCheckin();return}
    if(e.target.closest('[data-v9-edit-photos]')){v9PhotoSession.captures=[];v9PhotoSession.index=0;v9RenderCapture();return}
    if(e.target.closest('[data-v9-photo-cancel]')){v9StopCamera();v9PhotoSession=null;closeSheet();return}
    if(e.target.closest('[data-v9-open-gallery]')){v9OpenGallery();return}
    if(e.target.closest('[data-v9-photo-recent]')){v9PhotoFromRecent();return}
    const gm=e.target.closest('[data-v9-gallery-mode]');if(gm){v9GalleryMode=gm.dataset.v9GalleryMode;v9RenderGalleryBody();return}
    const gf=e.target.closest('[data-v9-gallery-filter]');if(gf){v9GalleryFilter=gf.dataset.v9GalleryFilter;v9RenderGalleryBody();return}
    const view=e.target.closest('[data-v9-view-checkin]');if(view){v9OpenViewer(view.dataset.v9ViewCheckin,0);return}
    const step=e.target.closest('[data-v9-viewer-step]');if(step){const c=state.progressPhotos.find(x=>x.id===v9Viewer.checkinId);if(c){const i=Math.max(0,Math.min(c.photos.length-1,v9Viewer.index+Number(step.dataset.v9ViewerStep)));v9OpenViewer(c.id,i)}return}
    const vw=e.target.closest('[data-v9-view-workout]');if(vw){closeSheet();detailWorkout(vw.dataset.v9ViewWorkout);return}
    const comp=e.target.closest('[data-v9-compare-from]');if(comp){closeSheet();v9OpenGallery('compare');setTimeout(()=>{const a=document.getElementById('v9CompareA');if(a){a.value=comp.dataset.v9CompareFrom;v9UpdateComparePoses()}},0);return}
    const download=e.target.closest('[data-v9-download-photo]');if(download){v9GetPhoto(download.dataset.v9DownloadPhoto).then(src=>{if(!src)return toast('Foto tidak tersedia');const a=document.createElement('a');a.href=src;a.download='air-gym-progress.'+(src.startsWith('data:image/png')?'png':src.startsWith('data:image/jpeg')?'jpg':'webp');a.click()});return}
    const del=e.target.closest('[data-v9-delete-photo]');if(del){if(confirm('Hapus foto ini?'))deleteProgressPhoto(del.dataset.v9DeletePhoto,del.dataset.photoId).then(()=>{closeSheet();v9OpenGallery()}).catch(()=>toast('Foto belum berhasil dihapus'));return}
    if(e.target.closest('[data-v9-run-compare]')){v9RunCompare();return}
    if(e.target.closest('[data-v9-drive-settings]')){v9DriveSettings();return}
  },true);
  document.addEventListener('change',function(e){if(e.target.id==='v9FileCapture'){v9HandleFile(e.target.files?.[0]);return}if(e.target.id==='v9CompareA'||e.target.id==='v9CompareB'){v9UpdateComparePoses();return}});
  document.addEventListener('input',function(e){if(e.target.id==='v9Opacity'&&v9PhotoSession){v9PhotoSession.opacity=Number(e.target.value)/100;const overlay=document.getElementById('v9PoseOverlay');if(overlay)overlay.style.opacity=v9PhotoSession.opacity}if(e.target.id==='v9GallerySearch'){v9GalleryQuery=e.target.value;v9RenderGalleryBody()}});

  // Make exercise media status explicit and prevent broken image icons.
  const v9BaseExerciseDetail=exerciseDetail;
  exerciseDetail=function(id){const e=exerciseById(id);if(!e)return toast('Panduan latihan tidak ditemukan');v9BaseExerciseDetail(id);setTimeout(()=>{const sheet=document.getElementById('sheet');if(!sheet)return;sheet.querySelectorAll('img').forEach(img=>{img.addEventListener('error',()=>{img.src=e.image||'';img.closest('.v6-animation-box')?.classList.add('v9-media-fallback')},{once:true})})},0)};

  // Refresh final layout.
  renderAll();v9RenderMotivation();v9PruneReport();v9RenderPhotoPreview();v9MarkPhotoHeatmaps();
})();

