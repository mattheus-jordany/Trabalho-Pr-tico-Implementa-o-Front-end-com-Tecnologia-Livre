import { useEffect, useRef, useState } from 'preact/hooks';
import { useLocation } from 'preact-iso';
import { Icon } from './Icon.jsx';

const navigation = [
  { href: '/', label: 'Trabalhos de conclusão', icon: 'book' },
  { href: '/alunos', label: 'Alunos', icon: 'people' },
  { href: '/professores', label: 'Professores', icon: 'people' },
  { href: '/cursos', label: 'Cursos', icon: 'book' },
  { href: '/departamentos', label: 'Departamentos', icon: 'building' },
  { href: '/unidades-academicas', label: 'Unidades acadêmicas', icon: 'building' },
  { href: '/dashboard', label: 'Estatísticas', icon: 'chart' },
];

export function Layout({ children }) {
  const { path } = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const mainRef = useRef(null);
  const previousPath = useRef(path);
  const active = navigation.find((item) =>
    item.href === '/' ? path === '/' || path.startsWith('/tccs') : path === item.href,
  );

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    document.title = `${active?.label || 'Página não encontrada'} | Acervo`;
    if (previousPath.current !== path) {
      mainRef.current?.focus();
      window.scrollTo(0, 0);
      previousPath.current = path;
    }
  }, [path]);

  return (
    <div class="app-shell">
      <a class="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <aside class={`sidebar ${menuOpen ? 'is-open' : ''}`}>
        <a class="brand" href="/" aria-label="Acervo, início">
          <span class="brand-mark">
            <Icon name="book" size={25} />
          </span>
          <span>
            acervo<span class="brand-subtitle">GESTÃO DE TCCs</span>
          </span>
        </a>
        <div class="sidebar-heading">ESPAÇO ACADÊMICO</div>
        <nav aria-label="Navegação principal" id="navegacao">
          {navigation.map((item) => (
            <a
              key={item.href}
              href={item.href}
              class={`nav-link ${active?.href === item.href ? 'active' : ''}`}
              aria-current={active?.href === item.href ? 'page' : undefined}
            >
              <Icon name={item.icon} />
              <span>{item.label}</span>
            </a>
          ))}
        </nav>
        <div class="sidebar-footer">
          <span class="footer-mark">A</span>
          <div>
            Conhecimento que fica.<small>Organize. Acompanhe. Consulte.</small>
          </div>
        </div>
      </aside>
      {menuOpen && (
        <button
          class="menu-overlay"
          aria-label="Fechar navegação"
          onClick={() => setMenuOpen(false)}
        />
      )}
      <div class="main-shell">
        <header class="topbar">
          <div class="topbar-start">
            <button
              class="icon-button mobile-menu"
              aria-label={menuOpen ? 'Fechar navegação' : 'Abrir navegação'}
              aria-expanded={menuOpen}
              aria-controls="navegacao"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <Icon name={menuOpen ? 'close' : 'menu'} />
            </button>
            <span class="breadcrumb">
              Acervo <span>/</span> <strong>{active?.label || 'Página não encontrada'}</strong>
            </span>
          </div>
          <span class="topbar-note">
            <Icon name="building" size={17} /> Gestão acadêmica
          </span>
        </header>
        <main id="conteudo" class="main-content" tabIndex={-1} ref={mainRef}>
          {children}
        </main>
        <footer class="page-footer">
          <span>Acervo acadêmico</span>
          <span>Sistema de Gestão de TCCs</span>
        </footer>
      </div>
    </div>
  );
}
