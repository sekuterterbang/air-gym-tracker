
(() => {
  if (window.__airGymV19RefinedActions) return;
  window.__airGymV19RefinedActions = true;

  const trashIcon = `
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 7h16M9 7V4.8c0-.44.36-.8.8-.8h4.4c.44 0 .8.36.8.8V7m-8.5 0 .65 12.1c.03.5.44.9.95.9h7.8c.51 0 .92-.4.95-.9L17.5 7M10 11v5m4-5v5"
            stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

  const chevronIcon = `
    <span class="v19-collapse-chevron" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path d="m7 9.5 5 5 5-5"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </span>`;

  const previousRenderer = window.sessionExerciseHTML;
  if (typeof previousRenderer === 'function') {
    window.sessionExerciseHTML = function(we, idx) {
      let html = previousRenderer(we, idx);

      // Remove the instructional swipe copy.
      html = html.replace(
        /<div\b[^>]*class="[^"]*\bv12-swipe-hint\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
        ''
      );

      // Remove “Salin Set Terakhir”.
      html = html.replace(
        /<button\b[^>]*data-repeat-set="[^"]*"[^>]*>[\s\S]*?<\/button>/gi,
        ''
      );

      // Replace the old collapse glyph with a centred shaped chevron.
      html = html.replace(
        /<span\b[^>]*style="[^"]*color\s*:\s*var\(--muted\)[^"]*"[^>]*>\s*⌄\s*<\/span>/i,
        chevronIcon
      );

      // Replace text delete action with a red trash icon and custom handler.
      html = html.replace(
        /<button\b[^>]*data-remove-ex="[^"]*"[^>]*>[\s\S]*?<\/button>/gi,
        `<button type="button"
                 class="v19-delete-exercise"
                 data-v19-delete-ex="${we.id}"
                 aria-label="Hapus ${typeof displayName === 'function' ? esc(displayName(we.name)) : esc(we.name)}"
                 title="Hapus latihan">${trashIcon}</button>`
      );

      return html;
    };
  }

  let modal = null;

  function closeConfirm() {
    if (!modal) return;
    const current = modal;
    modal = null;
    current.classList.remove('show');
    setTimeout(() => current.remove(), 180);
  }

  function removeExercise(weId) {
    if (!state?.active) return;
    const exercise = state.active.exercises.find(item => String(item.id) === String(weId));
    if (!exercise) return;

    const exerciseSetIds = new Set((exercise.sets || []).map(set => String(set.id)));
    if (exerciseSetIds.has(String(state.active.currentSetId))) {
      state.active.currentSetId = null;
      state.active.currentSetStartedAt = null;
    }

    if (typeof restContext !== 'undefined' && restContext &&
        exerciseSetIds.has(String(restContext.setId))) {
      restContext = null;
      if (typeof restTick !== 'undefined') clearInterval(restTick);
      document.getElementById('restBar')?.classList.remove('show');
    }

    state.active.exercises = state.active.exercises.filter(
      item => String(item.id) !== String(weId)
    );

    saveState();
    if (typeof ensureNextSetTimer === 'function') ensureNextSetTimer(true);
    renderSession();
    toast('Latihan dihapus');
  }

  function openConfirm(weId) {
    const exercise = state?.active?.exercises?.find(
      item => String(item.id) === String(weId)
    );
    if (!exercise) return;

    closeConfirm();

    const name = typeof displayName === 'function'
      ? displayName(exercise.name)
      : exercise.name;

    const done = (exercise.sets || []).filter(set => set.done).length;
    const total = (exercise.sets || []).length;

    const wrap = document.createElement('div');
    wrap.className = 'v19-confirm-backdrop';
    wrap.innerHTML = `
      <div class="v19-confirm-card"
           role="dialog"
           aria-modal="true"
           aria-labelledby="v19ConfirmTitle">
        <div class="v19-confirm-icon">${trashIcon}</div>
        <h3 id="v19ConfirmTitle">Hapus latihan ini?</h3>
        <p>
          Latihan dan seluruh set di dalamnya akan dikeluarkan dari workout.
          <span class="v19-confirm-name">${esc(name)}</span>
          ${total ? `<span>${done} dari ${total} set sudah selesai.</span>` : ''}
        </p>
        <div class="v19-confirm-actions">
          <button type="button" class="v19-confirm-cancel" data-v19-cancel-delete>Batal</button>
          <button type="button" class="v19-confirm-delete" data-v19-confirm-delete="${weId}">Hapus</button>
        </div>
      </div>`;

    document.body.appendChild(wrap);
    modal = wrap;
    requestAnimationFrame(() => wrap.classList.add('show'));
    wrap.querySelector('[data-v19-cancel-delete]')?.focus();
  }

  document.addEventListener('click', event => {
    const deleteButton = event.target.closest('[data-v19-delete-ex]');
    if (deleteButton) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      openConfirm(deleteButton.dataset.v19DeleteEx);
      return;
    }

    const confirmButton = event.target.closest('[data-v19-confirm-delete]');
    if (confirmButton) {
      event.preventDefault();
      const id = confirmButton.dataset.v19ConfirmDelete;
      closeConfirm();
      removeExercise(id);
      return;
    }

    if (event.target.closest('[data-v19-cancel-delete]')) {
      event.preventDefault();
      closeConfirm();
      return;
    }

    if (modal && event.target === modal) {
      closeConfirm();
    }
  }, true);

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && modal) closeConfirm();
  });

  if (typeof renderSession === 'function') renderSession();
})();
