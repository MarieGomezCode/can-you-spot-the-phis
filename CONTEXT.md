# Contexto del proyecto — Can You Spot the Phish?

Este archivo resume el correo de **Hack Club Explorables** y explica el contexto de la idea, las decisiones tomadas y cómo está armado el proyecto.

> Es documentación interna del proyecto. El sitio que se publica es `index.html` + `styles.css` + `app.js`.

---

## 1. Resumen del correo de Hack Club

- **Quién escribe:** Zach, fundador de Hack Club. La nota es de **Tongyu** y **Jeremy**, miembros de Hack Club.
- **Evento:** **Hack Club Explorables**.
- **Qué piden:** crear un sitio web interactivo que explique una idea a través del juego. A eso le llaman un **explorable**.
- **Recompensas:**
  - Una ficha por cada explorable que envíes, canjeable por premios.
  - Los proyectos bien elaborados pueden dar **dos fichas**.
  - Los **50 mejores participantes de EE. UU.** son invitados a un hackathon presencial en **San Francisco**, con vuelos, comida y alojamiento pagos.
  - **Adolescentes de todo el mundo** pueden ganar premios.
  - **Camiseta gratis** si envías un proyecto antes del **lunes 28 de diciembre**, además de otros premios.
- **Requisitos:** no hace falta experiencia; hay un tutorial que enseña a crear un explorable desde cero.
- **Enlace:** https://explorables.hackclub.com
- **Ojo:**
  - El viaje a San Francisco es **solo para participantes de EE. UU.**
  - Los premios sí son globales.
  - Según el correo, la fecha para la camiseta es el **lunes 28 de diciembre**. Hoy es 27, así que queda un día para el MVP.

### La idea del tutorial

El tutorial oficial construye un explorable de ejemplo llamado **“Pizza math”**:

> ¿Una pizza de 16 pulgadas es más grande que dos pizzas de 10 pulgadas?

Enseña que un explorable tiene cuatro partes:

1. **Una pregunta.**
2. **Un input** (slider, caja de texto, botón…).
3. **Una lógica/matemática.**
4. **Una imagen** que cambia con el input.

La frase que resume el enfoque:

> Un explorable no te da la respuesta: te deja jugar hasta que la respuesta tiene sentido.

Nuestro proyecto aplica ese mismo patrón a la seguridad:

| Pizza math | Can You Spot the Phish? |
|---|---|
| Pregunta | ¿Puedes detectar un correo de phishing y la página falsa a la que lleva? |
| Input | Inspeccionar remitente, enlace, URL, certificado, formulario y decidir |
| Lógica | Señales de phishing, puntaje y feedback |
| Imagen | Bandeja de entrada, correo, navegador simulado y reporte final |

---

## 2. La idea

**Título:** Can You Spot the Phish?  
**Tagline:** Spot the phishing email and the fake login.  
**Idioma:** inglés.  
**Formato:** juego corto de detectives, 5–10 minutos, sin backend ni login.

**Pregunta que responde:**

> How can you spot a phishing email and the fake login page it leads to?

**Por qué phishing:**

- Es un problema real y cotidiano: casi todo el mundo recibe correos de phishing.
- Se presta para una experiencia interactiva: bandeja de entrada, correo, enlace, página falsa, decisión y feedback.
- Enseña un hábito concreto: leer el dominio, desconfiar de la urgencia y no entregar contraseña + código OTP desde un enlace.
- Conecta con el interés de la autora por la seguridad informática.
- Tiene una dificultad técnica media y se puede hacer sin backend.

**Por qué correo + página falsa:**

Un ataque de phishing real suele tener dos etapas:

1. El **correo** es el anzuelo: remitente falso, urgencia, enlace engañoso.
2. La **página falsa** es el hook: imita un login o un pago para capturar datos.

El explorable enseña a mirar las dos etapas:

> The email is the bait. The page is the hook.

---

## 3. Cómo funciona el juego

1. **Inicio:** título, explicación corta y botón “Open the inbox”.
2. **Bandeja de entrada:** 3 correos sin leer.
3. **Correo:** el jugador puede:
   - **Inspect sender** → dominio del remitente vs dominio oficial.
   - **Inspect link** → texto visible vs destino real.
   - **Open link (simulated)** → abre un navegador falso.
4. **Navegador simulado:** el jugador puede:
   - Ver la URL completa.
   - **Inspect URL** → protocolo, subdominio, dominio registrado y path.
   - **Certificate** → a nombre de qué dominio se emitió; explicación de que HTTPS no prueba identidad.
   - **Inspect form** → a dónde envía datos el formulario.
   - Intentar “iniciar sesión” o “pagar” → modal: *“You just got phished. This is a simulation. Nothing was sent.”*
   - Decidir: **Report phishing** o **This is safe**.
5. **Feedback:** explica las señales del correo y de la página, y muestra una checklist de defensa.
6. **Resumen final:** puntaje, resultado por escenario y checklist.
7. **Progreso:** mejor puntaje guardado en `localStorage`.

---

## 4. Escenarios

| Escenario | Tipo | Correo | Página falsa / real |
|---|---|---|---|
| **NovaBank** | Phishing | “Urgent: your account will be locked” | `novabank.example.secure-login.test/verify` |
| **ParcelAlert** | Phishing | “Your package is on hold — fee required” | `parcel-alert.example.track-fee.test/pay` |
| **CloudBox** | Legítimo | “Your weekly storage summary” | `app.cloudbox.example/login` |

### NovaBank — señales

- Remitente `security@novabank-alerts.test`, no `novabank.example`.
- El texto del enlace dice `novabank.example/verify`, pero el destino real es `novabank.example.secure-login.test/verify`.
- Urgencia: “within 24 hours”.
- El dominio registrado es `secure-login.test`, no `novabank.example`.
- HTTPS presente, pero no prueba identidad.
- Pide contraseña **y** código OTP desde un enlace.
- El formulario envía a `collect.nova-verify.test`.

### ParcelAlert — señales

- Remitente `billing@parcel-alert.test`, no `parcelalert.example`.
- Tarifa pequeña de $1.99 + cuenta regresiva de 12 horas.
- Dominio registrado `track-fee.test`.
- Pide datos completos de tarjeta desde un enlace.
- El formulario envía a `pay.parcel-fee.test`.

### CloudBox — por qué es legítimo

- Remitente `no-reply@cloudbox.example`, dominio oficial.
- El enlace va a `app.cloudbox.example/login`.
- No hay urgencia; el correo dice “No action is needed”.
- El formulario envía a `app.cloudbox.example/session`.
- HTTPS presente y dominio correcto.

---

## 5. Seguridad y ética

- Todas las marcas son **ficticias**: NovaBank, ParcelAlert, CloudBox.
- Todos los dominios usan `.example` o `.test`.
- **No** se capturan contraseñas, correos ni datos.
- **No** se hacen peticiones reales ni se abre ningún enlace externo.
- **No** se copian logos ni páginas reales.
- Al intentar iniciar sesión o pagar en la página falsa, se muestra:
  > This is a simulation. You just got phished. Nothing was sent.
- El objetivo es **detectar** phishing, no enseñar a crearlo.

---

## 6. Decisiones técnicas

- **HTML + CSS + JavaScript vanilla**, sin build ni dependencias.
- Sin backend.
- `localStorage` guarda el mejor puntaje.
- Diseño claro, responsive y accesible.
- Todo el texto del juego está en inglés.
- Deploy pensado para **GitHub público + Vercel** (o GitHub Pages como alternativa).
- **No es obligatorio usar GitHub Pages**: Vercel está perfecto y es lo que se va a usar. Lo importante es que el Play link abra sin login y el repo sea público.

## 7. Archivos

```text
can-you-spot-the-phish/
├── index.html
├── styles.css
├── app.js
├── README.md
├── CONTEXT.md
├── .gitignore
└── tests/
    └── smoke.mjs
```

## 8. Textos para Hack Club

Están completos en `README.md`, en la sección **“Textos en inglés para pegar en Hack Club”**:

- **Title:** Can You Spot the Phish?
- **What could you talk about for an hour?**  
  How can you spot a phishing email and the fake login page it leads to?
- **Description:** juego de detectives de 5–10 minutos; inspecciona correo, enlace y página falsa; todo simulado.
- **Inspiration:** querer practicar de forma segura cómo detectar phishing antes de hacer clic.
- **Tags:** phishing, cybersecurity, email, security, interactive, javascript.
- **Play link:** URL de producción de Vercel.
- **Source link:** repo público de GitHub.
- **Thumbnail:** 1200×630, captura del navegador falso con el título.

## 9. Estado actual (v2 mejorada)

- Proyecto actualizado y funcionando como **explorable completo** (`index.html` + `styles.css` + `app.js`, sin build ni dependencias externas).
- **Nuevas mejoras agregadas:**
  - **6 escenarios** (Easy → Hard): `NovaBank`, `ParcelAlert`, `CloudBox` (legítimo), `CampusPass` (typosquat `campuspa5s.test` + `Reply-To` falso + adjunto `.pdf.exe`), `PulseMail` (alerta de seguridad *legítima* que suena urgente), y `Streamly` (marca escondida en el path + `SPF: PASS` en dominio falso).
  - **Bandeja de entrada realista** con barra lateral, carpetas (*All Mail*, *Unread*, *Reported*, *Marked Safe*), progreso, precisión, XP y racha.
  - **Caza interactiva de pistas + Evidence Board** con botón *Highlight hints*, clic directo en frases sospechosas/seguras del correo, vista previa de enlace al pasar el cursor (`#link-tooltip`), visor de **Raw Email Headers** (`SPF/DKIM/DMARC`, `Reply-To`), e inspección segura de adjuntos.
  - **Navegador sandbox mejorado**: modo **X-Ray** que colorea la URL dentro de la barra de direcciones, **popover realista del certificado HTTPS**, diagrama animado de flujo de datos del formulario (`Form Action X-Ray`), y modal de intercepción con *payload* ficticio redactado.
  - **URL Anatomy Lab interactivo** (en el inicio y en la barra superior): presets de trucos reales, interruptores en vivo (HTTPS, dominio falso, subdominio señuelo, marca en el path), medidor de riesgo en tiempo real y un mini-quiz de 5 URLs (*"Who actually owns this URL?"*).
  - **XP, racha, bonus por no hacer clic (*Safe-move bonus*), rango de detective, sonidos sintetizados opcionales (Web Audio API) y checklist interactivo** en el reporte final.
  - Guardado en `localStorage` (`can-you-spot-the-phish-v2`, compatible con el anterior `v1`).
- `node tests/smoke.mjs` → **SMOKE_OK** (38 checks en Chrome headless, sin errores de consola).
- Falta:
  1. Crear el repo público en GitHub.
  2. Subir los archivos.
  3. Importar el repo en Vercel y deployar.
  4. Probar el Play link en incógnito.
  5. Pegar Play link, Source link, thumbnail, descripción, inspiración y tags en Hack Club.
  6. Revisar las submission guidelines y hacer **Ship it**.

## 10. Frase para recordar

> **The email is the bait. The page is the hook.**
>
> A padlock does not prove a site is real. The domain does.
