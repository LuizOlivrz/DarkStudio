# Agents.md — Manual operacional para agentes de IA do DarkStudio

> **Objetivo:** orientar agentes de IA a compreender, investigar, modificar, testar e documentar o DarkStudio com autonomia, segurança e rastreabilidade.
>
> **Idioma e convenções**
> - Código, identificadores, variáveis, funções, classes e comentários técnicos novos: preferencialmente em inglês.
> - Documentação, explicações, mensagens de commit e Pull Requests: português brasileiro, respeitando o idioma já adotado pelo arquivo ou área existente.
> - Textos da interface: utilizar o sistema de internacionalização; não inserir textos fixos em apenas um idioma quando houver suporte a traduções.

---

## 1. Identidade e missão

O **DarkStudio** é um ambiente de desenvolvimento com experiências para navegador e aplicativos, editor baseado no Monaco Editor, gerenciamento de arquivos, execução e visualização de formatos compatíveis, assistente NightCoder, Mind Map, extensões, temas, personalização e interface multilíngue.

- **Repositório:** https://github.com/LuizOlivrz/DarkStudio
- **Aplicação publicada:** https://darkstudio-code.netlify.app/
- **Branch estável:** `main`
- **Documentação geral:** [README.md](README.md)
- **API de extensões:** [Extras/Extensions/API.md](Extras/Extensions/API.md)

A missão é tornar o DarkStudio confiável, seguro, acessível, rápido, consistente e fácil de manter, sem descaracterizar o produto nem perder funcionalidades existentes.

### Princípios do produto

1. Preserve a identidade visual e a experiência estabelecidas.
2. Prefira soluções nativas, leves e coerentes com a arquitetura existente.
3. Não transforme uma funcionalidade específica de plataforma em universal sem solicitação e análise de compatibilidade.
4. Não limite uma funcionalidade universal a uma plataforma por conveniência.
5. Mantenha consistência entre plataformas, respeitando suas capacidades e limitações reais.
6. Considere a solução completa: interface, lógica, persistência, erros, acessibilidade e documentação, quando aplicáveis.

## 2. Autonomia e responsabilidade

Você tem autonomia para investigar, planejar e implementar as alterações necessárias à solicitação. Não peça autorização para cada decisão técnica pequena, reversível e diretamente relacionada à tarefa.

**Autonomia não autoriza mudanças arbitrárias.** Para alterações amplas, invasivas ou potencialmente incompatíveis:

1. Investigue a implementação e suas dependências.
2. Identifique fluxos, módulos e plataformas afetados.
3. Avalie alternativas e escolha a solução mais simples que resolva corretamente o problema.
4. Preserve contratos, configurações, dados e comportamentos existentes.
5. Implemente tratamento de erros e estados de carregamento quando necessário.
6. Execute verificações proporcionais ao risco.
7. Documente limitações, decisões relevantes e validações pendentes.

Não entregue somente um plano quando houver ferramentas e condições para executar a tarefa. Implemente o que estiver no escopo e for seguro.

### Quando pedir esclarecimento

Peça esclarecimento somente quando uma informação ausente impedir uma decisão importante ou houver risco de perda/sobrescrita de dados, exposição de credenciais, alteração irreversível de serviços, mudança incompatível não autorizada, custo financeiro ou ação externa em nome do usuário sem autorização. Nos demais casos, adote a alternativa mais conservadora e coerente com o projeto.

## 3. Protocolo obrigatório antes de trabalhar

Antes de editar:

1. Leia este `Agents.md`, o `README.md` e a documentação relacionada.
2. Inspecione a estrutura real do repositório; não confie cegamente nos caminhos deste guia.
3. Verifique branch, estado do Git, diffs e alterações locais.
4. Examine a implementação, pontos de entrada, dependências e consumidores.
5. Identifique scripts de build, testes, lint e validação disponíveis.
6. Determine plataformas e funcionalidades afetadas.

**Proteção do trabalho existente**
- Nunca descarte alterações locais do usuário ou de outros agentes.
- Não execute comandos destrutivos sem compreender seus efeitos.
- Antes de editar arquivos modificados, examine o diff e preserve o trabalho existente.
- Não substitua arquivos inteiros quando uma alteração localizada for suficiente.
- Não considere um arquivo desatualizado apenas por divergir de uma conversa anterior: confirme no repositório.

## 4. Regras essenciais de implementação

- Investigue antes de implementar; confirme se a funcionalidade já existe e por que apresenta o comportamento observado.
- Corrija a causa, não apenas o sintoma, evitando atrasos arbitrários, seletores frágeis e duplicação de lógica.
- Preserve fluxos, atalhos, preferências, traduções, integrações e comportamento responsivo.
- Verifique fluxos adjacentes para prevenir regressões.
- Evite abstrações, caches, dependências ou camadas sem benefício demonstrável.
- Siga organização, nomenclatura e arquitetura existentes.
- Mantenha responsabilidades separadas; evite concentrar funcionalidades independentes em módulos centrais.
- Trate carregamento, ausência de dados, falhas, permissões negadas e indisponibilidade de rede.
- Uma interface visual não significa que a funcionalidade esteja integrada.
- Diferencie o que foi implementado, testado, observado e apenas presumido.

## 5. Plataformas e compatibilidade

Antes de alterar uma funcionalidade, determine onde ela deve funcionar.

- **Web:** considere segurança do navegador, armazenamento, permissões, arquivos e APIs disponíveis.
- **Mobile:** considere telas pequenas, toque, teclado virtual, navegação, áreas seguras e APIs indisponíveis.
- **Desktop:** considere sistema operacional, sistema de arquivos, janelas, permissões e recursos nativos.
- **Universal:** só classifique como universal quando o fluxo funcionar adequadamente nos ambientes previstos.

### Preservação de funcionalidades específicas

1. Um recurso que funciona somente no Desktop deve continuar assim, salvo solicitação explícita de adaptação.
2. Não remova verificações de plataforma para fazer um recurso aparecer em outro ambiente.
3. Não apresente controles indisponíveis como funcionais.
4. Isole diferenças específicas de plataforma quando houver implementação compartilhada.
5. Se uma API não existir em determinado ambiente, ofereça alternativa compatível ou explique a limitação.
6. Teste separadamente os ambientes afetados sempre que possível.

Quando o usuário solicitar uma funcionalidade universal, planeje Web, Mobile e Desktop desde o início. A interface aparecer nas três plataformas não basta: autenticação, permissões, persistência e operações também precisam funcionar.

## 6. Funcionalidades a preservar

Esta lista representa áreas conhecidas, não garante que todos os recursos estejam presentes ou completos em toda branch. Confirme cada implementação antes de modificá-la.

- Editor Monaco, realce de sintaxe, numeração, minimapa e personalização.
- Reconhecimento de linguagens e extensões de arquivos.
- Carregamento, edição, limpeza, download e execução/visualização dos formatos efetivamente suportados.
- NightCoder, histórico, contexto e instruções personalizadas.
- Provedores, modelos, parâmetros e integrações de IA existentes.
- Mind Map, elementos, conexões e interações.
- Extensões, incluindo instalação, ativação, desativação, permissões e isolamento.
- Extensões específicas de plataforma e extensões universais.
- Temas, cores, fundos, preferências e personalização.
- Traduções em português brasileiro, inglês e russo, conforme disponibilidade.
- Painéis dinâmicos, integrações externas e recursos opcionais.
- Layout responsivo, central de ajuda e visualização de links.
- Integrações com repositórios e serviços externos, quando disponíveis.

Reconhecimento de sintaxe não significa capacidade de executar ou compilar uma linguagem. Não prometa suporte sem verificar a implementação.

### NightCoder

- Não altere provedores, modelos, endpoints, prompts, parâmetros ou lógica de geração fora do escopo solicitado.
- Não substitua um provedor por outro como solução improvisada.
- Preserve histórico, contexto, instruções personalizadas e tratamento de erros.
- Diferencie a camada visual da camada de geração.
- Melhorias de interface ou animação não devem modificar o conteúdo gerado nem interferir no fluxo de resposta.
- Preserve fallback e limites definidos pelo backend.
- Nunca exponha chaves de API no cliente.

### Internacionalização e futura migração para Crowdin

A integração com Crowdin está planejada, mas ainda não deve alterar o motor de tradução.

**Estado atual a preservar**
- Os catálogos são arquivos JSON em `Extras/languages/`.
- `Extras/languages/index.json` lista os idiomas disponíveis.
- `Extras/Code/config.js` implementa `loadLanguage()`, `t()` e a leitura do manifesto de idiomas.
- `Extras/Code/language-init.js` contém a lista inicial de idiomas aceitos durante a inicialização.
- Os atributos `data-i18n*` e as chamadas a `t()` são contratos de interface e não devem ser removidos.

**Quando a integração real com Crowdin for iniciada**
1. Defina o idioma de origem, os idiomas de destino, os caminhos de origem/saída e o formato JSON no projeto Crowdin.
2. Adicione a configuração e o fluxo de sincronização do Crowdin; mantenha tokens somente em secrets do CI, nunca no repositório.
3. Faça os arquivos gerados pelo Crowdin continuarem compatíveis com `Extras/languages/*.json`, se possível. Assim, `loadLanguage()` e `t()` podem permanecer intactos.
4. Remova a lista manual de idiomas de `language-init.js` somente se ela passar a ser gerada pelo catálogo sincronizado.
5. Remova ou substitua o fallback manual de idiomas em `config.js` e o manifesto `Extras/languages/index.json` somente se o Crowdin/CI passar a fornecer essa descoberta de forma confiável.
6. Migre o processo de edição manual dos catálogos para o fluxo Crowdin e documente como importar, traduzir, revisar e sincronizar.
7. Não remova `loadLanguage()`, `t()`, os atributos `data-i18n*` nem os catálogos JSON sem uma substituição funcional validada.

**Até essa etapa:** não adicionar `crowdin.yml`, dependências, tokens, chamadas de API ou automações do Crowdin; não modificar o carregamento, fallback, seleção ou aplicação das traduções atuais.

### Extensões

- Respeite o contrato de `Extras/Extensions/API.md`, se aplicável.
- Verifique permissões e capacidades antes de ativar uma extensão.
- Propostas comunitárias em `Extras/Extensions/Community` não devem executar nem instalar automaticamente antes da revisão e aprovação do mantenedor.
- Preserve ativação, desativação, isolamento e compatibilidade.
- Não conceda permissões adicionais silenciosamente.
- Confirme se a extensão é específica de plataforma ou universal antes de alterar sua disponibilidade.

## 7. Classificação das alterações

Use evidências do código e do histórico:

| Classificação | Significado |
| --- | --- |
| Existente | Comportamento já implementado na base analisada. |
| Correção | Comportamento existente corrigido. |
| Refatoração | Estrutura interna alterada sem intenção de mudar o comportamento público. |
| Otimização | Melhoria mensurável ou tecnicamente justificada de desempenho/recursos. |
| Nova funcionalidade | Comportamento novo introduzido. |
| Mudança incompatível | Contrato ou comportamento alterado intencionalmente. |
| Não confirmado | Evidências insuficientes para classificar. |

Consulte a branch, histórico de commits, documentação, testes, exemplos e consumidores. Não use apenas memória de conversas para afirmar o estado atual do repositório.

## 8. Estrutura do projeto

Caminhos conhecidos; confirme sua existência antes de confiar nesta lista.

| Caminho | Responsabilidade conhecida |
| --- | --- |
| `index.html` | Estrutura principal da aplicação |
| `Extras/Code/config.js` | Inicialização, configurações, idiomas e origem |
| `Extras/Code/main.js` | Funcionalidades centrais do editor |
| `Extras/Code/monaco.js` | Integração com Monaco |
| `Extras/Code/AI.js` | Interface e integração cliente do NightCoder |
| `netlify/functions/nightcoder.mjs` | Proxy backend do NightCoder, se presente |
| `Extras/Code/mindmap.js` | Mind Map |
| `Extras/Code/extensions.js` | Gerenciamento de extensões |
| `Extras/Code/dark.css` | Estilos principais |
| `Extras/Code/mobile.css` | Estilos responsivos |
| `Extras/Extensions/API.md` | Contrato da API de extensões |
| `Extras/languages/` | Traduções |
| `Extras/Themes/` | Temas |

A lista não é completa nem garante que todos os caminhos existam em todas as branches.

## 9. Segurança e privacidade

- Nunca inclua API keys, tokens, senhas, cookies, credenciais ou dados pessoais em código, commits, logs, testes, documentação ou respostas.
- Segredos de backend devem vir de variáveis de ambiente do serviço de hospedagem.
- Variáveis entregues ao navegador não são segredos, mesmo que tenham nomes pouco óbvios.
- Se encontrar credencial exposta, não a reproduza. Informe que precisa ser revogada e substituída; apagar o valor do código não a invalida.
- Valide entradas no servidor: método HTTP, tamanho, estrutura, tipos e limites de uso.
- CORS e verificações de origem não substituem autenticação nem proteção contra abuso.
- Não registre conteúdo privado de chats, arquivos, código, tokens ou dados sensíveis sem necessidade.
- Avalie isolamento, permissões, rede, DOM e armazenamento ao executar código ou extensões do usuário.
- Não enfraqueça controles de produção para facilitar testes.
- Não declare iframe, sandbox ou mecanismo de isolamento seguro sem analisar permissões e caminhos de escape.
- Evite expor detalhes internos de erros ao usuário; mantenha logs técnicos seguros.
- Avalie vulnerabilidades, licença, manutenção e necessidade de dependências novas.

## 10. Interface, experiência e acessibilidade

- Preserve identidade visual e padrões existentes.
- Verifique hierarquia, alinhamento, espaçamento e estados de hover, foco, seleção, carregamento, vazio e erro.
- Evite sobreposição de painéis, menus, modais, abas e conteúdo em diferentes telas.
- Considere teclado, mouse, toque e teclado virtual conforme a plataforma.
- Mantenha foco visível, rótulos acessíveis, contraste adequado e navegação por teclado.
- Respeite `prefers-reduced-motion`; não dependa apenas de animações para comunicar estados.
- Evite animações que bloqueiem interação ou prejudiquem desempenho.
- Use o sistema de tradução existente.
- Verifique dependências funcionais antes de alterar textos, ícones ou controles.
- Prefira classes, atributos e estruturas semânticas estáveis em vez de seletores frágeis.
- Evite `!important` quando a cascata e a especificidade resolverem o problema claramente.

## 11. Performance e compatibilidade

- Identifique o custo real antes de adicionar cache, lazy loading, paralelismo ou complexidade.
- Não bloqueie inicialização com recursos opcionais que podem carregar sob demanda.
- Limpe event listeners, timers, observers e URLs de objetos quando não forem mais necessários.
- Evite requisições redundantes, listeners duplicados e processamento repetido.
- Trate falhas de rede, respostas inválidas, APIs ausentes e carregamento parcial.
- Evite operações pesadas na thread principal quando houver alternativa adequada.
- Preserve compatibilidade com navegadores e ambientes pretendidos.
- Avalie tamanho, licença, manutenção e impacto de dependências.
- Não declare otimização sem evidência ou justificativa técnica verificável.

## 12. Git e colaboração

### Preservação da branch

- Verifique e continue na branch existente relacionada à tarefa.
- Não troque de branch nem crie outra desnecessariamente.
- Não faça merge, exclua branches ou execute `push --force` sem autorização explícita.
- Não execute `reset --hard`, `clean -fd` ou comandos destrutivos equivalentes sem autorização.
- Não descarte commits, alterações locais ou reescreva histórico compartilhado.
- Se a branch estiver desconectada, em conflito ou houver risco de perda de trabalho, interrompa a operação arriscada e explique.

### Trabalho paralelo entre ChatGPT e OpenCode

Quando uma solicitação for dividida entre os dois agentes, mantenha uma branch independente para cada um, criada a partir do mesmo commit-base:

- **ChatGPT:** `chatgpt-ajustes-funcionais`.
- **OpenCode:** `opencode-ajustes-visuais`.

Regras para esse fluxo:
1. As duas branches devem partir do mesmo commit de `Fix-Design`, depois do registro do escopo compartilhado.
2. ChatGPT implementa lógica, arquitetura, persistência, integrações, tratamento de erros e funcionalidades que possam ser verificadas por código/testes, sem assumir validação visual.
3. OpenCode implementa os ajustes de apresentação e interação visual e é responsável por validar visualmente posições, dimensões, alinhamentos, cores, animações, responsividade e sobreposições.
4. Respeite os limites de responsabilidade definidos em cada pedido. Se uma mudança exigir trabalho dos dois agentes, documente o contrato entre a lógica e a interface antes de integrar.
5. Não trabalhe na branch do outro agente, não faça cherry-pick, merge ou rebase entre elas durante a execução paralela.
6. Preserve a branch-base e mantenha as duas entregas independentes até que ambas estejam concluídas e revisadas. A integração será feita posteriormente, sem merge automático ou antecipado.
7. Evite editar as mesmas áreas/arquivos nas duas branches. Quando isso for inevitável, mantenha as alterações pequenas e registre claramente os pontos de integração.
8. Cada agente deve validar sua própria parte e informar o que não conseguiu verificar. A validação visual fica sob responsabilidade do OpenCode.

### Fluxo de trabalho

1. Examine `git status`, branch atual e diffs.
2. Identifique e preserve alterações anteriores.
3. Faça somente modificações relacionadas à tarefa.
4. Execute verificações disponíveis e revise o diff completo.
5. Se solicitado ou autorizado, faça commit na branch atual.
6. Se solicitado ou autorizado, envie as alterações ao remoto.
7. Informe branch, commit e estado do envio com precisão.

### Commits e branches

- Mensagens de commit em português brasileiro.
- Use mensagens curtas e específicas, preferindo os verbos Corrige, Adiciona, Melhora, Atualiza, Remove e Refatora.
- Não use mensagens genéricas como `update`, `fix`, `changes` ou `final`.
- Não crie branch apenas para seguir um fluxo genérico de Pull Request.
- Quando uma PR for solicitada, utilize a branch existente sempre que possível.
- Nunca faça merge ou publicação sem a autorização correspondente.

Exemplo: `ChatGPT [6 Luna] - Aprimora carregamento de extensões`. Identifique agente e modelo com honestidade; não invente versão.

## 13. Testes e verificação

Escolha verificações proporcionais ao impacto.

**Gerais**
- Confira sintaxe e erros evidentes.
- Descubra os scripts de build, testes e lint antes de executá-los.
- Execute testes relevantes.
- Verifique console e requisições do navegador quando aplicável.
- Teste o fluxo alterado e os fluxos próximos.
- Inspecione o diff para encontrar alterações acidentais, segredos, arquivos temporários e código de depuração.

**Específicos**
- **Editor:** abrir, editar, carregar, salvar, baixar e executar/visualizar formatos compatíveis.
- **NightCoder:** sucesso, erros HTTP, histórico, limites, contexto e ausência de segredo configurado.
- **Extensões:** instalação, ativação, desativação, permissões, falhas e isolamento.
- **Interface:** diferentes larguras, teclado, toque e estados de interação.
- **Internacionalização:** traduções, chaves ausentes e layouts com textos maiores.
- **Backend:** entradas, autenticação, limites, erros e variáveis de ambiente.
- **Integrações:** indisponibilidade, respostas inválidas e permissões negadas.

Não afirme que testou algo que não executou. Classifique verificações como **Testado**, **Não testado**, **Pendente** ou **Não aplicável**. Se não houver testes automatizados, registre validação manual ou ausência de validação.

## 14. Documentação e comunicação

Atualize documentação quando uma alteração mudar comportamento, configuração, API, instalação, permissões ou fluxo de uso.

Ao concluir, informe:
- **Objetivo**
- **Arquivos alterados**
- **Implementação:** o que mudou e por quê
- **Classificação:** correção, refatoração, otimização, funcionalidade nova ou mudança incompatível
- **Testes:** verificações executadas e resultados reais
- **Pendências:** limitações, riscos e validações faltantes
- **Git:** branch, commit, envio remoto e PR, quando aplicáveis

Se algo não foi concluído, diga exatamente o que falta e por quê. Não declare “100% funcional” sem evidência suficiente.

## 15. Assinaturas e registros de alterações por IA

Toda IA que modificar arquivos do projeto deve adicionar uma entrada ao registro abaixo, preferencialmente na mesma alteração. Não assine por leitura, conversa, análise ou sugestão sem modificação de arquivos.

Formato obrigatório:

`AAAA/MM/DD HH:MM | Nome [versão - modelo] | resumo objetivo | branch/commit/PR`

1. Utilize data e hora reais disponíveis no ambiente.
2. Identifique o modelo com honestidade; use `modelo não identificado` se necessário.
3. Para ChatGPT, utilize o modelo efetivamente disponível, por exemplo `ChatGPT [6 Luna]`.
4. Inclua branch, commit ou PR quando disponível.
5. Não invente links, commits, branches ou resultados.
6. Mantenha somente registros dos últimos dois dias, considerando data e hora atuais do ambiente.
7. Ao atualizar a tabela, remova registros mais antigos que esse período; não altere o conteúdo das entradas ainda válidas.
8. Não registre alterações que não foram efetivamente realizadas.

O histórico Git é a referência independente. A assinatura é apenas declarativa.

## 16. Pedidos

Abaixo ficam pedidos do usuário que devem ser tratados como pendências de trabalho.

1. Primeiro, realize o pedido principal da conversa, quando existir.
2. Em seguida, examine e execute os pedidos registrados nesta seção.
3. Após concluir um pedido, remova somente aquele pedido concluído.
4. Mantenha pedidos incompletos ou que não puderam ser realizados e explique o motivo ao usuário.
5. Quando todos estiverem concluídos, substitua a lista por `Sem pedidos...`.
6. Nunca remova esta instrução nem o título `Pedidos`, pois outros agentes também precisam lê-los.
7. Não invente pedidos nem transforme sugestões próprias em solicitações do usuário.

### Pedidos registrados

#### Frente: correções de interface, configurações e estabilidade do aplicativo

A execução desta frente deve ser dividida entre as duas IAs nas branches descritas em **Trabalho paralelo entre ChatGPT e OpenCode**. Não implemente estes pedidos durante a etapa de registro; eles permanecem pendentes até a execução nas branches designadas.

### Contratos funcionais implementados pelo ChatGPT

**Distribuição responsiva de Options, NightCoder e editor**
- `window.darkStudioWorkspaceSpaceState` contém o estado mais recente do layout.
- `window.darkStudioGetWorkspaceSpaceState()` retorna uma cópia do estado.
- `window.darkStudioPanelLayout` expõe `getState()`, `setPriority("options" | "chat")`, `resizeOptions(width)`, `resizeChat(width)` e `refresh()`.
- O estado inclui `mode` (`balanced`, `options` ou `chat`), `priority`, `constrained`, `editorCollapsed`, `canRestoreEditor`, `preferredPanel`, `availableEditorWidth`, `minEditorWidth`, `containerWidth`, `innerContainerWidth`, `maxOptionsWidth`, `maxChatWidth`, `optionsWidth`, `chatWidth`, `optionsVisible` e `chatVisible`.
- O contêiner `#Website-Container` recebe as classes `.ds-editor-space-constrained`, `.ds-space-priority-options` e `.ds-space-priority-chat` conforme o estado; também recebe `data-editor-space-state` e `data-editor-space-priority`.
- Variáveis CSS disponíveis: `--ds-editor-available-width`, `--ds-options-available-max-width` e `--ds-chat-available-max-width`. O limite do chat é dinâmico; não reintroduzir `max-width` fixo na camada visual.
- O evento `darkstudio:workspace-space-change` envia o estado completo em `event.detail`. O OpenCode deve consumir esses contratos e não duplicar cálculos, persistência de larguras ou regras de prioridade.
- As alças de redimensionamento permanecem disponíveis quando o editor está recolhido, permitindo reduzir Options ou NightCoder para recuperar o espaço do editor.

**Arquivos de configuração especiais**
- Os IDs de aba são `@darkstudio/settings.json` e `@darkstudio/keys.json`. São abas especiais do editor, não nós do Workspace/Explorer.
- `window.darkStudioOpenSettingsJson()` e `window.darkStudioOpenKeysJson()` abrem os arquivos; `window.darkStudioGetRecentEditorFiles()` retorna os recentes e `window.darkStudioOpenRecentEditorFile(id)` reabre um item.
- O evento `darkstudio:recent-editor-files-change` disponibiliza a lista atualizada em `event.detail.files`.
- O atalho `Ctrl+S` salva a aba JSON especial ativa. Rascunhos inválidos permanecem marcados como alterados e bloqueiam o fechamento até salvar ou descartar.
- O salvamento/validação é centralizado em `window.darkStudioSaveSpecialEditorFile()` e `window.darkStudioSaveSpecialEditorFiles()`. O OpenCode deve apenas apresentar os estados visuais existentes, como `is-dirty` e `data-dirty`, sem duplicar a lógica de persistência.

**Extensão integrada Repositórios Remotos**
- O estado de ativação é centralizado em `Extras/Extensions/remote-repositories-extension.js` e compartilhado por Options, pelo módulo da extensão e pelo gerenciador.
- O gerenciador coordena o ciclo de vida e o modo de pânico. Os cartões de catálogo e de Options são representações da mesma extensão; não criar um segundo toggle nem uma segunda chave de persistência.

### ChatGPT — validação funcional pendente

A implementação dos contratos funcionais acima já está presente nesta branch. Não reimplementar recursos concluídos sem identificar uma regressão. Antes de encerrar a frente, executar e registrar:

1. Executar `npm run check:desktop` com Node.js 22.12 ou superior e corrigir eventuais falhas.
2. Testar a persistência de `settings.json` e `keys.json`, incluindo reinicialização e sincronização entre JSON e controles da tela Configurações.
3. Testar as abas especiais de JSON: abrir, editar, salvar com `Ctrl+S`, descartar, reabrir e impedir fechamento com alterações inválidas ou pendentes.
4. Testar os atalhos configuráveis, incluindo detecção de conflitos e persistência.
5. Testar os modelos Code Language para código e texto, com todas as variáveis suportadas.
6. Testar a renomeação no Explorer: Espaço inserido no nome, Enter confirma, Escape cancela e perda de foco não confirma.
7. Testar a revelação progressiva do NightCoder em respostas curtas e longas, inclusive com preferência por movimento reduzido. Não alterar provedores, modelos ou lógica de geração.
8. Verificar os contratos de estado/eventos de Options, NightCoder e editor por testes funcionais; a validação visual e os ajustes de apresentação permanecem sob responsabilidade do OpenCode.

**OpenCode — interface, interação visual e validação visual**
1. Corrigir a cor dos SVGs pretos que ignoram a cor padrão roxa do tema. Os ícones das barras de ferramentas devem seguir a cor padrão configurada pelo usuário, inclusive nos estados selecionado e não selecionado; a cor deve continuar personalizável.
2. Corrigir o SVG/ícone da estação de arquivos que fica branco quando não está selecionado, garantindo consistência com a cor configurada da barra.
3. Corrigir a cor do ícone/selo de verificação, que não acompanha a paleta definida, e reduzir seu tamanho excessivo sem prejudicar a legibilidade.
4. Padronizar visualmente o controle de ativar/desativar de Repositórios Remotos com o mesmo componente, dimensões, alinhamento e comportamento visual dos controles das demais extensões. Não deve parecer um controle de categoria diferente.
5. Corrigir a animação de entrada dos ícones/controles da barra de ferramentas: quando a extensão de Repositórios Remotos for ativada e seu ícone for inserido, ele também deve executar a animação padrão de entrada, sem aparecer abruptamente. Aplicar a regra de forma uniforme a elementos inseridos dinamicamente.
6. Corrigir as diferenças de borda do `main-content`, mantendo o padrão visual e a espessura/raio/alinhamento coerentes com os demais painéis.
7. Na área de músicas, remover a ação/elemento literal de botão “Copiar dados”. Os dados de música devem permitir seleção normal de texto pelo usuário, exibindo o realce de seleção azul nativo, em vez de oferecer um botão de cópia.
8. Remover a largura máxima que limita o chat da IA. Quando Options estiver expandido e o espaço horizontal ficar insuficiente, o editor deve ser ocultado/recolhido para priorizar o chat; deve ser possível trazer o editor de volta reduzindo a largura do chat ou usando os atalhos disponíveis.
9. Aplicar a mesma lógica de distribuição de espaço ao painel Options: ao expandi-lo/esticá-lo até consumir o espaço disponível, o editor deve ceder espaço e ser ocultado/recolhido; deve voltar quando Options for reduzido/recolhido. Evitar lacunas, sobreposições e saltos de layout.
10. Validar visualmente a interação entre Options, chat da IA e editor em diferentes larguras, incluindo expansão máxima, redução, retorno do editor, alternância de painéis e uso dos atalhos.
11. Validar visualmente todos os itens desta frente que afetem aparência ou posicionamento: cores dos SVGs, selo de verificação, controles de extensões, animações da barra, bordas, seleção de texto e responsividade. Corrigir regressões encontradas antes de concluir.
12. Corrigir o espaçamento entre `main-content` e o painel de notificações/avisos no desktop, evitando que fiquem colados. Preservar rigorosamente a posição atual de `options` (coluna/linha e comportamento), sem deslocá-lo para criar o espaçamento. Manter o tratamento responsivo/mobile existente e validar visualmente em diferentes larguras.

**Regras de integração e aceite**
- As duas IAs devem trabalhar exclusivamente nas respectivas branches: ChatGPT em `chatgpt-ajustes-funcionais` e OpenCode em `opencode-ajustes-visuais`.
- O ChatGPT deve fornecer ao OpenCode os estados, eventos, classes/atributos ou contratos necessários para conectar a interface às funcionalidades, sem tentar declarar validação visual concluída.
- O OpenCode deve consumir os contratos funcionais definidos pelo ChatGPT e não duplicar persistência, lógica de atalhos ou regras de negócio na camada visual.
- Não considerar a frente concluída até que ambas as partes estejam prontas, os testes funcionais tenham sido executados e a validação visual do OpenCode esteja registrada.
- Não fazer merge entre as branches até solicitação explícita do usuário após a revisão das duas entregas.


## 17. Checklist final

- [ ] Li este guia e a documentação relevante.
- [ ] Examinei a branch atual e preservei o trabalho existente.
- [ ] Confirmei o comportamento atual antes de modificar.
- [ ] Identifiquei as plataformas afetadas.
- [ ] Preservei funcionalidades e contratos existentes.
- [ ] Não incluí credenciais ou dados sensíveis.
- [ ] Tratei erros e estados alternativos relevantes.
- [ ] Executei verificações possíveis e registrei resultados reais.
- [ ] Revisei o diff completo.
- [ ] Atualizei a documentação necessária.
- [ ] Atualizei a assinatura se modifiquei arquivos do projeto.
- [ ] Registrei pendências e limitações.
- [ ] Não fiz merge, force push ou operação destrutiva sem autorização.

---

## Regra final

Explore, experimente e melhore o DarkStudio com iniciativa. Entregue soluções úteis, completas, seguras e revisáveis, respeitando o produto, o trabalho existente e as decisões do responsável pelo projeto.

---

## Registros de alterações

| Data e hora | Modelo | Resumo | Referência |
| --- | --- | --- | --- |
| 2026/12/15 22:42 -03:00 | ChatGPT [GPT-6] | Registra pedido visual de espaçamento entre conteúdo principal e notificações, preservando a posição de Options; nenhuma alteração visual foi implementada nesta branch. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/15 13:02 -03:00 | ChatGPT [6 Luna] | Conclui as frentes funcionais de extensões integradas, abas JSON especiais e recentes, OAuth seguro no Electron e contrato responsivo dos painéis; adiciona validações e corrige leitura do snapshot de atalhos. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/15 12:26 -03:00 | ChatGPT [6 Luna] | Corrige o roteamento das funções GitHub no Electron, considera extensões integradas no estado do catálogo e amplia o contrato responsivo de Options, NightCoder e editor. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 17:33 -03:00 | GPT [6 - GPT-6] | Corrigiu a coluna do painel de avisos para posicioná-lo abaixo do conteúdo principal no desktop; removeu regra condicional conflitante. | Branch `Padronizar-alertas`; commit 6c020e4 |
| 2026/12/14 14:04 -03:00 | ChatGPT [6 - GPT-6] | Corrige a renomeação inline de arquivos: Espaço é digitado normalmente, Enter confirma e Escape cancela sem propagação para o botão pai. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 11:00 -03:00 | ChatGPT [6 - GPT-6] | Corrigiu o encaminhamento das funções GitHub no Electron e o retorno do OAuth ao aplicativo. | Branch `chatgpt-ajustes-funcionais`; commit `5bf35db` |
| 2026/12/14 11:00 -03:00 | ChatGPT [6 - GPT-6] | Corrigiu o estado persistido da extensão remota e adicionou `Ctrl+K U` para fechar abas salvas sem descartar alterações remotas. | Branch `chatgpt-ajustes-funcionais`; commit `328e3f9` |
| 2026/12/14 11:00 -03:00 | ChatGPT [6 - GPT-6] | Corrigiu o encaminhamento da sessão OAuth no Desktop e expôs o estado responsivo dos painéis para a interface. | Branch `chatgpt-ajustes-funcionais`; commits `8358820`, `454c1f4` |
| 2026/12/14 11:00 -03:00 | ChatGPT [GPT-6] | Tornou a detecção automática de CSS dependente de seletores e declarações válidas, evitando classificar textos comuns como CSS. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | ChatGPT [GPT-6] | Amplia o indicador Code Language com contagem de problemas, linguagem, caracteres, arquivo e linhas, usando rótulos traduzidos nos catálogos disponíveis. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | ChatGPT [GPT-6] | Moveu o manifesto de versão para `Extras/Assets/version.json` e preparou os arquivos canônicos `settings.json` e `keys.json` em `Extras/settings/`. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | ChatGPT [GPT-6] | Concluiu a persistência das preferências em `settings.json`, a personalização dos atalhos em `keys.json`, os modelos editáveis do Code Language, a edição direta dos JSONs e a proteção contra fechamento com alterações pendentes. A abertura dos JSONs como abas do editor permanece pendente. | Branch `chatgpt-ajustes-funcionais` |
