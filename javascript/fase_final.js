/*
  Fase final interactiva (página separada)
  - Muestra columnas por ronda (Octavos, Cuartos, Semis, Final)
  - Al hacer clic en un partido, se abre modal con estadísticas demo
*/

const FASE = {
  'Octavos de final': [
    { a: 'Argentina', b: 'Australia', r: '2-1', estadio: 'Ahmad bin Ali', fecha: '3-Dic' },
    { a: 'Francia', b: 'Polonia', r: '3-1', estadio: 'Al Thumama', fecha: '4-Dic' },
  ],
  'Cuartos de final': [
    { a: 'Argentina', b: 'Países Bajos', r: '2(4)-2(3)', estadio: 'Lusail', fecha: '9-Dic' },
    { a: 'Francia', b: 'Inglaterra', r: '2-1', estadio: 'Al Bayt', fecha: '10-Dic' },
  ],
  Semifinales: [
    { a: 'Argentina', b: 'Croacia', r: '3-0', estadio: 'Lusail', fecha: '13-Dic' },
    { a: 'Francia', b: 'Marruecos', r: '2-0', estadio: 'Al Bayt', fecha: '14-Dic' },
  ],
  Final: [
    { a: 'Argentina', b: 'Francia', r: '3(4)-3(2)', estadio: 'Lusail', fecha: '18-Dic' },
  ],
};

const grid = document.getElementById('faseGrid');
const modal = document.getElementById('modalKO');
const closeBtn = modal.querySelector('[data-close]');
const content = document.getElementById('contenidoKO');

// Renderiza el bracket de la fase final, creando columnas y partidos por ronda.
function renderKO() {
  grid.innerHTML = '';
  Object.entries(FASE).forEach(([ronda, partidos]) => {
    const col = document.createElement('div');
    col.className = 'bracket-col';
    const title = document.createElement('h5');
    title.textContent = ronda;
    col.appendChild(title);

    partidos.forEach((m) => {
      const match = document.createElement('div');
      match.className = 'bracket-match';
      match.innerHTML = `
        <div class="fila"><span>${m.a}</span><span>${m.r}</span></div>
        <div class="fila"><span>${m.b}</span><span></span></div>
        <div class="estadio">${m.fecha} · ${m.estadio}</div>
      `;
      match.addEventListener('click', () => openModal(m));
      col.appendChild(match);
    });

    grid.appendChild(col);
  });
}

// Abre el modal mostrando las estadísticas demo del partido seleccionado.
function openModal(m) {
  modal.classList.remove('oculto');
  modal.setAttribute('aria-hidden', 'false');
  const linkBack = 'Mundial_solo.html' + (window.location.search || '');
  content.innerHTML = `
    <div class="panel">
      <h3>${m.a} vs ${m.b} — ${m.r}</h3>
      <ul>
        <li>Posesión: 52% vs 48%</li>
        <li>Tiros: 14 vs 12</li>
        <li>Tiros a puerta: 6 vs 4</li>
        <li>Pases: 420 vs 395</li>
        <li>Amarillas: 1 vs 2</li>
      </ul>
      <a class="btn ir-fase-final" href="${linkBack}">Volver a grupos</a>
    </div>
    <div class="panel"><img src="imagenes/noticia_1_img.jpg" alt="Vista de estadísticas"></div>
  `;
}

closeBtn.addEventListener('click', closeModal);
modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });

// Cierra el modal de estadísticas de partido.
function closeModal(){
  modal.classList.add('oculto');
  modal.setAttribute('aria-hidden', 'true');
}

window.addEventListener('DOMContentLoaded', renderKO);
