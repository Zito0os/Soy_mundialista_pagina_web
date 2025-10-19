//animacion login y register
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("login-container");
  const btnSignup = document.getElementById("btn-signup");
  const btnLogin = document.getElementById("btn-login");
  const fechaNacimiento = document.getElementById("fecha_nacimiento");

  // Cambiar a modo registro
  btnSignup.addEventListener("click", () => {
    container.classList.add("active");
  });

  // Volver al login
  btnLogin.addEventListener("click", () => {
    container.classList.remove("active");
  });

  // Validar edad mínima 12 años
  fechaNacimiento.addEventListener("change", () => {
    const fecha = new Date(fechaNacimiento.value);
    const hoy = new Date();
    const edad = hoy.getFullYear() - fecha.getFullYear();
    const mes = hoy.getMonth() - fecha.getMonth();

    // Ajuste por mes/día
    const edadReal = (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) ? edad - 1 : edad;

    if (edadReal < 12) {
      alert("Debes tener al menos 12 años para registrarte.");
      fechaNacimiento.value = "";
    }
  });
});












