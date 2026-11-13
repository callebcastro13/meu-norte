// Funções comuns: API, sessão e menu lateral.
var MN = (function () {
  function token(){ try{ return localStorage.getItem("mnToken"); }catch(e){ return null; } }
  function nome(){ try{ return localStorage.getItem("mnNome")||""; }catch(e){ return ""; } }
  function guardar(t,n){ try{ localStorage.setItem("mnToken",t); localStorage.setItem("mnNome",n); }catch(e){} }
  function sair(){ try{ localStorage.removeItem("mnToken"); localStorage.removeItem("mnNome"); }catch(e){} }
  function api(metodo,caminho,corpo){
    var h={"Content-Type":"application/json"},t=token();
    if(t) h.Authorization="Bearer "+t;
    return fetch(caminho,{method:metodo,headers:h,body:corpo?JSON.stringify(corpo):undefined})
      .then(function(r){ return r.json().catch(function(){return{};}).then(function(d){
        if(r.status===401&&t) sair();
        if(!r.ok){ var e=new Error(d.erro||"Algo deu errado. Tente de novo."); e.status=r.status; throw e; }
        return d; }); });
  }
  function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }
  function dataBR(iso){ var d=new Date(String(iso).replace(" ","T")); return isNaN(+d)?"":d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"}); }
  function menu(){
    if(document.getElementById("mn-menu")) return;
    var logado=!!token(), atual=location.pathname.split("/").pop()||"index.html";
    var itens=[["index.html","🏠","Início"],["diagnostico.html","🧭","Fazer diagnóstico"],["dashboard.html","🌟","Meu norte"],
      ["progresso.html","📈","Meu progresso"],["areas.html","🗺️","Explorar áreas"],["perfil.html","👤","Meu perfil"],["como-funciona.html","💡","Como funciona"]];
    var el=document.createElement("div"); el.id="mn-menu";
    el.innerHTML='<div class="mn-fundo" hidden></div><nav class="mn-gaveta" aria-label="Menu" hidden>'+
      '<div class="mn-topo"><b>'+(logado&&nome()?"Olá, "+esc(nome().split(" ")[0])+"! 👋":"Meu Norte")+'</b>'+
      '<button type="button" class="mn-fechar" aria-label="Fechar">✕</button></div><ul>'+
      itens.map(function(i){return '<li><a href="'+i[0]+'"'+(i[0]===atual?' aria-current="page"':"")+'><span aria-hidden="true">'+i[1]+"</span>"+i[2]+"</a></li>";}).join("")+
      '</ul><div class="mn-rodape">'+(logado?'<button type="button" class="btn contorno" id="mn-sair">Sair da conta</button>':'<a class="btn" href="entrar.html">Entrar ou criar conta</a>')+"</div></nav>";
    document.body.appendChild(el);
    var fundo=el.querySelector(".mn-fundo"),gav=el.querySelector(".mn-gaveta"),botao=null;
    function abrir(){ fundo.hidden=gav.hidden=false; requestAnimationFrame(function(){el.classList.add("aberto");}); if(botao)botao.setAttribute("aria-expanded","true"); gav.querySelector("a,button").focus(); }
    function fechar(){ el.classList.remove("aberto"); if(botao)botao.setAttribute("aria-expanded","false"); setTimeout(function(){fundo.hidden=gav.hidden=true;},200); if(botao)botao.focus(); }
    fundo.onclick=fechar; el.querySelector(".mn-fechar").onclick=fechar;
    document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&el.classList.contains("aberto")) fechar(); });
    var s=document.getElementById("mn-sair");
    if(s) s.onclick=function(){ api("POST","/api/logout").catch(function(){}).then(function(){ sair(); location.href="index.html"; }); };
    return function(b){ botao=b; b.onclick=abrir; };
  }
  function botaoMenu(){
    var b=document.createElement("button"); b.type="button"; b.className="mn-pontos";
    b.setAttribute("aria-label","Abrir menu"); b.setAttribute("aria-expanded","false");
    b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="12" cy="19" r="2.2"/></svg>';
    return b;
  }
  function cabecalho(el){
    var logado=!!token();
    el.innerHTML='<div class="wrap barra"><a class="marca" href="index.html"><img src="logo.png" alt="" onerror="this.style.display=\'none\'">Meu Norte</a><div class="direita">'+
      (logado?'<a class="btn contorno" href="dashboard.html">Meu norte</a>':'<a class="btn" href="entrar.html">Entrar</a>')+"</div></div>";
    var ligar=menu(); var b=botaoMenu(); el.querySelector(".barra").insertBefore(b,el.querySelector(".barra").firstChild); ligar(b);
  }
  return {api:api,token:token,nome:nome,guardar:guardar,sair:sair,esc:esc,dataBR:dataBR,cabecalho:cabecalho};
})();
