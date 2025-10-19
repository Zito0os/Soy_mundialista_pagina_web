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



