import logoSvg from '../assets/logo-blossom.svg?raw'

// O logo é monocromático: troca a tinta por currentColor para recolorir via CSS.
const marcacao = logoSvg
  .replace(/fill="#2A160E"/gi, 'fill="currentColor"')
  .replace('<svg ', '<svg width="100%" height="100%" ')
  .replace(/\swidth="118"\sheight="56"/, '')

interface LogoProps {
  cor?: string
  largura?: number
  className?: string
}

export function Logo({ cor = 'var(--tinta)', largura = 118, className }: LogoProps) {
  return (
    <span
      role="img"
      aria-label="Blossom Braids"
      className={className}
      style={{ display: 'block', color: cor, width: largura, aspectRatio: '118 / 56', lineHeight: 0 }}
      dangerouslySetInnerHTML={{ __html: marcacao }}
    />
  )
}
