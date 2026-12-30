import { useQuery } from '@tanstack/react-query'
import type { Retrato, TeamId } from './tipos'

// Jogos, tabelas e elenco. O Worker renova na ESPN; a tela consulta de novo a cada 5 min.
export function useDados(time: TeamId) {
  return useQuery({
    queryKey: ['dados', time],
    queryFn: async () => {
      const resposta = await fetch(`/api/dados/${time}`)
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`)
      return (await resposta.json()) as Retrato
    },
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
  })
}
