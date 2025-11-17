/**
 * Sistema de Onboarding para Soy Mundialista
 * Muestra un tour guiado la primera vez que el usuario visita cada página
 */

(function() {
  'use strict';

  const STORAGE_KEY = 'soyMundialista_onboarding';

  // Configuración de tours por página
  const TOURS = {
    'pagina.html': [
      {
        target: '.perfil-container',
        title: 'onboarding.pagina.step1.title',
        description: 'onboarding.pagina.step1.desc',
        position: 'bottom'
      },
      {
        target: '#Mundiales',
        title: 'onboarding.pagina.step2.title',
        description: 'onboarding.pagina.step2.desc',
        position: 'top'
      },
      {
        target: '#buscar-btn',
        title: 'onboarding.pagina.step3.title',
        description: 'onboarding.pagina.step3.desc',
        position: 'bottom'
      },
      {
        target: '#Noticias_contenedor',
        title: 'onboarding.pagina.step4.title',
        description: 'onboarding.pagina.step4.desc',
        position: 'top'
      }
    ],
    'Mundial_main.html': [
      {
        target: '.ganadores-section',
        title: 'onboarding.mundial.step1.title',
        description: 'onboarding.mundial.step1.desc',
        position: 'top'
      },
      {
        target: 'nav.menu',
        title: 'onboarding.mundial.step2.title',
        description: 'onboarding.mundial.step2.desc',
        position: 'bottom'
      }
    ],
    'Mundial_solo.html': [
      {
        target: '.header-mundial',
        title: 'onboarding.mundialSolo.step1.title',
        description: 'onboarding.mundialSolo.step1.desc',
        position: 'bottom'
      },
      {
        target: '.carrusel-grupos',
        title: 'onboarding.mundialSolo.step2.title',
        description: 'onboarding.mundialSolo.step2.desc',
        position: 'top'
      },
      {
        target: '.btn-publicar',
        title: 'onboarding.mundialSolo.step3.title',
        description: 'onboarding.mundialSolo.step3.desc',
        position: 'left'
      }
    ],
    'publicaciones_main.html': [
      {
        target: '#filtroCategoria',
        title: 'onboarding.publicaciones.step1.title',
        description: 'onboarding.publicaciones.step1.desc',
        position: 'bottom'
      },
      {
        target: '.btn-crear-publicacion',
        title: 'onboarding.publicaciones.step2.title',
        description: 'onboarding.publicaciones.step2.desc',
        position: 'left'
      },
      {
        target: '.posts-grid',
        title: 'onboarding.publicaciones.step3.title',
        description: 'onboarding.publicaciones.step3.desc',
        position: 'top'
      }
    ],
    'miPerfil.html': [
      {
        target: '.perfil-card',
        title: 'onboarding.perfil.step1.title',
        description: 'onboarding.perfil.step1.desc',
        position: 'right'
      },
      {
        target: '.posts-section',
        title: 'onboarding.perfil.step2.title',
        description: 'onboarding.perfil.step2.desc',
        position: 'top'
      }
    ],
    'leyendas.html': [
      {
        target: '.search-card',
        title: 'onboarding.leyendas.step1.title',
        description: 'onboarding.leyendas.step1.desc',
        position: 'bottom'
      },
      {
        target: '.categoria-leyendas',
        title: 'onboarding.leyendas.step2.title',
        description: 'onboarding.leyendas.step2.desc',
        position: 'top'
      }
    ],
    'crearPubli.html': [
      {
        target: '.form-grid',
        title: 'onboarding.crearPubli.step1.title',
        description: 'onboarding.crearPubli.step1.desc',
        position: 'top'
      }
    ],
    'crear_publicacion.html': [
      {
        target: '.form-publicacion',
        title: 'onboarding.crearPost.step1.title',
        description: 'onboarding.crearPost.step1.desc',
        position: 'top'
      }
    ],
    'crear_categoria.html': [
      {
        target: '.form-categorias',
        title: 'onboarding.crearCat.step1.title',
        description: 'onboarding.crearCat.step1.desc',
        position: 'top'
      }
    ],
    'adminPubli.html': [
      {
        target: '.admin-filtros',
        title: 'onboarding.admin.step1.title',
        description: 'onboarding.admin.step1.desc',
        position: 'bottom'
      },
      {
        target: '.pub-list',
        title: 'onboarding.admin.step2.title',
        description: 'onboarding.admin.step2.desc',
        position: 'top'
      }
    ],
    'fase_final.html': [
      {
        target: '.fase-grid',
        title: 'onboarding.faseFinal.step1.title',
        description: 'onboarding.faseFinal.step1.desc',
        position: 'top'
      }
    ],
    'jugador.html': [
      {
        target: '.hero-section',
        title: 'onboarding.jugador.step1.title',
        description: 'onboarding.jugador.step1.desc',
        position: 'bottom'
      },
      {
        target: '.stats-section',
        title: 'onboarding.jugador.step2.title',
        description: 'onboarding.jugador.step2.desc',
        position: 'top'
      }
    ]
  };

  class Onboarding {
    constructor() {
      this.currentStep = 0;
      this.steps = [];
      this.overlay = null;
      this.spotlight = null;
      this.tooltip = null;
      this.pageName = this.getCurrentPageName();
      this.isActive = false;
    }

    getCurrentPageName() {
      const path = window.location.pathname;
      const filename = path.substring(path.lastIndexOf('/') + 1);
      return filename || 'pagina.html';
    }

    hasCompletedOnboarding() {
      try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        return data[this.pageName] === true;
      } catch (e) {
        return false;
      }
    }

    markAsCompleted() {
      try {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
        data[this.pageName] = true;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        console.warn('No se pudo guardar el progreso del onboarding');
      }
    }

    async init() {
      // No iniciar si ya se completó o no hay tour para esta página
      if (this.hasCompletedOnboarding() || !TOURS[this.pageName]) {
        return;
      }

      this.steps = TOURS[this.pageName];
      
      // Esperar a que el DOM y el i18n estén listos
      await this.waitForReady();
      
      // Pequeño delay para asegurar que todo está renderizado
      setTimeout(() => this.start(), 500);
    }

    async waitForReady() {
      return new Promise(resolve => {
        if (document.readyState === 'complete') {
          // Esperar también a que i18n esté cargado
          if (window.i18nReapply) {
            resolve();
          } else {
            setTimeout(resolve, 300);
          }
        } else {
          window.addEventListener('load', () => {
            setTimeout(resolve, 300);
          });
        }
      });
    }

    start() {
      if (this.isActive) return;
      this.isActive = true;
      
      this.createElements();
      this.showStep(0);
      
      // Deshabilitar scroll durante el tour
      document.body.style.overflow = 'hidden';
      
      // Listener para resize
      this.resizeHandler = () => this.handleResize();
      window.addEventListener('resize', this.resizeHandler);
    }
    
    handleResize() {
      if (!this.currentTarget || !this.isActive) return;
      
      // Reposicionar spotlight y tooltip
      const rect = this.currentTarget.getBoundingClientRect();
      this.positionSpotlight(this.currentTarget);
      this.positionTooltip(rect, this.currentStep_position || 'bottom');
    }

    createElements() {
      // Overlay
      this.overlay = document.createElement('div');
      this.overlay.className = 'onboarding-overlay';
      
      // Spotlight
      this.spotlight = document.createElement('div');
      this.spotlight.className = 'onboarding-spotlight';
      
      // Tooltip
      this.tooltip = document.createElement('div');
      this.tooltip.className = 'onboarding-tooltip';
      
      document.body.appendChild(this.overlay);
      document.body.appendChild(this.spotlight);
      document.body.appendChild(this.tooltip);
      
      // Activar overlay
      setTimeout(() => this.overlay.classList.add('active'), 10);
    }

    showStep(index) {
      if (index < 0 || index >= this.steps.length) return;
      
      this.currentStep = index;
      const step = this.steps[index];
      
      // Buscar el elemento target
      const targetEl = document.querySelector(step.target);
      if (!targetEl) {
        console.warn(`Elemento no encontrado: ${step.target}`);
        // Intentar con el siguiente paso
        if (index < this.steps.length - 1) {
          this.showStep(index + 1);
        } else {
          this.end();
        }
        return;
      }

      // Scroll suave al elemento
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      setTimeout(() => {
        this.positionSpotlight(targetEl);
        this.updateTooltip(step, targetEl);
        
        // Guardar referencia para reposicionar en resize
        this.currentTarget = targetEl;
        this.currentStep_position = step.position;
      }, 300);
    }

    positionSpotlight(element) {
      const rect = element.getBoundingClientRect();
      const padding = 8;
      
      this.spotlight.style.top = `${rect.top - padding + window.scrollY}px`;
      this.spotlight.style.left = `${rect.left - padding}px`;
      this.spotlight.style.width = `${rect.width + padding * 2}px`;
      this.spotlight.style.height = `${rect.height + padding * 2}px`;
    }

    updateTooltip(step, targetEl) {
      const rect = targetEl.getBoundingClientRect();
      const position = step.position || 'bottom';
      
      // Obtener traducciones
      const title = this.getTranslation(step.title);
      const description = this.getTranslation(step.description);
      const prevText = this.getTranslation('onboarding.prev');
      const nextText = this.getTranslation('onboarding.next');
      const skipText = this.getTranslation('onboarding.skip');
      const doneText = this.getTranslation('onboarding.done');
      const stepCountText = this.getTranslation('onboarding.stepCount')
        .replace('{current}', this.currentStep + 1)
        .replace('{total}', this.steps.length);
      
      // Construir HTML
      this.tooltip.innerHTML = `
        <div class="onboarding-header">
          <div class="onboarding-step-count">${stepCountText}</div>
          <button class="onboarding-close" aria-label="Cerrar">✖</button>
        </div>
        <h3 class="onboarding-title">${title}</h3>
        <p class="onboarding-description">${description}</p>
        <div class="onboarding-actions">
          <div class="onboarding-progress">
            ${this.steps.map((_, i) => 
              `<span class="onboarding-dot ${i === this.currentStep ? 'active' : ''}"></span>`
            ).join('')}
          </div>
          <div class="onboarding-buttons">
            ${this.currentStep > 0 ? 
              `<button class="onboarding-btn onboarding-btn-secondary" data-action="prev">${prevText}</button>` : 
              `<button class="onboarding-btn onboarding-btn-secondary" data-action="skip">${skipText}</button>`
            }
            <button class="onboarding-btn onboarding-btn-primary" data-action="next">
              ${this.currentStep === this.steps.length - 1 ? doneText : nextText}
            </button>
          </div>
        </div>
      `;
      
      // Event listeners
      this.tooltip.querySelector('[data-action="prev"]')?.addEventListener('click', () => this.prev());
      this.tooltip.querySelector('[data-action="next"]')?.addEventListener('click', () => this.next());
      this.tooltip.querySelector('[data-action="skip"]')?.addEventListener('click', () => this.end());
      this.tooltip.querySelector('.onboarding-close')?.addEventListener('click', () => this.end());
      
      // Posicionar tooltip
      this.positionTooltip(rect, position);
      
      // Activar animación
      this.tooltip.classList.remove('active');
      setTimeout(() => this.tooltip.classList.add('active'), 10);
    }

    positionTooltip(targetRect, position) {
      const tooltipRect = this.tooltip.getBoundingClientRect();
      const spacing = 20;
      const padding = 15; // Padding desde los bordes de la pantalla
      let top, left, finalPosition = position;
      
      // Remover clases de flecha previas
      this.tooltip.className = 'onboarding-tooltip';
      
      // Calcular dimensiones de viewport
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const scrollY = window.scrollY;
      
      // Intentar posicionar según la preferencia inicial
      switch (position) {
        case 'top':
          top = targetRect.top + scrollY - tooltipRect.height - spacing;
          left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
          this.tooltip.classList.add('arrow-bottom');
          break;
        case 'bottom':
          top = targetRect.bottom + scrollY + spacing;
          left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
          this.tooltip.classList.add('arrow-top');
          break;
        case 'left':
          top = targetRect.top + scrollY + targetRect.height / 2 - tooltipRect.height / 2;
          left = targetRect.left - tooltipRect.width - spacing;
          this.tooltip.classList.add('arrow-right');
          break;
        case 'right':
          top = targetRect.top + scrollY + targetRect.height / 2 - tooltipRect.height / 2;
          left = targetRect.right + spacing;
          this.tooltip.classList.add('arrow-left');
          break;
        default:
          top = targetRect.bottom + scrollY + spacing;
          left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
          this.tooltip.classList.add('arrow-top');
      }
      
      // Verificar si se sale horizontalmente y ajustar
      if (left < padding) {
        left = padding;
      } else if (left + tooltipRect.width > viewportWidth - padding) {
        left = viewportWidth - tooltipRect.width - padding;
      }
      
      // Verificar si se sale verticalmente
      const tooltipBottom = top - scrollY + tooltipRect.height;
      const tooltipTop = top - scrollY;
      
      // Si se sale por arriba, intentar ponerlo abajo
      if (tooltipTop < padding && (position === 'top' || position === 'left' || position === 'right')) {
        this.tooltip.className = 'onboarding-tooltip';
        top = targetRect.bottom + scrollY + spacing;
        left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
        this.tooltip.classList.add('arrow-top');
        finalPosition = 'bottom';
        
        // Re-verificar horizontal
        if (left < padding) left = padding;
        if (left + tooltipRect.width > viewportWidth - padding) {
          left = viewportWidth - tooltipRect.width - padding;
        }
      }
      
      // Si se sale por abajo, intentar ponerlo arriba
      if (tooltipBottom > viewportHeight - padding && (position === 'bottom' || position === 'left' || position === 'right')) {
        this.tooltip.className = 'onboarding-tooltip';
        top = targetRect.top + scrollY - tooltipRect.height - spacing;
        left = targetRect.left + targetRect.width / 2 - tooltipRect.width / 2;
        this.tooltip.classList.add('arrow-bottom');
        finalPosition = 'top';
        
        // Re-verificar horizontal
        if (left < padding) left = padding;
        if (left + tooltipRect.width > viewportWidth - padding) {
          left = viewportWidth - tooltipRect.width - padding;
        }
      }
      
      // Verificación final: si aún se sale verticalmente, centrarlo en viewport
      const finalTooltipTop = top - scrollY;
      const finalTooltipBottom = finalTooltipTop + tooltipRect.height;
      
      if (finalTooltipTop < padding) {
        top = scrollY + padding;
      } else if (finalTooltipBottom > viewportHeight - padding) {
        top = scrollY + viewportHeight - tooltipRect.height - padding;
      }
      
      // Asegurar que nunca sea negativo
      if (top < scrollY + padding) top = scrollY + padding;
      if (left < padding) left = padding;
      
      this.tooltip.style.top = `${top}px`;
      this.tooltip.style.left = `${left}px`;
    }

    getTranslation(key) {
      // Intentar obtener del sistema i18n
      if (typeof window !== 'undefined') {
        // Crear elemento temporal
        const el = document.createElement('span');
        el.setAttribute('data-i18n', key);
        el.style.display = 'none';
        el.textContent = key; // Default al key
        document.body.appendChild(el);
        
        // Intentar obtener del _textMap si existe
        try {
          const lang = localStorage.getItem('app.lang') || 'es';
          const cache = sessionStorage.getItem(`i18n_${lang}`);
          if (cache) {
            const dict = JSON.parse(cache);
            const map = dict._textMap || {};
            const translation = map[key];
            if (translation) {
              document.body.removeChild(el);
              return translation;
            }
          }
        } catch(e) {
          // Silently fail
        }
        
        // Esperar un momento para que i18n aplique
        setTimeout(() => {
          if (el.parentNode) {
            const text = el.textContent;
            document.body.removeChild(el);
          }
        }, 10);
        
        const result = el.textContent;
        if (el.parentNode) document.body.removeChild(el);
        if (result && result !== key) return result;
      }
      
      // Fallback a español
      return this.getFallbackTranslation(key);
    }

    getCurrentDict() {
      // Intentar acceder al diccionario actual si está disponible
      const lang = localStorage.getItem('app.lang') || 'es';
      // Este es un hack - en producción deberías exponer el diccionario de manera más limpia
      return null;
    }

    getFallbackTranslation(key) {
      const fallbacks = {
        'onboarding.prev': 'Anterior',
        'onboarding.next': 'Siguiente',
        'onboarding.skip': 'Saltar',
        'onboarding.done': 'Finalizar',
        'onboarding.stepCount': 'Paso {current} de {total}',
        // Pagina principal
        'onboarding.pagina.step1.title': 'Tu Perfil',
        'onboarding.pagina.step1.desc': 'Aquí puedes acceder a tu perfil, ver tus publicaciones y configurar tu cuenta.',
        'onboarding.pagina.step2.title': 'Mundiales',
        'onboarding.pagina.step2.desc': 'Explora todos los mundiales disponibles. Haz clic en cualquier tarjeta para ver detalles.',
        'onboarding.pagina.step3.title': 'Búsqueda',
        'onboarding.pagina.step3.desc': 'Busca mundiales, publicaciones o jugadores usando esta herramienta.',
        'onboarding.pagina.step4.title': 'Últimas Noticias',
        'onboarding.pagina.step4.desc': 'Mantente al día con las noticias más recientes del mundo del fútbol.',
        // Mundial main
        'onboarding.mundial.step1.title': 'Ganadores Históricos',
        'onboarding.mundial.step1.desc': 'Descubre todos los países que han ganado la Copa del Mundo.',
        'onboarding.mundial.step2.title': 'Menú de Navegación',
        'onboarding.mundial.step2.desc': 'Usa el menú para explorar diferentes secciones: Mundiales, Publicaciones y Leyendas.',
        // Mundial solo
        'onboarding.mundialSolo.step1.title': 'Información del Mundial',
        'onboarding.mundialSolo.step1.desc': 'Aquí encontrarás todos los detalles de este mundial: sede, campeón, goleadores y más.',
        'onboarding.mundialSolo.step2.title': 'Grupos y Partidos',
        'onboarding.mundialSolo.step2.desc': 'Explora los grupos del mundial, las tablas de posiciones y los resultados de cada partido.',
        'onboarding.mundialSolo.step3.title': 'Crear Publicación',
        'onboarding.mundialSolo.step3.desc': 'Comparte tus pensamientos sobre este mundial creando una publicación.',
        // Publicaciones
        'onboarding.publicaciones.step1.title': 'Filtrar Publicaciones',
        'onboarding.publicaciones.step1.desc': 'Filtra las publicaciones por categoría para encontrar lo que te interesa.',
        'onboarding.publicaciones.step2.title': 'Crear Publicación',
        'onboarding.publicaciones.step2.desc': 'Haz clic aquí para compartir tus análisis, opiniones o curiosidades sobre el fútbol mundial.',
        'onboarding.publicaciones.step3.title': 'Feed de Publicaciones',
        'onboarding.publicaciones.step3.desc': 'Interactúa con las publicaciones: dale like, comenta o guarda tus favoritas.',
        // Perfil
        'onboarding.perfil.step1.title': 'Tu Información',
        'onboarding.perfil.step1.desc': 'Actualiza tu foto de perfil y edita tu información personal aquí.',
        'onboarding.perfil.step2.title': 'Tus Publicaciones',
        'onboarding.perfil.step2.desc': 'Todas tus publicaciones aparecen aquí. Puedes editarlas o eliminarlas cuando quieras.',
        // Leyendas
        'onboarding.leyendas.step1.title': 'Buscar Leyendas',
        'onboarding.leyendas.step1.desc': 'Busca jugadores legendarios por nombre o selección.',
        'onboarding.leyendas.step2.title': 'Máximos Goleadores',
        'onboarding.leyendas.step2.desc': 'Conoce a los máximos goleadores y asistentes de la historia de los mundiales.',
        // Crear Publi
        'onboarding.crearPubli.step1.title': 'Diseñar Página',
        'onboarding.crearPubli.step1.desc': 'Usa este formulario para diseñar y personalizar páginas del sitio.',
        // Crear Post
        'onboarding.crearPost.step1.title': 'Crear Publicación',
        'onboarding.crearPost.step1.desc': 'Completa el formulario con título, descripción, categoría e imagen para crear tu publicación.',
        // Crear Cat
        'onboarding.crearCat.step1.title': 'Gestionar Categorías',
        'onboarding.crearCat.step1.desc': 'Crea nuevas categorías o edita las existentes para organizar mejor el contenido.',
        // Admin
        'onboarding.admin.step1.title': 'Filtros de Administración',
        'onboarding.admin.step1.desc': 'Filtra las publicaciones por sede o categoría para una mejor gestión.',
        'onboarding.admin.step2.title': 'Publicaciones Pendientes',
        'onboarding.admin.step2.desc': 'Revisa y aprueba o rechaza publicaciones que requieren verificación.',
        // Fase Final
        'onboarding.faseFinal.step1.title': 'Fase Eliminatoria',
        'onboarding.faseFinal.step1.desc': 'Explora los partidos de octavos, cuartos, semifinales y la gran final.',
        // Jugador
        'onboarding.jugador.step1.title': 'Perfil del Jugador',
        'onboarding.jugador.step1.desc': 'Información biográfica y carrera del jugador destacado.',
        'onboarding.jugador.step2.title': 'Estadísticas',
        'onboarding.jugador.step2.desc': 'Revisa las estadísticas completas de la carrera del jugador.'
      };
      
      return fallbacks[key] || key;
    }

    next() {
      if (this.currentStep < this.steps.length - 1) {
        this.showStep(this.currentStep + 1);
      } else {
        this.end();
      }
    }

    prev() {
      if (this.currentStep > 0) {
        this.showStep(this.currentStep - 1);
      }
    }

    end() {
      this.isActive = false;
      
      // Remover listener de resize
      if (this.resizeHandler) {
        window.removeEventListener('resize', this.resizeHandler);
      }
      
      // Animación de salida
      this.overlay?.classList.remove('active');
      this.tooltip?.classList.remove('active');
      
      setTimeout(() => {
        this.overlay?.remove();
        this.spotlight?.remove();
        this.tooltip?.remove();
        
        // Restaurar scroll
        document.body.style.overflow = '';
      }, 300);
      
      // Marcar como completado
      this.markAsCompleted();
    }
  }

  // Auto-inicializar cuando el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      const onboarding = new Onboarding();
      onboarding.init();
    });
  } else {
    const onboarding = new Onboarding();
    onboarding.init();
  }

  // Exponer globalmente para debugging
  window.resetOnboarding = function() {
    localStorage.removeItem(STORAGE_KEY);
    console.log('Onboarding reset. Recarga la página para verlo de nuevo.');
  };

})();
