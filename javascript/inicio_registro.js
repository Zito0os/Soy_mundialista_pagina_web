// Animación login/registro + Validaciones en tiempo real
document.addEventListener("DOMContentLoaded", () => {
  const container = document.getElementById("login-container");
  const btnSignup = document.getElementById("btn-signup");
  const btnLogin = document.getElementById("btn-login");

  // Cambiar a modo registro/login
  if (btnSignup) btnSignup.addEventListener("click", () => container.classList.add("active"));
  if (btnLogin) btnLogin.addEventListener("click", () => container.classList.remove("active"));

  // Utilidades para mensajes de error/success
  const createErrorEl = () => {
    const el = document.createElement("small");
    el.className = "error-text";
    el.setAttribute("aria-live", "polite");
    return el;
  };

  const showError = (input, message) => {
    if (!input) return false;
    input.classList.remove("input-valid");
    input.classList.add("input-error");
    input.setAttribute("aria-invalid", "true");

    // Buscar/injectar nodo de error justo después del input
    let err = input.nextElementSibling;
    if (!err || !err.classList || !err.classList.contains("error-text")) {
      err = createErrorEl();
      input.insertAdjacentElement("afterend", err);
    }
    err.textContent = message || "Campo inválido";
    return false;
  };

  const clearError = (input, markValid = true) => {
    if (!input) return true;
    input.classList.remove("input-error");
    if (markValid) input.classList.add("input-valid");
    input.removeAttribute("aria-invalid");
    const err = input.nextElementSibling;
    if (err && err.classList && err.classList.contains("error-text")) {
      err.textContent = "";
    }
    return true;
  };

  // Validadores
  const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v || "").trim());
  const hasMinLen = (v, n) => (v || "").trim().length >= n;
  const lettersSpaces = (v) => /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ\s'.-]{2,60}$/.test((v || "").trim());

  const validateEdad12 = (dateStr) => {
    if (!dateStr) return { ok: false, msg: "Selecciona tu fecha de nacimiento" };
    const fecha = new Date(dateStr);
    if (Number.isNaN(fecha.getTime())) return { ok: false, msg: "Fecha inválida" };
    const hoy = new Date();
    let edad = hoy.getFullYear() - fecha.getFullYear();
    const mes = hoy.getMonth() - fecha.getMonth();
    if (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) edad--;
    return edad >= 12 ? { ok: true } : { ok: false, msg: "Debes tener al menos 12 años" };
  };

  const validateFile = (file) => {
    if (!file) return { ok: false, msg: "Selecciona una imagen" };
    const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    const maxMB = 2;
    if (!allowed.includes(file.type)) return { ok: false, msg: "Formato no permitido (jpg, png, webp, gif)" };
    if (file.size > maxMB * 1024 * 1024) return { ok: false, msg: `La imagen debe pesar menos de ${maxMB}MB` };
    return { ok: true };
  };

  // Formularios
  const formLogin = document.getElementById("iniciar_sesion");
  const formRegistro = document.getElementById("registro");

  // LOGIN: email y password
  if (formLogin) {
    const loginEmail = formLogin.querySelector('input[type="email"]');
    const loginPass = formLogin.querySelector('input[type="password"]');

    const validateLoginEmail = () => {
      if (!loginEmail || !loginEmail.value) return showError(loginEmail, "Ingresa tu correo");
      if (!isEmail(loginEmail.value)) return showError(loginEmail, "Correo inválido");
      return clearError(loginEmail);
    };

    const validateLoginPass = () => {
      if (!loginPass || !loginPass.value) return showError(loginPass, "Ingresa tu contraseña");
      if (!hasMinLen(loginPass.value, 8)) return showError(loginPass, "Mínimo 8 caracteres");
      return clearError(loginPass);
    };

    // Eventos en tiempo real
    ["input", "blur"].forEach((ev) => {
      if (loginEmail) loginEmail.addEventListener(ev, validateLoginEmail);
      if (loginPass) loginPass.addEventListener(ev, validateLoginPass);
    });

    formLogin.addEventListener("submit", (e) => {
      const okEmail = validateLoginEmail();
      const okPass = validateLoginPass();
      if (!okEmail || !okPass) e.preventDefault();
    });
  }

  // REGISTRO: nombre, fecha_nacimiento, foto, genero, pais, nacionalidad, correo, contraseña
  if (formRegistro) {
    const nombre = formRegistro.querySelector('input[name="nombre"]');
    const fechaNacimiento = formRegistro.querySelector('#fecha_nacimiento');
    const foto = formRegistro.querySelector('input[name="foto"]');
    const genero = formRegistro.querySelector('select[name="genero"]');
    const pais = formRegistro.querySelector('input[name="pais_nacimiento"]');
    const nacionalidad = formRegistro.querySelector('input[name="nacionalidad"]');
    const correo = formRegistro.querySelector('input[name="correo"]');
    const pass = formRegistro.querySelector('input[name="contraseña"]');

    const validateNombre = () => {
      if (!nombre || !nombre.value) return showError(nombre, "Ingresa tu nombre");
      if (!lettersSpaces(nombre.value)) return showError(nombre, "Solo letras y espacios (2-60)");
      return clearError(nombre);
    };

    const validateFecha = () => {
      const res = validateEdad12(fechaNacimiento && fechaNacimiento.value);
      return res.ok ? clearError(fechaNacimiento) : showError(fechaNacimiento, res.msg);
    };

    const validateFoto = () => {
      const file = foto && foto.files && foto.files[0];
      const res = validateFile(file);
      return res.ok ? clearError(foto) : showError(foto, res.msg);
    };

    const validateSelect = (sel, msg) => {
      if (!sel || !sel.value) return showError(sel, msg || "Selecciona una opción");
      return clearError(sel);
    };

    const validateNoEmpty = (input, msg) => {
      if (!input || !hasMinLen(input.value, 2)) return showError(input, msg || "Completa este campo");
      return clearError(input);
    };

    const validateCorreo = () => {
      if (!correo || !correo.value) return showError(correo, "Ingresa tu correo");
      if (!isEmail(correo.value)) return showError(correo, "Correo inválido");
      return clearError(correo);
    };

    const validatePass = () => {
      if (!pass || !pass.value) return showError(pass, "Crea una contraseña");
      if (!hasMinLen(pass.value, 8)) return showError(pass, "Mínimo 8 caracteres");
      return clearError(pass);
    };

    // Eventos en tiempo real
    if (nombre) ["input", "blur"].forEach((ev) => nombre.addEventListener(ev, validateNombre));
    if (fechaNacimiento) ["change", "blur", "input"].forEach((ev) => fechaNacimiento.addEventListener(ev, validateFecha));
    if (foto) foto.addEventListener("change", validateFoto);
    if (genero) ["change", "blur"].forEach((ev) => genero.addEventListener(ev, () => validateSelect(genero, "Selecciona tu género")));
    if (pais) ["input", "blur"].forEach((ev) => pais.addEventListener(ev, () => validateNoEmpty(pais, "Ingresa tu país")));
    if (nacionalidad) ["input", "blur"].forEach((ev) => nacionalidad.addEventListener(ev, () => validateNoEmpty(nacionalidad, "Ingresa tu nacionalidad")));
    if (correo) ["input", "blur"].forEach((ev) => correo.addEventListener(ev, validateCorreo));
    if (pass) ["input", "blur"].forEach((ev) => pass.addEventListener(ev, validatePass));

    formRegistro.addEventListener("submit", (e) => {
      const checks = [
        validateNombre(),
        validateFecha(),
        validateFoto(),
        validateSelect(genero, "Selecciona tu género"),
        validateNoEmpty(pais, "Ingresa tu país"),
        validateNoEmpty(nacionalidad, "Ingresa tu nacionalidad"),
        validateCorreo(),
        validatePass(),
      ];
      if (checks.some((ok) => !ok)) e.preventDefault();
    });
  }
});












