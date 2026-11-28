// Fábricas de objetos 3D: cada función arma un objeto con primitivas y materiales de color.
// Se llaman varias veces desde el constructor para DUPLICAR objetos y componer el entorno.
window.OmniDesk = window.OmniDesk || {};

OmniDesk.fabricas = (function () {
  // Crea una entidad A-Frame con sus atributos y la agrega al padre
  function crear(etiqueta, atributos, padre) {
    const el = document.createElement(etiqueta);
    Object.keys(atributos).forEach((k) => el.setAttribute(k, atributos[k]));
    if (padre) padre.appendChild(el);
    return el;
  }

  function grupo(padre, x, y, z, rotY) {
    return crear('a-entity', { position: `${x} ${y} ${z}`, rotation: `0 ${rotY || 0} 0` }, padre);
  }

  const PALETA_CASAS = [
    { pared: '#f2e3c6', techo: '#a23b2a' },
    { pared: '#cfe3f2', techo: '#2f4f6f' },
    { pared: '#f6d6d6', techo: '#7a3b52' },
    { pared: '#e2f0d9', techo: '#4f6b2f' },
    { pared: '#fff2cc', techo: '#8a5a1f' },
    { pared: '#e8e0f5', techo: '#4b3b7a' }
  ];
  const COLORES_AUTOS = ['#d0021b', '#1f5fa8', '#f5a623', '#2e7d32', '#ffffff', '#222831', '#7b1fa2', '#9e9e9e'];

  // Casa: paredes, techo a cuatro aguas, puerta, ventanas y chimenea
  function casa(padre, x, z, rotY, indice) {
    const c = PALETA_CASAS[indice % PALETA_CASAS.length];
    const g = grupo(padre, x, 0, z, rotY);
    crear('a-box', { width: 6, height: 3.5, depth: 6, position: '0 1.75 0',
      material: `color: ${c.pared}; roughness: 0.9` }, g);
    crear('a-cone', { 'radius-bottom': 4.7, 'radius-top': 0.01, height: 2.6, 'segments-radial': 4,
      position: '0 4.8 0', rotation: '0 45 0', material: `color: ${c.techo}; roughness: 0.8` }, g);
    crear('a-box', { width: 1.2, height: 2.2, depth: 0.1, position: '0 1.1 3.02',
      material: 'color: #6d4c41' }, g);
    [-1.9, 1.9].forEach((vx) => {
      crear('a-box', { width: 1, height: 1, depth: 0.08, position: `${vx} 2.1 3.02`,
        material: 'color: #9fd3ff; metalness: 0.3; roughness: 0.1' }, g);
    });
    crear('a-box', { width: 0.7, height: 1.6, depth: 0.7, position: '1.6 5.2 -1',
      material: 'color: #8d6e63' }, g);
    OmniDesk.agregarObstaculo(x, z, 6.2, 6.2);
    return g;
  }

  // Auto: carrocería, cabina con vidrios, ruedas y faros
  function auto(padre, x, z, rotY, indice) {
    const color = COLORES_AUTOS[indice % COLORES_AUTOS.length];
    const g = grupo(padre, x, 0, z, rotY);
    crear('a-box', { width: 4.2, height: 0.9, depth: 1.9, position: '0 0.75 0',
      material: `color: ${color}; metalness: 0.4; roughness: 0.35` }, g);
    crear('a-box', { width: 2.2, height: 0.8, depth: 1.7, position: '-0.2 1.6 0',
      material: 'color: #bcd7ea; metalness: 0.5; roughness: 0.1; opacity: 0.85; transparent: true' }, g);
    [[1.35, 0.95], [1.35, -0.95], [-1.35, 0.95], [-1.35, -0.95]].forEach(([rx, rz]) => {
      crear('a-cylinder', { radius: 0.38, height: 0.3, position: `${rx} 0.38 ${rz}`,
        rotation: '90 0 0', material: 'color: #1b1b1b' }, g);
    });
    [0.6, -0.6].forEach((fz) => {
      crear('a-box', { width: 0.05, height: 0.2, depth: 0.4, position: `2.11 0.85 ${fz}`,
        material: 'shader: flat; color: #fff6c2' }, g);
    });
    const girado = Math.abs(rotY % 180) === 90;
    OmniDesk.agregarObstaculo(x, z, girado ? 2 : 4.3, girado ? 4.3 : 2);
    return g;
  }

  // Árbol: tronco y copa (sigue la altura del terreno)
  function arbol(padre, x, z, escala) {
    const g = grupo(padre, x, OmniDesk.altura(x, z), z, 0);
    g.setAttribute('scale', `${escala} ${escala} ${escala}`);
    crear('a-cylinder', { radius: 0.25, height: 2, position: '0 1 0', material: 'color: #6d4c41' }, g);
    crear('a-cone', { 'radius-bottom': 1.6, 'radius-top': 0.01, height: 3.2, position: '0 3.4 0',
      material: 'color: #2e7d32; roughness: 0.9' }, g);
    crear('a-cone', { 'radius-bottom': 1.2, 'radius-top': 0.01, height: 2.4, position: '0 4.6 0',
      material: 'color: #388e3c; roughness: 0.9' }, g);
    if (Math.sqrt(x * x + z * z) < OmniDesk.RADIO_PLANO) OmniDesk.agregarObstaculo(x, z, 0.8, 0.8);
    return g;
  }

  // Poste de luz
  function poste(padre, x, z) {
    const g = grupo(padre, x, 0, z, 0);
    crear('a-cylinder', { radius: 0.08, height: 4.5, position: '0 2.25 0', material: 'color: #37474f; metalness: 0.6' }, g);
    crear('a-sphere', { radius: 0.3, position: '0 4.6 0', material: 'shader: flat; color: #fff3b0' }, g);
    return g;
  }

  // Rack de servidores interactivo (componente rack-iot)
  function rack(padre, x, z, rotY, nombre) {
    const r = crear('a-box', {
      class: 'interactivo',
      width: 0.8, height: 2.2, depth: 1.1,
      position: `${x} 1.3 ${z}`, rotation: `0 ${rotY} 0`,
      material: 'color: #2b2f36; metalness: 0.5; roughness: 0.45',
      'rack-iot': `nombre: ${nombre}; temperatura: ${(26 + Math.random() * 2).toFixed(1)}`
    }, padre);
    OmniDesk.agregarObstaculo(x, z, 0.9, 1.2);
    return r;
  }

  return { crear, grupo, casa, auto, arbol, poste, rack };
})();
