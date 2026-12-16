(() => {
  // Horários: [abre, fecha] por dia (0 = domingo)
  const HORAS = { 0: null, 1: [8, 19], 2: [8, 18], 3: [8, 19], 4: [8, 19], 5: [8, 17], 6: [7, 13] };
  const NOMES = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];

  // Hora de São Paulo, independente do fuso do aparelho
  const partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Sao_Paulo', weekday: 'short', hour: 'numeric', hour12: false }).formatToParts(new Date());
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(partes.find(p => p.type === 'weekday').value);
  const hora = parseInt(partes.find(p => p.type === 'hour').value, 10) % 24;

  const linha = document.querySelector(`.horas__lista li[data-dia="${dia}"]`);
  if (linha) { linha.classList.add('hoje-dia'); linha.setAttribute('aria-current', 'date'); }

  const texto = document.getElementById('hoje-texto');
  const hoje = HORAS[dia];
  if (texto) {
    if (hoje && hora >= hoje[0] && hora < hoje[1]) texto.textContent = `Aberto hoje até as ${hoje[1]}h`;
    else if (hoje && hora < hoje[0]) texto.textContent = `Hoje: ${hoje[0]}h às ${hoje[1]}h`;
    else {
      let d = (dia + 1) % 7; while (!HORAS[d]) d = (d + 1) % 7;
      texto.textContent = `Fechado agora · abre ${d === (dia + 1) % 7 ? 'amanhã' : NOMES[d]} às ${HORAS[d][0]}h`;
      texto.parentElement.classList.add('fechado-agora');
    }
  }

  // Menu móvel
  const botao = document.querySelector('.nav__abrir');
  const menu = document.getElementById('menu');
  if (botao && menu) {
    const fechar = () => { menu.classList.remove('aberto'); botao.setAttribute('aria-expanded', 'false'); };
    botao.addEventListener('click', () => {
      const abrir = !menu.classList.contains('aberto');
      menu.classList.toggle('aberto', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
    });
    menu.addEventListener('click', e => { if (e.target.closest('a')) fechar(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aberto')) { fechar(); botao.focus(); } });
  }

  // Galeria: botões e setas do teclado, sem autoplay
  const gal = document.getElementById('galeria');
  if (gal) {
    const itens = [...gal.querySelectorAll('.galeria__item')];
    const prev = document.querySelector('[data-gal="prev"]');
    const next = document.querySelector('[data-gal="next"]');
    const status = document.getElementById('galeria-status');
    const atual = () => {
      const x = gal.scrollLeft;
      let idx = 0, menor = Infinity;
      itens.forEach((it, i) => { const d = Math.abs(it.offsetLeft - itens[0].offsetLeft - x); if (d < menor) { menor = d; idx = i; } });
      return idx;
    };
    const ir = i => {
      const alvo = itens[Math.max(0, Math.min(itens.length - 1, i))];
      gal.scrollTo({ left: alvo.offsetLeft - itens[0].offsetLeft });
      status.textContent = `Foto ${itens.indexOf(alvo) + 1} de ${itens.length}: ${alvo.querySelector('figcaption').textContent}`;
    };
    const atualizar = () => {
      const max = gal.scrollWidth - gal.clientWidth - 2;
      prev.disabled = gal.scrollLeft <= 2;
      next.disabled = gal.scrollLeft >= max;
    };
    prev.addEventListener('click', () => ir(atual() - 1));
    next.addEventListener('click', () => ir(atual() + 1));
    gal.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); ir(atual() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); ir(atual() - 1); }
    });
    let t; gal.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(atualizar, 80); }, { passive: true });
    atualizar();
  }
})();
