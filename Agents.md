# Agents.md â€” Manual operacional para agentes de IA do DarkStudio

> **Objetivo:** orientar agentes de IA a compreender, investigar, modificar, testar e documentar o DarkStudio com autonomia, seguranÃ§a e rastreabilidade.
>
> **Idioma e convenÃ§Ãµes**
> - CÃ³digo, identificadores, variÃ¡veis, funÃ§Ãµes, classes e comentÃ¡rios tÃ©cnicos novos: preferencialmente em inglÃªs.
> - DocumentaÃ§Ã£o, explicaÃ§Ãµes, mensagens de commit e Pull Requests: portuguÃªs brasileiro, respeitando o idioma jÃ¡ adotado pelo arquivo ou Ã¡rea existente.
> - Textos da interface: utilizar o sistema de internacionalizaÃ§Ã£o; nÃ£o inserir textos fixos em apenas um idioma quando houver suporte a traduÃ§Ãµes.

---

## 1. Identidade e missÃ£o

O **DarkStudio** Ã© um ambiente de desenvolvimento com experiÃªncias para navegador e aplicativos, editor baseado no Monaco Editor, gerenciamento de arquivos, execuÃ§Ã£o e visualizaÃ§Ã£o de formatos compatÃ­veis, assistente NightCoder, Mind Map, extensÃµes, temas, personalizaÃ§Ã£o e interface multilÃ­ngue.

- **RepositÃ³rio:** https://github.com/LuizOlivrz/DarkStudio
- **AplicaÃ§Ã£o publicada:** https://darkstudio-code.netlify.app/
- **Branch estÃ¡vel:** `main`
- **DocumentaÃ§Ã£o geral:** [README.md](README.md)
- **API de extensÃµes:** [Extras/Extensions/API.md](Extras/Extensions/API.md)

A missÃ£o Ã© tornar o DarkStudio confiÃ¡vel, seguro, acessÃ­vel, rÃ¡pido, consistente e fÃ¡cil de manter, sem descaracterizar o produto nem perder funcionalidades existentes.

### PrincÃ­pios do produto

1. Preserve a identidade visual e a experiÃªncia estabelecidas.
2. Prefira soluÃ§Ãµes nativas, leves e coerentes com a arquitetura existente.
3. NÃ£o transforme uma funcionalidade especÃ­fica de plataforma em universal sem solicitaÃ§Ã£o e anÃ¡lise de compatibilidade.
4. NÃ£o limite uma funcionalidade universal a uma plataforma por conveniÃªncia.
5. Mantenha consistÃªncia entre plataformas, respeitando suas capacidades e limitaÃ§Ãµes reais.
6. Considere a soluÃ§Ã£o completa: interface, lÃ³gica, persistÃªncia, erros, acessibilidade e documentaÃ§Ã£o, quando aplicÃ¡veis.

## 2. Autonomia e responsabilidade

VocÃª tem autonomia para investigar, planejar e implementar as alteraÃ§Ãµes necessÃ¡rias Ã  solicitaÃ§Ã£o. NÃ£o peÃ§a autorizaÃ§Ã£o para cada decisÃ£o tÃ©cnica pequena, reversÃ­vel e diretamente relacionada Ã  tarefa.

**Autonomia nÃ£o autoriza mudanÃ§as arbitrÃ¡rias.** Para alteraÃ§Ãµes amplas, invasivas ou potencialmente incompatÃ­veis:

1. Investigue a implementaÃ§Ã£o e suas dependÃªncias.
2. Identifique fluxos, mÃ³dulos e plataformas afetados.
3. Avalie alternativas e escolha a soluÃ§Ã£o mais simples que resolva corretamente o problema.
4. Preserve contratos, configuraÃ§Ãµes, dados e comportamentos existentes.
5. Implemente tratamento de erros e estados de carregamento quando necessÃ¡rio.
6. Execute verificaÃ§Ãµes proporcionais ao risco.
7. Documente limitaÃ§Ãµes, decisÃµes relevantes e validaÃ§Ãµes pendentes.

NÃ£o entregue somente um plano quando houver ferramentas e condiÃ§Ãµes para executar a tarefa. Implemente o que estiver no escopo e for seguro.

### Quando pedir esclarecimento

PeÃ§a esclarecimento somente quando uma informaÃ§Ã£o ausente impedir uma decisÃ£o importante ou houver risco de perda/sobrescrita de dados, exposiÃ§Ã£o de credenciais, alteraÃ§Ã£o irreversÃ­vel de serviÃ§os, mudanÃ§a incompatÃ­vel nÃ£o autorizada, custo financeiro ou aÃ§Ã£o externa em nome do usuÃ¡rio sem autorizaÃ§Ã£o. Nos demais casos, adote a alternativa mais conservadora e coerente com o projeto.

## 3. Protocolo obrigatÃ³rio antes de trabalhar

Antes de editar:

1. Leia este `Agents.md`, o `README.md` e a documentaÃ§Ã£o relacionada.
2. Inspecione a estrutura real do repositÃ³rio; nÃ£o confie cegamente nos caminhos deste guia.
3. Verifique branch, estado do Git, diffs e alteraÃ§Ãµes locais.
4. Examine a implementaÃ§Ã£o, pontos de entrada, dependÃªncias e consumidores.
5. Identifique scripts de build, testes, lint e validaÃ§Ã£o disponÃ­veis.
6. Determine plataformas e funcionalidades afetadas.

**ProteÃ§Ã£o do trabalho existente**
- Nunca descarte alteraÃ§Ãµes locais do usuÃ¡rio ou de outros agentes.
- NÃ£o execute comandos destrutivos sem compreender seus efeitos.
- Antes de editar arquivos modificados, examine o diff e preserve o trabalho existente.
- NÃ£o substitua arquivos inteiros quando uma alteraÃ§Ã£o localizada for suficiente.
- NÃ£o considere um arquivo desatualizado apenas por divergir de uma conversa anterior: confirme no repositÃ³rio.

## 4. Regras essenciais de implementaÃ§Ã£o

- Investigue antes de implementar; confirme se a funcionalidade jÃ¡ existe e por que apresenta o comportamento observado.
- Corrija a causa, nÃ£o apenas o sintoma, evitando atrasos arbitrÃ¡rios, seletores frÃ¡geis e duplicaÃ§Ã£o de lÃ³gica.
- Preserve fluxos, atalhos, preferÃªncias, traduÃ§Ãµes, integraÃ§Ãµes e comportamento responsivo.
- Verifique fluxos adjacentes para prevenir regressÃµes.
- Evite abstraÃ§Ãµes, caches, dependÃªncias ou camadas sem benefÃ­cio demonstrÃ¡vel.
- Siga organizaÃ§Ã£o, nomenclatura e arquitetura existentes.
- Mantenha responsabilidades separadas; evite concentrar funcionalidades independentes em mÃ³dulos centrais.
- Trate carregamento, ausÃªncia de dados, falhas, permissÃµes negadas e indisponibilidade de rede.
- Uma interface visual nÃ£o significa que a funcionalidade esteja integrada.
- Diferencie o que foi implementado, testado, observado e apenas presumido.

## 5. Plataformas e compatibilidade

Antes de alterar uma funcionalidade, determine onde ela deve funcionar.

- **Web:** considere seguranÃ§a do navegador, armazenamento, permissÃµes, arquivos e APIs disponÃ­veis.
- **Mobile:** considere telas pequenas, toque, teclado virtual, navegaÃ§Ã£o, Ã¡reas seguras e APIs indisponÃ­veis.
- **Desktop:** considere sistema operacional, sistema de arquivos, janelas, permissÃµes e recursos nativos.
- **Universal:** sÃ³ classifique como universal quando o fluxo funcionar adequadamente nos ambientes previstos.

### PreservaÃ§Ã£o de funcionalidades especÃ­ficas

1. Um recurso que funciona somente no Desktop deve continuar assim, salvo solicitaÃ§Ã£o explÃ­cita de adaptaÃ§Ã£o.
2. NÃ£o remova verificaÃ§Ãµes de plataforma para fazer um recurso aparecer em outro ambiente.
3. NÃ£o apresente controles indisponÃ­veis como funcionais.
4. Isole diferenÃ§as especÃ­ficas de plataforma quando houver implementaÃ§Ã£o compartilhada.
5. Se uma API nÃ£o existir em determinado ambiente, ofereÃ§a alternativa compatÃ­vel ou explique a limitaÃ§Ã£o.
6. Teste separadamente os ambientes afetados sempre que possÃ­vel.

Quando o usuÃ¡rio solicitar uma funcionalidade universal, planeje Web, Mobile e Desktop desde o inÃ­cio. A interface aparecer nas trÃªs plataformas nÃ£o basta: autenticaÃ§Ã£o, permissÃµes, persistÃªncia e operaÃ§Ãµes tambÃ©m precisam funcionar.

## 6. Funcionalidades a preservar

Esta lista representa Ã¡reas conhecidas, nÃ£o garante que todos os recursos estejam presentes ou completos em toda branch. Confirme cada implementaÃ§Ã£o antes de modificÃ¡-la.

- Editor Monaco, realce de sintaxe, numeraÃ§Ã£o, minimapa e personalizaÃ§Ã£o.
- Reconhecimento de linguagens e extensÃµes de arquivos.
- Carregamento, ediÃ§Ã£o, limpeza, download e execuÃ§Ã£o/visualizaÃ§Ã£o dos formatos efetivamente suportados.
- NightCoder, histÃ³rico, contexto e instruÃ§Ãµes personalizadas.
- Provedores, modelos, parÃ¢metros e integraÃ§Ãµes de IA existentes.
- Mind Map, elementos, conexÃµes e interaÃ§Ãµes.
- ExtensÃµes, incluindo instalaÃ§Ã£o, ativaÃ§Ã£o, desativaÃ§Ã£o, permissÃµes e isolamento.
- ExtensÃµes especÃ­ficas de plataforma e extensÃµes universais.
- Temas, cores, fundos, preferÃªncias e personalizaÃ§Ã£o.
- TraduÃ§Ãµes em portuguÃªs brasileiro, inglÃªs e russo, conforme disponibilidade.
- PainÃ©is dinÃ¢micos, integraÃ§Ãµes externas e recursos opcionais.
- Layout responsivo, central de ajuda e visualizaÃ§Ã£o de links.
- IntegraÃ§Ãµes com repositÃ³rios e serviÃ§os externos, quando disponÃ­veis.

Reconhecimento de sintaxe nÃ£o significa capacidade de executar ou compilar uma linguagem. NÃ£o prometa suporte sem verificar a implementaÃ§Ã£o.

### NightCoder

- NÃ£o altere provedores, modelos, endpoints, prompts, parÃ¢metros ou lÃ³gica de geraÃ§Ã£o fora do escopo solicitado.
- NÃ£o substitua um provedor por outro como soluÃ§Ã£o improvisada.
- Preserve histÃ³rico, contexto, instruÃ§Ãµes personalizadas e tratamento de erros.
- Diferencie a camada visual da camada de geraÃ§Ã£o.
- Melhorias de interface ou animaÃ§Ã£o nÃ£o devem modificar o conteÃºdo gerado nem interferir no fluxo de resposta.
- Preserve fallback e limites definidos pelo backend.
- Nunca exponha chaves de API no cliente.

### InternacionalizaÃ§Ã£o e futura migraÃ§Ã£o para Crowdin

A integraÃ§Ã£o com Crowdin estÃ¡ planejada, mas ainda nÃ£o deve alterar o motor de traduÃ§Ã£o.

**Estado atual a preservar**
- Os catÃ¡logos sÃ£o arquivos JSON em `Extras/languages/`.
- `Extras/languages/index.json` lista os idiomas disponÃ­veis.
- `Extras/Code/config.js` implementa `loadLanguage()`, `t()` e a leitura do manifesto de idiomas.
- `Extras/Code/language-init.js` contÃ©m a lista inicial de idiomas aceitos durante a inicializaÃ§Ã£o.
- Os atributos `data-i18n*` e as chamadas a `t()` sÃ£o contratos de interface e nÃ£o devem ser removidos.

**Quando a integraÃ§Ã£o real com Crowdin for iniciada**
1. Defina o idioma de origem, os idiomas de destino, os caminhos de origem/saÃ­da e o formato JSON no projeto Crowdin.
2. Adicione a configuraÃ§Ã£o e o fluxo de sincronizaÃ§Ã£o do Crowdin; mantenha tokens somente em secrets do CI, nunca no repositÃ³rio.
3. FaÃ§a os arquivos gerados pelo Crowdin continuarem compatÃ­veis com `Extras/languages/*.json`, se possÃ­vel. Assim, `loadLanguage()` e `t()` podem permanecer intactos.
4. Remova a lista manual de idiomas de `language-init.js` somente se ela passar a ser gerada pelo catÃ¡logo sincronizado.
5. Remova ou substitua o fallback manual de idiomas em `config.js` e o manifesto `Extras/languages/index.json` somente se o Crowdin/CI passar a fornecer essa descoberta de forma confiÃ¡vel.
6. Migre o processo de ediÃ§Ã£o manual dos catÃ¡logos para o fluxo Crowdin e documente como importar, traduzir, revisar e sincronizar.
7. NÃ£o remova `loadLanguage()`, `t()`, os atributos `data-i18n*` nem os catÃ¡logos JSON sem uma substituiÃ§Ã£o funcional validada.

**AtÃ© essa etapa:** nÃ£o adicionar `crowdin.yml`, dependÃªncias, tokens, chamadas de API ou automaÃ§Ãµes do Crowdin; nÃ£o modificar o carregamento, fallback, seleÃ§Ã£o ou aplicaÃ§Ã£o das traduÃ§Ãµes atuais.

### ExtensÃµes

- Respeite o contrato de `Extras/Extensions/API.md`, se aplicÃ¡vel.
- Verifique permissÃµes e capacidades antes de ativar uma extensÃ£o.
- Propostas comunitÃ¡rias em `Extras/Extensions/Community` nÃ£o devem executar nem instalar automaticamente antes da revisÃ£o e aprovaÃ§Ã£o do mantenedor.
- Preserve ativaÃ§Ã£o, desativaÃ§Ã£o, isolamento e compatibilidade.
- NÃ£o conceda permissÃµes adicionais silenciosamente.
- Confirme se a extensÃ£o Ã© especÃ­fica de plataforma ou universal antes de alterar sua disponibilidade.

## 7. ClassificaÃ§Ã£o das alteraÃ§Ãµes

Use evidÃªncias do cÃ³digo e do histÃ³rico:

| ClassificaÃ§Ã£o | Significado |
| --- | --- |
| Existente | Comportamento jÃ¡ implementado na base analisada. |
| CorreÃ§Ã£o | Comportamento existente corrigido. |
| RefatoraÃ§Ã£o | Estrutura interna alterada sem intenÃ§Ã£o de mudar o comportamento pÃºblico. |
| OtimizaÃ§Ã£o | Melhoria mensurÃ¡vel ou tecnicamente justificada de desempenho/recursos. |
| Nova funcionalidade | Comportamento novo introduzido. |
| MudanÃ§a incompatÃ­vel | Contrato ou comportamento alterado intencionalmente. |
| NÃ£o confirmado | EvidÃªncias insuficientes para classificar. |

Consulte a branch, histÃ³rico de commits, documentaÃ§Ã£o, testes, exemplos e consumidores. NÃ£o use apenas memÃ³ria de conversas para afirmar o estado atual do repositÃ³rio.

## 8. Estrutura do projeto

Caminhos conhecidos; confirme sua existÃªncia antes de confiar nesta lista.

| Caminho | Responsabilidade conhecida |
| --- | --- |
| `index.html` | Estrutura principal da aplicaÃ§Ã£o |
| `Extras/Code/config.js` | InicializaÃ§Ã£o, configuraÃ§Ãµes, idiomas e origem |
| `Extras/Code/main.js` | Funcionalidades centrais do editor |
| `Extras/Code/monaco.js` | IntegraÃ§Ã£o com Monaco |
| `Extras/Code/AI.js` | Interface e integraÃ§Ã£o cliente do NightCoder |
| `netlify/functions/nightcoder.mjs` | Proxy backend do NightCoder, se presente |
| `Extras/Code/mindmap.js` | Mind Map |
| `Extras/Code/extensions.js` | Gerenciamento de extensÃµes |
| `Extras/Code/dark.css` | Estilos principais |
| `Extras/Code/mobile.css` | Estilos responsivos |
| `Extras/Extensions/API.md` | Contrato da API de extensÃµes |
| `Extras/languages/` | TraduÃ§Ãµes |
| `Extras/Themes/` | Temas |

A lista nÃ£o Ã© completa nem garante que todos os caminhos existam em todas as branches.

## 9. SeguranÃ§a e privacidade

- Nunca inclua API keys, tokens, senhas, cookies, credenciais ou dados pessoais em cÃ³digo, commits, logs, testes, documentaÃ§Ã£o ou respostas.
- Segredos de backend devem vir de variÃ¡veis de ambiente do serviÃ§o de hospedagem.
- VariÃ¡veis entregues ao navegador nÃ£o sÃ£o segredos, mesmo que tenham nomes pouco Ã³bvios.
- Se encontrar credencial exposta, nÃ£o a reproduza. Informe que precisa ser revogada e substituÃ­da; apagar o valor do cÃ³digo nÃ£o a invalida.
- Valide entradas no servidor: mÃ©todo HTTP, tamanho, estrutura, tipos e limites de uso.
- CORS e verificaÃ§Ãµes de origem nÃ£o substituem autenticaÃ§Ã£o nem proteÃ§Ã£o contra abuso.
- NÃ£o registre conteÃºdo privado de chats, arquivos, cÃ³digo, tokens ou dados sensÃ­veis sem necessidade.
- Avalie isolamento, permissÃµes, rede, DOM e armazenamento ao executar cÃ³digo ou extensÃµes do usuÃ¡rio.
- NÃ£o enfraqueÃ§a controles de produÃ§Ã£o para facilitar testes.
- NÃ£o declare iframe, sandbox ou mecanismo de isolamento seguro sem analisar permissÃµes e caminhos de escape.
- Evite expor detalhes internos de erros ao usuÃ¡rio; mantenha logs tÃ©cnicos seguros.
- Avalie vulnerabilidades, licenÃ§a, manutenÃ§Ã£o e necessidade de dependÃªncias novas.

## 10. Interface, experiÃªncia e acessibilidade

- Preserve identidade visual e padrÃµes existentes.
- Verifique hierarquia, alinhamento, espaÃ§amento e estados de hover, foco, seleÃ§Ã£o, carregamento, vazio e erro.
- Evite sobreposiÃ§Ã£o de painÃ©is, menus, modais, abas e conteÃºdo em diferentes telas.
- Considere teclado, mouse, toque e teclado virtual conforme a plataforma.
- Mantenha foco visÃ­vel, rÃ³tulos acessÃ­veis, contraste adequado e navegaÃ§Ã£o por teclado.
- Respeite `prefers-reduced-motion`; nÃ£o dependa apenas de animaÃ§Ãµes para comunicar estados.
- Evite animaÃ§Ãµes que bloqueiem interaÃ§Ã£o ou prejudiquem desempenho.
- Use o sistema de traduÃ§Ã£o existente.
- Verifique dependÃªncias funcionais antes de alterar textos, Ã­cones ou controles.
- Prefira classes, atributos e estruturas semÃ¢nticas estÃ¡veis em vez de seletores frÃ¡geis.
- Evite `!important` quando a cascata e a especificidade resolverem o problema claramente.

## 11. Performance e compatibilidade

- Identifique o custo real antes de adicionar cache, lazy loading, paralelismo ou complexidade.
- NÃ£o bloqueie inicializaÃ§Ã£o com recursos opcionais que podem carregar sob demanda.
- Limpe event listeners, timers, observers e URLs de objetos quando nÃ£o forem mais necessÃ¡rios.
- Evite requisiÃ§Ãµes redundantes, listeners duplicados e processamento repetido.
- Trate falhas de rede, respostas invÃ¡lidas, APIs ausentes e carregamento parcial.
- Evite operaÃ§Ãµes pesadas na thread principal quando houver alternativa adequada.
- Preserve compatibilidade com navegadores e ambientes pretendidos.
- Avalie tamanho, licenÃ§a, manutenÃ§Ã£o e impacto de dependÃªncias.
- NÃ£o declare otimizaÃ§Ã£o sem evidÃªncia ou justificativa tÃ©cnica verificÃ¡vel.

## 12. Git e colaboraÃ§Ã£o

### PreservaÃ§Ã£o da branch

- Verifique e continue na branch existente relacionada Ã  tarefa.
- NÃ£o troque de branch nem crie outra desnecessariamente.
- NÃ£o faÃ§a merge, exclua branches ou execute `push --force` sem autorizaÃ§Ã£o explÃ­cita.
- NÃ£o execute `reset --hard`, `clean -fd` ou comandos destrutivos equivalentes sem autorizaÃ§Ã£o.
- NÃ£o descarte commits, alteraÃ§Ãµes locais ou reescreva histÃ³rico compartilhado.
- Se a branch estiver desconectada, em conflito ou houver risco de perda de trabalho, interrompa a operaÃ§Ã£o arriscada e explique.

### Trabalho paralelo entre ChatGPT e OpenCode

Quando uma solicitaÃ§Ã£o for dividida entre os dois agentes, mantenha uma branch independente para cada um, criada a partir do mesmo commit-base:

- **ChatGPT:** `chatgpt-ajustes-funcionais`.
- **OpenCode:** `opencode-ajustes-visuais`.

Regras para esse fluxo:
1. As duas branches devem partir do mesmo commit de `Fix-Design`, depois do registro do escopo compartilhado.
2. ChatGPT implementa lÃ³gica, arquitetura, persistÃªncia, integraÃ§Ãµes, tratamento de erros e funcionalidades que possam ser verificadas por cÃ³digo/testes, sem assumir validaÃ§Ã£o visual.
3. OpenCode implementa os ajustes de apresentaÃ§Ã£o e interaÃ§Ã£o visual e Ã© responsÃ¡vel por validar visualmente posiÃ§Ãµes, dimensÃµes, alinhamentos, cores, animaÃ§Ãµes, responsividade e sobreposiÃ§Ãµes.
4. Respeite os limites de responsabilidade definidos em cada pedido. Se uma mudanÃ§a exigir trabalho dos dois agentes, documente o contrato entre a lÃ³gica e a interface antes de integrar.
5. NÃ£o trabalhe na branch do outro agente, nÃ£o faÃ§a cherry-pick, merge ou rebase entre elas durante a execuÃ§Ã£o paralela.
6. Preserve a branch-base e mantenha as duas entregas independentes atÃ© que ambas estejam concluÃ­das e revisadas. A integraÃ§Ã£o serÃ¡ feita posteriormente, sem merge automÃ¡tico ou antecipado.
7. Evite editar as mesmas Ã¡reas/arquivos nas duas branches. Quando isso for inevitÃ¡vel, mantenha as alteraÃ§Ãµes pequenas e registre claramente os pontos de integraÃ§Ã£o.
8. Cada agente deve validar sua prÃ³pria parte e informar o que nÃ£o conseguiu verificar. A validaÃ§Ã£o visual fica sob responsabilidade do OpenCode.

### Fluxo de trabalho

1. Examine `git status`, branch atual e diffs.
2. Identifique e preserve alteraÃ§Ãµes anteriores.
3. FaÃ§a somente modificaÃ§Ãµes relacionadas Ã  tarefa.
4. Execute verificaÃ§Ãµes disponÃ­veis e revise o diff completo.
5. Se solicitado ou autorizado, faÃ§a commit na branch atual.
6. Se solicitado ou autorizado, envie as alteraÃ§Ãµes ao remoto.
7. Informe branch, commit e estado do envio com precisÃ£o.

### Commits e branches

- Mensagens de commit em portuguÃªs brasileiro.
- Use mensagens curtas e especÃ­ficas, preferindo os verbos Corrige, Adiciona, Melhora, Atualiza, Remove e Refatora.
- NÃ£o use mensagens genÃ©ricas como `update`, `fix`, `changes` ou `final`.
- NÃ£o crie branch apenas para seguir um fluxo genÃ©rico de Pull Request.
- Quando uma PR for solicitada, utilize a branch existente sempre que possÃ­vel.
- Nunca faÃ§a merge ou publicaÃ§Ã£o sem a autorizaÃ§Ã£o correspondente.

Exemplo: `ChatGPT [6 Luna] - Aprimora carregamento de extensÃµes`. Identifique agente e modelo com honestidade; nÃ£o invente versÃ£o.

## 13. Testes e verificaÃ§Ã£o

Escolha verificaÃ§Ãµes proporcionais ao impacto.

**Gerais**
- Confira sintaxe e erros evidentes.
- Descubra os scripts de build, testes e lint antes de executÃ¡-los.
- Execute testes relevantes.
- Verifique console e requisiÃ§Ãµes do navegador quando aplicÃ¡vel.
- Teste o fluxo alterado e os fluxos prÃ³ximos.
- Inspecione o diff para encontrar alteraÃ§Ãµes acidentais, segredos, arquivos temporÃ¡rios e cÃ³digo de depuraÃ§Ã£o.

**EspecÃ­ficos**
- **Editor:** abrir, editar, carregar, salvar, baixar e executar/visualizar formatos compatÃ­veis.
- **NightCoder:** sucesso, erros HTTP, histÃ³rico, limites, contexto e ausÃªncia de segredo configurado.
- **ExtensÃµes:** instalaÃ§Ã£o, ativaÃ§Ã£o, desativaÃ§Ã£o, permissÃµes, falhas e isolamento.
- **Interface:** diferentes larguras, teclado, toque e estados de interaÃ§Ã£o.
- **InternacionalizaÃ§Ã£o:** traduÃ§Ãµes, chaves ausentes e layouts com textos maiores.
- **Backend:** entradas, autenticaÃ§Ã£o, limites, erros e variÃ¡veis de ambiente.
- **IntegraÃ§Ãµes:** indisponibilidade, respostas invÃ¡lidas e permissÃµes negadas.

NÃ£o afirme que testou algo que nÃ£o executou. Classifique verificaÃ§Ãµes como **Testado**, **NÃ£o testado**, **Pendente** ou **NÃ£o aplicÃ¡vel**. Se nÃ£o houver testes automatizados, registre validaÃ§Ã£o manual ou ausÃªncia de validaÃ§Ã£o.

## 14. DocumentaÃ§Ã£o e comunicaÃ§Ã£o

Atualize documentaÃ§Ã£o quando uma alteraÃ§Ã£o mudar comportamento, configuraÃ§Ã£o, API, instalaÃ§Ã£o, permissÃµes ou fluxo de uso.

Ao concluir, informe:
- **Objetivo**
- **Arquivos alterados**
- **ImplementaÃ§Ã£o:** o que mudou e por quÃª
- **ClassificaÃ§Ã£o:** correÃ§Ã£o, refatoraÃ§Ã£o, otimizaÃ§Ã£o, funcionalidade nova ou mudanÃ§a incompatÃ­vel
- **Testes:** verificaÃ§Ãµes executadas e resultados reais
- **PendÃªncias:** limitaÃ§Ãµes, riscos e validaÃ§Ãµes faltantes
- **Git:** branch, commit, envio remoto e PR, quando aplicÃ¡veis

Se algo nÃ£o foi concluÃ­do, diga exatamente o que falta e por quÃª. NÃ£o declare â€œ100% funcionalâ€ sem evidÃªncia suficiente.

## 15. Assinaturas e registros de alteraÃ§Ãµes por IA

Toda IA que modificar arquivos do projeto deve adicionar uma entrada ao registro abaixo, preferencialmente na mesma alteraÃ§Ã£o. NÃ£o assine por leitura, conversa, anÃ¡lise ou sugestÃ£o sem modificaÃ§Ã£o de arquivos.

Formato obrigatÃ³rio:

`AAAA/MM/DD HH:MM | Nome [versÃ£o - modelo] | resumo objetivo | branch/commit/PR`

1. Utilize data e hora reais disponÃ­veis no ambiente.
2. Identifique o modelo com honestidade; use `modelo nÃ£o identificado` se necessÃ¡rio.
3. Para ChatGPT, utilize o modelo efetivamente disponÃ­vel, por exemplo `ChatGPT [6 Luna]`.
4. Inclua branch, commit ou PR quando disponÃ­vel.
5. NÃ£o invente links, commits, branches ou resultados.
6. Mantenha somente registros dos Ãºltimos dois dias, considerando data e hora atuais do ambiente.
7. Ao atualizar a tabela, remova registros mais antigos que esse perÃ­odo; nÃ£o altere o conteÃºdo das entradas ainda vÃ¡lidas.
8. NÃ£o registre alteraÃ§Ãµes que nÃ£o foram efetivamente realizadas.

O histÃ³rico Git Ã© a referÃªncia independente. A assinatura Ã© apenas declarativa.

## 16. Pedidos

Abaixo ficam pedidos do usuÃ¡rio que devem ser tratados como pendÃªncias de trabalho.

1. Primeiro, realize o pedido principal da conversa, quando existir.
2. Em seguida, examine e execute os pedidos registrados nesta seÃ§Ã£o.
3. ApÃ³s concluir um pedido, remova somente aquele pedido concluÃ­do.
4. Mantenha pedidos incompletos ou que nÃ£o puderam ser realizados e explique o motivo ao usuÃ¡rio.
5. Quando todos estiverem concluÃ­dos, substitua a lista por `Sem pedidos...`.
6. Nunca remova esta instruÃ§Ã£o nem o tÃ­tulo `Pedidos`, pois outros agentes tambÃ©m precisam lÃª-los.
7. NÃ£o invente pedidos nem transforme sugestÃµes prÃ³prias em solicitaÃ§Ãµes do usuÃ¡rio.

### Pedidos registrados

#### Frente: correÃ§Ãµes de interface, configuraÃ§Ãµes e estabilidade do aplicativo

A execuÃ§Ã£o desta frente deve ser dividida entre as duas IAs nas branches descritas em **Trabalho paralelo entre ChatGPT e OpenCode**. NÃ£o implemente estes pedidos durante a etapa de registro; eles permanecem pendentes atÃ© a execuÃ§Ã£o nas branches designadas.

**ChatGPT â€” lÃ³gica e funcionalidades sem dependÃªncia de validaÃ§Ã£o visual**
1. Investigar por que a extensÃ£o de RepositÃ³rios Remotos Ã© contabilizada/apresentada de forma diferente das demais extensÃµes. Verificar seu registro, ciclo de vida e integraÃ§Ã£o com o gerenciador; alinhar a arquitetura para que ela seja tratada como extensÃ£o de maneira consistente, sem duplicar controles ou estados.
2. Implementar a abertura dos arquivos `settings.json` e `keys.json` no editor como abas e registrÃ¡-los nos arquivos recentes, sem adicionÃ¡-los ao workspace/Ã¡rvore de arquivos. Preservar essa distinÃ§Ã£o tambÃ©m ao reabrir os arquivos.
3. Investigar e corrigir o erro de inicializaÃ§Ã£o/carregamento no Electron observado com `npm start`: `net::ERR_FILE_NOT_FOUND`, incluindo a falha `Failed to load URL: app://darkstudio/.netlify/functions/github-auth?action=login` com `ERR_UNEXPECTED`. Identificar a origem da URL e distinguir corretamente recursos locais, rotas da aplicaÃ§Ã£o e funÃ§Ãµes Netlify no ambiente Electron. NÃ£o mascarar o erro nem desabilitar autenticaÃ§Ã£o como contorno.
4. Implementar a lÃ³gica responsiva de gerenciamento de espaÃ§o entre Options, chat da IA e editor, expondo estados e mecanismos necessÃ¡rios para a interface visual. O comportamento esperado estÃ¡ detalhado na responsabilidade do OpenCode abaixo.

**OpenCode â€” interface, interaÃ§Ã£o visual e validaÃ§Ã£o visual**
1. Corrigir a cor dos SVGs pretos que ignoram a cor padrÃ£o roxa do tema. Os Ã­cones das barras de ferramentas devem seguir a cor padrÃ£o configurada pelo usuÃ¡rio, inclusive nos estados selecionado e nÃ£o selecionado; a cor deve continuar personalizÃ¡vel.
2. Corrigir o SVG/Ã­cone da estaÃ§Ã£o de arquivos que fica branco quando nÃ£o estÃ¡ selecionado, garantindo consistÃªncia com a cor configurada da barra.
3. Corrigir a cor do Ã­cone/selo de verificaÃ§Ã£o, que nÃ£o acompanha a paleta definida, e reduzir seu tamanho excessivo sem prejudicar a legibilidade.
4. Padronizar visualmente o controle de ativar/desativar de RepositÃ³rios Remotos com o mesmo componente, dimensÃµes, alinhamento e comportamento visual dos controles das demais extensÃµes. NÃ£o deve parecer um controle de categoria diferente.
5. Corrigir a animaÃ§Ã£o de entrada dos Ã­cones/controles da barra de ferramentas: quando a extensÃ£o de RepositÃ³rios Remotos for ativada e seu Ã­cone for inserido, ele tambÃ©m deve executar a animaÃ§Ã£o padrÃ£o de entrada, sem aparecer abruptamente. Aplicar a regra de forma uniforme a elementos inseridos dinamicamente.
6. Corrigir as diferenÃ§as de borda do `main-content`, mantendo o padrÃ£o visual e a espessura/raio/alinhamento coerentes com os demais painÃ©is.
7. Na Ã¡rea de mÃºsicas, remover a aÃ§Ã£o/elemento literal de botÃ£o â€œCopiar dadosâ€. Os dados de mÃºsica devem permitir seleÃ§Ã£o normal de texto pelo usuÃ¡rio, exibindo o realce de seleÃ§Ã£o azul nativo, em vez de oferecer um botÃ£o de cÃ³pia.
8. Remover a largura mÃ¡xima que limita o chat da IA. Quando Options estiver expandido e o espaÃ§o horizontal ficar insuficiente, o editor deve ser ocultado/recolhido para priorizar o chat; deve ser possÃ­vel trazer o editor de volta reduzindo a largura do chat ou usando os atalhos disponÃ­veis.
9. Aplicar a mesma lÃ³gica de distribuiÃ§Ã£o de espaÃ§o ao painel Options: ao expandi-lo/esticÃ¡-lo atÃ© consumir o espaÃ§o disponÃ­vel, o editor deve ceder espaÃ§o e ser ocultado/recolhido; deve voltar quando Options for reduzido/recolhido. Evitar lacunas, sobreposiÃ§Ãµes e saltos de layout.
10. Validar visualmente a interaÃ§Ã£o entre Options, chat da IA e editor em diferentes larguras, incluindo expansÃ£o mÃ¡xima, reduÃ§Ã£o, retorno do editor, alternÃ¢ncia de painÃ©is e uso dos atalhos.
11. Validar visualmente todos os itens desta frente que afetem aparÃªncia ou posicionamento: cores dos SVGs, selo de verificaÃ§Ã£o, controles de extensÃµes, animaÃ§Ãµes da barra, bordas, seleÃ§Ã£o de texto e responsividade. Corrigir regressÃµes encontradas antes de concluir.

**Regras de integraÃ§Ã£o e aceite**
- As duas IAs devem trabalhar exclusivamente nas respectivas branches: ChatGPT em `chatgpt-ajustes-funcionais` e OpenCode em `opencode-ajustes-visuais`.
- O ChatGPT deve fornecer ao OpenCode os estados, eventos, classes/atributos ou contratos necessÃ¡rios para conectar a interface Ã s funcionalidades, sem tentar declarar validaÃ§Ã£o visual concluÃ­da.
- O OpenCode deve consumir os contratos funcionais definidos pelo ChatGPT e nÃ£o duplicar persistÃªncia, lÃ³gica de atalhos ou regras de negÃ³cio na camada visual.
- NÃ£o considerar a frente concluÃ­da atÃ© que ambas as partes estejam prontas, os testes funcionais tenham sido executados e a validaÃ§Ã£o visual do OpenCode esteja registrada.
- NÃ£o fazer merge entre as branches atÃ© solicitaÃ§Ã£o explÃ­cita do usuÃ¡rio apÃ³s a revisÃ£o das duas entregas.


## 17. Checklist final

- [ ] Li este guia e a documentaÃ§Ã£o relevante.
- [ ] Examinei a branch atual e preservei o trabalho existente.
- [ ] Confirmei o comportamento atual antes de modificar.
- [ ] Identifiquei as plataformas afetadas.
- [ ] Preservei funcionalidades e contratos existentes.
- [ ] NÃ£o incluÃ­ credenciais ou dados sensÃ­veis.
- [ ] Tratei erros e estados alternativos relevantes.
- [ ] Executei verificaÃ§Ãµes possÃ­veis e registrei resultados reais.
- [ ] Revisei o diff completo.
- [ ] Atualizei a documentaÃ§Ã£o necessÃ¡ria.
- [ ] Atualizei a assinatura se modifiquei arquivos do projeto.
- [ ] Registrei pendÃªncias e limitaÃ§Ãµes.
- [ ] NÃ£o fiz merge, force push ou operaÃ§Ã£o destrutiva sem autorizaÃ§Ã£o.

---

## Regra final

Explore, experimente e melhore o DarkStudio com iniciativa. Entregue soluÃ§Ãµes Ãºteis, completas, seguras e revisÃ¡veis, respeitando o produto, o trabalho existente e as decisÃµes do responsÃ¡vel pelo projeto.

---

## Registros de alteraÃ§Ãµes

| Data e hora | Modelo | Resumo | ReferÃªncia |
| --- | --- | --- | --- |
| 2026/12/14 10:50 -03:00 | GPT [6 - GPT-6] | Registrou a frente de correÃ§Ãµes de interface, configuraÃ§Ãµes e estabilidade, dividiu responsabilidades entre ChatGPT e OpenCode e definiu branches paralelas sem implementar as funcionalidades. | Branch `Fix-Design` |
| 2026/12/14 11:00 -03:00 | GPT [6 - GPT-6] | Padronizou os controles de extensÃµes com Material Web, generalizou a entrada sequencial da barra de ferramentas e documentou a preparaÃ§Ã£o para Crowdin sem alterar o motor i18n. | Branch `Fix-Design` |
| 2026/12/14 00:05 -03:00 | GPT [6 - GPT-6] | Separou extensÃµes integradas das instaladas pelo usuÃ¡rio, finalizou a extensÃ£o remota controlÃ¡vel, adicionou prÃ©vias e status de verificaÃ§Ã£o, preservou o Cookie7Sided com o SVG solicitado e removeu o blur do texto. | Branch `Fix-Design` |
| 2026/12/14 11:00 -03:00 | GPT [6 - GPT-6] | Separou catÃ¡logo informativo de extensÃµes e gerenciamento em Options; adicionou suporte a descriÃ§Ãµes detalhadas e galerias de capturas. | Branch `Fix-Design` |
| 2026/12/14 00:36 -03:00 | GPT [6 - GPT-6] | Adiciona extraÃ§Ã£o local de paleta da capa do Now Playing e ajuste condicional de contraste para o tÃ­tulo e artista. | Branch `Fix-Design` |
| 2026/12/14 11:00 -03:00 | ChatGPT [6 - GPT-6] | Corrigiu o encaminhamento das funÃ§Ãµes GitHub no Electron e o retorno do OAuth ao aplicativo. | Branch `chatgpt-ajustes-funcionais`; commit `5bf35db` |
| 2026/12/14 11:00 -03:00 | ChatGPT [6 - GPT-6] | Corrigiu o estado persistido da extensÃ£o remota e adicionou `Ctrl+K U` para fechar abas salvas sem descartar alteraÃ§Ãµes remotas. | Branch `chatgpt-ajustes-funcionais`; commit `328e3f9` |
| 2026/12/14 11:00 -03:00 | ChatGPT [6 - GPT-6] | Corrigiu o encaminhamento da sessÃ£o OAuth no Desktop e expÃ´s o estado responsivo dos painÃ©is para a interface. | Branch `chatgpt-ajustes-funcionais`; commits `8358820`, `454c1f4` |
| 2026/12/14 00:36 -03:00 | GPT [6 - GPT-6] | Renomeia GitLens para DarkLens, trata ferramentas internas como extensÃµes, remove o selo da assinatura, libera seleÃ§Ã£o de texto, adiciona cÃ³pia dos dados de mÃ­dia e melhora o espaÃ§amento das configuraÃ§Ãµes. | Branch `Fix-Design` |
| 2026/12/13 23:18 -03:00 | Big Pickle [opencode - big-pickle] | Corrigiu a capa vazia do Now Playing, moveu a arte para o canto inferior esquerdo da pÃ¡gina e as informaÃ§Ãµes para a faixa livre acima da aba de linguagem, sem sobreposiÃ§Ãµes; estabilizou o espaÃ§amento pÃ³s-inicializaÃ§Ã£o do rodapÃ©. | Branch `Fix-no-reprodutor-de-musica` |
| 2026/12/14 | ChatGPT [GPT-6] | Tornou a detecção automática de CSS dependente de seletores e declarações válidas, evitando classificar textos comuns como CSS. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | ChatGPT [GPT-6] | Amplia o indicador Code Language com contagem de problemas, linguagem, caracteres, arquivo e linhas, usando rótulos traduzidos nos catálogos disponíveis. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | ChatGPT [GPT-6] | Moveu o manifesto de versão para `Extras/Assets/version.json` e preparou os arquivos canônicos `settings.json` e `keys.json` em `Extras/settings/`. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | ChatGPT [GPT-6] | Concluiu a persistência das preferências em `settings.json`, a personalização dos atalhos em `keys.json`, os modelos editáveis do Code Language, a edição direta dos JSONs e a proteção contra fechamento com alterações pendentes. A abertura dos JSONs como abas do editor permanece pendente. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | ChatGPT [GPT-6] | Corrige a renomeação inline de arquivos: Espaço é digitado normalmente, Enter confirma e Escape cancela sem propagação para o botão pai. | Branch `chatgpt-ajustes-funcionais` |
| 2026/12/14 | OpenCode | Adiciona espaçamento entre `main-content` e o painel de notificações no desktop sem alterar a coluna ou posição do `options`; validar visualmente em desktop e mobile. | Branch `opencode-ajustes-visuais` |
| 2026/12/15 | Big Pickle [opencode - big-pickle] | Ajustou cores dos ícones da barra para seguir o tema (SVGs com currentColor), substituiu ícone quebrado de Repositórios Remotos e fez merge das branches chatgpt-ajustes-funcionais e Fix-Design na opencode-ajustes-visuais. | Branch `opencode-ajustes-visuais` |

