// Meu Norte 2.0 — API (Node.js + PostgreSQL/Neon)
const http = require("http");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const db = require("./db");
const C = require("./config");

const PUBLICO = path.join(__dirname, "publico");

// ---------- utilidades HTTP ----------
const enviar = (res, status, obj) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(obj));
};
const erro = (res, status, msg) => enviar(res, status, { erro: msg });
function lerJson(req) {
  return new Promise((ok, falha) => {
    let tam = 0, partes = [];
    req.on("data", c => { tam += c.length; if (tam > 200000) { falha(new Error("grande")); req.destroy(); } else partes.push(c); });
    req.on("end", () => { try { ok(partes.length ? JSON.parse(Buffer.concat(partes).toString()) : {}); } catch { falha(new Error("json")); } });
    req.on("error", falha);
  });
}
const sorteio = arr => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = crypto.randomInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- senhas e sessões ----------
const hashSenha = (senha, sal) => crypto.scryptSync(senha, sal, 64).toString("hex");
async function criarSessao(usuarioId) {
  const token = crypto.randomBytes(32).toString("hex");
  const expira = new Date(Date.now() + C.SESSAO_DIAS * 864e5);
  await db.q("INSERT INTO sessoes (token, usuario_id, expira_em) VALUES ($1,$2,$3)", [token, usuarioId, expira]);
  return token;
}
async function usuarioDe(req) {
  const m = /^Bearer ([a-f0-9]{64})$/.exec(req.headers.authorization || "");
  if (!m) return null;
  const r = await db.q(
    `SELECT u.id, u.nome, u.email, s.expira_em FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id WHERE s.token = $1`, [m[1]]);
  const s = r.rows[0];
  if (!s) return null;
  if (new Date(s.expira_em) < new Date()) { await db.q("DELETE FROM sessoes WHERE token=$1", [m[1]]); return null; }
  return { id: s.id, nome: s.nome, email: s.email, token: m[1] };
}
const tentativas = new Map();
function bloqueado(chave) {
  const t = (tentativas.get(chave) || []).filter(x => Date.now() - x < 10 * 60e3);
  tentativas.set(chave, t);
  return t.length >= 8;
}

// ---------- perfil e seleção de perguntas ----------
async function carregarPerfil(usuarioId) {
  const p = (await db.q("SELECT * FROM perfil WHERE usuario_id=$1", [usuarioId])).rows[0] || null;
  const temas = (await db.q("SELECT tema FROM perfil_interesse WHERE usuario_id=$1", [usuarioId])).rows.map(r => r.tema);
  return { perfil: p, temas };
}

// escolhe as dimensões a avaliar com base no perfil e sorteia 1 pergunta por dimensão
async function montarPerguntas(usuarioId) {
  const { temas } = await carregarPerfil(usuarioId);
  const dimsInteresse = C.TEMAS.filter(t => temas.includes(t.chave)).map(t => t.dim);

  // 1) eixos candidatos: os que mais pesam nas dimensões de interesse escolhidas
  let eixosTop;
  if (dimsInteresse.length) {
    eixosTop = (await db.q(
      `SELECT pe.eixo_id, SUM(pe.peso) s FROM pesos_eixo pe JOIN dimensoes d ON d.id=pe.dimensao_id
       WHERE d.nome = ANY($1) GROUP BY pe.eixo_id ORDER BY s DESC LIMIT 8`, [dimsInteresse])).rows.map(r => r.eixo_id);
  } else {
    eixosTop = (await db.q("SELECT id FROM eixos")).rows.map(r => r.id);
  }

  // 2) dimensões Hard/Soft relevantes desses eixos (peso >= 3)
  const hs = (await db.q(
    `SELECT DISTINCT pe.dimensao_id, d.tipo, MAX(pe.peso) peso FROM pesos_eixo pe JOIN dimensoes d ON d.id=pe.dimensao_id
     WHERE pe.eixo_id = ANY($1) AND d.tipo IN ('Hard','Soft') AND pe.peso >= 3 GROUP BY pe.dimensao_id, d.tipo
     ORDER BY peso DESC`, [eixosTop])).rows;

  // 3) dimensões de interesse escolhidas (para medir o nível de interesse)
  const inter = dimsInteresse.length
    ? (await db.q("SELECT id FROM dimensoes WHERE nome = ANY($1)", [dimsInteresse])).rows.map(r => r.id)
    : [];

  // conjunto final (interesse primeiro, depois Hard/Soft por peso), com teto
  const ordem = [...inter, ...hs.map(r => r.dimensao_id)];
  const dims = [...new Set(ordem)].slice(0, C.MAX_PERGUNTAS);

  // 1 pergunta sorteada por dimensão
  const perguntas = [];
  for (const d of sorteio(dims)) {
    const r = (await db.q("SELECT id, texto, dimensao_id FROM perguntas WHERE dimensao_id=$1 AND ativa ORDER BY random() LIMIT 1", [d])).rows[0];
    if (r) {
      const tipo = (await db.q("SELECT tipo FROM dimensoes WHERE id=$1", [d])).rows[0].tipo;
      perguntas.push({ id: r.id, texto: r.texto, grupo: tipo });
    }
  }
  // agrupa por tipo para o front (Interesse, Hard, Soft)
  const ordemTipo = { Interesse: 0, Hard: 1, Soft: 2 };
  perguntas.sort((a, b) => ordemTipo[a.grupo] - ordemTipo[b.grupo]);
  return perguntas;
}

// ---------- cálculo do diagnóstico ----------
async function calcular(notas, perfil) {
  const dims = (await db.q("SELECT id, nome, tipo, rota_texto FROM dimensoes")).rows;
  const dimById = new Map(dims.map(d => [d.id, d]));
  const pergDim = new Map((await db.q("SELECT id, dimensao_id FROM perguntas")).rows.map(p => [p.id, p.dimensao_id]));

  const soma = new Map(), qtd = new Map();
  for (const [pid, nota] of notas) {
    const c = pergDim.get(pid); if (!c) continue;
    soma.set(c, (soma.get(c) || 0) + nota); qtd.set(c, (qtd.get(c) || 0) + 1);
  }
  const competencias = [...qtd.keys()].map(id => ({
    id, nome: dimById.get(id).nome, tipo: dimById.get(id).tipo, rota_texto: dimById.get(id).rota_texto,
    percentual: Math.round((soma.get(id) / qtd.get(id)) / 5 * 100)
  }));
  const pct = new Map(competencias.map(c => [c.id, c.percentual]));
  const media = tipo => {
    const l = competencias.filter(c => c.tipo === tipo);
    return l.length ? Math.round(l.reduce((a, c) => a + c.percentual, 0) / l.length) : 0;
  };
  const afin = linhas => {
    let num = 0, den = 0;
    for (const p of linhas) { if (!pct.has(p.dimensao_id)) continue; num += pct.get(p.dimensao_id) * p.peso; den += 100 * p.peso; }
    return den ? num / den * 100 : null;
  };

  // áreas (eixos)
  const eixos = (await db.q("SELECT id, nome, icone, destaque_regional FROM eixos")).rows;
  const pesosEixo = (await db.q("SELECT eixo_id, dimensao_id, peso FROM pesos_eixo")).rows;
  const porEixo = new Map();
  for (const p of pesosEixo) { if (!porEixo.has(p.eixo_id)) porEixo.set(p.eixo_id, []); porEixo.get(p.eixo_id).push(p); }
  const areas = eixos.map(e => ({
    id: e.id, nome: e.nome, icone: e.icone, destaque_regional: e.destaque_regional,
    afinidade: Math.round(afin(porEixo.get(e.id) || []) || 0)
  })).sort((a, b) => b.afinidade - a.afinidade);
  const areaById = new Map(areas.map(a => [a.id, a]));

  // carreiras
  const carr = (await db.q("SELECT id, eixo_id, nome, exige_diploma, nivel, destaque_regional FROM carreiras")).rows;
  const pesosCarr = (await db.q("SELECT carreira_id, dimensao_id, peso FROM pesos_carreira")).rows;
  const porCarr = new Map();
  for (const p of pesosCarr) { if (!porCarr.has(p.carreira_id)) porCarr.set(p.carreira_id, []); porCarr.get(p.carreira_id).push(p); }
  const nomes = new Map(dims.map(d => [d.id, d.nome]));
  const prefere = perfil && perfil.tipo_caminho;
  const carreiras = carr.map(k => {
    const base = areaById.get(k.eixo_id).afinidade;
    const esp = afin(porCarr.get(k.id) || []);
    let v = esp === null ? base : 0.5 * base + 0.5 * esp;
    // pequeno ajuste pela preferência de caminho do usuário
    if (prefere === "pratico" && !k.exige_diploma) v += 6;
    else if (prefere === "faculdade" && k.nivel === "superior") v += 6;
    else if (prefere === "tecnico" && k.nivel === "tecnico") v += 6;
    // motivos: 2 dimensões-chave em que a pessoa foi bem
    const motivos = (porCarr.get(k.id) || []).filter(p => (pct.get(p.dimensao_id) || 0) >= 60)
      .sort((a, b) => pct.get(b.dimensao_id) * b.peso - pct.get(a.dimensao_id) * a.peso).slice(0, 2).map(p => nomes.get(p.dimensao_id));
    return {
      id: k.id, nome: k.nome, area: areaById.get(k.eixo_id).nome, icone: areaById.get(k.eixo_id).icone,
      exige_diploma: k.exige_diploma, nivel: k.nivel, destaque_regional: k.destaque_regional,
      afinidade: Math.min(100, Math.round(v)), motivos
    };
  }).sort((a, b) => b.afinidade - a.afinidade || a.nome.localeCompare(b.nome, "pt-BR"));

  // rota (só Hard/Soft abaixo do corte)
  const tec = competencias.filter(c => c.tipo !== "Interesse");
  const rota = tec.filter(c => c.percentual <= C.CORTE_ROTA).sort((a, b) => a.percentual - b.percentual)
    .slice(0, C.LIMITE_ROTA).map(c => ({ dimensao_id: c.id, dimensao: c.nome, texto: c.rota_texto, percentual: c.percentual }));

  return { competencias, areas, carreiras, media_hard: media("Hard"), media_soft: media("Soft"), rota };
}

async function salvarDiagnostico(usuarioId, notas, r) {
  const cli = await db.pool.connect();
  try {
    await cli.query("BEGIN");
    const d = (await cli.query("INSERT INTO diagnosticos (usuario_id, media_hard, media_soft) VALUES ($1,$2,$3) RETURNING id",
      [usuarioId, r.media_hard, r.media_soft])).rows[0].id;
    for (const [pid, n] of notas) await cli.query("INSERT INTO respostas (diagnostico_id, pergunta_id, nota) VALUES ($1,$2,$3)", [d, pid, n]);
    for (const c of r.competencias) await cli.query("INSERT INTO resultados_dimensao VALUES ($1,$2,$3)", [d, c.id, c.percentual]);
    for (const a of r.areas) await cli.query("INSERT INTO resultados_eixo VALUES ($1,$2,$3)", [d, a.id, a.afinidade]);
    for (const k of r.carreiras.slice(0, 30)) await cli.query("INSERT INTO resultados_carreira VALUES ($1,$2,$3)", [d, k.id, k.afinidade]);
    for (const e of r.rota) await cli.query("INSERT INTO rota (usuario_id, diagnostico_id, dimensao_id, texto) VALUES ($1,$2,$3,$4)", [usuarioId, d, e.dimensao_id, e.texto]);
    await cli.query("COMMIT");
    return d;
  } catch (e) { await cli.query("ROLLBACK"); throw e; }
  finally { cli.release(); }
}

async function painel(usuario) {
  const ultimo = (await db.q("SELECT id, criado_em, media_hard, media_soft FROM diagnosticos WHERE usuario_id=$1 ORDER BY id DESC LIMIT 1", [usuario.id])).rows[0];
  const historico = (await db.q("SELECT id, criado_em, media_hard AS hard, media_soft AS soft FROM diagnosticos WHERE usuario_id=$1 ORDER BY id", [usuario.id])).rows;
  if (!ultimo) return { nome: usuario.nome, vazio: true, historico };
  const competencias = (await db.q(
    `SELECT d.nome, d.tipo, r.percentual FROM resultados_dimensao r JOIN dimensoes d ON d.id=r.dimensao_id
     WHERE r.diagnostico_id=$1 ORDER BY r.percentual DESC`, [ultimo.id])).rows;
  const areas = (await db.q(
    `SELECT e.nome, e.icone, e.destaque_regional, r.afinidade FROM resultados_eixo r JOIN eixos e ON e.id=r.eixo_id
     WHERE r.diagnostico_id=$1 ORDER BY r.afinidade DESC`, [ultimo.id])).rows;
  const carreiras = (await db.q(
    `SELECT k.nome, e.nome AS area, e.icone, k.exige_diploma, k.nivel, k.destaque_regional, r.afinidade
     FROM resultados_carreira r JOIN carreiras k ON k.id=r.carreira_id JOIN eixos e ON e.id=k.eixo_id
     WHERE r.diagnostico_id=$1 ORDER BY r.afinidade DESC, k.nome`, [ultimo.id])).rows;
  const rota = (await db.q(
    `SELECT t.id, t.texto, t.concluida, d.nome AS dimensao FROM rota t JOIN dimensoes d ON d.id=t.dimensao_id
     WHERE t.usuario_id=$1 AND t.diagnostico_id=$2 ORDER BY t.id`, [usuario.id, ultimo.id])).rows;
  return { nome: usuario.nome, vazio: false, ultimo, media_hard: ultimo.media_hard, media_soft: ultimo.media_soft, competencias, areas, carreiras, rota, historico };
}

// ---------- rotas ----------
async function api(req, res, url) {
  const { pathname } = url, metodo = req.method;
  const usuario = await usuarioDe(req);
  const exigir = () => { if (!usuario) { erro(res, 401, "Faça login para continuar."); return false; } return true; };

  if (metodo === "GET" && pathname === "/api/saude") return enviar(res, 200, { ok: true });

  if (metodo === "GET" && pathname === "/api/config") {
    return enviar(res, 200, { temas: C.TEMAS.map(t => ({ chave: t.chave, rotulo: t.rotulo })) });
  }

  if (metodo === "POST" && pathname === "/api/cadastro") {
    const b = await lerJson(req);
    const nome = String(b.nome || "").trim(), email = String(b.email || "").trim().toLowerCase(), senha = String(b.senha || "");
    const nasc = b.data_nascimento ? new Date(b.data_nascimento) : null;
    if (nome.length < 2 || nome.length > 80) return erro(res, 400, "Informe seu nome.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return erro(res, 400, "E-mail inválido.");
    if (senha.length < 6) return erro(res, 400, "A senha precisa ter ao menos 6 caracteres.");
    if (!nasc || isNaN(+nasc)) return erro(res, 400, "Informe sua data de nascimento.");
    const idade = Math.floor((Date.now() - +nasc) / (365.25 * 864e5));
    if (idade < 16) return erro(res, 403, "O Meu Norte é para pessoas a partir de 16 anos.");
    const menor = idade < 18;
    if (menor && !b.consentimento_responsavel) return erro(res, 403, "Para menores de 18 anos é necessário o consentimento de um responsável.");
    const sexo = C.SEXOS.includes(b.sexo) ? b.sexo : "nao_informado";
    const cor = C.CORES.includes(b.cor_raca) ? b.cor_raca : "nao_informado";
    if ((await db.q("SELECT 1 FROM usuarios WHERE email=$1", [email])).rows[0]) return erro(res, 409, "Este e-mail já está cadastrado.");
    const sal = crypto.randomBytes(16).toString("hex");
    const id = (await db.q(
      `INSERT INTO usuarios (nome,email,senha_hash,sal,data_nascimento,menor_de_idade,consentimento_responsavel,sexo,cor_raca)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
      [nome, email, hashSenha(senha, sal), sal, nasc, menor, !!b.consentimento_responsavel, sexo, cor])).rows[0].id;
    return enviar(res, 201, { token: await criarSessao(id), usuario: { id, nome, email } });
  }

  if (metodo === "POST" && pathname === "/api/login") {
    const b = await lerJson(req);
    const email = String(b.email || "").trim().toLowerCase(), senha = String(b.senha || "");
    const chave = (req.socket.remoteAddress || "") + "|" + email;
    if (bloqueado(chave)) return erro(res, 429, "Muitas tentativas. Aguarde alguns minutos.");
    const u = (await db.q("SELECT id, nome, email, senha_hash, sal FROM usuarios WHERE email=$1", [email])).rows[0];
    const ok = u && crypto.timingSafeEqual(Buffer.from(hashSenha(senha, u.sal), "hex"), Buffer.from(u.senha_hash, "hex"));
    if (!ok) { (tentativas.get(chave) || tentativas.set(chave, []).get(chave)).push(Date.now()); return erro(res, 401, "E-mail ou senha incorretos."); }
    tentativas.delete(chave);
    return enviar(res, 200, { token: await criarSessao(u.id), usuario: { id: u.id, nome: u.nome, email: u.email } });
  }

  if (metodo === "POST" && pathname === "/api/logout") {
    if (usuario) await db.q("DELETE FROM sessoes WHERE token=$1", [usuario.token]);
    return enviar(res, 200, { ok: true });
  }

  if (metodo === "GET" && pathname === "/api/eu") {
    if (!exigir()) return;
    const { perfil, temas } = await carregarPerfil(usuario.id);
    const nd = (await db.q("SELECT COUNT(*)::int n FROM diagnosticos WHERE usuario_id=$1", [usuario.id])).rows[0].n;
    return enviar(res, 200, { id: usuario.id, nome: usuario.nome, email: usuario.email, tem_perfil: !!perfil, perfil, temas, diagnosticos: nd });
  }

  if (metodo === "DELETE" && pathname === "/api/eu") {
    if (!exigir()) return;
    await db.q("DELETE FROM usuarios WHERE id=$1", [usuario.id]);
    return enviar(res, 200, { ok: true });
  }

  // pré-questionário
  if (metodo === "POST" && pathname === "/api/perfil") {
    if (!exigir()) return;
    const b = await lerJson(req);
    const v = (lista, x) => lista.includes(x) ? x : null;
    const situacao = v(C.SITUACOES, b.situacao), escolaridade = v(C.ESCOLARIDADES, b.escolaridade),
      objetivo = v(C.OBJETIVOS, b.objetivo), caminho = v(C.CAMINHOS, b.tipo_caminho), forma = v(C.FORMAS, b.forma_trabalho);
    const temas = Array.isArray(b.temas) ? b.temas.filter(t => C.TEMAS.some(x => x.chave === t)).slice(0, 10) : [];
    await db.q(
      `INSERT INTO perfil (usuario_id,situacao,escolaridade,objetivo,tipo_caminho,forma_trabalho,atualizado_em)
       VALUES ($1,$2,$3,$4,$5,$6,now())
       ON CONFLICT (usuario_id) DO UPDATE SET situacao=$2, escolaridade=$3, objetivo=$4, tipo_caminho=$5, forma_trabalho=$6, atualizado_em=now()`,
      [usuario.id, situacao, escolaridade, objetivo, caminho, forma]);
    await db.q("DELETE FROM perfil_interesse WHERE usuario_id=$1", [usuario.id]);
    for (const t of temas) await db.q("INSERT INTO perfil_interesse (usuario_id, tema) VALUES ($1,$2)", [usuario.id, t]);
    return enviar(res, 200, { ok: true });
  }

  if (metodo === "GET" && pathname === "/api/perguntas") {
    if (!exigir()) return;
    const { perfil } = await carregarPerfil(usuario.id);
    if (!perfil) return erro(res, 409, "Responda o pré-questionário antes do diagnóstico.");
    return enviar(res, 200, { perguntas: await montarPerguntas(usuario.id) });
  }

  if (metodo === "POST" && pathname === "/api/diagnostico") {
    if (!exigir()) return;
    const b = await lerJson(req);
    if (!Array.isArray(b.respostas) || !b.respostas.length || b.respostas.length > 60) return erro(res, 400, "Envie as respostas do diagnóstico.");
    const validas = new Set((await db.q("SELECT id FROM perguntas WHERE ativa")).rows.map(p => p.id));
    const notas = new Map();
    for (const r of b.respostas) {
      const id = Number(r.id), nota = Number(r.nota);
      if (!validas.has(id) || !Number.isInteger(nota) || nota < 1 || nota > 5) return erro(res, 400, "Resposta inválida.");
      notas.set(id, nota);
    }
    const { perfil } = await carregarPerfil(usuario.id);
    const resultado = await calcular(notas, perfil);
    resultado.id = await salvarDiagnostico(usuario.id, notas, resultado);
    resultado.salvo = true;
    return enviar(res, 200, resultado);
  }

  if (metodo === "GET" && pathname === "/api/painel") {
    if (!exigir()) return;
    return enviar(res, 200, await painel(usuario));
  }

  const mRota = /^\/api\/rota\/(\d+)$/.exec(pathname);
  if (metodo === "PATCH" && mRota) {
    if (!exigir()) return;
    const b = await lerJson(req), feita = !!b.concluida;
    const r = await db.q("UPDATE rota SET concluida=$1, concluida_em=$2 WHERE id=$3 AND usuario_id=$4",
      [feita, feita ? new Date() : null, Number(mRota[1]), usuario.id]);
    if (!r.rowCount) return erro(res, 404, "Etapa não encontrada.");
    return enviar(res, 200, { ok: true, concluida: feita });
  }

  // catálogo de áreas (para a página "explorar")
  if (metodo === "GET" && pathname === "/api/areas") {
    const eixos = (await db.q("SELECT id, nome, icone, descricao, destaque_regional FROM eixos ORDER BY nome")).rows;
    const carr = (await db.q("SELECT eixo_id, nome, exige_diploma, nivel, destaque_regional FROM carreiras ORDER BY nome")).rows;
    for (const e of eixos) e.carreiras = carr.filter(c => c.eixo_id === e.id);
    return enviar(res, 200, { eixos });
  }

  // estatísticas demográficas (levantamento) — dados agregados, sem identificar ninguém
  if (metodo === "GET" && pathname === "/api/estatisticas") {
    const grupo = async (col) => (await db.q(`SELECT COALESCE(${col},'nao_informado') k, COUNT(*)::int n FROM usuarios GROUP BY 1 ORDER BY n DESC`)).rows;
    const total = (await db.q("SELECT COUNT(*)::int n FROM usuarios")).rows[0].n;
    return enviar(res, 200, { total, por_sexo: await grupo("sexo"), por_cor: await grupo("cor_raca") });
  }

  return erro(res, 404, "Rota não encontrada.");
}

// ---------- arquivos do site ----------
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon" };
function estatico(req, res, pathname) {
  let alvo = path.normalize(path.join(PUBLICO, decodeURIComponent(pathname === "/" ? "/index.html" : pathname)));
  if (!alvo.startsWith(PUBLICO + path.sep)) return erro(res, 403, "Acesso negado.");
  fs.stat(alvo, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" }); return res.end("<h1>Página não encontrada</h1><p><a href='/'>Início</a></p>"); }
    res.writeHead(200, { "Content-Type": TIPOS[path.extname(alvo).toLowerCase()] || "application/octet-stream" });
    fs.createReadStream(alvo).pipe(res);
  });
}

http.createServer(async (req, res) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  try {
    const url = new URL(req.url, "http://localhost");
    if (url.pathname.startsWith("/api/")) await api(req, res, url);
    else if (req.method === "GET" || req.method === "HEAD") estatico(req, res, url.pathname);
    else erro(res, 405, "Método não permitido.");
  } catch (e) {
    if (e.message === "json" || e.message === "grande") erro(res, 400, "Dados inválidos.");
    else { console.error(e); if (!res.headersSent) erro(res, 500, "Erro interno do servidor."); }
  }
}).listen(C.PORTA, () => console.log("Meu Norte 2.0 rodando em http://localhost:" + C.PORTA));
