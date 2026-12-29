# Feature Specification: Núcleo da versão 1

**Feature Branch**: `001-nucleo`

**Created**: 2026-12-29

**Status**: Draft, aguardando aprovação

**Input**: ciclo cliente → orçamento → aceite → obra → diárias e despesas → margem e caixa.

O texto completo de requisitos (RF), regras (RN), permissões e requisitos não funcionais está em [REQUIREMENTS.md](../../docs/REQUIREMENTS.md). Este arquivo define o recorte, as jornadas e o que prova que funcionou.

## User Scenarios & Testing

### User Story 1 - Entrar e ter a empresa isolada (Priority: P1)

O dono cria a conta e a empresa, convida pessoas e define o que cada uma pode ver.

**Why this priority**: sem isso nenhum dado pode ser guardado com segurança.

**Independent Test**: duas empresas criadas; nenhuma rota de uma alcança dado da outra.

**Acceptance Scenarios**:

1. **Given** um e-mail novo, **When** a pessoa se cadastra, **Then** usuário, empresa e proprietário são criados juntos.
2. **Given** um participante removido, **When** faz a próxima requisição, **Then** perde o acesso.
3. **Given** dado da empresa A, **When** alguém da empresa B o pede pelo ID, **Then** recebe "não encontrado".
4. **Given** um convidado sem conta, **When** aceita o convite, **Then** entra na empresa sem criar outra.

### User Story 2 - Orçar e receber o aceite (Priority: P1)

O dono monta o orçamento com etapas e itens, define a margem, envia o link e o cliente decide pelo celular.

**Why this priority**: é o primeiro valor percebido e a entrada de todo o resto.

**Independent Test**: orçamento de referência enviado, aberto sem login e aceito.

**Acceptance Scenarios**:

1. **Given** margem desejada de 25%, **When** informada, **Then** o markup exibido é 33,33%.
2. **Given** um orçamento enviado, **When** o cliente abre o link, **Then** a resposta não contém custo, markup nem margem.
3. **Given** um orçamento vencido, **When** o cliente tenta aceitar, **Then** é recusado com orientação.
4. **Given** uma decisão registrada, **When** ela é salva, **Then** quem enviou a proposta recebe um aviso.

### User Story 3 - Transformar o aceite em obra (Priority: P2)

Com um toque, etapas e custos previstos viram a obra; pedidos do cliente viram aditivos.

**Why this priority**: é a ligação que elimina a redigitação.

**Independent Test**: iniciar obra do orçamento de referência duas vezes e obter uma só obra.

**Acceptance Scenarios**:

1. **Given** um orçamento aprovado, **When** se inicia a obra, **Then** etapas e custos previstos são copiados.
2. **Given** um aditivo aprovado, **When** aplicado, **Then** contrato e etapas mudam juntos ou nada muda.
3. **Given** um aditivo, **When** aponta para outro cliente ou pedido de outra obra, **Then** é rejeitado.
4. **Given** um aditivo enviado, **When** a obra é concluída ou cancelada, **Then** o aceite é recusado.
5. **Given** uma supressão aprovada, **When** aplicada, **Then** contrato e custo previsto diminuem juntos, sem ficar negativos.

### User Story 4 - Controlar contas e caixa (Priority: P2)

O dono gera as parcelas do contrato, lança despesas, dá baixa e vê o caixa.

**Why this priority**: metade da margem e a pergunta "vai faltar dinheiro?".

**Independent Test**: gerar 3 parcelas de R$ 8.200,00 e conferir a soma.

**Acceptance Scenarios**:

1. **Given** um orçamento aprovado, **When** se geram 3 parcelas, **Then** os valores são 2.733,34, 2.733,33 e 2.733,33.
2. **Given** parcelas já geradas, **When** se tenta gerar de novo, **Then** é recusado, salvo se todas foram canceladas.
3. **Given** um saldo inicial informado, **When** se abre o fluxo de caixa, **Then** o saldo acumulado parte dele.
4. **Given** contas em aberto, **When** se abre o fluxo de caixa, **Then** o saldo previsto mostra quanto sobra ou falta (RN-42).

### User Story 5 - Registrar o dia e fechar as diárias (Priority: P2)

O encarregado marca quem trabalhou; o gestor fecha o período e as contas a pagar nascem.

**Why this priority**: mão de obra é o custo que mais escapa.

**Independent Test**: registrar, fechar, cancelar o fechamento e fechar de novo sem contagem dupla.

**Acceptance Scenarios**:

1. **Given** um usuário de campo, **When** consulta qualquer tela ou rota, **Then** não recebe valor em dinheiro.
2. **Given** diárias em aberto, **When** se tenta concluir ou cancelar a obra, **Then** é bloqueado.
3. **Given** uma prévia de fechamento desatualizada, **When** confirmada, **Then** nada é gravado.
4. **Given** um profissional em duas etapas no dia, **When** se registra meia diária em cada, **Then** as duas são aceitas; acima de 1,5 na obra, recusadas.

### User Story 6 - Saber qual obra precisa de atenção (Priority: P3)

O painel ordena as obras pelo que precisa de ação, e cada número abre sua origem.

**Why this priority**: é a resposta que o produto promete; depende das anteriores.

**Independent Test**: o cenário de referência de [quickstart.md](quickstart.md) bate centavo por centavo.

**Acceptance Scenarios**:

1. **Given** custo comprometido à frente do progresso em mais de 10 pontos, **When** se abre o painel, **Then** a obra aparece primeiro, com o motivo.
2. **Given** prazo anterior a hoje e obra não encerrada, **When** se abre o painel, **Then** ela é marcada como atrasada.

### Edge Cases

- Dois cliques em aceitar, iniciar obra, dar baixa ou fechar: um só efeito.
- Rede cai ao salvar: o que foi digitado permanece.
- Duas pessoas editam o mesmo orçamento: a segunda é avisada, sem sobrescrever.
- Cliente sem e-mail: a proposta é compartilhada copiando o link.
- E-mail falha após o aceite: a decisão permanece, a tela avisa e permite reenviar.
- Servidor gratuito dormindo: a primeira abertura demora cerca de 1 minuto.
- Texto enorme, número absurdo ou caractere inválido: recusado com aviso no campo.
- Cota de e-mail esgotada: a tela avisa e oferece copiar o link.

## Requirements

### Functional Requirements

O sistema DEVE atender:

| Jornada | Requisitos | Fase |
|---|---|---|
| US1 | RF-01, RF-02, RF-03, RF-04 | 2 |
| US2 | RF-05, RF-06, RF-07, RF-08, RF-23 | 3 |
| US2 | RF-09, RF-10, RF-24, RF-37 | 4 |
| US3 | RF-11, RF-12, RF-13, RF-14, RF-26, RF-38, RF-39 | 5 |
| US4 | RF-15, RF-16, RF-27, RF-36 | 6 |
| US5 | RF-17, RF-18, RF-19, RF-29 | 7 |
| US6 | RF-20, RF-21 | 8 |
| US4 a US6 | RF-22 (exportação, por partes) | 6 a 8 |

**Fora deste recorte (versão 2):** RF-25, RF-28 e RF-30 a RF-35.

### Key Entities

Empresa, pessoa, participação, cliente, orçamento (com etapas e itens), obra (com etapas), pedido de alteração, lançamento, profissional, atribuição, diária e auditoria. Ver [data-model.md](data-model.md).

## Success Criteria

### Measurable Outcomes

- **SC-001**: nenhuma requisição de uma empresa devolve ou altera dado de outra, em 100% das rotas testadas.
- **SC-002**: o cenário de referência confere centavo por centavo.
- **SC-003**: registrar o dia de 5 profissionais leva menos de 30 segundos no celular.
- **SC-004**: o dono aponta a obra com pior margem em menos de 10 segundos.
- **SC-005**: respostas em menos de 400 ms (p95), com o servidor aquecido e 200 obras (RNF-02; exceções na RNF-13).
- **SC-006**: um computador limpo sobe o projeto sem Docker seguindo o README (RNF-09).
- **SC-007**: nenhuma entrada inválida ou falha simulada gera erro 500, dado perdido ou duplicado (RNF-11, RNF-12).
- **SC-008**: cada controle SEC usado pela versão 1 tem um teste ou uma conferência registrada antes do piloto.

Metas de negócio do piloto, que não bloqueiam a entrega, estão em [PRODUCT.md](../../docs/PRODUCT.md), seção 6.

## Assumptions

Propostas adotadas enquanto você não decide; cada uma está em [docs/README.md](../../docs/README.md):

- Público: empresas com 2 a 10 obras.
- Núcleo primeiro; portal, fotos, produtividade e relatórios na versão 2.
- Cliente final aceita pelo link, sem conta.
- Um caixa por empresa.
- Dados nos EUA durante o piloto, com aviso.
- Há conexão no canteiro; uso sem internet fica fora.
