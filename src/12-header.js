
(() => {
  const applyV17Patch = () => {
    if (typeof window.sessionExerciseHTML !== 'function' || window.__airGymV17Patched) return;
    window.__airGymV17Patched = true;

    const previousRenderer = window.sessionExerciseHTML;
    window.sessionExerciseHTML = function(we, idx) {
      let html = previousRenderer(we, idx);

      // Pengurutan latihan hanya dilakukan melalui tombol “Atur Urutan” di header workout.
      html = html.replace(
        /<button\b[^>]*class="[^"]*\breorder-trigger\b[^"]*"[^>]*>[\s\S]*?<\/button>/gi,
        ''
      );

      // Previous per set tetap tersedia di tabel; ringkasan panjang di bawah judul dihilangkan.
      html = html.replace(
        /<div\b[^>]*class="[^"]*\bprev-performance\b[^"]*"[^>]*>[\s\S]*?<\/div>/gi,
        ''
      );

      return html;
    };

    if (typeof window.renderSession === 'function') {
      window.renderSession();
    }
  };

  applyV17Patch();
  requestAnimationFrame(applyV17Patch);
  setTimeout(applyV17Patch, 50);
})();
