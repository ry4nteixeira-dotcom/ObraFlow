# Proposta pública

**Situação: composição B escolhida em 30/12/2026 (T075).** O que vale está em [Composição B, a escolhida](#composição-b-a-escolhida); a descrição da A fica como registro, e os critérios, estados, textos e limites valem para as duas.

[Composição A](prototipos/proposta-a.html) · [Composição B](prototipos/proposta-b.html) · Requisitos: RF-08, RF-09, RF-10 e RF-37; RN-02, RN-06, RN-08, RN-09, RN-11 e RN-45; SEC-10.

**Pergunta da tela:** o que vou receber e quanto custa? Quem usa é o cliente final, no celular, sem conta.

## As duas composições

| | A: documento | B: resposta primeiro |
|---|---|---|
| Ordem | Etapas e itens, total, condições e aceite no pé | Total, validade e aceite na capa; os detalhes abrem por etapa |
| Boa para | Passar confiança, imprimir, mandar para outra pessoa ler | Decidir rápido |
| Cor | Branco, tinta e o azul só na ação | A moldura azul vira a capa da empresa |

**Por que eu tinha sugerido a A:** o que está na tela é o mesmo que sai no papel, e o cliente lê antes de decidir. No celular, uma barra embaixo leva o total e o atalho para o aceite, então o preço nunca fica longe.

## Critérios de aceitação

1. A página nunca contém custo, markup, margem ou observação interna, nem no texto nem escondido no documento (RN-08). No produto, eles também não vêm na resposta da API.
2. O nome da empresa é a única marca no alto. A nossa fica no rodapé, em texto pequeno.
3. Aceitar pede o nome e registra nome e data. A tela diz que não é assinatura digital certificada (RN-09).
4. Vencida, substituída ou de obra encerrada: não mostra o aceite, explica o motivo e dá o contato da empresa.
5. Já decidida: mostra quem decidiu e quando.
6. Falha ao aceitar mantém o nome digitado e deixa tentar de novo.
7. Imprime em A4 sem botão, sem linha cortada e sem título sozinho no fim da página. Sem decisão, sai com lugar para nome, assinatura e data.
8. Supressão diz que é supressão e mostra "Valor a abater do contrato".

## Estrutura

Título à esquerda e conteúdo à direita, na mesma vertical do começo ao fim (coluna de 14 rem, intervalo `space-7`, largura total de 62 rem):

1. Empresa, telefone e e-mail.
2. Nome da obra em `display`, "Para {cliente}" e um traço.
3. Número e revisão, envio e validade.
4. Uma seção por etapa: nome e subtotal à esquerda; descrição, quantidade e preço à direita. Os nomes das colunas aparecem uma vez.
5. Soma, desconto e total. Sem desconto, só o total, em `display`.
6. Condições.
7. "De acordo": nome, "Aceitar proposta" e "Recusar proposta".
8. "Imprimir ou salvar em PDF" e "Feita com ObraFlux".

| Largura | O que muda |
|---|---|
| 1280 | `display` de 64 / 64 (proposta: no computador, o título e o total ganham tamanho de capa) |
| 768 | Uma coluna; o subtotal fica na linha do nome da etapa. `display` de 44 / 48 |
| 360 | `display` de 40 / 42; a quantidade desce para baixo da descrição; barra com o total |

Nome com mais de 60 caracteres usa `title-2`. O total encolhe conforme o número de sinais: R$ 999.999.999,99 cabe em 320 px.

## Estados

| Estado | O que mostra |
|---|---|
| Carregando | "Abrindo a proposta…" e o aviso de que o servidor pode estar acordando |
| Link errado | "Não encontramos esta proposta. O link pode estar incompleto. Peça para a empresa mandar de novo." |
| Vencida | "Esta proposta venceu em {data}. Peça uma versão nova: {contato}" |
| Substituída | "Existe uma versão mais nova desta proposta. Peça o link novo à {empresa}: {contato}" |
| Obra encerrada | "A obra deste aditivo já foi encerrada. Ele não pode mais ser aceito." |
| Enviando | Botão travado com "Registrando…"; recusar some |
| Falha | "Não foi possível registrar. Confira a conexão e tente de novo. Seu nome continua aqui." |
| Aceita, recusada | O nome sobre a linha, a data e a frase |

Se a empresa enviar outra versão enquanto o cliente lê, a API recusa a decisão e a tela mostra "Substituída".

## Textos

- Convite: "Escreva seu nome para aceitar. A {empresa} recebe um aviso por e-mail."
- Nota: "Ficam registrados o nome, a data e a concordância. Não é assinatura digital certificada."
- Depois do aceite: "A decisão está registrada. Guarde este link: a proposta continua aqui."
- Recusar: "Recusar a proposta? A {empresa} recebe um aviso e pode preparar outra versão." Nome obrigatório, motivo opcional (até 1000). **O motivo não aparece na página depois**, porque a decisão também pode ter sido registrada pela equipe.

## Interação, foco e movimento

- O nome aceita de 2 a 160 caracteres. Erro aparece junto do campo, que recebe o foco.
- Depois do aceite, o foco vai para o resultado, que também é anunciado ao leitor de tela.
- Ao abrir, um traço é riscado embaixo do nome da obra. No aceite, o mesmo gesto volta: o nome é escrito enquanto a linha é riscada, o visto fecha e a data aparece, em 600 ms. Só acontece com quem acabou de aceitar; reabrir o link mostra tudo pronto.
- O espaço do formulário se fecha depois, sem salto.

## Composição B, a escolhida

Capa azul fixa à esquerda (em cima, no celular), de 24 a 27 rem, com empresa, obra, conta, validade e o aceite em branco. Na folha, "O que está incluído" com uma etapa aberta por vez, condições e contato. Na impressão, tudo abre e vira texto preto.

## Diferenças entre o protótipo e o produto

- O número, as datas e o contato são fictícios.
- O envio é simulado.

## Decidido em 30/12/2026

- O telefone e o e-mail da empresa aparecem para o cliente: é o que dá saída a uma proposta vencida.
- A linha para assinar aparece só na versão impressa, enquanto não há decisão.
