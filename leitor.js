// Le o que ja esta na tela do jogo. Nao clica, nao envia nada ao servidor.
function lerTela() {
  const todos = [...document.querySelectorAll('body *')];
  const txt = (el) => (el && el.innerText || '').trim();
  // menor elemento com o rotulo, subindo ate o bloco que tambem tem o que se procura
  const bloco = (rotulo, precisa) => {
    let el = todos.find((e) => rotulo.test(txt(e)) && ![...e.children].some((c) => rotulo.test(txt(c))));
    for (let i = 0; el && i < 6; i++, el = el.parentElement) if (precisa.test(txt(el))) return txt(el);
    return '';
  };
  const linhas = (s) => s.split('\n').map((l) => l.trim()).filter(Boolean);
  const perfil = linhas(bloco(/b[oô]nus twitch/i, /Nv\s*\d+/i));
  const iNv = perfil.findIndex((l) => /^Nv\s*\d+/i.test(l));
  // Algumas contas exibem o nível no topo, fora do bloco "Bônus Twitch".
  // Procura também um elemento isolado com o texto "Nv 108".
  // Fallback independente do tamanho/zoom: procura o primeiro nível "Nv N"
  // no texto renderizado da página, caso o bloco do perfil não esteja acessível.
  const nivelTopo = (document.body.innerText.match(/\bNv\s*(\d+)\b/i) || [])[1] || '';
  const equipe = bloco(/^equipe\b/i, /Nv\s*\d+/i);
  const auto = bloco(/^automa[cç][oõ]es$/i, /bolas/i);
  const conta = (nome) => (auto.match(new RegExp('([\\d.,]+[KMB]?)\\s*' + nome, 'i')) || [])[1] || '';
  // Identifica a janela da sessão somente quando ela está realmente visível.
  // O texto pode continuar no DOM mesmo depois de a janela ser fechada.
  const elementoSessao = (() => {
    let el = todos.find((e) => /^sess[aã]o$/i.test(txt(e)) && ![...e.children].some((c) => /^sess[aã]o$/i.test(txt(c))));
    for (let i = 0; el && i < 6; i++, el = el.parentElement) {
      if (/abatidos/i.test(txt(el))) return el;
    }
    return null;
  })();
  const estiloSessao = elementoSessao ? window.getComputedStyle(elementoSessao) : null;
  const sessaoAberta = !!(elementoSessao && elementoSessao.getClientRects().length &&
    estiloSessao.display !== 'none' && estiloSessao.visibility !== 'hidden' && Number(estiloSessao.opacity) !== 0);
  const ls = linhas(sessaoAberta ? txt(elementoSessao) : '');
  const item = (rotulo) => {
    const i = ls.findIndex((l) => rotulo.test(l));
    if (i < 0) return null;
    return { total: ls[i + 1] || '', hora: /\/h$/i.test(ls[i + 2] || '') ? ls[i + 2] : '' };
  };
  const antes = (rotulo) => { const i = ls.findIndex((l) => rotulo.test(l)); return i > 0 ? ls[i - 1] : ''; };
  const proximoValor = (nome) => {
    const i = ls.findIndex((l) => l.toLowerCase() === nome.toLowerCase());
    if (i < 0) return '';
    return ls.slice(i + 1).find((l) => /^-?\d[\d.,]*$/.test(l)) || '';
  };
  const drops = ['Boss Token', 'Chave', 'Shiny Stone', 'Bicicleta', 'Osso'].map((nome) => ({
    nome, valor: proximoValor(nome) || '0'
  }));
  const sessao = ls.length ? {
    tempo: ls.find((l) => /^(\d+:)?\d+:\d\d$|^\d+h\s*\d*/.test(l)) || '',
    xpTreinador: item(/^xp treinador$/i), xpPokemon: item(/^xp pok[eé]mon$/i), gold: item(/^gold$/i),
    abatidos: item(/abatidos$/i), capturas: item(/^capturas$/i), goldGasto: item(/^gold gasto$/i),
    lucro: item(/^lucro l[ií]quido$/i), drops,
    vistos: antes(/^vistos$/i), capturados: antes(/^capturados$/i)
  } : null;
  return {
    sessao,
    sessaoAberta,
    nick: iNv > 0 ? perfil[iNv - 1] : '',
    nivel: iNv >= 0 ? perfil[iNv].match(/\d+/)[0] : nivelTopo,
    xp: (perfil.join(' ').match(/[\d.,]+\s*%/) || [''])[0],
    gold: perfil.slice(iNv + 1).find((l) => /^[\d.,]+[KMB]?$/.test(l)) || '',
    hunt: txt(todos.find((e) => !e.children.length && /·\s*n[ií]vel\s*\d+$/i.test(txt(e)))),
    bolas: conta('Pok[eé]bolas'), pocoes: conta('Po[cç][oõ]es'), revives: conta('Revives'),
    equipe: linhas(equipe).filter((l) => /Nv\s*\d+|\d\s*\/\s*[\d.]+/i.test(l)).slice(0, 15),
    bruto: { perfil: perfil.join('\n'), equipe, auto, sessao: ls.join('\n') }
  };
}
