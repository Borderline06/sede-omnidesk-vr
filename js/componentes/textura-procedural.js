// Componente "textura-procedural": aplica una textura generada por código
// (asfalto, piso, ladrillo, pasto) al material de la entidad.
AFRAME.registerComponent('textura-procedural', {
  schema: {
    tipo: { type: 'string', default: 'asfalto' },
    repetir: { type: 'vec2', default: { x: 1, y: 1 } }
  },

  init: function () {
    this.aplicar = this.aplicar.bind(this);
    if (this.el.getObject3D('mesh')) {
      this.aplicar();
    } else {
      this.el.addEventListener('object3dset', this.aplicar);
    }
  },

  aplicar: function () {
    const malla = this.el.getObject3D('mesh');
    if (!malla || !malla.material) return;
    const textura = OmniDesk.texturas.crear(this.data.tipo);
    textura.repeat.set(this.data.repetir.x, this.data.repetir.y);
    malla.material.map = textura;
    malla.material.needsUpdate = true;
    this.el.removeEventListener('object3dset', this.aplicar);
  }
});
