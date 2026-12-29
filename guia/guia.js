// Guía animada: "Míralo" (se mueve sola) y "Practica" (la persona toca donde toca).
(() => {
  const T = window.GUIA.temas, caja = document.getElementById('guia'), CLAVE = 'gc_guia';
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const vistos = () => { try { return JSON.parse(localStorage.getItem(CLAVE)) || []; } catch { return []; } };
  const marcar = (id) => { try { localStorage.setItem(CLAVE, JSON.stringify([...new Set([...vistos(), id])])); } catch {} };
  let relojes = [];
  const luego = (f, ms) => relojes.push(setTimeout(f, ms));
  const parar = () => { relojes.forEach(clearTimeout); relojes = []; };

  function lista() {
    const v = vistos();
    caja.innerHTML = '<h1>Aprende GanaClaro paso a paso</h1><p>Elige qué quieres hacer. Puedes mirar cómo se hace o practicar tocando la pantalla.</p><ul class="lista">' +
      T.map((t, i) => `<li><a href="#/${t.id}"><b>${i + 1}</b><span><strong>${t.titulo}</strong>${t.resumen}</span><small>${v.includes(t.id) ? 'Visto' : ''}</small></a></li>`).join('') + '</ul>';
  }

  function tema(t) {
    let n = 0, modo = 'mira', corre = !quieto;
    const i = T.indexOf(t), sig = T[i + 1];
    caja.innerHTML = `<p><a href="#/">Todos los temas</a></p><h1>${t.titulo}</h1>
      <div class="modos"><button type="button" data-m="mira">Míralo</button><button type="button" data-m="practica">Practica</button></div>
      <div class="escena"><div class="plano"><img alt=""><button type="button" class="blanco" aria-label="Tocar aquí"></button>
      <svg class="cursor" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2l16 10-7 1 4 8-3 1.500-4-8-6 5z" fill="#fff" stroke="#000" stroke-width="1.200"/></svg></div></div>
      <p class="texto-paso" aria-live="polite"></p><div class="barrita"><i></i></div>
      <div class="mandos"><button type="button" data-a="ant">Atrás</button><button type="button" data-a="pausa"></button><button type="button" data-a="sig"></button><span></span></div>`;
    const $ = (s) => caja.querySelector(s);
    const plano = $('.plano'), img = $('.plano img'), blanco = $('.blanco'), cursor = $('.cursor');

    function ver() {
      parar();
      const p = t.pasos[n], ultimo = n === t.pasos.length - 1;
      img.src = `img/${p.img}.webp`; img.alt = p.texto;
      $('.texto-paso').textContent = p.texto + (modo === 'practica' && p.toca ? ' Toca el recuadro.' : '');
      $('.barrita i').style.width = `${((n + 1) / t.pasos.length) * 100}%`;
      $('.mandos span').textContent = `${n + 1} de ${t.pasos.length}`;
      $('[data-a=ant]').disabled = n === 0;
      $('[data-a=sig]').textContent = !ultimo ? 'Siguiente' : sig ? 'Siguiente tema' : 'Terminar';
      $('[data-a=pausa]').hidden = modo !== 'mira';
      $('[data-a=pausa]').textContent = corre ? 'Pausa' : 'Reproducir';
      caja.querySelectorAll('[data-m]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.m === modo));
      blanco.hidden = !p.toca;
      // En pantallas angostas se acerca la cámara al punto que hay que tocar
      plano.style.transform = 'none';
      if (p.toca) {
        const [x, y, w, h] = p.toca;
        Object.assign(blanco.style, { left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%` });
        const z = caja.clientWidth < 600 ? Math.min(2, 60 / w) : 1;
        if (z > 1) {
          const corre_ = (c) => Math.min(0, Math.max(100 - 100 * z, 50 - c * z));
          plano.style.transform = `translate(${corre_(x + w / 2)}%, ${corre_(y + h / 2)}%) scale(${z})`;
        }
      }
      cursor.style.scale = plano.style.transform === 'none' ? 1 : 0.55;
      cursor.style.display = modo === 'mira' && p.toca ? '' : 'none';
      if (p.toca) luego(() => { cursor.style.left = `${p.toca[0] + p.toca[2] / 2}%`; cursor.style.top = `${p.toca[1] + p.toca[3] / 2}%`; }, 200);
      if (ultimo) marcar(t.id);
      if (modo === 'mira' && corre && !ultimo) luego(avanzar, 2200 + p.texto.length * 45);
    }
    const avanzar = () => {
      if (n < t.pasos.length - 1) { n++; ver(); } else location.hash = sig ? `#/${sig.id}` : '#/';
    };
    caja.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.m) { modo = b.dataset.m; corre = modo === 'mira' && !quieto; n = 0; ver(); }
      else if (b.dataset.a === 'ant') { corre = false; n--; ver(); }
      else if (b.dataset.a === 'sig') { corre = false; avanzar(); }
      else if (b.dataset.a === 'pausa') { corre = !corre; if (corre && n === t.pasos.length - 1) n = 0; ver(); }
      else if (b === blanco) avanzar();
    };
    ver();
  }

  function ir() {
    parar(); caja.onclick = null;
    const t = T.find((x) => `#/${x.id}` === location.hash);
    t ? tema(t) : lista();
    scrollTo(0, 0);
  }
  addEventListener('hashchange', ir);
  ir();
})();
