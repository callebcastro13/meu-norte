/* Meu Norte - Acessibilidade (WCAG 2.2)
   Recursos: aumentar/diminuir texto (A+/A-), alto contraste, atalho "pular para o conteúdo",
   foco visível no teclado e respeito a "reduzir movimento". As preferências ficam salvas. */
(function () {
  "use strict";
  var LS = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };
  var MIN = 90, MAX = 170, PASSO = 10;

  function escala() { var v = parseInt(LS.get("mnFonte"), 10); return isNaN(v) ? 100 : Math.min(MAX, Math.max(MIN, v)); }
  function aplicarEscala(v) { v = Math.min(MAX, Math.max(MIN, v)); document.documentElement.style.fontSize = v + "%"; LS.set("mnFonte", v); return v; }
  function aplicarContraste(on) { document.documentElement.classList.toggle("mn-alto-contraste", on); LS.set("mnContraste", on ? "1" : "0"); }

  aplicarEscala(escala());
  if (LS.get("mnContraste") === "1") document.documentElement.classList.add("mn-alto-contraste");

  function init() {
    var estilo = document.createElement("style");
    estilo.textContent =
      "#mn-acess{position:fixed;right:14px;bottom:14px;z-index:99999;display:flex;gap:6px;background:#0A2E73;padding:6px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.28)}" +
      "#mn-acess button{min-width:42px;height:42px;padding:0;border:0;border-radius:50%;background:#1264E6;color:#fff;font:700 16px/1 system-ui,Arial,sans-serif;cursor:pointer;display:flex;align-items:center;justify-content:center}" +
      "#mn-acess button:hover{background:#2d7bee}" +
      "#mn-acess button[aria-pressed='true']{background:#ffd54a;color:#0A2E73}" +
      "#mn-acess button:focus-visible{outline:3px solid #ffd54a;outline-offset:2px}" +
      ".mn-pular{position:absolute;left:10px;top:-80px;z-index:100000;background:#0A2E73;color:#fff;padding:12px 18px;border-radius:10px;font:600 15px/1 system-ui,Arial,sans-serif;text-decoration:none;transition:top .18s ease}" +
      ".mn-pular:focus{top:10px}" +
      "a:focus-visible,button:focus-visible,input:focus-visible,select:focus-visible,textarea:focus-visible,[tabindex]:focus-visible{outline:3px solid #1264E6;outline-offset:2px;border-radius:4px}" +
      "html.mn-alto-contraste .sub,html.mn-alto-contraste .mini,html.mn-alto-contraste .porque,html.mn-alto-contraste small,html.mn-alto-contraste .hint{color:#13213c !important}" +
      "html.mn-alto-contraste a:not(.btn):not(.lnk):not(.brand):not(.marca){text-decoration:underline}" +
      "html.mn-alto-contraste .ctrl{border-color:#0A2E73 !important}" +
      "@media (prefers-reduced-motion: reduce){*{animation-duration:.001ms !important;animation-iteration-count:1 !important;transition-duration:.001ms !important;scroll-behavior:auto !important}}";
    document.head.appendChild(estilo);

    var alvo = document.querySelector("main") || document.querySelector("section") || document.body;
    if (alvo && !alvo.id) alvo.id = "mn-conteudo";
    if (alvo) alvo.setAttribute("tabindex", "-1");
    var pular = document.createElement("a");
    pular.className = "mn-pular";
    pular.href = "#" + (alvo ? alvo.id : "");
    pular.textContent = "Pular para o conteúdo";
    pular.addEventListener("click", function (e) { if (alvo) { e.preventDefault(); alvo.focus(); alvo.scrollIntoView(); } });
    document.body.insertBefore(pular, document.body.firstChild);

    var bar = document.createElement("div");
    bar.id = "mn-acess";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Ferramentas de acessibilidade");
    var contrasteOn = document.documentElement.classList.contains("mn-alto-contraste");
    bar.innerHTML =
      '<button type="button" data-a="menos" aria-label="Diminuir o tamanho do texto">A−</button>' +
      '<button type="button" data-a="mais" aria-label="Aumentar o tamanho do texto">A+</button>' +
      '<button type="button" data-a="contraste" aria-pressed="' + contrasteOn + '" aria-label="Ativar ou desativar o alto contraste">◐</button>' +
      '<button type="button" data-a="reset" aria-label="Restaurar o padrão de acessibilidade">⟳</button>';
    document.body.appendChild(bar);

    bar.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a === "mais") aplicarEscala(escala() + PASSO);
      else if (a === "menos") aplicarEscala(escala() - PASSO);
      else if (a === "contraste") {
        var on = !document.documentElement.classList.contains("mn-alto-contraste");
        aplicarContraste(on);
        bar.querySelector('[data-a="contraste"]').setAttribute("aria-pressed", on);
      } else if (a === "reset") {
        aplicarEscala(100); aplicarContraste(false);
        bar.querySelector('[data-a="contraste"]').setAttribute("aria-pressed", false);
      }
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();