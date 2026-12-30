# Movimento

Base: a filosofia de Emil Kowalski, lida na [skill original](https://github.com/emilkowalski/skills) em 29/12/2026. Os valores são adotados daqui, mesmo que a skill não esteja instalada.

## 1. Antes de animar

1. **Com que frequência acontece?** Mais de 100 vezes por dia, ou iniciado pelo teclado: não anima. Dezenas: quase imperceptível. Ocasional: animação padrão. Raro: pode encantar.
2. **Qual é o propósito?** Retorno, orientação espacial, mudança de estado, evitar salto ou explicar. Sem propósito nomeado, não anima.
3. **É dado que a pessoa está lendo?** Então não se move por estilo. Valores financeiros não fazem contagem animada.

## 2. Tokens

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
--dur-press: 140ms;
--dur-small: 160ms;
--dur-menu: 200ms;
--dur-panel: 280ms;
--dur-dialog: 240ms;
--dur-toast: 220ms;
--dur-exit: 180ms;        /* saída de diálogo, aviso e painel */
--dur-menu-exit: 150ms;
--dur-rare: 600ms;        /* teto do momento raro */
```

## 3. Catálogo permitido

| Elemento | Propósito | Propriedades | Entrada / saída | Interrupção |
|---|---|---|---|---|
| Botão pressionado | Retorno | `scale(.97)` | 140 ms | Transição CSS |
| Menu e seletor | Origem espacial | Opacidade e escala desde .96, a partir do gatilho | 200 / 150 ms | Reverte do ponto atual |
| Diálogo | Evitar salto | Opacidade e escala desde .97 | 240 / 180 ms | Reverte |
| Painel lateral | Origem espacial | `translateX` | 280 / 180 ms, curva de gaveta | Reverte |
| Aviso | Retorno | `translateY` e opacidade | 220 / 180 ms | Transição, nunca keyframes |
| Régua após atualizar progresso | Mostrar a mudança | `clip-path` da fita e `translateX` da boca; `scaleX` esticaria os números impressos | 280 ms | Continua do valor atual |
| Orçamento aceito pelo cliente | Momento raro | Uma sequência única | Até 600 ms | Não bloqueia a leitura |

**Não anima:** troca de rota, ordenação, filtros, abas, busca, digitação, totais, carregamento de tabela e abertura do painel.

CSS resolve toda a lista. A biblioteca `motion` só entra se surgir gesto de arrastar ou saída que o CSS não resolva.

## 4. Parallax

### Onde

Somente na **landing**: no hero e em, no máximo, mais uma seção que explique o produto. Nunca no app logado nem na proposta pública, onde se lê e se decide sobre dinheiro.

### Conceito

A profundidade deve contar algo: a obra em camadas, do orçamento ao resultado.

| Camada | Conteúdo | Deslocamento total |
|---|---|---:|
| Fundo | Textura ou foto da obra | 64 px |
| Meio | Escala da Régua | 32 px |
| Frente | Tela real do produto | 12 px |
| Texto e botão | — | **0 px** |

### Limites

- Até 3 camadas em movimento, só no eixo vertical, só `transform`.
- Texto e chamadas não se movem e nunca ficam sobre área de contraste variável.
- Sem sequestro de rolagem, sem rolagem suave por JavaScript, sem seção presa.
- Implementação: CSS `animation-timeline: scroll()` / `view()` dentro de `@supports`. Sem suporte, a página fica estática e completa. Zero JavaScript.
- Deslocamento reservado no layout, para CLS zero.

### Celular e movimento reduzido

- O efeito só liga com `(min-width: 1024px)`, `(pointer: fine)` e `(prefers-reduced-motion: no-preference)`. O padrão é estático, então falhar significa ficar sem efeito.
- Camadas de fundo podem ser omitidas no celular. O LCP nunca é uma camada animada.

## 5. Movimento reduzido no app

Reduzido não é zero: opacidade continua, deslocamento e escala saem. Toda mudança de estado também tem texto, cor ou ícone.

## 6. Critérios de revisão

- Propriedades nomeadas; nunca `transition: all`, `ease-in` ou `scale(0)`.
- `:hover` com movimento apenas em `(hover: hover) and (pointer: fine)`.
- Elemento fechado não recebe foco nem clique.
- Interromper no meio não causa salto.
- Sem quadro longo em celular intermediário com CPU limitada em 4×.
- Conferir em velocidade reduzida e de novo no dia seguinte.
