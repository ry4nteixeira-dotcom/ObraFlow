# Conferência de segurança, item a item

Fase 9, em 30/12/2026. Regras em [SECURITY.md](SECURITY.md). Feita por quem escreveu o código: **não substitui um teste de invasão por terceiros**.

Prova: **T** = teste automatizado (627 passaram nesse dia, antes do teste novo de formulários), **C** = leitura do código, **S** = consulta ao site publicado.

| Regra | Assunto | Situação | Prova |
|---|---|---|---|
| SEC-01, 02, 03 | Isolamento entre empresas | Atende | T: catálogo, papel do banco e tentativa de cruzar empresas, pelo endereço e pelos campos dos formulários |
| SEC-04 | Sessão | Atende | T: cookie protegido, fim no servidor |
| SEC-05 | Senhas | Atende | T: Argon2id e custo; C: lista de senhas comuns |
| SEC-06, 22, 23 | Limite de tentativas | Atende | C: limite em entrar, cadastro, senha, convite, proposta e e-mails; T: IP forjado é ignorado; IP real medido em T051 |
| SEC-07 | Pedido vindo de outro site | Atende | T e S: recusado com 403 |
| SEC-08, 26 | Não revelar quem tem conta; validade dos links | Atende | T: respostas iguais; C: confirmação 24 h, senha 1 h |
| SEC-09 | Permissões | Atende | T: toda rota declara quem entra |
| SEC-10 | Link da proposta | Atende | T; S: `noindex` e `no-referrer` |
| SEC-11 | Logs sem dado pessoal | Atende | T; C |
| SEC-12 | Segredos | Atende | Nenhum `.env` no histórico do git; varredura no CI; S: nenhum segredo no JavaScript publicado |
| SEC-13, 25 | Cabeçalhos e exposição da API | Atende | T; S: CSP, HSTS, `nosniff`; `/docs`, `/openapi.json` e diagnóstico respondem 404; sem CORS; sem mapa de código |
| SEC-14 | Cópia de segurança | **Parcial** | Cópia diária e conferida. Falta ensaiar a troca para o banco recuperado (T150) |
| SEC-15 | Dependências | Atende | Auditoria rodada: nada a corrigir |
| SEC-16, 21, 24, 27 | Planilha, limites de entrada, links de e-mail, SQL | Atende | T; verificador de SQL no CI |
| SEC-17 | Auditoria | Atende o registro | C e T. Não há tela para consultar; hoje é pelo banco |
| SEC-18, 19 | Portal do cliente e fotos | Não se aplica | Versão 2, não construídos |
| SEC-20 | Exclusão a pedido | Atende em teste | T. Nunca rodado em produção |
| SEC-28 | Segunda etapa na entrada | Atende em teste | T, e teste no navegador |

## O que o navegador mostra

Quem entra pode ver, nas ferramentas do navegador, tudo o que o servidor manda para ela. Nenhum site impede isso. A proteção é mandar só o que o cargo pode ver (SEC-09). O site não guarda dados no navegador, e o cookie da sessão não é lido por scripts.

## Feito depois, no mesmo dia

- Segunda etapa opcional na entrada (SEC-28).
- [Vigia do site](../.github/workflows/vigia.yml) a cada 3 horas e aviso opcional de erro (`ALERT_EMAIL`).
- Recuperação da cópia ensaiada por teste: o sistema sobe no banco recuperado, com login e dados.
- Rascunhos de [termos](TERMOS_RASCUNHO.md) e [privacidade](POLITICA_PRIVACIDADE_RASCUNHO.md), e [plano para incidente](INCIDENTE.md).

## Falta, e depende de você

1. **Domínio próprio para o e-mail** (pago). Sem ele o envio só chega ao dono da conta da Resend, e não há SPF, DKIM e DMARC em nome do produto.
2. Verificação em duas etapas nas contas do GitHub, Render, Neon, Resend e Cloudflare.
3. Ensaio da troca de banco no Neon e no Render (T150).
4. Advogado revisar termos e privacidade (T156).
5. Teste em celular real.

Antes de cobrar: teste de invasão por terceiros.
