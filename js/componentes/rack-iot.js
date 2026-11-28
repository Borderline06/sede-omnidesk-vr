// Sistema y componente "rack-iot": simula los sensores de temperatura del data center,
// igual que el módulo IoT de OmniDesk (alerta cuando un rack supera 32 °C).
OmniDesk.UMBRAL_TEMPERATURA = 32;

// ---- Sistema: conoce todos los racks y maneja las teclas globales y el aviso en pantalla ----
AFRAME.registerSystem('rack-iot', {
  init: function () {
    this.racks = [];
    this.ultimoAviso = 0;
    this.ultimoPitido = 0;
    this.sonidoActivo = true;
    this.audio = null;
    this.aviso = document.getElementById('alerta');
    this.hud = document.getElementById('hud');

    // El navegador solo permite sonido después de una interacción del usuario
    const activarAudio = () => {
      if (!this.audio) this.audio = new (window.AudioContext || window.webkitAudioContext)();
      if (this.audio.state === 'suspended') this.audio.resume();
    };
    window.addEventListener('pointerdown', activarAudio);

    window.addEventListener('keydown', (e) => {
      activarAudio();
      if (e.code === 'KeyT') this.alertaAleatoria();
      if (e.code === 'KeyR') this.racks.forEach((r) => r.fijarAlerta(false));
      if (e.code === 'KeyM') this.sonidoActivo = !this.sonidoActivo;
      if (e.code === 'KeyH' && this.hud) this.hud.classList.toggle('oculto');
    });
  },

  // Alarma de dos tonos (Web Audio API), como una sirena corta de data center
  pitido: function () {
    if (!this.audio || !this.sonidoActivo) return;
    const ahora = this.audio.currentTime;
    [[880, 0], [660, 0.18]].forEach(([frecuencia, inicio]) => {
      const osc = this.audio.createOscillator();
      const vol = this.audio.createGain();
      osc.type = 'square';
      osc.frequency.value = frecuencia;
      vol.gain.setValueAtTime(0.0001, ahora + inicio);
      vol.gain.exponentialRampToValueAtTime(0.08, ahora + inicio + 0.02);
      vol.gain.exponentialRampToValueAtTime(0.0001, ahora + inicio + 0.16);
      osc.connect(vol).connect(this.audio.destination);
      osc.start(ahora + inicio);
      osc.stop(ahora + inicio + 0.17);
    });
  },

  registrar: function (rack) { this.racks.push(rack); },
  quitar: function (rack) { this.racks = this.racks.filter((r) => r !== rack); },

  alertaAleatoria: function () {
    const normales = this.racks.filter((r) => !r.alerta);
    if (!normales.length) return;
    normales[Math.floor(Math.random() * normales.length)].fijarAlerta(true);
  },

  enAlerta: function () {
    return this.racks.filter((r) => r.temperatura > OmniDesk.UMBRAL_TEMPERATURA);
  },

  tick: function (tiempo) {
    const calientes = this.enAlerta();
    if (calientes.length && tiempo - this.ultimoPitido > 1200) {
      this.ultimoPitido = tiempo;
      this.pitido();
    }
    if (tiempo - this.ultimoAviso < 500 || !this.aviso) return;
    this.ultimoAviso = tiempo;
    if (calientes.length) {
      const lista = calientes.map((r) => `${r.data.nombre} (${r.temperatura.toFixed(1)} °C)`).join(', ');
      this.aviso.textContent = `⚠ ALERTA IoT: ${lista} supera ${OmniDesk.UMBRAL_TEMPERATURA} °C`;
      this.aviso.classList.remove('oculto');
    } else {
      this.aviso.classList.add('oculto');
    }
  }
});

// ---- Componente: un rack de servidores interactivo ----
AFRAME.registerComponent('rack-iot', {
  schema: {
    nombre: { type: 'string', default: 'R1' },
    temperatura: { type: 'number', default: 27 }
  },

  init: function () {
    this.temperatura = this.data.temperatura;
    this.alerta = false;
    this.ultimaLectura = 0;
    this.leds = [];

    const geo = this.el.getAttribute('geometry') || {};
    const alto = geo.height || 2.2;
    const fondo = geo.depth || 1.1;

    // Luces frontales (servidores)
    for (let i = 0; i < 5; i++) {
      const led = document.createElement('a-box');
      led.setAttribute('width', 0.55);
      led.setAttribute('height', 0.05);
      led.setAttribute('depth', 0.02);
      led.setAttribute('position', `0 ${alto / 2 - 0.35 - i * 0.38} ${fondo / 2 + 0.012}`);
      led.setAttribute('material', 'shader: flat; color: #29d36b');
      this.el.appendChild(led);
      this.leds.push(led);
    }

    // Etiqueta con nombre y temperatura (sin tildes ni símbolos: la fuente 3D no los tiene)
    this.etiqueta = document.createElement('a-text');
    this.etiqueta.setAttribute('align', 'center');
    this.etiqueta.setAttribute('width', 3);
    this.etiqueta.setAttribute('position', `0 ${alto / 2 + 0.3} ${fondo / 2}`);
    this.etiqueta.setAttribute('color', '#1f5fa8');
    this.el.appendChild(this.etiqueta);

    // Interacción: clic con el mouse o con el láser del control VR
    this.el.addEventListener('click', () => this.fijarAlerta(!this.alerta));
    this.el.addEventListener('mouseenter', () => this.etiqueta.setAttribute('scale', '1.35 1.35 1.35'));
    this.el.addEventListener('mouseleave', () => this.etiqueta.setAttribute('scale', '1 1 1'));

    this.system.registrar(this);
    this.actualizarVista();
  },

  remove: function () { this.system.quitar(this); },

  fijarAlerta: function (valor) { this.alerta = valor; },

  actualizarVista: function () {
    const caliente = this.temperatura > OmniDesk.UMBRAL_TEMPERATURA;
    const color = caliente ? '#ff2b2b' : '#29d36b';
    this.leds.forEach((led) => led.setAttribute('material', 'color', color));
    this.etiqueta.setAttribute('color', caliente ? '#d0021b' : '#1f5fa8');
    this.etiqueta.setAttribute('value',
      `${this.data.nombre} - ${this.temperatura.toFixed(1)} C${caliente ? '  ALERTA' : ''}`);
  },

  tick: function (tiempo) {
    // Lectura del "sensor" cada segundo: la temperatura sube hacia 37 C en alerta o baja a 27 C
    if (tiempo - this.ultimaLectura > 1000) {
      this.ultimaLectura = tiempo;
      const objetivo = this.alerta ? 37 : 27;
      this.temperatura += (objetivo - this.temperatura) * 0.3 + (Math.random() - 0.5) * 0.4;
      this.actualizarVista();
    }

    // Brillo rojo pulsante sobre el gabinete cuando está sobrecalentado
    const malla = this.el.getObject3D('mesh');
    if (!malla || !malla.material || !malla.material.emissive) return;
    if (this.temperatura > OmniDesk.UMBRAL_TEMPERATURA) {
      malla.material.emissive.set('#ff1a1a');
      malla.material.emissiveIntensity = 0.35 + 0.3 * Math.sin(tiempo / 180);
    } else {
      malla.material.emissive.set('#000000');
      malla.material.emissiveIntensity = 1;
    }
  }
});
