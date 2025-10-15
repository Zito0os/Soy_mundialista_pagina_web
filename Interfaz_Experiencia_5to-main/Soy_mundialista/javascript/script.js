// Modo claro/oscuro
const modoBtn = document.getElementById("modo-btn");
if (modoBtn) {
    modoBtn.addEventListener("click", () => {
        document.body.classList.toggle("modo-oscuro");
    });
}

// Submenús por clic
document.querySelectorAll('.header-menu .submenu > a').forEach(function(menuBtn) {
    menuBtn.addEventListener('click', function(e) {
        e.preventDefault();
        // Cierra otros submenús y quita la clase 'open'
        document.querySelectorAll('.header-menu .submenu').forEach(function(li) {
            if (li !== menuBtn.parentElement) {
                li.classList.remove('open');
                const drop = li.querySelector('.dropdown');
                if (drop) drop.style.display = 'none';
            }
        });
        // Alterna el submenú actual y la clase 'open'
        const submenu = menuBtn.nextElementSibling;
        const parentLi = menuBtn.parentElement;
        if (submenu.style.display === 'block') {
            submenu.style.display = 'none';
            parentLi.classList.remove('open');
        } else {
            submenu.style.display = 'block';
            parentLi.classList.add('open');
        }
    });
});

// Cierra submenús al hacer clic fuera
document.addEventListener('click', function(e) {
    if (!e.target.closest('.header-menu')) {
        document.querySelectorAll('.header-menu .dropdown').forEach(function(drop) {
            drop.style.display = 'none';
        });
    }
});