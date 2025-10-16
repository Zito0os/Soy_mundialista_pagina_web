// Modo claro/oscuro
const modoBtn = document.getElementById("modo-btn");
if (modoBtn) {
    modoBtn.addEventListener("click", () => {
        document.body.classList.toggle("modo-oscuro");
    });
}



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
