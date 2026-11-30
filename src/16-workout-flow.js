
(() => {
  if (window.__airGymV21WorkoutFlow) return;
  window.__airGymV21WorkoutFlow = true;

  let v21QuickWorkoutMode = false;
  let v21StartDate = isoDate(new Date());
  let v21RoutineLaunchMode = false;

  const templateArt = `
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <rect x="17" y="21" width="70" height="78" rx="17" fill="#fff" stroke="#8EC7FF" stroke-width="2"/>
      <rect x="31" y="36" width="43" height="9" rx="4.5" fill="#DDEFFF"/>
      <rect x="31" y="53" width="35" height="7" rx="3.5" fill="#EAF4FF"/>
      <rect x="31" y="67" width="42" height="7" rx="3.5" fill="#EAF4FF"/>
      <rect x="31" y="81" width="29" height="7" rx="3.5" fill="#EAF4FF"/>
      <rect x="48" y="15" width="70" height="78" rx="17" fill="#F8FCFF" stroke="#0A84FF" stroke-width="2.4"/>
      <rect x="62" y="30" width="42" height="10" rx="5" fill="#0A84FF"/>
      <circle cx="68" cy="56" r="5" fill="#7DBDFF"/>
      <rect x="79" y="52" width="25" height="8" rx="4" fill="#D7EBFF"/>
      <circle cx="68" cy="73" r="5" fill="#7DBDFF"/>
      <rect x="79" y="69" width="21" height="8" rx="4" fill="#D7EBFF"/>
      <path d="M88 84h18" stroke="#0A84FF" stroke-width="3" stroke-linecap="round"/>
      <path d="m101 79 5 5-5 5" stroke="#0A84FF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const blankArt = `
    <svg viewBox="0 0 120 120" fill="none" aria-hidden="true">
      <rect x="19" y="18" width="82" height="84" rx="22" fill="#fff" stroke="#B9C8D9" stroke-width="2"/>
      <rect x="34" y="34" width="52" height="9" rx="4.5" fill="#E6EDF5"/>
      <rect x="34" y="54" width="36" height="7" rx="3.5" fill="#EDF2F7"/>
      <rect x="34" y="68" width="44" height="7" rx="3.5" fill="#EDF2F7"/>
      <circle cx="87" cy="82" r="21" fill="#0A84FF"/>
      <path d="M87 72v20M77 82h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="M31 88h27" stroke="#C9D5E2" stroke-width="3" stroke-linecap="round"/>
    </svg>`;

  function v21RememberQuickFields() {
    if (!v21QuickWorkoutMode || !templateDraft) return;
    const name = document.getElementById('templateName');
    const notes = document.getElementById('templateNotes');
    const date = document.getElementById('v21QuickWorkoutDate');
    if (name) templateDraft.name = name.value;
    if (notes) templateDraft.notes = notes.value;
    if (date?.value) templateDraft.workoutDate = date.value;
  }

  function v21EnsureBuilderView() {
    let view = document.getElementById('templateView');
    if (view) return view;
    const main = document.querySelector('.app main');
    if (!main) throw new Error('Container utama aplikasi tidak ditemukan');
    view = document.createElement('section');
    view.id = 'templateView';
    view.className = 'view';
    main.appendChild(view);
    return view;
  }

  function v21QuickSetsForStart(exercise) {
    return Array.isArray(exercise?.sets) && exercise.sets.length
      ? exercise.sets
      : [{weight:'',reps:''},{weight:'',reps:''},{weight:'',reps:''}];
  }

  function v21StartFlow(date = isoDate(new Date())) {
    v21StartDate = date || isoDate(new Date());
    v21RoutineLaunchMode = false;

    openSheet(`
      <div class="v21-start-flow">
        <div class="v21-start-head">
          <div>
            <h3>Mulai Workout</h3>
            <p>Pilih cara memulai sesi. Keduanya tetap memakai rekomendasi dari riwayat latihanmu.</p>
          </div>
          <button class="v21-start-close" data-close-sheet aria-label="Tutup">×</button>
        </div>

        <div class="v21-choice-grid">
          <button type="button" class="v21-start-choice primary" data-v21-start-template>
            <div class="v21-choice-copy">
              <small>Lebih cepat</small>
              <h4>Mulai dari Rutinitas</h4>
              <p>Pilih Push Day, Pull Day, Leg Day, atau template lain yang sudah kamu susun.</p>
              <div class="v21-choice-link">Buka semua rutinitas <span>›</span></div>
            </div>
            <div class="v21-choice-art">${templateArt}</div>
          </button>

          <button type="button" class="v21-start-choice" data-v21-start-blank>
            <div class="v21-choice-copy">
              <small>Sesi fleksibel</small>
              <h4>Mulai dari Kosong</h4>
              <p>Susun latihan, set, beban, dan repetisi khusus untuk sesi ini tanpa menyimpan template baru.</p>
              <div class="v21-choice-link">Susun workout <span>›</span></div>
            </div>
            <div class="v21-choice-art">${blankArt}</div>
          </button>
        </div>

        <div class="v21-start-note">
          <i>i</i>
          <span>Workout kosong tetap masuk ke riwayat setelah selesai. Yang tidak disimpan hanyalah susunannya sebagai rutinitas.</span>
        </div>
      </div>
    `, 'center');
  }

  // Replace the previous dense start form with two clear choices.
  startWorkoutSheet = v21StartFlow;

  function v21DecorateRoutinePage() {
    const view = document.getElementById('routinesView');
    if (!view || !v21RoutineLaunchMode) return;

    view.querySelector('.v21-routine-launchbar')?.remove();
    const bar = document.createElement('div');
    bar.className = 'v21-routine-launchbar';
    bar.innerHTML = `
      <button type="button" data-v21-back-start aria-label="Kembali">‹</button>
      <div>
        <b>Pilih Rutinitas</b>
        <span>Tekan “Mulai Rutinitas” pada template yang ingin digunakan hari ini.</span>
      </div>`;
    view.prepend(bar);
    document.querySelectorAll('.navbtn').forEach(btn => btn.classList.remove('active'));
    document.querySelector('.navbtn[data-view="session"]')?.classList.add('active');
  }

  function v21OpenRoutinePicker() {
    closeSheet();
    v21QuickWorkoutMode = false;
    v21RoutineLaunchMode = true;
    setView('routines');
    if (typeof v7RenderRoutines === 'function') v7RenderRoutines();
    requestAnimationFrame(v21DecorateRoutinePage);
  }

  function v21QuickSummary() {
    const exercises = templateDraft?.exercises || [];
    const count = exercises.length;
    const setCount = exercises.reduce((total, exercise) => {
      return total + (Array.isArray(exercise.sets) ? exercise.sets.length : 0);
    }, 0);
    const minutes = count ? Math.max(12, Math.round((setCount * 1.35) + (count * 2.5))) : 0;
    return {
      name: displayName(templateDraft?.name || 'Workout'),
      meta: count ? `${count} latihan · ${setCount} set · ±${minutes} menit` : 'Belum ada latihan'
    };
  }

  function v21RenderQuickBuilder() {
    if (!v21QuickWorkoutMode || !templateDraft) return;

    const view = v21EnsureBuilderView();
    const summary = v21QuickSummary();
    const date = templateDraft.workoutDate || v21StartDate || isoDate(new Date());

    view.innerHTML = `
      <div class="v12-template-page v21-quick-builder">
        <div class="v12-template-pagebar">
          <button class="v12-template-back" data-v21-quick-cancel aria-label="Kembali">‹</button>
          <div class="v12-template-heading">
            <small>Workout Builder</small>
            <h2>Workout Kosong</h2>
          </div>
          <button class="v21-quick-start" data-v21-start-quick>Mulai</button>
        </div>

        <div class="v21-not-saved-note">
          <i>i</i>
          <span>Susunan ini hanya dipakai untuk workout sekarang dan tidak ditambahkan ke daftar rutinitas.</span>
        </div>

        <div class="v12-template-form">
          <div class="field">
            <label>Nama Workout</label>
            <input class="template-name" id="templateName"
                   value="${esc(templateDraft.name || 'Workout')}"
                   placeholder="Contoh: Upper Body atau Sesi Bebas">
          </div>

          <div class="field v21-quick-builder-date">
            <label>Tanggal Workout</label>
            <input id="v21QuickWorkoutDate" type="date" value="${esc(date)}">
          </div>

          <div class="field">
            <label>Catatan (Opsional)</label>
            <input id="templateNotes"
                   value="${esc(templateDraft.notes || '')}"
                   placeholder="Contoh: Fokus upper chest dan triceps">
          </div>
        </div>

        <div class="v12-template-summary v21-quick-summary">
          <span class="v12-summary-icon">＋</span>
          <div class="v12-summary-copy">
            <small>Preview Workout</small>
            <b id="v12TemplateSummaryName">${esc(summary.name)}</b>
            <span id="v12TemplateSummaryMeta">${esc(summary.meta)}</span>
          </div>
        </div>

        <button class="v12-add-exercise-page" data-template-add-exercise>＋ Tambah Latihan</button>

        <div class="v12-builder-section-title">
          <h3>Susunan Latihan</h3>
          <span>Bisa diedit sebelum dimulai</span>
        </div>

        <div class="v12-template-list" id="templateDraftList"></div>

        <div class="v21-quick-footer">
          <button class="btn ghost" data-v21-quick-cancel>Batal</button>
          <button class="btn primary" data-v21-start-quick>Mulai Workout</button>
        </div>
      </div>`;

    setView('template');
    renderTemplateDraft();
  }

  function v21OpenQuickBuilder(date = v21StartDate) {
    closeSheet();
    v21RoutineLaunchMode = false;
    v21QuickWorkoutMode = true;
    templateEditId = null;
    templateDraft = {
      id: uid(),
      name: 'Workout',
      notes: '',
      workoutDate: date || isoDate(new Date()),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      exercises: []
    };
    try {
      v21RenderQuickBuilder();
    } catch (error) {
      console.error('Workout Builder gagal dibuka:', error);
      v21QuickWorkoutMode = false;
      templateDraft = null;
      templateEditId = null;
      setView('session');
      toast('Workout Builder gagal dibuka. Coba muat ulang aplikasi.');
    }
  }

  const baseTemplateEditorSheet = templateEditorSheet;
  templateEditorSheet = function(id = null, preserve = false) {
    if (v21QuickWorkoutMode) {
      if (preserve) v21RememberQuickFields();
      closeSheet();
      v21RenderQuickBuilder();
      return;
    }
    return baseTemplateEditorSheet(id, preserve);
  };

  const baseTemplateAddExerciseSheet = templateAddExerciseSheet;
  templateAddExerciseSheet = function() {
    if (!v21QuickWorkoutMode) return baseTemplateAddExerciseSheet();

    closeSheet();
    if (!templateDraft) return;
    v21RememberQuickFields();
    addExerciseContext = 'template';

    const view = v21EnsureBuilderView();
    view.innerHTML = `
      <div class="v12-template-page v12-library-page">
        <div class="v12-library-head">
          <button class="v12-template-back" data-template-back-editor aria-label="Kembali ke workout">‹</button>
          <div>
            <small>Workout Builder</small>
            <h2>Tambah Latihan</h2>
          </div>
        </div>

        <div class="v12-library-tip">
          <span>▶</span>
          <div>
            <b>Cek gerakannya sebelum menambahkan.</b><br>
            Panduan menampilkan animasi dan langkah latihan dari dataset.
          </div>
        </div>

        <div class="search">
          <span class="search-icon">⌕</span>
          <input id="addExerciseSearch" placeholder="Cari latihan atau otot…" autocomplete="off">
        </div>

        <div class="chips" style="margin-top:12px">
          ${['Back','Chest','Shoulders','Arms','Legs','Waist']
            .map(x => `<button class="chip" data-add-query="${x}">${x}</button>`)
            .join('')}
        </div>

        <div class="exercise-list" id="addExerciseResults"></div>
      </div>`;

    setView('template');
    renderAddExerciseResults();
  };

  function v21StartQuickWorkout() {
    if (!v21QuickWorkoutMode || !templateDraft) return;
    v21RememberQuickFields();

    const name = displayName(String(templateDraft.name || '').trim() || 'Workout');
    const date = templateDraft.workoutDate || isoDate(new Date());
    const exercises = templateDraft.exercises || [];

    if (!exercises.length) {
      toast('Tambahkan minimal satu latihan');
      return;
    }

    state.active = {
      id: uid(),
      name,
      date,
      startedAt: Date.now(),
      notes: String(templateDraft.notes || '').trim(),
      quickWorkout: true,
      exercises: exercises.map(x => ({
        id: uid(),
        exerciseId: x.exerciseId,
        name: displayName(x.name),
        restSec: x.restSec || state.settings.setRest,
        repMin: Number(x.repMin) || 8,
        repMax: Number(x.repMax) || 12,
        sets: v21QuickSetsForStart(x).map(s => ({
          id: uid(),
          weight: s.weight ?? '',
          reps: s.reps ?? '',
          done: false,
          type: s.type || 'normal',
          durationSec: null,
          restPlannedSec: null,
          restActualSec: null,
          restType: null
        }))
      })),
      currentSetId: null,
      currentSetStartedAt: null
    };

    v21QuickWorkoutMode = false;
    templateDraft = null;
    templateEditId = null;
    saveState();
    closeSheet();
    setView('session');
    ensureNextSetTimer(true);
    renderSession();
    toast(`${name} dimulai`);
  }

  function v21CancelQuickBuilder() {
    v21RememberQuickFields();
    const hasWork = !!templateDraft?.exercises?.length ||
      String(templateDraft?.name || '').trim() !== 'Workout' ||
      !!String(templateDraft?.notes || '').trim();

    if (!hasWork) {
      v21QuickWorkoutMode = false;
      templateDraft = null;
      templateEditId = null;
      setView('session');
      v21StartFlow(v21StartDate);
      return;
    }

    openSheet(`
      <div class="v11-cancel-card">
        <div class="v11-cancel-icon">‹</div>
        <h3>Keluar dari workout builder?</h3>
        <p>Susunan workout yang belum dimulai akan dibuang karena sesi ini tidak disimpan sebagai rutinitas.</p>
        <div class="v11-cancel-actions">
          <button class="btn primary" data-v21-continue-quick>Lanjut Menyusun</button>
          <button class="btn danger-outline" data-v21-discard-quick>Buang Susunan</button>
        </div>
      </div>`, 'center');
  }

  // Preserve a selected calendar date when a routine is launched.
  const baseStartTemplate = startTemplate;
  startTemplate = function(id) {
    const launchDate = v21RoutineLaunchMode ? v21StartDate : null;
    v21RoutineLaunchMode = false;
    baseStartTemplate(id);
    if (launchDate && state.active) {
      state.active.date = launchDate;
      saveState();
      renderSession();
    }
  };

  // Guide text changes only while the temporary workout builder is active.
  const guideRoot = document.getElementById('sheetContent');
  if (guideRoot && 'MutationObserver' in window) {
    new MutationObserver(() => {
      if (!v21QuickWorkoutMode) return;
      guideRoot.querySelectorAll('.ag-template-guide-context').forEach(ctx => {
        ctx.innerHTML = '<b>Gerakannya sudah cocok?</b><br>Tambahkan latihan ini ke workout yang sedang kamu susun.';
      });
      guideRoot.querySelectorAll('[data-template-guide-add]').forEach(btn => {
        btn.textContent = '＋ Tambahkan ke Workout';
      });
    }).observe(guideRoot, { childList:true, subtree:true });
  }

  document.addEventListener('click', event => {
    const templateChoice = event.target.closest('[data-v21-start-template]');
    if (templateChoice) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      v21OpenRoutinePicker();
      return;
    }

    const blankChoice = event.target.closest('[data-v21-start-blank]');
    if (blankChoice) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      v21OpenQuickBuilder(v21StartDate);
      return;
    }

    if (event.target.closest('[data-v21-back-start]')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      v21RoutineLaunchMode = false;
      setView('session');
      v21StartFlow(v21StartDate);
      return;
    }

    if (event.target.closest('[data-v21-start-quick]')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      v21StartQuickWorkout();
      return;
    }

    if (event.target.closest('[data-v21-quick-cancel]')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      v21CancelQuickBuilder();
      return;
    }

    if (event.target.closest('[data-v21-continue-quick]')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      closeSheet();
      v21RenderQuickBuilder();
      return;
    }

    if (event.target.closest('[data-v21-discard-quick]')) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      closeSheet();
      v21QuickWorkoutMode = false;
      templateDraft = null;
      templateEditId = null;
      setView('session');
      v21StartFlow(v21StartDate);
      return;
    }

  }, true);

  document.addEventListener('input', event => {
    if (!v21QuickWorkoutMode || !templateDraft) return;
    if (event.target.id === 'v21QuickWorkoutDate') {
      templateDraft.workoutDate = event.target.value;
    }
  });

  // Re-apply the contextual bar after general renders.
  const baseRenderAllV21 = renderAll;
  renderAll = function() {
    baseRenderAllV21();
    if (v21RoutineLaunchMode) requestAnimationFrame(v21DecorateRoutinePage);
  };
})();
