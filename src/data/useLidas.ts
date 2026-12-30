import { useSyncExternalStore } from 'react'

// Notícias já abertas, guardadas só neste navegador (ainda não sincroniza entre aparelhos).
const CHAVE = 'lidas'
const LIMITE = 500 // o feed mostra 30 dias; isso sobra e não cresce para sempre

function carregar(): Set<string> {
  try {
    return new Set(JSON.parse(localStorage.getItem(CHAVE) ?? '[]') as string[])
  } catch {
    return new Set()
  }
}

let lidas = carregar()
const ouvintes = new Set<() => void>()
const avisar = () => ouvintes.forEach((ouvinte) => ouvinte())

// Outra aba do mesmo navegador marcou uma notícia.
window.addEventListener('storage', (e) => {
  if (e.key !== CHAVE) return
  lidas = carregar()
  avisar()
})

function marcar(link: string) {
  if (lidas.has(link)) return
  lidas = new Set([...lidas, link].slice(-LIMITE))
  try {
    localStorage.setItem(CHAVE, JSON.stringify([...lidas]))
  } catch {
    // Sem espaço ou bloqueado: vale só até recarregar.
  }
  avisar()
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte)
  return () => void ouvintes.delete(ouvinte)
}

export function useLidas() {
  return [useSyncExternalStore(assinar, () => lidas), marcar] as const
}
