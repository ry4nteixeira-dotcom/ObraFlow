# Requisitos

Os IDs são estáveis e devem ser citados em planos, testes e revisões.
Origem: **P** = pedido recebido; **A** = proposta do arquiteto, válida somente após sua aprovação.

## 1. Requisitos funcionais da versão 1

| ID | Requisito | Critério de aceitação | Origem |
|---|---|---|---|
| RF-01 | Criar conta e empresa | Cadastro cria usuário, empresa e proprietário numa transação; e-mail precisa ser confirmado antes de convidar pessoas ou compartilhar orçamento | P |
| RF-02 | Entrar, sair e redefinir senha | Sair invalida a sessão no servidor; redefinir a senha encerra todas as sessões | P |
| RF-03 | Convidar pessoas e definir papel | Convite vale 7 dias, uso único, e só é aceito por conta com o mesmo e-mail | P |
| RF-04 | Trocar de empresa ativa | Nenhum dado da empresa anterior continua na tela ou no cache | A |
| RF-05 | Cadastrar, buscar e arquivar clientes | Arquivar preserva o histórico; cliente arquivado não aparece em novos orçamentos | P |
| RF-06 | Montar orçamento com etapas e itens | Custo, preço e margem são atualizados na tela e conferidos pelo servidor ao salvar | P |
| RF-07 | Duplicar orçamento | Gera rascunho com novo número, sem vínculo com obra | A |
| RF-08 | Revisar orçamento enviado | Nova revisão substitui a anterior, cujo link passa a informar que há versão nova | A |
| RF-09 | Compartilhar por link público | A página mostra só a visão do cliente (RN-08) e imprime em A4 sem cortes | A |
| RF-10 | Aceitar ou recusar | O cliente pelo link, ou a equipe registrando decisão recebida por outro meio; guarda nome, data e origem | A |
| RF-11 | Iniciar obra a partir de orçamento aprovado | Etapas e custos previstos são copiados; repetir a ação não duplica | P |
| RF-12 | Cadastrar obra em andamento | Aceita obra sem orçamento, com valor contratado e custos informados | A |
| RF-13 | Gerenciar etapas e progresso | Progresso da obra segue RN-12 | P |
| RF-14 | Registrar aditivo | Ao ser aprovado, soma valor e etapas à obra na mesma transação | A |
| RF-15 | Lançar contas a pagar e a receber | Com ou sem obra; parcelamento fecha com o total exato | P |
| RF-16 | Dar baixa, estornar baixa e cancelar | Cancelamento exige motivo; tudo fica na auditoria | P |
| RF-17 | Cadastrar profissionais | Diária padrão alterada não muda registros passados | P |
| RF-18 | Registrar diárias em lote | Vários profissionais, um dia, uma obra, num envio só | P |
| RF-19 | Fechar diárias por período | Mostra prévia, cria contas a pagar e marca as diárias como fechadas | A |
| RF-20 | Ver resultado da obra | Contratado, previsto, comprometido, pago e margem projetada, com acesso aos lançamentos que formam cada número | P |
| RF-21 | Ver painel da empresa | Obras ordenadas por atenção necessária, vencidos e caixa dos próximos 30 dias | P |
| RF-22 | Exportar CSV | Lançamentos e diárias filtrados; abre corretamente em planilha em português | A |
| RF-23 | Definir o preço pela margem desejada | A margem informada vira markup (RN-28); a tela mostra os dois | P |
| RF-24 | Enviar a proposta por e-mail | Envia o link ao e-mail do cliente e registra o envio; copiar o link continua disponível | P |
| RF-25 | Anexar fotos de progresso | Várias por vez, pelo celular, com obra, etapa e legenda (RN-29, RN-30) | P |
| RF-26 | Registrar alterações pedidas pelo cliente | Descrição, data e situação; pode virar aditivo (RN-31) | P |
| RF-27 | Ver fluxo de caixa | Realizado e previsto por período, com saldo acumulado (RN-32) | P |
| RF-28 | Emitir relatórios financeiros | Resultado por obra, despesas por categoria e contas vencidas, com CSV e impressão | P |
| RF-29 | Atribuir trabalhadores às obras | Com função e período; aparecem primeiro no registro do dia (RN-35) | P |
| RF-30 | Registrar atividades | Descrição do que foi feito e, se houver, quantidade e unidade, junto da diária | P |
| RF-31 | Acompanhar produtividade | Por profissional, obra e unidade (RN-34) | P |
| RF-32 | Consultar histórico de serviços | Por profissional e por obra, com filtro de período | P |
| RF-33 | Acessar o portal do cliente | Link da obra mais código enviado por e-mail; a empresa revoga quando quiser (SEC-18) | P |
| RF-34 | Consultar orçamentos e aprovar propostas no portal | Contrato e aditivos na visão do cliente; decidir segue RF-10 | P |
| RF-35 | Acompanhar obra no portal | Progresso por etapa, fotos liberadas e pagamentos (RN-36) | P |

## 2. Regras de negócio

### Orçamento

- **RN-01** Custo da linha = `arredonda(quantidade × custo unitário, 2)`. Preço da linha = `arredonda(custo da linha × (1 + markup/100), 2)`. Arredondamento: metade para longe do zero.
- **RN-02** Total = soma dos preços das linhas − desconto. O desconto não pode superar a soma.
- **RN-03** Markup e margem são diferentes e aparecem os dois. Markup de 30% equivale a margem de 23,08%.
- **RN-04** Situações permitidas:

  ```mermaid
  stateDiagram-v2
    [*] --> draft
    draft --> sent: enviar
    sent --> approved: aceitar
    sent --> rejected: recusar
    sent --> superseded: criar revisão
    rejected --> superseded: criar revisão
    approved --> [*]
    superseded --> [*]
  ```

- **RN-05** Só rascunho é editável. Enviar exige ao menos um item, total acima de zero e validade igual ou posterior a hoje.
- **RN-06** Orçamento expirado é o enviado com validade vencida. Não aceita decisão pelo link; exige nova revisão.
- **RN-07** Só pode ser excluído rascunho da primeira revisão. Os demais são histórico.
- **RN-08** O link público mostra descrição, quantidade, unidade e preço. **Nunca** mostra custo, markup, margem ou observação interna.
- **RN-09** O aceite registra concordância, nome e data. Não é apresentado como assinatura digital certificada.

### Obra

- **RN-10** Valor contratado = valor-base + soma dos orçamentos aprovados ligados à obra.
- **RN-11** Um orçamento aprovado inicia no máximo uma obra. Obra concluída ou cancelada não recebe aditivo, diária nem novo custo; concluída pode ser reaberta por administrador ou proprietário.
- **RN-12** Progresso da obra = média do progresso das etapas ponderada pelo custo previsto. Se o custo previsto total for zero, média simples.
- **RN-13** Concluir a obra com diárias não fechadas é bloqueado. Com contas em aberto, apenas avisa.
- **RN-14** Etapa com lançamento ou diária não pode ser excluída.

### Financeiro

- **RN-15** Lançamento é quitado por inteiro. Pagamento parcial é feito dividindo o lançamento em dois. Lançamento criado por fechamento de diárias não pode ser dividido nem ter o valor alterado, porque representa diárias específicas.
- **RN-16** Parcelas: o centavo restante vai para as primeiras. R$ 100,00 em 3 vira 33,34 + 33,33 + 33,33.
- **RN-17** Vencido = em aberto com vencimento anterior a hoje, no fuso da empresa.
- **RN-18** Lançamento pago não muda valor, obra ou categoria. É preciso estornar a baixa antes.
- **RN-19** Lançamento nunca é apagado, só cancelado com motivo.

### Equipe

- **RN-20** A diária aceita meia, inteira ou uma e meia. O valor do dia é copiado no registro.
- **RN-21** O fechamento gera um lançamento por profissional, obra e etapa. Diária fechada é imutável; cancelar o lançamento devolve as diárias à condição de abertas.
- **RN-22** ObraFlux registra diárias de prestadores. Não calcula folha, encargos nem vínculo CLT, e a interface não deve sugerir isso.

### Resultado

- **RN-23** Comprometido = contas a pagar não canceladas da obra + diárias ainda não fechadas. Diária fechada já é conta a pagar, portanto não soma duas vezes.
- **RN-24** Margem prevista = (contratado − custo previsto) ÷ contratado.
- **RN-25** Margem projetada = (contratado − maior valor entre previsto e comprometido) ÷ contratado. Com contratado zero, exibe "sem valor contratado".
- **RN-26** Uma etapa pede atenção quando (a) comprometido supera o previsto ou (b) o percentual do previsto já comprometido passa o progresso em mais de 10 pontos. O limite de 10 é inicial e deve ser calibrado nos pilotos.
- **RN-27** Custo sem etapa aparece em linha própria, para nunca sumir do total.

**Limite conhecido:** a margem projetada só piora quando o custo total previsto é ultrapassado. O aviso antecipado vem da RN-26, que depende de progresso informado com honestidade. A interface deve mostrar quando o progresso foi atualizado pela última vez.

### Funcionalidades adicionais

- **RN-28** Markup = margem ÷ (100 − margem) × 100, com duas casas. Margem aceita de 0 a 90,90%. Com desconto ou arredondamento, a tela mostra a margem efetiva.
- **RN-29** Foto em JPEG, PNG ou WebP, reduzida a no máximo 1600 px no maior lado, com até 2 MB e sem metadados (inclusive localização). Limite inicial de 200 por obra.
- **RN-30** Toda foto nasce interna. Só aparece no portal depois que alguém a libera.
- **RN-31** Alteração pedida não muda o contrato. Só um aditivo aprovado muda (RN-10).
- **RN-32** No fluxo de caixa, o realizado usa a data da baixa e o previsto usa o vencimento das contas em aberto. Canceladas ficam fora; vencidas aparecem separadas.
- **RN-33** Lucro realizado da obra = recebido − pago. É diferente da margem projetada (RN-25) e não inclui diárias ainda não fechadas.
- **RN-34** Produtividade = soma das quantidades ÷ soma das diárias, por profissional e unidade, só em registros com quantidade. Unidades diferentes nunca se somam.
- **RN-35** A atribuição organiza o registro, mas não impede lançar diária de quem não foi atribuído.
- **RN-36** O portal mostra progresso, orçamentos enviados e aprovados (RN-08), fotos liberadas e contas a receber da obra. Nunca mostra custo, margem, contas a pagar ou equipe.

## 3. Permissões

| Ação | Proprietário | Administrador | Gestor | Campo |
|---|:-:|:-:|:-:|:-:|
| Transferir propriedade | ✓ | | | |
| Dados da empresa, pessoas e papéis | ✓ | ✓ | | |
| Clientes e orçamentos | ✓ | ✓ | ✓ | |
| Obras, etapas e aditivos | ✓ | ✓ | ✓ | |
| Resultado e custos por obra | ✓ | ✓ | ✓ | |
| Contas a pagar de obra: criar e editar | ✓ | ✓ | ✓ | |
| Dar baixa, contas a receber, despesas da empresa e caixa | ✓ | ✓ | | |
| Cancelar lançamento | ✓ | ✓ | | |
| Profissionais e fechamento | ✓ | ✓ | ✓ | |
| Progresso e diárias | ✓ | ✓ | ✓ | Só nas obras atribuídas |
| Enviar fotos e registrar atividades | ✓ | ✓ | ✓ | Só nas obras atribuídas |
| Liberar foto ao cliente, alterações pedidas, atribuir equipe | ✓ | ✓ | ✓ | |
| Gerar e revogar acesso ao portal | ✓ | ✓ | ✓ | |
| Fluxo de caixa e relatórios financeiros | ✓ | ✓ | | |
| Ver qualquer valor em dinheiro | ✓ | ✓ | Só de obras e orçamentos | **Nunca** |
| Exportar | ✓ | ✓ | | |

Administrador não altera nem remove o proprietário. Campo corrige diárias que criou enquanto não fechadas.

## 4. Requisitos não funcionais

| ID | Requisito | Como verificar |
|---|---|---|
| RNF-01 | Nenhum dado cruza empresas | Teste de isolamento por endpoint e por tabela |
| RNF-02 | API com p95 abaixo de 400 ms, já aquecida, com 200 obras e 20 mil lançamentos por empresa | Teste de carga antes do piloto |
| RNF-03 | LCP abaixo de 2,5 s e INP abaixo de 200 ms em celular intermediário, já aquecido | Lighthouse e teste em aparelho real |
| RNF-04 | WCAG 2.2 AA | axe automatizado, teclado e leitor de tela nos fluxos críticos |
| RNF-05 | Uso completo a partir de 360 px, sem quebra em 320 px | Playwright em 320, 360, 768 e 1280 px |
| RNF-06 | Perda máxima de 24 h de dados e recuperação em até 4 h no piloto | Restauração ensaiada |
| RNF-07 | Duas últimas versões de Chrome, Edge, Safari e Firefox | Playwright nos três motores |
| RNF-08 | pt-BR, real e fuso por empresa; sem suporte a outros idiomas no MVP | Testes de formatação e virada de dia |
| RNF-09 | Desenvolvimento local sem Docker | Um computador limpo sobe o projeto seguindo o README |
| RNF-10 | Custo de infraestrutura zero durante desenvolvimento e piloto | Limites em ARCHITECTURE, seção 9 |

## 5. Estados obrigatórios de tela

Toda tela com dados define: carregando, vazia pela primeira vez, vazia por filtro, erro com nova tentativa, sem permissão e conteúdo. Todo formulário define: inválido, enviando, falha de rede **sem perder o que foi digitado** e sucesso.

Conflito de edição em orçamento (alguém salvou antes) informa o ocorrido e oferece recarregar. Nunca sobrescreve em silêncio.
