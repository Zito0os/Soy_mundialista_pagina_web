/*
 * animateNumbers
 * ----------------
 * Anima las cifras numéricas de las tarjetas de estadística (elementos
 * con clase `.stat-number`) incrementando su valor desde 0 hasta el valor
 * objetivo indicado en el atributo `data-target`.
 *
 * Comportamiento clave:
 * - Si `data-target` no es un número finito, mostramos el texto tal cual y
 *   omitimos la animación (esto permite mostrar valores como "N/A" o "--").
 * - Utilizamos `requestAnimationFrame` para una animación suave en la UI.
 * - El valor final se asegura como entero exacto cuando termina la animación.
 */
function animateNumbers() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const raw = stat.getAttribute('data-target');
        // Try to coerce to a finite number. If not a number, display raw text and skip animation.
        const target = Number(raw);

        if (!isFinite(target)) {
            // If raw is empty, fallback to 0
            stat.textContent = (raw && raw.trim().length > 0) ? raw : '0';
            return;
        }

        const duration = 2000;
        const increment = target / (duration / 16);
        let current = 0;

        const updateNumber = () => {
            current += increment;
            if (current < target) {
                stat.textContent = Math.floor(current);
                requestAnimationFrame(updateNumber);
            } else {
                stat.textContent = target;
            }
        };

        updateNumber();
    });
}

/* ===== DYNAMIC PLAYER DATA POPULATION =====
   This section reads a selected player key from either the URL (player=...) or
   from localStorage.selectedPlayer and populates the jugador page with the
   corresponding data. It then triggers the number/bars animations so they play
   for the selected player's values.
*/
/*
 * playersData
 * ------------
 * Objeto que actúa como "base de datos" local en el cliente. Cada entrada
 * usa una clave canónica (ej: `miroslav_klose`) y contiene toda la información
 * que se inyectará en `jugador.html` (nombre completo, país, rutas de imágenes,
 * estadísticas y un array `awards` con objetos { title, description }).
 *
 * Nota: si añades jugadores, respeta la convención de claves y agrega los
 * campos que el código de `populatePlayerFromSelection` espera (por ejemplo
 * `heroImage`, `heroPos`, `worldGoals`, `worldAssists`, etc.).
 */
const playersData = {
    miroslav_klose: {
        fullName: 'Miroslav Klose',
        country: 'Alemania',
        flag: 'imagenes/alemania.png',
        heroImage: 'imagenes/Miroslav_Klose.png',
        position: 'Delantero',
        age: '',
        bio: 'Miroslav Klose es leyenda del fútbol alemán, conocido por su instinto de área y remate de cabeza; batió el récord histórico de goles en Mundiales en 2014 y se retiró campeón del mundo ese mismo año.',
        worldGoals: 16,
        internationalGoals: 71,
        caps: 137,
        worldCups: '4 (2002, 2006, 2010, 2014)',
        awards: [
            { title: 'Campeón Mundial 2014', description: 'Formó parte del equipo alemán que ganó la Copa del Mundo en Brasil 2014.' },
            { title: 'Bota de Oro (Mundial 2006)', description: 'Máximo goleador de Alemania en la Copa Mundial 2006 (5 goles en el torneo).' },
            { title: 'Máximo goleador histórico de Mundiales', description: 'Récord histórico de 16 goles en Copas del Mundo.' }
        ]
    },
    ronaldo: {
        fullName: 'Ronaldo Luís Nazário de Lima',
        country: 'Brasil',
        flag: 'imagenes/brasil_bandera.png',
        heroImage: 'imagenes/Ronaldo_Brasil.png',
        heroPos: 'center',
        position: 'Delantero',
        age: '',
        bio: '“O Fenômeno” Ronaldo fue uno de los delanteros más letales de su generación; tras sufrir graves lesiones, protagonizó la gran remontada en el Mundial 2002, donde fue goleador del torneo.',
        worldGoals: 15,
        internationalGoals: 62,
        caps: 98,
        worldCups: '4 (1994, 1998, 2002, 2006)',
        awards: [
            { title: 'Campeón Mundial 2002', description: 'Goleador y pieza clave en la victoria de Brasil en el Mundial 2002.' },
            { title: 'Bota de Oro (Mundial 2002)', description: 'Máximo goleador del torneo 2002.' },
            { title: 'Balón de Oro', description: 'Ganador del Balón de Oro en 1997 y reconocido en 2002 por su rendimiento.' }
        ]
    },
    gerd_muller: {
        fullName: 'Gerd Müller',
        country: 'Alemania Occidental',
        flag: 'imagenes/alemania.png',
        heroImage: 'imagenes/Gerd_Muller.png',
        heroPos: 'center',
        position: 'Delantero',
        age: '',
        bio: 'Apodado “Der Bomber”, Gerd Müller fue un rematador excepcional, con un récord de eficacia altísimo; fue la gran referencia goleadora en los 60/70.',
        worldGoals: 14,
        internationalGoals: 68,
        caps: 62,
        worldCups: '2 (1970, 1974)',
        awards: [
            { title: 'Campeón Mundial 1974', description: 'Miembro del equipo de Alemania Occidental campeón en 1974.' },
            { title: 'Bota de Oro (Mundial 1970)', description: 'Máximo goleador del Mundial 1970.' },
            { title: 'Ballon d’Or 1970', description: 'Ganador del Balón de Oro en 1970.' }
        ]
    },
    pele: {
        fullName: 'Edson Arantes do Nascimento (Pelé)',
        country: 'Brasil',
        flag: 'imagenes/brasil_bandera.png',
        heroImage: 'imagenes/pele.jpg',
        heroPos: 'center',
        position: 'Delantero / Mediocampista ofensivo',
        age: '',
        bio: 'Pelé, "O Rei", es la figura histórica de Brasil: ganó 3 Copas del Mundo (1958, 1962, 1970) y tuvo enorme influencia tanto anotando como preparando goles.',
        worldAssists: 10, // approx
        worldGoals: 12,
        internationalGoals: 77,
        caps: 92,
        worldCups: '4 (1958, 1962, 1966, 1970)',
        awards: [
            { title: '3× Campeón del Mundo', description: 'Campeón en 1958, 1962 y 1970 — único jugador masculino con 3 títulos.' },
            { title: 'Balón de Oro honorífico', description: 'Reconocimiento por su carrera y contribuciones al fútbol.' },
            { title: 'Máximo contribuyente en Mundiales', description: 'Numerosas contribuciones tanto en goles como en asistencias en torneos mundiales.' }
        ]
    },
    lionel_messi: {
        fullName: 'Lionel Messi',
        country: 'Argentina',
        flag: 'imagenes/argentina.webp',
        heroImage: 'imagenes/messi.jpeg',
        position: 'Delantero / Mediocampista ofensivo',
        age: '',
        bio: 'Lionel Messi es considerado entre los mejores de la historia; líder y capitán de Argentina, campeón mundial 2022; combina goles y asistencias en torneos grandes.',
        worldAssists: 8,
        worldGoals: 13,
        internationalGoals: '112',
        caps: '196',
        worldCups: '5 (2006, 2010, 2014, 2018, 2022)',
        awards: [
            { title: 'Campeón Mundial 2022', description: 'Lideró a Argentina al título en Qatar 2022.' },
            { title: 'Múltiples Balones de Oro', description: 'Ganador de varios Balones de Oro por sus temporadas y rendimiento individual.' },
            { title: 'Récords y trofeos', description: 'Numerosos títulos a nivel de club y distinciones personales.' }
        ]
    },
    diego_maradona: {
        fullName: 'Diego Maradona',
        country: 'Argentina',
        flag: 'imagenes/argentina.webp',
        heroImage: 'imagenes/maradona.jpg',
        heroPos: 'center',
        position: 'Mediocampista ofensivo',
        age: '',
        bio: 'Diego Maradona, icono argentino, capitán y autor del título mundial 1986 con actuaciones inolvidables; fue decisivo tanto anotando como asistiendo en ese torneo y varios otros.',
        worldAssists: 8,
        worldGoals: 8,
        internationalGoals: 34,
        caps: 91,
        worldCups: '4 (1982, 1986, 1990, 1994)',
        awards: [
            { title: 'Campeón Mundial 1986', description: 'Capitán y figura principal en la victoria de Argentina en 1986.' },
            { title: 'Balón de Oro del torneo 1986', description: 'Reconocido por su actuación destacada durante el Mundial 1986.' },
            { title: 'Legado histórico', description: 'Considerado uno de los mejores futbolistas de la historia por su influencia y talento.' }
        ]
    }
};

function populatePlayerFromSelection() {
    /*
     * populatePlayerFromSelection
     * -----------------------------
     * Flujo general:
     * 1) Intentamos leer la clave del jugador desde la URL (`?player=clave`).
     * 2) Si no hay parámetro en la URL, usamos `localStorage.selectedPlayer`
     *    (esto permite la navegación desde `leyendas.html` cuando guardamos
     *     la selección antes de redirigir).
     * 3) Canonicalizamos la clave (minúsculas, espacios->underscore,
     *    eliminar símbolos) y buscamos en `playersData`.
     * 4) Si existe la entrada, rellenamos:
     *    - Título / nombre principal
     *    - Imagen de fondo del hero (usando `heroImage` y `heroPos` si existen)
     *    - Detalles (país con bandera, posición, edad)
     *    - Biografía
     *    - Estadísticas y sus etiquetas dinámicas (p. ej. mostrar
     *      "Asistencias en Mundiales" si `worldAssists` está presente)
     *    - Reemplazamos la cuadrícula de premios `awards-grid` con tarjetas
     *      generadas desde `data.awards`.
     * 5) Disparamos las animaciones de números y de barras.
     *
     * Al final intentamos remover `selectedPlayer` del localStorage para no
     * repetir la selección accidentalmente en recargas posteriores.
     */
    // Read selection from URL param first, fallback to localStorage
    const params = new URLSearchParams(window.location.search);
    let key = params.get('player');

    if (!key) {
        try { key = localStorage.getItem('selectedPlayer'); } catch (err) { key = null; }
    }

    if (!key) return; // nothing selected

    key = key.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
    console.debug('populatePlayerFromSelection: requested key =', key);

    const data = playersData[key];
    if (!data) {
        console.debug('populatePlayerFromSelection: no data found for key =', key);
        return;
    }

    // debug badge removed in production: no visible debug element is created here

    // Populate hero and bio
    const nameEl = document.querySelector('.player-name');
    if (nameEl) nameEl.textContent = data.fullName || '';

    // Set hero background image if provided (uses the same images as in leyendas.html)
    const heroEl = document.querySelector('.hero-section');
    if (heroEl) {
        try {
            if (data.heroImage) {
                // Position can be customized per-player (e.g. 'center' for some images)
                const pos = data.heroPos || 'top center';
                // Keep the existing gradient as fallback layer; set image position according to data.heroPos
                heroEl.style.background = `url('${data.heroImage}') ${pos} / cover no-repeat, var(--gradient-primary)`;
            }
        } catch (e) { console.debug('populatePlayerFromSelection: could not set hero background', e); }
    }

    const detailsEl = document.querySelector('.player-details');
    if (detailsEl) {
        // Clear existing structured children and rebuild so styles (and flag img) are preserved
        while (detailsEl.firstChild) detailsEl.removeChild(detailsEl.firstChild);

        // Country (with flag) first, if present
        if (data.country) {
            const spanCountry = document.createElement('span');
            spanCountry.className = 'detail-item';
            if (data.flag) {
                const img = document.createElement('img');
                img.src = data.flag;
                img.alt = data.country;
                img.className = 'flag-icon';
                spanCountry.appendChild(img);
            }
            // Add a text node for the country name (with a small leading space if image exists)
            spanCountry.appendChild(document.createTextNode((data.flag ? ' ' : '') + data.country));
            detailsEl.appendChild(spanCountry);
        }

        // Position
        if (data.position) {
            const spanPos = document.createElement('span');
            spanPos.className = 'detail-item';
            spanPos.textContent = data.position;
            detailsEl.appendChild(spanPos);
        }

        // Age
        if (data.age) {
            const spanAge = document.createElement('span');
            spanAge.className = 'detail-item';
            spanAge.textContent = data.age;
            detailsEl.appendChild(spanAge);
        }
    }

    const bioEl = document.querySelector('.bio-text');
    if (bioEl) bioEl.textContent = data.bio || '';

    // Stat elements
    const statNumbers = Array.from(document.querySelectorAll('.stat-number'));
    const statLabels = Array.from(document.querySelectorAll('.stat-label'));

    const showAssists = data.worldAssists !== undefined && data.worldAssists !== null;

    // First stat: assists in world cups if present, otherwise world goals
    if (statNumbers[0]) {
        if (showAssists) {
            statNumbers[0].setAttribute('data-target', data.worldAssists || 0);
            if (statLabels[0]) statLabels[0].textContent = 'Asistencias en Mundiales';
        } else {
            statNumbers[0].setAttribute('data-target', data.worldGoals || 0);
            if (statLabels[0]) statLabels[0].textContent = 'Goles en Mundiales';
        }
        statNumbers[0].textContent = '0';
    }

    // Second stat: goals with country
    const countryName = data.country || '';
    const secondLabelText = countryName ? `Goles con ${countryName}` : 'Goles con selección';
    if (statLabels[1]) statLabels[1].textContent = secondLabelText;
    if (statNumbers[1]) {
        const intGoals = (typeof data.internationalGoals === 'number') ? data.internationalGoals : (Number(data.internationalGoals) || 0);
        statNumbers[1].setAttribute('data-target', intGoals);
        statNumbers[1].textContent = '0';
    }

    // Caps
    if (statNumbers[2]) {
        statNumbers[2].setAttribute('data-target', data.caps || 0);
        statNumbers[2].textContent = '0';
    }

    // World cups
    const worldCupsCount = (typeof data.worldCups === 'string') ? (data.worldCups.match(/\d+/) ? parseInt(data.worldCups.match(/\d+/)[0], 10) : 0) : (data.worldCups || 0);
    if (statNumbers[3]) {
        statNumbers[3].setAttribute('data-target', worldCupsCount);
        statNumbers[3].textContent = '0';
    }

    // Update stat bars widths if present
    const bars = document.querySelectorAll('.stat-bar');
    if (bars && bars.length >= 4) {
        const maxValues = { worldGoals: 20, worldAssists: 12, internationalGoals: 80, caps: 150, worldCups: 5 };
        if (showAssists) {
            bars[0].setAttribute('data-width', Math.min(100, Math.round(((data.worldAssists || 0) / maxValues.worldAssists) * 100)));
        } else {
            bars[0].setAttribute('data-width', Math.min(100, Math.round(((data.worldGoals || 0) / maxValues.worldGoals) * 100)));
        }
        if (typeof data.internationalGoals === 'number') bars[1].setAttribute('data-width', Math.min(100, Math.round((data.internationalGoals / maxValues.internationalGoals) * 100)));
        if (typeof data.caps === 'number') bars[2].setAttribute('data-width', Math.min(100, Math.round((data.caps / maxValues.caps) * 100)));
        bars[3].setAttribute('data-width', Math.min(100, Math.round((worldCupsCount / maxValues.worldCups) * 100)));
    }

    // Awards: rebuild awards grid from data
    let awardsGrid = document.querySelector('.awards-section .awards-grid');
    if (!awardsGrid) awardsGrid = document.querySelector('.awards-grid');

    if (awardsGrid) {
        // remove existing content
        while (awardsGrid.firstChild) awardsGrid.removeChild(awardsGrid.firstChild);

        const awardsList = data.awards || [];
        if (awardsList.length === 0) {
            const p = document.createElement('p');
            p.className = 'award-description';
            p.textContent = 'No hay premios listados para este jugador.';
            awardsGrid.appendChild(p);
        } else {
            awardsList.forEach((award) => {
                const card = document.createElement('div');
                card.className = 'award-card';

                const imgWrap = document.createElement('div');
                imgWrap.className = 'award-image';
                imgWrap.innerHTML = '<span class="award-trophy">🏆</span>';

                const h3 = document.createElement('h3');
                h3.className = 'award-title';
                h3.textContent = award.title || '';

                const p = document.createElement('p');
                p.className = 'award-description';
                p.textContent = award.description || '';

                card.appendChild(imgWrap);
                card.appendChild(h3);
                card.appendChild(p);

                awardsGrid.appendChild(card);
            });
        }

        console.debug('populatePlayerFromSelection: awardsGrid updated for', data.fullName, awardsList);
    }

    // Trigger animations for numbers and bars after DOM updates
    setTimeout(() => {
        animateNumbers();
        animateProgressBars();
    }, 120);

    // cleanup
    try { localStorage.removeItem('selectedPlayer'); } catch (err) {}
}

// Anima las barras de progreso de estadísticas expandiendo su ancho hasta el valor objetivo.
function animateProgressBars() {
    const bars = document.querySelectorAll('.stat-bar');
    
    bars.forEach(bar => {
        const width = bar.getAttribute('data-width');
        setTimeout(() => {
            bar.style.width = width + '%';
        }, 200);
    });
}

/*
 * animateProgressBars
 * --------------------
 * Lee el atributo `data-width` de cada `.stat-bar` y aplica la propiedad
 * `style.width` para activar la transición CSS definida en `jugador.css`.
 *
 * Observaciones:
 * - `data-width` es calculado por `populatePlayerFromSelection` en base a
 *   valores máximos predefinidos (ej: máximo 20 goles en mundiales → 100%).
 * - La transición en CSS (width 2s) hace la animación visual; aquí solo
 *   escribimos el valor final.
 */

// Observa elementos con animaciones al hacer scroll y activa animaciones cuando son visibles.
function handleScrollAnimations() {
    const elements = document.querySelectorAll('.animate-on-scroll');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                
                // Activar animaciones cuando la sección de stats es visible
                if (entry.target.classList.contains('stats-section')) {
                    animateNumbers();
                    animateProgressBars();
                }
            }
        });
    }, {
        threshold: 0.2
    });

    elements.forEach(element => {
        observer.observe(element);
    });
}

// Inicializa las animaciones y el efecto parallax al cargar el DOM.
document.addEventListener('DOMContentLoaded', () => {
    handleScrollAnimations();
    
    // Populate page if a player was selected from Leyendas
    populatePlayerFromSelection();

    // Agregar efecto parallax suave al hero
    window.addEventListener('scroll', () => {
        const hero = document.querySelector('.hero-section');
        if (hero) {
            const scrolled = window.pageYOffset;
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
});