import { useEffect } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { Agendamento } from './pages/Agendamento'
import { Landing } from './pages/Landing'

const TITULOS: Record<string, string> = {
  '/': 'Blossom Braids · Tranças em Olinda/PE',
  '/agendamento': 'Agendar trança · Blossom Braids',
}

/** Ao trocar de tela: vai para a âncora (#exemplos) ou para o topo. */
function GerenciarRolagem() {
  const { pathname, hash } = useLocation()
  useEffect(() => {
    document.title = TITULOS[pathname] ?? TITULOS['/']!
    const alvo = hash ? document.getElementById(hash.slice(1)) : null
    if (alvo) {
      window.scrollTo({ top: alvo.getBoundingClientRect().top + window.scrollY, behavior: 'auto' })
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }, [pathname, hash])
  return null
}

export function App() {
  return (
    <>
      <GerenciarRolagem />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/agendamento" element={<Agendamento />} />
        <Route path="*" element={<Landing />} />
      </Routes>
    </>
  )
}
