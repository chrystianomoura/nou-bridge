import { useQuery } from '@tanstack/react-query'
import type { GolsDoJogo } from './tipos'

// Só é montado quando o resultado está aberto, então só aí busca.
export function useGols(liga: string, id: string) {
  return useQuery({
    queryKey: ['gols', liga, id],
    queryFn: async () => {
      const resposta = await fetch(`/api/jogo/${liga}/${id}`)
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`)
      return (await resposta.json()) as GolsDoJogo
    },
    staleTime: (query) => (query.state.data?.completo ? Infinity : 60_000),
  })
}
