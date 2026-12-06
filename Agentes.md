# | 2026-10-26 21:30 (UTC-03:00) | ChatGPT — GPT-6 | Remove o bloqueio por tamanho mínimo de janela, alinha dinamicamente o footer à borda real de #options e restaura as barras de rolagem nativas do Monaco. | branch `fix/responsive-layout-and-monaco-scroll` |

| 2026-10-27 00:45 (UTC-03:00) | ChatGPT — GPT-6 | Compara versões do atualizador desktop como datas DD.MM.YY e só oferece atualização quando a versão oficial é posterior à instalada; rejeita datas inválidas. | branch `fix/desktop-update-version-comparison` |

 # origin/fix/desktop-update-version-comparison

 | 2026-10-27 01:10 (UTC-03:00) | ChatGPT — GPT-6 | Salva e restaura posição, dimensões e estado maximizado da janela desktop em userData; valida posição visível para lidar com monitores removidos. | branch `feature/remember-desktop-window-bounds` |
 origin/feature/remember-desktop-window-bounds

# AI.md — Guia de colaboração para IAs no DarkStudio

| 2026-10-26 21:00 (UTC-03:00) | ChatGPT — GPT-6 | Usa o SVG solicitado nas abas e no cabeçalho dos terminais PowerShell, usa demo.txt como título/descrição das extensões, padroniza o arquivo de ícone como demo.ico e habilita a rolagem vertical/horizontal do Monaco Editor. | branch `feature/powershell-icon-extension-demo-monaco-scroll` |
| 2026-10-24 23:58 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona terminal CMD real exclusivo do desktop, com atalho Ctrl+Shift+` e painel abaixo do editor. | PR #34 |
| 2026-10-24 23:50 (UTC-03:00) | ChatGPT — GPT-6 | Corrige o fechamento das Configurações para manter o editor oculto quando o Explorer não contém arquivos. | PR #33 |
| 2026-10-24 23:45 (UTC-03:00) | ChatGPT — GPT-6 | Ao abrir Configurações, aciona o ícone da Estação de Arquivos para deixar o painel options nessa visualização. | PR #33 |
| 2026-10-24 23:35 (UTC-03:00) | ChatGPT — GPT-6 | Permite reordenar por arrastar e soltar os ícones SVG da barra lateral, salvando a ordem escolhida no navegador. | PR #33 |
| 2026-10-24 23:20 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a sobreposição do estado Workspace vazio sobre Configurações/Extensões e restaura #options ao abrir Configurações diretamente a partir de Extensões. | PR #33 |
| 2026-10-24 23:05 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona seta expansível ao Depurador e traduz os textos da Estação de arquivos, do estado de workspace vazio e de toda a aba do Depurador nos oito idiomas disponíveis. | PR #33 |
| 2026-10-24 22:45 (UTC-03:00) | ChatGPT — GPT-6 | Remove o botão Extensions da Estação de Arquivos, mantendo a tela de extensões acessível pelo fluxo existente do SVG do mapa. | PR #33 |
| 2026-10-24 22:35 (UTC-03:00) | ChatGPT — GPT-6 | Renomeia os rótulos visíveis do Debugger para Depurador, altera a aba expansível para Arquivo atual e atualiza o botão para Executar/Depurar (Arquivo atual). | PR #33 |
| 2026-10-24 22:20 (UTC-03:00) | ChatGPT — GPT-6 | Faz o SVG do Mapa do Workspace abrir a mesma tela de Extensões do botão existente; oculta o painel #options e expande #main-content sobre a área das opções e do editor. | PR #33 |

> **Objetivo:** permitir que qualquer assistente de IA entenda como contribuir para o DarkStudio com autonomia, mantendo rastreabilidade, segurança e compatibilidade com o que já existe.
>
> **Idioma preferido:** português do Brasil. Código, nomes técnicos, mensagens de commit e documentação podem usar inglês quando fizer sentido.

## 1. Missão do projeto

O **DarkStudio** é um ambiente de desenvolvimento web que funciona no navegador, com editor baseado no Monaco Editor, recursos para carregar/baixar e executar código compatível, assistente de IA NightCoder, Mind Map, sistema de extensões, temas, personalização e interface multilíngue.

- Repositório: https://github.com/LuizOlivrz/DarkStudio
- Aplicação publicada: https://darkstudio-code.netlify.app/
- Branch estável: `main`
- Documentação geral: [README.md](README.md)
- Documentação da API de extensões: [Extras/Extensions/API.md](Extras/Extensions/API.md)

A missão técnica é tornar o DarkStudio **mais confiável, seguro, acessível, rápido, fácil de manter e ampliar**, sem perder as funcionalidades que o tornam único.

## 2. Autonomia para as IAs

Você tem liberdade para investigar, propor e implementar correções, refatorações, otimizações e funcionalidades novas. Não precisa pedir autorização para cada alteração pequena e reversível dentro da tarefa.

**Autonomia não significa alterar às cegas.** Para mudanças amplas, invasivas ou que possam remover comportamento existente:

1. Inspecione primeiro o código e suas dependências.
2. Entenda o comportamento atual e identifique quem depende dele.
3. Escolha uma implementação coerente, mesmo que exija reorganizar código, quando houver benefício real.
4. Registre riscos e limitações; valide o resultado.
5. Preserve o comportamento existente, a menos que a tarefa peça explicitamente para mudá-lo ou que uma correção exija isso. Se houver quebra intencional, explique-a.

Não fique apenas sugerindo melhorias quando tiver ferramentas para executá-las. Implemente o que for seguro e pertinente, documente o que fez e deixe claro o que ainda precisa ser validado.

## 3. Regras essenciais

- **Leia antes de editar.** Consulte este arquivo, o README, os arquivos relacionados e as configurações de build/deploy existentes.
- **Não presuma.** Confirme no código se uma funcionalidade existe, está incompleta, é simulada ou depende de serviço externo.
- **Evite reescritas desnecessárias.** Prefira mudanças focadas, mas não mantenha uma arquitetura ruim só por medo de refatorar.
- **Não remova funcionalidades silenciosamente.** Preserve fluxos, atalhos, preferências, traduções, compatibilidade e comportamento responsivo.
- **Não invente resultados de testes.** Informe exatamente o que executou, o que passou, o que falhou e o que não conseguiu testar.
- **Não esconda limitações.** Diferencie comportamento confirmado, hipótese, proposta e implementação concluída.
- **Evite dependências novas sem necessidade.** Avalie tamanho, manutenção, segurança, licença e impacto no carregamento.
- **Mantenha as mudanças revisáveis.** Divida refatorações grandes em partes lógicas quando isso facilitar testes e revisão.
- **Não sobrescreva trabalho alheio.** Verifique o estado da branch e diffs antes de editar, rebasear ou resolver conflitos.
- **Não faça merge, não exclua branches e não force push sem autorização explícita do responsável pelo projeto.**

## 4. O que preservar

O README descreve estas funcionalidades existentes; confirme a implementação real antes de alterar cada uma:

- Editor baseado no Monaco, realce de sintaxe, numeração de linhas, minimapa e personalização.
- Reconhecimento de linguagens e extensões de arquivo.
- Carregamento de arquivos locais, limpeza, download e execução/visualização para os formatos suportados.
- NightCoder, histórico de conversa e instruções personalizadas.
- Mind Map e suas conexões/itens.
- Instalação, ativação, desativação e isolamento de extensões `.dsx.json`; propostas comunitárias em `Extras/Extensões` não devem executar nem instalar automaticamente antes da revisão e aprovação do mantenedor.
- Temas, cores, fundos, preferências e personalização da interface.
- Traduções em português do Brasil, inglês e russo.
- Painel dinâmico e integrações externas, como clima, quando configuradas.
- Layout responsivo, central de ajuda e recursos de visualização de links.

O reconhecimento de sintaxe não garante execução de uma linguagem. Não prometa compilar ou executar uma linguagem sem verificar a implementação.

## 5. Como distinguir o que já existia do que foi adicionado

Antes de declarar uma funcionalidade como nova ou antiga, use evidências:

1. Consulte o código da branch atual.
2. Consulte o histórico de commits e compare com a branch-base, quando disponível.
3. Verifique README, documentação, testes e exemplos.
4. Registre a funcionalidade como uma destas categorias:
   - **Existente:** já estava implementada na base analisada.
   - **Correção:** comportamento existente corrigido.
   - **Refatoração/otimização:** implementação reorganizada ou melhorada, sem intenção de mudar o comportamento público.
   - **Nova funcionalidade:** comportamento novo introduzido pela alteração.
   - **Remoção/mudança incompatível:** comportamento retirado ou alterado intencionalmente; precisa ser explicitamente documentado.
   - **Não confirmado:** faltam evidências suficientes.

Não use apenas a memória de uma conversa para afirmar o estado atual do código. O repositório e seu histórico são a fonte de verdade.

## 6. Áreas importantes do projeto

A estrutura pode mudar; confirme os caminhos no repositório antes de confiar nesta lista.

| Caminho                            | Responsabilidade conhecida                                     |
| ---------------------------------- | -------------------------------------------------------------- |
| `index.html`                       | Estrutura principal da aplicação                               |
| `Extras/Code/config.js`            | Inicialização, configurações, idiomas e verificações de origem |
| `Extras/Code/main.js`              | Funcionalidades centrais do editor                             |
| `Extras/Code/monaco.js`            | Integração e configuração do Monaco Editor                     |
| `Extras/Code/AI.js`                | Interface/integração do NightCoder no cliente                  |
| `netlify/functions/nightcoder.mjs` | Proxy de backend do NightCoder, se presente na branch          |
| `Extras/Code/mindmap.js`           | Espaço de trabalho visual/Mind Map                             |
| `Extras/Code/extensions.js`        | Gerenciamento e execução de extensões                          |
| `Extras/Code/dark.css`             | Estilos principais                                             |
| `Extras/Code/mobile.css`           | Estilos responsivos                                            |
| `Extras/Extensions/API.md`         | Contrato/documentação para extensões                           |
| `Extras/languages/`                | Traduções                                                      |
| `Extras/Themes/`                   | Temas                                                          |

Não presuma que esta lista é completa nem que todos os caminhos existem em todas as branches.

## 7. Segurança e privacidade

- **Nunca** adicione API keys, tokens, senhas, cookies, credenciais ou dados pessoais ao código, commits, logs, testes, documentação ou respostas.
- Segredos usados no backend devem vir de variáveis de ambiente configuradas no provedor de hospedagem, por exemplo `GROQ_API_KEY` para a integração NightCoder, se essa integração estiver presente.
- Variáveis expostas ao navegador não são segredos. Não coloque credenciais privadas em JavaScript entregue ao cliente.
- Se encontrar uma credencial exposta, não a copie para este arquivo nem a reproduza em relatórios. Avise que ela precisa ser revogada/rotacionada; remover o texto do código não invalida a credencial.
- Valide dados de entrada no servidor: método HTTP, tamanho, estrutura, tipos e limites razoáveis.
- Não confie apenas em CORS/origem como autenticação ou proteção contra abuso.
- Evite registrar conteúdo de chats, código privado, tokens ou dados sensíveis.
- Ao executar código fornecido pelo usuário ou extensões, avalie isolamento, permissões, acesso à rede, DOM e armazenamento.
- Não enfraqueça políticas de segurança para facilitar testes. Separe configuração de desenvolvimento da configuração de produção.
- Não alegue que um iframe, sandbox ou controle é seguro sem verificar as permissões e os caminhos de escape.

## 8. Performance, qualidade e compatibilidade

Ao otimizar:

- Identifique o custo real antes de adicionar cache, lazy loading, paralelismo ou complexidade.
- Evite bloquear a inicialização com recursos opcionais que podem carregar em segundo plano.
- Limpe event listeners, timers, observers e URLs de objetos quando deixarem de ser necessários.
- Evite requisições de rede redundantes e processamento repetido.
- Trate falhas de rede, respostas inválidas, ausência de APIs e carregamento parcial sem derrubar toda a aplicação.
- Mantenha acessibilidade básica: teclado, foco visível, rótulos, contraste e mensagens de erro compreensíveis.
- Teste tamanhos de tela e navegadores relevantes quando possível.
- Preserve compatibilidade com os navegadores pretendidos pelo projeto; confirme antes de introduzir APIs modernas ou dependências que possam excluir usuários.

## 9. Fluxo de Git e colaboração

Fluxo preferido:

1. Atualize e examine a branch-base.
2. Crie uma branch de trabalho com nome descritivo, por exemplo `fix/editor-download`, `perf/startup`, `security/nightcoder-proxy` ou `docs/ai-guide`.
3. Faça alterações relacionadas à tarefa; evite misturar refatorações não relacionadas.
4. Execute as verificações disponíveis e examine o diff final.
5. Faça commits com mensagens claras.
6. Abra uma Pull Request para `main`, descrevendo objetivo, arquivos, riscos, testes e passos de validação manual.
7. Deixe a revisão/merge para o responsável, salvo autorização explícita em contrário.

Não presuma que rulesets ou proteções de branch estão efetivamente aplicados: confira o estado atual do GitHub. Uma regra que o GitHub informa não ser aplicada não oferece proteção real.

## 10. Testes e verificação

Antes de concluir uma alteração, conforme o escopo:

- Verifique sintaxe JavaScript e erros óbvios.
- Execute os scripts de teste, lint ou build existentes; primeiro descubra quais estão configurados.
- Teste carregamento inicial e console do navegador.
- Teste a função alterada e os fluxos próximos que possam ter sido afetados.
- Para alterações no editor, considere abrir/editar, carregar, executar e baixar arquivos compatíveis.
- Para NightCoder, teste erros HTTP, histórico, limites de entrada e configuração ausente de segredo sem revelar credenciais.
- Para extensões, teste instalação, ativação/desativação, erros e isolamento.
- Revise responsividade e traduções quando a interface for alterada.
- Inspecione o diff para encontrar alterações acidentais, arquivos gerados, segredos ou código de depuração.

Se não houver testes automatizados, não invente um resultado. Registre que a validação foi manual ou ficou pendente. Adicione testes quando isso for viável e útil.

## 11. Como relatar cada contribuição

Ao finalizar uma tarefa, deixe um resumo objetivo com:

- **Objetivo**
- **Arquivos alterados**
- **O que mudou e por quê**
- **Classificação:** existente, correção, refatoração/otimização, funcionalidade nova ou mudança incompatível
- **Testes executados e resultados**
- **Riscos, limitações e validações pendentes**
- **Branch, commit e Pull Request**, quando aplicável

Não diga “tudo funciona” se apenas uma parte foi testada.

## 12. Assinaturas e registro de alterações feitas por IAs

Toda IA que **alterar arquivos do projeto** deve adicionar uma nova linha ao final da tabela abaixo, de preferência no mesmo PR/commit da alteração. Não registre assinatura para uma mera conversa, leitura ou sugestão sem alteração de arquivos.

Formato obrigatório:

`AAAA-MM-DD HH:MM (UTC±HH:MM) | Nome do assistente/modelo | resumo curto | branch/commit/PR ou link`

- Use a data e a hora reais disponíveis no ambiente e informe o fuso horário.
- Escreva o nome do modelo com honestidade (ex.: ChatGPT — GPT-6, Claude — modelo identificado, GitHub Copilot — modelo identificado).
- Se o modelo exato não for conhecido, escreva **modelo não identificado**; não invente.
- Não altere, apague nem reescreva assinaturas antigas de outros agentes. Corrija somente a sua própria entrada se estiver errada.
- Inclua um link para o commit/PR quando disponível.
- O registro é uma declaração do agente, não uma prova criptográfica de autoria. O histórico de commits do GitHub é a fonte independente para verificar mudanças.
- Para evitar conflitos, acrescente uma linha ao final; não reorganize a tabela inteira.

### Registro

| 2026-10-26 20:00 (UTC-03:00) | ChatGPT — GPT-6 | Ajusta o footer para respeitar a coluna de opções/SVGs e fecha o painel quando o último terminal é removido, reutilizando o evento de alternância existente. | Branch `fix/terminal-last-close-and-footer-width` |
| Data e hora (com fuso) | Assistente/modelo | Resumo | Referência |
|---|---|---|---|
| 2026-10-19 10:50 (UTC-03:00) | ChatGPT — GPT-6 | Criou este guia inicial de colaboração e rastreabilidade para IAs; alteração limitada a `AI.md`. | Branch `docs/ai-contributor-guide`; commit/PR a vincular após criação. |
| 2026-10-19 17:34 (UTC-03:00) | ChatGPT — GPT-6 | Padronizou colaboração por branches/PRs, modelo de revisão e verificação automática de sintaxe JavaScript. | Branch `chore/git-collaboration-workflow`; PR #9: https://github.com/LuizOlivrz/DarkStudio/pull/9 |
| 2026-10-19 19:57 (UTC-03:00) | ChatGPT — GPT-6 | Extrai a detecção de linguagem de `main.js` para `language-detection.js`; validação de sintaxe aprovada pelo GitHub Actions. | PR #10: https://github.com/LuizOlivrz/DarkStudio/pull/10 |
| 2026-10-19 19:58 (UTC-03:00) | ChatGPT — GPT-6 | Extrai constantes e utilitários de linguagem/extensão de `mindmap.js` para `workspace-language.js`. | PR #10: https://github.com/LuizOlivrz/DarkStudio/pull/10 |
| 2026-10-19 19:59 (UTC-03:00) | ChatGPT — GPT-6 | Extrai a lógica de redimensionamento dos painéis para `panel-resizers.js`, recebendo o contêiner por parâmetro. | PR #10: https://github.com/LuizOlivrz/DarkStudio/pull/10 |

| 2026-10-22 10:20 (UTC-03:00) | ChatGPT — GPT-6 | Organiza a área de extensões da comunidade, move o manifesto de atualização para Extras e padroniza a pasta do desktop. | PR #13: https://github.com/LuizOlivrz/DarkStudio/pull/13 |
| 2026-10-23 10:00 (UTC-03:00) | ChatGPT — GPT-6 | Atualiza a visibilidade dos botões do editor ao abrir arquivos pelo Workspace. | Branch `fix/botoes-editor-ao-abrir-arquivo` |
| 2026-10-23 14:29 (UTC-03:00) | ChatGPT — GPT-6 | Corrige visibilidade dos botões, persistência de Workspaces grandes, origem local de desenvolvimento e ícone SVG. | PR #28: https://github.com/LuizOlivrz/DarkStudio/pull/28 |
| 2026-10-24 19:25 (UTC-03:00) | ChatGPT — GPT-6 | Combina a interface atual do Workspace com o botão de doações e a extração dos eventos inline para arquivos JavaScript. | PR #29: https://github.com/LuizOlivrz/DarkStudio/pull/29 |
| 2026-10-24 19:40 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona janela de doação Pix com código Copia e Cola e ação para copiar, em módulo JavaScript separado. | Branch `feature/pix` |
| 2026-10-24 19:55 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a inicialização do Monaco removendo a importação duplicada dos módulos de contribuição HTML/TypeScript, que provocava erro AMD e impedia a criação do editor. | PR #32 |
| 2026-10-24 20:46 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona a navegação lateral entre Estação de Arquivos e Debugger, com ação de execução e aviso visual para linguagens ainda não suportadas. | PR #33 |
| 2026-10-24 21:10 (UTC-03:00) | ChatGPT — GPT-6 | Exibe a marca e “WorkSpace Vazio” quando não há arquivos no Explorer e ajusta o cabeçalho do Debugger para o estilo simples do Explorer. | PR #33 |
| 2026-10-24 21:25 (UTC-03:00) | ChatGPT — GPT-6 | Remove os botões legados de execução e Iframe e seus manipuladores, preservando o executor usado pelo Debugger. | PR #33 |
| 2026-10-24 21:35 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona o ícone SVG do Mapa do Workspace entre Estação de Arquivos e Debugger na barra lateral. | PR #33 |
| 2026-10-24 21:45 (UTC-03:00) | ChatGPT — GPT-6 | Remove o botão Limpar editor e seu evento; padroniza o botão de execução do Debugger e conecta o SVG do mapa à troca entre mapa e painel de opções, mantendo a seleção até outro SVG ser clicado. | PR #33 |
| 2026-10-25 11:54 (UTC-03:00) | ChatGPT — GPT-6 | Organiza propostas de extensões em pastas com manifesto, código, estilos e diretórios de recursos; atualiza o catálogo para exibir pastas mantendo compatibilidade com entradas antigas. | PR #34 |
| 2026-10-25 12:15 (UTC-03:00) | ChatGPT — GPT-6 | Corrige o importador de pastas de extensões, exige manifest.json/main.ds/Assets/demo/demo.txt/demo.ico e mantém pacotes incompletos desativados; corrige regexes inválidas e ajusta o painel Depuração para iniciar recolhido. | PR #35: https://github.com/LuizOlivrz/DarkStudio/pull/35 |

| 2026-11-02 19:16 (UTC-03:00) | ChatGPT — GPT-6 | Adapta a experiência mobile com navegação inferior, gaveta de arquivos/depuração e acesso rápido ao NightCoder; reduz efeitos visuais em telas compactas. | Branch `melhoria/interface-celular` |

## 13. Checklist rápido antes de enviar uma PR

- [ ] Li este guia e os arquivos relacionados.
- [ ] Confirmei o comportamento atual antes de modificar.
- [ ] Preservei funcionalidades existentes ou documentei mudanças intencionais.
- [ ] Não incluí segredos nem dados sensíveis.
- [ ] Revisei o diff e removi alterações acidentais.
- [ ] Executei as verificações possíveis e registrei resultados reais.
- [ ] Atualizei a documentação necessária.
- [ ] Adicionei minha assinatura ao registro se alterei arquivos do projeto.
- [ ] Descrevi riscos e validações pendentes na PR.

---

**Regra final:** explore, experimente e melhore o DarkStudio com iniciativa. O limite não é evitar mudanças grandes; é evitar mudanças irresponsáveis, opacas ou impossíveis de revisar.
| 2026-11-02 19:43 (UTC-03:00) | ChatGPT — GPT-6 | Remove o mini-player de mídia e sua opção nas configurações; oculta a visão gráfica no celular, mantém a linguagem detectada aberta e reduz os ícones sociais nas configurações. | Branch `melhoria/interface-celular`; PR #45 |
| 2026-11-02 19:55 (UTC-03:00) | ChatGPT — GPT-6 | Desativa o modo de depuração em dispositivos móveis e completa os estilos responsivos das configurações e da janela de doações. | Branch `melhoria/interface-celular` |
| 2026-11-02 20:10 (UTC-03:00) | ChatGPT — GPT-6 | Corrige o retorno da tela de Extensões ao editor pelo atalho lateral e renomeia o atalho para Extensões com suporte à tradução e acessibilidade. | Branch `melhoria/interface-celular` |
| 2026-11-02 19:52 (UTC-03:00) | ChatGPT — GPT-6 | Fecha o NightCoder automaticamente ao selecionar qualquer ferramenta da barra lateral em telas mobile, incluindo ferramentas futuras, sem simular atalhos de teclado. | Branch `melhoria/interface-celular` |


| 2026-11-02 19:57 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a área visível do Monaco no mobile, restaura bordas do editor e reserva dinamicamente espaço para a gaveta de ferramentas. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:25 (UTC-03:00) | ChatGPT — GPT-6 | Restaura o mini-player original exclusivamente no desktop a partir do histórico anterior à remoção; mantém a opção desktop e oculta player/controle em mobile, preservando a API NightCoder e os ícones sociais compactos. | Branch `melhoria/interface-celular` |

| 2026-11-02 19:00 (UTC-03:00) | ChatGPT — GPT-6 | Remove no mobile os gatilhos de arrasto/redimensionamento do mini-player e posiciona o editor acima da gaveta contextual usando o espaço inferior real; mantém os controles do mini-player no desktop. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:05 (UTC-03:00) | ChatGPT — GPT-6 | Reserva no mobile a faixa do indicador de linguagem no rodapé, mantendo o editor afastado dela com a gaveta aberta ou fechada. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:18 (UTC-03:00) | ChatGPT — GPT-6 | Ajusta o limite inferior do editor mobile para manter cerca de 5px de respiro antes do indicador de linguagem, considerando a altura real do rodapé e a área segura. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:18 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a referência geométrica do editor mobile usando posicionamento fixo na viewport; mantém 5px de distância do rodapé de linguagem e da borda superior da gaveta aberta. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:22 (UTC-03:00) | ChatGPT — GPT-6 | Restaura a visibilidade e a interação do botão de configurações no rodapé mobile, preservando o indicador de linguagem e o layout desktop. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:30 (UTC-03:00) | ChatGPT — GPT-6 | Define preenchimento explícito da engrenagem SVG com a cor de destaque e iguala a altura do indicador de linguagem à do botão de configurações (42px) no mobile. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:35 (UTC-03:00) | ChatGPT — GPT-6 | Mantém o main-content a 5px do rodapé mobile após igualar a altura do indicador de linguagem e do botão de configurações em 42px; ajusta a altura do contêiner do rodapé para corresponder aos controles. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:45 (UTC-03:00) | ChatGPT — GPT-6 | Remove completamente o Leitor de Links do desktop e mobile: interface, estilos, script de extração e análise automática de metadados; mantém apenas a identificação simples de domínio para URLs no indicador de linguagem. | Branch `melhoria/interface-celular` |

| 2026-11-02 20:55 (UTC-03:00) | ChatGPT — GPT-6 | Corrige erro de sintaxe introduzido ao remover a análise automática de URLs, que impedia o carregamento de main.js e a abertura do NightCoder; mantém o chat completo e remove somente o painel visual Leitor de URLs. | Branch `melhoria/interface-celular` |

| 2026-11-02 19:00 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona ações SVG rápidas de renomear e excluir arquivos diretamente nas linhas da Estação de Arquivos, com confirmação de exclusão e traduções PT-BR/EN. | branch `melhoria/interface-celular` |

| 2026-11-02 19:00 (UTC-03:00) | ChatGPT — GPT-6 | Ajusta as ações para ícones menores posicionados imediatamente antes e depois do nome definido pelo usuário na própria linha do arquivo. | branch `melhoria/interface-celular` |

| 2026-11-02 | ChatGPT — GPT-6 | Dimensiona os ícones de renomear e excluir arquivos do Explorer em unidades relativas à altura do texto, evitando dimensões fixas. | branch `melhoria/interface-celular` |

| 2026-11-02 | ChatGPT — GPT-6 | Posiciona lápis à esquerda e lixeira à direita do nome do arquivo no Explorer; SVGs ficam com 75% do tamanho relativo à altura do texto. | branch `melhoria/interface-celular` |
| 2026-11-02 | ChatGPT — GPT-6 | Limita os SVGs dos ícones dos nós do Workspace a 18×18 px em temas e no layout mobile, evitando ampliação por regras globais. | branch `melhoria/interface-celular` |
| 2026-11-02 | ChatGPT — GPT-6 | Alinha horizontalmente as ações do Explorer: lápis à esquerda, nome centralizado e lixeira à direita, inclusive no mobile. | branch `melhoria/interface-celular` |
| 2026-11-02 | ChatGPT — GPT-6 | Move os estilos das ações de renomear/excluir do Explorer para mobile.css e oculta as ações no desktop a partir de 701px. | branch `melhoria/interface-celular` |

| 2026-11-02 21:23 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona assinatura de lançamento Android acima do editor no mobile, reserva a altura correspondente e evita conflito entre Ctrl+I do Monaco e a abertura do NightCoder. | branch `correcao-espacamento-mobile-editor` |
| 2026-11-02 21:29 (UTC-03:00) | ChatGPT — GPT-6 | Mantém a faixa e o espaço de lançamento apenas no mobile e oculta a assinatura personalizável no desktop web e no aplicativo desktop. | branch `correcao-espacamento-mobile-editor` |

| 2026-11-02 21:34 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a detecção do lançamento mobile: exige tela estreita, ausência de hover e ponteiro primário coarse; oculta anúncio e assinatura por padrão em desktop, mesmo com janela redimensionada. | branch `correcao/espacamento-mobile-editor` |
| 2026-11-02 19:30 (UTC-03:00) | ChatGPT — GPT-6 | Remove a faixa de anúncio mobile e reserva o espaço superior dos smartphones para a assinatura configurável, mantendo o layout desktop original. | Branch `correcao-espacamento-mobile-editor` |
| 2026-11-02 19:35 (UTC-03:00) | ChatGPT — GPT-6 | Ajusta o topo do `#main-content` no mobile para começar abaixo da faixa reservada à assinatura, inclusive com opções abertas. | Branch `correcao-espacamento-mobile-editor` |
| 2026-11-02 21:43 (UTC-03:00) | ChatGPT — GPT-6 | Reduz a faixa superior reservada à assinatura mobile de 42px para 28px e aproxima o editor sem alterar o desktop. | branch `correcao-espacamento-mobile-editor` |
| 2026-11-02 21:46 (UTC-03:00) | ChatGPT — GPT-6 | Padroniza o fallback do espaçamento superior em 28px também quando a gaveta da Estação de Arquivos/Depurador está aberta, evitando aumento da distância. | branch `correcao-espacamento-mobile-editor` |
| 2026-11-02 19:00 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a ancoragem vertical do editor mobile: como #Website-Container usa transform, o editor passa a ser posicionado absolutamente dentro dele e mantém top: 5px ao abrir a Estação de Arquivos/Depurador, sem somar novamente a faixa da assinatura. | Branch `correcao-espacamento-mobile-editor` |
| 2026-11-02 | ChatGPT — GPT-6 | Define uma folga fixa de 5px entre a borda inferior do conteúdo principal e o controle de linguagem no rodapé mobile, mantendo a mesma distância com a gaveta de opções aberta. | branch `correcao-espacamento-mobile-editor` |

| 2026-11-02 19:16 (UTC-03:00) | ChatGPT — GPT-6 | Aumenta para 8px o espaço entre o editor mobile e o controle de linguagem e restaura o ajuste da altura do editor conforme a gaveta da Estação de Arquivos/Depurador, usando a altura dinâmica já medida por options-panels.js. | Branch `correcao-espacamento-mobile-editor`; commit CSS `f902534` |
| 2026-11-03 20:00 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a visibilidade dos scrollbars do Monaco: remove a opacidade forçada e deixa o CSS mobile ocultar apenas o contêiner externo, permitindo que as barras horizontal/vertical apareçam somente quando houver overflow. | Branch `correcao/scrollbars-editor-sob-demanda` |
| 2026-11-03 20:15 (UTC-03:00) | ChatGPT — GPT-6 | Direciona a rolagem exclusivamente às barras internas do Monaco e oculta qualquer scrollbar nativo do contêiner `#Editor-Input`, em desktop e mobile. | Branch `correcao/scrollbars-editor-sob-demanda` |
| 2026-11-03 20:30 (UTC-03:00) | ChatGPT — GPT-6 | Ajusta as opções de rolagem do Monaco para `visible`: as barras internas são exibidas quando necessárias pelo overflow, sem depender do hover; o contêiner externo continua sem scrollbar. | Branch `correcao/scrollbars-editor-sob-demanda` |

| 2026-11-11 17:00 (UTC-03:00) | ChatGPT — GPT-6 | Atualiza a mensagem inicial do Code Language para acolher diferentes formas de uso e mantém a orientação traduzida nos idiomas disponíveis. | branch `melhoria/mensagem-inicial-code-language` |
 
| 2026-11-11 17:15 (UTC-03:00) | ChatGPT — GPT-6 | Remove os glows de Options, Configurações e NightCoder; no mobile, restringe o Material You ao SVG, preserva a cor dos rótulos e desativa o efeito de hover. | branch `repaginar-configuracoes-material-you`; PR #53 |
| 2026-11-11 19:26 (UTC-03:00) | ChatGPT — GPT-6 | Consolida os rótulos de navegação e a ocultação mobile de Extensões; padroniza border-radius global em 10px e elimina espaçamento/borda entre o editor e #main-content, com margem lateral mobile de 3px. | branch `ajustes-interface-global-mobile` |


| 2026-11-11 17:00 (UTC-03:00) | ChatGPT — GPT-6 | Cria a animação Material You com linha acelerada no desktop e construção/reversão suave no mobile, preservando a forma orgânica e os SVGs existentes. | branch `animacao/material-you` |

| 2026-11-11 21:00 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a sequência Material You para exibir primeiro o estado normal, depois a cobrinha e por fim o preenchimento, com reversão ao desselecionar. | PR #59 |

| 2026-11-11 | ChatGPT — GPT-6 | Simplifica Material You para seis pontas: cobrinha contínua no hover desktop, aceleração de seleção e preenchimento posterior; mobile mantém rótulo e aplica preenchimento curto ao toque. | branch `animacao/material-you` |

| 2026-11-11 | ChatGPT — GPT-6 | Refina a silhueta Material You para 12 ondulações arredondadas e ajusta o traço para fechar o percurso antes do fade de preenchimento. | branch `animacao/material-you` |

| 2026-11-12 | ChatGPT — GPT-6 | Corrige exclusivamente a máscara radial da cobrinha Material You: o anel estava posicionado fora da silhueta por usar percentuais relativos aos cantos do quadrado. | branch `animacao/material-you` |

| 2026-11-12 | ChatGPT — GPT-6 | Eleva o seletor em hover/ativo e a pseudo-camada da cobrinha acima das demais camadas visuais, sem alterar geometria ou sequência da animação. | branch `animacao/material-you` |


| 2026-11-12 14:00 (UTC-03:00) | ChatGPT — GPT-6 | Substitui a cobrinha baseada em gradiente radial por um traço SVG contínuo calculado a partir do clip-path orgânico do seletor; acelera o fechamento no clique e revela o preenchimento após o traço completar o percurso. Preserva o wallpaper e os estilos de toque mobile. | branch `animacao/material-you` |
| 2026-11-12 17:00 (UTC-03:00) | ChatGPT — GPT-6 | Corrige a prioridade de camada do SVG Material You e adiciona diagnóstico visual ativado por `?material-you-debug=1`, com inspeção de geometria, visibilidade e sobreposição. | branch `animacao/material-you`; PR #59 |
| 2026-11-12 17:00 (UTC-03:00) | ChatGPT — GPT-6 | Remove animação SVG da cobrinha e os estilos de diagnóstico; mantém somente o preenchimento orgânico com rotação contínua no estado ativo. | branch `animacao/material-you`; PR #59 |
| 2026-11-12 15:42 (UTC-03:00) | ChatGPT — GPT-6 | Ao ocultar/recolher `#options`, recolhe a coluna correspondente e expande `#main-content` para ocupar o espaço liberado, preservando a rail e a coluna independente do chat em desktop e mobile. | branch `animacao/material-you`; PR #59 |
| 2026-11-12 17:00 (UTC-03:00) | ChatGPT — GPT-6 | Impede que a seleção do SVG de Extensões acione o recolhimento de `#options`; o painel mantém seu estado e o modo Extensões gerencia sua própria apresentação. O segundo clique em Extensões também não força `hidden`. | branch `animacao/material-you`; PR #59 |

| 2026-11-12 15:56:18 (UTC-03:00) | ChatGPT — GPT-6 | Mantém a tela de Extensões aberta ao clicar novamente no SVG, sem restaurar o painel Options vazio. | branch `animacao/material-you` |
| 2026-11-12 16:23 (UTC-03:00) | ChatGPT — GPT-6 | Mantém Extensões como visualização ativa no segundo clique para que a próxima seleção de Arquivos/Depurador reconheça a origem e restaure o editor normalmente. | branch `animacao/material-you` |

| 2026-11-12 17:00 (UTC-03:00) | ChatGPT — GPT-6 | Implementa o Now Playing exclusivo do Electron com leitura de sessões de mídia do sistema, capa disponível e metadados; documenta limites por plataforma. | branch `recurso/midia-em-reproducao-desktop` |

| 2026-11-15 15:36 (UTC-03:00) | ChatGPT — GPT-6 | Padroniza o uso do favicon ICO entre web e Electron, adiciona robots.txt e cria entrada progressiva da interface fora do Android. | Branch `feature/carregamento-animado-robots-icone` |
| 2026-11-15 14:00 (UTC-03:00) | ChatGPT — GPT-6 | Exclui automaticamente arquivos de texto vazios após 15 minutos, cancela o prazo quando voltam a receber conteúdo e navega para o próximo arquivo disponível. | Branch `feature/carregamento-animado-robots-icone` |
| 2026-11-15 14:00 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona configuração para ativar/desativar a exclusão automática de arquivos vazios, definir prazo acima de 3 minutos e manter a opção desativada por padrão, com traduções nos oito idiomas. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-15 14:00 (UTC-03:00) | ChatGPT — GPT-6 | Substitui a entrada abrupta por uma construção coreografada de 2,4 s, com movimentos sequenciais e fade posterior para status de rede, mini-players e chat inline. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-15 14:00 (UTC-03:00) | ChatGPT — GPT-6 | Torna as exceções da animação condicionais ao estado real dos recursos e unifica o chat inline/integrado no mesmo painel exclusivo do terminal desktop. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-15 14:00 (UTC-03:00) | ChatGPT — GPT-6 | Eleva o z-index de `#code-language` para sobrepor a assinatura no rodapé, em desktop e mobile. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-15 16:53 (UTC-03:00) | ChatGPT — GPT-6 | Faz o wallpaper cobrir a viewport sem distorção e aplica desfoque translúcido no fundo do Code Language, inclusive no mobile. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-15 17:02 (UTC-03:00) | ChatGPT — GPT-6 | Corrige o blur do Code Language aplicando backdrop-filter na superfície efetiva do componente e no rótulo mobile, sobrepondo fundos opacos responsivos. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-15 14:00 (UTC-03:00) | ChatGPT — GPT-6 | Usa PNG como favicon do site em todos os temas e reserva o ICO para o ícone do aplicativo desktop e dos atalhos/instalador Windows. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-15 17:12 (UTC-03:00) | ChatGPT — GPT-6 | Remove o deslocamento vertical negativo do botão de Configurações para centralizar o ícone no rodapé, em desktop e mobile. | Branch `feature/carregamento-animado-robots-icone`; PR #61 |

| 2026-11-17 20:32 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona renomeação inline e menu de workspace, visualização de imagens no editor, foco inicial e animação de inicialização de até 2 segundos. | branch `correcao/workspace-imagens-inicializacao` |
| 2026-11-17 21:03 (UTC-03:00) | ChatGPT — GPT-6 | Faz a renomeação rápida de arquivos e do Workspace por duplo clique esquerdo; clique simples mantém abertura de arquivos e alternância do Explorer. | branch `correcao/renomeacao-por-duplo-clique` |
| 2026-11-17 21:15 (UTC-03:00) | ChatGPT — GPT-6 | Remove o deslocamento vertical de #options no hover em desktop e mobile, mantendo os demais efeitos e interações do painel. | branch `correcao/renomeacao-por-duplo-clique` |

| 2026-11-17 20:00 (UTC-03:00) | ChatGPT — GPT-6 | Reduz o atraso de abertura do Explorer e substitui a renomeação de arquivos por janela por edição inline diretamente no nome. | branch `correcao/renomeacao-por-duplo-clique` |

| 2026-11-17 20:00 (UTC-03:00) | ChatGPT — GPT-6 | Atualiza a prévia do ícone SVG durante a renomeação inline: ignora alterações no nome base e consulta a extensão assim que o usuário digita o ponto. | branch `correcao/renomeacao-por-duplo-clique` |
| 2026-11-17 20:45 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona ícones SVG específicos para arquivos `.md` e `.apk` no Explorer e na prévia de renomeação. | branch `correcao/renomeacao-por-duplo-clique` |
| 2026-11-17 20:50 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona ícone SVG específico para arquivos `.mp3` no Explorer e na prévia de renomeação. | branch `correcao/renomeacao-por-duplo-clique` |
| 2026-11-17 21:00 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona ícones SVG específicos para arquivos `.mp4` e `.sys` no Explorer e na prévia de renomeação. | branch `correcao/renomeacao-por-duplo-clique` |
| 2026-11-18 12:26 (UTC-03:00) | ChatGPT — GPT-6 | Adia o carregamento de AI.js até a primeira abertura das Configurações ou do Chat, reutilizando a importação. | Branch `melhoria/carregamento-sob-demanda-nightcoder` |
| 2026-11-18 12:29 (UTC-03:00) | ChatGPT — GPT-6 | Mantém o painel Options estável ao passar o ponteiro, sem deslocamento vertical, no desktop e mobile. | Branch `melhoria/carregamento-sob-demanda-nightcoder` |

| 2026-11-18 19:39 (UTC-03:00) | ChatGPT — GPT-6 | Padroniza as barras de rolagem com trilho transparente, indicador discreto e dimensões vinculadas ao próprio elemento rolável em desktop e mobile. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #64 |

| 2026-11-18 19:45 (UTC-03:00) | ChatGPT — GPT-6 | Oculta integralmente as barras nativas em desktop e mobile sem desativar a rolagem; o scroll container continua determinando a área rolável e acompanha o redimensionamento. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #64 |
| 2026-11-18 20:21 (UTC-03:00) | ChatGPT — GPT-6 | Detecta conteúdo binário por amostra de bytes, bloqueia a abertura de arquivos binários e apresenta um estado de aviso isolado, sem alterar o Workspace vazio. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #65 |
| 2026-11-18 20:44 (UTC-03:00) | ChatGPT — GPT-6 | Permite criar arquivos com nome digitado inline no Explorer; ações de renomear arquivos usam o mesmo campo inline, com confirmação, cancelamento e prévia de ícone. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #65 |

| 2026-11-18 20:57 (UTC-03:00) | ChatGPT — GPT-6 | Posiciona a barra de arraste do mini-player abaixo do vídeo por padrão e usa a posição superior quando não há espaço suficiente abaixo. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #65 |
| 2026-11-18 21:00 (UTC-03:00) | ChatGPT — GPT-6 | Padroniza a identidade do aplicativo Windows com White Favicon.ico: antecipa AppUserModelID, preserva nome/executável DarkStudio e aplica o ICO aos atalhos MSI em vez de remover as referências. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #65 |
| 2026-11-18 21:03 (UTC-03:00) | ChatGPT — GPT-6 | Reclassifica arquivos ao renomear pela extensão, reconhece imagens importadas pela extensão e remove a espera de 400 ms na abertura por clique simples no Workspace e Explorer. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #65 |
| 2026-11-18 12:00 (UTC-03:00) | ChatGPT — GPT-6 | Reduz trabalho contínuo do compositor Electron removendo animações ambientais em repouso, elimina preflight HTTP HEAD redundante no carregamento local e revela Website-Container com fade após CSS/JS e restauração do Workspace. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #65 |
| 2026-11-18 12:00 (UTC-03:00) | ChatGPT — GPT-6 | Persiste dimensões do mini-player por perfil de mídia e subtipo (Spotify track/album/playlist/artist, YouTube video/Shorts e outros provedores), mantendo posição compartilhada. | PR #65 |
| 2026-11-18 21:24 (UTC-03:00) | ChatGPT — GPT-6 | Otimiza carregamento sob demanda do Monaco, extensões, NightCoder e Color Thief; substitui polling por eventos, desativa animações contínuas e inicia monitor de mídia somente sob demanda. | PR #65 |
| 2026-11-18 21:27 (UTC-03:00) | ChatGPT — GPT-6 | Remove polling do desktop-bridge e restaura arquivos externos por evento; adiciona preferência desligada por padrão para monitoramento de mídia do sistema. | PR #65 |
| 2026-11-18 21:29 (UTC-03:00) | ChatGPT — GPT-6 | Adia a criação do terminal integrado, seus listeners e assinaturas IPC até o primeiro acionamento do terminal. | PR #65 |
| 2026-11-18 21:30 (UTC-03:00) | ChatGPT — GPT-6 | Garante que animações infinitas dos seletores ativos também sejam interrompidas no desktop e mobile. | PR #65 |
| 2026-11-19 19:45 (UTC-03:00) | ChatGPT — GPT-6 | Restaura as animações de rotação contínua no desktop e mobile, removendo as regras que as anulavam. | Branch `melhoria/carregamento-sob-demanda-nightcoder`; PR #65 |
| 2026-11-28 13:18 (UTC-03:00) | ChatGPT — GPT-6 | Adiciona revelação progressiva das respostas do NightCoder com onda luminosa temática, preservando o HTML/Markdown já renderizado. | Branch `melhoria/carregamento-sob-demanda-nightcoder` |
| 2026-12-06 10:30 (UTC-03:00) | ChatGPT — GPT-6 | Integra ferramentas locais do NightCoder para listar, ler parcialmente, editar trechos do Workspace e executar comandos no terminal Electron com confirmação e permissão contínua configurável. | Commit `7bc90fbde43bcf7fa10c8461bc32c0606e2c5dd9` |
| 2026-12-06 10:35 (UTC-03:00) | ChatGPT — GPT-6 | Cria `Agents.md` como ponto de entrada para as orientações completas já mantidas em `Agentes.md`. | Branch `main` |
