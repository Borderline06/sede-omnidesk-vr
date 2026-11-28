// Registro de obstáculos como cajas en planta (AABB en X/Z).
// El jugador no puede atravesar edificios, casas, autos ni racks.
window.OmniDesk = window.OmniDesk || {};

OmniDesk.obstaculos = [];
OmniDesk.LIMITE_MAPA = 100;

// cx, cz: centro; anchoX, fondoZ: tamaño total en cada eje
OmniDesk.agregarObstaculo = function (cx, cz, anchoX, fondoZ) {
  OmniDesk.obstaculos.push({
    minX: cx - anchoX / 2,
    maxX: cx + anchoX / 2,
    minZ: cz - fondoZ / 2,
    maxZ: cz + fondoZ / 2
  });
};

OmniDesk.colisiona = function (x, z, radio) {
  if (Math.abs(x) > OmniDesk.LIMITE_MAPA || Math.abs(z) > OmniDesk.LIMITE_MAPA) return true;
  for (const o of OmniDesk.obstaculos) {
    if (x + radio > o.minX && x - radio < o.maxX && z + radio > o.minZ && z - radio < o.maxZ) {
      return true;
    }
  }
  return false;
};
