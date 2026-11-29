/* ============================================================
   AVISO DE COOKIES DA YOWLTECH

   Como funciona
   - Cerca de 3,5 segundos depois que a pessoa entra no site, aparece o aviso.
   - Há três opções com o mesmo destaque: Aceitar todos, Recusar não necessários
     e Personalizar (estatísticas e publicidade, ambas desligadas por padrão).
   - A escolha fica salva no navegador por 12 meses e pode ser alterada a qualquer
     momento pelo link "Preferências de cookies" no rodapé.

   Como ligar um script só depois do consentimento (anúncios, estatísticas...)
   Troque type="text/javascript" (ou nada) por type="text/plain" e acrescente
   data-cookies com a categoria: "estatisticas" ou "publicidade". Exemplo:

     <script type="text/plain" data-cookies="estatisticas" async
             src="https://exemplo.com/analytics.js"></script>

   O script só é executado se a pessoa permitir aquela categoria.
   Também é possível ouvir a escolha pelo código:

     document.addEventListener('yowltech:cookies', e => console.log(e.detail));
     if (window.YowlCookies.permitido('estatisticas')) { ... }
   ============================================================ */
(function () {
  'use strict';

  const CHAVE = 'yowltech_cookies';
  const VERSAO = 1;                 // aumente se mudar as categorias: todos voltam a ser consultados
  const VALIDADE_DIAS = 365;        // depois disso, a pessoa é consultada de novo
  const ATRASO = 3500;              // milissegundos até o aviso aparecer
  const ANUNCIOS_SEM_CONSENTIMENTO = false; // true = carrega o AdSense sempre (não recomendado)

  /* a página de privacidade fica na mesma pasta deste arquivo */
  const SCRIPT = document.currentScript;
  const BASE = SCRIPT && SCRIPT.src ? new URL('.', SCRIPT.src).href : '';
  const LINK_PRIVACIDADE = BASE + 'politica_de_privacidade.html';

  /* ---------- guardar e ler a escolha ---------- */
  let memoria = null; // usado se o navegador bloquear o armazenamento local

  function valido(d) {
    if (!d || d.v !== VERSAO || !d.data) return false;
    return (Date.now() - new Date(d.data).getTime()) < VALIDADE_DIAS * 86400000;
  }
  function ler() {
    try {
      const d = JSON.parse(localStorage.getItem(CHAVE));
      if (valido(d)) return d;
    } catch (e) {}
    return valido(memoria) ? memoria : null;
  }
  function gravar(estatisticas, publicidade) {
    const d = { v: VERSAO, estatisticas: !!estatisticas, publicidade: !!publicidade, data: new Date().toISOString() };
    memoria = d;
    try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {}
    return d;
  }
  function permitido(cat) {
    if (cat === 'necessarios') return true;
    if (cat === 'publicidade' && ANUNCIOS_SEM_CONSENTIMENTO) return true;
    const c = ler();
    return !!(c && c[cat]);
  }

  /* ---------- liga os scripts liberados ---------- */
  function ativarScripts() {
    document.querySelectorAll('script[type="text/plain"][data-cookies]').forEach(function (el) {
      if (el.dataset.ativo || !permitido(el.dataset.cookies)) return;
      el.dataset.ativo = '1';
      const s = document.createElement('script');
      Array.prototype.forEach.call(el.attributes, function (a) {
        if (a.name !== 'type' && a.name !== 'data-cookies' && a.name !== 'data-ativo') s.setAttribute(a.name, a.value);
      });
      s.text = el.text;
      el.parentNode.insertBefore(s, el.nextSibling);
    });
  }
  function avisar(d) {
    document.dispatchEvent(new CustomEvent('yowltech:cookies', { detail: d }));
  }

  /* ---------- aparência ---------- */
  const CSS = `
#yt-ck,#yt-ck-fundo{font-family:'Outfit','Segoe UI',sans-serif;line-height:1.5;color:#D9D4F5}
#yt-ck *,#yt-ck-fundo *{box-sizing:border-box}
#yt-ck{position:fixed;left:20px;bottom:20px;z-index:9998;width:min(590px,calc(100vw - 40px));background:#201D42;border:1px solid rgba(166,140,255,.35);border-radius:18px;padding:22px 24px;box-shadow:0 18px 44px rgba(0,0,0,.5);transform:translateY(30px);opacity:0;transition:transform .5s cubic-bezier(.2,.8,.2,1),opacity .5s}
#yt-ck.ver{transform:none;opacity:1}
#yt-ck h2,#yt-ck-fundo h2{font-family:'Bricolage Grotesque','Trebuchet MS',sans-serif;color:#EEEAFF;font-size:1.2rem;line-height:1.2;margin:0 0 8px}
#yt-ck p,#yt-ck-fundo p{margin:0 0 14px;font-size:.93rem}
#yt-ck a,#yt-ck-fundo a{color:#FF8A3D;text-decoration:underline;text-underline-offset:3px}
.yt-bt{display:flex;flex-wrap:wrap;gap:10px}
.yt-bt button,.yt-ck-x{font:inherit;font-weight:600;font-size:.92rem;cursor:pointer;border-radius:999px;padding:10px 16px;border:2px solid transparent;transition:transform .2s,filter .2s,background .2s}
.yt-bt button:hover{transform:translateY(-2px);filter:brightness(1.08)}
.yt-ok{background:#FF8A3D;color:#2a1300}
.yt-no{background:#7B54F5;color:#fff}
.yt-cfg{background:transparent;color:#EEEAFF;border-color:#A68CFF!important}
.yt-cfg:hover{background:rgba(166,140,255,.18)}
#yt-ck button:focus-visible,#yt-ck-fundo button:focus-visible,#yt-ck-fundo input:focus-visible,#yt-ck a:focus-visible{outline:3px solid #FF8A3D;outline-offset:3px}
#yt-ck-fundo{position:fixed;inset:0;z-index:9999;background:rgba(10,9,24,.78);display:none;place-items:center;padding:16px}
#yt-ck-fundo.ver{display:grid}
.yt-painel{position:relative;background:#201D42;border:1px solid rgba(166,140,255,.35);border-radius:20px;padding:28px;width:min(620px,100%);max-height:calc(100vh - 32px);overflow:auto}
.yt-ck-x{position:absolute;top:14px;right:14px;width:38px;height:38px;padding:0;background:rgba(238,234,255,.12);color:#EEEAFF;border:0}
.yt-ck-x:hover{background:#FF8A3D;color:#2a1300}
.yt-cat{display:flex;justify-content:space-between;align-items:flex-start;gap:16px;background:#17152F;border:1px solid rgba(166,140,255,.2);border-radius:14px;padding:14px 16px;margin-bottom:10px}
.yt-cat b{color:#EEEAFF;display:block}
.yt-cat small{display:block;font-size:.85rem;margin-top:2px}
.yt-sw{position:relative;flex:none;width:48px;height:28px;margin-top:2px}
.yt-sw input{appearance:none;-webkit-appearance:none;margin:0;width:48px;height:28px;border-radius:999px;background:#4a4580;cursor:pointer;transition:background .2s;display:block}
.yt-sw input::after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;transition:transform .2s}
.yt-sw input:checked{background:#7B54F5}
.yt-sw input:checked::after{transform:translateX(20px)}
.yt-sw input:disabled{opacity:.6;cursor:not-allowed}
.yt-painel .yt-bt{margin-top:16px}
@media(max-width:560px){
  #yt-ck{left:10px;right:10px;bottom:10px;width:auto;padding:18px}
  .yt-bt button{flex:1 1 100%}
}
@media(prefers-reduced-motion:reduce){#yt-ck{transition:none}.yt-sw input,.yt-sw input::after{transition:none}}
`;

  let banner = null, fundo = null, ultimoFoco = null;

  function injetarCSS() {
    if (document.getElementById('yt-ck-css')) return;
    const st = document.createElement('style');
    st.id = 'yt-ck-css';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  function criarBanner() {
    if (banner) return;
    banner = document.createElement('div');
    banner.id = 'yt-ck';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'yt-ck-t');
    banner.setAttribute('aria-describedby', 'yt-ck-d');
    banner.innerHTML =
      '<h2 id="yt-ck-t">Cookies e privacidade</h2>' +
      '<p id="yt-ck-d">Usamos cookies necessários para o site funcionar. Com a sua permissão, também usamos cookies de estatísticas e de publicidade (como os do Google AdSense). ' +
      'Você pode aceitar, recusar os não necessários ou escolher. Saiba mais na <a href="' + LINK_PRIVACIDADE + '">Política de privacidade</a>.</p>' +
      '<div class="yt-bt">' +
      '<button type="button" class="yt-ok" data-ck="aceitar">Aceitar todos</button>' +
      '<button type="button" class="yt-no" data-ck="recusar">Recusar não necessários</button>' +
      '<button type="button" class="yt-cfg" data-ck="personalizar">Personalizar</button>' +
      '</div>';
    document.body.appendChild(banner);
    requestAnimationFrame(function () { requestAnimationFrame(function () { banner.classList.add('ver'); }); });
  }
  function fecharBanner() {
    if (!banner) return;
    banner.classList.remove('ver');
    const b = banner; banner = null;
    setTimeout(function () { b.remove(); }, 500);
  }

  function criarPainel() {
    if (fundo) return;
    const c = ler() || {};
    fundo = document.createElement('div');
    fundo.id = 'yt-ck-fundo';
    fundo.setAttribute('role', 'dialog');
    fundo.setAttribute('aria-modal', 'true');
    fundo.setAttribute('aria-labelledby', 'yt-ck-pt');
    fundo.innerHTML =
      '<div class="yt-painel">' +
      '<button type="button" class="yt-ck-x" data-ck="fechar" aria-label="Fechar">✕</button>' +
      '<h2 id="yt-ck-pt">Preferências de cookies</h2>' +
      '<p>Escolha quais categorias você permite. Você pode mudar de ideia quando quiser, pelo link “Preferências de cookies” no rodapé. Detalhes na <a href="' + LINK_PRIVACIDADE + '">Política de privacidade</a>.</p>' +
      '<div class="yt-cat"><div><b>Necessários</b><small>Fazem o site funcionar e guardam a sua escolha sobre cookies. Não podem ser desligados.</small></div>' +
      '<label class="yt-sw"><input type="checkbox" checked disabled aria-label="Cookies necessários (sempre ativos)"></label></div>' +
      '<div class="yt-cat"><div><b>Estatísticas</b><small>Ajudam a entender quais artigos são mais lidos, para melhorar o site. No momento não usamos nenhuma ferramenta de estatísticas.</small></div>' +
      '<label class="yt-sw"><input type="checkbox" id="yt-estat"' + (c.estatisticas ? ' checked' : '') + ' aria-label="Cookies de estatísticas"></label></div>' +
      '<div class="yt-cat"><div><b>Publicidade</b><small>Permitem exibir anúncios do Google AdSense, que podem ser personalizados, e medir o desempenho deles. Scripts de links de afiliados nas páginas, se passarmos a usá-los, também entram aqui.</small></div>' +
      '<label class="yt-sw"><input type="checkbox" id="yt-pub"' + (c.publicidade ? ' checked' : '') + ' aria-label="Cookies de publicidade"></label></div>' +
      '<div class="yt-bt">' +
      '<button type="button" class="yt-ok" data-ck="salvar">Salvar minhas escolhas</button>' +
      '<button type="button" class="yt-no" data-ck="recusar">Recusar não necessários</button>' +
      '<button type="button" class="yt-cfg" data-ck="aceitar">Aceitar todos</button>' +
      '</div></div>';
    document.body.appendChild(fundo);
  }
  function abrirPainel() {
    injetarCSS();
    ultimoFoco = document.activeElement;
    if (fundo) { fundo.remove(); fundo = null; } // recria com a escolha mais recente
    criarPainel();
    fundo.classList.add('ver');
    document.body.style.overflow = 'hidden';
    const x = fundo.querySelector('.yt-ck-x'); if (x) x.focus();
  }
  function fecharPainel() {
    if (!fundo) return;
    fundo.remove(); fundo = null;
    document.body.style.overflow = '';
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
  }

  function salvar(estatisticas, publicidade) {
    const antes = ler() || {};
    const d = gravar(estatisticas, publicidade);
    fecharBanner();
    fecharPainel();
    ativarScripts();
    avisar(d);
    /* se a pessoa retirou uma permissão, recarrega para parar o que já tinha carregado */
    if ((antes.estatisticas && !d.estatisticas) || (antes.publicidade && !d.publicidade)) location.reload();
  }

  /* ---------- cliques e teclado ---------- */
  document.addEventListener('click', function (e) {
    const abrir = e.target.closest('[data-abrir-cookies]');
    if (abrir) { e.preventDefault(); abrirPainel(); return; }
    const bt = e.target.closest('[data-ck]');
    if (!bt) return;
    const acao = bt.getAttribute('data-ck');
    if (acao === 'aceitar') salvar(true, true);
    else if (acao === 'recusar') salvar(false, false);
    else if (acao === 'personalizar') abrirPainel();
    else if (acao === 'fechar') fecharPainel();
    else if (acao === 'salvar') salvar(document.getElementById('yt-estat').checked, document.getElementById('yt-pub').checked);
  });
  document.addEventListener('keydown', function (e) {
    if (!fundo) return;
    if (e.key === 'Escape') { fecharPainel(); return; }
    if (e.key === 'Tab') { /* mantém o foco dentro da janela */
      const f = fundo.querySelectorAll('button,input:not([disabled]),a[href]');
      if (!f.length) return;
      const a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });
  document.addEventListener('click', function (e) {
    if (fundo && e.target === fundo) fecharPainel();
  });

  /* ---------- início ---------- */
  window.YowlCookies = { permitido: permitido, abrir: abrirPainel, estado: ler };

  function iniciar() {
    injetarCSS();
    ativarScripts();
    const c = ler();
    if (c) { avisar(c); return; }
    setTimeout(function () { if (!ler()) criarBanner(); }, ATRASO);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
