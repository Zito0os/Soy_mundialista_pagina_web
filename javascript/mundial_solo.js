/*
  Lógica para Mundial_solo.html
  - Render de publicaciones como tarjetas similares a miPerfil
  - Lazy loading (3 iniciales, luego +8 en filas de 4)
  - Filtro por categoría
  - Carrusel de grupos con tabla y lista de partidos
  - Click en partido abre página estadisticas_game.html con query params
  - Bracket de fase final renderizado en la misma página
*/

// ----- Datos de ejemplo (puedes conectar a tu backend después) -----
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
