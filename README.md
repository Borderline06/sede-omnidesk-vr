# Sede OmniDesk VR – TA5 Grupo 1

Prototipo de realidad virtual web: recorrido en primera persona (FPS) por la sede de OmniDesk
y el mismo escenario en modo VR (WebXR), con racks de servidores interactivos que simulan
los sensores IoT de temperatura del proyecto (alerta sobre 32 °C).

## Herramientas

- **A-Frame 1.6** (motor VR web sobre three.js y la API **WebXR**)
- **Immersive Web Emulator** (extensión de Chrome de Meta): simulador de visor Meta Quest y sus controles
- Python (servidor local) y Chrome

## Cómo ejecutarlo

No hay que instalar dependencias ni compilar: es HTML + JavaScript. Solo hace falta servir la carpeta
con un servidor local (abrir `index.html` con doble clic no funciona bien porque el navegador bloquea
los archivos locales) y tener internet, porque A-Frame se carga desde su CDN.

**Requisitos:** [Git](https://git-scm.com/), Google Chrome y **Python 3** (o Node.js, ver opción B).

### 1. Clonar el repositorio

```bash
git clone https://github.com/Borderline06/sede-omnidesk-vr.git
cd sede-omnidesk-vr
```

### 2. Levantar el servidor en el puerto 8000

**Opción A – Python**

```bash
python -m http.server 8000      # macOS / Linux: python3 -m http.server 8000
```

En Windows, si `python` abre la Microsoft Store o dice "no se encontró Python", usa el lanzador:

```bash
py -m http.server 8000
```

**Opción B – Node.js** (si no tienes Python)

```bash
npx http-server -p 8000
```

### 3. Abrir en el navegador

Entra a **http://localhost:8000** en Chrome y haz clic en la escena para empezar.
Para detener el servidor: `Ctrl + C` en la terminal.

### Probar el modo VR sin visor

1. Instala la extensión **Immersive Web Emulator** (Meta) en Chrome.
2. Abre las DevTools (`F12`) → pestaña **WebXR** y elige un Meta Quest.
3. Recarga la página y pulsa el botón **VR** (abajo a la derecha).

### Problemas comunes

| Síntoma                                   | Solución                                                                    |
| ----------------------------------------- | --------------------------------------------------------------------------- |
| `Address already in use` / puerto ocupado | Usa otro puerto: `py -m http.server 8080` y abre http://localhost:8080      |
| Escena en blanco                          | Revisa la conexión a internet (CDN de A-Frame) y la consola (`F12`)         |
| No suena la alarma                        | Chrome solo permite sonido tras el primer clic; pulsa `M` si lo silenciaste |
| No ves los cambios                        | Recarga sin caché: `Ctrl + F5`                                              |

## Gemelo digital: modo EN VIVO con el backend de OmniDesk

Si el backend está levantado (`docker compose up -d` en `omnidesk-backend`), la sede se conecta sola al
broker EMQX por WebSocket (`ws://localhost:8083/mqtt`) y el indicador de abajo a la izquierda pasa a
**● EN VIVO**. Entonces:

- Cada rack (`SRV-01` … `SRV-08`) muestra la temperatura **real** que publica el simulador IoT del backend.
- Al hacer clic (o gatillo VR) en un rack se publica `{"servidor": "SRV-03", "accion": "falla"}` en
  `iot/omnidesk/servidores/control`. El simulador del backend aplica la falla, la temperatura sube y, al
  pasar 32 °C, el backend crea el ticket de urgencia Alta, avisa por correo y la alerta aparece en
  Streamlit y Grafana. `R` normaliza todos los racks.
- Sin broker (o en GitHub Pages) la sede funciona en modo **SIMULADO**, igual que en la TA5.
- Parámetros: `?mqtt=ws://IP-de-otra-pc:8083/mqtt` para usar otro broker, `?mqtt=off` para forzar el modo simulado.

## Despliegue continuo

`.github/workflows/pages.yml` valida el JavaScript y publica la sede en GitHub Pages en cada push a `main`
(activar una vez en *Settings → Pages → Source: GitHub Actions*).

## Controles

| Modo                  | Acción                                                                                                                                            |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Escritorio            | Clic para capturar el mouse · W A S D / flechas · Shift correr · clic en un rack · T alerta aleatoria · R normalizar · M sonido · H ocultar ayuda |
| VR (emulador o visor) | Joystick izquierdo moverse · joystick derecho girar 30° · gatillo sobre un rack para la alerta                                                    |

## Estructura

```
sede-omnidesk-vr/
├── index.html                  Escena: luces, terreno, jugador, cámara y controles VR
├── css/estilos.css             Instrucciones y aviso de alerta en pantalla
└── js/
    ├── utilidades/
    │   ├── gemelo-mqtt.js      Conexión MQTT por WebSocket con el backend (modo EN VIVO)
    │   ├── aleatorio.js        Números aleatorios con semilla (escenario reproducible)
    │   ├── terreno-altura.js   Función de altura del terreno (campus plano + colinas)
    │   ├── colisiones.js       Obstáculos para no atravesar objetos
    │   └── texturas.js         Texturas generadas por código (pasto, asfalto, piso, ladrillo)
    ├── componentes/
    │   ├── terreno.js          Malla del terreno con relieve
    │   ├── textura-procedural.js  Aplica una textura a cualquier objeto
    │   ├── movimiento-fps.js   Movimiento FPS (teclado) y locomoción VR (joysticks)
    │   ├── rack-iot.js         Rack con sensor simulado y alerta (interacción)
    │   └── panel-iot.js        Pantalla de monitoreo del data center
    └── escena/
        ├── fabricas.js         Casas, autos, árboles, postes y racks (objetos duplicables)
        └── constructor-sede.js Arma la sede: edificio, estacionamiento, data center, calle, colinas
```
