# MVP: learn-tech

**Nível:** N3 (produto). Proposta do Claude em 10/11/2026; o autor confirma.
**Resumo:** 8 de 12 aplicáveis atendidos (20/11/2026)
**Finalizado:** não. O LCP de laboratório está no limite da meta de 2,5 s (21/12/2026: mediana de 2,49 s no programa e de 2,47 s no artigo), e qualquer JS a mais nessas rotas pode passar dela. Falta do autor: ler o LCP de campo no Speed Insights, decidir a hipótese (#23, proposta escrita) e a ferramenta de medição (#24, recomendação escrita), e ligar os alertas do Dependabot.

Régua: `engenharia/arquitetura/padroes.md`. "Atende" só com comando, data e resultado.

## Problema e público
Programas de estudo em ordem, com comentário, prática e quiz, além de artigos e das áreas da tecnologia explicadas, para quem quer entrar e crescer em tecnologia (página `/conheca`).

## Critérios (10/11/2026)

| # | Critério | Situação | Evidência |
|---|---|---|---|
| 1 | Problema e público claros | Atende | Programas de estudo em ordem, com comentário, prática e quiz, além de artigos e das áreas da tecnologia explicadas, para quem quer entrar e crescer em tecnologia (página `/conheca`). |
| 2 | Hipótese a validar | Não atende | Proposta escrita em 20/11/2026 ([hipoteses.md](https://github.com/douglasabnovato/learntech-content/blob/main/docs/estrategia/hipoteses.md)), no formato da [learntech-content#23](https://github.com/douglasabnovato/learntech-content/issues/23). A aposta é do autor: o critério só atende depois da decisão dele. |
| 3 | Fluxo principal completo | Atende | `npm run e2e` no learntech-content contra a produção em 20/11/2026: fluxos, acessibilidade, capturas, estabilidade e estados passaram. O workflow `e2e` roda na CI do learntech-content a cada push na `main` (sucesso em 19/11/2026) e toda segunda-feira ([learntech-content#10](https://github.com/douglasabnovato/learntech-content/issues/10)). Fluxos deste site: home abre um programa, programa 1104, artigo novo, área Marketing Tech e CRM. |
| 4 | Escopo enxuto | Atende | Seção "Fora do MVP" abaixo, com as decisões do autor. |
| 5 | Medição de uso | Não atende | Sem painel de visitas. A API registra só as identificações (D1). Recomendação pontuada das ferramentas gratuitas em 20/11/2026 ([medicao.md](https://github.com/douglasabnovato/learntech-content/blob/main/docs/estrategia/medicao.md)): Cloudflare Web Analytics. A escolha e a conta são do autor ([learntech-content#24](https://github.com/douglasabnovato/learntech-content/issues/24)). |
| 6 | Falhas tratadas | Atende | `e2e/estados.spec.mjs` no learntech-content contra a produção em 20/11/2026, 2 rodadas sem falha: lista de programas e programa 1104 com a API lenta e fora do ar (cópia de reserva); reserva honesta com "Tentar de novo" coberta por `src/services/conteudo.test.js`. |
| 7 | Desempenho aceitável | Parcial | Lighthouse móvel na produção (main 69ed27b) em 21/12/2026, mediana de 3 rodadas: home com LCP de 1,8 s, programa 2,49 s e artigo 2,47 s, contra 4,2 / 3,5 / 3,2 s em 19/11/2026. Performance de 98 a 100, CLS 0 e TBT de até 40 ms em todas as rodadas. Comando: `lighthouse` 13.6 pela API do Node, com o perfil móvel padrão. As medianas cumprem a meta de 2,5 s, mas com folga de só 0,01 s no programa e 0,03 s no artigo; numa segunda rodada, da QA, 1 das 3 medidas do programa deu 2,62 s. Segue Parcial porque a [#199](https://github.com/douglasabnovato/learn-tech/issues/199) pede também o LCP p75 de campo no celular (Speed Insights) em 2,5 s ou menos, e esse painel só o autor abre. As rodadas estão no Histórico. |
| 8 | Acessibilidade básica | Atende | Produção, axe em 20/11/2026 (`npm run e2e`, projeto acessibilidade): 0 violações em home, programa e artigo. Lighthouse de acessibilidade de 99 a 100 na produção em 19/11/2026. |
| 9 | Segurança e conformidade | Parcial | `package-lock.json` versionado desde o 1ac0020 ([learn-tech#127](https://github.com/douglasabnovato/learn-tech/issues/127)): a CI roda `npm ci`, e o `npm audit` deu 0 vulnerabilidades em 19/11/2026. Alertas do Dependabot desligados (`gh api .../dependabot/alerts` responde 403 em 10/11/2026; ligar é do autor). Sem segredo no código. Cabeçalhos de segurança no `vercel.json`. |
| 10 | Entrega confiável | Atende | `gh api repos/douglasabnovato/learn-tech/rulesets` em 10/11/2026: ruleset "main protegida" ativo (check `verificar` obrigatório, sem force push, sem apagar a `main`). CI em todo push e PR. |
| 11 | Testes dos fluxos críticos | Atende | CI da branch `feature/tasks-10-11-2026-b` em 10/11/2026 (run 42852898603): 41 testes passando, nenhum pulado. |
| 12 | Documentação honesta | Atende | Os 8 comandos `npm run` citados existem; `copias`, `sitemaps` e `validar` são da API e o README diz para rodar lá (conferido em 10/11/2026). |

## Fora do MVP
- Domínio próprio e qualquer serviço pago: o ambiente fica gratuito (decisão do autor, 10/11/2026).
- Identificação opcional: a identificação obrigatória continua ([learntech-content#5](https://github.com/douglasabnovato/learntech-content/issues/5), não autorizada pelo autor em 10/11/2026).
- Votação de temas nos cards de programa ([learntech-content#4](https://github.com/douglasabnovato/learntech-content/issues/4), aguardando o autor).
- Trilhas por objetivo ([#132](https://github.com/douglasabnovato/learn-tech/issues/132)) e JSON-LD de artigos e programas ([#131](https://github.com/douglasabnovato/learn-tech/issues/131)): entregues na `developer-mvp-2026` em 12/11/2026 (bd1bd02 e 4366c94). Valem depois do deploy. O 404 real e o Search Console da #131 dependem do autor.
- Progresso do estudo persistente ([#129](https://github.com/douglasabnovato/learn-tech/issues/129)): depois do MVP.

## Próximos passos (04/12/2026)
Plano do método de evolução sem o autor (04/12/2026): o LearnTech está em 66,7% do MVP (40 de 60 critérios na `main`), e este site em 8 de 12.

| # | Critério | Situação | Issue | Próximo passo | De quem |
|---|---|---|---|---|---|
| 7 | Desempenho aceitável | Parcial | [#199](https://github.com/douglasabnovato/learn-tech/issues/199) | O laboratório já cumpre a meta (21/12/2026). Falta ler o LCP p75 no celular no Speed Insights da Vercel: com 2,5 s ou menos, o critério vira Atende. | Autor |
| 2 | Hipótese a validar | Não atende | [learntech-content#23](https://github.com/douglasabnovato/learntech-content/issues/23) | Decidir a hipótese a partir da proposta escrita. | Autor |
| 5 | Medição de uso | Não atende | [learntech-content#24](https://github.com/douglasabnovato/learntech-content/issues/24) | Escolher a ferramenta e criar a conta. | Autor |
| 9 | Segurança e conformidade | Parcial | [learntech-content#27](https://github.com/douglasabnovato/learntech-content/issues/27) | Ligar os alertas do Dependabot. | Autor |

Os critérios 2, 5 e 9 têm uma issue só, no learntech-content, para os 5 repositórios.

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
- 21/12/2026: critério 7 medido na produção, com a casca do hero (#207) no ar desde 10/12/2026. Lighthouse 13 móvel, 1ª visita, 3 rodadas em série por página:

  | Página | LCP das 3 rodadas | Mediana | Performance | CLS |
  |---|---|---|---|---|
  | Home (`/`) | 1,62 / 2,12 / 1,82 s | 1,82 s | 100 / 99 / 100 | 0 |
  | Programa (`/program/marketing-crm/1104`) | 2,49 / 2,46 / 2,49 s | 2,49 s | 98 / 98 / 98 | 0 |
  | Artigo (`/blog/bastidores-de-um-hackathon-de-comunidade`) | 2,47 / 2,46 / 2,47 s | 2,47 s | 98 / 98 / 98 | 0 |

  - Segunda rodada, da QA, no mesmo dia (3 por página): medianas de 1,81 s na home, 2,47 s no programa (com 1 medida a 2,62 s) e 2,47 s no artigo.
  - Acessibilidade 99 na home e 100 nas outras; boas práticas e SEO 100 nas três.
  - No programa e no artigo, a fase que pesa é o atraso de renderização (cerca de 450 ms observados). Qualquer JS a mais nessas rotas pode passar da meta.
