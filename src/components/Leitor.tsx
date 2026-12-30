import { useEffect, useRef } from 'react'
import { haQuanto, type Noticia } from '../data/useNoticias'
import { tomClaro } from './estilos'
import { Ponto } from './Ponto'

// "no ge", "no Guardian", mas "na ESPN".
const artigo = (fonte: string) => (fonte === 'ge' || fonte === 'Guardian' ? 'no' : 'na')

// Painel de leitura. O <dialog> já cuida do Esc, do foco e do fundo escurecido.
export function Leitor({ noticia, onFechar }: { noticia: Noticia; onFechar: () => void }) {
  const caixa = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (caixa.current?.open) return
    caixa.current?.showModal()
    caixa.current?.focus() // sem isso o botão de fechar abre já com contorno de foco
  }, [])

  return (
    <dialog
      ref={caixa}
      tabIndex={-1}
      onClose={onFechar}
      // Clique no fundo escuro fecha: nele o alvo é o próprio dialog.
      onClick={(e) => e.target === e.currentTarget && caixa.current?.close()}
      aria-label={noticia.titulo}
      className="m-auto mb-0 max-h-[88dvh] w-full max-w-full rounded-t-[18px] border border-white/15 overflow-hidden bg-panel p-0 text-white outline-none [color-scheme:dark] backdrop:bg-black/70 backdrop:backdrop-blur-[3px] md:mb-auto md:max-h-[82dvh] md:w-[680px] md:rounded-[18px]"
    >
      <div className="flex max-h-[inherit] flex-col">
        {/* Coluna vazia da largura do botão: fonte e horário ficam no centro do painel. */}
        <div className="grid grid-cols-[40px_1fr_40px] items-center gap-3 border-b border-white/12 px-5 py-3">
          <span className="col-start-2 flex items-center justify-center gap-2.5 text-[13px] font-semibold tracking-[.08em] uppercase">
            <b className={tomClaro}>{noticia.fonte}</b>
            <Ponto />
            <span className="font-medium text-white/70 normal-case">{haQuanto(noticia.publicada)}</span>
          </span>
          <button
            type="button"
            aria-label="Fechar"
            onClick={() => caixa.current?.close()}
            className="size-10 flex-none cursor-pointer rounded-[10px] border border-white/18 bg-white/5 text-xl leading-none"
          >
            ×
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 [scrollbar-color:#ffffff30_transparent] [scrollbar-width:thin] md:px-9">
          <h2 className="mt-0 mb-4 font-cond text-[28px] leading-[1.1] font-extrabold italic md:text-[34px]">{noticia.titulo}</h2>
          {noticia.trecho ? (
            noticia.trecho.split('\n').map((paragrafo, i) => (
              <p key={i} className="mt-0 mb-3.5 text-[17px] leading-[1.55] text-white/85">
                {paragrafo}
              </p>
            ))
          ) : (
            <p className="m-0 text-white/60">{noticia.fonte} não envia o texto. Abra a matéria no site.</p>
          )}
        </div>
        <div className="border-t border-white/12 px-5 pt-3.5 pb-[calc(env(safe-area-inset-bottom)+14px)] md:px-9">
          <a
            href={noticia.link}
            target="_blank"
            rel="noreferrer"
            className="block rounded-[10px] bg-c py-3 text-center font-semibold tracking-[.06em] text-white uppercase no-underline"
          >
            Ler completa {artigo(noticia.fonte)} {noticia.fonte}
          </a>
        </div>
      </div>
    </dialog>
  )
}
