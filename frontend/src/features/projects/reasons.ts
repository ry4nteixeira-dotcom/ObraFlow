/** Os motivos de atenção em frase, para o painel e a lista de obras (RN-26, RN-38). */
import type { components } from '../../lib/api/schema'
import { days } from '../../lib/dates'
import { reais } from '../../lib/money'

export type Reason = components['schemas']['ReasonOut']

/** A margem projetada não se mexe enquanto o total couber no previsto (RN-25). */
export const MARGIN_LAGS = 'Só cai quando o custo total passar do previsto'

function said(reason: Reason): string {
  if (reason.kind === 'over_planned') {
    return `a etapa ${reason.stage} passou ${reais(reason.amount!)} do previsto`
  }
  if (reason.kind === 'cost_ahead') {
    return `na etapa ${reason.stage}, o custo está ${reason.points} pontos à frente do serviço`
  }
  return `a entrega venceu há ${days(reason.days!)}`
}

/** Junta os motivos numa frase só. */
export function sentence(reasons: Reason[]): string {
  const parts = reasons.map(said)
  if (parts.length === 0) return 'Nada pede atenção nesta obra.'
  const joined =
    parts.length > 1 ? `${parts.slice(0, -1).join(', ')}, e ${parts.at(-1)}` : parts[0]!
  return `${joined.charAt(0).toUpperCase()}${joined.slice(1)}.`
}
