
(function(){
  let guideReturnMode='add';
  let guideSearchQuery='';

  const baseRenderAddExerciseResults=renderAddExerciseResults;
  const baseRenderTemplateDraft=renderTemplateDraft;

  templateAddExerciseSheet=function(){
    if(!templateDraft)return;
    addExerciseContext='template';
    openSheet(`<h3>Tambah ke Rutinitas</h3><p class="sheet-intro">Pilih latihan untuk template-mu. Kamu bisa membuka panduan terlebih dahulu sebelum menambahkannya.</p><div class="ag-template-guide-tip"><span class="ag-tip-icon">▶</span><div><b>Cek gerakannya sebelum memilih</b>Tekan <strong>Panduan</strong> untuk melihat GIF gerakan dan langkah pelaksanaan satu per satu. Setelah yakin, tekan <strong>Tambah</strong>.</div></div><div class="search"><span class="search-icon">⌕</span><input id="addExerciseSearch" placeholder="Cari latihan atau otot…" autocomplete="off"></div><div class="chips" style="margin-top:12px">${['Back','Chest','Shoulders','Arms','Legs','Waist'].map(x=>`<button class="chip" data-add-query="${x}">${x}</button>`).join('')}</div><div class="exercise-list" id="addExerciseResults"></div><button class="btn ghost" style="width:100%;margin-top:12px" data-template-back-editor>Kembali ke Rutinitas</button>`);
    renderAddExerciseResults();
  };

  renderAddExerciseResults=function(){
    if(addExerciseContext!=='template')return baseRenderAddExerciseResults();
    const results=document.getElementById('addExerciseResults');
    if(!results)return;
    const q=document.getElementById('addExerciseSearch')?.value||'';
    const fav=new Set(state.favorites),recent=new Set(state.recent.slice(0,15));
    const list=EXERCISES.filter(e=>exerciseMatches(e,q)).sort((a,b)=>{
      const score=exerciseScore(b,q)-exerciseScore(a,q);if(score)return score;
      return((fav.has(b.id)?3:0)+(recent.has(b.id)?1:0))-((fav.has(a.id)?3:0)+(recent.has(a.id)?1:0));
    }).slice(0,50);
    results.innerHTML=list.map(e=>`<article class="ag-template-pick"><button class="ag-template-pick-main" data-template-guide="${e.id}" data-guide-return="add" aria-label="Buka panduan ${esc(displayName(e.name))}"><img class="thumb" src="${e.image||''}" alt="${esc(displayName(e.name))}"><div class="info"><h4>${esc(displayName(e.name))}</h4><div class="exercise-meta"><span class="meta-tag">${esc(catMap[e.body_part]||displayName(e.body_part||''))}</span><span class="meta-tag">${esc(displayName(e.equipment||''))}</span>${e.target?`<span class="meta-tag">Target: ${esc(displayName(e.target))}</span>`:''}</div></div></button><div class="ag-template-pick-actions"><button class="ag-guide-button" data-template-guide="${e.id}" data-guide-return="add">▶ Panduan</button><button class="ag-add-button" data-add-exercise-id="${e.id}">＋ Tambah</button></div></article>`).join('')||'<div class="card empty">Tidak ada hasil. Coba nama otot, alat, atau kata yang lebih sederhana.</div>';
  };

  renderTemplateDraft=function(){
    baseRenderTemplateDraft();
    if(!templateDraft)return;
    document.querySelectorAll('#templateDraftList .template-draft-row').forEach((row,index)=>{
      const x=templateDraft.exercises[index],copy=row.querySelector('.template-draft-copy');
      if(!x||!copy||copy.querySelector('[data-template-guide]'))return;
      copy.insertAdjacentHTML('beforeend',`<div class="ag-draft-guide-row"><button class="ag-draft-guide" data-template-guide="${x.exerciseId}" data-guide-return="editor">▶ Panduan Gerakan</button></div>`);
    });
  };

  function rememberEditorFields(){
    const name=document.getElementById('templateName'),notes=document.getElementById('templateNotes');
    if(name&&templateDraft)templateDraft.name=name.value;
    if(notes&&templateDraft)templateDraft.notes=notes.value;
  }

  function openTemplateGuide(id,returnMode='add'){
    const exercise=exerciseById(id);if(!exercise)return toast('Panduan latihan tidak ditemukan');
    rememberEditorFields();
    guideReturnMode=returnMode;
    guideSearchQuery=document.getElementById('addExerciseSearch')?.value||guideSearchQuery||'';
    exerciseDetail(id);
    const sheet=document.getElementById('sheet'),content=document.getElementById('sheetContent');
    if(!sheet||!content)return;
    sheet.classList.add('v6-planner-sheet');
    content.querySelectorAll('[data-add-exercise-id],[data-close-sheet]').forEach(node=>node.remove());
    const already=templateDraft?.exercises?.some(x=>x.exerciseId===id);
    const attribution=[...content.children].find(x=>x.classList?.contains('muted')&&String(x.textContent||'').trim().length<180);
    const footer=document.createElement('div');footer.className='ag-template-guide-footer';
    footer.innerHTML=`<div class="ag-template-guide-context"><b>Panduan Rutinitas</b><br>Lihat animasi dan baca setiap langkah. Panduan ini tidak memulai workout dan tidak mengubah timer sesi yang sedang berjalan.</div><div class="ag-guide-footer-actions"><button class="btn ghost" data-template-guide-back>Kembali</button><button class="btn primary" data-template-guide-add="${id}">${already?'＋ Tambahkan Lagi':'＋ Tambahkan ke Rutinitas'}</button></div>`;
    if(attribution)content.insertBefore(footer,attribution);else content.appendChild(footer);
  }

  function backFromTemplateGuide(){
    if(guideReturnMode==='editor'){
      templateEditorSheet(templateEditId,true);
      return;
    }
    templateAddExerciseSheet();
    requestAnimationFrame(()=>{
      const input=document.getElementById('addExerciseSearch');
      if(input){input.value=guideSearchQuery;renderAddExerciseResults();if(guideSearchQuery)input.focus()}
    });
  }

  document.addEventListener('click',function(e){
    const guide=e.target.closest('[data-template-guide]');
    if(guide){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();openTemplateGuide(guide.dataset.templateGuide,guide.dataset.guideReturn||'add');return}
    const back=e.target.closest('[data-template-guide-back]');
    if(back){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();backFromTemplateGuide();return}
    const add=e.target.closest('[data-template-guide-add]');
    if(add){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();addExerciseToTemplate(add.dataset.templateGuideAdd);return}
  },true);
})();
