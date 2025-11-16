// perfil menú desplegable (si existe en la página)
const perfilIcon = document.querySelector('.perfil-icon');
const perfilMenu = document.querySelector('.perfil-menu');
if (perfilIcon && perfilMenu) {
    perfilIcon.addEventListener('click', () => {
        perfilMenu.style.display = perfilMenu.style.display === 'block' ? 'none' : 'block';
    });
    // Cerrar el menú si se hace clic fuera
    document.addEventListener('click', (e) => {
        if (!perfilIcon.contains(e.target) && !perfilMenu.contains(e.target)) {
            perfilMenu.style.display = 'none';
        }
    });
}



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


// blur fondo del buscador (si existen los elementos)
const overlayBlur = document.getElementById("overlay-blur");
if (buscarBtn && panelBusqueda && overlayBlur) {
    buscarBtn.addEventListener("click", () => {
        panelBusqueda.classList.add("show");
        overlayBlur.classList.add("show");
    });

    if (cerrarBusqueda) {
        cerrarBusqueda.addEventListener("click", () => {
            panelBusqueda.classList.remove("show");
            overlayBlur.classList.remove("show");
        });
    }

    // Cerrar también si el usuario hace clic fuera del panel
    overlayBlur.addEventListener("click", () => {
        panelBusqueda.classList.remove("show");
        overlayBlur.classList.remove("show");
    });
}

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





// ===== ACCESIBILIDAD (TTS, daltónico, alto contraste) + I18N simple =====
(function(){
    const LS = window.localStorage;

    function ensureMainAndSkipLink(){
        let mainEl = document.querySelector('main');
        if (mainEl && !mainEl.id) mainEl.id = 'main';
        if (!document.querySelector('.skip-link')){
            const skip = document.createElement('a');
            skip.href = '#main';
            skip.className = 'skip-link';
            skip.textContent = 'Saltar al contenido';
            document.body.insertBefore(skip, document.body.firstChild);
        }
    }

    function applyToggleFromLS(key, className){
        // ya no se usan modos visuales persistentes
        return;
    }

    function insertAccButtons(){
        let acciones = document.querySelector('.acciones');
        if (!acciones){
            const header = document.querySelector('header.navbar');
            if (!header) return null;
            acciones = document.createElement('div');
            acciones.className = 'acciones';
            header.appendChild(acciones);
        }
        // TTS
        //aqui crea el boton si no existe
        if (!document.getElementById('tts-btn')){
            const ttsBtn = document.createElement('button');
            ttsBtn.className = 'btn-icon';
            ttsBtn.id = 'tts-btn';
            ttsBtn.title = 'Leer página';
            ttsBtn.setAttribute('aria-label','Leer página');
            // Reemplazar emoji por imagen; usa fallback al emoji si la imagen no carga
            ttsBtn.innerHTML = '<img src="imagenes/bocina.png" alt="Leer en voz alta" style="width:28px;height:28px;object-fit:contain;vertical-align:middle" onerror="this.replaceWith(Object.assign(document.createElement(\'span\'),{textContent:\'🔊\'}))">';
            acciones.insertBefore(ttsBtn, acciones.firstChild);
            //hacemos que el boton sea el primer hijo de acciones
        }
        // Se eliminaron los botones de daltónico y alto contraste
        return acciones;
    }

    function wireAccButtons(){
        // TTS
        const ttsBtn = document.getElementById('tts-btn');
        if (ttsBtn){
            const synth = window.speechSynthesis;//speechSynthesis es una API nativa del navegador que convierte texto en voz.
            //obtiene el texto seleccionado o todo el texto principal (hasta 8000 caracteres) para leer
            function getText(){
                const sel = window.getSelection();
                const s = sel && sel.toString().trim();
                if (s) return s;
                const main = document.getElementById('main') || document.body;
                return (main.innerText || '').replace(/\s+/g,' ').trim().slice(0,8000);
            }
            //reproduce si no está hablando; si ya habla, detiene la síntesis
            ttsBtn.addEventListener('click', () => {
                if (!('speechSynthesis' in window)) { alert('Tu navegador no soporta lectura de voz.'); return; }
                if (synth.speaking) { synth.cancel(); return; }
                const u = new SpeechSynthesisUtterance(getText());
                const lang = (LS.getItem('lang') || 'es');
                u.lang = lang === 'en' ? 'en-US' : lang === 'fr' ? 'fr-FR' : 'es-ES';//define el idioma segun la preferencia guardada
                synth.speak(u);
            });
        }
        // Atajo de teclado solo para lectura
        document.addEventListener('keydown', (e) => {
            if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'l') ttsBtn?.click();
        });
    }

    const I18N = {
        es: {
            'skip': 'Saltar al contenido',
            'nav.worldcups': 'Mundiales',
            'nav.posts': 'Publicaciones',
            'nav.legends': 'Leyendas',
            'nav.login': 'Inicio sesión /Registrarse',
            'nav.search.title': '¿Qué estás buscando?',
            'search.placeholder': 'Escribe aquí tu búsqueda...',
            'nav.mode.title': 'Modo claro/oscuro',
            'perfil.profile': 'Perfil',
            'perfil.notifications': 'Notificaciones',
            'perfil.myPosts': 'Publicaciones',
            'perfil.admin': 'Admin',
            'perfil.logout': 'Cerrar sesión',
        },
        en: {
            'skip': 'Skip to content',
            'nav.worldcups': 'World Cups',
            'nav.posts': 'Posts',
            'nav.legends': 'Legends',
            'nav.login': 'Sign in / Sign up',
            'nav.search.title': 'What are you looking for?',
            'search.placeholder': 'Type your search here...',
            'nav.mode.title': 'Light/Dark mode',
            'perfil.profile': 'Profile',
            'perfil.notifications': 'Notifications',
            'perfil.myPosts': 'My posts',
            'perfil.admin': 'Admin',
            'perfil.logout': 'Log out',
        },
        fr: {
            'skip': 'Aller au contenu',
            'nav.worldcups': 'Coupes du monde',
            'nav.posts': 'Publications',
            'nav.legends': 'Légendes',
            'nav.login': 'Se connecter / S’inscrire',
            'nav.search.title': 'Que cherchez-vous ? ',
            'search.placeholder': 'Tapez votre recherche ici...',
            'nav.mode.title': 'Mode clair/sombre',
            'perfil.profile': 'Profil',
            'perfil.notifications': 'Notifications',
            'perfil.myPosts': 'Mes publications',
            'perfil.admin': 'Admin',
            'perfil.logout': 'Se déconnecter',
        }
    };

    function currentLang(){ try { return LS.getItem('lang') || 'es'; } catch { return 'es'; } }
    function t(key, lang=currentLang()){ return (I18N[lang] && I18N[lang][key]) || (I18N.es[key] || key); }
    function applyLang(lang=currentLang()){
        // data-i18n
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            const text = t(key, lang);
            if (text) el.textContent = text;
        });
        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            const text = t(key, lang);
            if (text) el.setAttribute('placeholder', text);
        });
        // Navbar comunes
        const wc = document.querySelector('a.menu-item[href="Mundial_main.html"]');
        if (wc) wc.textContent = t('nav.worldcups', lang);
        const posts = document.querySelector('a.menu-item[href="publicaciones_main.html"]');
        if (posts) posts.textContent = t('nav.posts', lang);
        const legends = document.querySelector('a.menu-item[href="leyendas.html"]');
        if (legends) legends.textContent = t('nav.legends', lang);
        const login = document.querySelector('a.login');
        if (login) login.textContent = t('nav.login', lang);
        // Search
        const searchTitle = document.querySelector('#panel-busqueda .busqueda-header span');
        if (searchTitle) searchTitle.textContent = t('nav.search.title', lang);
        const input = document.getElementById('input-busqueda');
        if (input) input.setAttribute('placeholder', t('search.placeholder', lang));
        const modoBtnEl = document.getElementById('modo-btn');
        if (modoBtnEl) modoBtnEl.title = t('nav.mode.title', lang);
        // Skip link
        const skip = document.querySelector('.skip-link');
        if (skip) skip.textContent = t('skip', lang);
    }

    function wireLanguageMenu(){
        const items = document.querySelectorAll('.idioma-menu a');
        items.forEach(a => {
            a.addEventListener('click', (e) => {
                e.preventDefault();
                const txt = (a.textContent || '').toLowerCase();
                const lang = txt.includes('ingl') ? 'en' : txt.includes('franc') ? 'fr' : 'es';
                try { LS.setItem('lang', lang); } catch {}
                applyLang(lang);
            });
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        ensureMainAndSkipLink();
        insertAccButtons();
        wireAccButtons();
        applyLang(currentLang());
        wireLanguageMenu();
    });
})();


