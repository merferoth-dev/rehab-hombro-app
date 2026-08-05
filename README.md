# 🏥 Rehabilitación de Hombro — PWA

Aplicación de seguimiento diario de rehabilitación de hombro. Funciona como **Progressive Web App (PWA)**: se instala como una app nativa en **Windows, macOS, Linux, Android e iPhone**, guarda todo tu progreso **localmente en tu dispositivo** (IndexedDB) y funciona **completamente offline** una vez instalada.

---

## Índice

1. [Requisitos](#requisitos)
2. [Instalación y ejecución en desarrollo](#instalación-y-ejecución-en-desarrollo)
3. [Compilar para producción](#compilar-para-producción)
4. [Instalar la app en cada plataforma](#instalar-la-app-en-cada-plataforma)
5. [Estructura del proyecto](#estructura-del-proyecto)
6. [Personalizar tu rutina (sin tocar código)](#personalizar-tu-rutina-sin-tocar-código)
7. [Copia de seguridad (exportar / importar)](#copia-de-seguridad-exportar--importar)
8. [Notas de diseño y decisiones técnicas](#notas-de-diseño-y-decisiones-técnicas)
9. [Solución de problemas](#solución-de-problemas)

---

## Requisitos

- **Node.js 18 o superior** (recomendado 20+) — [nodejs.org](https://nodejs.org)
- **npm** (se instala junto con Node.js)

Comprueba tu versión:

```bash
node -v
npm -v
```

---

## Instalación y ejecución en desarrollo

```bash
# 1. Entra en la carpeta del proyecto
cd rehab-app

# 2. Instala las dependencias
npm install

# 3. Arranca el servidor de desarrollo
npm run dev
```

Esto abrirá la app en `http://localhost:5173`. Cualquier cambio en el código se recarga automáticamente.

> ℹ️ En desarrollo el Service Worker está desactivado por defecto (para no complicar el hot-reload). El modo offline/instalable se prueba mejor con el build de producción (`npm run build` + `npm run preview`), ver más abajo.

---

## Compilar para producción

```bash
npm run build
```

Esto genera la carpeta `dist/` con:
- El bundle optimizado de la aplicación.
- El **manifest.webmanifest** (metadatos de instalación).
- El **service worker** generado con Workbox (`sw.js`), que precachea todos los recursos para funcionamiento 100% offline.

Para probar el build de producción localmente (simulando cómo se comportará una vez desplegado):

```bash
npm run preview
```

Esto sirve la carpeta `dist/` en `http://localhost:4173`, con el Service Worker activo, tal y como funcionará en producción.

### Desplegar la app

La carpeta `dist/` es completamente estática: puedes subirla a **Netlify, Vercel, GitHub Pages, Cloudflare Pages** o cualquier hosting estático, o servirla desde tu propio servidor (nginx, Apache, etc.). Solo asegúrate de que:
- Se sirve por **HTTPS** (obligatorio para que el Service Worker y la instalación como PWA funcionen, salvo en `localhost`).
- El servidor devuelve `index.html` para todas las rutas (aunque, como esta app usa `HashRouter`, esto no es estrictamente necesario: todas las rutas internas usan `#/...` y no requieren configuración especial del servidor).

---

## Instalar la app en cada plataforma

Una vez que tienes la app funcionando (en `npm run preview` o ya desplegada en un hosting HTTPS), puedes instalarla como app nativa:

### 🪟 Windows (Chrome / Edge)

1. Abre la URL de la app en **Chrome** o **Edge**.
2. Verás un banner dentro de la app ofreciendo instalarla, o puedes hacer clic en el icono de instalación (⊕) en la barra de direcciones.
3. Haz clic en **"Instalar"**. La app se añadirá al menú de inicio y se abrirá en su propia ventana, sin barra de navegador.

### 🤖 Android (Chrome)

1. Abre la URL de la app en **Chrome**.
2. Aparecerá automáticamente el banner **"Instalar app"** dentro de la aplicación (o el menú ⋮ → **"Instalar aplicación"** / **"Añadir a pantalla de inicio"**).
3. Confirma. El icono aparecerá en tu pantalla de inicio como cualquier otra app.

### 🍎 iPhone / iPad (Safari)

iOS no permite el diálogo automático de instalación, así que se hace manualmente (la app te lo indica con un banner):

1. Abre la URL de la app en **Safari** (tiene que ser Safari, no Chrome, por restricciones de iOS).
2. Toca el botón de **Compartir** (el cuadrado con la flecha hacia arriba).
3. Selecciona **"Añadir a pantalla de inicio"**.
4. Confirma el nombre y toca **"Añadir"**.
5. La app aparecerá en tu pantalla de inicio y se abrirá a pantalla completa, sin barra de Safari.

### 🍏 Mac (Chrome, Edge o Safari)

- **Chrome/Edge**: igual que en Windows — icono ⊕ en la barra de direcciones o menú ⋮ → "Instalar".
- **Safari (macOS Sonoma o superior)**: menú **Archivo → Añadir al Dock**.

### 🐧 Linux (Chrome, Chromium, Edge)

Igual que en Windows: icono de instalación (⊕) en la barra de direcciones, o menú ⋮ → **"Instalar aplicación"**. Se añade como aplicación de escritorio con su propio icono y lanzador.

---

## Estructura del proyecto

```
rehab-app/
├── public/
│   └── icons/                 # Iconos de la PWA (192, 512, maskable, favicon)
├── src/
│   ├── components/
│   │   ├── ui/                 # Button, Card, ProgressBar, Modal (átomos reutilizables)
│   │   ├── layout/              # BottomNav, InstallBanner
│   │   ├── routine/             # Wizard de rutina, ilustraciones SVG, timer ring, descanso
│   │   │   └── steps/            # HeatStep, MultiTimerStep, RepsHoldStep (lógica por tipo de ejercicio)
│   │   ├── stats/                # Gráficos semanal/mensual (Recharts)
│   │   ├── calendar/             # Calendario mensual con estados de cada día
│   │   └── achievements/         # Insignias de logros
│   ├── pages/                   # Una página por ruta: Home, Routine, History, Stats, Achievements, SettingsPage
│   ├── hooks/                   # useTimer, useTheme, useReminders, useInstallPrompt
│   ├── store/                   # useAppStore.ts — estado global con Zustand, sincronizado con IndexedDB
│   ├── services/                # db.ts (IndexedDB), audio.ts, notifications.ts, export.ts
│   ├── data/                    # exercises.json, messages.json, achievements.json — datos configurables
│   ├── types/                   # Tipos TypeScript del dominio
│   ├── utils/                   # date.ts, streak.ts, id.ts, clsx.ts
│   ├── App.tsx                   # Router + layout raíz
│   ├── main.tsx                  # Punto de entrada, registro del Service Worker
│   └── index.css                 # Tailwind + estilos base
├── index.html
├── vite.config.ts                # Configuración de Vite + plugin PWA (Workbox)
├── tailwind.config.js             # Paleta de color, tipografías, animaciones
└── package.json
```

### ¿Por qué esta arquitectura?

- **`services/`** aísla toda la comunicación con IndexedDB, Web Audio API y notificaciones del resto de la app: si mañana quieres cambiar de motor de almacenamiento o añadir sincronización en la nube, solo tocas esta capa.
- **`store/useAppStore.ts`** es la única fuente de verdad en memoria. Los componentes nunca leen IndexedDB directamente; siempre pasan por el store, que se encarga de persistir cada cambio.
- **`data/*.json`** mantiene la rutina, los mensajes motivacionales y los logros **fuera del código**, para que sean fáciles de editar o sustituir sin tocar TypeScript.

---

## Personalizar tu rutina (sin tocar código)

La rutina completa vive en `src/data/exercises.json` con esta forma:

```json
{
  "version": 1,
  "name": "Mi rutina personalizada",
  "restSecondsOptions": [30, 60, 90],
  "defaultRestSeconds": 60,
  "exercises": [
    {
      "id": "mi-ejercicio",
      "order": 0,
      "name": "Nombre del ejercicio",
      "kind": "reps-hold",
      "description": "Descripción breve.",
      "instructions": ["Paso 1", "Paso 2"],
      "illustration": "wall-slides",
      "reps": 8,
      "holdSeconds": 12,
      "prepSeconds": 5
    }
  ]
}
```

Tipos de ejercicio (`kind`) soportados:

| `kind`               | Uso                                                              | Campos relevantes                          |
|----------------------|-------------------------------------------------------------------|---------------------------------------------|
| `heat`               | Cronómetro único (aplicar calor)                                   | `durationSeconds`                            |
| `multi-timer`        | Varios cronómetros nombrados (ej. péndulo)                         | `subTimers: [{ id, label, seconds }]`        |
| `reps-hold`          | N repeticiones, cada una con un tiempo de mantenimiento fijo       | `reps`, `holdSeconds`, `prepSeconds`         |
| `reps-hold-choice`   | Igual que `reps-hold`, pero el usuario elige cuántas repeticiones  | `repsOptions: [5, 10]`, `reps` (por defecto) |

**Sin editar el código fuente**, puedes ir a **Ajustes → Rutina personalizada → "Cargar rutina desde JSON"** dentro de la propia app y subir tu propio archivo con esta estructura: la app lo cargará y lo usará desde ese momento (guardado en IndexedDB). El botón **"Restaurar rutina por defecto"** te devuelve en cualquier momento a la rutina original.

> El campo `illustration` acepta: `heat`, `pendulum`, `wall-slides`, `external-rotation`, `towel`, `cross-body`. Si usas un valor no reconocido, se mostrará una ilustración genérica.

---

## Copia de seguridad (exportar / importar)

Desde **Ajustes → Copia de seguridad**:

- **Exportar datos (JSON)**: descarga un archivo `rehab-hombro-backup-YYYY-MM-DD.json` con absolutamente todo: historial de sesiones, ajustes, logros desbloqueados y la rutina activa.
- **Importar copia de seguridad**: sube un archivo exportado previamente (desde este mismo dispositivo u otro) y **reemplaza** todos los datos actuales por los del archivo.

Esto te permite mover tu progreso entre dispositivos (por ejemplo, del móvil al ordenador) simplemente exportando en uno e importando en el otro, sin necesidad de ningún servidor.

---

## Notas de diseño y decisiones técnicas

- **Almacenamiento**: IndexedDB (a través de la librería `idb`), no `localStorage`, porque soporta más volumen de datos, consultas indexadas por fecha y es el estándar recomendado para PWAs offline-first.
- **Sonidos**: generados en tiempo real con la **Web Audio API** (osciladores + envolventes suaves), en vez de archivos `.mp3`. Esto evita tener que alojar y cargar archivos de audio, mantiene el bundle ligero y permite ajustar fácilmente el tono/volumen para que nunca resulten molestos.
- **Ilustraciones de ejercicios**: SVG animados con Framer Motion en vez de archivos Lottie. Se optó por esto para que el proyecto sea 100% autocontenido desde el primer `npm install` (sin necesidad de generar o descargar archivos `.json` de animación de terceros), manteniendo el mismo objetivo visual: una animación simple y clara del movimiento. Si más adelante quieres sustituir alguna por una animación Lottie real, solo tienes que añadir `lottie-react` como dependencia y reemplazar el componente correspondiente en `src/components/routine/ExerciseIllustration.tsx`.
- **Router**: se usa `HashRouter` (URLs con `#/`) en vez de `BrowserRouter` para que la app funcione instalada como PWA y offline sin necesitar ninguna configuración especial de reescritura de rutas en el servidor de hosting.
- **Recordatorios**: al no haber un servidor push, los recordatorios son notificaciones **locales**: mientras la app esté abierta (o en segundo plano, según lo permita el sistema operativo), comprueba cada 30 segundos si ha llegado la hora configurada y si la rutina de hoy sigue sin completarse.
- **Precisión de los cronómetros**: se basan en marcas de tiempo (`Date.now()`), no en conteo ingenuo de "ticks", por lo que no se desincronizan aunque el navegador limite los `setInterval` en segundo plano.

---

## Solución de problemas

**No me aparece el botón de instalar en Chrome/Edge/Android**
Asegúrate de acceder por HTTPS (o `localhost`), y de haber ejecutado `npm run build && npm run preview` (en modo `dev` el Service Worker está desactivado). Algunos navegadores solo muestran el prompt tras cierta interacción del usuario con el sitio.

**En iPhone no encuentro la opción de instalar**
Tiene que abrirse desde **Safari** (no funciona desde Chrome en iOS, ya que todos los navegadores en iOS usan el motor de Safari pero solo Safari expone "Añadir a pantalla de inicio").

**No suenan los sonidos**
Algunos navegadores bloquean el audio hasta la primera interacción del usuario con la página; simplemente toca cualquier botón dentro de la app antes de iniciar la rutina. Comprueba también que los sonidos estén activados en Ajustes.

**No me llegan las notificaciones**
Revisa que hayas concedido permiso de notificaciones al activar los recordatorios (el navegador lo pedirá la primera vez), y que la app esté abierta o en segundo plano —los navegadores no garantizan notificaciones si la app lleva mucho tiempo completamente cerrada, ya que esto requeriría un servidor push.

**`npm install` falla**
Comprueba tu versión de Node (`node -v`, se recomienda 18+) y que tienes conexión a internet para descargar los paquetes de npm.

---

Hecho con cuidado para acompañarte en cada día de tu recuperación. 💪
