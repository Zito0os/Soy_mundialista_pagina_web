// perfil menú desplegable
const perfilIcon = document.querySelector('.perfil-icon');
const perfilMenu = document.querySelector('.perfil-menu');

perfilIcon.addEventListener('click', () => {
    perfilMenu.style.display = perfilMenu.style.display === 'block' ? 'none' : 'block';
});

// Cerrar el menú si se hace clic fuera
document.addEventListener('click', (e) => {
    if (!perfilIcon.contains(e.target) && !perfilMenu.contains(e.target)) {
        perfilMenu.style.display = 'none';
    }
});



//busqueda
const buscarBtn = document.getElementById("buscar-btn");
const panelBusqueda = document.getElementById("panel-busqueda");
const cerrarBusqueda = document.getElementById("cerrar-busqueda");
const inputBusqueda = document.getElementById("input-busqueda");

if(buscarBtn && panelBusqueda && cerrarBusqueda && inputBusqueda){
    // Mostrar panel
    buscarBtn.addEventListener("click", () => {
        panelBusqueda.classList.add("show");
        inputBusqueda.focus();
    });

    // Cerrar panel
    cerrarBusqueda.addEventListener("click", () => {
        panelBusqueda.classList.remove("show");
        inputBusqueda.value = "";
    });
}


//blur fondconst buscarBtn = document.getElementById("buscar-btn");
const overlayBlur = document.getElementById("overlay-blur");

buscarBtn.addEventListener("click", () => {
    panelBusqueda.classList.add("show");
    overlayBlur.classList.add("show");
});

cerrarBusqueda.addEventListener("click", () => {
    panelBusqueda.classList.remove("show");
    overlayBlur.classList.remove("show");
});

// Cerrar también si el usuario hace clic fuera del panel
overlayBlur.addEventListener("click", () => {
    panelBusqueda.classList.remove("show");
    overlayBlur.classList.remove("show");
});

// NOTIFICACIONES LATERALES (auto-inyección si falta en la página)
document.addEventListener('DOMContentLoaded', () => {
        let overlay = document.getElementById('overlay-blur');
        const ensureOverlay = () => {
                if (!overlay) {
                        overlay = document.createElement('div');
                        overlay.id = 'overlay-blur';
                        overlay.className = 'overlay-blur';
                        document.body.appendChild(overlay);
                }
        };

        // Crear panel si no existe
        let notifPanel = document.getElementById('notifPanel');
        if (!notifPanel) {
                notifPanel = document.createElement('aside');
                notifPanel.id = 'notifPanel';
                notifPanel.className = 'notif-panel';
                notifPanel.setAttribute('aria-hidden', 'true');
                notifPanel.setAttribute('aria-label', 'Notificaciones');
                notifPanel.innerHTML = `
                        <div class="notif-header">
                            <div class="notif-title">Notificaciones</div>
                            <button class="notif-close" id="closeNotifs" aria-label="Cerrar">✖</button>
                        </div>
                        <ul class="notif-list">
                            <li class="notif-item">
                                <div class="notif-icon">✅</div>
                                <div class="notif-text">
                                    <span class="title">Publicación aceptada</span>
                                    <span class="desc">Tu publicación "Resumen del partido" fue aprobada por el moderador.</span>
                                    <span class="time">Hace 10 min</span>
                                </div>
                            </li>
                            <li class="notif-item">
                                <div class="notif-icon">❤️</div>
                                <div class="notif-text">
                                    <span class="title">Nuevo like</span>
                                    <span class="desc">A tu publicación "Gol inolvidable" le dieron like.</span>
                                    <span class="time">Hace 1 h</span>
                                </div>
                            </li>
                            <li class="notif-item">
                                <div class="notif-icon">💬</div>
                                <div class="notif-text">
                                    <span class="title">Nuevo comentario</span>
                                    <span class="desc">@ana_deportes comentó en "Resumen del partido".</span>
                                    <span class="time">Hace 2 h</span>
                                </div>
                            </li>
                        </ul>`;
                document.body.appendChild(notifPanel);
        }

        const closeBtn = document.getElementById('closeNotifs');

        // Buscar disparadores: id explícito o item del menú con texto "Notificaciones"
        let openNotifs = document.getElementById('open-notifs');
        if (!openNotifs) {
                const candidates = Array.from(document.querySelectorAll('.perfil-menu a, .acciones a, .header-menu a'));
                openNotifs = candidates.find(a => a && a.textContent && a.textContent.toLowerCase().includes('notific')) || null;
        }

        const open = () => {
            ensureOverlay();
            if (overlay) {
                // Asegurar que el overlay cierra el panel incluso si fue creado dinámicamente
                overlay.addEventListener('click', close);
                overlay.classList.add('show');
            }
            notifPanel.classList.add('show');
            notifPanel.setAttribute('aria-hidden', 'false');
        };
        const close = () => {
                notifPanel.classList.remove('show');
                notifPanel.setAttribute('aria-hidden', 'true');
                overlay && overlay.classList.remove('show');
        };

        if (openNotifs) openNotifs.addEventListener('click', (e) => { e.preventDefault(); open(); });
        if (closeBtn) closeBtn.addEventListener('click', close);
        if (overlay) overlay.addEventListener('click', close);
});




//MENU DE IDIOMA
const idiomaBtn = document.getElementById('idioma-btn');
const idiomaContainer = idiomaBtn.parentElement;

idiomaBtn.addEventListener('click', (e) => {
    e.stopPropagation(); // evita que el click cierre el menú inmediatamente
    idiomaContainer.classList.toggle('active');
});

// Cerrar el menú si se da click fuera
document.addEventListener('click', () => {
    idiomaContainer.classList.remove('active');
});




// ===== DETECTAR DISPOSITIVO =====
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

// ===== SUBMENÚS =====
const submenus = document.querySelectorAll('.header-menu .submenu');

// --- Modo táctil: abrir/cerrar por clic ---
if (isTouchDevice) {
    submenus.forEach(submenu => {
        const link = submenu.querySelector('a');
        const dropdown = submenu.querySelector('.dropdown');

        if (link && dropdown) {
            link.addEventListener('click', (e) => {
                e.preventDefault();

                // Cierra otros submenús abiertos
                submenus.forEach(s => {
                    if (s !== submenu) {
                        s.classList.remove('open');
                        const d = s.querySelector('.dropdown');
                        if (d) d.style.display = 'none';
                    }
                });

                // Alterna el submenú actual
                const isOpen = submenu.classList.toggle('open');
                dropdown.style.display = isOpen ? 'block' : 'none';
            });
        }
    });
} else {
    // --- Modo escritorio: abrir por hover ---
    submenus.forEach(submenu => {
        const dropdown = submenu.querySelector('.dropdown');
        if (!dropdown) return;

        submenu.addEventListener('mouseenter', () => {
            dropdown.style.display = 'block';
            submenu.classList.add('open');
        });

        submenu.addEventListener('mouseleave', () => {
            dropdown.style.display = 'none';
            submenu.classList.remove('open');
        });
    });
}

// ===== CERRAR SUBMENÚS AL HACER CLIC FUERA =====
document.addEventListener('click', (e) => {
    if (!e.target.closest('.header-menu')) {
        document.querySelectorAll('.header-menu .dropdown').forEach(drop => {
            drop.style.display = 'none';
        });
        document.querySelectorAll('.header-menu .submenu').forEach(submenu => {
            submenu.classList.remove('open');
        });
    }
});



// HAMBURGER: apertura/cierre solo por click — forzado cerrado en carga
(function(){
    const closeAllMenus = () => {
        const hamburger = document.querySelector('.hamburger');
        const headerMenu = document.getElementById('header-menu');

        if (headerMenu) {
            headerMenu.classList.remove('mobile-open');
            // asegurarse que no quede display inline/inline-block por scripts previos
            headerMenu.style.display = '';
        }
        if (hamburger) {
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        }

        // Cerrar submenús si quedaron abiertos
        document.querySelectorAll('.header-menu .submenu.open').forEach(s => {
            s.classList.remove('open');
            const d = s.querySelector('.dropdown');
            if (d) d.style.display = 'none';
        });
    };

    // Intentar cerrar inmediatamente (si los elementos ya existen)
    closeAllMenus();

    // También forzar cerrado al cargar el DOM
    document.addEventListener('DOMContentLoaded', () => {
        closeAllMenus();

        const hamburger = document.querySelector('.hamburger');
        const headerMenu = document.getElementById('header-menu');
        if (!hamburger || !headerMenu) return;

        // toggle SOLO por click en el botón
        hamburger.addEventListener('click', (e) => {
            e.stopPropagation();
            const open = hamburger.classList.toggle('active');
            headerMenu.classList.toggle('mobile-open', open);
            hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
        });

        // cerrar al hacer click fuera del header (no cierra si el clic es dentro)
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.navbar')) closeAllMenus();
        });

        // cerrar al cambiar a escritorio
        window.addEventListener('resize', () => {
            if (window.innerWidth > 900) closeAllMenus();
        });
    });

    // por si la página ya está cargada antes de insertar el script
    window.addEventListener('load', closeAllMenus);
})();


