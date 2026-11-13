// Pré-questionário e constantes do Meu Norte 2.0
module.exports = {
  PORTA: Number(process.env.PORT || process.env.PORTA || 8080),
  SESSAO_DIAS: 30,
  MAX_PERGUNTAS: 16,     // teto de afirmações no diagnóstico (fica curto)
  CORTE_ROTA: 60,        // competências <= 60% entram na Rota
  LIMITE_ROTA: 6,
  // Temas de interesse = dimensões do tipo "Interesse"
  TEMAS: [
    { chave: "cuidar",      rotulo: "Cuidar de pessoas",       dim: "Cuidar de pessoas" },
    { chave: "tecnologia",  rotulo: "Tecnologia",              dim: "Tecnologia" },
    { chave: "numeros",     rotulo: "Números e análise",       dim: "Números e análise" },
    { chave: "arte",        rotulo: "Criatividade e arte",     dim: "Criatividade e arte" },
    { chave: "maos",        rotulo: "Trabalhar com as mãos",   dim: "Trabalhar com as mãos" },
    { chave: "natureza",    rotulo: "Natureza e animais",      dim: "Natureza e animais" },
    { chave: "negocios",    rotulo: "Negócios e vendas",       dim: "Negócios e vendas" },
    { chave: "ensinar",     rotulo: "Ensinar e orientar",      dim: "Ensinar e orientar" },
    { chave: "seguranca",   rotulo: "Segurança e proteção",    dim: "Segurança e proteção" },
    { chave: "atendimento", rotulo: "Atendimento ao público",  dim: "Atendimento ao público" }
  ],
  // Opções válidas do pré-questionário (validação no servidor)
  SITUACOES: ["estudando_medio","estudando_faculdade","trabalhando","desempregado","aposentado","nem_nem"],
  ESCOLARIDADES: ["fundamental","medio_curso","medio_completo","tecnico","superior_curso","superior_completo"],
  OBJETIVOS: ["descobrir","primeiro_emprego","mudar_carreira","entrar_rapido","qualificar","renda_extra"],
  CAMINHOS: ["faculdade","tecnico","pratico","tanto_faz"],
  FORMAS: ["escritorio","ar_livre","movimento","casa","publico","sozinho"],
  SEXOS: ["feminino","masculino","outro","nao_informado"],
  CORES: ["branca","preta","parda","amarela","indigena","nao_informado"]
};
