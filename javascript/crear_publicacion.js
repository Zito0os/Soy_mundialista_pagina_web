/*
  JS de la pantalla Crear publicación
  - Vista previa de imagen
  - Validación básica de campos requeridos
  - Navegación del botón Cancelar
  - Simulación de publicación (sin backend)
*/

(function () {
  const form = document.getElementById('crearPublicacionForm');
  const inputFile = document.getElementById('imagenPublicacion');
  const previewImg = document.getElementById('previewPublicacion');
  const uploadArea = document.getElementById('uploadAreaPublicacion');
  const btnUpload = document.getElementById('btnUploadPublicacion');
  const btnCancelar = document.getElementById('btnCancelar');
  const toast = document.getElementById('toast');

  // Muestra un mensaje temporal tipo toast en la interfaz para notificar al usuario.
  function showToast(message, ms = 2600) {
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => (toast.hidden = true), ms);
  }

  // Abrir selector de archivos al hacer clic en el botón
  btnUpload?.addEventListener('click', () => inputFile?.click());

  // Arrastrar/soltar sobre el área de carga
  ;['dragenter', 'dragover'].forEach(ev => {
    uploadArea?.addEventListener(ev, e => {
      e.preventDefault();
      e.stopPropagation();
      uploadArea.classList.add('is-dragging');
    });
  });
  ;['dragleave', 'drop'].forEach(ev => {
    uploadArea?.addEventListener(ev, e => {
      e.preventDefault();
      e.stopPropagation();
      uploadArea.classList.remove('is-dragging');
    });
  });
  uploadArea?.addEventListener('drop', e => {
    const files = e.dataTransfer?.files;
    if (files && files[0]) {
      inputFile.files = files; // Asignamos el archivo para mantener consistencia
      handlePreview(files[0]);
    }
  });

  // Evento: Al seleccionar un archivo, genera la vista previa de la imagen.
  inputFile?.addEventListener('change', () => {
    const file = inputFile.files?.[0];
    if (file) handlePreview(file);
  });

  // Genera la vista previa de la imagen seleccionada, validando el tipo de archivo.
  function handlePreview(file) {
    if (!file || !previewImg) return;
    const valid = /^image\//.test(file.type);
    if (!valid) {
      showToast('Selecciona una imagen válida (JPG/PNG/GIF).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      previewImg.src = reader.result;
      previewImg.style.display = 'block';
      // Oculta el placeholder cuando hay imagen
      uploadArea?.querySelector('.upload-placeholder')?.setAttribute('style', 'display:none');
    };
    reader.readAsDataURL(file);
  }

  // Evento: Al hacer clic en Cancelar, regresa a la lista de publicaciones.
  btnCancelar?.addEventListener('click', () => {
    // Usa una ruta relativa existente en el proyecto
    window.location.href = 'publicaciones_main.html';
  });

  // Evento: Al enviar el formulario, valida los campos requeridos y simula la creación de la publicación.
  form?.addEventListener('submit', e => {
    e.preventDefault();

    const titulo = document.getElementById('titulo');
    const contenido = document.getElementById('contenido');
    const categoria = document.getElementById('categoria');

    // Validar campos requeridos
    const missing = [];
    if (!titulo?.value.trim()) missing.push('título');
    if (!contenido?.value.trim()) missing.push('contenido');
    if (!categoria?.value) missing.push('categoría');

    if (missing.length) {
      showToast('Completa los campos: ' + missing.join(', '));
      // Marca visualmente los campos vacíos
      [titulo, contenido, categoria].forEach(el => {
        if (!el) return;
        if (!el.value?.trim()) el.classList.add('is-invalid');
        else el.classList.remove('is-invalid');
      });
      return;
    }

    [titulo, contenido, categoria].forEach(el => el?.classList.remove('is-invalid'));

    // Simular envío (solo front-end)
    showToast('Publicación creada (simulado)');

    // Reiniciar formulario tras breve confirmación
    setTimeout(() => {
      form.reset();
      // Restaurar estado visual de la imagen
      if (previewImg) {
        previewImg.removeAttribute('src');
        previewImg.style.display = 'none';
      }
      uploadArea?.querySelector('.upload-placeholder')?.removeAttribute('style');
    }, 900);
  });
})();
