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


