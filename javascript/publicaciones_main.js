// JS de Publicaciones: lazy loading + filtros por categoría
// Importante: no se crean elementos, solo se muestran/ocultan los que ya existen en el HTML.

(function(){
  'use strict';

  // Utilidades
  const showNextBatch = (container, batchSize = 4) => {
    // Solo considerar tarjetas actualmente "filtradas" (display != 'none')
    const hidden = Array.from(container.querySelectorAll('.post-card.is-hidden'))
      .filter(el => el.style.display !== 'none');
    hidden.slice(0, batchSize).forEach(el => el.classList.remove('is-hidden'));
    return hidden.length - batchSize; // restantes
  };

  const wireLoadMore = (btn, container) => {
    if(!btn || !container) return;
    btn.addEventListener('click', () => {
      const remaining = showNextBatch(container, 4);
      if(remaining <= 0) btn.setAttribute('disabled', 'true');
    });
  };

  // Fuerza que queden visibles exactamente N (ignora el estado anterior)
  const ensureInitialHiding = (container, visible = 4) => {
    if(!container) return;
    const cards = Array.from(container.querySelectorAll('.post-card'))
      .filter(el => el.style.display !== 'none');
    cards.forEach((card, idx) => {
      if (idx < visible) card.classList.remove('is-hidden');
      else card.classList.add('is-hidden');
    });
  };

  // Infinite scroll: una tanda por cada evento de scroll del usuario
  const wireInfiniteScroll = (sentinel, btn, container, armOnClick = true) => {
    if(!sentinel || !('IntersectionObserver' in window)) return;
    let armed = false;   // habilitado por scroll del usuario
    let loading = false;

    const armOnScroll = () => { armed = true; };
    window.addEventListener('scroll', armOnScroll, { passive: true });
    if (armOnClick && btn) btn.addEventListener('click', armOnScroll);

    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if(entry.isIntersecting && armed && !btn?.disabled && !loading) {
          loading = true;
          armed = false; // requerirá otro scroll para la próxima tanda
          const remaining = showNextBatch(container, 4);
          if(remaining <= 0) {
            btn?.setAttribute('disabled', 'true');
            io.disconnect();
          }
          setTimeout(() => loading = false, 120);
        }
      })
    }, { rootMargin: '200px 0px' });

    io.observe(sentinel);
  };

  const updateActiveFilter = (bar, target) => {
    Array.from(bar.querySelectorAll('.filtro')).forEach(f => f.classList.toggle('active', f === target));
  };

  const applyFilter = (container, filter) => {
    const cards = Array.from(container.querySelectorAll('.post-card'));
    cards.forEach(card => {
      const cat = (card.getAttribute('data-category') || '').toLowerCase();
      const match = filter === 'todas' || filter === cat;
      card.style.display = match ? '' : 'none';
    });
    // Reinicia paginación tras filtrar
    ensureInitialHiding(container, 4);
    // si tras filtrar ya no hay ocultos, deshabilitar botón
    const btn = container.id === 'gridTendencias' ? document.getElementById('moreTendencias') : document.getElementById('moreTodas');
    if(btn){
      const hiddenCount = Array.from(container.querySelectorAll('.post-card.is-hidden')).filter(el => el.style.display !== 'none').length;
      if(hiddenCount <= 0) btn.setAttribute('disabled','true'); else btn.removeAttribute('disabled');
    }
  };

  // Inicialización
  document.addEventListener('DOMContentLoaded', () => {
    // Tendencias
    const gridT = document.getElementById('gridTendencias');
    const btnT = document.getElementById('moreTendencias');
    const sentinelT = document.querySelector('.sentinel[data-section="tendencias"]');
  ensureInitialHiding(gridT, 4);
  wireLoadMore(btnT, gridT);
  wireInfiniteScroll(sentinelT, btnT, gridT, true);
  // deshabilitar si no hay más
  if(btnT){
    const hiddenT = gridT?.querySelectorAll('.post-card.is-hidden').length || 0;
    if(hiddenT <= 0) btnT.setAttribute('disabled','true');
  }

    // Todas las publicaciones
    const gridA = document.getElementById('gridTodas');
    const btnA = document.getElementById('moreTodas');
    const sentinelA = document.querySelector('.sentinel[data-section="todas"]');
  ensureInitialHiding(gridA, 4);
  wireLoadMore(btnA, gridA);
  // Scroll infinito desactivado en "Todas": solo botón para cargar más.
  if(btnA){
    const hiddenA = gridA?.querySelectorAll('.post-card.is-hidden').length || 0;
    if(hiddenA <= 0) btnA.setAttribute('disabled','true');
  }

    // Filtros
    const bar = document.querySelector('.todas-publicaciones .filtro-categorias');
    if(bar){
      bar.addEventListener('click', (e) => {
        const btn = e.target.closest('.filtro');
        if(!btn) return;
        const filter = (btn.getAttribute('data-filter') || 'todas').toLowerCase();
        updateActiveFilter(bar, btn);
        applyFilter(gridA, filter);
      });
    }

    // Interacciones de like/fav para que coincida con miPerfil (solo UI)
    function onMetaClick(e){
      const likeBtn = e.target.closest('.like-btn');
      const favBtn = e.target.closest('.fav-btn');
      if(likeBtn){
        const countEl = likeBtn.querySelector('.count');
        let count = parseInt(countEl?.textContent || '0', 10);
        const liked = likeBtn.classList.toggle('liked');
        likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
        count = Math.max(0, count + (liked ? 1 : -1));
        if(countEl) countEl.textContent = String(count);
      }
      if(favBtn){
        const countEl = favBtn.querySelector('.count');
        let count = parseInt(countEl?.textContent || '0', 10);
        const fav = favBtn.classList.toggle('favorited');
        favBtn.setAttribute('aria-pressed', fav ? 'true' : 'false');
        count = Math.max(0, count + (fav ? 1 : -1));
        if(countEl) countEl.textContent = String(count);
      }
    }
    document.getElementById('gridTendencias')?.addEventListener('click', onMetaClick);
    document.getElementById('gridTodas')?.addEventListener('click', onMetaClick);
  });
})();
