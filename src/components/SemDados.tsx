// Lugar dos jogos enquanto carregam, ou se o servidor não respondeu e não há nada guardado.
export function SemDados({ erro, onTentar, className = '' }: { erro: boolean; onTentar: () => void; className?: string }) {
  return (
    <section className={`rounded-[14px] border border-white/8 bg-panel px-5 py-10 text-center text-[15px] font-medium text-white/70 ${className}`}>
      <p className="m-0">{erro ? 'Não foi possível carregar os dados.' : 'Carregando…'}</p>
      {erro && (
        <button onClick={onTentar} className="mt-4 cursor-pointer rounded-full border border-c bg-c px-4 py-1.5 text-sm font-bold text-white">
          Tentar de novo
        </button>
      )}
    </section>
  )
}
