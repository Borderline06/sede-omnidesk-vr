// Componente "terreno": crea una malla de terreno con relieve y textura de pasto.
// Cada vértice toma su altura de OmniDesk.altura(x, z).
AFRAME.registerComponent('terreno', {
  schema: {
    tamano: { type: 'number', default: 240 },
    segmentos: { type: 'int', default: 120 }
  },

  init: function () {
    const geometria = new THREE.PlaneGeometry(this.data.tamano, this.data.tamano,
      this.data.segmentos, this.data.segmentos);
    geometria.rotateX(-Math.PI / 2);

    const pos = geometria.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, OmniDesk.altura(pos.getX(i), pos.getZ(i)));
    }
    geometria.computeVertexNormals();

    const textura = OmniDesk.texturas.crear('pasto');
    textura.repeat.set(48, 48);
    const material = new THREE.MeshStandardMaterial({ map: textura, roughness: 0.95 });

    this.el.setObject3D('mesh', new THREE.Mesh(geometria, material));
  },

  remove: function () {
    this.el.removeObject3D('mesh');
  }
});
