// buscador (protegido por si no existe en otras páginas)
const buscarBtn = document.getElementById('buscar-leyenda');
if (buscarBtn) {
    buscarBtn.addEventListener('click', function() {
        const input = document.getElementById('buscador-jugador');
        const valor = input ? input.value.trim().toLowerCase() : '';
        if (!valor) {
            alert('Por favor ingresa el nombre de un jugador.');
            return;
        }
        alert('Buscando leyenda: ' + valor.charAt(0).toUpperCase() + valor.slice(1));
    });
}
