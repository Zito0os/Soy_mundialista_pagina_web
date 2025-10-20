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

