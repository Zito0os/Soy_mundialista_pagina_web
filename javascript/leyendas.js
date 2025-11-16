/*
 * leyendas.js - comportamiento de la página de Leyendas
 * ---------------------------------------------------
 * Este script gestiona:
 * - El buscador de leyendas (campo + botón) que intenta encontrar una de
 *   las seis tarjetas existentes y redirigir a `jugador.html?player=clave`.
 * - El efecto parallax / hover de las tarjetas
 * - La accesibilidad (keydown -> click) y las animaciones de entrada
 * - Notificaciones tipo "toast" para feedback al usuario
 *
 * La búsqueda implementa una canonicalización simple (quita acentos,
 * pasa a minúsculas, espacios→underscore) y luego intenta encontrar la
 * tarjeta por `data-player` o por el texto visible en `.player-name`.
 */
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
        const raw = inputBuscador.value.trim();

        if (!raw) {
            mostrarToast('Por favor ingresa el nombre de un jugador', 'warning');
            inputBuscador.focus();
            return;
        }

        // pequeña animación del botón
        buscarBtn.style.transform = 'scale(0.95)';
        setTimeout(() => { buscarBtn.style.transform = ''; }, 200);

        // canon(name)
        // --------------
        // Devuelve una versión canónica de `name` que facilita la comparación:
        // - Normaliza Unicode (NFD) para separar letras y marcas diacríticas
        // - Elimina marcas diacríticas (acentos)
        // - Pasa a minúsculas
        // - Reemplaza espacios por guiones bajos
        // - Elimina caracteres no alfanuméricos
        // Esto permite que entradas como "Gerd Müller" y "gerd_muller" sean
        // comparables con la misma clave `gerd_muller`.
        function canon(name) {
            if (!name || typeof name !== 'string') return '';
            try {
                const n = name.normalize ? name.normalize('NFD') : name;
                const stripped = n.replace(/[\u0300-\u036f]/g, '');
                return stripped.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
            } catch (e) {
                return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
            }
        }

        const queryCanon = canon(raw);

        // Buscar entre las tarjetas existentes
        const allCards = Array.from(document.querySelectorAll('.leyenda-card'));
        // Matching priority (explicado):
        // 1) Coincidencia EXACTA con el atributo `data-player` (clave canónica).
        // 2) Coincidencia EXACTA con el nombre visible dentro de la tarjeta.
        // 3) Para consultas de 1 carácter: coincidencia por startsWith (evita
        //    demasiados falsos positivos cuando el usuario teclea una letra).
        // 4) Para consultas de 2+ caracteres: permitimos coincidencias parciales
        //    (includes / startsWith) en `data-player` o en el nombre canónico.
        // Esta priorización asegura que las coincidencias más exactas ganen.
        let match = null;

        // 1) data-player exact
        match = allCards.find(card => {
            const dp = (card.getAttribute('data-player') || '').toLowerCase();
            return dp && dp === queryCanon;
        });

        // 2) visible name exact
        if (!match) {
            match = allCards.find(card => {
                const nameEl = card.querySelector('.player-name');
                if (!nameEl) return false;
                const nameCanon = canon(nameEl.textContent || '');
                return nameCanon === queryCanon;
            });
        }

        const qLen = queryCanon.length;

        // 3/4) partial matches
        if (!match && qLen > 0) {
            if (qLen === 1) {
                // para 1 carácter: usar startsWith para reducir falsos positivos
                match = allCards.find(card => {
                    const dp = (card.getAttribute('data-player') || '').toLowerCase();
                    const nameEl = card.querySelector('.player-name');
                    const nameCanon = nameEl ? canon(nameEl.textContent || '') : '';
                    return (dp && dp.startsWith(queryCanon)) || (nameCanon && nameCanon.startsWith(queryCanon));
                });
            } else {
                // para 2+ caracteres: permitir includes/startsWith (partial match)
                match = allCards.find(card => {
                    const dp = (card.getAttribute('data-player') || '').toLowerCase();
                    const nameEl = card.querySelector('.player-name');
                    const nameCanon = nameEl ? canon(nameEl.textContent || '') : '';
                    return (dp && (dp.includes(queryCanon) || dp.startsWith(queryCanon))) || (nameCanon && (nameCanon.includes(queryCanon) || nameCanon.startsWith(queryCanon)));
                });
            }
        }

        if (match) {
            const foundKey = match.getAttribute('data-player') || queryCanon;
            mostrarToast(`Jugador encontrado! Redirigiendo...`, 'success');
            try { localStorage.setItem('selectedPlayer', foundKey); } catch (e) {}
            setTimeout(() => {
                window.location.href = 'jugador.html?player=' + encodeURIComponent(foundKey);
            }, 600);
        } else {
            mostrarToast(`No se encontró información sobre "${raw}"`, 'error');
        }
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
        
        // Intercept click to store selected player and then navigate to jugador.html
        card.addEventListener('click', (e) => {
            // allow clicks on internal links/buttons to behave normally
            e.preventDefault();

            // Try to extract the player name from the card (expected .player-name inside card)
            let nameEl = card.querySelector('.player-name');
            let rawName = nameEl ? nameEl.textContent.trim() : '';

            if (!rawName) {
                // fallback: try data-player attribute if present
                rawName = card.getAttribute('data-player') || card.dataset.player || '';
            }

            if (!rawName) {
                // nothing to store; just follow link
                window.location.href = card.href || 'jugador.html';
                return;
            }

            // canonicalize key: remove diacritics, lowercase, replace spaces with underscore
            function canonicalize(name) {
                try {
                    // normalize and strip combining marks (diacritics)
                    const normalized = name.normalize ? name.normalize('NFD') : name;
                    const withoutDiacritics = normalized.replace(/[\u0300-\u036f]/g, '');
                    return withoutDiacritics.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
                } catch (e) {
                    return name.toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9_]/g, '');
                }
            }

            // Prefer an explicit data-player attribute (already canonical), fallback to canonicalized visible name
            const dataPlayerAttr = card.getAttribute('data-player') || card.dataset.player || '';
            const canonical = dataPlayerAttr ? dataPlayerAttr : canonicalize(rawName);

            try {
                localStorage.setItem('selectedPlayer', canonical);
                console.debug('leyendas: saved selectedPlayer =', canonical);
            } catch (err) {
                console.debug('leyendas: could not save selectedPlayer', err);
            }

            // Navigate including the player key as a URL parameter to guarantee jugador.js receives it
            const targetUrl = 'jugador.html?player=' + encodeURIComponent(canonical);
            window.location.href = targetUrl;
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
