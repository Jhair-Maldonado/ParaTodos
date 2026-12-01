// Logotipo: etiqueta colgante de ropa con dos franjas de color + palabra ParaTodos.
// La etiqueta es el elemento de identidad: en la ropa real es donde se lee el color y la talla.
export const LogoMark = ({ className = 'w-8 h-8 sm:w-9 sm:h-9' }) => (
  <svg viewBox="0 0 48 48" className={className} aria-hidden="true" focusable="false">
    <path d="M14 6 H40 a4 4 0 0 1 4 4 V38 a4 4 0 0 1 -4 4 H14 L4 24 Z" fill="var(--color-primary)" />
    <circle cx="14" cy="24" r="3.6" fill="var(--color-surface)" />
    <rect x="22" y="15" width="16" height="6" rx="2" fill="var(--color-accent)" />
    <rect x="22" y="27" width="11" height="6" rx="2" fill="var(--color-on-primary)" />
  </svg>
);

const Logo = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-2 ${className}`}>
    <LogoMark />
    <span className="text-xl sm:text-2xl font-extrabold tracking-tight text-text">Para<span className="text-primary">Todos</span></span>
  </span>
);

export default Logo;
