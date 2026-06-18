/* ===================================================
   ExtSpoof – app.js
   Educational Client-Side Cyber Security Sandbox
   =================================================== */

(function () {
  'use strict';

  // ── Signature Registry ────────────────────────────────
  const SIGNATURES = [
    {
      name: 'PNG Image',
      mime: 'image/png',
      ext: 'png',
      bytes: [0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A],
      description: 'Portable Network Graphics format'
    },
    {
      name: 'JPEG Image',
      mime: 'image/jpeg',
      ext: 'jpg',
      bytes: [0xFF, 0xD8, 0xFF],
      description: 'Joint Photographic Experts Group photo format'
    },
    {
      name: 'GIF Image',
      mime: 'image/gif',
      ext: 'gif',
      bytes: [0x47, 0x49, 0x46, 0x38], // GIF8
      description: 'Graphics Interchange Format'
    },
    {
      name: 'WEBP Image',
      mime: 'image/webp',
      ext: 'webp',
      check: (bytes) => {
        return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
               bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50; // RIFF....WEBP
      },
      description: 'Google Web Picture format'
    },
    {
      name: 'PDF Document',
      mime: 'application/pdf',
      ext: 'pdf',
      bytes: [0x25, 0x50, 0x44, 0x46], // %PDF
      description: 'Adobe Portable Document Format'
    },
    {
      name: 'ZIP Archive',
      mime: 'application/zip',
      ext: 'zip',
      bytes: [0x50, 0x4B, 0x03, 0x04], // PK..
      description: 'Standard ZIP compression archive'
    },
    {
      name: 'RAR Archive',
      mime: 'application/vnd.rar',
      ext: 'rar',
      bytes: [0x52, 0x61, 0x72, 0x21, 0x1A, 0x07], // Rar!..
      description: 'Roshal Archive compressed format'
    },
    {
      name: '7-Zip Archive',
      mime: 'application/x-7z-compressed',
      ext: '7z',
      bytes: [0x37, 0x7A, 0xBC, 0xAF, 0x27, 0x1C], // 7z..
      description: '7-Zip high-compression archive'
    },
    {
      name: 'Windows Binary (EXE/DLL)',
      mime: 'application/x-msdownload',
      ext: 'exe',
      bytes: [0x4D, 0x5A], // MZ
      description: 'DOS/Windows executable or DLL binary file'
    },
    {
      name: 'ICO Icon',
      mime: 'image/x-icon',
      ext: 'ico',
      bytes: [0x00, 0x00, 0x01, 0x00],
      description: 'Windows Icon format'
    },
    {
      name: 'BMP Image',
      mime: 'image/bmp',
      ext: 'bmp',
      bytes: [0x42, 0x4D], // BM
      description: 'Windows Bitmap graphic format'
    },
    {
      name: 'TIFF Image',
      mime: 'image/tiff',
      ext: 'tiff',
      check: (bytes) => {
        return (bytes[0] === 0x49 && bytes[1] === 0x49 && bytes[2] === 0x2A && bytes[3] === 0x00) ||
               (bytes[0] === 0x4D && bytes[1] === 0x4D && bytes[2] === 0x00 && bytes[3] === 0x2A);
      },
      description: 'Tagged Image File Format'
    },
    {
      name: 'MP3 Audio',
      mime: 'audio/mpeg',
      ext: 'mp3',
      check: (bytes) => {
        return (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) ||
               (bytes[0] === 0xFF && (bytes[1] === 0xFB || bytes[1] === 0xF3 || bytes[1] === 0xF2));
      },
      description: 'MPEG Layer 3 audio format'
    },
    {
      name: 'WAV Audio',
      mime: 'audio/wav',
      ext: 'wav',
      check: (bytes) => {
        return bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
               bytes[8] === 0x57 && bytes[9] === 0x41 && bytes[10] === 0x56 && bytes[11] === 0x45; // RIFF....WAVE
      },
      description: 'Waveform Audio File Format'
    },
    {
      name: 'FLAC Audio',
      mime: 'audio/flac',
      ext: 'flac',
      bytes: [0x66, 0x4C, 0x61, 0x43], // fLaC
      description: 'Free Lossless Audio Codec'
    },
    {
      name: 'OGG Container',
      mime: 'audio/ogg',
      ext: 'ogg',
      bytes: [0x4F, 0x67, 0x67, 0x53], // OggS
      description: 'Ogg open-container media format'
    },
    {
      name: 'MP4 Video',
      mime: 'video/mp4',
      ext: 'mp4',
      check: (bytes) => {
        return bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70; // ftyp
      },
      description: 'MPEG-4 Part 14 video container'
    }
  ];

  // ── DOM References ────────────────────────────────────
  const tabBtnSpoof           = document.getElementById('tabBtnSpoof');
  const tabBtnUnspoof         = document.getElementById('tabBtnUnspoof');
  const panelSpoof            = document.getElementById('panelSpoof');
  const panelUnspoof          = document.getElementById('panelUnspoof');

  // Spoof Tab Elements
  const dropZone              = document.getElementById('dropZone');
  const fileInput             = document.getElementById('fileInput');
  const previewSection        = document.getElementById('previewSection');
  const previewImg            = document.getElementById('previewImg');
  const fileInfoEl            = document.getElementById('fileInfo');
  const changeFileBtn         = document.getElementById('changeFileBtn');
  const optRandomSuffix       = document.getElementById('optRandomSuffix');
  const optLowercase          = document.getElementById('optLowercase');
  
  const batchContainer        = document.getElementById('batchContainer');
  const batchCount            = document.getElementById('batchCount');
  const batchList             = document.getElementById('batchList');
  const batchProgress         = document.getElementById('batchProgress');

  const simulatorPanel        = document.getElementById('simulatorPanel');
  const simFileBody           = document.getElementById('simFileBody');
  const simIcon               = document.getElementById('simIcon');
  const simBadge              = document.getElementById('simBadge');
  const simLabel              = document.getElementById('simLabel');

  const extCard               = document.getElementById('extCard');
  const actionRow             = document.getElementById('actionRow');
  const downloadBtn           = document.getElementById('downloadBtn');
  const downloadBtnText       = document.getElementById('downloadBtnText');
  const extChips              = document.querySelectorAll('.ext-chip');
  const customExtInput        = document.getElementById('customExt');

  const selectedExtBox        = document.getElementById('selectedExtBox');
  const fnBase                = document.getElementById('fnBase');
  const fnBase2               = document.getElementById('fnBase2');
  const fnOldExt              = document.getElementById('fnOldExt');
  const fnNewExt              = document.getElementById('fnNewExt');

  // Unspoof Tab Elements
  const dropZoneAnalyze       = document.getElementById('dropZoneAnalyze');
  const fileInputAnalyze      = document.getElementById('fileInputAnalyze');
  const analyzeResultSection  = document.getElementById('analyzeResultSection');
  const diagFileName          = document.getElementById('diagFileName');
  const diagMime              = document.getElementById('diagMime');
  const diagExt               = document.getElementById('diagExt');
  const diagSig               = document.getElementById('diagSig');
  const diagAlertContainer    = document.getElementById('diagAlertContainer');
  const analyzePreviewRow     = document.getElementById('analyzePreviewRow');
  const analyzePreviewImg     = document.getElementById('analyzePreviewImg');
  const hexBadge              = document.getElementById('hexBadge');
  const hexGrid               = document.getElementById('hexGrid');
  const unspoofActionRow      = document.getElementById('unspoofActionRow');
  const restoreBtn            = document.getElementById('restoreBtn');
  const changeAnalyzeFileBtn  = document.getElementById('changeAnalyzeFileBtn');

  const toast                 = document.getElementById('toast');

  // ── State ────────────────────────────────────────────
  let currentFiles            = [];       // Array of files (Spoof Mode)
  let randomSuffixes          = [];       // Strings mapping to files
  let selectedExt             = null;     // target extension (no dot)
  let activeTab               = 'panelSpoof';

  let analyzedFile            = null;     // Single file in Unspoof Mode
  let analyzedCorrectExt      = null;     // Detected extension to restore

  // ── Utilities ────────────────────────────────────────
  function formatBytes(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
  }

  function baseName(filename) {
    const dot = filename.lastIndexOf('.');
    return dot !== -1 ? filename.slice(0, dot) : filename;
  }

  function extOf(filename) {
    const dot = filename.lastIndexOf('.');
    return dot !== -1 ? filename.slice(dot + 1).toLowerCase() : '';
  }

  function showToast(msg, duration = 3000) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => toast.classList.remove('show'), duration);
  }

  function generateRandomSuffix() {
    return Math.random().toString(36).substring(2, 7);
  }

  // ── Tab Management ───────────────────────────────────
  function switchTab(targetId) {
    activeTab = targetId;
    if (targetId === 'panelSpoof') {
      tabBtnSpoof.classList.add('active');
      tabBtnUnspoof.classList.remove('active');
      panelSpoof.classList.add('active');
      panelUnspoof.classList.remove('active');
    } else {
      tabBtnUnspoof.classList.add('active');
      tabBtnSpoof.classList.remove('active');
      panelUnspoof.classList.add('active');
      panelSpoof.classList.remove('active');
    }
  }

  tabBtnSpoof.addEventListener('click', () => switchTab('panelSpoof'));
  tabBtnUnspoof.addEventListener('click', () => switchTab('panelUnspoof'));

  // ── Filename Customizer Helper ───────────────────────
  function processFilename(originalName, isLowercase, isSuffixChecked, fileIndex = 0) {
    let base = baseName(originalName);

    if (isLowercase) {
      // Slugify: lowercase, spaces to hyphens, strip non-alphanumeric (except hyphens/underscores)
      base = base.toLowerCase()
                 .replace(/\s+/g, '-')
                 .replace(/[^a-z0-9\-_]/g, '');
    }

    if (isSuffixChecked && randomSuffixes[fileIndex]) {
      base = base + '_' + randomSuffixes[fileIndex];
    }

    return base;
  }

  // ── OS Simulator Icon Resolver ───────────────────────
  function getSimTypeAndIcon(ext) {
    ext = ext.toLowerCase();
    if (['pdf'].includes(ext)) {
      return { typeClass: 'type-pdf', icon: '📕' };
    }
    if (['mp3', 'wav', 'flac', 'ogg'].includes(ext)) {
      return { typeClass: 'type-audio', icon: '🎵' };
    }
    if (['mp4', 'avi', 'mkv', 'mov'].includes(ext)) {
      return { typeClass: 'type-video', icon: '🎥' };
    }
    if (['zip', 'rar', '7z', 'tar'].includes(ext)) {
      return { typeClass: 'type-zip', icon: '📦' };
    }
    if (['doc', 'docx', 'txt', 'rtf'].includes(ext)) {
      return { typeClass: 'type-doc', icon: '📄' };
    }
    if (['xls', 'xlsx', 'ppt', 'pptx'].includes(ext)) {
      return { typeClass: 'type-doc', icon: '📊' };
    }
    if (['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'tiff', 'ico'].includes(ext)) {
      return { typeClass: 'type-image', icon: '🖼️' };
    }
    return { typeClass: 'type-custom', icon: '⚙️' };
  }

  function updateSimulator(finalName, ext) {
    const { typeClass, icon } = getSimTypeAndIcon(ext);
    simFileBody.className = `desktop-file-body ${typeClass}`;
    simIcon.textContent = icon;
    simBadge.textContent = ext.toUpperCase();
    simLabel.textContent = finalName;
  }

  // ── Update Filename Output displays ──────────────────
  function updateOutputDisplays() {
    if (currentFiles.length === 0) return;

    if (currentFiles.length === 1) {
      // Single Mode
      const file = currentFiles[0];
      const base = processFilename(file.name, optLowercase.checked, optRandomSuffix.checked, 0);
      const oldExt = extOf(file.name);
      
      const displayBase = base.length > 25 ? base.slice(0, 25) + '…' : base;

      fnBase.textContent = displayBase;
      fnBase2.textContent = displayBase;
      fnOldExt.textContent = oldExt ? '.' + oldExt : '(none)';

      if (selectedExt) {
        fnNewExt.textContent = '.' + selectedExt;
        selectedExtBox.style.display = 'block';
        downloadBtn.disabled = false;
        downloadBtnText.textContent = 'Download Disguised File';
        
        updateSimulator(`${base}.${selectedExt}`, selectedExt);
      } else {
        selectedExtBox.style.display = 'none';
        downloadBtn.disabled = true;
      }
    } else {
      // Batch Mode
      renderBatchList();
      if (selectedExt) {
        downloadBtn.disabled = false;
        downloadBtnText.textContent = `Download Disguised Files (${currentFiles.length})`;
      } else {
        downloadBtn.disabled = true;
      }
    }
  }

  // ── Render Batch List Table ──────────────────────────
  function renderBatchList() {
    batchList.innerHTML = currentFiles.map((file, i) => {
      const base = processFilename(file.name, optLowercase.checked, optRandomSuffix.checked, i);
      const targetName = selectedExt ? `${base}.${selectedExt}` : `${base}.[choose ext]`;
      return `
        <div class="batch-item" id="batchItem-${i}">
          <span class="batch-file-name" title="${targetName}">${targetName}</span>
          <span class="batch-file-size">${formatBytes(file.size)}</span>
          <span class="batch-file-status status-pending" id="batchStatus-${i}">
            <span>⏳</span><span>Pending</span>
          </span>
          <button class="batch-item-remove" data-index="${i}" title="Remove file">×</button>
        </div>
      `;
    }).join('');

    // Wire up delete buttons
    document.querySelectorAll('.batch-item-remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const index = parseInt(btn.dataset.index);
        removeFileFromBatch(index);
      });
    });
  }

  function removeFileFromBatch(index) {
    currentFiles.splice(index, 1);
    randomSuffixes.splice(index, 1);
    
    if (currentFiles.length === 0) {
      resetSpoofState();
    } else {
      batchCount.textContent = `${currentFiles.length} file${currentFiles.length > 1 ? 's' : ''}`;
      if (currentFiles.length === 1) {
        // Fall back to single mode automatically
        handleSingleFile(currentFiles[0]);
      } else {
        updateOutputDisplays();
      }
    }
  }

  function resetSpoofState() {
    currentFiles = [];
    randomSuffixes = [];
    selectedExt = null;
    dropZone.style.display = 'block';
    previewSection.style.display = 'none';
    batchContainer.style.display = 'none';
    extCard.style.display = 'none';
    actionRow.style.display = 'none';
    extChips.forEach(c => c.classList.remove('active'));
    customExtInput.value = '';
    selectedExtBox.style.display = 'none';
    downloadBtn.disabled = true;
  }

  // ── Handle Uploaded Files (Spoof Tab) ────────────────
  function handleSpoofUpload(files) {
    if (files.length === 0) return;

    // Filter valid files (must be images in this mode)
    const validFiles = Array.from(files).filter(f => f.type.startsWith('image/'));

    if (validFiles.length === 0) {
      showToast('⚠️ Please select valid image files.');
      return;
    }

    if (validFiles.length < files.length) {
      showToast(`⚠️ Filtered out ${files.length - validFiles.length} non-image file(s).`);
    }

    currentFiles = validFiles;
    selectedExt = null;
    randomSuffixes = currentFiles.map(() => generateRandomSuffix());

    // Reset UI chips & custom input
    extChips.forEach(c => c.classList.remove('active'));
    customExtInput.value = '';
    selectedExtBox.style.display = 'none';
    downloadBtn.disabled = true;
    batchProgress.style.width = '0%';

    if (currentFiles.length === 1) {
      handleSingleFile(currentFiles[0]);
    } else {
      handleBatchFiles();
    }
  }

  function handleSingleFile(file) {
    // Read & preview image
    const reader = new FileReader();
    reader.onload = (e) => {
      previewImg.src = e.target.result;
    };
    reader.readAsDataURL(file);

    // Build stats table
    const rows = [
      { label: 'Name',   val: file.name },
      { label: 'Type',   val: file.type || 'unknown' },
      { label: 'Size',   val: formatBytes(file.size) },
      { label: 'Real Ext', val: extOf(file.name) || 'none' },
    ];
    fileInfoEl.innerHTML = rows.map(r => `
      <div class="file-info-row">
        <span class="file-info-label">${r.label}</span>
        <span class="file-info-val" title="${r.val}">${r.val}</span>
      </div>
    `).join('');

    // Update UI panels
    dropZone.style.display = 'none';
    batchContainer.style.display = 'none';
    previewSection.style.display = 'flex';
    simulatorPanel.style.display = 'flex';
    extCard.style.display = 'block';
    actionRow.style.display = 'flex';

    updateOutputDisplays();
    showToast('✅ Image loaded! Pick a fake extension.');
  }

  function handleBatchFiles() {
    dropZone.style.display = 'none';
    previewSection.style.display = 'none';
    batchContainer.style.display = 'block';
    extCard.style.display = 'block';
    actionRow.style.display = 'flex';

    batchCount.textContent = `${currentFiles.length} files`;
    updateOutputDisplays();
    showToast(`✅ ${currentFiles.length} images loaded in queue!`);
  }

  // ── Extension Selection Handler ───────────────────────
  function selectExt(ext) {
    ext = ext.trim().toLowerCase().replace(/^\.+/, '');
    if (!ext) return;

    if (!/^[a-z0-9\-]+$/.test(ext)) {
      showToast('⚠️ Extension must be alphanumeric + hyphens only.');
      return;
    }

    selectedExt = ext;
    updateOutputDisplays();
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
    if (val) {
      selectExt(val);
    } else {
      selectedExt = null;
      updateOutputDisplays();
    }
  });

  // Checkbox interactions
  optRandomSuffix.addEventListener('change', updateOutputDisplays);
  optLowercase.addEventListener('change', updateOutputDisplays);

  // ── Drag & Drop Event Binds (Spoof) ──────────────────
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
    if (e.dataTransfer.files.length > 0) {
      handleSpoofUpload(e.dataTransfer.files);
    }
  });

  dropZone.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', () => {
    handleSpoofUpload(fileInput.files);
    fileInput.value = ''; // clear
  });

  changeFileBtn.addEventListener('click', () => {
    resetSpoofState();
    fileInput.click();
  });

  // ── Single and Batch Downloader ──────────────────────
  downloadBtn.addEventListener('click', () => {
    if (currentFiles.length === 0 || !selectedExt) return;

    if (currentFiles.length === 1) {
      // Single download
      const file = currentFiles[0];
      const base = processFilename(file.name, optLowercase.checked, optRandomSuffix.checked, 0);
      const newName = `${base}.${selectedExt}`;

      downloadFileObject(file, newName);
      showToast(`📥 Disguised as "${newName}"`);

      // UI button check animation
      const originalHTML = downloadBtn.innerHTML;
      downloadBtn.innerHTML = '<span class="btn-icon">✓</span><span>Downloaded!</span>';
      downloadBtn.style.background = 'var(--accent2)';
      downloadBtn.style.boxShadow = 'var(--shadow-btn-success)';
      setTimeout(() => {
        downloadBtn.innerHTML = originalHTML;
        downloadBtn.style.background = '';
        downloadBtn.style.boxShadow = '';
      }, 2000);
    } else {
      // Batch download
      triggerBatchDownloads();
    }
  });

  function downloadFileObject(fileObj, finalName) {
    const url = URL.createObjectURL(fileObj);
    const a = document.createElement('a');
    a.href = url;
    a.download = finalName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  }

  function triggerBatchDownloads() {
    downloadBtn.disabled = true;
    let index = 0;
    const total = currentFiles.length;
    batchProgress.style.width = '0%';

    showToast('🚀 Processing batch downloads...');

    function downloadNext() {
      if (index >= total) {
        showToast('✅ All files downloaded successfully!');
        downloadBtn.disabled = false;
        return;
      }

      const file = currentFiles[index];
      const base = processFilename(file.name, optLowercase.checked, optRandomSuffix.checked, index);
      const newName = `${base}.${selectedExt}`;

      // Update status row to processing
      const statusEl = document.getElementById(`batchStatus-${index}`);
      if (statusEl) {
        statusEl.className = 'batch-file-status status-processing';
        statusEl.innerHTML = '<span>⚡</span><span>Downloading</span>';
      }

      downloadFileObject(file, newName);

      // Set success flag and loop after tiny delay
      setTimeout(() => {
        if (statusEl) {
          statusEl.className = 'batch-file-status status-success';
          statusEl.innerHTML = '<span>✓</span><span>Success</span>';
        }
        index++;
        const pct = Math.round((index / total) * 100);
        batchProgress.style.width = `${pct}%`;
        downloadNext();
      }, 350);
    }

    downloadNext();
  }

  // ── Signature Detector Engine (Unspoof Tab) ──────────
  function detectFileType(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    for (const sig of SIGNATURES) {
      if (sig.check) {
        if (sig.check(bytes)) return sig;
      } else if (sig.bytes) {
        let match = true;
        for (let i = 0; i < sig.bytes.length; i++) {
          if (sig.bytes[i] !== null && bytes[i] !== sig.bytes[i]) {
            match = false;
            break;
          }
        }
        if (match) return sig;
      }
    }
    return null;
  }

  // ── Hex Editor Renderer ──────────────────────────────
  function renderHexDump(arrayBuffer, sigMatch) {
    const bytes = new Uint8Array(arrayBuffer);
    const len = Math.min(bytes.length, 32);

    let addrHtml = '';
    let bytesHtml = '';
    let asciiHtml = '';

    for (let rowStart = 0; rowStart < 32; rowStart += 16) {
      if (rowStart >= len && rowStart > 0) break;

      // Address offset representation (e.g. 0000)
      const addr = rowStart.toString(16).toUpperCase().padStart(4, '0');
      addrHtml += addr + '\n';

      let rowBytes = '';
      let rowAscii = '';

      for (let i = 0; i < 16; i++) {
        const idx = rowStart + i;
        if (idx < len) {
          const b = bytes[idx];
          const hex = b.toString(16).toUpperCase().padStart(2, '0');

          // Highlight logic
          let isSig = false;
          if (sigMatch) {
            if (sigMatch.check) {
              if (sigMatch.ext === 'webp') {
                isSig = (idx >= 0 && idx <= 3) || (idx >= 8 && idx <= 11);
              } else if (sigMatch.ext === 'mp4') {
                isSig = idx >= 4 && idx <= 7;
              } else if (sigMatch.ext === 'wav') {
                isSig = (idx >= 0 && idx <= 3) || (idx >= 8 && idx <= 11);
              } else if (sigMatch.ext === 'mp3') {
                if (bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
                  isSig = idx >= 0 && idx <= 2; // ID3
                } else {
                  isSig = idx >= 0 && idx <= 1; // raw frame sync
                }
              } else if (sigMatch.ext === 'tiff') {
                isSig = idx >= 0 && idx <= 3;
              }
            } else if (sigMatch.bytes) {
              isSig = idx < sigMatch.bytes.length && sigMatch.bytes[idx] !== null;
            }
          }

          if (isSig) {
            rowBytes += `<span class="hex-sig-highlight">${hex}</span> `;
          } else {
            rowBytes += `${hex} `;
          }

          const char = (b >= 32 && b <= 126) ? String.fromCharCode(b) : '.';
          if (isSig) {
            rowAscii += `<span class="hex-sig-highlight">${char}</span>`;
          } else {
            rowAscii += char;
          }
        } else {
          rowBytes += '   ';
          rowAscii += ' ';
        }

        // Add alignment spacing in hex editor columns
        if (i === 7) rowBytes += ' ';
      }

      bytesHtml += rowBytes + '\n';
      asciiHtml += rowAscii + '\n';
    }

    return { addrHtml, bytesHtml, asciiHtml };
  }

  // ── Handle Analyze Upload (Unspoof Tab) ──────────────
  function handleAnalyzeFile(file) {
    if (!file) return;

    analyzedFile = file;
    analyzedCorrectExt = null;
    analyzePreviewRow.style.display = 'none';

    // Reset components
    diagFileName.textContent = file.name;
    diagMime.textContent = file.type || 'unknown/binary';
    
    const currentExt = extOf(file.name);
    diagExt.textContent = currentExt ? '.' + currentExt : '(none)';

    // Read file bytes
    const reader = new FileReader();
    reader.onload = (e) => {
      const buffer = e.target.result;
      const detected = detectFileType(buffer);

      // Generate Hex Grid view
      const { addrHtml, bytesHtml, asciiHtml } = renderHexDump(buffer, detected);
      hexGrid.innerHTML = `
        <div class="hex-addr">${addrHtml}</div>
        <div class="hex-bytes">${bytesHtml}</div>
        <div class="hex-ascii">${asciiHtml}</div>
      `;

      if (detected) {
        diagSig.textContent = `${detected.name} (.${detected.ext})`;
        hexBadge.textContent = detected.name;
        analyzedCorrectExt = detected.ext;

        // Is it mismatched?
        const extMatch = currentExt === detected.ext || (detected.ext === 'jpg' && currentExt === 'jpeg');

        if (!extMatch) {
          // Warning state: file extension is spoofed/disguised
          diagAlertContainer.innerHTML = `
            <div class="alert-box alert-box-warning">
              <span class="alert-icon">⚠️</span>
              <div>
                <strong>Disguise Detected!</strong> The header signature confirms this file contains 
                <strong>${detected.name}</strong> data, but it is currently disguised with a 
                <strong>.${currentExt || 'none'}</strong> label.
              </div>
            </div>
          `;
          restoreBtn.style.display = 'inline-flex';
          restoreBtn.querySelector('span:not(.btn-icon)').textContent = `Restore to .${detected.ext}`;
        } else {
          // Normal matching state
          diagAlertContainer.innerHTML = `
            <div class="alert-box alert-box-success">
              <span class="alert-icon">✓</span>
              <div>
                <strong>Signatures Match!</strong> The file's extension aligns perfectly with its underlying 
                header signature of <strong>${detected.name}</strong>.
              </div>
            </div>
          `;
          restoreBtn.style.display = 'none';
        }

        // If it's a hidden/spoofed image, we can preview it by rebuilding a typed Blob
        const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp', 'tiff', 'ico'].includes(detected.ext);
        if (isImage) {
          const blob = new Blob([buffer], { type: detected.mime });
          analyzePreviewImg.src = URL.createObjectURL(blob);
          analyzePreviewRow.style.display = 'flex';
        }
      } else {
        // Unknown signature fallback
        diagSig.textContent = 'Unknown (Raw Binary Data)';
        hexBadge.textContent = 'Raw Data';
        restoreBtn.style.display = 'none';

        diagAlertContainer.innerHTML = `
          <div class="alert-box" style="background: rgba(255,255,255,0.02); border: 1px solid var(--border); color: var(--text-muted);">
            <span class="alert-icon">ℹ️</span>
            <div>
              <strong>Unknown signature.</strong> The file contains arbitrary raw data that does not match 
              our registry of common file formats. You can inspect its bytes below.
            </div>
          </div>
        `;
      }

      // Transition panels
      dropZoneAnalyze.style.display = 'none';
      analyzeResultSection.style.display = 'flex';
      unspoofActionRow.style.display = 'flex';
      showToast('🔍 File signature analysis complete.');
    };

    reader.readAsArrayBuffer(file);
  }

  // ── Drag & Drop / Upload Binds (Unspoof) ─────────────
  dropZoneAnalyze.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZoneAnalyze.classList.add('drag-over');
  });
  dropZoneAnalyze.addEventListener('dragleave', () => {
    dropZoneAnalyze.classList.remove('drag-over');
  });
  dropZoneAnalyze.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZoneAnalyze.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) {
      handleAnalyzeFile(e.dataTransfer.files[0]);
    }
  });

  dropZoneAnalyze.addEventListener('click', () => fileInputAnalyze.click());
  fileInputAnalyze.addEventListener('change', () => {
    if (fileInputAnalyze.files.length > 0) {
      handleAnalyzeFile(fileInputAnalyze.files[0]);
    }
    fileInputAnalyze.value = ''; // clear
  });

  changeAnalyzeFileBtn.addEventListener('click', () => {
    analyzedFile = null;
    analyzedCorrectExt = null;
    analyzeResultSection.style.display = 'none';
    unspoofActionRow.style.display = 'none';
    dropZoneAnalyze.style.display = 'block';
    fileInputAnalyze.click();
  });

  // Restore button handler
  restoreBtn.addEventListener('click', () => {
    if (!analyzedFile || !analyzedCorrectExt) return;

    const base = baseName(analyzedFile.name);
    const restoredName = `${base}.${analyzedCorrectExt}`;

    downloadFileObject(analyzedFile, restoredName);
    showToast(`📥 Corrected & restored as "${restoredName}"`);

    // UI button animation
    const originalHTML = restoreBtn.innerHTML;
    restoreBtn.innerHTML = '<span class="btn-icon">✓</span><span>Restored!</span>';
    restoreBtn.style.background = 'var(--accent2)';
    restoreBtn.style.boxShadow = 'var(--shadow-btn-success)';
    setTimeout(() => {
      restoreBtn.innerHTML = originalHTML;
      restoreBtn.style.background = '';
      restoreBtn.style.boxShadow = '';
    }, 2000);
  });

  // ── Clipboard Paste Handling ─────────────────────────
  document.addEventListener('paste', (e) => {
    const items = (e.clipboardData || e.originalEvent.clipboardData).items;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        
        if (activeTab === 'panelSpoof') {
          // In spoof tab, handle pasted image
          const namedFile = new File([file], `pasted-image.${item.type.split('/')[1]}`, { type: item.type });
          handleSpoofUpload([namedFile]);
          showToast('📋 Clipboard image pasted for spoofing.');
        } else {
          // In analyze tab, analyze pasted image
          const namedFile = new File([file], `pasted-clipboard-image.png`, { type: item.type });
          handleAnalyzeFile(namedFile);
          showToast('📋 Clipboard image pasted for analysis.');
        }
        break;
      }
    }
  });

  // ── Keyboard Shortcuts (Enter key) ───────────────────
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === 'Return') {
      if (activeTab === 'panelSpoof' && !downloadBtn.disabled) {
        downloadBtn.click();
      } else if (activeTab === 'panelUnspoof' && restoreBtn.style.display !== 'none' && !restoreBtn.disabled) {
        restoreBtn.click();
      }
    }
  });

})();
