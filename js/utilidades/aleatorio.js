// Generador pseudoaleatorio con semilla (mulberry32).
// Con la misma semilla el escenario sale idéntico en cada ejecución.
window.OmniDesk = window.OmniDesk || {};

OmniDesk.crearAleatorio = function (semilla) {
  let a = semilla >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
