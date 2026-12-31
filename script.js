{
  const ruchWylaczony = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Nagłówek: po przewinięciu górny rząd się zmniejsza
  const naglowek = document.getElementById('naglowek');
  const menu = document.getElementById('menu');
  const burger = document.getElementById('burger');
  const ustawNaglowek = () => {
    const otwarte = menu.classList.contains('otwarte');
    naglowek.classList.toggle('menu-otwarte', otwarte);
    document.body.style.overflow = otwarte ? 'hidden' : '';
    naglowek.classList.toggle('maly', window.scrollY > 40);
  };
  window.addEventListener('scroll', ustawNaglowek, { passive: true });
  ustawNaglowek();

  burger.addEventListener('click', () => {
    const otwarte = menu.classList.toggle('otwarte');
    burger.setAttribute('aria-expanded', String(otwarte));
    burger.setAttribute('aria-label', otwarte ? 'Zamknij menu' : 'Menu');
    ustawNaglowek();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('otwarte')) { menu.classList.remove('otwarte'); burger.setAttribute('aria-expanded', 'false'); ustawNaglowek(); burger.focus(); }
  });
  menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => {
    menu.classList.remove('otwarte');
    burger.setAttribute('aria-expanded', 'false');
    ustawNaglowek();
  }));

  // Nagłówek H1: słowa wjeżdżają po kolei
  document.querySelectorAll('.slowa').forEach((h) => {
    const tekst = h.textContent.trim();
    h.setAttribute('aria-label', tekst);
    h.textContent = '';
    tekst.split(/\s+/).forEach((slowo, i) => {
      const zew = document.createElement('span');
      zew.className = 'sw';
      zew.setAttribute('aria-hidden', 'true');
      const wew = document.createElement('span');
      wew.className = 'sl';
      wew.style.setProperty('--i', i);
      wew.textContent = slowo;
      zew.appendChild(wew);
      h.appendChild(zew);
      h.appendChild(document.createTextNode(' '));
    });
  });

  // Film na pierwszym ekranie
  const film = document.getElementById('film');
  const filmBtn = document.getElementById('film-btn');
  if (film && filmBtn) {
    const ustawPrzycisk = () => { filmBtn.textContent = film.paused ? 'Odtwórz film' : 'Zatrzymaj film'; };
    film.muted = true;
    const start = () => {
      if (ruchWylaczony.matches) { film.pause(); }
      else { const p = film.play(); if (p && p.catch) p.catch(() => {}); }
      ustawPrzycisk();
    };
    start();
    ruchWylaczony.addEventListener('change', start);
    film.addEventListener('play', ustawPrzycisk);
    film.addEventListener('pause', ustawPrzycisk);
    filmBtn.addEventListener('click', () => { film.paused ? film.play() : film.pause(); });
  }



  // ---------- Efekty przy przewijaniu ----------
  const bezRuchu = ruchWylaczony.matches;

  // nagłówki sekcji: słowa wjeżdżają po kolei
  document.querySelectorAll('.slowa-sekcja').forEach((h) => {
    const tekst = h.textContent.trim();
    h.setAttribute('aria-label', tekst);
    h.textContent = '';
    tekst.split(/\s+/).forEach((slowo, i) => {
      const z = document.createElement('span'); z.className = 'sw2'; z.setAttribute('aria-hidden', 'true');
      const w = document.createElement('span'); w.className = 'sl2'; w.style.setProperty('--i', i); w.textContent = slowo;
      z.appendChild(w); h.appendChild(z); h.appendChild(document.createTextNode(' '));
    });
  });

  // pojawianie się elementów i odsłanianie zdjęć
  const doPokazania = document.querySelectorAll('.w, .odkryj');
  if (bezRuchu || !('IntersectionObserver' in window)) {
    doPokazania.forEach((el) => el.classList.add('widac'));
  } else {
    const obs = new IntersectionObserver((wpisy) => {
      wpisy.forEach((w) => { if (w.isIntersecting) { w.target.classList.add('widac'); obs.unobserve(w.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    doPokazania.forEach((el) => obs.observe(el));
  }

  // liczby, które się odliczają
  const liczniki = document.querySelectorAll('.licz');
  const odlicz = (el) => {
    const cel = Number(el.dataset.do), start = cel === 0 ? 100 : 0, czas = 1600, t0 = performance.now();
    const krok = (t) => {
      const p = Math.min(1, (t - t0) / czas), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(start + (cel - start) * e);
      if (p < 1) requestAnimationFrame(krok);
    };
    requestAnimationFrame(krok);
  };
  if (!bezRuchu && 'IntersectionObserver' in window) {
    const obsL = new IntersectionObserver((wpisy) => {
      wpisy.forEach((w) => { if (w.isIntersecting) { odlicz(w.target); obsL.unobserve(w.target); } });
    }, { threshold: 0.6 });
    liczniki.forEach((el) => obsL.observe(el));
  }

  // cytat zapalający się słowo po słowie
  const zapal = document.querySelector('.zapal');
  let slowaCytatu = [];
  if (zapal) {
    const tekst = zapal.textContent.trim();
    zapal.textContent = '';
    slowaCytatu = tekst.split(/\s+/).map((s) => {
      const sp = document.createElement('span'); sp.className = 'sz'; sp.textContent = s;
      zapal.appendChild(sp); zapal.appendChild(document.createTextNode(' '));
      return sp;
    });
    if (bezRuchu) slowaCytatu.forEach((s) => s.classList.add('on'));
  }

  // głębia zdjęć (paralaksa) i cytat, liczone przy przewijaniu
  const paralaksy = [...document.querySelectorAll('.par img')];
  let ramkaP = null;
  const przewijanie = () => {
    const vh = window.innerHeight;
    paralaksy.forEach((img) => {
      const r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh) return;
      const p = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      img.style.transform = `translateY(${(p * 7).toFixed(2)}%) scale(1.16)`;
    });
    if (zapal && !bezRuchu) {
      const r = zapal.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.55)));
      const ile = Math.round(p * slowaCytatu.length);
      slowaCytatu.forEach((s, i) => s.classList.toggle('on', i < ile));
    }
    ramkaP = null;
  };
  if (!bezRuchu) {
    window.addEventListener('scroll', () => { if (!ramkaP) ramkaP = requestAnimationFrame(przewijanie); }, { passive: true });
    window.addEventListener('resize', przewijanie);
    przewijanie();
  }

  // Slider „Wybrane realizacje”
  const tor = document.getElementById('tor');
  if (tor) {
    const slajdy = [...tor.children];
    const licznik = document.getElementById('licznik');
    const pasek = document.getElementById('postep');
    const dwa = (n) => String(n).padStart(2, '0');
    const biezacy = () => {
      const x = tor.scrollLeft;
      let best = 0;
      slajdy.forEach((s, i) => { if (Math.abs(s.offsetLeft - tor.offsetLeft - x) < Math.abs(slajdy[best].offsetLeft - tor.offsetLeft - x)) best = i; });
      if (x + tor.clientWidth >= tor.scrollWidth - 4) best = slajdy.length - 1;
      return best;
    };
    const odswiez = () => {
      const i = biezacy();
      licznik.textContent = `${dwa(i + 1)} / ${dwa(slajdy.length)}`;
      pasek.style.width = `${((i + 1) / slajdy.length) * 100}%`;
    };
    const idz = (i) => {
      const n = (i + slajdy.length) % slajdy.length;
      tor.scrollTo({ left: slajdy[n].offsetLeft - tor.offsetLeft, behavior: ruchWylaczony.matches ? 'auto' : 'smooth' });
    };
    document.getElementById('wstecz').addEventListener('click', () => { idz(biezacy() - 1); restart(); });
    document.getElementById('dalej').addEventListener('click', () => { idz(biezacy() + 1); restart(); });
    tor.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); idz(biezacy() - 1); }
      if (e.key === 'ArrowRight') { e.preventDefault(); idz(biezacy() + 1); }
    });
    let ramka = null;
    tor.addEventListener('scroll', () => { if (!ramka) ramka = requestAnimationFrame(() => { odswiez(); ramka = null; }); }, { passive: true });
    // samo przewija się co 5 s, zatrzymuje się po najechaniu myszką lub dotknięciu
    let timer = null, pauza = false;
    const restart = () => {
      clearInterval(timer);
      if (ruchWylaczony.matches) return;
      timer = setInterval(() => { if (!pauza && !document.hidden) idz(biezacy() + 1); }, 5000);
    };
    tor.addEventListener('mouseenter', () => { pauza = true; });
    tor.addEventListener('mouseleave', () => { pauza = false; });
    tor.addEventListener('focusin', () => { pauza = true; });
    tor.addEventListener('focusout', () => { pauza = false; });
    tor.addEventListener('touchstart', () => { pauza = true; restart(); setTimeout(() => { pauza = false; }, 8000); }, { passive: true });
    ruchWylaczony.addEventListener('change', restart);
    odswiez();
    restart();
  }


  // ---------- Wzornik kolorów ----------
  const scena = document.getElementById('wz-scena');
  if (scena) {
    const baza = document.getElementById('wz-baza');
    const nowa = document.getElementById('wz-nowa');
    const nr = document.getElementById('wz-nr');
    const rodz = document.getElementById('wz-rodz');
    const cta = document.getElementById('wz-cta');
    const ostrza = [...document.querySelectorAll('.ostrze')];
    let wykonczenie = 'mat';
    const ustawCta = (n) => {
      cta.textContent = `Zapytaj o kolor nr ${n}`;
      cta.href = cta.dataset.wa + encodeURIComponent(`Dzień dobry, interesuje mnie mikrocement w kolorze nr ${n} z Waszego wzornika, wykończenie: ${wykonczenie}.`);
    };
    // wykończenie lakierem: mat, satyna, połysk
    const etykieta = document.getElementById('wz-wyk-etykieta');
    const opis = document.getElementById('wz-wyk-opis');
    document.querySelectorAll('.wz-przelacznik button').forEach((b, _, wszystkie) => b.addEventListener('click', () => {
      wszystkie.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      scena.dataset.wyk = b.dataset.wyk;
      wykonczenie = b.textContent.toLowerCase();
      etykieta.textContent = b.textContent;
      opis.textContent = b.dataset.opis;
      ustawCta(nr.textContent);
    }));
    ustawCta(nr.textContent);
    let licznik = 0;
    const wybierz = (b, e) => {
      if (b.getAttribute('aria-pressed') === 'true') return;
      ostrza.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      const k = b.style.getPropertyValue('--k');
      const ciemny = b.classList.contains('ciemny');
      nr.textContent = b.dataset.nr;
      rodz.textContent = b.dataset.rodz;
      ustawCta(b.dataset.nr);
      const koniec = () => { scena.style.setProperty('--k', k); scena.classList.toggle('ciemny', ciemny); nowa.classList.remove('leci'); };
      if (ruchWylaczony.matches) { koniec(); return; }
      // nowy kolor rozlewa się kołem od strony klikniętej próbki
      const r = scena.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const cx = e && e.clientX ? Math.min(Math.max(e.clientX - r.left, 0), r.width) : (br.left + br.width / 2 > r.right ? r.width : br.left + br.width / 2 - r.left);
      const cy = e && e.clientY ? Math.min(Math.max(e.clientY - r.top, 0), r.height) : r.height / 2;
      nowa.classList.remove('leci');
      nowa.style.setProperty('--k', k);
      nowa.style.setProperty('--cx', `${cx}px`);
      nowa.style.setProperty('--cy', `${cy}px`);
      void nowa.offsetWidth;
      nowa.classList.add('leci');
      scena.classList.toggle('ciemny', ciemny);
      const id = ++licznik;
      setTimeout(() => { if (id === licznik) { baza.style.setProperty('--k', k); koniec(); } }, 900);
    };
    ostrza.forEach((b) => b.addEventListener('click', (e) => wybierz(b, e)));
    scena.addEventListener('pointermove', (e) => {
      const r = scena.getBoundingClientRect();
      scena.style.setProperty('--x', `${e.clientX - r.left}px`);
      scena.style.setProperty('--y', `${e.clientY - r.top}px`);
    });
    // próbki wysuwają się, gdy sekcja wjedzie na ekran
    const wz = document.querySelector('.wzornik');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((wpisy, o) => wpisy.forEach((w) => { if (w.isIntersecting) { wz.classList.add('widac'); o.disconnect(); } }), { threshold: 0.2 }).observe(wz);
    } else wz.classList.add('widac');
  }


  // ---------- Pokaz: zetrzyj fugi ----------
  const fugi = document.getElementById('bez-fug');
  if (fugi) {
    const plotno = document.getElementById('fugi-plotno');
    const ctx = plotno.getContext('2d');
    const maska = document.createElement('canvas');
    const mctx = maska.getContext('2d');
    const proc = document.getElementById('fugi-proc');
    const podp = document.getElementById('fugi-podp');
    const paca = document.getElementById('paca');
    const SKALA_MASKI = 10;
    const plytki = new Image();
    let dpr = 1, W = 0, H = 0, gotowe = false, dotknal = false, ostatni = null, demoTrwa = false;

    const rysujPlytki = () => {
      const r = fugi.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      plotno.width = Math.round(W * dpr); plotno.height = Math.round(H * dpr);
      maska.width = Math.ceil(W / SKALA_MASKI); maska.height = Math.ceil(H / SKALA_MASKI);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.globalCompositeOperation = 'source-over';
      // płytki: realistyczne zdjęcie ściany wypełniające sekcję (jak background-size: cover)
      if (plytki.complete && plytki.naturalWidth) {
        const sk = Math.max(W / plytki.naturalWidth, H / plytki.naturalHeight) * (W < 600 ? 0.8 : 1);
        const iw = plytki.naturalWidth * sk, ih = plytki.naturalHeight * sk;
        ctx.drawImage(plytki, (W - iw) / 2, (H - ih) / 2, iw, ih);
      } else {
        ctx.fillStyle = '#E4E1DB'; ctx.fillRect(0, 0, W, H);
      }
      mctx.globalCompositeOperation = 'source-over';
      mctx.fillStyle = '#000';
      mctx.fillRect(0, 0, maska.width, maska.height);
      plotno.style.opacity = '';
    };

    // ślad pacy: wydłużona, miękka smuga ustawiona w poprzek ruchu
    const stempel = (c, x, y, kat, R) => {
      c.save();
      c.translate(x, y); c.rotate(kat); c.scale(1, 0.26);
      const g = c.createRadialGradient(0, 0, R * 0.2, 0, 0, R);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.86, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(0, 0, R, 0, Math.PI * 2); c.fill();
      c.restore();
    };
    const smuga = (a, b) => {
      const dx = b.x - a.x, dy = b.y - a.y, dl = Math.hypot(dx, dy);
      const R = W < 600 ? 62 : 92;
      const kat = Math.atan2(dy, dx) + Math.PI / 2;
      const kroki = Math.max(1, Math.ceil(dl / (R / 5)));
      ctx.globalCompositeOperation = 'destination-out';
      mctx.globalCompositeOperation = 'destination-out';
      for (let i = 1; i <= kroki; i++) {
        const x = a.x + (dx * i) / kroki, y = a.y + (dy * i) / kroki;
        stempel(ctx, x, y, kat, R);
        stempel(mctx, x / SKALA_MASKI, y / SKALA_MASKI, kat, R / SKALA_MASKI);
      }
      return kat;
    };

    let liczCzas = 0;
    const przelicz = () => {
      if (gotowe) return;
      const d = mctx.getImageData(0, 0, maska.width, maska.height).data;
      let zostalo = 0;
      for (let i = 3; i < d.length; i += 4) if (d[i] > 100) zostalo++;
      const p = Math.round((zostalo / (d.length / 4)) * 100);
      proc.textContent = String(p);
      if (p <= 35 && !gotowe) zakoncz();
    };
    const zakoncz = () => {
      gotowe = true;
      proc.textContent = '0';
      fugi.classList.add('gotowe');
      fugi.classList.remove('paca-widac');
    };

    const pozycja = (e) => { const r = fugi.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    let palec = false, chowaj = 0;
    const pokazPace = (p, kat) => {
      const st = kat !== undefined ? ((kat - Math.PI / 2) * 180) / Math.PI : 0;
      const k = Math.max(-25, Math.min(25, ((st + 540) % 360) - 180));
      const pw = paca.offsetWidth, ph = paca.offsetHeight;
      // przy palcu paca jest trochę wyżej, żeby nie chował jej kciuk
      const dy = palec ? ph * 0.9 : ph * 0.78;
      paca.style.transform = `translate(${p.x - pw * 0.5}px, ${p.y - dy}px) rotate(${k * 0.4}deg)`;
    };

    fugi.addEventListener('pointerdown', (e) => {
      if (gotowe || e.target.closest('a, button')) return;
      dotknal = true; demoTrwa = false;
      podp.textContent = 'Tak trzymaj';
      ostatni = pozycja(e);
      palec = e.pointerType !== 'mouse';
      clearTimeout(chowaj);
      fugi.classList.add('paca-widac');
      pokazPace(ostatni);
      smuga(ostatni, { x: ostatni.x + 1, y: ostatni.y });
    });
    fugi.addEventListener('pointermove', (e) => {
      if (gotowe) return;
      const p = pozycja(e);
      const mysz = e.pointerType === 'mouse';
      // myszką ściera się samym ruchem, palcem trzeba przeciągnąć
      if (mysz || e.buttons) {
        if (!ostatni) ostatni = p;
        const kat = smuga(ostatni, p);
        ostatni = p;
        palec = !mysz;
        fugi.classList.add('paca-widac'); pokazPace(p, kat);
        dotknal = true; demoTrwa = false;
        const t = performance.now();
        if (t - liczCzas > 250) { liczCzas = t; przelicz(); }
      }
    });
    fugi.addEventListener('pointerleave', (e) => { ostatni = null; if (e.pointerType === 'mouse') fugi.classList.remove('paca-widac'); przelicz(); });
    const puscPalec = (e) => {
      ostatni = null; przelicz();
      if (e.pointerType !== 'mouse') { clearTimeout(chowaj); chowaj = setTimeout(() => fugi.classList.remove('paca-widac'), 700); }
    };
    fugi.addEventListener('pointerup', puscPalec);
    fugi.addEventListener('pointercancel', puscPalec);

    document.getElementById('fugi-reset').addEventListener('click', () => {
      gotowe = false; fugi.classList.remove('gotowe');
      rysujPlytki(); proc.textContent = '100';
      podp.textContent = startPodp;
    });

    // pokaz: paca sama robi dwa pociągnięcia, dopóki nikt nie dotknął ściany
    const demo = () => {
      if (dotknal || ruchWylaczony.matches) return;
      demoTrwa = true;
      const start = performance.now(), czas = 2600;
      let prev = null;
      fugi.classList.add('paca-widac');
      const klatka = (t) => {
        if (!demoTrwa) { fugi.classList.remove('paca-widac'); return; }
        const u = Math.min(1, (t - start) / czas);
        const fala = u < 0.5 ? u * 2 : (u - 0.5) * 2;
        const x = W * (0.42 + 0.5 * (u < 0.5 ? fala : 1 - fala));
        const y = H * (u < 0.5 ? 0.42 : 0.68) + Math.sin(fala * Math.PI * 2) * H * 0.06;
        const p = { x, y };
        if (prev && Math.hypot(p.x - prev.x, p.y - prev.y) < W * 0.3) pokazPace(p, smuga(prev, p)); else pokazPace(p);
        prev = p;
        if (u < 1) requestAnimationFrame(klatka); else { demoTrwa = false; fugi.classList.remove('paca-widac'); przelicz(); }
      };
      requestAnimationFrame(klatka);
    };

    const startPodp = window.matchMedia('(pointer: coarse)').matches ? 'Przesuń palcem w bok po ścianie' : 'Przesuń myszką po ścianie';
    podp.textContent = startPodp;
    rysujPlytki();
    plytki.addEventListener('load', () => { if (!gotowe && !dotknal && !demoTrwa) rysujPlytki(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((wpisy, o) => wpisy.forEach((w) => { if (w.isIntersecting) { plytki.src = 'img/plytki.webp'; o.disconnect(); } }), { rootMargin: '900px 0px' }).observe(fugi);
    } else plytki.src = 'img/plytki.webp';
    let szer = window.innerWidth;
    window.addEventListener('resize', () => { if (window.innerWidth !== szer && !gotowe) { szer = window.innerWidth; rysujPlytki(); proc.textContent = '100'; } });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((wpisy, o) => wpisy.forEach((w) => { if (w.isIntersecting) { o.disconnect(); setTimeout(demo, 500); } }), { threshold: 0.55 }).observe(fugi);
    }
  }

  const myszka = window.matchMedia('(pointer: fine)').matches;
  if (myszka && !ruchWylaczony.matches) {
    // przyciski magnetyczne
    document.querySelectorAll('.magnes').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - r.left - r.width / 2) * 0.25, dy = (e.clientY - r.top - r.height / 2) * 0.35;
        b.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });

    // kółko „Zobacz” nad zdjęciami
    const kursor = document.getElementById('kursor');
    if (kursor) {
      window.addEventListener('pointermove', (e) => {
        kursor.style.setProperty('--kx', `${e.clientX}px`);
        kursor.style.setProperty('--ky', `${e.clientY}px`);
      }, { passive: true });
      document.querySelectorAll('.tor .foto, .siatka button').forEach((el) => {
        el.addEventListener('pointerenter', () => kursor.classList.add('widoczny'));
        el.addEventListener('pointerleave', () => kursor.classList.remove('widoczny'));
      });
    }

    // efekt 3D na kafelkach procesu
    document.querySelectorAll('.tilt-lista li').forEach((li) => {
      li.addEventListener('pointermove', (e) => {
        const r = li.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -8, ry = ((e.clientX - r.left) / r.width - 0.5) * 10;
        li.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) translateZ(10px)`;
      });
      li.addEventListener('pointerleave', () => { li.style.transform = ''; });
    });
  }

  // Portfolio: filtr kategorii
  const filtry = document.querySelectorAll('.filtry button');
  const zdjecia = [...document.querySelectorAll('.siatka figure')];
  filtry.forEach((b) => b.addEventListener('click', () => {
    filtry.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const k = b.dataset.kat;
    zdjecia.forEach((f) => { f.hidden = k !== 'wszystkie' && !f.dataset.kat.split(' ').includes(k); });
  }));

  // Portfolio: powiększenie zdjęć
  const lb = document.getElementById('lightbox');
  if (lb) {
    const img = lb.querySelector('img');
    const podpis = lb.querySelector('.lb-podpis');
    let biezace = 0;
    const widoczne = () => zdjecia.filter((f) => !f.hidden);
    const pokaz = (f) => {
      const lista = widoczne();
      biezace = lista.indexOf(f);
      const mini = f.querySelector('img');
      img.src = mini.dataset.duze;
      img.alt = mini.alt;
      podpis.textContent = `${f.querySelector('figcaption .opis').textContent}  (${biezace + 1} / ${lista.length})`;
    };
    const krok = (o) => { const lista = widoczne(); pokaz(lista[(biezace + o + lista.length) % lista.length]); };
    zdjecia.forEach((f) => f.querySelector('button').addEventListener('click', () => { pokaz(f); lb.showModal(); }));
    lb.querySelector('.lb-zamknij').addEventListener('click', () => lb.close());
    lb.querySelector('.lb-wstecz').addEventListener('click', () => krok(-1));
    lb.querySelector('.lb-dalej').addEventListener('click', () => krok(1));
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') krok(-1);
      if (e.key === 'ArrowRight') krok(1);
    });
  }

  document.querySelectorAll('.rok').forEach((r) => { r.textContent = new Date().getFullYear(); });
}
