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

  // KPIs de ejemplo similares a tu referencia (puedes reemplazar con datos reales)
  const metrics = [
    { l: 'Remates', a: 19, b: 14 },
    { l: 'Remates al arco', a: 9, b: 6 },
    { l: 'Posesión', a: '56%', b: '44%' },
    { l: 'Pases', a: 466, b: 369 },
    { l: 'Precisión de los pases', a: '84%', b: '79%' },
    { l: 'Faltas', a: 10, b: 19 },
    { l: 'Tarjetas amarillas', a: 2, b: 5 },
    { l: 'Tarjetas rojas', a: 0, b: 0 },
    { l: 'Posición adelantada', a: 0, b: 0 },
    { l: 'Tiros de esquina', a: 6, b: 4 },
  ];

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
