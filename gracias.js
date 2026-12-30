(async () => {
  const $ = (id) => document.getElementById(id);
  const { id, estado } = window.PAGO;
  const decir = (titulo, texto) => { $('titulo').textContent = titulo; $('estado').textContent = texto; };
  if (['failed', 'canceled'].includes(estado)) return decir('El pago no se completó', 'No se hizo ningún cobro. Vuelve a la página principal para intentarlo de nuevo.');
  if (!id) return decir('No encontramos tu compra en esta pantalla', 'Si ya pagaste, tu clave está en el correo que usaste. Revisa también la carpeta de spam.');
  // Con las cookies aceptadas, el servidor también le avisa la compra a Meta
  let medir = '';
  try {
    if (localStorage.getItem('cookies') === 'si' && navigator.globalPrivacyControl !== true && location.hostname === window.GANACLARO.dominio) {
      const galleta = (n) => document.cookie.match('(?:^|; )' + n + '=([^;]*)')?.[1] || '';
      const clic = new URLSearchParams(location.search).get('fbclid');
      medir = '&' + new URLSearchParams({ medir: '1', fbp: galleta('_fbp'), fbc: galleta('_fbc') || (clic ? 'fb.1.' + Date.now() + '.' + clic : '') });
    }
  } catch {}
  for (let i = 0; i < 40; i++) {
    try {
      const r = await (await fetch(window.GANACLARO.servidor + '/entrega?pago=' + encodeURIComponent(id) + medir)).json();
      if (r.ok) {
        decir('Gracias por tu compra', 'Esta es tu clave de licencia.');
        $('clave').textContent = r.clave;
        $('listo').hidden = false;
        try { sessionStorage.setItem('clave', r.clave); } catch {}
        try {
          if (window.fbq && !localStorage.getItem(id)) { fbq('track', 'Purchase', { value: 19.99, currency: 'USD' }, { eventID: id }); localStorage.setItem(id, '1'); }
        } catch {}
        $('copiar').addEventListener('click', async () => {
          try { await navigator.clipboard.writeText(r.clave); $('copiar').textContent = 'Copiada'; }
          catch { getSelection().selectAllChildren($('clave')); }
        });
        return;
      }
    } catch {}
    await new Promise((s) => setTimeout(s, 3000));
  }
  decir('Tu clave está en camino', 'El pago está tardando en confirmarse. Te llegará por correo; si en una hora no la ves, escríbenos.');
})();
