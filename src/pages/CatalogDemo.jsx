import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import CatalogIdentity from '@/components/catalog/CatalogIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import CampaignLink from '@/components/landing/CampaignLink';
import { availabilityLabel, catalogPrice, money, quantityIssue } from '@/lib/catalog-requests';
import { catalogDemo } from '@/lib/catalog-demo';
import '@/pages/Landing.css';

export default function CatalogDemo() {
  const [search, setSearch] = useState('');
  const [basket, setBasket] = useState({});
  const [notice, setNotice] = useState('');
  const selected = catalogDemo.products.filter(p => basket[p.id]);
  const count = selected.reduce((sum, p) => sum + basket[p.id], 0);
  const total = selected.reduce((sum, p) => sum + catalogPrice(p) * basket[p.id], 0);
  const products = catalogDemo.products.filter(p => `${p.name} ${p.category}`.toLocaleLowerCase('es-MX').includes(search.toLocaleLowerCase('es-MX').trim()));

  function change(product, delta) {
    const next = Math.max(0, (basket[product.id] || 0) + delta);
    if (next && quantityIssue(product, next)) return;
    setBasket(current => ({ ...current, [product.id]: next }));
    setNotice(next ? `${product.name}: ${next} en tu selección de ejemplo.` : `${product.name} se quitó de la selección.`);
  }

  return <div className="catalog-demo min-h-screen bg-background text-foreground">
    <header className="border-b border-border bg-white px-4 py-4">
      <div className="mx-auto flex max-w-lg flex-wrap items-center justify-between gap-3 text-sm">
        <Link to="/" className="inline-flex min-h-11 items-center gap-2 font-semibold"><ArrowLeft size={18} aria-hidden="true" />Nenis Pro</Link>
        <span className="font-semibold text-[#85522a]">Catálogo de ejemplo</span>
      </div>
    </header>
    <main className="mx-auto max-w-lg space-y-6 px-4 py-6 pb-40">
      <CatalogIdentity name={catalogDemo.shop_name} description={catalogDemo.shop_description} />
      <p className="text-sm leading-6 text-muted-foreground">Demostración con datos ficticios. No se envían solicitudes ni se realizan compras.</p>
      <div><label htmlFor="demo-search" className="sr-only">Buscar producto</label><Input id="demo-search" type="search" placeholder="Buscar producto..." value={search} onChange={e => setSearch(e.target.value)} /></div>
      <p role="status" className="sr-only">{notice}</p>
      {products.length ? <div className="grid grid-cols-2 gap-3">
        {products.map(product => <article key={product.id} aria-label={product.name} className="overflow-hidden rounded-lg border border-border bg-card">
          <img src={product.photo_url} alt={product.name} width="400" height="400" className="aspect-square w-full object-cover" loading="lazy" />
          <div className="space-y-3 p-3">
            <div><h2 className="text-sm font-semibold">{product.name}</h2><p className="text-xs text-muted-foreground">{product.category}</p></div>
            <p className="font-bold text-[#a82759]">{money(catalogPrice(product))}</p>
            <p className="min-h-10 text-xs leading-5 text-muted-foreground">{availabilityLabel(product)}</p>
            <Button type="button" className="h-auto min-h-11 w-full whitespace-normal text-xs" disabled={Boolean(quantityIssue(product, (basket[product.id] || 0) + 1))} onClick={() => change(product, 1)}>
              <Plus size={16} className="shrink-0" aria-hidden="true" />{basket[product.id] ? `Agregar (${basket[product.id]})` : 'Seleccionar'}
            </Button>
          </div>
        </article>)}
      </div> : <p role="status" className="py-8 text-center">No encontramos productos con ese nombre.</p>}
      <aside className="border-t border-border pt-6">
        <h2 className="font-display text-xl font-semibold">Un catálogo para tu negocio</h2>
        <p className="mb-5 mt-2 text-sm leading-6 text-muted-foreground">Con tus productos, tus precios y tu logo. Tú revisas las solicitudes antes de confirmar cada pedido.</p>
        <CampaignLink placement="demo" className="w-full">Quiero mi catálogo digital</CampaignLink>
        <p className="mt-3 text-center text-xs text-muted-foreground">7 días gratis. Después, $30 MXN al mes.</p>
      </aside>
    </main>
    <Dialog>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <DialogTrigger asChild><Button className="mx-auto flex min-h-12 w-full max-w-lg" disabled={!count}><ShoppingBag size={18} aria-hidden="true" />Revisar selección ({count})</Button></DialogTrigger>
        <p className="mt-2 text-center text-xs text-muted-foreground">Solo demostración. No se genera ningún pedido.</p>
      </div>
      <DialogContent closeLabel="Cerrar selección" className="max-w-[calc(100%-2rem)] sm:max-w-lg">
        <DialogTitle className="pr-6 tracking-normal">Tu selección de ejemplo</DialogTitle>
        <DialogDescription>En un catálogo publicado, tu cliente envía una solicitud y tú la revisas. Aquí no se envía nada.</DialogDescription>
        {selected.length ? <ul className="divide-y divide-border">
          {selected.map(product => <li key={product.id} className="space-y-3 py-4">
            <div className="flex justify-between gap-4 text-sm"><span>{product.name}</span><span className="shrink-0 font-semibold">{money(catalogPrice(product) * basket[product.id])}</span></div>
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" size="icon" className="h-11 w-11" aria-label={`Quitar una unidad de ${product.name}`} onClick={() => change(product, -1)}><Minus size={16} /></Button>
              <span className="w-8 text-center" aria-label={`Cantidad de ${product.name}`}>{basket[product.id]}</span>
              <Button type="button" variant="outline" size="icon" className="h-11 w-11" aria-label={`Agregar una unidad de ${product.name}`} disabled={Boolean(quantityIssue(product, basket[product.id] + 1))} onClick={() => change(product, 1)}><Plus size={16} /></Button>
              <Button type="button" variant="ghost" size="icon" className="ml-auto h-11 w-11" aria-label={`Eliminar ${product.name}`} onClick={() => change(product, -basket[product.id])}><Trash2 size={16} /></Button>
            </div>
          </li>)}
        </ul> : <p role="status">Tu selección está vacía.</p>}
        <p className="flex justify-between gap-4 border-t border-border pt-4 font-semibold"><span>Total de ejemplo</span><span>{money(total)}</span></p>
        <p role="status" className="sr-only">{notice}</p>
      </DialogContent>
    </Dialog>
  </div>;
}
