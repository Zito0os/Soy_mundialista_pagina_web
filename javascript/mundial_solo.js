/*
  Lógica para Mundial_solo.html
  - Render de publicaciones como tarjetas similares a miPerfil
  - Lazy loading (3 iniciales, luego +8 en filas de 4)
  - Filtro por categoría
  - Carrusel de grupos con tabla y lista de partidos
  - Click en partido abre página estadisticas_game.html con query params
  - Bracket de fase final renderizado en la misma página
*/

// ----- Datos de ejemplo -----
//arreglo de 40 elementos con datos variados
//.map para crear objetos de publicaciones recorre cada elemento del arrgelo
const POSTS = Array.from({ length: 40 }).map((_, i) => ({
  id: i + 1,
  titulo: [
    'Gol inolvidable',
    'Resumen del partido',
    'Curiosidades del torneo',
    'Top estadísticas',
    'Crónica de semifinal',
    'Jugador del partido',
  ][i % 6],
  texto:
    'Breve descripción de la publicación con detalles, análisis o una curiosidad interesante del Mundial.',
  img: 'imagenes/noticia_1_img.jpg',
  likes: Math.floor(Math.random() * 100),
  comentarios: Math.floor(Math.random() * 30),
  favs: Math.floor(Math.random() * 20),
  categoria: ['noticias', 'curiosidades', 'estadisticas'][i % 3],
}));

//math decimal aleatorio entre 0 y 1
//multiplica por 30 y redondea al cercano entero

// Comentarios de muestra para poblar la UI (similar a miPerfil)
//pueden ser 2 o 3 comentarios por publicación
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

// Datos de grupos con standings + partidos
const GRUPOS = {
  A: {
    tabla: [
      { eq: 'Países Bajos', pj: 3, g: 2, e: 1, p: 0, gf: 5, gc: 1, pts: 7 },
      { eq: 'Senegal', pj: 3, g: 2, e: 0, p: 1, gf: 5, gc: 4, pts: 6 },
      { eq: 'Ecuador', pj: 3, g: 1, e: 1, p: 1, gf: 4, gc: 3, pts: 4 },
      { eq: 'Qatar', pj: 3, g: 0, e: 0, p: 3, gf: 1, gc: 7, pts: 0 },
    ],
    partidos: [
      { id: 'A1', a: 'Qatar', b: 'Ecuador', r: '0-2', fecha: '20-Nov', hora: '17:00', estadio: 'Al Bayt' },
      { id: 'A2', a: 'Senegal', b: 'Países Bajos', r: '0-2', fecha: '21-Nov', hora: '17:00', estadio: 'Al Thumama' },
      { id: 'A3', a: 'Qatar', b: 'Senegal', r: '1-3', fecha: '25-Nov', hora: '14:00', estadio: 'Al Thumama' },
      { id: 'A4', a: 'Países Bajos', b: 'Ecuador', r: '1-1', fecha: '25-Nov', hora: '17:00', estadio: 'Khalifa' },
    ],
  },
  B: {
    tabla: [
      { eq: 'Inglaterra', pj: 3, g: 2, e: 1, p: 0, gf: 9, gc: 2, pts: 7 },
      { eq: 'EE. UU.', pj: 3, g: 1, e: 2, p: 0, gf: 2, gc: 1, pts: 5 },
      { eq: 'Irán', pj: 3, g: 1, e: 0, p: 2, gf: 4, gc: 7, pts: 3 },
      { eq: 'Gales', pj: 3, g: 0, e: 1, p: 2, gf: 1, gc: 6, pts: 1 },
    ],
    partidos: [
      { id: 'B1', a: 'Inglaterra', b: 'Irán', r: '6-2', fecha: '21-Nov', hora: '13:00', estadio: 'Khalifa' },
      { id: 'B2', a: 'EE. UU.', b: 'Gales', r: '1-1', fecha: '21-Nov', hora: '19:00', estadio: 'Ahmad bin Ali' },
      { id: 'B3', a: 'Gales', b: 'Irán', r: '0-2', fecha: '25-Nov', hora: '13:00', estadio: 'Ahmad bin Ali' },
      { id: 'B4', a: 'Inglaterra', b: 'EE. UU.', r: '0-0', fecha: '25-Nov', hora: '19:00', estadio: 'Al Bayt' },
      { id: 'B5', a: 'Gales', b: 'Inglaterra', r: '0-3', fecha: '29-Nov', hora: '19:00', estadio: 'Ahmad bin Ali' },
      { id: 'B6', a: 'Irán', b: 'EE. UU.', r: '0-1', fecha: '29-Nov', hora: '19:00', estadio: 'Al Thumama' },
    ],
  },
};

// ----- Render Publicaciones -----
const grid = document.getElementById('postsGrid');
const btnCargarMas = document.getElementById('btnCargarMas');
const filtro = document.getElementById('filtroCategoria');

let visibleCount = 0;
const FIRST_LOAD = 3; // iniciales
const LOAD_STEP = 8; // por click

function crearCard(post) {
  const art = document.createElement('article');
  art.className = 'post-card';
  art.dataset.category = post.categoria;
  art.innerHTML = `
    <div class="post-media"><img src="${post.img}" alt="${post.titulo}"></div>
    <div class="post-body">
      <h3 class="post-title">${post.titulo}</h3>
      <div class="post-category"><span class="label">Categoría:</span> ${post.categoria}</div>
      <p class="post-text">${post.texto}</p>
      <div class="post-meta">
        <div class="meta-left">
          <button class="icon-btn like-btn" aria-pressed="false">❤ <span class="count">${post.likes}</span></button>
          <button class="icon-btn comment-btn">💬 <span class="count">${post.comentarios}</span></button>
        </div>
        <div class="meta-right">
          <button class="icon-btn fav-btn" aria-pressed="false">★ <span class="count">${post.favs}</span></button>
        </div>
      </div>

      <!-- Sección de comentarios, igual que en miPerfil -->
      <div class="comments-section" style="display: none;">
        <div class="comments-list">
          ${sampleCommentsHTML(post.id)}
        </div>
        <div class="comment-form">
          <img src="imagenes/Ronaldo_Brasil.png" alt="Tu foto" class="comment-avatar">
          <div class="comment-input-wrapper">
            <textarea class="comment-input" placeholder="Escribe un comentario..." rows="2"></textarea>
            <button class="btn-send-comment">Enviar</button>
          </div>
        </div>
      </div>
    </div>
  `;
  return art;
}

function postsFiltrados() {
  const val = filtro?.value || 'all';
  return POSTS.filter(p => val === 'all' ? true : p.categoria === val);
}

function renderMore(initial = false) {
  const fuente = postsFiltrados();
  if (initial) {
    grid.innerHTML = '';
    visibleCount = 0;
  }

  const toAdd = visibleCount === 0 ? FIRST_LOAD : LOAD_STEP;
  const slice = fuente.slice(visibleCount, visibleCount + toAdd);
  slice.forEach(p => grid.appendChild(crearCard(p)));
  visibleCount += slice.length;

  // botón visible si aún hay más
  const hasMore = visibleCount < fuente.length;
  btnCargarMas.style.display = hasMore ? 'inline-flex' : 'none';
}

filtro?.addEventListener('change', () => renderMore(true));
btnCargarMas?.addEventListener('click', () => renderMore());

// ----- Render Grupos: carrusel + tabla + partidos -----
const track = document.getElementById('trackGrupos');

function buildCarousel() {
  // Chips y paneles ya están en HTML; solo añadimos manejadores
  track.querySelectorAll('.grupo-chip').forEach(btn => {
    btn.addEventListener('click', () => selectGroup(btn.dataset.grupo));
  });
}

//devuelve un arreglo de filas tr con datos de la tabla
//btn es cada objeto de la tabla
//para que todos tengan un evento click

function selectGroup(key) {
  // marcar chip seleccionado
  track.querySelectorAll('.grupo-chip').forEach(b => b.setAttribute('aria-selected', String(b.dataset.grupo === key)));
  // mostrar panel correspondiente
  document.querySelectorAll('.grupo-panel').forEach(p => {
    if (p.dataset.grupo === key) p.classList.remove('hidden');
    else p.classList.add('hidden');
  });
}

// navegación carrusel simple
document.getElementById('prevGrupo')?.addEventListener('click', () => (track.scrollLeft -= 200));
document.getElementById('nextGrupo')?.addEventListener('click', () => (track.scrollLeft += 200));

function buildStatsUrl(m){
  const params = new URLSearchParams({
    a: m.a, b: m.b, r: m.r || '-', fecha: m.fecha, hora: m.hora || '', estadio: m.estadio || '',
    liga: 'Copa del Mundo 2022'
  });
  return `estadisticas_game.html?${params.toString()}`;
}

// Bracket estático en HTML, no se renderiza por JS

// Inicio
window.addEventListener('DOMContentLoaded', () => {
  renderMore(true);
  buildCarousel();
  selectGroup('A');
});

// ----- Interacciones de publicaciones (tal cual miPerfil) -----
if (grid) {
  grid.addEventListener('click', (e) => {
    const likeBtn = e.target.closest('.like-btn');
    const favBtn = e.target.closest('.fav-btn');
    const commentBtn = e.target.closest('.comment-btn');
    const sendBtn = e.target.closest('.btn-send-comment');
    if (likeBtn) toggleLike(likeBtn);
    if (favBtn) toggleFav(favBtn);
    if (commentBtn) toggleComments(commentBtn);
    if (sendBtn) handleCommentSubmit(sendBtn);
  });
}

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

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function animatePulse(el) {
  if (el.animate) {
    el.animate([
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(1.12)', opacity: 1 },
      { transform: 'scale(1)', opacity: 1 }
    ], { duration: 340, easing: 'cubic-bezier(.2,.9,.2,1)' });
  }
}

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
