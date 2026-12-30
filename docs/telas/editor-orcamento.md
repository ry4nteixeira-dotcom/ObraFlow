# Editor de orçamento

**Situação: composição B escolhida em 30/12/2026 (T078).** O que vale está em [Composição B, a escolhida](#composição-b-a-escolhida); a descrição da A fica como registro, e os critérios, estados, textos e limites valem para as duas.

[Composição A](prototipos/editor-a.html) · [Composição B](prototipos/editor-b.html) · Requisitos: RF-06, RF-08 e RF-23; RN-01 a RN-07 e RN-28; RNF-11 e RNF-12.

**Pergunta da tela:** quanto custa, por quanto vendo e quanto sobra?

## As duas composições

| | A: planilha | B: dinheiro primeiro |
|---|---|---|
| Quem vem primeiro | Os itens, editados na própria linha | O preço, dividido numa barra entre custo e lucro |
| Editar um item | Na linha; no celular, num painel | Sempre num painel |
| Boa para | Digitar 40 itens só com o teclado | Negociar: puxar a divisa e ver o preço mudar |

**Por que eu tinha sugerido a A:** o objetivo da fase é orçar mais rápido que na planilha, e isso se ganha na digitação. A barra que se puxa, da B, é a melhor ideia das duas para conversar sobre preço e pode entrar na A depois.

## Critérios de aceitação

1. Custo, preço e margem mudam na hora e são conferidos pelo servidor ao salvar (RF-06). As contas seguem RN-01, RN-02 e RN-28, em centavos inteiros.
2. Margem desejada e markup aparecem juntos, e mudar um reescreve o outro (RF-23). Margem de 0 a 90,90%.
3. Com desconto ou arredondamento, a margem efetiva é mostrada.
4. Um orçamento de 40 itens é montado só com o teclado e é possível no celular.
5. Enviar exige um item, descrição e quantidade em todos, total acima de zero e validade em dia (RN-05). O que falta é listado de uma vez.
6. Só rascunho é editável. Enviado mostra os mesmos dados, travados, e "Criar revisão".
7. Falha ao salvar não perde o que foi digitado. Se alguém salvou antes, a tela avisa e não sobrescreve.

## Estrutura

Na moldura: nome, cliente, número, validade, "Salvo às 14:32" ou "Alterações não salvas", "Dados da proposta", "Salvar" e "Enviar proposta".

Na folha, uma tabela só, com um grupo por etapa:

| Coluna | Largura | Edita |
|---|---|:-:|
| Descrição | o que sobrar | ✓ |
| Tipo | 8,75 rem | ✓ |
| Quantidade | 6,75 rem | ✓ |
| Unidade | 5,75 rem | ✓ |
| Custo unitário | 7,5 rem | ✓ |
| Custo · Preço | 7,75 rem cada | calculado |

O que se digita tem uma linha embaixo, como no talão de orçamento de papel; o que a tela calcula não tem. O cabeçalho das colunas acompanha a rolagem.

Presos embaixo: margem desejada, markup e desconto; à direita, total − custo = lucro previsto, e a margem efetiva.

| Largura | O que muda |
|---|---|
| 1280 | Tabela, como acima |
| 768 | Uma linha por item, que abre o painel; preço no fim da folha |
| 360 | Igual, com uma barra embaixo que leva o total e o atalho "Preço e margem" |

## Estados

| Estado | O que mostra |
|---|---|
| Orçamento novo | "Comece pela primeira etapa", com um exemplo de divisão e "Adicionar etapa" |
| Campo inválido | A linha fica vermelha e diz o que aceita: "Mais que zero, até 4 casas" · "Até 2 casas, como 12,50" |
| Falta algo para enviar | "Falta pouco para enviar." e a lista |
| Falha ao salvar | "Não foi possível salvar. O que você digitou continua aqui. Confira a conexão e salve de novo." |
| Alguém salvou antes | "{Nome} salvou antes de você", com "Carregar a versão nova" e "Voltar e copiar o que digitei" |
| Enviado | Dados travados e a explicação da revisão |
| Carregando, erro, sem permissão | Como no padrão |

## Interação, foco e teclado

- **Enter** desce para a mesma coluna da linha de baixo; na última, cria um item e vai para a descrição. **Tab** segue pela linha.
- Entrar em margem, markup ou desconto seleciona o número inteiro. Um valor recusado explica o motivo logo acima e não muda a conta.
- Excluir um item não pergunta: avisa e deixa desfazer por 8 segundos. Nada vai para o servidor antes de salvar.
- No painel do item, "Anterior" e "Próximo" andam por todos os itens. Esc fecha, e o foco volta para a linha.
- O que mudou por causa da edição acende e se apaga em 900 ms.

## Conteúdo

Etapa com até 160 caracteres, descrição até 300, unidade até 10; 50 etapas e 500 itens; qualquer valor até R$ 999.999.999,99. Acima de cem milhões, a conta do rodapé usa letra menor.

## Composição B, a escolhida

A moldura mostra total, custo, lucro e margem efetiva, a barra que se puxa e os três campos. Na folha, uma etapa aberta por vez, com os itens em linhas que abrem o painel. A divisa anda de 0,1 em 0,1 com as setas do teclado.

## Diferenças entre o protótipo e o produto

- O protótipo calcula tudo na tela. No produto a tela mostra a prévia com os mesmos casos de teste do servidor, que é quem decide.
- Trocar cliente, validade e condições abre o diálogo, mas não muda os dados.
- Não há como mudar a ordem dos itens.

## Não informado

- Mudar a ordem de itens e etapas não está em nenhum requisito. Decidido em 30/12/2026: a ordem é a de criação.
- Com 500 itens, a velocidade ao digitar ainda não foi medida num computador comum.
