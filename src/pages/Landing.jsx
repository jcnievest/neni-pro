import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ClipboardList, Gift, Link2, Menu, Package, Shirt, ShoppingBag, Sparkles, Store, Utensils, Wallet, X } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import CampaignLink, { CatalogExampleLink } from '@/components/landing/CampaignLink';
import { catalogDemo } from '@/lib/catalog-demo';
import { money } from '@/lib/catalog-requests';
import './Landing.css';

const faqs = [
  ['¿Necesito tener una tienda en línea?', 'No. Puedes crear y publicar tu catálogo en Nenis Pro y compartir su enlace. Sigue conversando con tus clientes por las redes que ya usas.'],
  ['¿Puedo compartir mi catálogo por WhatsApp?', 'Sí. Desde Mi catálogo puedes copiar el enlace o compartirlo por WhatsApp. También puedes pegarlo en Facebook o Instagram. El catálogo debe estar publicado para que tus clientes puedan verlo.'],
  ['¿Mis clientes necesitan instalar una aplicación?', 'No. Pueden abrir el enlace de tu catálogo desde el navegador de su teléfono.'],
  ['¿Puedo personalizar mi catálogo con mi logo?', 'Sí. En Mi catálogo puedes agregar el nombre de tu negocio, una descripción y tu logotipo.'],
  ['¿Cómo recibo los pedidos de mis clientes?', 'Al activar las solicitudes en tu catálogo, tus clientes pueden seleccionar productos y enviarte una solicitud. La revisas en Pedidos antes de confirmarla. Una solicitud todavía no es un pedido confirmado.'],
  ['¿Necesito conocimientos de tecnología?', 'No necesitas programar ni crear una página desde cero. Agregas tus productos con sus fotos y precios, publicas el catálogo y compartes su enlace.'],
  ['¿Se sincronizan mis conversaciones de WhatsApp?', 'No. Nenis Pro no importa ni sincroniza tus conversaciones. Puedes registrar tus ventas manualmente o recibir solicitudes desde el catálogo.'],
  ['¿Nenis Pro cobra mis ventas o verifica depósitos?', 'No. Nenis Pro no procesa los pagos de tus ventas ni verifica depósitos bancarios. Tú confirmas cada pago y lo registras en la app. Puedes registrar anticipos y llevar planes de pagos con importes y fechas.'],
  ['¿Cuánto cuesta y qué pasa al terminar la prueba?', 'Tienes 7 días gratis, sin tarjeta. Después, Nenis Pro cuesta $30 MXN al mes y puedes cancelar cuando quieras. Sin una suscripción activa, puedes consultar tus clientes, productos y pedidos existentes en modo de solo lectura, pero no crear ni modificar datos.'],
];

function Brand() {
  return <Link to="/" aria-label="Nenis Pro, inicio" className="landing-brand"><img src="/icons/icon-192x192.png" width="36" height="36" alt="" />Nenis Pro</Link>;
}

function Screenshot({ name, alt, caption }) {
  return <figure className="landing-screenshot"><img src={`/landing/${name}.webp`} alt={alt} width="390" height="780" loading="lazy" decoding="async" /><figcaption>{caption}</figcaption></figure>;
}

function Checklist({ items }) {
  return <ul className="landing-checks">{items.map(text => <li key={text}><Check size={20} aria-hidden="true" />{text}</li>)}</ul>;
}

export default function Landing() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef(null);
  return <div className="landing">
    <a href="#contenido" className="landing-skip">Saltar al contenido</a>
    <header className="landing-header">
      <div className="landing-container landing-nav">
        <Brand />
        <nav aria-label="Navegación principal" className="landing-desktop-nav">
          <a href="#catalogo">Tu catálogo</a><a href="#como-funciona">Cómo funciona</a><a href="#precio">Precio</a><Link to="/login" className="landing-login">Iniciar sesión</Link>
          {user ? <Link to="/inicio" className="catalog-example-link">Ir a mi cuenta</Link> : <CampaignLink placement="navigation" />}
        </nav>
        <button ref={menuButton} type="button" className="landing-menu-button" aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menuOpen} aria-controls="landing-menu" onClick={() => setMenuOpen(open => !open)}>{menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}</button>
      </div>
      {menuOpen && <nav id="landing-menu" aria-label="Navegación móvil" className="landing-mobile-nav" onClick={() => setMenuOpen(false)} onKeyDown={event => { if (event.key === 'Escape') { setMenuOpen(false); menuButton.current?.focus(); } }}>
        <a href="#catalogo">Tu catálogo</a><a href="#como-funciona">Cómo funciona</a><a href="#precio">Precio</a><Link to="/login">Iniciar sesión</Link>
        {user ? <Link to="/inicio">Ir a mi cuenta</Link> : <CampaignLink placement="navigation" />}
      </nav>}
    </header>
    <main id="contenido">
      <section className="landing-hero">
        <div className="landing-container">
          <p className="landing-eyebrow">Nenis Pro · Tu catálogo. Tus pedidos. Tus cobros.</p>
          <h1>De vender por WhatsApp a <span>tener tu propio negocio.</span></h1>
          <p className="landing-lead">Crea tu catálogo digital, organiza tus pedidos y controla tus cobros. Todo desde un mismo lugar.</p>
          <div className="landing-actions"><CampaignLink placement="hero" /><CatalogExampleLink placement="hero" /></div>
          <p className="landing-terms">7 días gratis, sin tarjeta. Después, $30 MXN al mes.</p>
          <div className="landing-catalog-strip" aria-label="Productos del catálogo de ejemplo">
            <div className="landing-strip-label"><Store aria-hidden="true" size={24} /><span>Todos tus productos.<br /><strong>Un solo enlace.</strong></span></div>
            {catalogDemo.products.slice(0, 2).map(product => <div key={product.id} className="landing-strip-product"><img src={product.photo_url} width="400" height="400" alt={product.name} fetchPriority="high" /><div><span>{product.name}</span><strong>{money(product.price)}</strong></div></div>)}
          </div>
          <p className="landing-demo-caption">Productos y precios de ejemplo.</p>
        </div>
      </section>
      <section id="catalogo" className="landing-section landing-catalog-section">
        <div className="landing-container landing-feature">
          <div><p className="landing-eyebrow">Tu negocio, listo para compartir</p><h2>Deja de enviar foto por foto.</h2><p className="landing-section-lead">Crea tu propio catálogo digital y comparte todos tus productos con un solo enlace.</p>
            <Checklist items={['Tu nombre, tu logo y la personalidad de tu negocio.', 'Tus productos con fotos y precios a la vista.', 'Un enlace para WhatsApp, Facebook e Instagram.', 'Solicitudes de tus clientes que tú revisas y confirmas.']} />
            <p className="landing-note">Activa las solicitudes en tu catálogo cuando quieras recibirlas. Tú decides qué pedidos confirmar.</p>
            <div className="landing-actions landing-actions-start"><CampaignLink placement="catalog">Quiero mi catálogo digital</CampaignLink><CatalogExampleLink placement="catalog" /></div>
          </div>
          <Screenshot name="catalog" alt="Catálogo de Nenis Pro en móvil con nombre del negocio, búsqueda, fotos, precios y selección de productos" caption="Catálogo real de la app, con datos ficticios." />
        </div>
      </section>
      <section id="como-funciona" className="landing-section landing-how">
        <div className="landing-container"><p className="landing-eyebrow">Así funciona tu catálogo</p><h2>De tus productos a tus clientes.</h2>
          <ol className="landing-steps">{[[Store, 'Crea tu catálogo', 'Agrega tus productos, fotografías y precios. Dale tu identidad y publícalo.'], [Link2, 'Comparte tu enlace', 'Envíalo a tus clientes por WhatsApp o compártelo en tus redes sociales.'], [ShoppingBag, 'Recibe solicitudes', 'Tus clientes eligen lo que quieren. Tú revisas y confirmas sus pedidos.']].map(([Icon, title, text], index) => <li key={title}><div className="landing-step-top"><span>0{index + 1}</span><Icon size={24} aria-hidden="true" /></div><h3>{title}</h3><p>{text}</p></li>)}</ol>
        </div>
      </section>
      <section className="landing-section">
        <div className="landing-container landing-feature landing-feature-reverse">
          <div><p className="landing-eyebrow">Pedidos y entregas</p><h2>Que ningún pedido se te escape.</h2><p className="landing-section-lead">Organiza tus ventas, consulta tus pedidos y lleva el control de tus entregas sin perder información entre conversaciones de WhatsApp.</p><Checklist items={['Productos, cantidades y cliente en un mismo lugar.', 'Un ID visible para identificar cada pedido.', 'Fecha de entrega y estado para saber qué sigue.']} /></div>
          <Screenshot name="orders" alt="Pantalla de Pedidos con un pedido de ejemplo, su identificador, total, saldo y fecha de entrega" caption="Módulo de Pedidos. Datos ficticios." />
        </div>
      </section>
      <section className="landing-section landing-payments">
        <div className="landing-container landing-feature">
          <div><p className="landing-eyebrow">Cobros con seguimiento</p><h2>Vender mucho no siempre significa cobrar bien.</h2><p className="landing-section-lead">Consulta cuánto te deben tus clientes, registra sus pagos y lleva el control del dinero de tu negocio.</p><Checklist items={['Registra anticipos y pagos que ya confirmaste.', 'Consulta los saldos pendientes.', 'Lleva planes de pagos con importes y fechas.']} /><p className="landing-disclaimer">Nenis Pro no procesa los pagos de tus ventas ni verifica depósitos. Tú confirmas y registras cada pago.</p></div>
          <Screenshot name="payments" alt="Pantalla de Cobros con saldo pendiente y opciones de seguimiento para un cliente ficticio" caption="Módulo de Cobros. Datos ficticios." />
        </div>
      </section>
      <section className="landing-section">
        <div className="landing-container"><h2 className="landing-centered">Tú vende. Nenis Pro te ayuda a mantener todo en orden.</h2>
          <div className="landing-pillars">{[[Store, 'Catálogo digital', 'Muestra tus productos y recibe solicitudes.'], [ClipboardList, 'Pedidos', 'Organiza tus ventas y entregas.'], [Wallet, 'Cobros', 'Da seguimiento a pagos y adeudos.']].map(([Icon, title, text]) => <div key={title}><Icon size={28} aria-hidden="true" /><h3>{title}</h3><p>{text}</p></div>)}</div>
          <aside className="landing-tia" aria-labelledby="tia-tip"><img src="/landing/tia-nenis.webp" alt="La Tía Nenis con su saco rosa" width="240" height="360" loading="lazy" decoding="async" /><div><p className="landing-eyebrow" id="tia-tip">La Tía Nenis te recomienda</p><p>“Comparte tu catálogo, anota cada pedido y no pierdas de vista lo que falta por cobrar.”</p></div></aside>
        </div>
      </section>
      <section className="landing-section landing-audience">
        <div className="landing-container"><h2 className="landing-centered">Si vendes por redes sociales, Nenis Pro es para ti.</h2><p className="landing-section-lead landing-centered">Tu negocio ya existe. Dale un lugar a tus productos, tus pedidos y tus clientes.</p>
          <ul className="landing-businesses">{[[Shirt, 'Ropa y accesorios'], [Sparkles, 'Cosméticos'], [Package, 'Productos por catálogo'], [Gift, 'Regalos y personalizados'], [Utensils, 'Alimentos y otros productos']].map(([Icon, text]) => <li key={text}><Icon size={24} aria-hidden="true" /><span>{text}</span></li>)}</ul>
        </div>
      </section>
      <section id="precio" className="landing-section">
        <div className="landing-container landing-price">
          <div><p className="landing-eyebrow">Sin complicarte</p><h2>Todo en un solo lugar. Un precio sencillo.</h2><p className="landing-section-lead">Catálogo digital, clientes, pedidos, entregas y seguimiento de cobros.</p><Checklist items={['Catálogo con tus productos, precios y logo.', 'Solicitudes desde tu catálogo, cuando las actives.', 'Sin tarjeta para probar. Cancela cuando quieras.']} /></div>
          <div className="landing-price-amount"><p className="landing-trial">7 días gratis</p><p>Después</p><p className="landing-amount">$30 <span>MXN / mes</span></p><CampaignLink placement="price" /><p className="landing-note">Al terminar la prueba, necesitas una suscripción activa para seguir creando y modificando datos.</p></div>
        </div>
      </section>
      <section id="preguntas" className="landing-section landing-faq">
        <div className="landing-container"><h2>Preguntas frecuentes</h2><div className="landing-faq-list">{faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div></div>
      </section>
      <section className="landing-section landing-closing"><div className="landing-container"><h2 className="landing-centered">Tu negocio ya empezó. Ahora dale el siguiente nivel.</h2><p className="landing-section-lead landing-centered">Comparte tus productos, organiza tus ventas y mantén el control de tu dinero con Nenis Pro.</p><CampaignLink placement="closing">Empieza con Nenis Pro</CampaignLink><p className="landing-terms">7 días gratis. Después, $30 MXN al mes.</p></div></section>
    </main>
    <footer className="landing-container landing-footer"><Brand /><nav aria-label="Información legal"><Link to="/privacidad">Aviso de privacidad</Link><Link to="/terminos">Términos y condiciones</Link><Link to="/login">Iniciar sesión</Link></nav></footer>
  </div>;
}
