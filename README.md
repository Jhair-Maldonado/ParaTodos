# ParaTodos — tienda de ropa accesible

Prototipo web de una tienda de ropa pensada para que cualquier persona pueda comprar sin barreras, incluidas personas con baja visión, daltonismo, dificultades motoras o poca experiencia con tiendas en línea.

Proyecto del curso **Interacción Hombre-Máquina**. Es un prototipo de alta fidelidad: no tiene backend, así que el inicio de sesión, el pago y los productos son datos simulados.

**Demo:** https://paratodos.jhairmaldonadoquintana-2004.workers.dev/ (se actualiza al integrar cambios en `master`).

## Funcionalidades

- **Panel de accesibilidad:** tamaño de texto (100–175 %), alto contraste, corrección para tres tipos de daltonismo, movimiento reducido, modo simplificado y lectura en voz alta. Las preferencias se guardan en el navegador.
- **Asistente de compra:** entiende frases como «quiero un polo negro talla M» o «llévame a pagar» y responde en voz alta. Funciona con reglas, sin servidor.
- **Identificar color con la cámara:** dice el nombre del color de una prenda propia y sugiere prendas que combinan.
- **Búsqueda por voz y por texto:** ignora tildes, mayúsculas y plurales, y anuncia cuántas prendas encontró.
- **Catálogo con filtros** por color, tipo, talla, precio y calificación. Los filtros quedan en la URL, así que se pueden compartir.
- **Carrito** que distingue variantes (color y talla) y permite deshacer una eliminación.
- **Pago en 3 pasos** (entrega, pago y revisión) con errores anunciados al lector de pantalla.
- **Modo evaluación** (`/evaluacion`) para pruebas con usuarios: cronometra tareas, cuenta errores, aplica el cuestionario SUS y exporta CSV.

## Tecnologías

| Herramienta | Uso |
| --- | --- |
| React 19 + Vite | Interfaz y entorno de desarrollo |
| React Router 7 | Navegación entre páginas |
| Zustand | Estado global (carrito, accesibilidad, asistente, evaluación) |
| Tailwind CSS 3 | Estilos |
| Web Speech API | Reconocimiento y síntesis de voz |
| Vitest | Pruebas de la lógica |

## Cómo ejecutarlo

Requiere Node.js 20 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
```

Otros comandos:

```bash
npm test           # pruebas
npm run lint       # revisión de código con ESLint
npm run format     # formato con Prettier
npm run build      # versión de producción en dist/
```

## Estructura

```
src/
├── components/
│   ├── Accessibility/   panel de opciones de accesibilidad
│   ├── Assistant/       asistente de compra y guía de primera visita
│   ├── Auth/            formulario compartido de login y registro
│   ├── Brand/           logo
│   ├── Cart/            carrito lateral
│   ├── Catalog/         tarjetas de producto e ilustraciones de prendas
│   ├── Checkout/        pasos del proceso de pago
│   ├── Evaluation/      barra del modo evaluación
│   ├── Layout/          cabecera, pie y estructura general
│   └── Search/          filtros del catálogo
├── constants/           valores fijos (filtros, datos de pago simulados)
├── data/                productos, descripción de colores y tareas de evaluación
├── hooks/               useFocusTrap, useSpeechRecognition
├── pages/               una página por ruta
├── store/               estado global con Zustand
└── utils/               lógica pura: búsqueda, filtros, colores, voz, asistente
```

Las páginas leen el estado de los stores y lo pasan a los componentes. La lógica que no depende de React (filtrar, buscar, validar formularios, operar el carrito) está separada para poder probarla por su cuenta. Las pruebas están junto a cada archivo (`*.test.js`).

## Decisiones de diseño

Cada decisión de la interfaz se apoya en principios de IHM. Algunos ejemplos:

- **Visibilidad del estado del sistema (Nielsen #1):** el catálogo anuncia cuántas prendas encontró, el pago muestra en qué paso estás y el carrito se abre al agregar un producto.
- **Control y libertad del usuario (Nielsen #3):** «Deshacer» al eliminar del carrito y botón «Editar» en la revisión del pedido.
- **Prevención de errores (Nielsen #5):** no se puede agregar al carrito sin elegir talla, y antes de pagar se muestra un resumen.
- **No depender solo del color (WCAG 1.4.1):** cada color se nombra con texto, y las tallas agotadas se tachan y dicen «Agotada».
- **Teclado y lectores de pantalla:** enlace «Saltar al contenido», foco atrapado dentro de los diálogos y devuelto al cerrarlos.

Resultado con axe-core 4 (WCAG 2.0/2.1/2.2 A-AA): 0 incumplimientos en 8 pantallas, en modo normal y alto contraste. El detalle de cada entrega está en [docs/historial-de-cambios.md](docs/historial-de-cambios.md).

## Limitaciones

- Sin backend: los datos de usuario, pago y pedidos son simulados.
- El reconocimiento de voz depende del navegador (Chrome y Edge) y requiere conexión a internet.
- El asistente funciona con reglas: entiende frases comunes, no lenguaje libre.
