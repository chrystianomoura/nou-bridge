import { useQuery } from '@tanstack/react-query'
import type { TeamId } from './mock'

export interface Noticia {
  titulo: string
  fonte: string
  link: string
  publicada: number
  trecho: string // pode vir vazio: nem toda fonte manda texto
}

export function useNoticias(time: TeamId) {
  return useQuery({
    queryKey: ['noticias', time],
    queryFn: async () => {
      const resposta = await fetch(`/api/noticias/${time}`)
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`)
      return ((await resposta.json()) as { noticias: Noticia[] }).noticias
    },
    staleTime: 60_000,
    refetchInterval: 5 * 60_000,
  })
}

// "8 min", "2 h", "ontem", "3 dias".
export function haQuanto(ms: number, agora = Date.now()): string {
  const minutos = Math.max(1, Math.round((agora - ms) / 60_000))
  if (minutos < 60) return `${minutos} min`
  if (minutos < 24 * 60) return `${Math.floor(minutos / 60)} h`
  const dias = Math.floor(minutos / (24 * 60))
  return dias === 1 ? 'ontem' : `${dias} dias`
}
