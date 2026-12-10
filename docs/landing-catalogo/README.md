# Landing: catalogo digital como entrada al producto

Fecha: 2026-12-10. Rama: `codex/landing-catalogo-digital`.
Publicacion en produccion autorizada por el usuario el 2026-12-10.
La entrega se publica mediante GitHub y el despliegue existente de Vercel;
no requiere cambios de DNS, migraciones, secretos ni configuracion comercial.
Las comprobaciones descritas abajo son locales y no implican pagos o cuentas reales.

## Cambios y alcance

- Portada con el encabezado solicitado, dos CTA, catalogo, tres pasos, pedidos,
  cobros, propuesta integral, tipos de negocios, precio, FAQ y cierre.
- Se conserva La Tia Nenis como personaje de marca, la navegacion a iniciar
  sesion/cuenta, las rutas legales y los mensajes sobre pagos manuales.
- Se mantienen 7 dias de prueba, sin tarjeta, $30 MXN/mes y cancelacion vigente.
  "Empieza gratis" siempre aparece asociado a la prueba, no a un plan permanente.
- `/ejemplo-catalogo` es una demo con estado en memoria: busqueda, seleccion, limite de stock,
  cantidades, eliminacion y resumen. Sin formularios de contacto, almacenamiento
  de datos del comprador, API de pedidos, enlaces de pago ni solicitudes reales.
  Reutiliza CatalogIdentity, Button, Input, Dialog y calculos del catalogo.
- Los CTA conservan los UTM permitidos hacia la demo y el registro existente.
- CSS acotado a landing/demo; no cambia la apariencia de los modulos privados.
  Sora semibold local (45 KB, font-display swap), sin dependencia nueva de npm.
- Capturas reales de las rutas `/catalogo`, `/pedidos` y `/cobros`, renderizadas
  con respuestas ficticias interceptadas en el navegador. No son interfaces
  generadas ni capturas de clientes reales. Datos rotulados como ficticios.
- No se agrega CTA fijo a la landing: el principal ya esta en el primer viewport
  y se repite en catalogo, precio y cierre. Asi no tapa contenido ni controles.
  La demo si conserva una barra de seleccion con espacio inferior reservado.

## Evidencia funcional

| Mensaje | Implementacion comprobada |
| --- | --- |
| Fotos, precios, enlace publico | `src/pages/Catalog.jsx`, `src/pages/Products.jsx` |
| Nombre, descripcion y logo | `src/pages/MyCatalog.jsx`, `src/components/catalog/CatalogIdentity.jsx` |
| Compartir al publicar | `src/components/catalog/ShareCatalogButton.jsx`, `src/pages/MyCatalog.jsx` |
| Recibir solicitudes, no compras automaticas | `CatalogRequestForm.jsx`, `OrderRequests.jsx`, `OrderRequestDetail.jsx` |
| ID, estado y entrega | `src/pages/Orders.jsx`, `src/pages/OrderDetail.jsx` |
| Anticipos, saldos y planes | `src/pages/Payments.jsx`, `src/lib/order-summary.js` |
| Prueba y acceso | `src/lib/access.js`, `src/components/AccessGate.jsx` |

Compartir en Facebook/Instagram significa copiar y pegar el enlace; no se
promete sincronizacion de productos, conversaciones ni integracion comercial
con esas redes. Activar solicitudes es optativo. La solicitud requiere revision
del vendedor antes de convertirse en pedido. No se prometen mayores ventas,
cobro automatico, verificacion bancaria, testimonios ni resultados garantizados.

## Medicion

Se conserva el mismo Pixel, sus restricciones de entorno/ruta y su mecanismo
de envio tolerante a fallos. No se agregan llamadas de consentimiento, otro Pixel,
nombres, correos, telefonos, datos bancarios ni contenido de pedidos.

| Momento | Evento | Comportamiento |
| --- | --- | --- |
| Carga de landing | PageView existente | No se agrega otro disparador |
| CTA principal | OrganizeBusinessClick | placement navigation/hero/price/closing |
| Quiero mi catalogo | OrganizeBusinessClick | placement catalog o demo |
| Ver catalogo de ejemplo | CatalogExampleClick | placement hero o catalog, solo clic intencional |
| Inicio de registro | RegistrationStarted | Primera modificacion de formulario o clic Google; una vez por montaje del formulario, no por autofocus/carga |
| Solicitud aceptada/inicio OAuth | RegistrationRequested existente | No representa cuenta confirmada |
| Cuenta confirmada | CompleteRegistration existente | Sesion confirmada y reclamacion atomica del servidor |
| Primer pedido guardado | first_order_created existente | Conserva la reclamacion FirstOrderSaved del servidor |

Una misma persona puede volver a empezar un formulario en otra visita:
RegistrationStarted mide intentos, no usuarios unicos. Los clics miden acciones,
no conversiones. El evento de confirmacion mantiene la deduplicacion del servidor.
Correo y Google conservan sus flujos, validaciones, confirmacion y navegacion.

### Limites que no se disfrazan de conversiones

1. Primer catalogo creado/publicado: no hay un hito atomico existente para esos
   dos eventos. Los ajustes pueden existir antes de publicar, y las pantallas
   reales de catalogo estan excluidas del Pixel por privacidad. No se interpreta
   una visita, subir logo o accionar un switch como "primera publicacion".
   Pendiente independiente: definir ambos hitos, verificarlos y deduplicarlos en
   el servidor, con la politica de privacidad correspondiente. Se conservan los
   eventos propios existentes de compartir, vista previa y carga de logo.
2. Suscripcion completada: el proyecto dirige a `SUBSCRIPTION_URL`, un enlace
   externo de Mercado Pago. No se encontro en este flujo un callback/webhook
   verificado que permita medir un pago completado. No se emite Subscribe por
   abrir el enlace. Pendiente: integracion verificada del proveedor de pagos.
3. No se encontro un consentimiento publicitario general en la portada; el
   codigo existente carga el Pixel en dominios productivos y CatalogPrivacy
   lo restringe en las pantallas publicas de clientes. No se modifica ni se
   reemplaza esa politica en este trabajo. Sigue pendiente conciliar el aviso
   de privacidad con la configuracion real antes de nuevas campanas.

## Recursos y carga

Los nuevos recursos de imagen suman aproximadamente 104 KB, mas 45 KB de Sora.
Fotos y capturas se sirven desde el propio dominio, con dimensiones reservadas;
las capturas y La Tia Nenis usan carga diferida. La demo se carga como ruta lazy.
La imagen original de La Tia Nenis se conserva; la portada usa una derivada WebP
de 240x360. No se retocan archivos compilados ni se actualizan dependencias.
No se afirma una puntuacion Lighthouse ni una mejora medida en produccion.

Procedencia:
- Sora: [Google Fonts](https://fonts.google.com/specimen/Sora), licencia incluida
  en `public/fonts/Sora-OFL.txt`.
- La Tia Nenis: recurso existente `public/tia-nenis.png`.
- Fotos solo para productos ficticios, descargadas de Unsplash y optimizadas:
  [prenda](https://images.unsplash.com/photo-1434389677669-e08b4cac3105),
  [mochila](https://images.unsplash.com/photo-1553062407-98eeb64c6a62),
  [reloj](https://images.unsplash.com/photo-1523275335684-37898b6baf30).
- Capturas de producto: reproducibles mediante `tests/landing-catalog.browser.mjs`.
  Este script escribe las tres capturas WebP en `public/landing/` y evidencia PNG
  en esta carpeta. Todas las peticiones externas se bloquean durante las pruebas.

## Verificacion

Resultado local: lint, typecheck y build aprobados; 58 pruebas Node aprobadas,
cero fallos y 5 pruebas SQL opcionales omitidas. Recorrido Playwright aprobado,
incluida deduplicacion del inicio de registro por correo y retorno Google simulado.

```sh
npm run lint
npm run typecheck
npm run build -- --outDir /tmp/nenis-landing-catalogo-build
node --experimental-vm-modules --test tests/*.test.mjs
```

Las cinco pruebas SQL opcionales se omiten cuando no esta configurado
`PGLITE_MODULE`; no se realizaron migraciones ni cambios de backend.

Recorrido de navegador, en procesos separados:

```sh
PORT=54339 APP_ORIGIN=http://127.0.0.1:5184 node tests/fixtures/auth-server.mjs
VITE_SUPABASE_URL=http://127.0.0.1:54339 VITE_SUPABASE_ANON_KEY=test-local-only npm run dev -- --host 127.0.0.1 --port 5184 --strictPort
PLAYWRIGHT_MODULE=file:///ruta/playwright/index.mjs node tests/landing-catalog.browser.mjs
```

Comprobaciones: 320/390/768/1440 px, CTA visible al entrar, ausencia de
desbordamientos, imagenes cargadas, menu/FAQ/dialogo con teclado, stock y
cantidades de demo, resumen y eliminacion, demo sin escrituras API, atribucion
hasta registro, contrasenas diferentes, solicitud sin confirmar, error de login
en espanol, confirmacion y Google simulados, recuperacion abre Nueva contrasena.
Los eventos nuevos se prueban con dobles locales, sin enviarlos a Meta.

Limitaciones: no se probaron correo real, Google real, compra de suscripcion,
recepcion en Meta ni Safari/PWA en dispositivos fisicos. No se crearon cuentas
productivas ni se modificaron pedidos, pagos o clientes. La advertencia de
Browserslist desactualizado es preexistente y no impide compilar.

## Antes de publicar

- Revisar visualmente la landing y la demo en una preview aprobada.
- Resolver la revision de consentimiento/privacidad indicada arriba.
- Verificar recepcion de eventos con un entorno de medicion autorizado.
- No desplegar los fixtures ni cambiar variables productivas por las locales.
- Publicacion autorizada el 2026-12-10; verificar el despliegue y las rutas
  publicas despues del cambio sin enviar formularios productivos.

## Capturas

- [Landing movil](screenshots/landing-390.png)
- [Landing escritorio](screenshots/landing-1440.png)
- [Pagina completa](screenshots/landing-full-1440.png)
- [Demo movil](screenshots/demo-mobile.png)
- [Resumen de ejemplo](screenshots/demo-review-mobile.png)
- [Registro](screenshots/register-mobile.png)
- [Confirmacion pendiente](screenshots/register-confirmation-mobile.png)
