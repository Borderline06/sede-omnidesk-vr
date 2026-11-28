// Altura del terreno en cualquier punto (x, z).
// El centro (campus de la sede) es plano; a partir de RADIO_PLANO aparecen colinas.
window.OmniDesk = window.OmniDesk || {};

OmniDesk.RADIO_PLANO = 62;
OmniDesk.RADIO_COLINAS = 105;

OmniDesk.suavizar = function (borde0, borde1, x) {
  const t = Math.min(Math.max((x - borde0) / (borde1 - borde0), 0), 1);
  return t * t * (3 - 2 * t);
};

OmniDesk.altura = function (x, z) {
  const r = Math.sqrt(x * x + z * z);
  const factor = OmniDesk.suavizar(OmniDesk.RADIO_PLANO, OmniDesk.RADIO_COLINAS, r);
  if (factor === 0) return 0;
  const ondas =
    6 * Math.sin(x * 0.07) * Math.cos(z * 0.06) +
    4 * Math.sin(x * 0.031 + z * 0.047) +
    2.5 * Math.cos(x * 0.13 - z * 0.11);
  return factor * (14 + 1.3 * ondas);
};
