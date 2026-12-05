// Constructor de la Sede OmniDesk: compone todo el escenario cuando la escena termina de cargar.
// Zonas: edificio principal, estacionamiento, data center con racks, calle con casas y colinas con árboles.
(function () {
  function construir() {
    const f = OmniDesk.fabricas;
    const sede = document.getElementById('sede');
    const azar = OmniDesk.crearAleatorio(2026);

    // ---------- 1. Edificio principal OmniDesk ----------
    const edificio = f.grupo(sede, 0, 0, -25, 0);
    f.crear('a-box', { width: 24, height: 10, depth: 14, position: '0 5 0',
      material: 'color: #2c5d8f; metalness: 0.3; roughness: 0.35' }, edificio);
    [2.5, 5.5, 8.5].forEach((y) => {
      f.crear('a-box', { width: 24.1, height: 1.3, depth: 14.1, position: `0 ${y} 0`,
        material: 'color: #9cc8ec; metalness: 0.6; roughness: 0.1' }, edificio);
    });
    f.crear('a-box', { width: 4, height: 3, depth: 0.2, position: '0 1.5 7.05',
      material: 'color: #13233a; metalness: 0.4' }, edificio);
    f.crear('a-box', { width: 12, height: 1.8, depth: 0.4, position: '0 11.2 6.8',
      material: 'color: #13233a' }, edificio);
    f.crear('a-text', { value: 'OmniDesk Solutions', align: 'center', width: 18, color: '#ffffff',
      position: '0 11.2 7.05' }, edificio);
    OmniDesk.agregarObstaculo(0, -25, 24.4, 14.4);

    // ---------- 2. Estacionamiento con autos (duplicados) ----------
    f.crear('a-plane', { width: 32, height: 11, rotation: '-90 0 0', position: '0 0.02 -11.5',
      material: 'color: #ffffff; roughness: 1', 'textura-procedural': 'tipo: asfalto; repetir: 8 3' }, sede);
    for (let i = 0; i < 7; i++) {
      const x = -13.5 + i * 4.5;
      f.crear('a-plane', { width: 0.15, height: 5, rotation: '-90 0 0', position: `${x - 2.25} 0.03 -13`,
        material: 'shader: flat; color: #f5f6f2' }, sede);
      if (i !== 3) f.auto(sede, x, -13, 90, i);
    }

    // ---------- 3. Data center (pabellón abierto con racks IoT) ----------
    const dc = { x: 29, z: -13 };
    f.crear('a-box', { width: 14, height: 0.2, depth: 14, position: `${dc.x} 0.1 ${dc.z}`,
      material: 'color: #ffffff', 'textura-procedural': 'tipo: piso; repetir: 4 4' }, sede);
    f.crear('a-box', { width: 15, height: 0.4, depth: 15, position: `${dc.x} 4.4 ${dc.z}`,
      material: 'color: #dfe6ee; roughness: 0.6' }, sede);
    [[-6.8, -6.8], [6.8, -6.8], [-6.8, 6.8], [6.8, 6.8]].forEach(([px, pz]) => {
      f.crear('a-cylinder', { radius: 0.25, height: 4.2, position: `${dc.x + px} 2.2 ${dc.z + pz}`,
        material: 'color: #90a4ae; metalness: 0.5' }, sede);
      OmniDesk.agregarObstaculo(dc.x + px, dc.z + pz, 0.6, 0.6);
    });
    f.crear('a-text', { value: 'DATA CENTER', align: 'center', width: 14, color: '#13233a',
      position: `${dc.x} 4.0 ${dc.z + 7.6}` }, sede);
    let numero = 1;
    [-1.8, 1.8].forEach((filaZ, fila) => {
      for (let i = 0; i < 4; i++) {
        // Mismos nombres que los servidores del simulador IoT del backend (SRV-01 ... SRV-08)
        f.rack(sede, dc.x - 2.4 + i * 1.6, dc.z + filaZ, fila === 0 ? 0 : 180, `SRV-0${numero++}`);
      }
    });
    // Panel de monitoreo IoT en la entrada
    f.crear('a-plane', { width: 3.4, height: 1.9, position: `${dc.x} 1.9 ${dc.z + 7.3}`,
      material: 'color: #13233a; side: double', 'panel-iot': '' }, sede);
    f.crear('a-cylinder', { radius: 0.06, height: 1, position: `${dc.x} 0.5 ${dc.z + 7.3}`,
      material: 'color: #37474f' }, sede);

    // ---------- 4. Calle con casas, autos y postes (duplicados) ----------
    f.crear('a-plane', { width: 150, height: 8, rotation: '-90 0 0', position: '0 0.02 18',
      material: 'color: #ffffff; roughness: 1', 'textura-procedural': 'tipo: asfalto; repetir: 40 2' }, sede);
    for (let x = -70; x <= 70; x += 6) {
      f.crear('a-plane', { width: 3, height: 0.2, rotation: '-90 0 0', position: `${x} 0.03 18`,
        material: 'shader: flat; color: #ffd54f' }, sede);
    }
    for (let i = 0; i < 8; i++) f.casa(sede, -42 + i * 12, 29, 180, i);
    f.auto(sede, -30, 16.3, 0, 2);
    f.auto(sede, 8, 19.7, 180, 4);
    f.auto(sede, 34, 16.3, 0, 6);
    for (let x = -60; x <= 60; x += 15) {
      f.poste(sede, x, 13.6);
      f.poste(sede, x + 7.5, 22.4);
    }
    // Vereda hacia el edificio
    f.crear('a-plane', { width: 4, height: 8, rotation: '-90 0 0', position: '0 0.025 10',
      material: 'color: #ffffff', 'textura-procedural': 'tipo: ladrillo; repetir: 2 4' }, sede);

    // ---------- 5. Árboles en las colinas y alrededor del campus ----------
    for (let i = 0; i < 70; i++) {
      const angulo = azar() * Math.PI * 2;
      const radio = 66 + azar() * 32;
      f.arbol(sede, Math.cos(angulo) * radio, Math.sin(angulo) * radio, 0.9 + azar() * 0.8);
    }
    for (let i = 0; i < 8; i++) f.arbol(sede, -42 + i * 12 + 6, 36, 1);
    [[-20, -6], [20, -2], [-22, 4], [14, 6]].forEach(([x, z]) => f.arbol(sede, x, z, 1.1));
  }

  document.addEventListener('DOMContentLoaded', () => {
    const escena = document.querySelector('a-scene');
    if (escena.hasLoaded) construir();
    else escena.addEventListener('loaded', construir);
  });
})();
