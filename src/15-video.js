
(() => {
  if (window.__airGymV20GuideFix) return;
  window.__airGymV20GuideFix = true;

  function setStatus(status, text, error = false) {
    if (!status || status.textContent === text) return;
    status.classList.toggle('error', error);
    status.textContent = text;
  }

  function enhanceGuideMedia() {
    const video = document.querySelector('#sheet .v13-guide-video');
    if (!video) return;

    const box = video.closest('.v6-animation-box');
    const fallback = box?.querySelector('.v13-video-fallback');
    const status = box?.querySelector('[data-v13-dataset-status]');

    if (video.dataset.v20Enhanced === '1') {
      if (!video.paused) return;
      video.play().catch(() => {});
      return;
    }
    video.dataset.v20Enhanced = '1';

    box?.classList.remove('v20-video-failed');
    fallback?.classList.remove('show');
    video.style.removeProperty('display');
    video.muted = true;
    video.defaultMuted = true;
    video.loop = true;
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');

    let failed = false;
    const ready = () => {
      if (failed) return;
      box?.classList.remove('v20-video-failed');
      fallback?.classList.remove('show');
      video.style.removeProperty('display');
      video.play().catch(() => {
        setStatus(status, 'Animasi siap · ketuk Putar/Jeda bila browser menahan autoplay.');
      });
      setStatus(status, 'Dataset aktif · animasi bergerak dan berulang otomatis.');
    };
    const fail = () => {
      failed = true;
      box?.classList.add('v20-video-failed');
      fallback?.classList.add('show');
      video.style.setProperty('display', 'none', 'important');
      setStatus(status, 'Animasi tidak dapat dimuat. Gambar posisi ditampilkan sebagai cadangan.', true);
    };

    video.addEventListener('loadeddata', ready, { once:true });
    video.addEventListener('canplay', ready, { once:true });
    video.addEventListener('playing', ready, { once:true });
    video.addEventListener('error', fail, { once:true });
    if (video.readyState >= 2) ready();
    else { try { video.load(); } catch (_) {} }
  }

  const previousExerciseDetail = typeof exerciseDetail === 'function' ? exerciseDetail : null;
  if (previousExerciseDetail) {
    exerciseDetail = function(id) {
      previousExerciseDetail(id);
      requestAnimationFrame(enhanceGuideMedia);
    };
  }

  const sheet = document.getElementById('sheet');
  if (sheet && 'MutationObserver' in window) {
    let lastVideo = null;
    new MutationObserver(() => {
      const video = sheet.querySelector('.v13-guide-video');
      if (!video) { lastVideo = null; return; }
      if (video === lastVideo) return;
      lastVideo = video;
      requestAnimationFrame(enhanceGuideMedia);
    }).observe(sheet, { childList:true, subtree:true });
  }
})();
