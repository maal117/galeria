// Panel común de las demos de la galería.
// Cada demo declara en su <head>:
//   <meta name="demo:titulo" content="...">
//   <meta name="demo:descripcion" content="...">
//   <meta name="demo:tecnica" content="...">   (librerías o APIs usadas)
//   <meta name="demo:soporte" content="...">   (navegadores / Baseline)
// y carga: <link rel="stylesheet" href="../_base/demo.css"> y <script src="../_base/demo.js" defer></script>
// Tecla H: ocultar o mostrar el panel. "Ver código" muestra el archivo completo de la demo.
{
  const leer = (n) => document.querySelector(`meta[name="demo:${n}"]`)?.content?.trim() || '';
  const crear = (tag, clase, texto) => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto != null) el.textContent = texto;
    return el;
  };

  const montar = () => {
    const panel = crear('aside', 'g-panel');
    panel.setAttribute('aria-label', 'Información de la demo');

    const volver = crear('a', 'g-back', 'Volver a la galería');
    volver.href = '../index.html';
    panel.append(volver);

    panel.append(crear('h1', 'g-title', leer('titulo') || document.title));
    const desc = leer('descripcion');
    if (desc) panel.append(crear('p', 'g-desc', desc));

    const dl = crear('dl', 'g-meta');
    for (const [clave, etiqueta] of [['tecnica', 'Técnica'], ['soporte', 'Soporte']]) {
      const v = leer(clave);
      if (!v) continue;
      dl.append(crear('dt', null, etiqueta), crear('dd', null, v));
    }
    if (dl.children.length) panel.append(dl);

    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      panel.append(crear('p', 'g-note', 'Tienes activado «reducir movimiento»: la demo muestra su versión tranquila.'));
    }

    const acciones = crear('div', 'g-actions');
    const verCodigo = crear('button', 'g-btn', 'Ver código');
    verCodigo.type = 'button';
    const ocultar = crear('button', 'g-btn', 'Ocultar panel');
    ocultar.type = 'button';
    acciones.append(verCodigo, ocultar);
    panel.append(acciones);

    const pastilla = crear('button', 'g-pill', 'i');
    pastilla.type = 'button';
    pastilla.title = 'Mostrar información (tecla H)';
    pastilla.setAttribute('aria-label', 'Mostrar información de la demo');
    pastilla.hidden = true;

    const alternar = (mostrar) => {
      panel.hidden = !mostrar;
      pastilla.hidden = mostrar;
      (mostrar ? ocultar : pastilla).focus({ preventScroll: true });
    };
    ocultar.addEventListener('click', () => alternar(false));
    pastilla.addEventListener('click', () => alternar(true));
    addEventListener('keydown', (e) => {
      if (e.key.toLowerCase() !== 'h' || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable="true"]')) return;
      alternar(panel.hidden);
    });

    // Diálogo con el código fuente del propio archivo.
    const dlg = crear('dialog', 'g-code');
    dlg.setAttribute('aria-label', 'Código de la demo');
    const cab = crear('header');
    const ruta = crear('p', null, decodeURIComponent(location.pathname.split('/').slice(-2).join('/')));
    const botones = crear('div', 'g-actions');
    const copiar = crear('button', 'g-btn', 'Copiar');
    copiar.type = 'button';
    const cerrar = crear('button', 'g-btn', 'Cerrar');
    cerrar.type = 'button';
    botones.append(copiar, cerrar);
    cab.append(ruta, botones);
    const pre = crear('pre');
    const code = crear('code');
    pre.append(code);
    dlg.append(cab, pre);

    let fuente = '';
    verCodigo.addEventListener('click', async () => {
      if (!fuente) {
        try {
          const r = await fetch(location.href, { cache: 'no-store' });
          fuente = await r.text();
        } catch {
          fuente = 'No se pudo leer el archivo. Ábrelo desde el servidor local (no con file://).';
        }
        code.textContent = fuente;
      }
      dlg.showModal();
    });
    copiar.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(fuente);
        copiar.textContent = 'Copiado';
      } catch {
        copiar.textContent = 'No se pudo copiar';
      }
      setTimeout(() => { copiar.textContent = 'Copiar'; }, 1600);
    });
    cerrar.addEventListener('click', () => dlg.close());

    document.body.append(panel, pastilla, dlg);
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar);
  else montar();
}
