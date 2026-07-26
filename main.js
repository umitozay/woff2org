import { compress, decompress } from 'wawoff2';

document.addEventListener('DOMContentLoaded', () => {
  const dropZone = document.getElementById('drop-zone');
  const fileInput = document.getElementById('file-input');
  
  if (!dropZone || !fileInput) return;

  // Prevent default drag behaviors
  ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, preventDefaults, false);
    document.body.addEventListener(eventName, preventDefaults, false);
  });

  function preventDefaults(e) {
    e.preventDefault();
    e.stopPropagation();
  }

  // Highlight drop zone when item is dragged over it
  ['dragenter', 'dragover'].forEach(eventName => {
    dropZone.addEventListener(eventName, highlight, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    dropZone.addEventListener(eventName, unhighlight, false);
  });

  function highlight(e) {
    dropZone.classList.add('dragover');
  }

  function unhighlight(e) {
    dropZone.classList.remove('dragover');
  }

  // Handle dropped files
  dropZone.addEventListener('drop', handleDrop, false);
  
  // Handle click on drop zone
  dropZone.addEventListener('click', () => {
    fileInput.click();
  });
  
  fileInput.addEventListener('change', function() {
    handleFiles(this.files);
  });

  function handleDrop(e) {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleFiles(files);
  }

  async function handleFiles(files) {
    if (files.length === 0) return;
    
    const file = files[0];
    const dropZoneContent = dropZone.innerHTML;
    const isWoff2 = file.name.toLowerCase().endsWith('.woff2');
    
    dropZone.innerHTML = `
      <div class="processing-ui">
        <div class="drop-icon">⚙️</div>
        <h3>Processing ${file.name}...</h3>
        <p>Running WebAssembly engine...</p>
      </div>
    `;
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const inputUint8Array = new Uint8Array(arrayBuffer);
      let outputUint8Array;
      let newExtension = '';

      if (isWoff2) {
        // WOFF2 to TTF
        outputUint8Array = await decompress(inputUint8Array);
        newExtension = '.ttf';
      } else {
        // TTF/OTF to WOFF2
        outputUint8Array = await compress(inputUint8Array);
        newExtension = '.woff2';
      }

      const originalName = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
      const newName = originalName + '-converted' + newExtension;
      
      const blob = new Blob([outputUint8Array], { type: isWoff2 ? 'font/ttf' : 'font/woff2' });
      const downloadUrl = URL.createObjectURL(blob);
      
      showSuccess(newName, downloadUrl, dropZoneContent);
    } catch (error) {
      console.error(error);
      dropZone.innerHTML = `
        <div class="error-ui" style="color: #ef4444;">
          <div class="drop-icon">❌</div>
          <h3>Conversion Failed</h3>
          <p>${error.message || 'The file might be corrupted or unsupported.'}</p>
          <button class="btn" onclick="location.reload()" style="margin-top: 1rem;">Try Again</button>
        </div>
      `;
    }
  }
  
  function showSuccess(filename, downloadUrl, originalContent) {
    dropZone.innerHTML = `
      <div class="success-ui">
        <div class="drop-icon">✅</div>
        <h3>Conversion Complete!</h3>
        <p>${filename} is ready.</p>
        <button class="btn" onclick="location.reload()" style="margin-right: 10px; background: transparent; border: 1px solid var(--primary-color); color: var(--primary-color);">Convert Another</button>
        <a href="${downloadUrl}" class="btn" download="${filename}">Download File</a>
      </div>
    `;
  }
});
