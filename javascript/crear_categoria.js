// Validaciones con mensajes CSS (inline) y banners animados; Crear y Editar son independientes
(function(){
  // Muestra un banner animado con el mensaje y tipo (éxito o error) indicado.
  function showBanner(bannerEl, type, msg){
    if(!bannerEl) return;
    bannerEl.className = `form-banner show ${type}`;
    bannerEl.textContent = msg;
    // Oculta automáticamente banners de éxito
    if(type === 'success') setTimeout(()=>{ bannerEl.classList.remove('show'); }, 2200);
  }

  // -------- Crear --------
  const formCrear = document.getElementById('formCrearCategoria');
  const nombreCategoria = document.getElementById('nombreCategoria');
  const categoriaListaCrear = document.getElementById('categoriaListaCrear');
  const btnCancelarCrear = document.getElementById('btnCancelarCrear');

  if(formCrear){
    formCrear.addEventListener('submit', (e)=>{
      e.preventDefault();
      let ok = true;

      // limpiar estados
      [nombreCategoria, categoriaListaCrear].forEach(el=> el.classList.remove('is-invalid'));
      document.getElementById('msg-nombre-crear')?.classList.remove('show');
      document.getElementById('msg-categoria-crear')?.classList.remove('show');

      if(!nombreCategoria.value.trim()){
        nombreCategoria.classList.add('is-invalid');
        document.getElementById('msg-nombre-crear')?.classList.add('show');
        ok = false;
      }
      if(!categoriaListaCrear.value){
        categoriaListaCrear.classList.add('is-invalid');
        document.getElementById('msg-categoria-crear')?.classList.add('show');
        ok = false;
      }

      if(!ok){
        showBanner(document.getElementById('banner-crear'), 'error', 'Completa los campos requeridos en Crear.');
        return;
      }

      showBanner(document.getElementById('banner-crear'), 'success', 'Categoría creada (demo).');
      formCrear.reset();
    });

    btnCancelarCrear?.addEventListener('click', ()=>{
      formCrear.reset();
      [nombreCategoria, categoriaListaCrear].forEach(el=> el.classList.remove('is-invalid'));
      document.getElementById('msg-nombre-crear')?.classList.remove('show');
      document.getElementById('msg-categoria-crear')?.classList.remove('show');
      document.getElementById('banner-crear')?.classList.remove('show');
    });
  }

  // -------- Editar --------
  const formEditar = document.getElementById('formEditarCategoria');
  const categoriaEditar = document.getElementById('categoriaEditar');
  const nombreAnterior = document.getElementById('nombreAnterior');
  const nombreNuevo = document.getElementById('nombreNuevo');
  const btnIniciarEditar = document.getElementById('btnIniciarEditar');
  const btnCancelarEditar = document.getElementById('btnCancelarEditar');

  // Carga el nombre anterior de la categoría seleccionada en el campo correspondiente.
  function cargarNombreAnterior(){
    const sel = categoriaEditar.value;
    nombreAnterior.value = sel || '';
  }

  categoriaEditar?.addEventListener('change', cargarNombreAnterior);

  btnIniciarEditar?.addEventListener('click', ()=>{
    if(!categoriaEditar.value){
      categoriaEditar.classList.add('is-invalid');
      document.getElementById('msg-categoria-editar')?.classList.add('show');
      showBanner(document.getElementById('banner-editar'), 'error', 'Selecciona una categoría para editar.');
      return;
    }
    categoriaEditar.classList.remove('is-invalid');
    document.getElementById('msg-categoria-editar')?.classList.remove('show');
    cargarNombreAnterior();
    nombreNuevo.focus();
  });

  if(formEditar){
    formEditar.addEventListener('submit', (e)=>{
      e.preventDefault();
      let ok = true;

      [categoriaEditar, nombreNuevo].forEach(el=> el.classList.remove('is-invalid'));
      document.getElementById('msg-categoria-editar')?.classList.remove('show');
      document.getElementById('msg-nombre-nuevo')?.classList.remove('show');

      if(!categoriaEditar.value){ ok = false; categoriaEditar.classList.add('is-invalid'); document.getElementById('msg-categoria-editar')?.classList.add('show'); }
      if(!nombreNuevo.value.trim()){ ok = false; nombreNuevo.classList.add('is-invalid'); document.getElementById('msg-nombre-nuevo')?.classList.add('show'); }

      if(!ok){
        showBanner(document.getElementById('banner-editar'), 'error', 'Completa los campos requeridos en Editar.');
        return;
      }

      showBanner(document.getElementById('banner-editar'), 'success', 'Categoría editada (demo).');
      formEditar.reset();
      nombreAnterior.value = '';
    });

    btnCancelarEditar?.addEventListener('click', ()=>{
      formEditar.reset();
      nombreAnterior.value = '';
      [categoriaEditar, nombreNuevo].forEach(el=> el.classList.remove('is-invalid'));
      document.getElementById('msg-categoria-editar')?.classList.remove('show');
      document.getElementById('msg-nombre-nuevo')?.classList.remove('show');
      document.getElementById('banner-editar')?.classList.remove('show');
    });
  }
})();
