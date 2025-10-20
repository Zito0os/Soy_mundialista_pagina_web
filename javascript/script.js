// Modo claro/oscuro
const modoBtn = document.getElementById("modo-btn");
const modoIcon = document.getElementById("modo-icon"); // nuevo: el img dentro del botón

if (modoBtn && modoIcon) {
    modoBtn.addEventListener("click", () => {
        document.body.classList.toggle("modo-oscuro");

        // Cambiar ícono según el modo
        if (document.body.classList.contains("modo-oscuro")) {
            modoIcon.src = "imagenes/sol.png"; // ícono para modo oscuro
            modoIcon.alt = "Modo claro";
        } else {
            modoIcon.src = "imagenes/luna.png"; // ícono para modo claro
            modoIcon.alt = "Modo oscuro";
        }
    });
}






//CARRUSEL MUNDIALES
'use strict'

const grande = document.querySelector('.grande');
const puntos = document.querySelectorAll('.punto');
const imgCount = document.querySelectorAll('.grande img').length;

let currentIndex = 0;
const visible = 4;

function setCarouselPosition(index) {
    if (!grande) return;
    const operacion = index * (-100 / visible);
    grande.style.transform = `translateX(${operacion}%)`;
}

// Solo si existe el carrusel en esta página
if (grande && puntos.length) {
    // Flechas (usando los "puntos")
    puntos.forEach((p) => {
        p.addEventListener('click', () => {
            if (p.classList.contains('derecha') && currentIndex < imgCount - visible) {
                currentIndex++;
            } else if (p.classList.contains('izquierda') && currentIndex > 0) {
                currentIndex--;
            }
            setCarouselPosition(currentIndex);
        });
    });

    // Scroll con la rueda del mouse
    grande.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.deltaY > 0 && currentIndex < imgCount - visible) {
            currentIndex++;
        } else if (e.deltaY < 0 && currentIndex > 0) {
            currentIndex--;
        }
        setCarouselPosition(currentIndex);
    });
}










