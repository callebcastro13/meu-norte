📖 Meu Norte: Guia de Carreira para Jovens e Adultos
 Meu Norte é uma plataforma web de orientação profissional que tem como objetivo auxiliar jovens e adultos a compreenderem seu perfil de competências e a identificarem possibilidades para o desenvolvimento de sua trajetória profissional. A plataforma é voltada ao público a partir dos 16 anos; adolescentes de 16 e 17 anos precisam da autorização de seus responsáveis, conforme a LGPD e o ECA.

🎥 Vídeo de Apresentação do Projeto

📌 Assista ao vídeo oficial de apresentação do Meu Norte: 👉 https://youtu.be/1uilcsrHROA

# **Tela Inicial**

<img width="969" height="1600" alt="tela inicial" src="https://github.com/user-attachments/assets/cb81ffc0-0449-4899-920e-4ba9f72d5b7b" />



# Tela de Login e Tela de Cadastro
<img width="1600" height="1597" alt="tela de login" src="https://github.com/user-attachments/assets/a43433df-21d0-4903-906c-3de83078bbca" />

<img width="1600" height="1125" alt="tela de cadastro" src="https://github.com/user-attachments/assets/f417bdbe-3136-4ab5-8d62-39668cbebfa9" />



# Portal Principal e Menu de Navegação

<img width="1600" height="1125" alt="barra de navega" src="https://github.com/user-attachments/assets/6a372304-9efe-48a2-8aca-77eafdbff3e1" />


# 🚀 Funcionalidades

✅ Cadastrar e gerenciar perfil
✅ Realizar diagnóstico de competências (Hard e Soft Skills)
✅ Analisar aderência a áreas e profissões
✅ Mapear lacunas de competências
✅ Gerar uma Rota de Desenvolvimento personalizada
✅ Acompanhar a evolução em um painel (dashboard)

# 🧩 Estrutura do Projeto

Meu_Norte2.0/
├── servidor.js          # Servidor Node.js e rotas da API REST
├── db.js                # Conexão com o PostgreSQL
├── config.js            # Constantes e configurações do pré-questionário
├── package.json
├── .env                 # Variáveis de ambiente (NÃO vai para o GitHub)
├── banco/
│   ├── esquema.sql      # Criação das tabelas
│   └── seed.sql         # Dados: 22 áreas, 146 profissões, 90 perguntas
└── publico/             # Front-end servido estaticamente
    ├── index.html       # Tela inicial
    ├── entrar.html      # Login e cadastro
    ├── pre.html         # Pré-questionário
    ├── diagnostico.html # Diagnóstico
    ├── dashboard.html   # Painel (Meu Norte)
    ├── estilo.css       # Estilos principais
    ├── visual.css       # Estilos das telas iniciais
    ├── temas.css        # Temas das telas internas
    ├── app.js           # Scripts e consumo da API
    └── imagens/         # Logo e ilustrações regionais
    
# 🛠 Tecnologias Utilizadas

| Tecnologia | Finalidade no projeto |
| :--- | :--- |
| **HTML5** | Estruturação das páginas e formulários |
| **CSS3** | Estilização, layout, responsividade e efeitos (glassmorphism) |
| **JavaScript** (vanilla) | Interatividade e consumo da API |
| **SVG** | Gráficos do painel de acompanhamento |
| **Node.js** | Servidor back-end e API REST própria |
| **PostgreSQL (Neon)** | Banco de dados relacional na nuvem |
| **Render** | Hospedagem e publicação do site na internet |
| **Git / GitHub** | Versionamento e hospedagem do código |
| **VSCodroid** | Edição de código (desenvolvimento em tablet Android) |

# ⚙ Pré-requisitos

* Navegador web atualizado (Chrome, Edge, Firefox etc.)
* **Node.js** 20.6 ou superior
* Um banco de dados **PostgreSQL** (recomendado: **Neon**, gratuito)

# ⚙ Configuração

1. Certifique-se de ter o **Node.js** instalado para executar o servidor back-end e a API REST, e rode `npm install` para instalar as dependências.
2. Crie um banco de dados **PostgreSQL** (ex.: **Neon**), copie a *string de conexão* e coloque no arquivo `.env`, na variável `DATABASE_URL` (use o `.env.example` como modelo). O `.env` não é enviado ao GitHub.
3. No editor SQL do banco, rode `banco/esquema.sql` (cria as tabelas) e `banco/seed.sql` (insere as afirmações, os pesos das competências e o catálogo de 22 áreas e 146 profissões). O **PostgreSQL** armazena as afirmações, os pesos das competências e o histórico de diagnósticos.

# 🔍 Como Executar o Projeto

## Opção 1: Acessar online (já publicado)

O Meu Norte está no ar e pode ser usado direto no navegador:

👉 **https://meu-norte-hv84.onrender.com**

> No plano gratuito, o primeiro acesso após um período parado pode levar alguns segundos para carregar.

## Opção 2: Rodar localmente

```bash
# Clone o repositório
git clone https://github.com/callebcastro13/meu-norte.git

# Entre na pasta do projeto
cd meu-norte

# Instale as dependências
npm install

# Inicie o servidor (API REST + PostgreSQL)
node --env-file=.env servidor.js
```

Acesse `http://localhost:8080` no navegador.

# 📋 Funcionalidades Detalhadas

### Perfil e Acesso
* Cadastro e gerenciamento de perfil (situação, escolaridade, objetivos e interesses)
* Login e cadastro com senha criptografada (**scrypt**) e sessão por **token (Bearer)**
* Adolescentes de 16 e 17 anos precisam de autorização do responsável (ECA/LGPD); cor/raça é opcional e usada apenas em estatísticas gerais

### Diagnóstico de Competências (Hard Skills & Soft Skills)
* Pré-questionário que personaliza o diagnóstico de acordo com o perfil do usuário
* Questionário adaptativo que seleciona até **16 afirmações** de um banco de **90 questões**, priorizando as dimensões do perfil
* Avaliação em escala de **1 a 5** em **30 dimensões** (Hard Skills, Soft Skills e Interesses)
* Cálculo automático de aderência a **22 áreas do conhecimento** e **146 profissões**, a partir de pesos específicos

### Mapeamento de Lacunas e Rota de Desenvolvimento
* Identificação das competências de menor pontuação
* Geração de uma **Rota de Desenvolvimento** personalizada, focada nas competências a desenvolver
* Caráter orientativo e não determinístico, permitindo ao usuário escolher quais metas deseja assumir

### Dashboard de Evolução
* Visualização dos resultados por meio de gráficos leves desenhados em **SVG**
* Histórico dos diagnósticos realizados para acompanhamento contínuo
* Interface responsiva, adaptada para celulares e computadores

# 👥 Equipe

Projeto desenvolvido por:

* **Calleb dos Santos Castro**
* **Vinícius Eduardo Evangelista da Cruz**
* **Vitor Bernardo Lima Rodrigues**

**Orientação:** Prof.ª Luana Magalhães Leal
**Instituição / Curso:** _a preencher_
**Ano:** 2026
