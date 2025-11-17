# Sistema de Onboarding - Soy Mundialista

## Descripción
Sistema de onboarding interactivo que guía a los usuarios nuevos a través de las funcionalidades principales de cada página del sitio web Soy Mundialista.

## Características

### ✨ Funcionalidades Principales
- **Primera Visita**: Se muestra automáticamente solo la primera vez que el usuario visita cada página
- **Spotlight Visual**: Resalta el elemento que se está explicando con un efecto de spotlight
- **Tooltips Informativos**: Muestra información contextual en tooltips bien posicionados
- **Navegación Intuitiva**: Botones para avanzar, retroceder o saltar el tour
- **Progreso Visual**: Indicadores de punto muestran el progreso del usuario
- **Multi-idioma**: Completamente traducido a Español, Inglés y Francés
- **Responsive**: Se adapta perfectamente a dispositivos móviles y escritorio
- **Tema Oscuro**: Soporte completo para modo claro y oscuro

### 🎯 Tours Disponibles

#### Página Principal (`pagina.html`)
1. **Tu Perfil** - Acceso al perfil de usuario
2. **Mundiales** - Exploración de mundiales disponibles
3. **Búsqueda** - Herramienta de búsqueda
4. **Últimas Noticias** - Feed de noticias recientes

#### Mundial Main (`Mundial_main.html`)
1. **Ganadores Históricos** - Países campeones
2. **Menú de Navegación** - Secciones del sitio

#### Mundial Solo (`Mundial_solo.html`)
1. **Información del Mundial** - Detalles del mundial específico
2. **Grupos y Partidos** - Tablas y resultados
3. **Crear Publicación** - Botón flotante de crear

#### Publicaciones (`publicaciones_main.html`)
1. **Filtrar Publicaciones** - Filtro por categoría
2. **Crear Publicación** - Botón de crear
3. **Feed de Publicaciones** - Interacción con posts

#### Mi Perfil (`miPerfil.html`)
1. **Tu Información** - Actualizar perfil
2. **Tus Publicaciones** - Gestionar posts propios

#### Leyendas (`leyendas.html`)
1. **Buscar Leyendas** - Buscar jugadores legendarios
2. **Máximos Goleadores** - Top scorers históricos

#### Otras Páginas
- **Jugador** - Perfil y estadísticas del jugador
- **Fase Final** - Bracket de eliminación directa
- **Crear Publicación** - Formulario de creación
- **Crear Categoría** - Gestión de categorías
- **Admin Publicaciones** - Panel administrativo

## Uso

### Activación Automática
El onboarding se activa automáticamente la primera vez que un usuario visita cada página. No requiere configuración adicional.

### Control Manual
Para desarrolladores y testing:

```javascript
// Resetear el onboarding (forzar que se muestre de nuevo)
window.resetOnboarding();

// Luego recargar la página
location.reload();
```

### Persistencia
El sistema usa `localStorage` con la clave `soyMundialista_onboarding` para recordar qué páginas ya han sido visitadas:

```javascript
{
  "pagina.html": true,
  "Mundial_main.html": true,
  "publicaciones_main.html": false  // No visitada aún
}
```

## Estructura de Archivos

```
css/
  └── onboarding.css          # Estilos del sistema
javascript/
  └── onboarding.js           # Lógica del sistema
i18n/
  ├── es.json                 # Traducciones español
  ├── en.json                 # Traducciones inglés
  └── fr.json                 # Traducciones francés
```

## Integración en HTML

Para agregar el onboarding a una nueva página:

```html
<head>
  <!-- Otros estilos -->
  <link href="css/onboarding.css" rel="stylesheet">
</head>
<body>
  <!-- Contenido -->
  
  <!-- Antes del cierre de body -->
  <script src="javascript/i18n.js"></script>
  <script src="javascript/onboarding.js"></script>
</body>
```

## Configuración de Tours

En `onboarding.js`, sección `TOURS`:

```javascript
const TOURS = {
  'tu-pagina.html': [
    {
      target: '.selector-css',              // Selector del elemento a resaltar
      title: 'onboarding.tuPagina.step1.title',    // Clave i18n del título
      description: 'onboarding.tuPagina.step1.desc', // Clave i18n de la descripción
      position: 'bottom'                    // Posición del tooltip: top/bottom/left/right
    },
    // Más pasos...
  ]
};
```

## Traducciones

### Estructura en JSON (es.json, en.json, fr.json)

```json
{
  "onboarding": {
    "prev": "Anterior",
    "next": "Siguiente",
    "skip": "Saltar",
    "done": "Finalizar",
    "stepCount": "Paso {current} de {total}",
    "tuPagina": {
      "step1": {
        "title": "Título del Paso",
        "desc": "Descripción detallada de lo que se está mostrando"
      }
    }
  }
}
```

### Placeholders
- `{current}` - Número del paso actual
- `{total}` - Total de pasos en el tour

## Personalización

### Colores
Edita las variables CSS en `onboarding.css`:

```css
:root {
  --primary-color: #ff6b35;      /* Color principal */
  --primary-hover: #e55a2b;      /* Color hover */
  --card-bg: #fff;               /* Fondo tooltip modo claro */
  --card-bg-dark: #2a2a2a;       /* Fondo tooltip modo oscuro */
}
```

### Animaciones
Ajusta las transiciones en `.onboarding-spotlight` y `.onboarding-tooltip`:

```css
.onboarding-spotlight {
  transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}
```

## Páginas Excluidas

Por diseño, el onboarding NO se muestra en:
- `login.html` - Página de autenticación
- `estadisticas_game.html` - Estadísticas de juego
- `noticia_1.html` - Página de noticia individual

## Compatibilidad

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ✅ Móviles (iOS Safari, Chrome Mobile)

## Mejores Prácticas

1. **Pasos Concisos**: Máximo 4-5 pasos por página
2. **Títulos Claros**: Máximo 3-5 palabras
3. **Descripciones Breves**: 1-2 líneas de texto
4. **Selectores Estables**: Usa clases CSS específicas, no IDs genéricos
5. **Orden Lógico**: Sigue el flujo natural de uso de la página

## Solución de Problemas

### El onboarding no aparece
1. Verificar que los archivos CSS y JS estén incluidos
2. Abrir consola del navegador y buscar errores
3. Verificar que el elemento target existe: `document.querySelector('.selector')`
4. Probar resetear: `window.resetOnboarding()` y recargar

### El tooltip está mal posicionado
- Ajustar el `position` en la configuración del paso
- Verificar que el elemento target tenga suficiente espacio alrededor
- En móviles, preferir `top` o `bottom` sobre `left`/`right`

### Las traducciones no aparecen
1. Verificar que `i18n.js` se carga antes de `onboarding.js`
2. Comprobar que las claves existen en los archivos JSON
3. Verificar sintaxis JSON con herramientas online

## Contribuir

Para agregar un nuevo tour:

1. Definir los pasos en `TOURS` de `onboarding.js`
2. Agregar traducciones en `es.json`, `en.json`, `fr.json`
3. Incluir CSS y JS en el HTML de la página
4. Probar en diferentes idiomas y dispositivos

## Licencia

Parte del proyecto Soy Mundialista © 2025
