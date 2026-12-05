// Gemelo digital: conecta la sede VR con el broker MQTT (EMQX) de OmniDesk por WebSocket.
//  - Recibe la telemetría real del tópico iot/omnidesk/servidores/temperatura y la muestra en cada rack.
//  - Al hacer clic en un rack publica una orden en iot/omnidesk/servidores/control; el simulador IoT
//    del backend la aplica y la alerta recorre todo el sistema (BD, ticket, correo, Streamlit y Grafana).
// Si no hay broker (por ejemplo, en GitHub Pages) la sede funciona en modo simulado, como en la TA5.
//
// Parámetros de la URL:  ?mqtt=ws://otra-pc:8083/mqtt   usa ese broker
//                        ?mqtt=off                      fuerza el modo simulado
window.OmniDesk = window.OmniDesk || {};

OmniDesk.gemelo = (function () {
  const TOPICO_TELEMETRIA = 'iot/omnidesk/servidores/temperatura';
  const TOPICO_CONTROL = 'iot/omnidesk/servidores/control';
  const SEGUNDOS_SIN_DATOS = 30;   // pasado este tiempo sin lecturas, el rack vuelve a simularse solo

  const estado = {
    modo: 'simulado',        // 'conectando' | 'en-vivo' | 'simulado'
    url: null,
    cliente: null,
    lecturas: {},            // servidor -> { temperatura, falla, recibido (ms) }
    oyentes: []
  };

  function urlDelBroker() {
    const parametro = new URLSearchParams(window.location.search).get('mqtt');
    if (parametro === 'off') return null;
    if (parametro) return parametro;
    // Por defecto solo se intenta en local (http). En https (GitHub Pages) el navegador
    // bloquearía un WebSocket sin cifrar, así que se queda en modo simulado.
    if (window.location.protocol !== 'http:') return null;
    return `ws://${window.location.hostname || 'localhost'}:8083/mqtt`;
  }

  function cambiarModo(modo) {
    estado.modo = modo;
    estado.oyentes.forEach((fn) => fn(modo, estado.url));
  }

  function alCambiarModo(fn) {
    estado.oyentes.push(fn);
    fn(estado.modo, estado.url);
  }

  // Valida el JSON que publica el simulador: {"servidor","temperatura","falla","timestamp"}
  function procesarTelemetria(texto, ahora) {
    let datos;
    try { datos = JSON.parse(texto); } catch (e) { return null; }
    if (!datos || typeof datos.servidor !== 'string' || typeof datos.temperatura !== 'number') return null;
    const lectura = { temperatura: datos.temperatura, falla: datos.falla === true, recibido: ahora };
    estado.lecturas[datos.servidor.toUpperCase()] = lectura;
    return lectura;
  }

  function lecturaVigente(servidor, ahora) {
    const lectura = estado.lecturas[servidor];
    if (!lectura || estado.modo !== 'en-vivo') return null;
    return (ahora - lectura.recibido) / 1000 <= SEGUNDOS_SIN_DATOS ? lectura : null;
  }

  function puedePublicar() {
    return estado.modo === 'en-vivo' && estado.cliente && estado.cliente.connected;
  }

  function publicarOrden(servidor, accion) {
    if (!puedePublicar()) return false;
    const orden = JSON.stringify({ servidor: servidor, accion: accion, origen: 'sede-vr' });
    estado.cliente.publish(TOPICO_CONTROL, orden, { qos: 1 });
    return true;
  }

  function conectar() {
    estado.url = urlDelBroker();
    if (!estado.url || typeof window.mqtt === 'undefined') {
      cambiarModo('simulado');
      return;
    }
    cambiarModo('conectando');
    const cliente = window.mqtt.connect(estado.url, {
      clientId: 'omnidesk-vr-' + Math.random().toString(16).slice(2, 8),
      connectTimeout: 4000,
      reconnectPeriod: 5000
    });
    estado.cliente = cliente;

    cliente.on('connect', () => {
      cliente.subscribe(TOPICO_TELEMETRIA, { qos: 0 });
      cambiarModo('en-vivo');
    });
    cliente.on('message', (topico, mensaje) => {
      if (topico === TOPICO_TELEMETRIA) procesarTelemetria(mensaje.toString(), performance.now());
    });
    // Sin broker: se sigue reintentando cada 5 s, pero la escena funciona simulada mientras tanto
    cliente.on('offline', () => cambiarModo('simulado'));
    cliente.on('error', () => { if (estado.modo !== 'en-vivo') cambiarModo('simulado'); });
  }

  return {
    TOPICO_TELEMETRIA, TOPICO_CONTROL,
    conectar, publicarOrden, puedePublicar, lecturaVigente, procesarTelemetria, alCambiarModo,
    get modo() { return estado.modo; },
    get url() { return estado.url; }
  };
})();
