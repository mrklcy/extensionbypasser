/* ===================================================
   ExtSpoof – app.js
   All processing is done client-side (no server needed)
   =================================================== */

(function () {
  'use strict';

  // ── DOM refs ─────────────────────────────────────────
  const dropZone        = document.getElementById('dropZone');
  const fileInput       = document.getElementById('fileInput');
  const previewSection  = document.getElementById('previewSection');
  const previewImg      = document.getElementById('previewImg');
  const fileInfoEl      = document.getElementById('fileInfo');
  const changeFileBtn   = document.getElementById('changeFileBtn');

  const extCard         = document.getElementById('extCard');
  const actionRow       = document.getElementById('actionRow');
  const downloadBtn     = document.getElementById('downloadBtn');
  const extChips        = document.querySelectorAll('.ext-chip');
  const customExtInput  = document.getElementById('customExt');

  const selectedExtBox  = document.getElementById('selectedExtBox');
  const fnBase          = document.getElementById('fnBase');
  const fnBase2         = document.getElementById('fnBase2');
  const fnOldExt        = document.getElementById('fnOldExt');
  const fnNewExt        = document.getElementById('fnNewExt');

  const toast           = document.getElementById('toast');

  // ── State ────────────────────────────────────────────
  let currentFile   = null;   // File object
  let selectedExt   = null;   // chosen fake extension (no dot)

  // ── Utilities ────────────────────────────────────────
  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function baseName(filename) {
    // Returns name without last extension
    const dot = filename.lastIndexOf('.');
    return dot !== -1 ? filename.slice(0, dot) : filename;
  }

  function extOf(filename) {
    const dot = filename.lastIndexOf('.');
    return dot !== -1 ? filename.slice(dot) : '';
  }

  function showToast(msg, duration = 3000) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
  }

  // ── File handling ─────────────────────────────────────
  function handleFile(file) {
    if (!file || !file.type.startsWith('image/')) {
      showToast('⚠️ Please select a valid image file.');
      return;
    }

    currentFile = file;
    selectedExt = null;

    // Build preview
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.src = e.target.result;
    };
    reader.readAsDataURL(file);

    // File info rows
    const rows = [
      { label: 'Name',   val: file.name },
      { label: 'Type',   val: file.type || 'unknown' },
      { label: 'Size',   val: formatBytes(file.size) },
      { label: 'Ext',    val: extOf(file.name) || 'none' },
    ];

    fileInfoEl.innerHTML = rows.map(r => `
      <div class="file-info-row">
        <span class="file-info-label">${r.label}</span>
        <span class="file-info-val" title="${r.val}">${r.val}</span>
      </div>
    `).join('');

    // Show sections
    dropZone.style.display = 'none';
    previewSection.style.display = 'flex';
    extCard.style.display = 'block';
    actionRow.style.display = 'flex';

    // Reset chip states
    extChips.forEach(c => c.classList.remove('active'));
    customExtInput.value = '';
    selectedExtBox.style.display = 'none';
    downloadBtn.disabled = true;

    updateFileNameDisplay();
    showToast('✅ Image loaded! Now pick a fake extension.');
  }

  // ── Update filename display ───────────────────────────
  function updateFileNameDisplay() {
    if (!currentFile) return;

    const base = baseName(currentFile.name);
    const oldExt = extOf(currentFile.name);
    const displayBase = base.length > 20 ? base.slice(0, 20) + '…' : base;

    fnBase.textContent  = displayBase;
    fnBase2.textContent = displayBase;
    fnOldExt.textContent = oldExt || '(none)';

    if (selectedExt) {
      fnNewExt.textContent = '.' + selectedExt;
      selectedExtBox.style.display = 'block';
      downloadBtn.disabled = false;
    } else {
      selectedExtBox.style.display = 'none';
      downloadBtn.disabled = true;
    }
  }

  // ── Extension selection ───────────────────────────────
  function selectExt(ext) {
    ext = ext.trim().toLowerCase().replace(/^\.+/, '');
    if (!ext) return;

    // Validate: alphanumeric + hyphens only
    if (!/^[a-z0-9\-]+$/.test(ext)) {
      showToast('⚠️ Extension can only contain letters, numbers, and hyphens.');
      return;
    }

    selectedExt = ext;
    updateFileNameDisplay();
  }

  extChips.forEach(chip => {
    chip.addEventListener('click', () => {
      extChips.forEach(c => c.classList.remove('active'));
      chip.classList.add('active');
      customExtInput.value = '';
      selectExt(chip.dataset.ext);
    });
  });

  customExtInput.addEventListener('input', () => {
    extChips.forEach(c => c.classList.remove('active'));
    const val = customExtInput.value.trim().replace(/^\.+/, '');
    if (val) selectExt(val);
    else {
      selectedExt = null;
      updateFileNameDisplay();
    }
  });

  // ── Drag & drop ───────────────────────────────────────
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (files.length > 0) handleFile(files[0]);
  });

  // Click to open file dialog
  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    if (fileInput.files.length > 0) handleFile(fileInput.files[0]);
    fileInput.value = '';
  });

  // Change file button
  changeFileBtn.addEventListener('click', () => {
    currentFile = null;
    previewSection.style.display = 'none';
    dropZone.style.display = 'block';
    extCard.style.display = 'none';
    actionRow.style.display = 'none';
    extChips.forEach(c => c.classList.remove('active'));
    customExtInput.value = '';
    selectedExt = null;
    fileInput.click();
  });

  // ── Download ──────────────────────────────────────────
  downloadBtn.addEventListener('click', () => {
    if (!currentFile || !selectedExt) return;

    const base = baseName(currentFile.name);
    const newName = `${base}.${selectedExt}`;

    const url = URL.createObjectURL(currentFile);
    const a   = document.createElement('a');
    a.href     = url;
    a.download = newName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    // Revoke after a short delay
    setTimeout(() => URL.revokeObjectURL(url), 1500);

    showToast(`📥 Downloaded as "${newName}"`);

    // Brief button feedback
    const originalHTML = downloadBtn.innerHTML;
    downloadBtn.innerHTML = '<span class="btn-icon">✓</span><span>Downloaded!</span>';
    downloadBtn.style.background = 'linear-gradient(135deg, #00d4aa 0%, #00a37d 100%)';
    setTimeout(() => {
      downloadBtn.innerHTML = originalHTML;
      downloadBtn.style.background = '';
    }, 2000);
  });

  // ── Paste image from clipboard ────────────────────────
  document.addEventListener('paste', (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        // Rename it since pasted images have no name
        const namedFile = new File([file], `pasted-image.${item.type.split('/')[1]}`, { type: item.type });
        handleFile(namedFile);
        showToast('📋 Image pasted from clipboard!');
        break;
      }
    }
  });

  // ── Keyboard shortcut: Enter to download ─────────────
  document.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === 'Return') && !downloadBtn.disabled) {
      downloadBtn.click();
    }
  });

})();
