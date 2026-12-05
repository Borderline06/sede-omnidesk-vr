// Componente "panel-iot": pantalla 3D en la entrada del data center que resume
// las lecturas de todos los racks (como el tablero de Grafana de OmniDesk).
AFRAME.registerComponent('panel-iot', {
  init: function () {
    this.ultima = 0;
    this.texto = document.createElement('a-text');
    this.texto.setAttribute('align', 'left');
    this.texto.setAttribute('anchor', 'left');
    this.texto.setAttribute('width', 3.2);
    this.texto.setAttribute('position', '-1.5 0 0.02');
    this.texto.setAttribute('color', '#ffffff');
    this.el.appendChild(this.texto);
  },

  tick: function (tiempo) {
    if (tiempo - this.ultima < 1000) return;
    this.ultima = tiempo;
    const sistema = this.el.sceneEl.systems['rack-iot'];
    if (!sistema || !sistema.racks.length) return;

    const temps = sistema.racks.map((r) => r.temperatura);
    const max = Math.max.apply(null, temps);
    const prom = temps.reduce((a, b) => a + b, 0) / temps.length;
    const calientes = sistema.enAlerta();

    this.texto.setAttribute('value', [
      'MONITOREO IoT - DATA CENTER',
      `Racks: ${temps.length}   En alerta: ${calientes.length}`,
      `Temp. promedio: ${prom.toFixed(1)} C`,
      `Temp. maxima: ${max.toFixed(1)} C   Umbral: ${OmniDesk.UMBRAL_TEMPERATURA} C`,
      calientes.length ? `ALERTA: ${calientes.map((r) => r.data.nombre).join(', ')}` : 'Estado: NORMAL',
      OmniDesk.gemelo.modo === 'en-vivo' ? 'Fuente: EN VIVO (MQTT / EMQX)' : 'Fuente: SIMULADA (sin broker)'
    ].join('\n'));
    this.el.setAttribute('material', 'color', calientes.length ? '#7a0f1f' : '#13233a');
  }
});
