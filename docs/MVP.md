# MVP: learn-tech

**Nível:** N3 (produto). Proposta do Claude em 10/11/2026; o autor confirma.
**Resumo:** 9 de 12 aplicáveis atendidos (02/01/2027)
**Finalizado:** não. Falta do código: LCP no celular abaixo de 2,5 s. Falta do autor: decidir a ferramenta de medição (#24, recomendação escrita) e ligar os alertas do Dependabot.

Régua: `engenharia/arquitetura/padroes.md`. "Atende" só com comando, data e resultado.

## Problema e público
Programas de estudo em ordem, com comentário, prática e quiz, além de artigos e das áreas da tecnologia explicadas, para quem quer entrar e crescer em tecnologia (página `/conheca`).

## Critérios (10/11/2026)

| # | Critério | Situação | Evidência |
|---|---|---|---|
| 1 | Problema e público claros | Atende | Programas de estudo em ordem, com comentário, prática e quiz, além de artigos e das áreas da tecnologia explicadas, para quem quer entrar e crescer em tecnologia (página `/conheca`). |
| 2 | Hipótese a validar | Atende | Acreditamos que **programas com projeto, quiz e o caso real do autor** farão **quem começa um programa ir além do primeiro módulo**. Saberemos quando **pelo menos 1 em cada 4 visitas a um programa abrir uma segunda página do mesmo programa ou da mesma trilha**. Métrica: visitas por página e páginas por visita (#24). Aceita pelo autor em 02/01/2027, sem mudar a frase da proposta ([hipoteses.md](https://github.com/douglasabnovato/learntech-content/blob/main/docs/estrategia/hipoteses.md), [learntech-content#23](https://github.com/douglasabnovato/learntech-content/issues/23)). |
| 3 | Fluxo principal completo | Atende | `npm run e2e` no learntech-content contra a produção em 20/11/2026: fluxos, acessibilidade, capturas, estabilidade e estados passaram. O workflow `e2e` roda na CI do learntech-content a cada push na `main` (sucesso em 19/11/2026) e toda segunda-feira ([learntech-content#10](https://github.com/douglasabnovato/learntech-content/issues/10)). Fluxos deste site: home abre um programa, programa 1104, artigo novo, área Marketing Tech e CRM. |
| 4 | Escopo enxuto | Atende | Seção "Fora do MVP" abaixo, com as decisões do autor. |
| 5 | Medição de uso | Não atende | Sem painel de visitas. A API registra só as identificações (D1). Recomendação pontuada das ferramentas gratuitas em 20/11/2026 ([medicao.md](https://github.com/douglasabnovato/learntech-content/blob/main/docs/estrategia/medicao.md)): Cloudflare Web Analytics. A escolha e a conta são do autor ([learntech-content#24](https://github.com/douglasabnovato/learntech-content/issues/24)). |
| 6 | Falhas tratadas | Atende | `e2e/estados.spec.mjs` no learntech-content contra a produção em 20/11/2026, 2 rodadas sem falha: lista de programas e programa 1104 com a API lenta e fora do ar (cópia de reserva); reserva honesta com "Tentar de novo" coberta por `src/services/conteudo.test.js`. |
| 7 | Desempenho aceitável | Parcial | `npm run ux:lighthouse` (móvel) contra a produção em 19/11/2026, depois da `main`: home 85, programa 91 e artigo 93 de performance; CLS 0 e TBT de até 40 ms nas três. O LCP ainda passa da meta de 2,5 s (4,2 / 3,5 / 3,2 s), porque a imagem principal espera o JavaScript. CLS no celular com rede lenta (`e2e/estabilidade.spec.mjs`, 20/11/2026): 0 / 0,022 / 0, e a learn-tech#142 pode fechar. Correções na `developer-mvp-2026` em 20/11/2026 (Decisão LIDER D19): pré-carregamento por rota no `index.html`, imagens do hero quadradas em 480 e 800 px e fundo do banner de 11520 px trocado por `<img>` com `srcset` (1 a 7 kB). `npm run ux:lcp` no `npm run preview` (celular, cache frio, mediana de 3), antes → depois: home 3,8 → 3,5 s, programa 3,6 → 2,7 s, artigo 3,6 → 3,2 s. Depois, com o blog dividido (Decisão LIDER D20: `blogData.js` só com cards e lide, de 95,6 para 11,3 kB gzip, e o corpo de cada artigo sob demanda): home 3,0 s e artigo 2,9 s. Falta confirmar na produção. O que ainda pesa: a fonte Inter (decisão de design do autor). **Revisto em 27/12/2026:** a `developer-mvp-2026` já está na `main`. Lighthouse móvel na produção, mediana de 3, com a janela de boas-vindas bloqueada: home 2,47 s (de 2,18 a 2,86), programa 2,69 s e artigo 3,29 s. Pronto numa branch, e ainda não na produção: a 1ª tela de `/trilhas`, dos artigos e dos programas já no HTML. No servidor local, com rede e processador lentos, mediana de 7: artigo 1,74 → 0,84 s, programa 2,06 → 0,87 s e `/trilhas` 2,16 → 2,07 s. No Lighthouse simulado, só o artigo melhora (2,65 → 0,91 s). Falta medir na produção depois de publicar. |
| 8 | Acessibilidade básica | Atende | Produção, axe em 20/11/2026 (`npm run e2e`, projeto acessibilidade): 0 violações em home, programa e artigo. Lighthouse de acessibilidade de 99 a 100 na produção em 19/11/2026. |
| 9 | Segurança e conformidade | Parcial | `package-lock.json` versionado desde o 1ac0020 ([learn-tech#127](https://github.com/douglasabnovato/learn-tech/issues/127)): a CI roda `npm ci`, e o `npm audit` deu 0 vulnerabilidades em 19/11/2026. Alertas do Dependabot desligados (`gh api .../dependabot/alerts` responde 403 em 10/11/2026; ligar é do autor). Sem segredo no código. Cabeçalhos de segurança no `vercel.json`. |
| 10 | Entrega confiável | Atende | `gh api repos/douglasabnovato/learn-tech/rulesets` em 10/11/2026: ruleset "main protegida" ativo (check `verificar` obrigatório, sem force push, sem apagar a `main`). CI em todo push e PR. |
| 11 | Testes dos fluxos críticos | Atende | CI da branch `feature/tasks-10-11-2026-b` em 10/11/2026 (run 42852898603): 41 testes passando, nenhum pulado. |
| 12 | Documentação honesta | Atende | Os 8 comandos `npm run` citados existem; `copias`, `sitemaps` e `validar` são da API e o README diz para rodar lá (conferido em 10/11/2026). |

## Critérios com issue em outro repositório

Critério do MVP: C2 (learntech-content#23)

Critério do MVP: C5 (learntech-content#24)

Critério do MVP: C9 (learntech-content#27)

## Fora do MVP
- Domínio próprio e qualquer serviço pago: o ambiente fica gratuito (decisão do autor, 10/11/2026).
- Identificação opcional: a identificação obrigatória continua ([learntech-content#5](https://github.com/douglasabnovato/learntech-content/issues/5), não autorizada pelo autor em 10/11/2026).
- Votação de temas nos cards de programa ([learntech-content#4](https://github.com/douglasabnovato/learntech-content/issues/4), aguardando o autor).
- Trilhas por objetivo ([#132](https://github.com/douglasabnovato/learn-tech/issues/132)) e JSON-LD de artigos e programas ([#131](https://github.com/douglasabnovato/learn-tech/issues/131)): entregues na `developer-mvp-2026` em 12/11/2026 (bd1bd02 e 4366c94). Valem depois do deploy. O 404 real e o Search Console da #131 dependem do autor.
- Progresso do estudo persistente ([#129](https://github.com/douglasabnovato/learn-tech/issues/129)): depois do MVP.

## Próximos passos (04/12/2026)
Plano do método de evolução sem o autor (04/12/2026): o LearnTech está em 66,7% do MVP (40 de 60 critérios na `main`), e este site em 8 de 12. Em 02/01/2027, com a hipótese aceita, este site passou a 9 de 12.

| # | Critério | Situação | Issue | Próximo passo | De quem |
|---|---|---|---|---|---|
| 7 | Desempenho aceitável | Parcial | [#199](https://github.com/douglasabnovato/learn-tech/issues/199) | O HTML do hero da home já vai no build (#207, na `developer-mvp-2026` desde 08/12/2026; ver o Histórico). Depois da janela que leva a `developer-mvp-2026` para a `main`: Lighthouse móvel na produção e LCP de campo 1 semana antes e depois. | Claude, depois do deploy |
| 5 | Medição de uso | Não atende | [learntech-content#24](https://github.com/douglasabnovato/learntech-content/issues/24) | Escolher a ferramenta e criar a conta. | Autor |
| 9 | Segurança e conformidade | Parcial | [learntech-content#27](https://github.com/douglasabnovato/learntech-content/issues/27) | Ligar os alertas do Dependabot. | Autor |

Os critérios 5 e 9 têm uma issue só, no learntech-content, para os 5 repositórios.

## Histórico
- 10/11/2026: primeira tabela, depois do ciclo de acessibilidade e busca nos quatro sites.
- 12/11/2026: reserva local com os campos de card da API ([#144](https://github.com/douglasabnovato/learn-tech/issues/144), fde059c na `developer-mvp-2026`). Comando: `npx vitest run`, 54 de 54; CI verde na run 43227906695. Sem API, a trilha de front-end passou de 59 h para 50 h, igual à API. Registro feito em 08/12/2026.
- 08/12/2026: orçamento da entrada ([#152](https://github.com/douglasabnovato/learn-tech/issues/152)): o teto da CI caiu de 285 para 272 kB, e acima da meta (270 kB) ou do teto a mensagem diz qual módulo cresceu em relação a `scripts/orcamento-entrada-base.json`. O foco na troca de rota (#194) saiu da entrada: de 272,1 para 270,4 kB. Comandos: `npm run build && npm run orcamento` e `npm test` (132 de 132), em 08/12/2026.
- 08/12/2026: o hero da home vai no HTML do build ([#207](https://github.com/douglasabnovato/learn-tech/pull/207), [#199](https://github.com/douglasabnovato/learn-tech/issues/199); o merge 98834d8 na `developer-mvp-2026`):
  - **Como funciona:** o `scripts/casca-home.mjs` grava uma casca estática do hero no `dist/index.html`. Ela sai quando o React monta o Hero ou quando uma página dá erro.
  - **Medido no `npm run preview` (celular), antes → depois:**
    - LCP de 3,31 → 1,75 s, e performance de 67–71 → 85–88, com o throttling aplicado (`devtools`);
    - LCP de 2,07 → 0,77 s em 4G lento com CPU 4×;
    - LCP simulado (Lantern, mediana de 5): 2,91 → 2,71 s, ainda acima da meta de 2,5 s. O Lantern conta no LCP todo
      JS que começa antes da 1ª pintura, por isso melhora pouco. É esse o LCP que o Lighthouse e o PageSpeed dão na
      produção;
    - CLS 0.
  - **Falta:** confirmar na produção, depois da `main`, olhando o LCP simulado e o de campo.
  - **No mesmo dia, também na `developer-mvp-2026`:**
    - o foco no h1 da tela "Algo não carregou" ([#208](https://github.com/douglasabnovato/learn-tech/pull/208));
    - o build SSR da casca deixou de gravar por cima a composição da entrada ([#209](https://github.com/douglasabnovato/learn-tech/pull/209));
    - o orçamento falha com uma composição de outro build ([#210](https://github.com/douglasabnovato/learn-tech/pull/210) a [#212](https://github.com/douglasabnovato/learn-tech/pull/212)).
  - **Entrada:** 270,9 kB (meta 270, teto 272). Comandos: `npm run build && npm run orcamento` e `npm test` (188 de 188), em 09/12/2026.
- 01/01/2027: orçamento da entrada ([#152](https://github.com/douglasabnovato/learn-tech/issues/152)): o teto da CI caiu de 272 para 262 kB, e a meta de aviso, de 270 para 260 kB. A entrada mede 257,9 kB, depois do roteador enxuto de 28/12/2026. React e roteador somam 246,3 kB, e por isso os 250 kB do pedido original não cabem sem trocar um deles. Comandos: `npm run build && npm run orcamento` e `npm test` (258 de 258), em 01/01/2027.
- 02/01/2027: critério 2 atendido. O autor aceitou a hipótese proposta em 20/11/2026, e a frase foi copiada sem mudança.
