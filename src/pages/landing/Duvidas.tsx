import { useId, useState } from 'react'
import detalhe from '../../assets/duvidas-detalhe-sementes-petalas.svg'
import { Grao } from '../../components/Grao'
import s from './Duvidas.module.css'

const DUVIDAS = [
  {
    pergunta: 'Preciso levar o cabelo (jumbo)?',
    resposta: 'Não precisa se preocupar — você pode trazer o seu ou já escolher a cor comigo pelo WhatsApp.',
  },
  {
    pergunta: 'Quanto tempo dura a trança?',
    // PROVISÓRIO: confirmar o texto com a Thamy.
    resposta: 'Em média de 6 a 8 semanas, com os cuidados que eu te passo no dia.',
  },
  {
    pergunta: 'Como funciona o sinal e o horário?',
    // PROVISÓRIO: confirmar o texto com a Thamy.
    resposta: 'Você escolhe o dia aqui, a Thamy confirma no WhatsApp e combina o sinal para reservar o horário.',
  },
]

export function Duvidas() {
  const [aberta, setAberta] = useState<number | null>(0)
  const base = useId()

  return (
    <section className={s.duvidas} aria-labelledby="duvidas-titulo">
      <Grao opacidade={0.2} />
      <img className={s.detalhe} src={detalhe} alt="" aria-hidden="true" />
      <div className={s.conteudo}>
        <h2 className={`${s.titulo} fraunces`} id="duvidas-titulo">
          Dúvidas rápidas
        </h2>
        {DUVIDAS.map((d, i) => {
          const estaAberta = aberta === i
          const idResposta = `${base}-r${i}`
          return (
            <div key={d.pergunta} className={s.item}>
              <h3>
                <button
                  type="button"
                  className={s.pergunta}
                  aria-expanded={estaAberta}
                  aria-controls={idResposta}
                  onClick={() => setAberta(estaAberta ? null : i)}
                >
                  <span>{d.pergunta}</span>
                  <span className={s.sinal} aria-hidden="true">
                    {estaAberta ? '−' : '+'}
                  </span>
                </button>
              </h3>
              <p id={idResposta} className={s.resposta} hidden={!estaAberta}>
                {d.resposta}
              </p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
