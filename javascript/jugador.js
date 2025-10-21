// Anima los números de estadísticas incrementando su valor hasta el objetivo.
function animateNumbers() {
    const statNumbers = document.querySelectorAll('.stat-number');
    
    statNumbers.forEach(stat => {
        const target = parseInt(stat.getAttribute('data-target'));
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
    
    // Agregar efecto parallax suave al hero
    window.addEventListener('scroll', () => {
        const hero = document.querySelector('.hero-section');
        if (hero) {
            const scrolled = window.pageYOffset;
            hero.style.transform = `translateY(${scrolled * 0.5}px)`;
        }
    });
});
