
(() => {
  if (window.__airGymV23BuilderActions) return;
  window.__airGymV23BuilderActions = true;
  let guideQuery = '';

  const safeName = exercise => typeof displayName === 'function' ? displayName(exercise?.name || '') : String(exercise?.name || '');
  const safeText = value => typeof esc === 'function' ? esc(value ?? '') : String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));

  function upgradeGuideButtons(root = document) {
    root.querySelectorAll('[data-template-guide]').forEach(button => {
      button.dataset.v23Guide = button.dataset.templateGuide;
      button.dataset.v23GuideReturn = button.dataset.guideReturn || 'add';
      button.removeAttribute('data-template-guide');
      button.removeAttribute('data-guide-return');
    });
  }

  const previousResultsRenderer = renderAddExerciseResults;
  renderAddExerciseResults = function() {
    previousResultsRenderer();
    upgradeGuideButtons(document.getElementById('addExerciseResults') || document);
  };

  const previousDraftRenderer = renderTemplateDraft;
  renderTemplateDraft = function() {
    previousDraftRenderer();
    upgradeGuideButtons(document.getElementById('templateDraftList') || document);
  };

  function rememberBuilderFields() {
    if (!templateDraft) return;
    const name = document.getElementById('templateName');
    const notes = document.getElementById('templateNotes');
    const date = document.getElementById('v21QuickWorkoutDate');
    if (name) templateDraft.name = name.value;
    if (notes) templateDraft.notes = notes.value;
    if (date?.value) templateDraft.workoutDate = date.value;
  }

  function mediaMarkup(exercise) {
    const media = String(exercise?.gif || '');
    const image = String(exercise?.image || '');
    const video = /(?:\.mp4(?:[?#].*)?$|^data:video\/mp4)/i.test(media);
    if (video) {
      return `<video class="v23-guide-video" muted loop autoplay playsinline webkit-playsinline preload="metadata" poster="${safeText(image)}"><source src="${safeText(media)}" type="video/mp4"></video><img class="v23-guide-fallback" src="${safeText(image)}" alt="Posisi ${safeText(safeName(exercise))}">`;
    }
    return `<img src="${safeText(media || image)}" alt="Panduan ${safeText(safeName(exercise))}">`;
  }

  function openBuilderGuide(id) {
    const exercise = exerciseById(id);
    if (!exercise) return toast('Panduan latihan tidak ditemukan');
    rememberBuilderFields();
    guideQuery = document.getElementById('addExerciseSearch')?.value || '';
    const steps = Array.isArray(exercise.steps) ? exercise.steps : (Array.isArray(exercise.instructions) ? exercise.instructions : []);
    const already = !!templateDraft?.exercises?.some(item => String(item.exerciseId) === String(id));
    openSheet(`
      <div class="v23-guide-head">
        <img src="${safeText(exercise.image || '')}" alt="${safeText(safeName(exercise))}">
        <div><h3>${safeText(safeName(exercise))}</h3><div class="v23-guide-meta"><span class="meta-tag">${safeText(catMap[exercise.body_part] || displayName(exercise.body_part || ''))}</span><span class="meta-tag">${safeText(displayName(exercise.equipment || ''))}</span>${exercise.target ? `<span class="meta-tag">Target: ${safeText(displayName(exercise.target))}</span>` : ''}</div></div>
      </div>
      <div class="v23-guide-media">${mediaMarkup(exercise)}</div>
      <div class="v23-guide-controls"><span data-v23-media-status>Animasi sedang disiapkan…</span><button type="button" data-v23-toggle-media>Jeda</button></div>
      <div class="v23-guide-steps">${steps.length ? steps.map((step,index) => `<div class="v23-guide-step"><b>${index+1}</b><p>${safeText(step)}</p></div>`).join('') : '<div class="muted">Langkah gerakan belum tersedia pada dataset.</div>'}</div>
      <div class="v23-guide-actions"><button class="btn ghost" data-v23-guide-back>Kembali</button><button class="btn primary" data-v23-guide-add="${safeText(id)}">${already ? '＋ Tambahkan Lagi' : '＋ Tambahkan'}</button></div>
      ${exercise.attribution ? `<div class="muted" style="margin-top:9px;font-size:8px">${safeText(exercise.attribution)}</div>` : ''}
    `,'center');
    document.getElementById('sheet')?.classList.add('v6-planner-sheet');
    requestAnimationFrame(initGuideMedia);
  }

  function initGuideMedia() {
    const media = document.querySelector('#sheet .v23-guide-media');
    const video = media?.querySelector('.v23-guide-video');
    const status = document.querySelector('#sheet [data-v23-media-status]');
    const toggle = document.querySelector('#sheet [data-v23-toggle-media]');
    if (!video) {
      if (status) status.textContent = 'Video tidak disertakan pada edisi publik; gunakan panduan langkah.';
      if (toggle) toggle.style.display = 'none';
      return;
    }
    const ready = () => {
      media?.classList.remove('failed');
      if (status) status.textContent = 'Animasi aktif · bergerak dan berulang otomatis.';
      video.play().catch(() => { if (status) status.textContent = 'Animasi siap · ketuk Putar.'; if (toggle) toggle.textContent = 'Putar'; });
    };
    const fail = () => {
      media?.classList.add('failed');
      if (status) status.textContent = 'Video gagal dimuat · gambar posisi ditampilkan.';
      if (toggle) toggle.style.display = 'none';
    };
    video.addEventListener('loadeddata', ready, {once:true});
    video.addEventListener('canplay', ready, {once:true});
    video.addEventListener('error', fail, {once:true});
    if (video.readyState >= 2) ready(); else { try { video.load(); } catch (_) {} }
  }

  function returnToExercisePicker() {
    closeSheet();
    templateAddExerciseSheet();
    requestAnimationFrame(() => {
      const input = document.getElementById('addExerciseSearch');
      if (input) input.value = guideQuery;
      renderAddExerciseResults();
    });
  }

  function addFromPicker(id, button) {
    if (!templateDraft) return toast('Workout Builder tidak aktif');
    button?.classList.add('v23-added-state');
    button?.setAttribute('disabled','');
    rememberBuilderFields();
    addExerciseToTemplate(id);
    addExerciseContext = 'session';
  }

  document.addEventListener('click', event => {
    const pickerAdd = event.target.closest('#addExerciseResults [data-add-exercise-id]');
    if (pickerAdd && templateDraft) {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      addFromPicker(pickerAdd.dataset.addExerciseId, pickerAdd);
      return;
    }
    const guide = event.target.closest('[data-v23-guide]');
    if (guide) {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      openBuilderGuide(guide.dataset.v23Guide);
      return;
    }
    const back = event.target.closest('[data-v23-guide-back]');
    if (back) {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      returnToExercisePicker();
      return;
    }
    const add = event.target.closest('[data-v23-guide-add]');
    if (add) {
      event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
      addFromPicker(add.dataset.v23GuideAdd, add);
      return;
    }
    const toggle = event.target.closest('[data-v23-toggle-media]');
    if (toggle) {
      event.preventDefault();
      const video = document.querySelector('#sheet .v23-guide-video');
      if (!video) return;
      if (video.paused) { video.play().catch(() => {}); toggle.textContent = 'Jeda'; }
      else { video.pause(); toggle.textContent = 'Putar'; }
    }
  }, true);

  upgradeGuideButtons();
})();
