# Roadmap

Cada fase termina com algo que funciona e pode ser demonstrado. Nenhuma começa sem sua aprovação e sem plano e tarefas em `specs/`.

**Pronto, em toda fase:** critérios atendidos; testes de RN, permissão e isolamento (RNF-01) passando no CI; [critérios de qualidade](../specs/001-nucleo/plan.md#critérios-de-qualidade) da fase atendidos (RNF-11, RNF-12, RNF-14, RNF-15, SEC-21, SEC-25 e SEC-27 nas rotas e telas novas); RNF-05, RNF-07 e RNF-08 atendidos nas telas novas; `code-review` e `security-review` sem achado grave; telas conferidas em 360 e 1280 px, com teclado e movimento reduzido; documentação e `README.md` atualizados; demonstração aprovada por você.

**Dados reais:** até o fim da Fase 9, só dados fictícios.

```mermaid
flowchart LR
  subgraph V1["Versão 1 · núcleo"]
    F0[0 Fundação] --> F2[2 Identidade]
    F1[1 Design] --> F2
    F2 --> F3[3 Orçamentos] --> F4[4 Aceite] --> F5[5 Obras] --> F6[6 Financeiro] --> F7[7 Equipe] --> F8[8 Resultado] --> F9[9 Portão do piloto]
  end
  subgraph V2["Versão 2"]
    F10[10 Fotos] --> F11[11 Produtividade] --> F12[12 Relatórios] --> F13[13 Portal] --> F14[14 Landing]
  end
  F9 --> F10
```

A divisão em duas versões foi aprovada. A ordem da versão 2 deve ser revista com o que os pilotos pedirem.

# Versão 1 — núcleo (`specs/001-nucleo`)

## Fase 0 — Fundação

- **Situação (29/12/2026):** 53 de 53 tarefas, **concluída e aprovada**. Publicada em https://obraflux.onrender.com, testada no seu computador e medida. Em aberto: p95 acima de 400 ms no servidor gratuito e R2 pede cartão (`specs/001-nucleo/research.md`).
- **Objetivo:** projeto vazio rodando no seu computador, no CI e na internet.
- **Funcionalidades:** `/health`, rota de medição desligada por padrão, página mínima, conexão com o papel restrito, primeira migração.
- **Dependências:** aprovação do plano, contas no Neon e no Render, seu sistema operacional.
- **Arquivos:** `backend/app/core/`, `backend/alembic/`, `frontend/`, `.github/workflows/`, `README.md`, `CLAUDE.md`.
- **Skills:** `speckit-tasks`, `test-driven-development`.
- **Aceitação:** RNF-09 e RNF-10; tempos máximos do banco ativos (RNF-12); tempo de uma rota e do cálculo de senha medidos no Render; a API recusa subir com papel que ignora RLS (SEC-03); deploy automático a partir de `main`.
- **Testes:** SEC-02, SEC-03, SEC-12, SEC-13, SEC-15, SEC-21, SEC-25, SEC-27, tamanho do JavaScript (RNF-15), geração do cliente da API, fronteiras entre módulos.
- **Riscos:** incompatibilidade entre versões (ver `specs/001-nucleo/research.md`); compilação do frontend no Render.

## Fase 1 — Direção visual

- **Situação (30/12/2026):** 24 de 32 tarefas. Direção aprovada e composição B escolhida nas quatro telas-chave. Dependem de você: aprovar componentes e padrões e aplicar o teste da Régua. A seu pedido, as Fases 3 a 8 seguem sem esperar esse teste.
- **Objetivo:** provar que a identidade funciona nas telas difíceis. Pode correr em paralelo à Fase 0.
- **Funcionalidades:** quatro telas-chave em protótipos HTML (editor de orçamento, painel, proposta pública e "Hoje" do campo) e os quatro padrões das demais (lista, formulário, detalhe e diálogo).
- **Dependências:** sua escolha de direção, vista nos protótipos.
- **Arquivos:** `docs/telas/`, `docs/DESIGN_SYSTEM.md`. Sem código de produto.
- **Skills:** `frontend-design`, `dataviz`, `design-critique`, `design-handoff`, `ux-copy`.
- **Aceitação:** especificações sem valor inventado; a Régua compreendida sem explicação por ao menos 3 de 5 pessoas do público. Os tokens liberam a Fase 2; o teste da Régua só precisa passar antes da Fase 5, onde ela é construída.
- **Testes:** contraste, conteúdo extremo, leitura a 360 px.
- **Riscos:** insistir na Régua se ela não for entendida. Se falhar no teste, muda-se a ideia, não o usuário.

## Fase 2 — Identidade e empresas

- **Objetivo:** pessoas entram e cada empresa fica isolada.
- **Funcionalidades:** RF-01 a RF-04; componentes base; estrutura de navegação.
- **Dependências:** Fase 0 e tokens da Fase 1. **Domínio próprio verificado**, para enviar confirmação e convite fora do seu computador (em desenvolvimento, o e-mail aparece no terminal).
- **Arquivos:** `modules/identity`, `modules/audit`, `features/identity`, `ui/`.
- **Skills:** `test-driven-development`, `emil-design-eng` (se instalada), `security-review`.
- **Aceitação:** SEC-01, SEC-04 a SEC-09, SEC-11, SEC-22 a SEC-24 e SEC-26; remover participante corta o acesso na requisição seguinte; convidado sem conta entra sem criar empresa (RF-03).
- **Testes:** isolamento, matriz de papéis, expiração, reutilização de token, limite de tentativas, IP forjado, `Host` forjado, cota de e-mail e tempo de entrada (RNF-13).
- **Riscos:** erro aqui se espalha para tudo. É a fase de revisão mais rigorosa.

## Fase 3 — Clientes e orçamentos

- **Situação (30/12/2026):** pronta no ramo `feat/fase-3-orcamentos`, sem publicar. T100 a T110 feitas.
- **Objetivo:** montar um orçamento real mais rápido que na planilha.
- **Funcionalidades:** RF-05 a RF-08 e RF-23.
- **Dependências:** Fase 2; especificação do editor.
- **Arquivos:** `modules/clients`, `modules/budgets`, `core/money.py`, `features/budgets`.
- **Skills:** `test-driven-development`, `ux-copy`, `emil-design-eng`.
- **Aceitação:** RN-01 a RN-07 e RN-28; orçamento de 40 itens usável só com teclado e possível no celular.
- **Testes:** arredondamento, transições, edição simultânea, falha de rede sem perda do digitado.
- **Riscos:** é a tela mais complexa. Prototipar antes; divergência de cálculo entre tela e servidor é coberta por casos de teste compartilhados.

## Fase 4 — Proposta e aceite

- **Situação (30/12/2026):** pronta no ramo `feat/fase-4-aceite`, sem publicar. T111 a T117 feitas. O envio de e-mail real depende do domínio.
- **Objetivo:** o cliente final aceita pelo celular.
- **Funcionalidades:** RF-09, RF-10, RF-24 e RF-37 (com reenvio do aviso que falhar).
- **Dependências:** Fase 3.
- **Arquivos:** `modules/budgets/public.py`, `features/public-budget`.
- **Skills:** `frontend-design`, `ux-copy`, `accessibility-review`, `security-review`.
- **Aceitação:** RN-06, RN-08, RN-09, SEC-10, SEC-11, SEC-22 e SEC-24; impressão A4 correta.
- **Testes:** ausência de custo **no corpo da resposta**, token inválido, expirado e substituído, aceite duplo, falha de e-mail sem desfazer o aceite, cota esgotada, textos gigantes no link público.
- **Riscos:** espera do servidor gratuito na primeira impressão do cliente.

## Fase 5 — Obras e alterações

- **Situação (30/12/2026):** pronta no ramo `feat/fase-5-obras`, sem publicar. T118 a T125 feitas. A Régua foi construída antes do teste dela, a seu pedido.
- **Objetivo:** o aceito vira obra sem redigitação.
- **Funcionalidades:** RF-11 a RF-14, RF-26, RF-38 e RF-39.
- **Dependências:** Fase 4; Régua aprovada no teste da Fase 1.
- **Arquivos:** `modules/projects`, `features/projects`, `ui/ruler`.
- **Skills:** `test-driven-development`, `design-system`.
- **Aceitação:** RN-10 a RN-12, RN-14, RN-31, RN-43, RN-45 e a parte de obra e etapa da RN-38; aditivo aprovado atualiza tudo ou nada.
- **Testes:** cliques e requisições simultâneas, aditivo com cliente ou pedido errado, aceite em obra concluída ou cancelada, supressão maior que o previsto, cada transição da obra, papel de campo sem valores.
- **Riscos:** etapas virarem um cronograma completo. Manter fora.

## Fase 6 — Financeiro e fluxo de caixa

- **Situação (30/12/2026):** pronta no ramo `feat/fase-6-financeiro`, sem publicar. T126 a T132 feitas. A diferença entre contratado e contas a receber entra com o resultado da obra, na Fase 8.
- **Objetivo:** contas confiáveis por obra e por empresa.
- **Funcionalidades:** RF-15, RF-16, RF-27, RF-36 e a parte financeira do RF-22.
- **Dependências:** Fase 5.
- **Arquivos:** `modules/finance`, `modules/reports` (fluxo de caixa), `features/finance`.
- **Skills:** `test-driven-development`, `ux-copy`, `security-review`.
- **Aceitação:** RN-15 a RN-19, RN-32, RN-37, RN-40 e RN-42; soma das parcelas geradas sempre igual ao total; a tela da obra mostra a diferença entre contratado e contas a receber (RN-45); SEC-16 e SEC-17.
- **Testes:** parcelas com valores gerados, gerar duas vezes, gerar de novo após cancelar todas, dividir duas vezes, virada de dia por fuso, baixa simultânea, saldo inicial, saldo previsto, fórmula em CSV, trava ocupada e tempo de exportação (RNF-13).
- **Riscos:** pressão para virar ERP fiscal.

## Fase 7 — Equipe e diárias

- **Situação (30/12/2026):** pronta no ramo `feat/fase-7-equipe`, sem publicar. T133 a T139 feitas. O tempo de 30 segundos ainda não foi medido com uma pessoa de verdade.
- **Objetivo:** registrar o dia em menos de 30 segundos.
- **Funcionalidades:** RF-17 a RF-19, RF-29 e diárias no RF-22.
- **Dependências:** Fases 5 e 6.
- **Arquivos:** `modules/workforce`, `features/workforce`, `features/today`.
- **Skills:** `test-driven-development`, `design-critique`, `accessibility-review`.
- **Aceitação:** RN-13, RN-20 a RN-22, RN-35, RN-41 e a parte de diária da RN-43; campo não recebe valores em nenhuma resposta. O valor das diárias em aberto passa a aparecer no fluxo de caixa (RN-42).
- **Testes:** duas etapas no mesmo dia e o limite de 1,5, fechamento simultâneo, prévia desatualizada, cancelamento e novo fechamento, obra encerrada, rede lenta, tempo do fechamento (RNF-13).
- **Riscos:** falta de sinal no canteiro. O envio pode ser repetido com segurança; uso offline fica para depois dos pilotos.

## Fase 8 — Resultado e painel

- **Situação (30/12/2026):** pronta no ramo `feat/fase-8-resultado`, sem publicar. T140 a T145 feitas. O cenário de referência é conferido por testes na API e no navegador; falta a sua conferência.
- **Objetivo:** responder "qual obra precisa de mim?".
- **Funcionalidades:** RF-20, RF-21 e a exportação de clientes e orçamentos (RF-22).
- **Dependências:** Fases 6 e 7.
- **Arquivos:** `modules/reports`, `features/dashboard`, `features/project-result`.
- **Skills:** `dataviz`, `better-interface` (se instalada), `design-critique`.
- **Aceitação:** RN-23 a RN-27, RN-33, RN-38 e RN-44; cada número abre os lançamentos que o formam; RNF-02 e RNF-14.
- **Testes:** o [cenário de referência](../specs/001-nucleo/quickstart.md), diária sem contagem dupla, volume.
- **Riscos:** número errado destrói a confiança. O cenário de referência é conferido por você.

## Fase 9 — Portão do piloto

- **Objetivo:** 3 a 5 empresas usando em obras reais, com segurança.
- **Funcionalidades:** backup automático, script de exclusão e anonimização, termos e política. Nenhuma função de negócio nova.
- **Dependências:** Fases 2 a 8; textos jurídicos; responsável por incidentes definido.
- **Arquivos:** `.github/workflows/backup.yml`, páginas de termos e política.
- **Skills:** `security-review`, `accessibility-review`, `user-research`, `ux-copy`.
- **Aceitação:** SEC-14 com restauração ensaiada; SEC-20 ensaiado; RNF-02, RNF-03, RNF-04, RNF-06, RNF-13 e RNF-15; definido como você fica sabendo de um erro em produção; `docs/SECURITY.md` conferido item a item.
- **Testes:** ciclo completo nos três navegadores e em celular real; tentativa manual de cruzar empresas.
- **Riscos:** pressa para colocar dados reais antes do ensaio de restauração.

# Versão 2

Cada fase ganha sua própria especificação em `specs/` quando chegar a vez.

## Fase 10 — Fotos

- **Funcionalidades:** RF-25.
- **Dependências:** Fase 9; Cloudflare R2.
- **Aceitação:** RN-29 e RN-30; **SEC-19 já nesta fase**; cópia das fotos no backup.
- **Testes:** arquivo enorme, arquivo que não é imagem, localização removida, acesso de outra empresa.
- **Riscos:** memória do servidor gratuito. A tela reduz a foto antes de enviar.

## Fase 11 — Atividades e produtividade

- **Funcionalidades:** RF-30 a RF-32.
- **Dependências:** Fase 9.
- **Aceitação:** RN-34 e RN-39.
- **Testes:** cenário calculado à mão com várias atividades no dia; serviços distintos nunca somados.
- **Riscos:** registrar demais cansa a equipe. Atividade é sempre opcional.

## Fase 12 — Relatórios

- **Funcionalidades:** RF-28.
- **Dependências:** Fase 9.
- **Aceitação:** totais dos relatórios iguais aos das telas de origem.
- **Testes:** CSV e impressão; períodos vazios.
- **Riscos:** criar relatórios que ninguém pediu. Começar pelos três do requisito.

## Fase 13 — Portal do cliente

- **Funcionalidades:** RF-33 a RF-35.
- **Dependências:** Fases 10 e 12; desenho da tela do portal aprovado.
- **Aceitação:** RN-36 e SEC-18.
- **Testes:** custo ausente no corpo da resposta, código errado e expirado, limite de pedidos, revogação, acesso a outra obra.
- **Riscos:** expor dado interno. É a segunda revisão mais rigorosa, depois da Fase 2.

## Fase 14 — Landing

- **Situação (30/12/2026):** primeira versão em `landing/`, no ramo `feat/fase-14-landing`, sem publicar. Você aprovou a página em 30/12/2026. As telas são fotos do produto com dados fictícios. Publicar no Cloudflare Pages exige criar a conta. Os botões apontam para `obraflux.onrender.com`, que ainda não tem as Fases 3 a 8.
- **Abertura refeita (30/12/2026):** margem e trena na primeira tela, no celular e no computador, com GSAP, e animações em três níveis. Aprovada e publicada em 30/12/2026.
- **Visual revisto (31/12/2026), a seu pedido:** maquete e peças 3D, parede em 100 blocos, parallax também no celular, mapa da página na abertura e três sinais de confiança tirados do produto (não há depoimentos reais). Aguarda a sua aprovação; não publicado.
- **Funcionalidades:** landing com parallax conforme MOTION_GUIDELINES.
- **Dependências:** telas reais do produto.
- **Aceitação:** RNF-03 e RNF-04; página completa sem o efeito.
- **Testes:** celular, movimento reduzido, navegador sem suporte.
- **Riscos:** animar a landing antes de o produto convencer. Por isso é a última.

## Depois do piloto

Decidir com dados entre anexo de comprovantes, uso offline, catálogo e cobrança. **Antes de cobrar:** infraestrutura paga, segundo fator, revisão jurídica e canal de suporte.
