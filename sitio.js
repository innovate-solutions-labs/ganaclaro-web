(() => {
  const cfg = window.GANACLARO;
  const $ = (id) => document.getElementById(id);
  const real = location.hostname === cfg.dominio;
  const sinRastreo = navigator.globalPrivacyControl === true;
  const leer = () => { try { return localStorage.getItem('cookies'); } catch { return null; } };
  const anotar = (v) => { try { localStorage.setItem('cookies', v); } catch {} };

  // El píxel de Meta solo se carga tras "Aceptar" y en el dominio real.
  function cargarPixel() {
    if (!real || sinRastreo || window.fbq) return;
    const f = (window.fbq = function () { f.callMethod ? f.callMethod.apply(f, arguments) : f.queue.push(arguments); });
    f.push = f; f.loaded = true; f.version = '2.0'; f.queue = [];
    const s = document.createElement('script');
    s.async = true; s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(s);
    fbq('init', cfg.pixel);
    fbq('track', 'PageView');
    const precio = $('precio');
    if (precio) new IntersectionObserver((e, o) => {
      if (e[0].isIntersecting) { fbq('track', 'ViewContent', { value: 19.99, currency: 'USD' }); o.disconnect(); }
    }).observe(precio);
  }

  if (leer() === 'si') cargarPixel();
  else if (!leer() && !sinRastreo && $('cookies')) $('cookies').hidden = false;
  $('aceptar')?.addEventListener('click', () => { anotar('si'); $('cookies').hidden = true; cargarPixel(); });
  $('rechazar')?.addEventListener('click', () => { anotar('no'); $('cookies').hidden = true; });

  // Cobro de Whop dentro de la página: solo se carga cuando alguien quiere comprar.
  let pago;
  $('pagar')?.addEventListener('click', () => {
    if (pago) { $('checkout').scrollIntoView({ behavior: 'smooth' }); return; }
    if (window.fbq) fbq('track', 'InitiateCheckout', { value: 19.99, currency: 'USD' });
    const aviso = $('aviso-pago');
    aviso.textContent = 'Abriendo el pago seguro…';
    pago = document.createElement('script');
    pago.src = 'https://cdn.whop.com/elements/amber/elements.js';
    pago.setAttribute('data-whop-elements', '');
    const fallo = () => {
      aviso.textContent = '';
      const a = document.createElement('a');
      a.href = 'https://whop.com/checkout/' + cfg.plan;
      a.textContent = 'Paga en la página segura de Whop';
      aviso.append(a);
    };
    pago.onerror = fallo;
    pago.onload = () => {
      try {
        const gracias = location.origin + '/gracias.html';
        const checkout = window.WhopElements({ locale: 'es', appearance: { theme: { appearance: 'light' } } }).checkout.create({
          plan: cfg.plan,
          returnUrl: gracias,
          onComplete: (c) => { if (c.result === 'payment') location.href = gracias + '?status=succeeded&payment=' + encodeURIComponent(c.paymentId); }
        });
        $('caja-pago').hidden = false;
        checkout.create('checkout').mount('#checkout');
        aviso.textContent = '';
        $('caja-pago').scrollIntoView({ behavior: 'smooth' });
      } catch (e) { console.warn(e); fallo(); }
    };
    document.head.appendChild(pago);
  });

  // Botón "Instalar app"
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  const boton = $('instalar');
  if (!boton) return;
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  let evento;
  if (ios && !instalada) boton.hidden = false;
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); evento = e; boton.hidden = false; });
  addEventListener('appinstalled', () => { boton.hidden = true; });
  boton.addEventListener('click', async () => {
    if (evento) { evento.prompt(); await evento.userChoice; evento = null; boton.hidden = true; }
    else $('iphone').hidden = false;
  });
  $('cerrar-iphone').addEventListener('click', () => { $('iphone').hidden = true; });
})();
