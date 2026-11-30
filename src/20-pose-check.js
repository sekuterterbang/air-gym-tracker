
(() => {
  if (window.__airGymV25PoseFixed) return;
  window.__airGymV25PoseFixed = true;

  function verifyPoseImages(root = document) {
    root.querySelectorAll(
      '#v9PoseOverlay, #v9CameraFallback img, .v9-pose-option img'
    ).forEach(img => {
      if (img.dataset.v25Checked) return;
      img.dataset.v25Checked = '1';
      img.decoding = 'async';

      img.addEventListener('load', () => {
        img.classList.add('v25-pose-loaded');
      }, { once:true });

      img.addEventListener('error', () => {
        img.style.display = 'none';
        const stage = img.closest('.v9-camera-stage');
        if (stage && !stage.querySelector('.v25-pose-error')) {
          const message = document.createElement('div');
          message.className = 'v25-pose-error';
          message.textContent = 'Referensi pose belum dapat dimuat.';
          Object.assign(message.style, {
            position:'absolute',
            left:'14px',
            right:'14px',
            bottom:'14px',
            zIndex:'6',
            padding:'9px 11px',
            borderRadius:'12px',
            background:'rgba(12,24,42,.82)',
            color:'#fff',
            fontSize:'10px',
            textAlign:'center'
          });
          stage.appendChild(message);
        }
      }, { once:true });
    });
  }

  verifyPoseImages();

  const sheet = document.getElementById('sheet');
  if (sheet && 'MutationObserver' in window) {
    new MutationObserver(() => verifyPoseImages(sheet))
      .observe(sheet, { childList:true, subtree:true });
  }
})();
