# DarkStudio

**As melhores coisas acontecem no escuro...**

O **DarkStudio** é um ambiente de desenvolvimento web focado em praticidade, personalização e produtividade. Com um editor baseado no Monaco Editor, ferramentas para execução de código, assistente de IA e um espaço de trabalho visual, o projeto reúne diferentes recursos de programação em uma única interface.
<p align="center">
  <a href="https://darkstudio-code.netlify.app/">
    <strong>Acessar o DarkStudio</strong>
  </a>
  ·
  <a href="https://darkstudio-code.netlify.app/help/index.html">
    Central de ajuda
  </a>
</p>


## Sobre o projeto

O DarkStudio foi desenvolvido para oferecer uma experiência de programação diretamente no navegador, com uma interface personalizável e ferramentas que facilitam o desenvolvimento, a visualização e a organização de código.

O projeto utiliza tecnologias web e integra o **Monaco Editor**, o mesmo editor que serve de base para o Visual Studio Code, além de disponibilizar recursos adicionais para personalização, execução de código, extensões e assistência por inteligência artificial.

## Funcionalidades

### Editor de código

- Editor baseado no Monaco Editor.
- Detecção automática da linguagem a partir do conteúdo digitado.
- Realce de sintaxe para diversas linguagens de programação.
- Numeração de linhas, minimapa e configurações visuais do editor.
- Interface responsiva para diferentes tamanhos de tela.

Entre as linguagens reconhecidas estão HTML, JavaScript, Python, Java, C, C++, C#, Kotlin, SQL, JSON e Batch, além de modos adicionais.

### Arquivos e execução

- Carregamento de arquivos locais compatíveis.
- Download do código com extensão apropriada.
- Integração com repositórios GitHub: navegação por arquivos e branches, abertura no Monaco Editor e envio de commits.
- Limpeza do conteúdo do editor.
- Execução de HTML e JavaScript em um ambiente isolado.
- Visualização de projetos HTML em um `iframe`.

O suporte à execução varia conforme a linguagem: o reconhecimento e o realce de sintaxe não significam que todas as linguagens possam ser compiladas ou executadas pelo DarkStudio.

### Extensões integradas

Além de Repositórios remotos, o DarkStudio inclui **DarkLens** (Git e histórico do repositório), **Serial Monitor** (portas seriais e ferramentas Arduino) e **Circuit Studio** (protótipos 2D de placas e conexões). As três ferramentas são extensões integradas, aparecem no catálogo de Extensões e têm seus controles em **Options**. Dependem do aplicativo Desktop para acessar os recursos nativos.

### Extensão Repositórios remotos

**Repositórios remotos** é uma extensão integrada, identificada como verificada pelo DarkStudio. Sua descrição e exemplos visuais ficam na página **Extensões**; a ativação e desativação são feitas em **Options**, enquanto essa aba estiver aberta. Quando ativada, permite conectar sua conta GitHub, navegar por repositórios e branches, abrir arquivos no Monaco Editor e enviar commits. O workspace local é preservado ao alternar entre os ambientes.

### NightCoder — assistente de IA

O **NightCoder** é o assistente integrado ao ambiente, projetado para ajudar com programação e outras dúvidas.

- Conversação diretamente na interface.
- Histórico de mensagens armazenado no navegador.
- Personalização das instruções de comportamento do assistente.
- Solicitações relacionadas ao código por meio do chat e da interface integrada.

O NightCoder utiliza um serviço externo de IA, portanto suas respostas dependem de conexão com a internet e da disponibilidade da integração.

### Mind Map — espaço de trabalho visual

O DarkStudio possui um espaço de trabalho inspirado em mapas mentais para organizar itens visualmente.

- Adição de itens ao espaço de trabalho.
- Criação de conexões entre os itens.
- Visualização de relações entre componentes.
- Limpeza do espaço de trabalho.

Esse recurso complementa o editor tradicional e ajuda a organizar elementos de um projeto em uma representação visual.

### Sistema de extensões

O DarkStudio permite importar extensões personalizadas em pastas de pacote. A página **Extensões** funciona como catálogo de descoberta, com descrições detalhadas e galerias de capturas; os controles de instalação, ativação, desativação e reinicialização ficam em **Options** durante a navegação nessa página.

- Instalação de extensões pela própria interface.
- Ativação e desativação individual.
- Personalização de partes da interface.
- API de comandos documentada para desenvolvedores de extensões.
- Execução em um `iframe` isolado, com permissões restritas.

O sistema foi projetado para limitar o acesso das extensões ao editor, ao seu conteúdo e ao armazenamento local do aplicativo. Ainda assim, revise o código de toda extensão antes de instalá-la.

Documentação: [API de extensões](https://github.com/LuizOlivrz/DarkStudio/blob/main/Extras/Extensions/API.md).

### Personalização da interface

Adapte o ambiente às suas preferências:

- Temas escuro, claro e Solarized.
- Seleção automática de tema.
- Paletas sazonais.
- Personalização das cores de destaque e das bordas.
- Imagem de fundo personalizada com controle de desfoque.
- Cores dinâmicas baseadas na imagem de fundo.
- Ajustes de interface e assinatura pessoal.

### Idiomas

A interface inclui suporte a:

- Português do Brasil (`pt-BR`)
- Inglês (`en-US`)
- Russo (`ru`)
- entre outras linguagens...

O idioma pode ser escolhido nas configurações, e o projeto também considera o idioma do navegador na seleção inicial.

### Painel dinâmico

A interface conta com um painel que apresenta informações contextuais, incluindo clima atual quando a localização é autorizada, tempo de atividade e mensagens auxiliares.

O clima depende da geolocalização do navegador e de um serviço externo de previsão meteorológica.

### Links e visualizações

O editor reconhece links e permite consultar conteúdo público por meio do Leitor de Links integrado.

---

## Tecnologias utilizadas

| Tecnologia        | Utilização                                     |
| ----------------- | ---------------------------------------------- |
| HTML5             | Estrutura da aplicação                         |
| CSS3              | Estilização, temas e responsividade            |
| JavaScript        | Lógica do editor e funcionalidades interativas |
| Monaco Editor     | Edição e realce de sintaxe                     |
| LocalStorage      | Persistência de preferências e dados locais    |
| Iframes           | Execução isolada de código e extensões         |
| API externa de IA | Funcionamento do NightCoder                    |

A aplicação é organizada como um projeto web estático, com arquivos HTML, CSS, JavaScript, recursos visuais e catálogos de idiomas.

## Como utilizar

### Versão online

Acesse diretamente:

**https://darkstudio-code.netlify.app/**

Não é necessário instalar um aplicativo para utilizar a versão hospedada. Algumas funcionalidades dependem de serviços externos ou das permissões concedidas no navegador.

### Executar localmente

O download do app esta disponivel no site oficial.

### Aplicativo desktop

O DarkStudio Desktop usa Electron e reutiliza a interface web da raiz do projeto.

Requisitos:

- Node.js 22.12.0 ou mais recente
- Windows, Linux ou macOS dependendo do pacote desejado

Na raiz do repositório:

```powershell
npm install
npm start
```

O `.npmrc` omite dependências instaladas automaticamente apenas como peers: o projeto não oferece o alvo Squirrel.Windows. Os alvos NSIS, MSI, portátil, Linux e macOS permanecem configurados.

Compilação:

| Comando | Resultado |
|---|---|
| `npm run dist:msi` | Instalador Windows `.msi` x64 |
| `npm run dist:win` | Instaladores NSIS, MSI e versão portátil |
| `npm run dist:linux` | Pacotes Linux |
| `npm run dist:mac` | Pacotes macOS |
| `npm run version:sync` | Sincroniza os metadados exigidos pelo Electron a partir de `Extras/Assets/version.json` |

Os arquivos gerados ficam em `dist/`.

No desktop, `Ctrl+K` seguido de `O` abre o seletor de pasta. A pasta selecionada fica conectada ao Workspace em tempo real: alterações feitas no editor são gravadas automaticamente no arquivo correspondente após uma breve espera.

## Estrutura do app

```text
DarkStudio/
├── index.html (html principal)
├── help/
│   └── Página de ajuda do app
└── Extras/
    ├── Assets/
    ├── assets/
    │   └── version.json (manifesto de versão)
    ├── settings/
    │   ├── settings.json (preferências)
    │   └── keys.json (atalhos)
    ├── Code/
    │   └── Código principal do app
    ├── Extensions/
    │   ├── API e ferramentas compartilhadas
    │   └── Community/
    │       └── propostas da comunidade
    ├── Monaco/
    │   └── Monaco Offline
    ├── Themes/
    │   └── Temas do monaco e do website
    └── languages/
        └── Folhas de idiomas
```

### Principais arquivos

- `index.html`: estrutura principal da interface.
- `Extras/Assets/version.json`: fonte única da versão oficial do app/site; a versão numérica do Electron é derivada automaticamente durante a inicialização e os builds.
- `Extras/Assets/version.json`: manifesto oficial de versão.
- `Extras/settings/settings.json`: modelo e formato das preferências editáveis do aplicativo. No Desktop empacotado, a cópia ativa fica em `userData/Extras/settings/` para permitir gravação sem modificar o ASAR; na Web, a cópia ativa usa o armazenamento privado de arquivos do navegador.
- `Extras/settings/keys.json`: modelo e formato dos atalhos. A cópia ativa acompanha o armazenamento de `settings.json`.
- `settings.json` e `keys.json` também podem ser abertos no Monaco Editor como abas especiais pelo botão **Abrir no editor** na seção de arquivos JSON das Configurações; eles não são adicionados à árvore do Workspace.
- `Extras/Code/config.js`: inicialização, idiomas, configuração e verificação de origem.
- `Extras/Code/main.js`: funcionalidades centrais do editor.
- `Extras/Code/monaco.js`: integração com o Monaco Editor e personalização dos temas.
- `Extras/Code/AI.js`: integração do assistente NightCoder.
- `Extras/Code/mindmap.js`: implementação do espaço de trabalho visual.
- `Extras/Code/extensions.js`: gerenciamento e execução isolada das extensões.
- `Extras/Code/dark.css`: estilos principais da interface.
- `Extras/Code/mobile.css`: estilos e ajustes para dispositivos móveis.
- `Extras/Extensions/API.md`: documentação técnica da API de extensões.
- `Extras/languages/`: arquivos de tradução.
- `Extras/Themes/`: arquivos de configuração de temas.

## Segurança e privacidade

Consulte a [Política de Privacidade](https://darkstudio-code.netlify.app/privacy) para entender o armazenamento local e o processamento realizado pelo NightCoder.

O DarkStudio combina funcionalidades locais com integrações externas.

- Preferências e determinados dados são armazenados no navegador.
- Recursos que consultam serviços externos exigem conexão com a internet.
- A execução de código e o sistema de extensões utilizam ambientes isolados.
- Extensões personalizadas devem ser revisadas antes da instalação.
- Credenciais de serviços externos não devem ser incluídas no código JavaScript entregue ao navegador.

Não utilize o assistente ou extensões com informações sensíveis sem antes avaliar como os dados são processados e transmitidos.

---

### Now Playing — mídia do sistema

No aplicativo desktop Electron, o DarkStudio pode exibir no canto inferior esquerdo a capa disponível, o título e o artista da mídia em reprodução em outros aplicativos. A leitura acontece no processo principal do Electron e usa as sessões de mídia publicadas pelo sistema operacional; não depende de uma extensão de navegador nem de uma integração específica com um serviço de streaming.

- **Windows 10 (build 17763+) e Windows 11:** usa as sessões GSMTC/SMTC do Windows e recebe título, artista e miniatura quando o aplicativo publica esses metadados. A dependência de leitura é opcional e exclusiva do Windows.
- **Linux:** consulta players que exponham MPRIS via `playerctl`; o utilitário precisa estar instalado. A capa depende de o player publicar uma URL de arte acessível.
- **macOS:** consulta Spotify e Música por AppleScript; o suporte inicial recupera título/artista/álbum, mas não obtém a capa do álbum.

A funcionalidade fica restrita ao aplicativo desktop. Aplicativos que não publicam metadados na interface de mídia do sistema não podem ser detectados por esse recurso.

## Desenvolvedor

Desenvolvido por **Luiz.Olivrz**.

- **Website:** https://darkstudio-code.netlify.app/
- **GitHub:** https://github.com/LuizOlivrz
