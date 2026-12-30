/** Ícones em linha, desenhados em 20 × 20 (DESIGN_SYSTEM §5). */
const PATHS = {
  atencao: 'M10 3 18 17H2L10 3Zm0 5v4m0 2.5v.5',
  feito: 'm4 10.5 4 4 8-9',
  espera: 'M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM10 6.5V10l2.5 1.5',
  inicio: 'M3 17V9l7-6 7 6v8h-4v-5H7v5H3Z',
  pessoas:
    'M7.5 9.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2 17a5.5 5.5 0 0 1 11 0M13 4a3 3 0 0 1 0 5M15.5 12.5A5.5 5.5 0 0 1 18 17',
  empresa: 'M4 17.5v-15h9v15M13 8h3v9.5M2 17.5h16M7 6h3M7 9.5h3M7 13h3',
  conta: 'M10 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM3.5 17.5a6.5 6.5 0 0 1 13 0',
}

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  )
}
