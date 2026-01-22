/* global gsap */
(() => {
  if (typeof window.gsap === "undefined") {
    // GSAP no cargó (CDN bloqueado/offline). Dejá este archivo listo para cuando esté disponible.
    return;
  }

  // Punto único para configurar defaults/plugins cuando corresponda.
  // No crear animaciones aún (requerimiento).
  // Ejemplo (comentado):
  // gsap.defaults({ ease: "power2.out", duration: 0.4 });
})();
