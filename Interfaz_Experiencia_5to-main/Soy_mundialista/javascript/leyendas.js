document.addEventListener('DOMContentLoaded', () => {
    // ===== BUSCADOR =====
    const buscarBtn = document.getElementById('buscar-leyenda');
    const inputBuscador = document.getElementById('buscador-jugador');

    if (buscarBtn && inputBuscador) {
        // Búsqueda al hacer clic
        buscarBtn.addEventListener('click', realizarBusqueda);

        // Búsqueda al presionar Enter
        inputBuscador.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                realizarBusqueda();
            }
        });

        // Animación del input al escribir
        inputBuscador.addEventListener('input', () => {
            if (inputBuscador.value.length > 0) {
                inputBuscador.style.borderColor = 'var(--primary, #667eea)';
            } else {
                inputBuscador.style.borderColor = '';
            }
        });
    }

    function realizarBusqueda() {
        const valor = inputBuscador.value.trim().toLowerCase();
        
        if (!valor) {
            mostrarToast('Por favor ingresa el nombre de un jugador', 'warning');
            inputBuscador.focus();
            return;
        }

        // Animación de búsqueda
        buscarBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            buscarBtn.style.transform = '';
        }, 200);

        // Simulación de búsqueda
        mostrarToast(`Buscando: ${valor.charAt(0).toUpperCase() + valor.slice(1)}...`, 'info');

        // Aquí iría la lógica real de búsqueda
        setTimeout(() => {
            // Simular resultado
            const encontrado = Math.random() > 0.3; // 70% de éxito
            if (encontrado) {
                mostrarToast(`Jugador encontrado! Redirigiendo...`, 'success');
                // setTimeout(() => window.location.href = 'jugador.html', 1500);
            } else {
                mostrarToast(`No se encontró información sobre "${valor}"`, 'error');
            }
        }, 1200);
    }

    // ===== ANIMACIONES DE ENTRADA =====
    const observerOptions = {
        threshold: 0.2,
        rootMargin: '0px 0px -50px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Observar categorías y cards
    document.querySelectorAll('.categoria-leyendas').forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
        observer.observe(el);
    });

    // ===== EFECTO PARALLAX EN CARDS =====
    const cards = document.querySelectorAll('.leyenda-card');
    
    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 20;
            const rotateY = (centerX - x) / 20;
            
            card.style.transform = `
                translateY(-12px) 
                scale(1.05) 
                rotateX(${rotateX}deg) 
                rotateY(${rotateY}deg)
            `;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
        });
    });

    // ===== CONTADOR ANIMADO (ejemplo en stats) =====
    function animateCounter(element, target, duration = 1000) {
        let current = 0;
        const increment = target / (duration / 16);
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= target) {
                element.textContent = Math.floor(target);
                clearInterval(timer);
            } else {
                element.textContent = Math.floor(current);
            }
        }, 16);
    }

    // ===== TOAST NOTIFICATIONS =====
    function mostrarToast(mensaje, tipo = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${tipo}`;
        
        const iconos = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${iconos[tipo] || 'ℹ'}</span>
            <span class="toast-message">${mensaje}</span>
        `;
        
        // Estilos del toast
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            padding: '16px 24px',
            borderRadius: '12px',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '1rem',
            fontWeight: '600',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.2)',
            zIndex: '10000',
            animation: 'slideInRight 0.4s ease',
            maxWidth: '400px',
            color: '#fff'
        });

        // Colores según tipo
        const colores = {
            success: 'linear-gradient(135deg, #10b981, #059669)',
            error: 'linear-gradient(135deg, #ef4444, #dc2626)',
            warning: 'linear-gradient(135deg, #f59e0b, #d97706)',
            info: 'linear-gradient(135deg, #03123A, #1A37B8)'
        };
        
        toast.style.background = colores[tipo] || colores.info;
        
        document.body.appendChild(toast);

        // Remover después de 3 segundos
        setTimeout(() => {
            toast.style.animation = 'slideOutRight 0.4s ease';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    }

    // ===== FILTROS Y ORDENAMIENTO (opcional) =====
    const categorias = document.querySelectorAll('[data-category]');
    
    // Aquí podrías agregar botones de filtro dinámico
    // Por ejemplo: "Ver solo goleadores", "Ver solo asistentes", etc.

    // ===== LOADING STATE =====
    function mostrarCargando(elemento) {
        elemento.style.opacity = '0.5';
        elemento.style.pointerEvents = 'none';
    }

    function ocultarCargando(elemento) {
        elemento.style.opacity = '1';
        elemento.style.pointerEvents = '';
    }

    // ===== ACCESIBILIDAD: NAVEGACIÓN CON TECLADO =====
    cards.forEach((card, index) => {
        card.setAttribute('tabindex', '0');
        
        card.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                card.click();
            }
        });
    });

    // ===== ANIMACIÓN INICIAL =====
    setTimeout(() => {
        document.querySelectorAll('.leyenda-card').forEach((card, i) => {
            setTimeout(() => {
                card.style.animation = `fadeInUp 0.6s ease ${i * 0.1}s both`;
            }, 100);
        });
    }, 500);
});

// Añadir estilos de animación para el toast
if (!document.getElementById('toast-animations')) {
    const style = document.createElement('style');
    style.id = 'toast-animations';
    style.textContent = `
        @keyframes slideInRight {
            from {
                opacity: 0;
                transform: translateX(100%);
            }
            to {
                opacity: 1;
                transform: translateX(0);
            }
        }
        
        @keyframes slideOutRight {
            from {
                opacity: 1;
                transform: translateX(0);
            }
            to {
                opacity: 0;
                transform: translateX(100%);
            }
        }
    `;
    document.head.appendChild(style);
}
