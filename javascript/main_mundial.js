const elements = document.querySelectorAll('main span, main img, main h2');
// Observa elementos para animarlos cuando entran en el viewport (scroll reveal).
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
        }
    });
}, { threshold: 0.2 });

elements.forEach(el => {
    el.classList.add('scroll-animate');
    observer.observe(el);
});




//GANADORES
document.querySelectorAll('.barra').forEach(barra => {
    const ganador = barra.getAttribute('data-ganador'); // sin ":"
    const bandera = barra.getAttribute('data-bandera');
    const info = barra.querySelector('.info-ganador');
    info.innerHTML = `<p>${ganador}</p><img src="${bandera}" alt="Bandera">`;
});



//DIFUMINADO

/* GANADORES - carrusel de 5 items con botones y scroll */
(function ganadoresCarousel() {
    const wrapper = document.querySelector('.ganadores-wrapper');
    if (!wrapper) return;
    const carousel = wrapper.querySelector('.ganadores-carousel');
    const container = carousel.querySelector('.ganadores-container');
    const prevBtn = wrapper.querySelector('.carousel-btn.prev');
    const nextBtn = wrapper.querySelector('.carousel-btn.next');

    // cantidad a desplazar por clic: ancho de un elemento (aprox.)
    // Desplaza el carrusel de ganadores una posición a la izquierda o derecha.
    function scrollByItem(direction = 1) {
        const item = container.querySelector('.barra');
        if (!item) return;
        const gap = parseFloat(getComputedStyle(container).gap) || 20;
        const scrollAmount = item.getBoundingClientRect().width + gap;
        container.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => scrollByItem(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollByItem(1));

    // desplazamiento con rueda: convertir rueda vertical en desplazamiento horizontal
    // Permite desplazar el carrusel horizontalmente usando la rueda del mouse.
    container.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // permitir desplazamiento horizontal nativo si ya ocurre
        e.preventDefault();
        container.scrollBy({ left: e.deltaY, behavior: 'auto' });
    }, { passive: false });

    // teclado
    container.setAttribute('tabindex', '0');
    // Permite navegar el carrusel con las flechas del teclado.
    container.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); scrollByItem(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByItem(-1); }
    });

    // soporte de arrastre táctil (simple)
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;
    let startTime = 0;

    // Inicia el arrastre táctil del carrusel con el mouse.
    container.addEventListener('mousedown', (e) => {
        isDragging = false;
        startX = e.pageX - container.offsetLeft;
        scrollLeft = container.scrollLeft;
        startTime = Date.now();
    });

    // Actualiza la posición del carrusel durante el arrastre con el mouse.
    container.addEventListener('mousemove', (e) => {
        if (startTime === 0) return;
        
        const x = e.pageX - container.offsetLeft;
        const walk = (x - startX);
        
        // Si se movió más de 10px, activar modo drag
        if (Math.abs(walk) > 10) {
            isDragging = true;
            container.classList.add('dragging');
            container.scrollLeft = scrollLeft - walk;
        }
    });

    // Finaliza el arrastre y elimina el estado de dragging.
    container.addEventListener('mouseup', () => {
        startTime = 0;
        setTimeout(() => {
            container.classList.remove('dragging');
            isDragging = false;
        }, 50);
    });

    // Elimina el estado de dragging si el mouse sale del contenedor.
    container.addEventListener('mouseleave', () => {
        startTime = 0;
        container.classList.remove('dragging');
        isDragging = false;
    });

    // Prevenir clicks en enlaces solo cuando hubo drag
    // Previene el click en enlaces si hubo arrastre (drag) en el carrusel.
    container.addEventListener('click', (e) => {
        if (isDragging) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);
})();

// Inyecta ?year=YYYY en enlaces de ganadores
document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.ganadores-container a.barra').forEach(a => {
        const yearEl = a.querySelector('.anio');
        const year = yearEl ? yearEl.textContent.trim() : '';
        if (year) {
            a.href = `Mundial_solo.html?year=${encodeURIComponent(year)}`;
        }
    });
});

