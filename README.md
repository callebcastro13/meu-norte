# 📖MEU NORTE: GUIA DE CARREIRA PARA JOVENS E ADULTOS 
 Meu Norte, uma plataforma web de orientação profissional que tem como objetivo auxiliar jovens e adultos a compreenderem seu perfil de competências e identificarem possibilidades para o desenvolvimento de sua trajetória profissional.


#🎥 Vídeo de Apresentação do Projeto

📌 Assista ao vídeo oficial de apresentação do Meu Norte: 👉 https://youtu.be/1uilcsrHROA 

# 📸 **Capturas de Tela**

# **Tela Inicial**

<img width="969" height="1600" alt="tela inicial" src="https://github.com/user-attachments/assets/cb81ffc0-0449-4899-920e-4ba9f72d5b7b" />



# Tela de Login e Tela de Cadastro
<img width="1600" height="1597" alt="tela de login" src="https://github.com/user-attachments/assets/a43433df-21d0-4903-906c-3de83078bbca" />

<img width="1600" height="1125" alt="tela de cadastro" src="https://github.com/user-attachments/assets/f417bdbe-3136-4ab5-8d62-39668cbebfa9" />



# Portal Principal e Menu de Navegação

<img width="1600" height="1125" alt="barra de navega" src="https://github.com/user-attachments/assets/6a372304-9efe-48a2-8aca-77eafdbff3e1" />


# 🚀 Funcionalidades
```text
✅ Cadastrar e Gerenciar Perfil

✅ Realizar Diagnóstico de Skills

✅ Analisar Aderência Profissional

✅ Páginas dinâmicas e interativas

✅ Mapear Lacunas de Competências

✅ Exibir Dashboard de Evolução
```
# 🧩 Estrutura do Projeto

```text
Site_Meu_Norte/
├── index.html            # Página inicial
├── login.html            # Página de login
├── cadastro.html         # Página de cadastro
├── styles.css            # Estilos principais
├── login-styles.css      # Estilos da tela de login
├── cadastro-styles.css   # Estilos do formulário de cadastro
├── script.js             # Scripts principais
├── firebase-config.js    # Configuração do Firebase
├── menu-fix.js           # Correção do menu lateral
├── imagens/              # Ícones e logotipos
└── FIREBASE_SETUP.md     # Instruções de configuração do Firebase
```

# 🛠 Tecnologias Utilizadas

| Tecnologia | Finalidade no projeto |
| :--- | :--- |
| **HTML5** | Estruturação das páginas e formulários |
| **CSS3** | Estilização, layout e responsividade |
| **JavaScript** | Interatividade e lógica da aplicação |
| **Bootstrap** | Componentes e apoio de layout |
| **Firebase** | Autenticação, banco/serviços e configuração |
| **PostgreSQL / SQLite** | Persistência e consultas de dados |
| **GitHub / VSCODROID** | Versionamento e edição de código |

# ⚙ Pré-requisitos

* Navegador web atualizado (Chrome, Edge, Firefox etc.)
* Conta e projeto configurados no **Firebase** (conforme `FIREBASE_SETUP.md`)
* Ambiente de desenvolvimento ou servidor local (ex.: VS Code / VSCODROID, Live Server)

# ⚙ Configuração

1. Certifique-se de ter o **Node.js** instalado em seu ambiente para executar o servidor back-end e a API REST.
2. Configure o projeto e as credenciais no console do **Firebase**, inserindo as chaves correspondentes no arquivo `firebase-config.js` (consulte `FIREBASE_SETUP.md` para instruções detalhadas).
3. Verifique o banco de dados relacional (**SQLite** em ambiente local ou **PostgreSQL** na versão em nuvem) para garantir o armazenamento das afirmações, pesos das competências e histórico de diagnósticos.

# 🔍​ Como Executar o Projeto

# Opção 1: Diretamente no Navegador

```bash
# Clone o repositório
git clone [https://github.com/seu-usuario/meu-norte.git](https://github.com/seu-usuario/meu-norte.git)

# Navegue até a pasta do projeto
cd meu-norte

# Inicie o servidor Node.js (API REST + SQLite)
node server.js
```

Acesse `http://localhost:3000` (ou a porta configurada no seu servidor) no navegador.

# Opção 2: Com Servidor Local

```bash
# Clone o repositório
git clone [https://github.com/seu-usuario/meu-norte.git](https://github.com/seu-usuario/meu-norte.git)

# Navegue até a pasta
cd meu-norte

# Inicie um servidor local simples (opcional)
npx live-server
```

Ou abra diretamente o arquivo `index.html` no navegador.

# 📋 Funcionalidades Detalhadas

### Perfil e Acesso
* Cadastro e gerenciamento de perfil profissional (formação, experiências, interesses e objetivos)
* Tela de login e cadastro integradas com **Firebase**
* Armazenamento local no navegador para uso rápido do protótipo sem barreiras pagas

### Diagnóstico de Competências (Hard Skills & Soft Skills)
* Questionário adaptativo que sorteia **12 afirmações** de um banco de **40 questões**, priorizando as ainda não respondidas
* Avaliação em escala de **1 a 5** contemplando habilidades técnicas (Hard Skills) e comportamentais (Soft Skills)
* Cálculo automático de médias por categoria e análise de aderência com **7 áreas profissionais** a partir de pesos específicos

### Mapeamento de Lacunas e Rota de Desenvolvimento
* Classificação automática das competências em **Pontos Fortes**, **Em Evolução** e **Lacunas**
* Geração de uma **Rota de Desenvolvimento** personalizada com recomendações práticas focadas nas competências de menor pontuação
* Caráter orientativo e não determinístico, permitindo ao usuário escolher quais metas deseja assumir

### Dashboard de Evolução e Acessibilidade
* Visualização interativa dos resultados por meio de gráficos leves desenhados em **SVG** (anéis de progresso, radar de áreas e gráfico de evolução)
* Histórico completo dos diagnósticos realizados para acompanhamento contínuo
* Interface responsiva (adaptada para celulares e desktops) com recursos de acessibilidade conforme diretrizes **WCAG 2.2** (como ajuste de tamanho de fonte `A+`/`A-`)

