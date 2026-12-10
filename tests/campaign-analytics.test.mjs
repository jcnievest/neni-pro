import test from 'node:test';
import assert from 'node:assert/strict';
import { createCampaignAnalytics, cleanAttribution } from '../src/lib/campaign-analytics.js';

function setup(host = 'www.nenispro.com', search = '') {
  const events = [], calls = [], claimed = new Set(), stored = new Map();
  const browser = { location: { hostname: host, origin: `https://${host}`, search },
    localStorage: { getItem: key => stored.get(key), setItem: (key, value) => stored.set(key, value) },
    fbq: (...args) => events.push(args),
  };
  const claim = async args => {
    calls.push(args);
    if (claimed.has(args.p_event)) return { data: null };
    claimed.add(args.p_event);
    return { data: { event_id: 'opaque-event-id', attribution: args.p_attribution } };
  };
  return { browser, events, calls, claim, analytics: createCampaignAnalytics(browser, claim) };
}
const user = { id: 'internal-user-id', email_confirmed_at: '2026-10-08T12:00:00Z', email: 'fiction@example.test' };

test('catalog acquisition clicks are distinct, allowlisted and preserve attribution without PII', () => {
  const { analytics, events } = setup('www.nenispro.com', '?utm_source=instagram&utm_campaign=negocio-con-orden&email=private@example.test');
  assert.equal(events.length, 0);
  const demoUrl = analytics.registrationUrl('/ejemplo-catalogo');
  assert.equal(demoUrl, '/ejemplo-catalogo?utm_source=instagram&utm_campaign=negocio-con-orden');
  analytics.trackCatalogExample('hero');
  analytics.trackCatalogExample('catalog');
  analytics.trackCatalogExample('private@example.test');
  analytics.trackCta('catalog');
  analytics.trackCta('demo');
  analytics.trackCta('private@example.test');
  assert.deepEqual(events.map(e => [e[1], e[2].placement]), [
    ['CatalogExampleClick', 'hero'], ['CatalogExampleClick', 'catalog'],
    ['OrganizeBusinessClick', 'catalog'], ['OrganizeBusinessClick', 'demo'],
  ]);
  assert.ok(events.every(e => e[0] === 'trackCustom' && e[2].utm_source === 'instagram'));
  assert.ok(!JSON.stringify(events).includes('private@example.test'));
  assert.equal(analytics.registrationUrl(), '/register?utm_source=instagram&utm_campaign=negocio-con-orden');
});

test('example clicks do not bypass disabled environments, private catalog screens or blocked Pixel', () => {
  for (const host of ['localhost', 'preview.vercel.app']) {
    const { analytics, events } = setup(host);
    analytics.trackCatalogExample('hero');
    assert.equal(events.length, 0);
  }
  const { browser, analytics, events } = setup();
  browser.location.pathname = '/catalogo';
  analytics.trackCatalogExample('catalog');
  assert.equal(events.length, 0);
  browser.location.pathname = '/';
  browser.fbq = undefined;
  assert.doesNotThrow(() => analytics.trackCatalogExample('hero'));
  browser.fbq = () => { throw new Error('blocked'); };
  assert.doesNotThrow(() => analytics.trackCatalogExample('hero'));
});

test('CTA and accepted request are separate custom events, never confirmation', () => {
  const { analytics, events } = setup();
  analytics.trackCta('hero'); analytics.trackRequest('email'); analytics.trackRequest('google');
  assert.deepEqual(events.map(x => x.slice(0, 2)), [
    ['trackCustom', 'OrganizeBusinessClick'], ['trackCustom', 'RegistrationRequested'], ['trackCustom', 'RegistrationRequested'],
  ]);
});

test('registration start is not an accepted request or a confirmed account', () => {
  const { analytics, events, calls } = setup();
  analytics.trackRegistrationStart('email');
  analytics.trackRegistrationStart('google');
  analytics.trackRegistrationStart('private@example.test');
  assert.deepEqual(events.map(e => e.slice(0, 2)), [
    ['trackCustom', 'RegistrationStarted'], ['trackCustom', 'RegistrationStarted'],
  ]);
  assert.equal(calls.length, 0);
});
test('catalog and request screens never emit campaign events or consume milestones',async()=>{
  for(const pathname of ['/catalogo','/mi-catalogo','/producto/opaque','/solicitud','/pedidos/solicitudes','/pedidos/solicitudes/opaque']){
    const {browser,analytics,events,calls}=setup();browser.location.pathname=pathname;
    analytics.trackCta('hero');analytics.trackRequest('email');
    await analytics.milestone('FirstOrderSaved',user,'private-order');
    await analytics.trackOnboarding('onboarding_viewed',user);
    assert.equal(events.length+calls.length,0,pathname);
  }
});
test('unconfirmed or missing users never claim a milestone', async () => {
  const { analytics, calls } = setup();
  await analytics.milestone('CompleteRegistration', { ...user, email_confirmed_at: null });
  await analytics.milestone('CompleteRegistration', null);
  assert.equal(calls.length, 0);
});
test('concurrent callbacks, reloads and another device emit only one claimed confirmation', async () => {
  const { analytics, browser, claim, events } = setup();
  await Promise.all([analytics.milestone('CompleteRegistration', user), analytics.milestone('CompleteRegistration', user)]);
  await createCampaignAnalytics(browser, claim).milestone('CompleteRegistration', user);
  assert.equal(events.length, 1);
  assert.deepEqual(events[0], ['track', 'CompleteRegistration', {}, { eventID: 'opaque-event-id' }]);
  assert.ok(!JSON.stringify(events).includes(user.id));
  assert.ok(!JSON.stringify(events).includes(user.email));
});
test('first-order event requires a successful server claim and passes no order data to Pixel', async () => {
  const { analytics, events, calls } = setup();
  await analytics.milestone('FirstOrderSaved', user, 'internal-order-id');
  assert.equal(calls[0].p_order_id, 'internal-order-id');
  assert.equal(events[0][1], 'first_order_created');
  assert.ok(!JSON.stringify(events).includes('internal-order-id'));
});

test('onboarding events are allowlisted, once per account/device and contain no user data', async () => {
  const { browser, analytics, events, claim } = setup();
  for (const name of ['onboarding_viewed', 'onboarding_first_order_clicked', 'onboarding_dismissed']) {
    await Promise.all([analytics.trackOnboarding(name, user), analytics.trackOnboarding(name, user)]);
    await createCampaignAnalytics(browser, claim).trackOnboarding(name, user);
  }
  assert.deepEqual(events.map(event => event[1]), ['onboarding_viewed', 'onboarding_first_order_clicked', 'onboarding_dismissed']);
  await analytics.trackOnboarding('first_order_created', user);
  await analytics.trackOnboarding('unknown', user);
  await analytics.trackOnboarding('onboarding_viewed', null);
  await analytics.trackOnboarding('onboarding_viewed', { ...user, email_confirmed_at: null });
  assert.equal(events.length, 3);
  await analytics.trackOnboarding('onboarding_viewed', { ...user, id: 'another-user' });
  assert.equal(events.length, 4);
  assert.ok(events.every(event => event[0] === 'trackCustom'));
  assert.ok(!JSON.stringify(events).includes(user.id));
  assert.ok(!JSON.stringify(events).includes(user.email));
});

test('onboarding does not bypass missing pixels, failures or non-production hosts', async () => {
  const { browser, analytics, events } = setup();
  const pixel = browser.fbq;
  delete browser.fbq;
  assert.equal(await analytics.trackOnboarding('onboarding_viewed', user), false);
  browser.fbq = () => { throw new Error('blocked'); };
  assert.equal(await analytics.trackOnboarding('onboarding_viewed', user), false);
  browser.fbq = pixel;
  assert.equal(await analytics.trackOnboarding('onboarding_viewed', user), true);
  assert.equal(events.length, 1);
  const preview = setup('localhost');
  await preview.analytics.trackOnboarding('onboarding_viewed', user);
  assert.equal(preview.events.length, 0);
});

test('first_order_created reuses the original server claim and never double emits', async () => {
  const { analytics, browser, claim, events, calls } = setup();
  await Promise.all([analytics.milestone('FirstOrderSaved', user, 'first'), analytics.milestone('FirstOrderSaved', user, 'first')]);
  await createCampaignAnalytics(browser, claim).milestone('FirstOrderSaved', user, 'second');
  assert.equal(events.length, 1);
  assert.equal(events[0][1], 'first_order_created');
  assert.ok(calls.every(call => call.p_event === 'FirstOrderSaved'));
  assert.deepEqual(events[0][2], {});
  assert.deepEqual(events[0][3], { eventID: 'opaque-event-id' });
});
test('missing, throwing and preview pixels do not break the app or consume milestones', async () => {
  const { analytics, browser, calls } = setup();
  delete browser.fbq;
  assert.equal(await analytics.milestone('CompleteRegistration', user), false);
  assert.equal(calls.length, 0);
  browser.fbq = () => { throw new Error('blocked'); };
  assert.doesNotThrow(() => analytics.trackRequest('email'));
  assert.equal(await analytics.milestone('CompleteRegistration', user), false);
  for (const host of ['localhost', '127.0.0.1', 'preview.vercel.app', 'nenispro.com.evil.test']) {
    const preview = setup(host);
    preview.analytics.trackCta('hero');
    await preview.analytics.milestone('CompleteRegistration', user);
    assert.equal(preview.events.length + preview.calls.length, 0);
  }
});
test('RPC failures or stalls cannot block navigation', async () => {
  const { browser } = setup();
  assert.equal(await createCampaignAnalytics(browser, async () => { throw new Error('offline'); }).milestone('CompleteRegistration', user), false);
  assert.equal(await createCampaignAnalytics(browser, () => new Promise(() => {})).milestone('CompleteRegistration', user), false);
});
test('attribution survives navigation and redirects, ignores arbitrary/PII parameters and blocked storage', () => {
  const { analytics, browser } = setup('www.nenispro.com', '?utm_source=instagram&utm_campaign=negocio-con-orden&email=person@example.test&utm_content=5551234567&access_token=secret');
  assert.equal(analytics.registrationUrl('/auth/confirm'), '/auth/confirm?utm_source=instagram&utm_campaign=negocio-con-orden');
  browser.location.search = '';
  assert.deepEqual(createCampaignAnalytics(browser, async () => ({})).captureAttribution(), { utm_source: 'instagram', utm_campaign: 'negocio-con-orden' });
  browser.localStorage = { getItem() { throw new Error(); }, setItem() { throw new Error(); } };
  assert.doesNotThrow(() => createCampaignAnalytics(browser, async () => ({})).captureAttribution());
  assert.deepEqual(cleanAttribution({ name: 'Private', phone: '555', utm_source: 'person@example.test', utm_campaign: 'negocio-con-orden' }), { utm_campaign: 'negocio-con-orden' });
});

test('visits without a new campaign do not extend attribution expiry', () => {
  const { browser } = setup();
  const key = 'nenis:campaign:v1';
  const expires = Date.now() + 86400000;
  browser.localStorage.setItem(key, JSON.stringify({ values: { utm_source: 'facebook' }, expires }));
  const analytics = createCampaignAnalytics(browser, async () => ({}));
  assert.deepEqual(analytics.captureAttribution(), { utm_source: 'facebook' });
  assert.equal(JSON.parse(browser.localStorage.getItem(key)).expires, expires);
  browser.localStorage.setItem(key, JSON.stringify({ values: { utm_source: 'facebook' }, expires: Date.now() - 1 }));
  assert.deepEqual(createCampaignAnalytics(browser, async () => ({})).captureAttribution(), {});
  browser.location.search = '?utm_source=instagram&utm_campaign=negocio-con-orden';
  assert.deepEqual(createCampaignAnalytics(browser, async () => ({})).captureAttribution(), {
    utm_source: 'instagram', utm_campaign: 'negocio-con-orden',
  });
  assert.ok(JSON.parse(browser.localStorage.getItem(key)).expires > expires);
});

test('invalid stored attribution is ignored without interrupting registration', () => {
  for (const saved of ['not json', 'null', '{"values":null,"expires":"never"}', '{"expires":9999999999999,"values":{"email":"private@example.test"}}']) {
    const { browser } = setup();
    browser.localStorage.setItem('nenis:campaign:v1', saved);
    const analytics = createCampaignAnalytics(browser, async () => ({}));
    assert.equal(analytics.registrationUrl(), '/register');
  }
});
