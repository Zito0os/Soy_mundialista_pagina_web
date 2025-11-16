// Modo claro/oscuro
// --- FILTROS DE SEDE Y AÑO ---
// Lista de sedes y años
const sedes = {
    "México": [1970, 1986],
    "Estados Unidos": [1994, 2026],
    "Brasil": [1950, 2014],
    "Francia": [1938, 1998],
    "Alemania": [1974, 2006],
    "Sudáfrica": [2010],
    "Rusia": [2018],
    "Qatar": [2022],
    "Corea": [2002]
};

const sedeSelect = document.getElementById('sede-select');
const anioSelect = document.getElementById('anio-select');
const formFiltros = document.getElementById('form-filtros');
let filtrosSubmitted = false;

// Llena el selector de sedes con las opciones disponibles.
function poblarSedes() {
    if (!sedeSelect) return;
    sedeSelect.innerHTML = '<option value="">Selecciona una sede</option>';
    Object.keys(sedes).forEach(sede => {
        const option = document.createElement('option');
        option.value = sede;
        option.textContent = sede;
        sedeSelect.appendChild(option);
    });
}

// Llena el selector de años según la sede seleccionada.
function poblarAnios(sede) {
    if (!anioSelect) return;
    anioSelect.innerHTML = '<option value="">Selecciona un año</option>';
    if (sedes[sede]) {
        sedes[sede].forEach(anio => {
            const option = document.createElement('option');
            option.value = anio;
            option.textContent = anio;
            anioSelect.appendChild(option);
        });
    }
}

if (sedeSelect) {
    sedeSelect.addEventListener('change', function() {
        const sede = this.value;
        poblarAnios(sede);
        // habilitar/deshabilitar año y limpiar selección
        if (sede) {
            anioSelect.disabled = false;
        } else {
            anioSelect.disabled = true;
        }
        // actualizar estado visual de errores
        actualizarErrores();
    });
}

if (anioSelect) {
    anioSelect.addEventListener('change', actualizarErrores);
}

const buscarBoton = document.getElementById('Buscar_boton');
if (buscarBoton) {
    buscarBoton.addEventListener('click', function(e) {
        e.preventDefault();
        if (!formFiltros) return;
        filtrosSubmitted = true;
        actualizarErrores({ force: true });
        const sede = sedeSelect ? sedeSelect.value : "";
        const anio = anioSelect ? anioSelect.value : "";
        if (sede && anio) {
            window.location.href = `Mundial_solo.html?sede=${encodeURIComponent(sede)}&anio=${encodeURIComponent(anio)}`;
        } else {
            // Enfocar el primer campo inválido
            const firstInvalid = formFiltros.querySelector('label.invalid select');
            if (firstInvalid) {
                firstInvalid.focus();
            }
        }
    });
    poblarSedes();
    // estado inicial del año deshabilitado si no hay sede
    if (anioSelect) anioSelect.disabled = !sedeSelect || !sedeSelect.value;
    // no mostrar errores por defecto
}

// Actualiza el estado visual de los errores en los campos del formulario de filtros.
function actualizarErrores({ force = false } = {}) {
    if (!formFiltros) return;
    const labels = formFiltros.querySelectorAll('label');
    labels.forEach(label => {
        const select = label.querySelector('select');
        const msg = label.querySelector('.error-msg');
        if (!select || !msg) return;
        // si está deshabilitado, no marcar error
        if (select.disabled) {
            label.classList.remove('invalid');
            msg.style.display = 'none';
            return;
        }
        const invalido = !select.value;
        const shouldShow = force || filtrosSubmitted;
        label.classList.toggle('invalid', shouldShow && invalido);
        // mostrar el mensaje solo si corresponde
        msg.style.display = shouldShow && invalido ? 'block' : 'none';
    });
}
// ========================================
// MODO OSCURO CON PERSISTENCIA
// ========================================
const modoBtn = document.getElementById("modo-btn");
const modoIcon = document.getElementById("modo-icon");
//MODO CLARO OSCURO CONSISTENTE EN TODA LA PAGINA 
// Cargar tema guardado al iniciar la página
function cargarTemaGuardado() {//
    const temaGuardado = localStorage.getItem('tema');
    if (temaGuardado === 'oscuro') {
        document.body.classList.add('modo-oscuro');
        if (modoIcon) {
            modoIcon.src = "imagenes/sol.png";
            modoIcon.alt = "Modo claro";
        }
    }
}

// Ejecutar al cargar la página
cargarTemaGuardado();

// Toggle del modo oscuro
if (modoBtn && modoIcon) {
    modoBtn.addEventListener("click", () => {
        document.body.classList.toggle("modo-oscuro");

        // Guardar preferencia en localStorage
        const esOscuro = document.body.classList.contains("modo-oscuro");
        localStorage.setItem('tema', esOscuro ? 'oscuro' : 'claro');

        // Cambiar ícono según el modo
        if (esOscuro) {
            modoIcon.src = "imagenes/sol.png";
            modoIcon.alt = "Modo claro";
        } else {
            modoIcon.src = "imagenes/luna.png";
            modoIcon.alt = "Modo oscuro";
        }
    });
}






//CARRUSEL MUNDIALES
'use strict'

const grande = document.querySelector('.grande');
const puntos = document.querySelectorAll('.punto');
const imgCount = document.querySelectorAll('.grande img').length;

let currentIndex = 0;
const visible = 4;

// Posiciona el carrusel de imágenes en el índice especificado.
function setCarouselPosition(index) {
    if (!grande) return;
    const operacion = index * (-100 / visible);
    grande.style.transform = `translateX(${operacion}%)`;
}

// Solo si existe el carrusel en esta página
if (grande && puntos.length) {
    // Flechas (usando los "puntos")
    puntos.forEach((p) => {
        p.addEventListener('click', () => {
            if (p.classList.contains('derecha') && currentIndex < imgCount - visible) {
                currentIndex++;
            } else if (p.classList.contains('izquierda') && currentIndex > 0) {
                currentIndex--;
            }
            setCarouselPosition(currentIndex);
        });
    });

    // Scroll con la rueda del mouse
    grande.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.deltaY > 0 && currentIndex < imgCount - visible) {
            currentIndex++;
        } else if (e.deltaY < 0 && currentIndex > 0) {
            currentIndex--;
        }
        setCarouselPosition(currentIndex);
    });
}

// Inyecta ?year=YYYY en enlaces del carrusel de portada
// Extrae el año del atributo alt (ej: "Qatar 2022")
document.addEventListener('DOMContentLoaded', () => {
    const anchors = document.querySelectorAll('#Mundiales .grande a');
    anchors.forEach(a => {
        const img = a.querySelector('img');
        const alt = img ? img.alt : '';
        const match = alt && alt.match(/(19|20)\d{2}/);
        if (match) {
            a.href = `Mundial_solo.html?year=${encodeURIComponent(match[0])}`;
        }
    });
});










