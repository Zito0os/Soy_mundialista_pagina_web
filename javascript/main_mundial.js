const elements = document.querySelectorAll('main span, main img, main h2');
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
    container.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // permitir desplazamiento horizontal nativo si ya ocurre
        e.preventDefault();
        container.scrollBy({ left: e.deltaY, behavior: 'auto' });
    }, { passive: false });

    // teclado
    container.setAttribute('tabindex', '0');
    container.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); scrollByItem(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByItem(-1); }
    });

    // soporte de arrastre táctil (simple)
    let isDragging = false;
    let startX = 0;
    let scrollLeft = 0;
    let startTime = 0;

    container.addEventListener('mousedown', (e) => {
        isDragging = false;
        startX = e.pageX - container.offsetLeft;
        scrollLeft = container.scrollLeft;
        startTime = Date.now();
    });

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

    container.addEventListener('mouseup', () => {
        startTime = 0;
        setTimeout(() => {
            container.classList.remove('dragging');
            isDragging = false;
        }, 50);
    });

    container.addEventListener('mouseleave', () => {
        startTime = 0;
        container.classList.remove('dragging');
        isDragging = false;
    });

    // Prevenir clicks en enlaces solo cuando hubo drag
    container.addEventListener('click', (e) => {
        if (isDragging) {
            e.preventDefault();
            e.stopPropagation();
        }
    }, true);
})();

