document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const form = document.getElementById('crearForm');
    const btnUploadPrincipal = document.getElementById('btnUploadPrincipal');
    const btnUploadLogo = document.getElementById('btnUploadLogo');
    const imagenPrincipal = document.getElementById('imagenPrincipal');
    const logotipo = document.getElementById('logotipo');
    const previewPrincipal = document.getElementById('previewPrincipal');
    const previewLogo = document.getElementById('previewLogo');
    const uploadAreaPrincipal = document.getElementById('uploadAreaPrincipal');
    const uploadAreaLogo = document.getElementById('uploadAreaLogo');
    const btnBorrar = document.getElementById('btnBorrar');

    // Upload handlers
    btnUploadPrincipal && btnUploadPrincipal.addEventListener('click', () => imagenPrincipal.click());
    btnUploadLogo && btnUploadLogo.addEventListener('click', () => logotipo.click());

    // Image preview - Principal
    imagenPrincipal && imagenPrincipal.addEventListener('change', (e) => {
        handleImagePreview(e, previewPrincipal, uploadAreaPrincipal);
    });

    // Image preview - Logo
    logotipo && logotipo.addEventListener('change', (e) => {
        handleImagePreview(e, previewLogo, uploadAreaLogo);
    });

    // Drag & drop - Principal
    uploadAreaPrincipal && setupDragAndDrop(uploadAreaPrincipal, imagenPrincipal, previewPrincipal);
    
    // Drag & drop - Logo
    uploadAreaLogo && setupDragAndDrop(uploadAreaLogo, logotipo, previewLogo);

    // Handle image preview
    function handleImagePreview(event, previewElement, uploadArea) {
        const file = event.target.files && event.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            showToast('Por favor selecciona una imagen válida');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            previewElement.src = e.target.result;
            previewElement.classList.add('active');
            uploadArea.querySelector('.upload-placeholder').style.display = 'none';
            
            // Animation
            previewElement.style.opacity = 0;
            setTimeout(() => {
                previewElement.style.transition = 'opacity 0.4s ease';
                previewElement.style.opacity = 1;
            }, 50);
        };
        reader.readAsDataURL(file);
    }

    // Setup drag and drop
    function setupDragAndDrop(uploadArea, inputElement, previewElement) {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, preventDefaults, false);
        });

        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }

        ['dragenter', 'dragover'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.style.borderColor = 'var(--input-focus)';
                uploadArea.style.background = 'var(--input-bg)';
            });
        });

        ['dragleave', 'drop'].forEach(eventName => {
            uploadArea.addEventListener(eventName, () => {
                uploadArea.style.borderColor = '';
                uploadArea.style.background = '';
            });
        });

        uploadArea.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            if (files.length > 0) {
                inputElement.files = files;
                handleImagePreview({ target: inputElement }, previewElement, uploadArea);
            }
        });

        // Click to upload
        uploadArea.addEventListener('click', () => inputElement.click());
    }

    // Form submit
    form && form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const formData = new FormData(form);
        const nombrePagina = formData.get('nombrePagina');
        const anio = formData.get('anio');
        const descripcion = formData.get('descripcion');

        if (!nombrePagina || !anio || !descripcion) {
            showToast('Por favor completa todos los campos obligatorios');
            return;
        }

        // Simulate page creation
        showToast('Página creada exitosamente! ✓');
        
        // Animation effect
        form.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
        form.style.opacity = '0.5';
        form.style.transform = 'scale(0.98)';
        
        setTimeout(() => {
            form.style.opacity = '1';
            form.style.transform = 'scale(1)';
        }, 400);

        // Optional: reset form after success
        // setTimeout(() => form.reset(), 1500);
    });

    // Clear form
    btnBorrar && btnBorrar.addEventListener('click', () => {
        if (confirm('¿Estás seguro de que deseas borrar todos los datos?')) {
            form.reset();
            
            // Clear previews
            previewPrincipal.classList.remove('active');
            previewLogo.classList.remove('active');
            uploadAreaPrincipal.querySelector('.upload-placeholder').style.display = '';
            uploadAreaLogo.querySelector('.upload-placeholder').style.display = '';
            
            showToast('Formulario borrado');
        }
    });

    // Toast notification
    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100px)';
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    // Input animations on focus
    const inputs = document.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('focus', () => {
            input.style.transform = 'translateY(-2px)';
        });
        input.addEventListener('blur', () => {
            input.style.transform = 'translateY(0)';
        });
    });

    // Auto-resize textarea
    const textarea = document.getElementById('descripcion');
    if (textarea) {
        textarea.addEventListener('input', () => {
            textarea.style.height = 'auto';
            textarea.style.height = textarea.scrollHeight + 'px';
        });
    }
});