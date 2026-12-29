// Separador dos textos secundários: ponto na cor do time com um halo.
export function Ponto() {
  return (
    <i className="size-[5px] flex-none rounded-full bg-c shadow-[0_0_0_2px_color-mix(in_srgb,var(--c)_30%,transparent)]" />
  )
}

// Junta os pedaços com o ponto entre eles.
export function ComPontos({ partes, className = '' }: { partes: string[]; className?: string }) {
  return (
    <span className={`flex flex-wrap items-center gap-x-2 ${className}`}>
      {partes.map((parte, i) => (
        <span key={i} className="contents">
          {i > 0 && <Ponto />}
          <span>{parte}</span>
        </span>
      ))}
    </span>
  )
}
