# Cópia de segurança do banco

SEC-14 e RNF-06 (perder no máximo 24 h de dados). Tarefa diária: `.github/workflows/backup.yml`.

Todo dia o GitHub copia o banco, cifra a cópia (AES-256, `gpg`), recupera em um banco descartável para provar que abre, e guarda por 30 dias. Se algum passo falhar, o GitHub avisa por e-mail.

## Ligar (uma vez)

1. Invente uma senha longa (24 caracteres ou mais) e **guarde fora do GitHub** (papel ou gerenciador de senhas). Sem ela, nenhuma cópia abre, e o GitHub não mostra o segredo de volta.
2. No repositório: **Settings** > **Secrets and variables** > **Actions** > **New repository secret**. Nome `BACKUP_PASSPHRASE`, valor a senha.
3. Aba **Actions** > **Cópia de segurança** > **Run workflow**. Ficou verde: está funcionando.

A tarefa só aparece depois que o arquivo está na `main`.

## Recuperar

1. Em **Actions**, abra a execução do dia desejado e baixe `copia-do-banco`.
2. Crie um banco **vazio** (no Neon, um banco novo) e o papel da aplicação nele com `backend/scripts/create_app_role.sql`.
3. Em um computador com `gpg` e PostgreSQL 17, na pasta `backend`, com `BACKUP_PASSPHRASE` e `RESTORE_DATABASE_URL` (papel dono, banco vazio) definidas:

```bash
uv run python -m scripts.backup restore obraflux-AAAA-MM-DD.dump.gpg
```

4. Aponte `DATABASE_URL` no Render para o banco recuperado. O processo inteiro deve caber em 4 h (RNF-06).

O ensaio de recuperação é feito antes do piloto e a cada trimestre; a tarefa diária cobre a abertura da cópia, não a troca do banco.

## Onde fica

No próprio GitHub (decidido em 30/12/2026), porque o Cloudflare R2 pede cartão. Quem tem acesso ao repositório consegue baixar o arquivo, mas não abri-lo sem a senha.

**Antes de tornar o repositório público:** as cópias ficariam baixáveis por qualquer pessoa com conta no GitHub. A tarefa se recusa a copiar se o repositório não for privado, mas as cópias já guardadas precisam ser apagadas em **Actions**, e a cópia precisa ir para outro lugar.
