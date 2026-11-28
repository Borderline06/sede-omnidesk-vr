// Componente "movimiento-fps": desplazamiento en primera persona.
// Escritorio: W A S D / flechas + Shift para correr (la vista la maneja look-controls).
// VR: joystick izquierdo para moverse, joystick derecho para girar de a 30 grados.
// El jugador sigue la altura del terreno y no atraviesa los obstáculos registrados.
AFRAME.registerComponent('movimiento-fps', {
  schema: {
    velocidad: { type: 'number', default: 4 },
    correr: { type: 'number', default: 9 },
    radio: { type: 'number', default: 0.4 }
  },

  init: function () {
    this.teclas = {};
    this.joystick = { x: 0, y: 0 };
    this.giroListo = true;
    this.adelante = new THREE.Vector3();
    this.derecha = new THREE.Vector3();
    this.camara = this.el.querySelector('[camera]');

    this.alPresionar = (e) => { this.teclas[e.code] = true; };
    this.alSoltar = (e) => { this.teclas[e.code] = false; };
    window.addEventListener('keydown', this.alPresionar);
    window.addEventListener('keyup', this.alSoltar);

    const izquierda = this.el.querySelector('#manoIzquierda');
    const derecha = this.el.querySelector('#manoDerecha');
    if (izquierda) {
      izquierda.addEventListener('thumbstickmoved', (e) => {
        this.joystick.x = e.detail.x;
        this.joystick.y = e.detail.y;
      });
    }
    if (derecha) {
      derecha.addEventListener('thumbstickmoved', (e) => this.girar(e.detail.x));
    }

    this.ajustarAltura();
  },

  remove: function () {
    window.removeEventListener('keydown', this.alPresionar);
    window.removeEventListener('keyup', this.alSoltar);
  },

  girar: function (x) {
    if (Math.abs(x) < 0.3) { this.giroListo = true; return; }
    if (!this.giroListo || Math.abs(x) < 0.7) return;
    this.giroListo = false;
    this.el.object3D.rotation.y += (x > 0 ? -1 : 1) * Math.PI / 6;
  },

  ajustarAltura: function () {
    const p = this.el.object3D.position;
    p.y = OmniDesk.altura(p.x, p.z);
  },

  tick: function (tiempo, delta) {
    const dt = Math.min(delta || 16, 100) / 1000;
    const t = this.teclas;

    let avance = (t.KeyW || t.ArrowUp ? 1 : 0) - (t.KeyS || t.ArrowDown ? 1 : 0) - this.joystick.y;
    let lateral = (t.KeyD || t.ArrowRight ? 1 : 0) - (t.KeyA || t.ArrowLeft ? 1 : 0) + this.joystick.x;
    if (Math.abs(avance) < 0.1) avance = 0;
    if (Math.abs(lateral) < 0.1) lateral = 0;
    if (!avance && !lateral) return;

    // Dirección horizontal hacia donde mira la cámara
    this.camara.object3D.getWorldDirection(this.adelante);
    this.adelante.negate();
    this.adelante.y = 0;
    this.adelante.normalize();
    this.derecha.set(-this.adelante.z, 0, this.adelante.x);

    const rapidez = (t.ShiftLeft || t.ShiftRight) ? this.data.correr : this.data.velocidad;
    let mx = this.adelante.x * avance + this.derecha.x * lateral;
    let mz = this.adelante.z * avance + this.derecha.z * lateral;
    const largo = Math.sqrt(mx * mx + mz * mz);
    if (largo > 1) { mx /= largo; mz /= largo; }
    mx *= rapidez * dt;
    mz *= rapidez * dt;

    // Colisiones: se prueba cada eje por separado para poder "deslizarse" por las paredes
    const p = this.el.object3D.position;
    if (!OmniDesk.colisiona(p.x + mx, p.z, this.data.radio)) p.x += mx;
    if (!OmniDesk.colisiona(p.x, p.z + mz, this.data.radio)) p.z += mz;
    this.ajustarAltura();
  }
});
