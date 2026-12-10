// Fictional, local-only products. These IDs never belong to the production API.
export const catalogDemo = {
  shop_name: 'Estudio de muestra',
  shop_description: 'Ropa y accesorios. Productos y precios de ejemplo.',
  products: [
    { id: 'demo-knit', name: 'Blusa tejida', category: 'Ropa', price: 350, stock: 4, photo_url: '/landing/demo-knit.webp' },
    { id: 'demo-bag', name: 'Mochila de diario', category: 'Accesorios', price: 480, stock: 3, photo_url: '/landing/demo-bag.webp' },
    { id: 'demo-watch', name: 'Reloj blanco', category: 'Accesorios', price: 290, stock: null, made_to_order: true, photo_url: '/landing/demo-watch.webp' },
  ],
};
