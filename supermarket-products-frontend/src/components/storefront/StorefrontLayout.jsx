import { Link, NavLink, Outlet } from 'react-router-dom'
import { ArrowUpRight, ShoppingBasket } from 'lucide-react'

export default function StorefrontLayout() {
  return <div className="storefront">
    <a className="store-skip-link" href="#main-content">Saltar al contenido</a>
    <header className="store-header">
      <Link to="/" className="store-logo" aria-label="Mercado, inicio">
        <span className="store-logo-mark"><ShoppingBasket size={19} /></span>
        <span>mercado<span className="store-logo-dot">.</span></span>
      </Link>
      <nav className="store-nav" aria-label="Navegación principal">
        <NavLink to="/" end>Inicio</NavLink>
        <NavLink to="/shop">Tienda</NavLink>
      </nav>
      <Link to="/login" className="store-admin-link">Acceso de gestión <ArrowUpRight size={15} /></Link>
    </header>
    <main id="main-content"><Outlet /></main>
    <footer className="store-footer">
      <Link to="/" className="store-logo"><span>mercado<span className="store-logo-dot">.</span></span></Link>
      <span>Compra diaria, más sencilla.</span>
      <Link to="/admin">Gestión de catálogo <ArrowUpRight size={14} /></Link>
    </footer>
  </div>
}
