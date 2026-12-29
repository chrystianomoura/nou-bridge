// Foto com um brilho na cor do time. "-rec" é recorte sem fundo; sem foto, as iniciais.
export function Foto({
  nome,
  foto,
  className,
  carregar = 'lazy',
  semSombra = false,
}: {
  nome: string
  foto: string | null
  className: string
  carregar?: 'lazy' | 'eager'
  semSombra?: boolean // sombra no contorno pesa quando muitas fotos se movem juntas
}) {
  const recorte = foto?.includes('-rec.')
  return (
    <span className={`relative grid flex-none place-items-center ${className}`}>
      <span className="absolute -inset-0.5 rounded-full bg-[radial-gradient(circle_at_50%_55%,color-mix(in_srgb,var(--c2)_65%,transparent)_0%,color-mix(in_srgb,var(--c)_35%,transparent)_45%,transparent_72%)]" />
      {foto ? (
        <img
          src={foto}
          alt=""
          loading={carregar}
          decoding="async"
          className={`absolute inset-0 size-full ${
            recorte ? 'object-contain object-bottom' : 'rounded-full object-cover object-top'
          } ${
            semSombra
              ? ''
              : recorte
                ? 'brightness-106 drop-shadow-[0_0_7px_color-mix(in_srgb,var(--c2)_75%,transparent)]'
                : 'drop-shadow-[0_0_8px_color-mix(in_srgb,var(--c2)_75%,transparent)]'
          }`}
        />
      ) : (
        <span className="relative text-lg font-bold">
          {nome.split(' ').map((p) => p[0]).slice(0, 2).join('')}
        </span>
      )}
    </span>
  )
}
