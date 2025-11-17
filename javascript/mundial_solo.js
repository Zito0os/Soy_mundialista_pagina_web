/*
  Lógica para Mundial_solo.html
  - Render de publicaciones como tarjetas similares a miPerfil
  - Lazy loading (3 iniciales, luego +8 en filas de 4)
  - Filtro por categoría
  - Carrusel de grupos con tabla y lista de partidos
  - Click en partido abre página estadisticas_game.html con query params
  - Bracket de fase final renderizado en la misma página
  - Carga dinámica por año (?year=YYYY | ?anio=YYYY) desde data/mundiales.json
*/

// ----- Datos de ejemplo (Publicaciones) -----
const POSTS = Array.from({ length: 40 }).map((_, i) => ({
  id: i + 1,
  tituloKey: `wcSolo.posts.title${(i % 6) + 1}`,
  textoKey: 'wcSolo.posts.desc',
  img: 'imagenes/noticia_1_img.jpg',
  likes: Math.floor(Math.random() * 100),
  comentarios: Math.floor(Math.random() * 30),
  favs: Math.floor(Math.random() * 20),
  categoria: ['noticias', 'curiosidades', 'estadisticas'][i % 3],
}));

const SAMPLE_AUTHORS_KEYS = [
  'wcSolo.posts.comments.author1',
  'wcSolo.posts.comments.author2',
  'wcSolo.posts.comments.author3',
  'wcSolo.posts.comments.author4',
  'wcSolo.posts.comments.author5',
  'wcSolo.posts.comments.author6'
];
const SAMPLE_TEXTS_KEYS = [
  'wcSolo.posts.comments.text1',
  'wcSolo.posts.comments.text2',
  'wcSolo.posts.comments.text3',
  'wcSolo.posts.comments.text4',
  'wcSolo.posts.comments.text5',
  'wcSolo.posts.comments.text6'
];
const SAMPLE_TIMES = ['Hace 30 min', 'Hace 1 hora', 'Hace 3 horas', 'Hace 1 día'];

function sampleCommentsHTML(seed = 0) {
  const n = 2 + (seed % 2);
  let html = '';
  for (let i = 0; i < n; i++) {
    const aKey = SAMPLE_AUTHORS_KEYS[(seed + i) % SAMPLE_AUTHORS_KEYS.length];
    const tKey = SAMPLE_TEXTS_KEYS[(seed + i) % SAMPLE_TEXTS_KEYS.length];
    const time = SAMPLE_TIMES[i % SAMPLE_TIMES.length];
    html += `
      <div class="comment-item">
        <img src="imagenes/messi.jpeg" alt="Usuario" class="comment-avatar">
        <div class="comment-content">
          <div class="comment-header">
            <span class="comment-author" data-i18n="${aKey}"></span>
            <span class="comment-time">${time}</span>
          </div>
          <p class="comment-text" data-i18n="${tKey}"></p>
        </div>
      </div>
    `;
  }
  return html;
}

// ----- Utilidades dinámicas -----
function getYearParam() {
  const p = new URLSearchParams(window.location.search);
  const year = p.get('year') || p.get('anio');
  const y = parseInt(year || '2022', 10);
  return isNaN(y) ? 2022 : y;
}

function buildLiga(year){
  return `Copa del Mundo ${year}`;
}

function buildStatsUrl(m, year){
  const params = new URLSearchParams({
    a: m.a || '',
    b: m.b || '',
    r: m.r || '-',
    fecha: m.fecha || '',
    hora: m.hora || '',
    estadio: m.estadio || '',
    liga: buildLiga(year)
  });
  return `estadisticas_game.html?${params.toString()}`;
}

async function loadMundiales() {
  const res = await fetch('data/mundiales.json', { cache: 'no-store' });
  if (!res.ok) throw new Error('No se pudo cargar mundiales.json');
  return res.json();
}

// Genera estructura por defecto (grupos y fase final) cuando no hay datos del año
function buildDefaultTournament(year){
  const groupKeys = ['A','B','C','D','E','F'];
  const grupos = groupKeys.reduce((acc,k)=>{
    acc[k] = { tabla: [], partidos: [] };
    return acc;
  }, {});
  const placeholder = { a: 'Por definir', b: 'Por definir', r: '-' };
  const faseFinal = {
    octavos: Array.from({length:8}, ()=> ({...placeholder})),
    cuartos: Array.from({length:4}, ()=> ({...placeholder})),
    semifinal: Array.from({length:2}, ()=> ({...placeholder})),
    final: [ { ...placeholder } ]
  };
  return {
    year,
    host: '—',
    dates: '',
    teams: '',
    image: '',
    description: 'Información próximamente.',
    grupos,
    faseFinal
  };
}

// ----- Banderas: utilitario para obtener la ruta del icono -----
function flagPathForTeam(name = ''){
  const n = (name || '')
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/\./g,'')
    .replace(/\s+/g,' ');
  // Mapeo explícito a archivos disponibles en ./imagenes
  const MAP = {
    // Conjunto base (ya presentes en /imagenes en su mayoría)
    'argentina': 'argentina.webp',
    'australia': 'australia.webp',
    'francia': 'francia.webp',
    'polonia': 'polonia.png',
    'paises bajos': 'paises_bajos.png',
    'holanda': 'paises_bajos.png',
    'ee uu': 'usa.webp',
    'eeuu': 'usa.webp',
    'estados unidos': 'usa.webp',
    'inglaterra': 'inglaterra.png',
    'senegal': 'senegal.webp',
    'croacia': 'croacia.png',
    'marruecos': 'marruecos.webp',
    'brasil': 'brasil_bandera.png',
    'alemania': 'alemania.png',
    'espana': 'españa.jpg', // el archivo en disco contiene ñ
    'españa': 'españa.jpg',
    'italia': 'italia.png',
    'rusia': 'russia.png',
    'uruguay': 'uruguay.webp',
    'corea del sur': 'corea_bandera.png',
    'corea': 'corea.png',

    // Ampliación KO 1994–2022 (crea los nombres aunque no existan aún)
    'japon': 'japon.png',
    'japón': 'japon.png',
    'portugal': 'portugal.png',
    'suiza': 'suiza.png',
    'mexico': 'mexico.png',
    'méxico': 'mexico.png',
    'belgica': 'belgica.png',
    'bélgica': 'belgica.png',
    'dinamarca': 'dinamarca.png',
    'suecia': 'suecia.png',
    'colombia': 'colombia.png',
    'argelia': 'argelia.png',
    'grecia': 'grecia.png',
    'costa rica': 'costa_rica.png',
    'ucrania': 'ucrania.png',
    'ecuador': 'ecuador.png',
    'paraguay': 'paraguay.png',
    'turquia': 'turquia.png',
    'turquía': 'turquia.png',
    'irlanda': 'irlanda.png',
    'irlanda del norte': 'irlanda_del_norte.webp',
    'yugoslavia': 'yugoslavia.png',
    'nigeria': 'nigeria.png',
    'rumania': 'rumania.png',
    'romania': 'rumania.webp',
    'arabia saudita': 'arabia_saudita.png',
    'arabia saudi': 'arabia_saudita.png',
    'bulgaria': 'bulgaria.png',
    'noruega': 'noruega.png',
    'nigeria': 'nigeria.png',
    'ghana': 'ghana.png',
    'chile': 'chile.png',
    'eslovaquia': 'eslovaquia.png',
    'eslovenia': 'eslovenia.webp',
    'camerun': 'camerun.png',
    'camerún': 'camerun.png',
    'rusia federacion': 'russia.png',
    'corea del norte': 'corea_del_norte.webp',
    'arabia': 'arabia_saudita.webp',
    'marruecos': 'marruecos.webp'
  };
  const file = MAP[n] || '';
  return file ? `imagenes/${file}` : '';
}

// Utility to re-apply i18n translations after dynamic content injection
function reapplyI18n(){
  if(window.i18nReapply){
    window.i18nReapply();
  }
}

// ----- Render header -----
function renderHeader(data){
  const img = document.querySelector('.imagen-mundial');
  const titulo = document.getElementById('tituloMundial');
  const ul = document.querySelector('.datos-mundial');
  const intro = document.querySelector('.intro');
  if (titulo){
    if(data.year === 2022){
      titulo.setAttribute('data-i18n','wcSolo.cardTitle2022');
    }
    titulo.textContent = `Mundial ${data.year}`;
  }
  if (img && data.image) img.src = data.image;
  if (ul) {
    ul.innerHTML = '';
    const items = [
      { k: 'Sede', key: 'wcSolo.hostLabel', v: data.host, vKey: 'wcSolo.hostValue2022' },
      { k: 'Fechas', key: 'wcSolo.datesLabel', v: data.dates },
      { k: 'Equipos', key: 'wcSolo.teamsLabel', v: data.teams },
      { k: 'Campeón', key: 'wcSolo.winnerLabel', v: data.champion, vKey: 'wcSolo.championValue2022' },
      { k: 'Subcampeón', key: 'wcSolo.runnerUpLabel', v: data.runnerUp, vKey: 'wcSolo.runnerUpValue2022' },
      { k: 'Goleador', key: 'wcSolo.scorerLabel', v: data.topScorer, vKey: 'wcSolo.scorerValue2022' },
    ];
    items.forEach(it => {
      if (it.v === undefined || it.v === null || it.v === '') return;
      const li = document.createElement('li');
      const label = `<strong data-i18n="${it.key}">${it.k}:</strong>`;
      const value = it.vKey ? `<span data-i18n="${it.vKey}">${it.v}</span>` : it.v;
      li.innerHTML = `${label} ${value}`;
      ul.appendChild(li);
    });
  }
  if (intro && data.description){
    if(data.year === 2022){ intro.setAttribute('data-i18n','wcSolo.summary2022'); }
    intro.textContent = data.description;
  }
  reapplyI18n();
}

// ----- Render grupos (dinámico: A..H o A..F según data) -----
function ensureGroupPanel(key){
  const container = document.getElementById('gruposContainer');
  if (!container) return null;
  let panel = container.querySelector(`.grupo-panel[data-grupo="${key}"]`);
  if (panel) return panel;
  panel = document.createElement('section');
  panel.className = 'grupo-panel hidden';
  panel.dataset.grupo = key;
  panel.innerHTML = `
    <div class="tabla-grupo"></div>
    <div class="lista-partidos"></div>`;
  container.appendChild(panel);
  return panel;
}

function renderGroupPanel(key, group, year){
  const panel = ensureGroupPanel(key);
  if (!panel) return;
  const tablaWrap = panel.querySelector('.tabla-grupo');
  const partidosWrap = panel.querySelector('.lista-partidos');

  if (!group || !Array.isArray(group.tabla) || group.tabla.length === 0) {
    if (tablaWrap) tablaWrap.innerHTML = '<div style="padding:16px;color:#9aa3b2">Próximamente…</div>';
    if (partidosWrap) partidosWrap.innerHTML = '<div style="padding:16px;color:#9aa3b2">Partidos próximamente.</div>';
    return;
  }

  if (tablaWrap) {
    tablaWrap.innerHTML = `
      <table>
        <thead>
          <tr>
            <th style="text-align:left;padding-left:14px" data-i18n="wcSolo.table.team">Equipo</th>
            <th data-i18n="wcSolo.table.played">PJ</th>
            <th data-i18n="wcSolo.table.won">G</th>
            <th data-i18n="wcSolo.table.draw">E</th>
            <th data-i18n="wcSolo.table.lost">P</th>
            <th data-i18n="wcSolo.table.goalsFor">GF</th>
            <th data-i18n="wcSolo.table.goalsAgainst">GC</th>
            <th data-i18n="wcSolo.table.points">Pts</th>
          </tr>
        </thead>
        <tbody></tbody>
      </table>`;
    const tbody = tablaWrap.querySelector('tbody');
    group.tabla.forEach(row => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td style="text-align:left;padding-left:14px">${row.eq}</td>
        <td>${row.pj}</td><td>${row.g}</td><td>${row.e}</td><td>${row.p}</td><td>${row.gf}</td><td>${row.gc}</td>
        <td><strong>${row.pts}</strong></td>`;
      tbody.appendChild(tr);
    });
  }

  if (partidosWrap) {
    partidosWrap.innerHTML = '';
    (group.partidos || []).forEach(m => {
      const art = document.createElement('article');
      art.className = 'partido';
      const vs = m.r || '-';
      const info = [m.fecha, m.hora, m.estadio].filter(Boolean).join(' · ');
      art.innerHTML = `
        <div class="equipo">${m.a}</div>
        <div class="marcador">${vs}</div>
        <div class="equipo" style="text-align:right">${m.b}</div>
        <a class="btn-mini" href="${buildStatsUrl(m, year)}">Estadísticas</a>
        <div class="info">${info}</div>`;
      partidosWrap.appendChild(art);
    });
  }
}

function renderGroups(grupos, year){
  const track = document.getElementById('trackGrupos');
  const container = document.getElementById('gruposContainer');
  if (track) track.innerHTML = '';
  if (container) container.innerHTML = '';
  const keys = grupos ? Object.keys(grupos) : [];
  // crear chips
  keys.forEach((k, idx) => {
    const btn = document.createElement('button');
    btn.className = 'grupo-chip';
    btn.setAttribute('role','tab');
    btn.dataset.grupo = k;
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.setAttribute('data-i18n', `wcSolo.group${k}`);
    btn.textContent = `Grupo ${k}`;
    btn.addEventListener('click', () => selectGroup(k));
    track && track.appendChild(btn);
    // preparar panel
    ensureGroupPanel(k);
  });
  // render contenido
  keys.forEach(k => renderGroupPanel(k, grupos[k], year));
  // seleccionar primero
  if (keys.length) selectGroup(keys[0]);
  reapplyI18n();
}

// ----- Render Fase Final -----
function renderFaseFinal(data){
  const container = document.querySelector('#bracketContainer .bracket-grid');
  if (!container) return;
  const fase = data.faseFinal || {};
  const orden = [
    { key: 'octavos', title: 'Octavos' },
    { key: 'cuartos', title: 'Cuartos' },
    { key: 'semifinal', title: 'Semifinal' },
    { key: 'final', title: 'Final' },
  ];
  const year = data.year;
  container.innerHTML = '';
  orden.forEach(({key, title}) => {
    const lista = Array.isArray(fase[key]) ? fase[key] : [];
    if (!lista.length) return;
    const stack = document.createElement('div');
    stack.className = 'stack';
    const h = document.createElement('h5');
    h.className = 'round-title';
    h.setAttribute('data-i18n', title); // relies on existing keys Octavos/Cuartos/Semifinal/Final
    h.textContent = title;
    stack.appendChild(h);
    lista.forEach(m => {
      const a = document.createElement('a');
      a.className = 'match-node';
      a.href = buildStatsUrl(m, year);
      const fa = flagPathForTeam(m.a || '');
      const fb = flagPathForTeam(m.b || '');
      const imgA = fa ? `<img class="team-flag" src="${fa}" alt="${m.a || ''}" onerror="this.style.display='none'">` : '';
      const imgB = fb ? `<img class="team-flag" src="${fb}" alt="${m.b || ''}" onerror="this.style.display='none'">` : '';
      a.innerHTML = `
        <div class="vs-row">
          <div class="team-col"><span class="team">${m.a || '-'} </span>${imgA}</div>
          <span class="vs" data-i18n="wcSolo.vs">VS</span>
          <div class="team-col right"><span class="team">${m.b || '-'} </span>${imgB}</div>
        </div>
        <div class="meta"><span data-i18n="wcSolo.scoreLabel">Marcador:</span> ${m.r || '-'} </div>`;
      stack.appendChild(a);
    });
    container.appendChild(stack);
  });
  reapplyI18n();
}

// ----- Render Publicaciones -----
const grid = document.getElementById('postsGrid');
const btnCargarMas = document.getElementById('btnCargarMas');
const filtro = document.getElementById('filtroCategoria');

let visibleCount = 0;
const FIRST_LOAD = 3;
const LOAD_STEP = 8;

function crearCard(post) {
  const art = document.createElement('article');
  art.className = 'post-card';
  art.dataset.category = post.categoria;
  const catKey = `wcSolo.posts.cat.${post.categoria}`;
  art.innerHTML = `
    <div class="post-media"><img src="${post.img}" alt="Post image"></div>
    <div class="post-body">
      <h3 class="post-title" data-i18n="${post.tituloKey}"></h3>
      <div class="post-category"><span class="label" data-i18n="wcSolo.posts.categoryLabel"></span> <span data-i18n="${catKey}"></span></div>
      <p class="post-text" data-i18n="${post.textoKey}"></p>
      <div class="post-meta">
        <div class="meta-left">
          <button class="icon-btn like-btn" aria-pressed="false">❤ <span class="count">${post.likes}</span></button>
          <button class="icon-btn comment-btn">💬 <span class="count">${post.comentarios}</span></button>
        </div>
        <div class="meta-right">
          <button class="icon-btn fav-btn" aria-pressed="false">★ <span class="count">${post.favs}</span></button>
        </div>
      </div>

      <div class="comments-section" style="display: none;">
        <div class="comments-list">
          ${sampleCommentsHTML(post.id)}
        </div>
        <div class="comment-form">
          <img src="imagenes/Ronaldo_Brasil.png" alt="User photo" class="comment-avatar">
          <div class="comment-input-wrapper">
            <textarea class="comment-input" data-i18n-placeholder="wcSolo.posts.commentPlaceholder" placeholder="Escribe un comentario..." rows="2"></textarea>
            <button class="btn-send-comment" data-i18n="wcSolo.posts.sendBtn"></button>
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
  const hasMore = visibleCount < fuente.length;
  if (btnCargarMas) btnCargarMas.style.display = hasMore ? 'inline-flex' : 'none';
  reapplyI18n();
}

filtro?.addEventListener('change', () => renderMore(true));
btnCargarMas?.addEventListener('click', () => renderMore());

// ----- Carrusel de grupos (tabs) -----
const track = document.getElementById('trackGrupos');

function buildCarousel() {
  if (!track) return;
  track.querySelectorAll('.grupo-chip').forEach(btn => {
    btn.addEventListener('click', () => selectGroup(btn.dataset.grupo));
  });
}

function selectGroup(key) {
  if (!track) return;
  track.querySelectorAll('.grupo-chip').forEach(b => b.setAttribute('aria-selected', String(b.dataset.grupo === key)));
  document.querySelectorAll('.grupo-panel').forEach(p => {
    if (p.dataset.grupo === key) p.classList.remove('hidden');
    else p.classList.add('hidden');
  });
}

document.getElementById('prevGrupo')?.addEventListener('click', () => (track.scrollLeft -= 200));
document.getElementById('nextGrupo')?.addEventListener('click', () => (track.scrollLeft += 200));

// ----- Inicio -----
window.addEventListener('DOMContentLoaded', async () => {
  renderMore(true);
  buildCarousel();

  try {
    const y = getYearParam();
    const dataset = await loadMundiales();
    const data = dataset[String(y)];
    const toRender = (data && data.grupos) ? data : buildDefaultTournament(y);
    renderHeader(toRender);
    renderGroups(toRender.grupos, y);
    renderFaseFinal(toRender);
  } catch (err) {
    console.warn('Fallo al cargar datos dinámicos:', err);
    // Fallback absoluto si incluso falla la carga
    try{
      const y = getYearParam();
      const def = buildDefaultTournament(y);
      renderHeader(def);
      renderGroups(def.grupos, y);
      renderFaseFinal(def);
    }catch(e){ /* noop */ }
  }
});

// ----- Interacciones de publicaciones -----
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
