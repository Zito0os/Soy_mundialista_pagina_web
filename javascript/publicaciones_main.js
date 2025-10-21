// JS de Publicaciones: lazy loading + filtros por categoría
// Importante: no se crean elementos, solo se muestran/ocultan los que ya existen en el HTML.

(function(){
  // Módulo de manejo de publicaciones: carga perezosa y filtros por categoría
  'use strict';

  // Utilidades
  const showNextBatch = (container, batchSize = 4) => {
    // Solo considerar tarjetas actualmente "filtradas" (display != 'none')
    const hidden = Array.from(container.querySelectorAll('.post-card.is-hidden'))
      .filter(el => el.style.display !== 'none');
    // Muestra el siguiente grupo de tarjetas de publicaciones ocultas (lazy loading), quitando la clase 'is-hidden' hasta el batchSize indicado.
    hidden.slice(0, batchSize).forEach(el => el.classList.remove('is-hidden'));
    return hidden.length - batchSize; // restantes
  };

  const wireLoadMore = (btn, container) => {
    if(!btn || !container) return;
    btn.addEventListener('click', () => {
      // Asocia el botón "Cargar más" para mostrar más publicaciones al hacer click, usando showNextBatch.
      const remaining = showNextBatch(container, 4);
      if(remaining <= 0) btn.setAttribute('disabled', 'true');
    });
  };

  // Fuerza que queden visibles exactamente N (ignora el estado anterior)
  const ensureInitialHiding = (container, visible = 4) => {
    if(!container) return;
    const cards = Array.from(container.querySelectorAll('.post-card'))
      .filter(el => el.style.display !== 'none');
    // Asegura que solo queden visibles exactamente N tarjetas de publicaciones; el resto se oculta con 'is-hidden'.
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
    // Inicializa la página de publicaciones: inyecta comentarios, configura lazy loading, scroll infinito y filtros al cargar el DOM.
    // Inyectar secciones de comentarios en todas las tarjetas existentes
    injectCommentsToAllCards();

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

    // Interacciones completas: like, fav, comment (igual que miPerfil)
    function onMetaClick(e){
      const likeBtn = e.target.closest('.like-btn');
      const favBtn = e.target.closest('.fav-btn');
      const commentBtn = e.target.closest('.comment-btn');
      const sendBtn = e.target.closest('.btn-send-comment');
      
      if(likeBtn) toggleLike(likeBtn);
      if(favBtn) toggleFav(favBtn);
      if(commentBtn) toggleComments(commentBtn);
      if(sendBtn) handleCommentSubmit(sendBtn);
    }
    
    document.getElementById('gridTendencias')?.addEventListener('click', onMetaClick);
    document.getElementById('gridTodas')?.addEventListener('click', onMetaClick);
  });

  // ===== FUNCIONES DE INTERACCIÓN (miPerfil-style) =====

  // Comentarios de muestra para poblar la UI
  const SAMPLE_AUTHORS = ['@maria_gomez','@carlos_futbol','@ana_deportes','@pedro_analyst','@futbol_lover','@historia_futbol'];
  const SAMPLE_TEXTS = [
    '¡Increíble análisis! Ese gol fue histórico.',
    'La táctica que usaron fue perfecta, muy buena explicación.',
    'Excelente resumen, muy completo con las estadísticas.',
    'Me encantaron las curiosidades que compartiste 👏',
    'Ese momento cambió el partido completamente 🔥',
    'Las anécdotas que compartiste son increíbles, no las conocía.'
  ];
  const SAMPLE_TIMES = ['Hace 30 min', 'Hace 1 hora', 'Hace 3 horas', 'Hace 1 día'];

  function sampleCommentsHTML(seed = 0) {
    const n = 2 + (seed % 2); // 2 o 3 comentarios
    let html = '';
    for (let i = 0; i < n; i++) {
      const a = SAMPLE_AUTHORS[(seed + i) % SAMPLE_AUTHORS.length];
      const t = SAMPLE_TEXTS[(seed + i) % SAMPLE_TEXTS.length];
      const time = SAMPLE_TIMES[i % SAMPLE_TIMES.length];
      html += `
        <div class="comment-item">
          <img src="imagenes/messi.jpeg" alt="Usuario" class="comment-avatar">
          <div class="comment-content">
            <div class="comment-header">
              <span class="comment-author">${a}</span>
              <span class="comment-time">${time}</span>
            </div>
            <p class="comment-text">${t}</p>
          </div>
        </div>
      `;
    }
    return html;
  }

  // Inyecta sección de comentarios a todas las tarjetas que no la tengan
  function injectCommentsToAllCards() {
    const allCards = document.querySelectorAll('.post-card');
    allCards.forEach((card, idx) => {
      // Si ya tiene comments-section, saltar
      if (card.querySelector('.comments-section')) return;
      
      const postBody = card.querySelector('.post-body');
      if (!postBody) return;

      const commentsSection = document.createElement('div');
      commentsSection.className = 'comments-section';
      commentsSection.style.display = 'none';
      commentsSection.innerHTML = `
        <div class="comments-list">
          ${sampleCommentsHTML(idx)}
        </div>
        <div class="comment-form">
          <img src="imagenes/Ronaldo_Brasil.png" alt="Tu foto" class="comment-avatar">
          <div class="comment-input-wrapper">
            <textarea class="comment-input" placeholder="Escribe un comentario..." rows="2"></textarea>
            <button class="btn-send-comment">Enviar</button>
          </div>
        </div>
      `;
      postBody.appendChild(commentsSection);
    });
  }

  // Toggle like
  function toggleLike(btn) {
    const countEl = btn.querySelector('.count');
    let count = parseInt(btn.dataset.count || countEl.textContent || '0', 10);
    const liked = btn.classList.toggle('liked');
    btn.setAttribute('aria-pressed', liked ? 'true' : 'false');
    if (liked) {
      count += 1;
      btn.dataset.count = count;
      animatePulse(btn);
    } else {
      count = Math.max(0, count - 1);
      btn.dataset.count = count;
    }
    countEl.textContent = count;
  }

  // Toggle favorite
  function toggleFav(btn) {
    const countEl = btn.querySelector('.count');
    let count = parseInt(countEl.textContent || '0', 10);
    const fav = btn.classList.toggle('favorited');
    btn.setAttribute('aria-pressed', fav ? 'true' : 'false');
    const postCard = btn.closest('.post-card');
    if (postCard) {
      if (fav) {
        postCard.dataset.isFavorite = 'true';
        count += 1;
        animatePulse(btn);
        showToast('Agregado a favoritos ⭐');
      } else {
        postCard.dataset.isFavorite = 'false';
        count = Math.max(0, count - 1);
        showToast('Removido de favoritos');
      }
    }
    countEl.textContent = count;
  }

  // Toggle comments section
  function toggleComments(btn) {
    const postCard = btn.closest('.post-card');
    if (!postCard) return;
    const commentsSection = postCard.querySelector('.comments-section');
    if (!commentsSection) return;
    const isVisible = commentsSection.style.display !== 'none';
    if (isVisible) {
      commentsSection.style.display = 'none';
    } else {
      commentsSection.style.display = 'block';
      setTimeout(() => {
        commentsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 100);
    }
  }

  // Handle comment submission
  function handleCommentSubmit(btn) {
    const commentForm = btn.closest('.comment-form');
    if (!commentForm) return;
    const textarea = commentForm.querySelector('.comment-input');
    const commentText = textarea.value.trim();
    if (!commentText) {
      showToast('Por favor escribe un comentario');
      return;
    }
    const postCard = btn.closest('.post-card');
    const commentsList = postCard.querySelector('.comments-list');
    const commentBtn = postCard.querySelector('.comment-btn');
    const newComment = document.createElement('div');
    newComment.className = 'comment-item';
    newComment.style.opacity = '0';
    newComment.innerHTML = `
      <img src="imagenes/Ronaldo_Brasil.png" alt="Usuario" class="comment-avatar">
      <div class="comment-content">
        <div class="comment-header">
          <span class="comment-author">@juan_perez</span>
          <span class="comment-time">Justo ahora</span>
        </div>
        <p class="comment-text">${escapeHtml(commentText)}</p>
      </div>
    `;
    commentsList.insertBefore(newComment, commentsList.firstChild);
    setTimeout(() => {
      newComment.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
      newComment.style.opacity = '1';
    }, 10);
    const countEl = commentBtn.querySelector('.count');
    let currentCount = parseInt(commentBtn.dataset.comments || countEl.textContent || '0', 10);
    currentCount += 1;
    commentBtn.dataset.comments = currentCount;
    countEl.textContent = currentCount;
    textarea.value = '';
    showToast('Comentario publicado ✓');
    setTimeout(() => {
      newComment.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 100);
  }

  // Escape HTML to prevent XSS
  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  // Pulse animation
  function animatePulse(el) {
    if (el.animate) {
      el.animate([
        { transform: 'scale(1)', opacity: 1 },
        { transform: 'scale(1.12)', opacity: 1 },
        { transform: 'scale(1)', opacity: 1 }
      ], { duration: 340, easing: 'cubic-bezier(.2,.9,.2,1)' });
    }
  }

  // Toast notification
  function showToast(text) {
    const t = document.createElement('div');
    t.className = 'mini-toast';
    t.textContent = text;
    document.body.appendChild(t);
    t.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
    setTimeout(() => {
      const anim = t.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 260, easing: 'ease-in' });
      anim.onfinish = () => t.remove();
    }, 1600);
  }

})();
