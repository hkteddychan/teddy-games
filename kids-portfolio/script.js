document.addEventListener('DOMContentLoaded', () => {
  // Mobile menu
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');

  menuToggle.addEventListener('click', () => {
    navLinks.classList.toggle('active');
  });

  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('active');
    });
  });

  // Project filters
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;

      projectCards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'block';
          setTimeout(() => card.style.opacity = '1', 10);
        } else {
          card.style.opacity = '0';
          setTimeout(() => card.style.display = 'none', 300);
        }
      });
    });
  });

  // Batch upload
  const uploadForm = document.getElementById('upload-form');
  const filesInput = document.getElementById('files');
  const uploadPreview = document.getElementById('upload-preview');
  const uploadMessage = document.getElementById('upload-message');
  const uploadBtn = document.getElementById('upload-btn');

  // TODO: Replace with your deployed Google Apps Script Web App URL
  const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

  filesInput.addEventListener('change', (e) => {
    uploadPreview.innerHTML = '';
    const files = Array.from(e.target.files);
    files.forEach(file => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (event) => {
          const img = document.createElement('img');
          img.src = event.target.result;
          img.style.maxWidth = '120px';
          img.style.margin = '0.5rem';
          img.style.borderRadius = '4px';
          uploadPreview.appendChild(img);
        };
        reader.readAsDataURL(file);
      }
    });
  });

  uploadForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const files = Array.from(filesInput.files);
    if (files.length === 0) {
      uploadMessage.textContent = '請先選擇照片';
      uploadMessage.className = 'form-message';
      return;
    }

    const child = document.querySelector('input[name="child"]:checked').value;
    uploadBtn.disabled = true;
    uploadBtn.textContent = '上傳中...';

    try {
      const filePromises = files.map(file => {
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = () => {
            const base64 = reader.result.split(',')[1];
            resolve({
              name: file.name,
              mimeType: file.type,
              base64: base64
            });
          };
          reader.readAsDataURL(file);
        });
      });

      const fileData = await Promise.all(filePromises);

      const response = await fetch(APPS_SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          child: child,
          files: fileData
        })
      });

      const result = await response.json();

      if (result.success) {
        uploadMessage.textContent = `成功上傳 ${result.count} 張照片給 ${child}！`;
        uploadMessage.className = 'form-message success';
        uploadForm.reset();
        uploadPreview.innerHTML = '';
      } else {
        throw new Error(result.error || 'Upload failed');
      }
    } catch (err) {
      uploadMessage.textContent = '上傳失敗：' + err.message + '（請確認已部署 Apps Script）';
      uploadMessage.className = 'form-message';
    } finally {
      uploadBtn.disabled = false;
      uploadBtn.textContent = '上傳到 Google Drive';
    }
  });

  // Contact form (demo)
  const form = document.getElementById('contact-form');
  const formMessage = document.getElementById('form-message');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('name').value;
    formMessage.textContent = `謝謝 ${name}！您的訊息已收到。`;
    formMessage.className = 'form-message success';
    form.reset();
    setTimeout(() => {
      formMessage.className = 'form-message';
    }, 5000);
  });
});
