// Obtiene los parámetros de la URL para poblar la vista de estadísticas del partido.
function getParams(){
  const p = new URLSearchParams(location.search);
  return {
    a: p.get('a') || 'Equipo A',
    b: p.get('b') || 'Equipo B',
    r: p.get('r') || '-',
    fecha: p.get('fecha') || '',
    hora: p.get('hora') || '',
    estadio: p.get('estadio') || '',
    liga: p.get('liga') || 'Copa del Mundo',
  };
}

// Devuelve la ruta de la bandera para un equipo (misma normalización que en mundial_solo.js)
function flagPathForTeam(name = ''){
  const n = (name || '')
    .toString()
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g,'')
    .replace(/\./g,'')
    .replace(/\s+/g,' ');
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
    'espana': 'españa.webp', // el archivo en disco contiene ñ
    'españa': 'españa.webp',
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

//actualiza la informacion dependiendo de los parametros en la url
// Renderiza la información del partido y las métricas en la página usando los parámetros obtenidos.
function render(){
  const {a,b,r,fecha,hora,estadio,liga} = getParams();
  // Solo actualizamos textos; las banderas quedan fijas en HTML
  const nameA = document.getElementById('nameA');
  const nameB = document.getElementById('nameB');
  const score = document.getElementById('score');
  const meta = document.getElementById('meta');
  if(nameA) nameA.textContent = a;
  if(nameB) nameB.textContent = b;
  if(score) score.textContent = r;
  if(meta) meta.textContent = `${liga} · ${fecha} ${hora ? '· ' + hora : ''} · ${estadio}`;

  // Ajustar dinámicamente el enlace "Volver" al año correcto
  const backLink = document.querySelector('.back-link');
  if (backLink){
    const qs = new URLSearchParams(location.search);
    let year = qs.get('year') || qs.get('anio') || '';
    if (!year && liga){
      const m = liga.match(/(19|20)\d{2}/);
      if (m) year = m[0];
    }
    let backUrl = 'Mundial_solo.html';
    const ref = document.referrer || '';
    if (/Mundial_solo\.html/i.test(ref)) {
      backUrl = ref; // conservar filtros/scroll si viene directo
    } else if (year) {
      backUrl = `Mundial_solo.html?year=${encodeURIComponent(year)}`;
    }
    backLink.href = backUrl;
  }

  // Actualizar banderas dinámicamente
  const flagImgs = document.querySelectorAll('#statsHeader .team .flag');
  if (flagImgs && flagImgs.length >= 2){
    const srcA = flagPathForTeam(a);
    const srcB = flagPathForTeam(b);
    if (srcA){
      flagImgs[0].style.display = '';
      flagImgs[0].src = srcA;
      flagImgs[0].alt = a;
      flagImgs[0].onerror = () => { flagImgs[0].style.display = 'none'; };
    }
    if (srcB){
      flagImgs[1].style.display = '';
      flagImgs[1].src = srcB;
      flagImgs[1].alt = b;
      flagImgs[1].onerror = () => { flagImgs[1].style.display = 'none'; };
    }
  }

  // Los KPIs de ejemplo se mantienen en el HTML mediante data-val; no es necesario inyectarlos aquí.

  // Resaltar mayor en amarillo (usa los data-val que ya están en el HTML)
  document.querySelectorAll('.kpi').forEach(row => {
    const left = row.querySelector('.left .badge');
    const right = row.querySelector('.right .badge');
    if(!left || !right) return;
    const a = parseVal(left.dataset.val);
    const b = parseVal(right.dataset.val);
    if(isNaN(a) || isNaN(b)) return; // si no es comparable, saltar
    if(a > b) left.classList.add('win');
    else if(b > a) right.classList.add('win');
  });
}

window.addEventListener('DOMContentLoaded', render);

// Convierte un valor de string (como '56%' o '19') a un número para comparación de métricas.
function parseVal(v){
  if(typeof v !== 'string') return Number(v);
  if(v.endsWith('%')) return Number(v.replace('%',''));
  return Number(v);
}
