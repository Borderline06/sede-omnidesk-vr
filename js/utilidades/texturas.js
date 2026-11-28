// Texturas generadas por código con <canvas> (no requieren descargar imágenes).
window.OmniDesk = window.OmniDesk || {};

OmniDesk.texturas = (function () {
  const cache = {};

  function lienzo(tam) {
    const c = document.createElement('canvas');
    c.width = c.height = tam;
    return c;
  }

  function ruido(ctx, tam, colores, cantidad, tamMax) {
    const azar = OmniDesk.crearAleatorio(7);
    for (let i = 0; i < cantidad; i++) {
      ctx.fillStyle = colores[Math.floor(azar() * colores.length)];
      const s = 1 + azar() * tamMax;
      ctx.fillRect(azar() * tam, azar() * tam, s, s);
    }
  }

  const dibujos = {
    pasto(ctx, tam) {
      ctx.fillStyle = '#5f9e45';
      ctx.fillRect(0, 0, tam, tam);
      ruido(ctx, tam, ['#4f8a38', '#6fb350', '#7cc25c', '#56923f'], 2500, 3);
    },
    asfalto(ctx, tam) {
      ctx.fillStyle = '#3d4248';
      ctx.fillRect(0, 0, tam, tam);
      ruido(ctx, tam, ['#33383d', '#4a5056', '#565c63'], 3000, 2);
    },
    piso(ctx, tam) {
      ctx.fillStyle = '#c9d1d9';
      ctx.fillRect(0, 0, tam, tam);
      ctx.strokeStyle = '#9aa5b1';
      ctx.lineWidth = 3;
      const paso = tam / 4;
      for (let i = 0; i <= 4; i++) {
        ctx.beginPath(); ctx.moveTo(i * paso, 0); ctx.lineTo(i * paso, tam); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(0, i * paso); ctx.lineTo(tam, i * paso); ctx.stroke();
      }
    },
    ladrillo(ctx, tam) {
      ctx.fillStyle = '#d8cfc4';
      ctx.fillRect(0, 0, tam, tam);
      ctx.fillStyle = '#b8643f';
      const alto = tam / 8, ancho = tam / 4;
      for (let f = 0; f < 8; f++) {
        const desfase = (f % 2) * ancho / 2;
        for (let c = -1; c < 5; c++) {
          ctx.fillRect(c * ancho + desfase + 2, f * alto + 2, ancho - 4, alto - 4);
        }
      }
    }
  };

  // Devuelve una textura three.js repetible del tipo pedido
  function crear(tipo) {
    if (!cache[tipo]) {
      const tam = 256;
      const c = lienzo(tam);
      (dibujos[tipo] || dibujos.pasto)(c.getContext('2d'), tam);
      cache[tipo] = c;
    }
    const tex = new THREE.CanvasTexture(cache[tipo]);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    if ('colorSpace' in tex) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  return { crear };
})();
