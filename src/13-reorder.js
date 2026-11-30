
(() => {
  if (window.__airGymV18DragReorder) return;
  window.__airGymV18DragReorder = true;

  const escSafe = value => {
    if (typeof window.esc === 'function') return window.esc(value);
    return String(value ?? '').replace(/[&<>"']/g, ch => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'
    })[ch]);
  };

  window.reorderSessionHTML = function() {
    const exercises = state?.active?.exercises || [];
    return `
      <div class="card reorder-panel v18-reorder-panel">
        <div class="reorder-toolbar v18-reorder-toolbar">
          <div>
            <b>Atur Urutan Latihan</b>
            <div class="muted">Tahan ikon ☰, geser latihan, lalu lepaskan.</div>
          </div>
          <button class="btn small primary" data-reorder-done>Selesai</button>
        </div>

        <div class="reorder-list v18-reorder-list" data-v18-reorder-list>
          ${exercises.map(we => `
            <div class="reorder-row v18-reorder-row"
                 data-v18-reorder-row
                 data-v18-we="${escSafe(we.id)}">
              <button class="v18-reorder-handle"
                      type="button"
                      data-v18-reorder-handle
                      aria-label="Tahan dan geser ${escSafe(
                        typeof window.displayName === 'function'
                          ? window.displayName(we.name)
                          : we.name
                      )}">☰</button>
              <b>${escSafe(
                typeof window.displayName === 'function'
                  ? window.displayName(we.name)
                  : we.name
              )}</b>
            </div>
          `).join('')}
        </div>
      </div>`;
  };

  let drag = null;
  let holdTimer = null;
  let pending = null;

  const clearHold = () => {
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = null;
    pending = null;
  };

  const saveOrder = list => {
    if (!state?.active) return;
    const ids = [...list.querySelectorAll('[data-v18-reorder-row]')]
      .map(row => row.dataset.v18We);

    const map = new Map(state.active.exercises.map(ex => [String(ex.id), ex]));
    const ordered = ids.map(id => map.get(String(id))).filter(Boolean);

    if (ordered.length === state.active.exercises.length) {
      state.active.exercises = ordered;
      if (typeof window.saveState === 'function') window.saveState();
    }
  };

  const startDrag = (row, list, pointerId, clientY) => {
    if (!row?.isConnected || !list?.isConnected || drag) return;

    const rect = row.getBoundingClientRect();
    const placeholder = document.createElement('div');
    placeholder.className = 'v18-reorder-placeholder';
    placeholder.style.height = `${rect.height}px`;
    row.parentNode.insertBefore(placeholder, row);

    document.body.appendChild(row);
    row.classList.add('v18-dragging');
    list.classList.add('v18-is-dragging');

    Object.assign(row.style, {
      width: `${rect.width}px`,
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      height: `${rect.height}px`
    });

    drag = {
      row,
      list,
      placeholder,
      pointerId,
      offsetY: clientY - rect.top,
      lastY: clientY
    };

    if (navigator.vibrate) navigator.vibrate(12);
  };

  const moveDrag = clientY => {
    if (!drag) return;
    drag.lastY = clientY;

    const maxTop = window.innerHeight - drag.row.offsetHeight - 8;
    const top = Math.max(8, Math.min(clientY - drag.offsetY, maxTop));
    drag.row.style.top = `${top}px`;

    const rows = [...drag.list.querySelectorAll('[data-v18-reorder-row]')];
    let inserted = false;

    for (const candidate of rows) {
      const rect = candidate.getBoundingClientRect();
      if (clientY < rect.top + rect.height / 2) {
        if (drag.placeholder.nextSibling !== candidate) {
          drag.list.insertBefore(drag.placeholder, candidate);
          if (navigator.vibrate) navigator.vibrate(5);
        }
        inserted = true;
        break;
      }
    }

    if (!inserted && drag.list.lastElementChild !== drag.placeholder) {
      drag.list.appendChild(drag.placeholder);
      if (navigator.vibrate) navigator.vibrate(5);
    }

    const edge = 88;
    if (clientY < edge) {
      window.scrollBy({ top: -10, behavior: 'auto' });
    } else if (clientY > window.innerHeight - edge) {
      window.scrollBy({ top: 10, behavior: 'auto' });
    }
  };

  const finishDrag = cancelled => {
    if (!drag) return;
    const { row, list, placeholder } = drag;

    if (!cancelled) {
      list.insertBefore(row, placeholder);
    } else {
      list.insertBefore(row, placeholder);
    }
    placeholder.remove();

    row.classList.remove('v18-dragging');
    row.removeAttribute('style');
    list.classList.remove('v18-is-dragging');

    if (!cancelled) {
      saveOrder(list);
      row.classList.add('v18-drop-settle');
      setTimeout(() => row.classList.remove('v18-drop-settle'), 280);
    }

    drag = null;
  };

  document.addEventListener('pointerdown', event => {
    const handle = event.target.closest('[data-v18-reorder-handle]');
    if (!handle) return;

    const row = handle.closest('[data-v18-reorder-row]');
    const list = handle.closest('[data-v18-reorder-list]');
    if (!row || !list) return;

    event.preventDefault();
    event.stopPropagation();

    pending = {
      row,
      list,
      pointerId: event.pointerId,
      clientY: event.clientY
    };

    holdTimer = setTimeout(() => {
      if (!pending) return;
      startDrag(
        pending.row,
        pending.list,
        pending.pointerId,
        pending.clientY
      );
      holdTimer = null;
      pending = null;
    }, event.pointerType === 'mouse' ? 80 : 170);
  }, { passive:false });

  document.addEventListener('pointermove', event => {
    if (drag && event.pointerId === drag.pointerId) {
      event.preventDefault();
      moveDrag(event.clientY);
      return;
    }

    if (pending && event.pointerId === pending.pointerId) {
      pending.clientY = event.clientY;
    }
  }, { passive:false });

  document.addEventListener('pointerup', event => {
    if (drag && event.pointerId === drag.pointerId) {
      event.preventDefault();
      finishDrag(false);
      return;
    }
    clearHold();
  }, { passive:false });

  document.addEventListener('pointercancel', event => {
    if (drag && event.pointerId === drag.pointerId) {
      finishDrag(true);
      return;
    }
    clearHold();
  });

  window.addEventListener('blur', () => {
    clearHold();
    if (drag) finishDrag(true);
  });

  // Refresh the currently open reorder page when this patch loads.
  if (typeof window.renderSession === 'function') {
    window.renderSession();
  }
})();
