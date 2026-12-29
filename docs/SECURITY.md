# Segurança

## 1. O que protegemos e de quem

| Ameaça | Impacto | Controles |
|---|---|---|
| Empresa acessa dado de outra | Fim da confiança no produto | SEC-01 a SEC-03 |
| Conta tomada por senha vazada ou força bruta | Exposição financeira | SEC-04 a SEC-06, SEC-08 |
| Pessoa de campo vê margem ou diária dos colegas | Conflito interno na empresa cliente | SEC-09 |
| Link de orçamento vazado ou adivinhado | Exposição da proposta | SEC-10 |
| Site malicioso age em nome da pessoa | Alteração indevida | SEC-04, SEC-07 |
| Perda do banco | Perda do negócio do cliente | SEC-14 |
| Segredo no repositório | Acesso total | SEC-12 |

## 2. Controles

| ID | Controle |
|---|---|
| SEC-01 | RLS em toda tabela com `organization_id`, exceto `sessions`, consultada antes de haver empresa ativa |
| SEC-02 | Teste lê o catálogo do PostgreSQL e falha se uma tabela nova ficar sem política |
| SEC-03 | A API não inicia se seu papel for superusuário, tiver `BYPASSRLS` ou for dono das tabelas |
| SEC-04 | Sessão: token aleatório de 256 bits, só o hash no banco, cookie `__Host-` com `HttpOnly`, `Secure` e `SameSite=Lax`. Expira em 7 dias sem uso ou 30 dias no total. Renovada ao entrar e ao trocar de empresa |
| SEC-05 | Senhas com Argon2id, mínimo de 12 caracteres, sem regras de composição, recusando senhas comuns |
| SEC-06 | Limite de tentativas por conta **e** por IP em login, redefinição, convite e decisão pública. Gravado no banco, pois a memória some quando o servidor dorme |
| SEC-07 | Métodos que alteram dados exigem `Origin` igual a `APP_ORIGIN`; quando há corpo, ele é JSON, exceto no envio de fotos (`multipart/form-data`). Nenhum `GET` altera dados |
| SEC-08 | Login e redefinição respondem da mesma forma para e-mail existente ou não |
| SEC-09 | Permissão negada por padrão: teste falha se uma rota não declarar permissão ou `public`. Papel de campo usa esquemas sem valores |
| SEC-10 | Token público derivado por HMAC de orçamento e nonce, só hash no banco. Página com `noindex`, `Referrer-Policy: no-referrer` e `Cache-Control: no-store`. Trocar o nonce revoga o link |
| SEC-11 | Logs sem corpo, e-mail, documento, cookie ou token. **Os caminhos de link público, convite e portal contêm token e são mascarados** |
| SEC-12 | Segredos só no provedor e no GitHub Secrets, distintos por ambiente. Varredura de segredos no CI |
| SEC-13 | CSP sem script inline, HSTS, `frame-ancestors 'none'`, `nosniff`. React sem HTML bruto |
| SEC-14 | Backup diário por `pg_dump`, cifrado antes de sair do executor, guardado em R2 por 30 dias. A partir das fotos, cópia semanal delas em um segundo bucket, sem propagar exclusões. Restauração ensaiada antes do piloto e a cada trimestre |
| SEC-15 | Dependências com lockfile e auditoria no CI. Skills de terceiros são lidas antes de instalar |
| SEC-16 | CSV: célula iniciada por `=`, `+`, `-` ou `@` é neutralizada, evitando execução de fórmula na planilha |
| SEC-17 | Ações sensíveis entram na auditoria na mesma transação: papéis, decisão de orçamento, baixa, estorno, cancelamento, fechamento, saldo inicial do caixa, supressão e exportação |
| SEC-18 | Portal: link com token (como SEC-10) **e** código de 6 dígitos enviado ao e-mail do cliente, válido por 10 minutos e com 5 tentativas. Um código ativo por obra; no mínimo 60 s entre pedidos, 5 por hora e 10 por dia, por obra e por IP. Cliente sem e-mail não tem portal. Sessão de 7 dias, restrita a uma obra e revogável. Gerar o acesso e trocar o e-mail de cliente com portal ativo exigem proprietário ou administrador; a troca encerra as sessões e é auditada |
| SEC-19 | Fotos: recusa arquivo acima de 10 MB ou 40 megapixels antes de decodificar; o servidor regrava a imagem, remove metadados, gera o nome e guarda em bucket privado. Acesso só por URL assinada de curta duração. Excluir apaga o arquivo após o commit, com limpeza periódica de órfãos |
| SEC-20 | Exclusão a pedido e encerramento de empresa: script operacional, rodado com o papel dono, que anonimiza dados pessoais e preserva os valores do histórico. Escrito e ensaiado em banco de teste antes do piloto; cada execução é registrada |

## 3. Riscos aceitos na versão 1

- **Sem segundo fator.** Mitigado por SEC-05 e SEC-06. Entra antes da abertura pública.
- **`users` sem RLS.** O login precisa buscar por e-mail. Só o módulo `identity` acessa, e a regra de importação é testada.
- **Quem tem o link público pode aceitar.** É o preço de não exigir conta do cliente final. O nome é declarado, não verificado, e a empresa recebe aviso por e-mail para contestar (RF-37). O portal exige código porque mostra mais: pagamentos, fotos e andamento.
- **Papéis internos dependem da aplicação.** O RLS isola empresas, não cargos.

## 4. LGPD

Orientação técnica, **não parecer jurídico**. Termos, política e contrato de tratamento precisam de revisão profissional antes de clientes pagantes.

| Dado | Papel provável do ObraFlux |
|---|---|
| Conta de quem usa o sistema | Controlador |
| Clientes e profissionais cadastrados pelas empresas | Operador, em nome da empresa |

- **Fotos** podem mostrar pessoas e a casa do cliente. O termo com a empresa precisa cobrir isso, e a localização embutida na imagem é removida (SEC-19).
- **Minimização:** documento, endereço e telefone são opcionais. Não coletar RG, dado bancário ou de saúde.
- **Localização:** no plano gratuito os dados ficam nos EUA. Isso precisa constar na política e ter base adequada para transferência internacional.
- **Direitos:** exportação pelo produto (RF-22); fotos são entregues sob pedido, por script; correção na tela; exclusão por solicitação, com anonimização do que o histórico financeiro precise manter (SEC-20).
- **Encerramento:** dados exportáveis por 30 dias (a exportação da RF-22 não cobre tudo; o restante sai pelo script da SEC-20, sob pedido) e depois excluídos. Backups expiram em mais 30.
- **Incidente:** definir responsável e canal antes do piloto.
- **Pilotos** precisam saber por escrito que o sistema está em teste e onde os dados ficam.

## 5. Verificação

Toda fase passa pela skill `security-review` antes de concluir. Antes do piloto: revisão completa deste documento controle a controle, teste de restauração e tentativa manual de cruzar empresas.
