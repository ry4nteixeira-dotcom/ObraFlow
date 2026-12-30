# Publicar as Fases 2 a 8 e a landing

Situação em 30/12/2026. O ramo `feat/fase-14-landing` contém todas as fases e está à frente da `main` sem conflito. A `main` publica sozinha: o GitHub testa, migra o banco no Neon e pede a publicação ao Render (`.github/workflows/deploy.yml`). As migrações 0002 a 0007 criam o que é novo; nenhum dado existente é apagado.

**Revisão de segurança:** feita em 30/12/2026, sem falhas altas ou médias (`specs/001-nucleo/research.md`).

## 1. Render (você, antes de publicar)

Em <https://dashboard.render.com>, abra o serviço `obraflux`, aba **Environment**, **Edit**:

1. **Add Environment Variable**, nome `THROTTLE_KEY`, botão **Generate** no valor.
2. **Add Environment Variable**, nome `PUBLIC_LINK_KEY`, botão **Generate** no valor.
3. Confira que `APP_ORIGIN` é `https://obraflux.onrender.com` e `CLIENT_IP_HOPS` é `3`.
4. **Save Changes**.

Sem as duas chaves a aplicação nova não sobe.

## 2. E-mail (opcional, mas sem isso ninguém confirma a conta)

Sem a confirmação não dá para convidar pessoas nem enviar orçamento.

1. Crie uma conta gratuita em <https://resend.com> com o seu e-mail.
2. Em **API Keys**, crie uma chave.
3. No Render, cadastre `RESEND_API_KEY` (a chave) e `EMAIL_FROM` = `ObraFlux <onboarding@resend.dev>`.

Sem domínio próprio, a Resend só entrega para o e-mail da própria conta: serve para você demonstrar, não para visitantes.

## 3. Publicar (eu, só com o seu "sim")

Levo o ramo para a `main`. O andamento aparece em **Actions**, no GitHub, fluxo "Publicar". Se faltar algum segredo do GitHub, o passo para e diz qual, antes de mexer no banco.

## 4. Landing no Cloudflare (feito em 30/12/2026)

No ar em <https://obraflow.ry4nteixeira.workers.dev>, como Worker de arquivos estáticos ligado ao GitHub (ramo `main`).

- **Build command:** vazio.
- **Deploy command:** `npx wrangler deploy --assets=landing --name=obraflow --compatibility-date=2026-12-30`

O `--assets=landing` é obrigatório: sem ele o Cloudflare publica arquivos do código em vez da página.
