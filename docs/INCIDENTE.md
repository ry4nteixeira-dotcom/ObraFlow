# Se algo der errado

**Responsável:** o dono do projeto. **Canal:** [E-MAIL DE CONTATO].

Sinais: e-mail do vigia ou de erro, pessoa que diz não ter feito uma ação, dado que aparece onde não devia, aviso de acesso estranho no GitHub, Render, Neon, Resend ou Cloudflare.

## 1. Estancar

| Suspeita | O que fazer |
|---|---|
| Conta de um serviço invadida | Trocar a senha, encerrar as sessões e ligar a verificação em duas etapas nele |
| Senha do banco exposta | Trocar no Neon e atualizar `DATABASE_URL` no Render e `MIGRATION_DATABASE_URL` no GitHub |
| Chave da Resend exposta | Apagar a chave na Resend, criar outra e atualizar no Render |
| Sessão de alguém roubada | No Neon: `delete from sessions;` (todos entram de novo) |
| Chaves do servidor expostas | Gerar `THROTTLE_KEY` e `PUBLIC_LINK_KEY` novas. Os links de proposta enviados param de abrir e os aplicativos autenticadores precisam ser ligados de novo (os códigos de recuperação continuam valendo) |
| Falha grave no sistema | No Render, **Suspend** o serviço até corrigir |

## 2. Guardar provas

Baixe os logs do Render do período e não apague nada. A tabela `audit_log` diz quem fez o quê.

## 3. Avaliar e avisar

Quais dados, de quantas pessoas, desde quando. Se houver risco relevante para elas, a LGPD exige avisar a ANPD e os titulares; o prazo da ANPD é curto (3 dias úteis pela Resolução CD/ANPD nº 15/2024). Confirme com um advogado. Empresas afetadas são avisadas primeiro.

## 4. Fechar

Corrigir com um teste que reproduz a falha, anotar o que aconteceu e o que mudou.

## Perdeu o telefone e os códigos

Confirme por outro meio que é a pessoa. Depois, na pasta `backend`, com `MIGRATION_DATABASE_URL`:

```bash
uv run python -m scripts.two_factor_off pessoa@exemplo.com
```
