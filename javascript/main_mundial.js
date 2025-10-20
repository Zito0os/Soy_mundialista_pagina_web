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

    // amount to scroll per click: width of one item (approx)
    function scrollByItem(direction = 1) {
        const item = container.querySelector('.barra');
        if (!item) return;
        const gap = parseFloat(getComputedStyle(container).gap) || 20;
        const scrollAmount = item.getBoundingClientRect().width + gap;
        container.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => scrollByItem(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => scrollByItem(1));

    // wheel scroll: horizontal on vertical wheel
    container.addEventListener('wheel', (e) => {
        if (Math.abs(e.deltaY) < Math.abs(e.deltaX)) return; // let native horizontal scroll if already
        e.preventDefault();
        container.scrollBy({ left: e.deltaY, behavior: 'auto' });
    }, { passive: false });

    // keyboard
    container.setAttribute('tabindex', '0');
    container.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') { e.preventDefault(); scrollByItem(1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); scrollByItem(-1); }
    });

    // touch drag support (simple)
    let isDown = false, startX, scrollLeft;
    container.addEventListener('pointerdown', (e) => {
        isDown = true;
        container.classList.add('dragging');
        startX = e.clientX;
        scrollLeft = container.scrollLeft;
        container.setPointerCapture(e.pointerId);
    });
    container.addEventListener('pointermove', (e) => {
        if (!isDown) return;
        const x = e.clientX;
        const walk = (startX - x); // positive -> scroll right
        container.scrollLeft = scrollLeft + walk;
    });
    container.addEventListener('pointerup', (e) => {
        isDown = false;
        container.classList.remove('dragging');
        try { container.releasePointerCapture(e.pointerId); } catch (err) {}
    });
    container.addEventListener('pointercancel', () => { isDown = false; container.classList.remove('dragging'); });
})();

