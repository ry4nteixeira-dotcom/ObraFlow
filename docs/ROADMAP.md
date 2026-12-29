# Roadmap

Cada fase termina com algo que funciona e pode ser demonstrado. Nenhuma começa sem sua aprovação e sem plano em `docs/plans/`.

**Pronto, em toda fase:** critérios atendidos; testes de RN, permissão e isolamento (RNF-01) passando no CI; RNF-05, RNF-07 e RNF-08 atendidos nas telas novas; `code-review` e `security-review` sem achado grave; telas conferidas em 360 e 1280 px, com teclado e movimento reduzido; documentação atualizada; demonstração aprovada por você.

```mermaid
flowchart LR
  F0[0 Fundação] --> F2[2 Identidade]
  F1[1 Design] --> F2
  F2 --> F3[3 Clientes e orçamentos] --> F4[4 Aceite público] --> F5[5 Obras] --> F6[6 Financeiro] --> F7[7 Equipe] --> F8[8 Resultado e relatórios] --> F9[9 Portal do cliente] --> F10[10 Landing e piloto]
```

## Fase 0 — Fundação

- **Objetivo:** projeto vazio rodando no seu computador, no CI e na internet.
- **Funcionalidades:** `/health`, página mínima, conexão com o papel restrito, primeira migração.
- **Dependências:** aprovação deste plano, repositório no GitHub, contas no Neon e no Render.
- **Arquivos:** `backend/app/core/`, `backend/alembic/`, `frontend/`, `.github/workflows/`, `README.md`, `CLAUDE.md`.
- **Skills:** `writing-plans`, `test-driven-development`.
- **Aceitação:** RNF-09 e RNF-10; a API recusa subir com papel que ignora RLS (SEC-03); deploy automático a partir de `main`.
- **Testes:** SEC-02, SEC-03, geração do cliente da API, fronteiras entre módulos.
- **Riscos:** incompatibilidade entre versões recentes; compilação do frontend no Render. Ambos são resolvidos aqui, antes de haver produto em cima.

## Fase 1 — Direção visual

- **Objetivo:** provar que a identidade funciona nas telas difíceis. Pode correr em paralelo à Fase 0.
- **Funcionalidades:** cinco telas no Figma: editor de orçamento, painel, proposta pública, portal do cliente e "Hoje" do campo.
- **Dependências:** sua escolha de direção; Figma MCP autorizado ou capturas.
- **Arquivos:** `docs/specs/`, `docs/DESIGN_SYSTEM.md`. Sem código de produto.
- **Skills:** `frontend-design`, `dataviz`, `design-critique`, `design-handoff`, `ux-copy`.
- **Aceitação:** especificações sem valor inventado; a Régua compreendida sem explicação por ao menos 3 de 5 pessoas do público.
- **Testes:** contraste, conteúdo extremo, leitura a 360 px.
- **Riscos:** insistir na Régua se ela não for entendida. Se falhar no teste, muda-se a ideia, não o usuário.

## Fase 2 — Identidade e empresas

- **Objetivo:** pessoas entram e cada empresa fica isolada.
- **Funcionalidades:** RF-01 a RF-04; componentes base; estrutura de navegação.
- **Dependências:** Fase 0 e tokens da Fase 1.
- **Arquivos:** `modules/identity`, `modules/audit`, `features/identity`, `ui/`.
- **Skills:** `test-driven-development`, `emil-design-eng` (se instalada), `security-review`.
- **Aceitação:** SEC-01 a SEC-09; remover participante corta o acesso na requisição seguinte.
- **Testes:** isolamento, matriz de papéis, expiração, reutilização de token, limite de tentativas.
- **Riscos:** erro aqui se espalha para tudo. É a fase de revisão mais rigorosa.

## Fase 3 — Clientes e orçamentos

- **Objetivo:** montar um orçamento real mais rápido que na planilha.
- **Funcionalidades:** RF-05 a RF-08 e RF-23.
- **Dependências:** Fase 2; especificação do editor.
- **Arquivos:** `modules/clients`, `modules/budgets`, `core/money.py`, `features/budgets`.
- **Skills:** `test-driven-development`, `ux-copy`, `emil-design-eng`.
- **Aceitação:** RN-01 a RN-07; orçamento de 40 itens usável só com teclado e possível no celular.
- **Testes:** arredondamento, transições, edição simultânea, falha de rede sem perda do digitado.
- **Riscos:** é a tela mais complexa. Prototipar antes; divergência de cálculo entre tela e servidor é coberta por casos de teste compartilhados.

## Fase 4 — Proposta e aceite

- **Objetivo:** o cliente final aceita pelo celular.
- **Funcionalidades:** RF-09, RF-10 e RF-24.
- **Dependências:** Fase 3; domínio próprio verificado no serviço de e-mail.
- **Arquivos:** `modules/budgets/public.py`, `features/public-budget`.
- **Skills:** `frontend-design`, `ux-copy`, `accessibility-review`, `security-review`.
- **Aceitação:** RN-06, RN-08, RN-09, SEC-10, SEC-11; impressão A4 correta.
- **Testes:** ausência de custo **no corpo da resposta**, token inválido, expirado e substituído, aceite duplo.
- **Riscos:** espera do servidor gratuito na primeira impressão do cliente.

## Fase 5 — Obras

- **Objetivo:** o aceito vira obra sem redigitação.
- **Funcionalidades:** RF-11 a RF-14, RF-25 e RF-26; atribuição de campo.
- **Dependências:** Fase 4; armazenamento de arquivos (Cloudflare R2).
- **Arquivos:** `modules/projects`, `features/projects`, `ui/ruler`.
- **Skills:** `test-driven-development`, `design-system`.
- **Aceitação:** RN-10 a RN-12 e RN-14; aditivo aprovado atualiza tudo ou nada. A RN-13 é concluída na Fase 7, quando existirem diárias.
- **Testes:** cliques e requisições simultâneas, papel de campo sem valores.
- **Riscos:** etapas virarem um cronograma completo. Manter fora.

## Fase 6 — Financeiro

- **Objetivo:** contas confiáveis por obra e por empresa.
- **Funcionalidades:** RF-15, RF-16, RF-27 e a parte financeira do RF-22.
- **Dependências:** Fase 5.
- **Arquivos:** `modules/finance`, `features/finance`.
- **Skills:** `test-driven-development`, `ux-copy`, `security-review`.
- **Aceitação:** RN-15 a RN-19; soma das parcelas sempre igual ao total.
- **Testes:** parcelas com valores gerados, virada de dia por fuso, baixa simultânea, fórmula em CSV.
- **Riscos:** pressão para virar ERP fiscal.

## Fase 7 — Equipe e diárias

- **Objetivo:** registrar o dia em menos de 30 segundos.
- **Funcionalidades:** RF-17 a RF-19, RF-29 a RF-32 e diárias no RF-22.
- **Dependências:** Fases 5 e 6.
- **Arquivos:** `modules/workforce`, `features/workforce`, `features/today`.
- **Skills:** `test-driven-development`, `design-critique`, `accessibility-review`.
- **Aceitação:** RN-13, RN-20 a RN-22; campo não recebe valores em nenhuma resposta.
- **Testes:** fechamento simultâneo, prévia desatualizada, cancelamento e novo fechamento, rede lenta.
- **Riscos:** falta de sinal no canteiro. O envio pode ser repetido com segurança; uso offline fica para depois dos pilotos.

## Fase 8 — Resultado e relatórios

- **Objetivo:** responder "qual obra precisa de mim?".
- **Funcionalidades:** RF-20, RF-21 e RF-28.
- **Dependências:** Fases 6 e 7.
- **Arquivos:** `modules/reports`, `features/dashboard`, `features/project-result`.
- **Skills:** `dataviz`, `better-interface` (se instalada), `design-critique`.
- **Aceitação:** RN-23 a RN-27; cada número abre os lançamentos que o formam; RNF-02.
- **Testes:** cenário de referência calculado à mão, diária sem contagem dupla, volume.
- **Riscos:** número errado destrói a confiança. O cenário de referência é conferido por você.

## Fase 9 — Portal do cliente

- **Objetivo:** o cliente acompanha a obra sem criar conta.
- **Funcionalidades:** RF-33 a RF-35.
- **Dependências:** Fases 4, 5 e 6; e-mail com domínio próprio.
- **Arquivos:** `modules/portal`, `features/portal`.
- **Skills:** `frontend-design`, `ux-copy`, `accessibility-review`, `security-review`.
- **Aceitação:** RN-36, SEC-18, SEC-19.
- **Testes:** custo ausente no corpo da resposta, código errado e expirado, revogação, acesso a outra obra.
- **Riscos:** expor dado interno. É a segunda revisão mais rigorosa, depois da Fase 2.

## Fase 10 — Landing e piloto

- **Objetivo:** 3 a 5 empresas usando em obras reais.
- **Funcionalidades:** landing com parallax conforme MOTION_GUIDELINES; introdução ao produto; backup; termos e política.
- **Dependências:** todas as anteriores; textos jurídicos.
- **Arquivos:** `landing/`, `.github/workflows/backup.yml`.
- **Skills:** `frontend-design`, `emil-design-eng`, `accessibility-review`, `security-review`, `user-research`.
- **Aceitação:** RNF-03, RNF-04, RNF-06; restauração ensaiada; SECURITY conferido item a item.
- **Testes:** ciclo completo nos três navegadores, celular real, landing sem suporte ao efeito.
- **Riscos:** animar a landing antes de o produto convencer. Por isso é a última.

## Depois do piloto

Decidir com dados entre anexo de comprovantes, uso offline, catálogo e cobrança. **Antes de cobrar:** infraestrutura paga, segundo fator, revisão jurídica e canal de suporte.
