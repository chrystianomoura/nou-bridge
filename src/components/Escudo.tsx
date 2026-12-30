// Escudo local. Adversário novo (sorteio de copa, mata-mata) ainda não tem arquivo: vem da ESPN.
export function Escudo({ id, escuro = false, className }: { id: number | string; escuro?: boolean; className: string }) {
  return (
    <img
      src={`/escudos/${id}${escuro ? '-dark' : ''}.png`}
      alt=""
      loading="lazy"
      className={className}
      onError={(e) => {
        const reserva = `https://a.espncdn.com/i/teamlogos/soccer/500${escuro ? '-dark' : ''}/${id}.png`
        if (e.currentTarget.src !== reserva) e.currentTarget.src = reserva
      }}
    />
  )
}
