/* Meu Norte - Acessibilidade (WCAG 2.2): A+/A-, alto contraste, pular para o
   conteudo, foco visivel no teclado, reduzir movimento. Preferencias salvas. */
(function () {
  "use strict";
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var MIN = 90, MAX = 170, PASSO = 10;
  function escala() { var v = parseInt(LS.get("mnFonte"), 10); return isNaN(v) ? 100 : Math.min(MAX, Math.max(MIN, v)); }
  function aplicarEscala(v) { v = Math.min(MAX, Math.max(MIN, v)); document.documentElement.style.fontSize = v + "%"; LS.set("mnFonte", v); return v; }
  function aplicarContraste(on) {
    if (on) document.documentElement.className += " mn-alto-contraste";
    else document.documentElement.className = document.documentElement.className.replace(/\s*mn-alto-contraste/g, "");
    LS.set("mnContraste", on ? "1" : "0");
  }
  function temContraste() { return (" " + document.documentElement.className + " ").indexOf(" mn-alto-contraste ") >= 0; }
  aplicarEscala(escala());
  if (LS.get("mnContraste") === "1") aplicarContraste(true);

  function init() {
    var estilo = document.createElement("style");
    estilo.textContent =
      "#mn-acess{position:fixed;right:12px;top:50%;transform:translateY(-50%);z-index:99999;display:flex;flex-direction:column;gap:6px;background:#0A2E73;padding:6px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.28)}" +
      "#mn-acess button{min-width:42px;height:42px;padding:0;border:0;border-radius:50%;background:#1264E6;color:#fff;font:700 16px/1 system-ui,Arial,sans-serif;cursor:pointer}" +
      "#mn-acess button[aria-pressed='true']{background:#ffd54a;color:#0A2E73}" +
      "#mn-acess button:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}" +
      ".mn-pular{position:absolute;left:10px;top:-80px;z-index:100000;background:#0A2E73;color:#fff;padding:12px 18px;border-radius:10px;font:600 15px/1 system-ui,Arial,sans-serif;text-decoration:none;transition:top .18s ease}" +
      ".mn-pular:focus{top:10px}" +
      "a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:3px solid #1264E6;outline-offset:2px;border-radius:4px}" +
      "html.mn-alto-contraste *{background-color:transparent !important;color:#fff !important;border-color:#fff !important;box-shadow:none !important;text-shadow:none !important}" +
      "html.mn-alto-contraste,html.mn-alto-contraste body{background:#000 !important}" +
      "html.mn-alto-contraste a,html.mn-alto-contraste a *{color:#ffe600 !important;text-decoration:underline !important}" +
      "html.mn-alto-contraste button,html.mn-alto-contraste .btn,html.mn-alto-contraste input,html.mn-alto-contraste select,html.mn-alto-contraste textarea{border:2px solid #fff !important}" +
      "html.mn-alto-contraste #mn-acess{background:#0A2E73 !important}" +
      "html.mn-alto-contraste #mn-acess button{background:#1264E6 !important;color:#fff !important;border:0 !important}" +
      "html.mn-alto-contraste #mn-acess button[aria-pressed='true']{background:#ffd54a !important;color:#000 !important}" +
      "@media (prefers-reduced-motion: reduce){*{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important}}";
    document.head.appendChild(estilo);

    var alvo = document.querySelector("main") || document.querySelector("section") || document.body;
    if (alvo && !alvo.id) alvo.id = "mn-conteudo";
    if (alvo) alvo.setAttribute("tabindex", "-1");
    var pular = document.createElement("a");
    pular.className = "mn-pular";
    pular.href = "#" + (alvo ? alvo.id : "");
    pular.textContent = "Pular para o conte\u00FAdo";
    pular.onclick = function (e) { if (alvo) { e.preventDefault(); alvo.focus(); alvo.scrollIntoView(); } };
    document.body.insertBefore(pular, document.body.firstChild);

    var bar = document.createElement("div");
    bar.id = "mn-acess";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Ferramentas de acessibilidade");

    function botao(acao, rotulo, texto) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", rotulo);
      b.innerHTML = texto;
      b.onclick = function () {
        if (acao === "mais") aplicarEscala(escala() + PASSO);
        else if (acao === "menos") aplicarEscala(escala() - PASSO);
        else if (acao === "contraste") { var on = !temContraste(); aplicarContraste(on); b.setAttribute("aria-pressed", on ? "true" : "false"); }
      };
      return b;
    }
    bar.appendChild(botao("menos", "Diminuir o tamanho do texto", "A\u2212"));
    bar.appendChild(botao("mais", "Aumentar o tamanho do texto", "A+"));
    var bc = botao("contraste", "Alto contraste", "\u25D0");
    bc.setAttribute("aria-pressed", temContraste() ? "true" : "false");
    bar.appendChild(bc);
    document.body.appendChild(bar);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();