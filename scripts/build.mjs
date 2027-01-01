import { landscapeRegions, portraitRegions, precastFamilies } from '../src/precast.mjs';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { company, companyLocations, sections, catalogs, inquiryTopics } from '../src/content.mjs';
import { deployment, prepareCloudflare, productionUrl, writeCloudflareHeaders } from './deployment.mjs';

const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const e = escape;
const {target, base:sitePath, output, canonical:siteUrl} = deployment();
const socialAsset = (image = 'materials-overview') => `assets/${image}.webp`;
const logo = company.logo;
const concreteRoute = 'materials/concrete/';
const orderRoute = concreteRoute + 'order/';
const precastRoute = concreteRoute + 'zbv/';
const assetUrls = Object.fromEntries(await Promise.all(['style.css', 'catalog.js', 'location-map.js', 'concrete.js', 'assets/precast/catalog.css', logo].map(async (file) => {
  const revision = createHash('sha256').update(await readFile(file)).digest('hex').slice(0, 12);
  return [file, `${file}?v=${revision}`];
})));
const phone = (contact = company) => `<a class="phone" href="${e(contact.tel)}">${e(contact.phone)}</a>`;
function resolveProductContact(item) {
  const custom = item.contact;
  return custom ? {phone:custom.phone, tel:`tel:${custom.number}`, sms:`sms:${custom.number}`} : company;
}
const button = (url, label, type = '') => `<a class="button ${type}" href="${e(url)}">${e(label)}</a>`;
function contact(topic, item = '', product = '') {
  const params = new URLSearchParams({topic});
  if (item) params.set('item', item);
  if (product) params.set('product', product);
  return `${topic === 'concrete' ? orderRoute : 'contacts/'}?${params}#inquiry`;
}
const productInquiry = (topic, item, fraction) => contact(
  item.topic || topic, fraction ? `${item.title} (${fraction})` : item.title, item.contact ? item.slug : '',
);
const inquiryContacts = Object.fromEntries(catalogs.materials.filter((item) => item.contact)
  .map((item) => [item.slug, {title:item.title, topic:item.topic, ...resolveProductContact(item)}]));
const dedicatedContacts = Object.values(inquiryContacts);
const concreteContact = inquiryContacts.concrete;
const smsByTopic = new Map(dedicatedContacts.map((contact) => [contact.topic,contact.sms]));
const orderingContacts = [
  {title:'Матеріали та послуги', description:'Пісок, щебінь, керамзит, доставка та інші послуги.', industrialIcon:'assets/icons/tabler/package.svg', destination:company},
  {title:inquiryTopics.concrete, description:'Консультація, розрахунок вартості та замовлення бетону.', industrialIcon:'assets/icons/openclipart/cement-truck.svg', destination:concreteContact},
];
const interfaceIcons = Object.fromEntries(await Promise.all(['phone','message-circle','chevron-down','copy','arrow-left','arrow-right','arrow-up-right'].map(async (name) => {
  const svg = await readFile(`assets/icons/tabler/${name}.svg`, 'utf8');
  return [name, svg.slice(svg.indexOf('<svg')).trim().replace('<svg', '<svg class="interface-icon" aria-hidden="true" focusable="false"')];
})));
const interfaceIcon = (name) => interfaceIcons[name];
function orderCard({title,description,destination,industrialIcon}) {
  return `<article class="order-card">
${industrialIcon ? `  <img class="industrial-icon" src="${e(industrialIcon)}" width="32" height="32" alt="" aria-hidden="true">` : ''}
  <h2>${e(title)}</h2><p>${e(description)}</p>
  ${phone(destination)}
  <div class="actions order-actions">
    <a class="button accent" href="${e(destination.tel)}">${interfaceIcon('phone')}Зателефонувати</a>
    <a class="button line" href="${e(destination.sms)}">${interfaceIcon('message-circle')}Написати SMS</a>
  </div>
</article>`;
}
const orderingSteps = [
  ['Оберіть матеріал','Визначте, що вам потрібно.'],
  ['Зв’яжіться з нами','Зателефонуйте або напишіть SMS.'],
  ['Узгодьте замовлення','Домовтеся про ціну, кількість та отримання.'],
];

const brand = (size) => `<a class="brand" href="./"><img class="brand-logo" src="${logo}" alt="" width="${size}" height="${size}"><span>СТОЛИЦЯ <b>&amp;</b> СЕРВІС<small>БУДІВЕЛЬНІ МАТЕРІАЛИ</small></span></a>`;
const responsiveWidths = {truck:1200, aggregate:1200, delivery:1200, yard:1200, loader:960, stone:1200, sand:1200, pallet:1200,
  'materials-overview':1200, 'iveco-stralis-manipulator':1200, 'iveco-stralis-manipulator-mobile':960, 'transport-panorama':1200,
  'big-bags-480':480, 'materials-delivery':1200, 'materials-pickup':1200,
  'excavator-jcb-3cx':1200,
  'crushed-stone-pallets':1200, 'expanded-clay-pallets':1200,
  'concrete-mixer':1200, 'concrete-batching':1200, 'concrete-loading':1200, 'concrete-unloading':1200};
function photoSrcset(file) {
  return `assets/${file}-480.webp 480w, assets/${file}-760.webp 760w, assets/${file}.webp ${responsiveWidths[file]}w`;
}
function photo(file, alt, priority = false, thumbnail = false, sizes = '(max-width: 760px) 100vw, (min-width: 1540px) 780px, 52vw') {
  const width = responsiveWidths[file];
  const src = `assets/${file}${thumbnail && width !== 480 ? '-480' : ''}.webp`;
  const responsive = width > 480 && !thumbnail
    ? ` srcset="${photoSrcset(file)}" sizes="${sizes}"`
    : '';
  return `<img src="${src}"${responsive} alt="${e(alt)}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
const imageFor = (item, priority = false, thumbnail = false) => photo(item.image, item.alt, priority, thumbnail);
const pageTitle = (title, intro, parent = '') => `<header class="page-title"><div class="wrap">${parent ? `<a class="crumb" href="${parent}/">${sections[parent].title}</a>` : ''}<h1>${e(title)}</h1><p>${e(intro)}</p></div></header>`;
const band = (title, text, topic, item) => `<section class="call-band"><div class="wrap"><div><h2>${e(title)}</h2><p>${e(text)}</p></div>${button(contact(topic,item),'Підготувати запит','accent')}</div></section>`;
const footerLinks = [['materials/','Матеріали'],['services/','Послуги'],['equipment/','Техніка'],['projects/','Проєкти'],['about/','Про компанію'],['careers/','Кар’єра'],['contacts/','Контакти'],['privacy/','Конфіденційність']];
const navLink = (url, label) => `<a href="${url}">${label}</a>`;
const navSections = ['materials','services','equipment'];
const navPages = [['projects/','Проекти'],['about/','Компанія'],['contacts/','Контакти']];
const navigationIcons = {
  sand: {asset:'icon-pantry/sand-pile.svg', concept:'Fine-grained sand mound'},
  'crushed-stone': {asset:'lucide/stone.svg', concept:'Angular rock'},
  screenings: {asset:'icon-pantry/sieve.svg', concept:'Screened aggregate'},
  'expanded-clay': {asset:'icon-pantry/gravel.svg', concept:'Rounded expanded clay pellets'},
  gypsum: {asset:'stolytsia-servis/gypsum-powder.svg', concept:'Fine gypsum powder mound'},
  'cold-asphalt': {asset:'tabler/road.svg', concept:'Road surface'},
  concrete: {asset:'openclipart/cement-truck.svg', concept:'Concrete mixer truck', darkWheelFill:true},
  'big-bags': {asset:'stolytsia-servis/big-bag.svg', concept:'FIBC bulk bag with lifting loops'},
  delivery: {asset:'tabler/truck-delivery.svg', concept:'Delivery truck'},
  pickup: {asset:'tabler/building-warehouse.svg', concept:'Warehouse pickup'},
  'crane-truck': {asset:'icon-monks/crane-truck.svg', concept:'Truck with mounted crane', areaLayer:true},
  tipper: {asset:'icon-pantry/dump-truck.svg', concept:'Tipping truck bed'},
  loader: {asset:'icon-pantry/wheel-loader.svg', concept:'Wheel loader with front bucket'},
  excavator: {asset:'icon-pantry/backhoe.svg', concept:'Wheeled backhoe with digging arm and bucket'},
};

const navigationSvg = Object.fromEntries(await Promise.all(Object.entries(navigationIcons).map(async ([slug,icon]) => {
  const source = await readFile(`assets/icons/${icon.asset}`, 'utf8');
  let svg = source.slice(source.indexOf('<svg')).trim().replace('<svg', '<svg focusable="false"');
  if (icon.darkWheelFill) svg = svg.replaceAll('#20241D','var(--accent)').replaceAll('#F4F3ED','var(--dark)');
  if (icon.areaLayer) svg = svg.replace(/^[ \t]*<g data-role="area"[\s\S]*?<\/g>\r?\n/m,'');
  return [slug,svg];
})));
const navArrow = '<span class="nav-arrow" aria-hidden="true">→</span>';
const wipe = (label) => `<span class="wipe">${e(label)}</span>`;
function currentAttribute(url, route) {
  if (route === url) return ' aria-current="page"';
  return route.startsWith(url) ? ' aria-current="location"' : '';
}
function menu(key, index, route) {
  const section = key+'/';
  const name = sections[key].nav;
  return `<details class="dropdown" name="nav-sections">
    <summary class="navlink" aria-controls="nav-${key}"${route.startsWith(section) && !route.startsWith(concreteRoute) ? ' data-current' : ''}>${wipe(name)}${interfaceIcon('chevron-down')}</summary>
    <div class="submenu" id="nav-${key}">
      <div class="submenu-heading">
        <div><p class="submenu-eyebrow">0${index + 1} / НАПРЯМ</p><p class="submenu-title">${e(name)}</p></div>
        <a class="submenu-all" href="${section}"${route === section ? ' aria-current="page"' : ''}>${wipe('Увесь розділ')}${navArrow}</a>
      </div>
      <ul class="submenu-grid">
        ${catalogs[key].map(({slug,title}) => {
          const url = section+slug+'/';
          if (!Object.hasOwn(navigationIcons,slug)) throw new Error(`Select a navigation icon for ${url}`);
          return `<li><a class="dropitem" href="${url}"${currentAttribute(url,route)}>
            <span class="nav-symbol" aria-hidden="true">${navigationSvg[slug]}</span>${wipe(title)}${navArrow}
          </a></li>`;
        }).join('')}
      </ul>
    </div>
  </details>`;
}

function shell({route, title, description, body, image, noindex = false, redirect}) {
  const canonical = siteUrl && !noindex ? new URL(route, siteUrl).href : null;
  const isConcrete = route.startsWith(concreteRoute);
  const destination = isConcrete ? concreteContact : company;
  const request = isConcrete ? contact('concrete') : 'contacts/#inquiry';
  const pageLink = (url,label) => `<a class="navlink" href="${url}"${currentAttribute(url,route)}>${wipe(label)}</a>`;
  const schema = !route && canonical ? `<script type="application/ld+json">${JSON.stringify({
    '@context':'https://schema.org',
    '@graph':[
      {'@type':'Organization','@id':canonical+'#organization',name:company.name,url:canonical,
        logo:new URL(logo, canonical).href,telephone:company.tel.slice('tel:'.length)},
      {'@type':'WebSite','@id':canonical+'#website',name:company.name,url:canonical,
        inLanguage:'uk',publisher:{'@id':canonical+'#organization'}},
    ],
  }).replaceAll('<','\\u003c')}</script>` : '';
  return `<!doctype html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style media="(prefers-reduced-motion: no-preference)">@view-transition { navigation: auto; }</style>
<base href="${sitePath}"><title>${e(title)} | ${e(company.name)}</title>
<meta name="description" content="${e(description)}">
${canonical ? `<link rel="canonical" href="${e(canonical)}">` : '<meta name="robots" content="noindex">'}
<meta property="og:type" content="website"><meta property="og:locale" content="uk_UA">
<meta property="og:title" content="${e(title)}"><meta property="og:description" content="${e(description)}">
<meta property="og:site_name" content="${e(company.name)}">${canonical ? `
<meta property="og:url" content="${e(canonical)}"><meta property="og:image" content="${e(new URL(socialAsset(image),siteUrl).href)}">` : ''}
<link rel="icon" href="${assetUrls[logo]}" type="image/svg+xml" sizes="any"><link rel="stylesheet" href="${assetUrls['style.css']}">${route === concreteRoute ? `<link rel="stylesheet" href="${assetUrls['assets/precast/catalog.css']}"><script src="${assetUrls['concrete.js']}" defer></script>` : ''}${redirect ? `<meta http-equiv="refresh" content="0;url=${e(redirect)}">` : ''}<script src="${assetUrls['catalog.js']}" defer></script>${schema}
</head><body>
<a class="skip" href="${sitePath+route}#main">До основного вмісту</a>
<header class="site-header${route ? '' : ' site-header-panorama'}"><div class="wrap head-inner">${brand(49)}
<a class="mobile-call" href="${destination.tel}" aria-label="Зателефонувати ${destination.phone}">Дзвінок</a>
<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" hidden>Меню</button>
<nav id="main-nav" aria-label="Основна навігація">
${navSections.map((key,index) => menu(key,index,route) + (index === 0 ? pageLink(concreteRoute, 'Бетон') : '')).join('')}
${navPages.map(([url,label]) => pageLink(url,label)).join('')}
<div class="mobile-nav-actions">${phone(destination)}${button(request,'Запит','accent')}</div>
</nav>
<div class="head-actions">${phone(destination)}${button(request,'Запит','accent')}</div>
</div></header>
<main id="main" tabindex="-1">${body}</main>
<footer class="site-footer"><div class="wrap footer-grid"><div>${brand(34)}<p>Продаж будівельних матеріалів.<br>Доставка та самовивіз.</p></div>
<nav aria-label="Навігація в підвалі">${footerLinks.map(([url,label])=>navLink(url,label)).join('')}</nav>
<dl class="footer-contacts">${orderingContacts.map(({title,destination}) => `<div><dt>${e(title)}</dt><dd>${phone(destination)}</dd></div>`).join('')}</dl></div></footer>
</body></html>\n`;
}

function list(key, items = catalogs[key], level = 3) {
  return `<div class="entry-list" ${key === 'materials' ? 'id="material-list"' : ''}>${items.map((item) => {
    const preview = item.preview || item;
    const image = key === 'materials' ? materialPrimaryImage(item, relatedImageSizes) : preview.image ? imageFor(preview,false,true) : '';
    const contain = (key === 'materials' && item.media?.length) || (preview.containImage ?? item.containImage) || ['sand','asphalt','screenings','expanded-clay'].includes(preview.image);
    return `<article class="entry" data-group="${item.group || ''}">
${image ? `<div class="entry-image ${contain ? 'packaging' : ''}">${image}</div>` : ''}
<div class="entry-text"><h${level}><a class="surface-link" href="${key}/${item.slug}/">${item.title}</a></h${level}><p>${item.short}</p></div><span class="text-link" aria-hidden="true">Детальніше</span>
</article>`;
  }).join('')}</div>`;
}

const catalogImageSizes = '(max-width: 720px) calc(50vw - 23px), (max-width: 760px) calc(50vw - 26px), (max-width: 1000px) calc(50vw - 42px), (max-width: 1210px) calc(25vw - 30px), (max-width: 1539px) calc(25vw - 39px), 346px';
const relatedImageSizes = '(max-width: 760px) 80px, min(16vw, 210px)';
const materialDetailSizes = '(max-width: 760px) calc(50vw - 21px), (max-width: 1539px) 26vw, 370px';

function materialIllustration(file, alt, width, height, sizes, priority = false) {
  const src = `assets/${file}.webp`;
  return `<img src="${src}" srcset="assets/${file}-384.webp 384w, ${src} ${width}w" sizes="${sizes}" alt="${e(alt)}" width="${width}" height="${height}" ${priority ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
}
function materialPrimaryImage(item, sizes) {
  const preview = item.preview;
  if (preview) return materialIllustration(preview.image,preview.alt ?? item.alt,800,600,sizes);
  const media = item.media?.[0];
  if (media) return materialIllustration(media.asset+'-bag',media.bagAlt,800,600,sizes);
  return item.image ? imageFor(item,false,true) : '';
}
function materialCardImage(item) {
  const media = item.media?.[0];
  const primary = materialPrimaryImage(item,catalogImageSizes);
  if (media) {
    return `<div data-product-media="${item.slug}" class="material-image material-reveal">
      <span class="material-shot">${primary}</span>
      <span class="material-shot material-shot-loose" aria-hidden="true">${materialIllustration(media.asset+'-loose-card',media.looseAlt,640,480,catalogImageSizes)}</span>
    </div>`;
  }
  return `<div data-product-media="${item.slug}" class="material-image${item.containImage && !item.preview ? ' material-image-contain' : ''}">${primary || '<span class="material-image-placeholder">Фото буде додано</span>'}</div>`;
}

const materialCardOrder = new Map([
  'sand', 'gypsum', 'screenings', 'crushed-stone', 'expanded-clay', 'cold-asphalt', 'concrete',
].map((slug, index) => [slug, index]));
const materialCardRank = ({slug}) => materialCardOrder.get(slug) ?? materialCardOrder.size;

function materialCatalog(withSearch = false) {
  const items = [...catalogs.materials].sort((a,b) => materialCardRank(a) - materialCardRank(b));
  const heading = withSearch ? 2 : 3;
  const quoteLabel = 'Уточнити ціну';
  return `<div class="material-catalog" data-catalog>
  <div class="catalog-controls" hidden>
    <div class="catalog-filters" role="group" aria-label="Категорії матеріалів">
      <button type="button" data-filter="" aria-pressed="true">Всі матеріали</button>
      <button type="button" data-filter="bulk" aria-pressed="false">Сипучі матеріали</button>
      <button type="button" data-filter="road" aria-pressed="false">Дорожні матеріали</button>
      <button type="button" data-filter="concrete" aria-pressed="false">Бетон</button>
    </div>
${withSearch ? '    <label class="catalog-search">Пошук матеріалів<input type="search" placeholder="Наприклад, щебінь"></label>' : ''}
  </div>
  <div class="material-grid">${items.map((item) => `
    <article class="material-card" data-group="${item.group}">
      ${materialCardImage(item)}
      <div class="material-body">
        <h${heading}><a class="surface-link" href="materials/${item.slug}/">${item.title}</a></h${heading}>
        <p>${item.short}</p>
        <a class="material-quote" href="${e(productInquiry('quote',item))}" aria-label="${e(quoteLabel+': '+item.title)}">${e(quoteLabel)}</a>
      </div>
    </article>`).join('')}</div>
  <p class="catalog-status" role="status"></p>
</div>`;
}

const hero = `<section class="hero">
<div class="hero-scene">
<figure class="hero-photo">
  <img class="hero-plant" src="assets/panorama-plant-1200.webp" srcset="assets/panorama-plant-480.webp 480w, assets/panorama-plant-760.webp 760w, assets/panorama-plant-840.webp 840w, assets/panorama-plant-1200.webp 1200w, assets/panorama-plant-1800.webp 1800w" sizes="(max-width: 760px) 100vw, (max-width: 1000px) 78vw, min(74vw, 1700px)" width="1200" height="473" alt="" decoding="async">
  <img class="hero-truck" src="assets/panorama-mixer-1200.webp" srcset="assets/panorama-mixer-480.webp 480w, assets/panorama-mixer-760.webp 760w, assets/panorama-mixer-840.webp 840w, assets/panorama-mixer-1200.webp 1200w, assets/panorama-mixer-1800.webp 1800w" sizes="(max-width: 760px) min(116vw, 680px), (max-width: 1000px) 78vw, min(74vw, 1700px)" width="1200" height="473" alt="Ілюстративне зображення автобетонозмішувача із символікою Столиця Сервіс" fetchpriority="high" decoding="async">
  <div class="hero-mist" aria-hidden="true"></div>
</figure>
<svg class="hero-grid-pattern" aria-hidden="true" focusable="false">
  <defs><pattern id="hero-grid-cell" width="44" height="44" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="8" height="8" fill="currentColor"/></pattern></defs>
  <rect class="hero-grid-rest" width="100%" height="100%" fill="url(#hero-grid-cell)"/>
  <g class="hero-signal-grid"/>
</svg>
</div>
<div class="wrap hero-layout">
  <div class="hero-content"><p class="hero-kicker">ПРОДАЖ І ПОСТАЧАННЯ</p>
  <h1><span class="hero-line">Будівельні</span> <span class="hero-line">матеріали з</span> <span class="hero-line">доставкою<span class="hero-period">.</span></span></h1>
  <div class="actions">${button('materials/','Переглянути матеріали','accent')}${button('services/delivery/','Умови доставки','outline')}</div></div>
</div>
</section>`;

// Cover scaling needs enough pixels for the photograph's height on narrow tiles.
const directionSizes = [
  '(max-width: 760px) max(300px, calc(100vw - 32px)), (max-width: 1210px) max(576px, calc(58.34vw - 44px)), (max-width: 1539px) calc(58.34vw - 65px), 833px',
  '(max-width: 760px) max(260px, calc(50vw - 22px)), (max-width: 1210px) max(280px, calc(41.67vw - 32px)), (max-width: 1539px) calc(41.67vw - 47px), 595px',
];
const processImageSizes = '(max-width: 760px) calc(100vw - 32px), (max-width: 850px) calc(100vw - 64px), (max-width: 1210px) calc(50vw - 31px), (max-width: 1539px) calc(50vw - 50px), 714px';

const directions = `<section class="wrap block"><div class="section-heading"><h2>Напрями роботи</h2><p>Матеріали, постачання та техніка для вашого об’єкта.</p></div>
<div class="directions">${['materials','services','equipment'].map((key,index)=>{
  const {image,alt,mobileImage} = sections[key].preview ?? sections[key];
  const sizes = directionSizes[index === 0 ? 0 : 1];
  const preview = photo(image,alt,false,false,sizes);
  const artwork = mobileImage ? `<picture><source media="(max-width: 600px)" srcset="${photoSrcset(mobileImage)}" sizes="max(160px, calc(50vw - 22px))">${preview}</picture>` : preview;
  return `<a href="${key}/">${artwork}<div><h3>${['Будівельні матеріали','Послуги','Спецтехніка'][index]}</h3><p>${['Сипучі матеріали та холодний асфальт','Доставка на об’єкт і самовивіз','Техніка для перевезення та завантаження'][index]}</p></div></a>`;
}).join('')}</div></section>`;

const processPhotos = [
  ['yard','Подача в бункер','Навантажувач біля бункера для сипучих матеріалів'],
  ['stone','Фасування в мішки','Фасований щебінь на піддоні'],
  ['delivery','Відвантаження','Вантажівка з гідравлічним маніпулятором'],
];
const processOverview = `<section class="overview"><div class="wrap editorial process">
  <div class="process-view" data-process role="group" aria-label="Етапи роботи з матеріалами">
    <div class="process-images">${processPhotos.map(([file,label,alt],index) =>
      `<div class="process-slide${index === 0 ? ' is-active' : ''}" data-caption="${e(label)}"${index ? ' aria-hidden="true"' : ''}>${photo(file,alt,false,false,processImageSizes)}</div>`).join('')}</div>
    <button type="button" class="process-photo-next" data-process-action="next" aria-label="Переглянути наступне фото" hidden></button>
    <button type="button" class="process-arrow process-prev" data-process-action="prev" aria-label="Попереднє фото" hidden>${interfaceIcon('arrow-left')}</button>
    <button type="button" class="process-arrow process-next" data-process-action="next" aria-label="Наступне фото" hidden>${interfaceIcon('arrow-right')}</button>
    <div class="process-meter" role="group" aria-label="Фотографії етапів" hidden>${processPhotos.map(([,label],index) =>
      `<button type="button" data-process-slide="${index}" aria-label="${e(label)}"${index === 0 ? ' aria-current="true"' : ''}><span aria-hidden="true"></span></button>`).join('')}</div>
    <span class="process-caption">${processPhotos[0][1]}</span>
    <span class="visually-hidden" role="status"></span>
  </div>
  <div><h2>Від фасування до відвантаження</h2><p>«Столиця &amp; Сервіс» продає будівельні матеріали у мішках і навалом. Можна замовити доставку або забрати погоджений обсяг самостійно.</p>
  <a href="about/">Про компанію</a></div></div></section>`;

function locationPanorama(location) {
  const hasPin = Number.isFinite(location.latitude) && Number.isFinite(location.longitude);
  return `<section class="location-section" id="${e(location.id)}" aria-labelledby="${e(location.id)}-title">
  <div class="wrap">
    <header class="location-heading"><div><p class="location-eyebrow">ЛОКАЦІЯ</p><h2 id="${e(location.id)}-title">Де нас знайти</h2></div><p>Знайдіть нашу локацію та відкрийте її в Google Maps.</p></header>
    <div class="location-panorama" data-location-map="${e(JSON.stringify(location))}" data-module="${e(assetUrls['location-map.js'])}">
      <div class="location-stage">
        <div class="location-map" role="region" aria-label="${hasPin ? 'Карта розташування компанії' : 'Карта з точкою панорами'}"></div>
        <p class="location-status" role="status">Панораму можна переглянути в Google Maps.</p>
        <div class="location-controls" role="group" aria-label="Керування картою" hidden>
          <button type="button" data-map-action="in" aria-label="Збільшити масштаб" title="Збільшити масштаб">+</button>
          <button type="button" data-map-action="out" aria-label="Зменшити масштаб" title="Зменшити масштаб">−</button>
          <button type="button" data-map-action="reset" aria-label="${hasPin ? 'Повернутися до розташування компанії' : 'Повернутися до точки панорами'}" title="${hasPin ? 'Повернутися до розташування компанії' : 'Повернутися до точки панорами'}">⌖</button>
        </div>
      </div>
      <div class="location-panel">
        <h3>${e(location.name)}</h3>${hasPin && location.address ? `<p class="location-address">${e(location.address)}</p>` : ''}
        <p>Плануєте самовивіз? Узгодьте адресу, час та обсяг замовлення перед поїздкою.</p>
        ${hasPin ? '' : '<p class="location-note">Позначка показує точку з Google Maps. Адресу самовивозу уточніть перед поїздкою.</p>'}
        <a class="button accent location-link" href="${e(location.googleMapsUrl)}" target="_blank" rel="noopener">Відкрити в Google Maps${interfaceIcon('arrow-up-right')}</a>
      </div>
    </div>
  </div>
</section>`;
}

const locationSection = companyLocations.map(locationPanorama).join('');

const home = hero + directions + processOverview + `
<section class="block material-section"><div class="wrap"><div class="section-heading"><h2>Каталог матеріалів</h2><p>Оберіть матеріал і зателефонуйте, щоб уточнити ціну та наявність.</p></div>${materialCatalog()}${button('materials/','Увесь каталог','line')}</div></section>
<section class="fleet" aria-labelledby="fleet-title">
<div class="wrap fleet-layout"><div class="fleet-content"><p class="fleet-kicker">ТЕХНІКА</p><h2 id="fleet-title">Техніка для матеріалів</h2><p class="fleet-description">Вантажівка з маніпулятором, самоскид, фронтальний навантажувач та екскаватор. Обговоріть задачу й уточніть можливість залучення техніки.</p>${button('equipment/','Переглянути техніку','outline')}</div></div>
<div class="fleet-visual">
  <figure class="fleet-photo" data-reveal="photo">${photo('delivery','Вантажівка з маніпулятором, вигляд збоку',false,false,'(max-width: 760px) min(100vw, 510px), (max-width: 1000px) 64vw, min(68vw, 1000px)')}</figure>
  <svg class="fleet-grid" aria-hidden="true" focusable="false"><rect width="100%" height="100%" fill="url(#hero-grid-cell)"/></svg>
</div>
</section>
<section class="wrap block"><div class="section-heading"><h2>Фасування та доставка</h2><p>Заздалегідь погодьте обсяг і спосіб отримання.</p></div>${list('services')}</section>
<section class="overview"><div class="wrap editorial"><figure data-reveal="photo">${photo('loader','Ківш навантажувача над бункером')}</figure><div><h2>На майданчику</h2><p>Фото завантаження матеріалів і підготовки фасованого щебеню до відвантаження.</p>${navLink('projects/','Фото та портфоліо')}</div></div></section>
${locationSection}
${band('Уточніть ціну та умови постачання','Вкажіть матеріал, потрібний обсяг і населений пункт.','quote')}`;

const topicBySection = {materials:'quote',services:'delivery',equipment:'equipment',projects:'construction'};

function materialDetailMedia(item) {
  return `<div class="product-illustrations">
${item.media.map(({asset,bagAlt,looseAlt},index) => `<div class="product-illustration-pair" data-fraction-media="${index}"${index ? ' hidden' : ''}>
  <figure class="product-illustration" ${index === 0 ? `data-product-detail="${item.slug}"` : ''}>
    ${materialIllustration(asset+'-bag',bagAlt,800,600,materialDetailSizes,index === 0)}
    <figcaption>Упакований матеріал</figcaption>
  </figure>
  <figure class="product-illustration">
    ${materialIllustration(asset+'-loose',looseAlt,800,800,materialDetailSizes)}
    <figcaption>Матеріал насипом</figcaption>
  </figure>
</div>`).join('')}
<p class="product-image-disclosure">Ілюстративні зображення</p>
</div>`;
}

const galleryImageSizes = '(max-width: 760px) calc(50vw - 23px), (max-width: 1210px) calc(50vw - 39px), (max-width: 1539px) calc(50vw - 57px), 713px';

const concreteProduct = catalogs.materials.find(({slug}) => slug === 'concrete');
const concreteIntro = 'Товарний бетон та залізобетонні вироби.';
const concreteInquiry = contact('concrete', 'Товарний бетон');
const landscapeLabels = new Map(precastFamilies.map(([id,name]) => [id, name]));
landscapeLabels.set('truck', 'Товарний бетон');

function concreteLandscape() {
  const shapes = landscapeRegions.map(([id,,,points]) => `<polygon data-object="${id}" points="${points}" data-portrait="${portraitRegions.get(id)[2]}"/>`).join('');
  const pins = landscapeRegions.map(([id,x,y], index) => {
    const name = landscapeLabels.get(id);
    const href = id === 'truck' ? concreteInquiry : concreteRoute + '#precast-' + id;
    const [portraitX, portraitY] = portraitRegions.get(id);
    const style = `--x:${x / 1942 * 100}%;--y:${y / 810 * 100}%;--portrait-x:${portraitX / 941 * 100}%;--portrait-y:${portraitY / 1672 * 100}%;--delay:${index * 170}ms`;
    return `<a class="landscape-pin" style="${style}" data-object="${id}" data-label="${e(name)}" href="${e(href)}" aria-label="${e(name)}"><span aria-hidden="true">+</span></a>`;
  }).join('');
  const cards = precastFamilies.map(([id,name,description]) => `<article class="material-card precast-card" id="precast-${id}" data-card="${id}" tabindex="-1" aria-labelledby="precast-title-${id}">
    <div class="material-image"><img src="assets/precast/${id}.webp" width="362" height="362" alt="" loading="lazy" decoding="async"></div>
    <div class="material-body precast-body"><h3 id="precast-title-${id}">${e(name)}</h3>
    <table class="precast-specs" aria-labelledby="precast-title-${id}">
      <tr><th scope="row">Види виробів</th><td>${e(description)}</td></tr>
      <tr><th scope="row">Розміри й наявність</th><td>За запитом</td></tr>
    </table>
    <a href="${e(contact('concrete', name))}" aria-label="${e('Підготувати запит: '+name)}">Підготувати запит</a></div>
  </article>`).join('');
  return `<section class="concrete-division" data-landscape aria-labelledby="concrete-title">
  <div class="landscape-frame">
    <div class="landscape-scroll" id="landscape" tabindex="0" role="region" aria-label="Панорама бетонних виробів">
      <div class="landscape-scene">
        <header class="landscape-heading"><h1 id="concrete-title">Бетон</h1><p>${concreteIntro}</p></header>
        <picture class="landscape-picture">
          <source media="(max-width: 779px)" srcset="assets/precast/portrait-480.webp 480w, assets/precast/portrait-768.webp 768w, assets/precast/portrait-941.webp 941w" sizes="100vw" width="941" height="1672">
          <img class="landscape-image" src="assets/precast/landscape-1440.webp" srcset="assets/precast/landscape-960.webp 960w, assets/precast/landscape-1440.webp 1440w, assets/precast/landscape-1942.webp 1942w" sizes="(max-width: 1800px) 100vw, 1800px" width="1942" height="810" alt="Ілюстративна панорама бетонних конструкцій і бетоновоза" fetchpriority="high" decoding="async">
        </picture>
        <div class="landscape-controls">
          <svg viewBox="0 0 1942 810" preserveAspectRatio="none" aria-hidden="true" hidden>${shapes}</svg>
          ${pins}<div class="landscape-tip" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  </div>
  <p class="wrap landscape-hint">Натискайте на позначки, щоб переглянути вироби.</p>
  <section class="wrap precast-catalog" id="precast-catalog">
    <h2>Залізобетонні вироби</h2>
    <p class="notice">Ілюстративна панорама. Перелік категорій попередній.</p>
    <div class="precast-grid">${cards}</div>
  </section></section>`;
}

function detail(key,item) {
  const specs = item.specs ? `<dl class="specs">${item.specs.map(([name,value])=>`<div><dt>${name}</dt><dd>${value}</dd></div>`).join('')}</dl>` : '';
  const showOriginalFull = item.containImage || ['sand','asphalt','screenings','expanded-clay'].includes(item.image);
  const originalPhoto = item.media && item.image ? [[item.image,item.alt,showOriginalFull]] : [];
  const photos = [...originalPhoto, ...(item.gallery || [])];
  const gallery = photos.length ? `<section class="wrap block gallery-section"><h2>${e(item.galleryTitle || (item.media ? 'Фотографії та маркування' : 'Фотографії'))}</h2><div class="gallery">${photos.map(([file,alt,contain])=>`<a href="assets/${file}.webp"${item.containImage || contain ? ' class="packaging"' : ''} data-reveal="photo" aria-label="${e('Відкрити фото: '+alt)}">${photo(file,alt,false,false,galleryImageSizes)}</a>`).join('')}</div></section>` : '';
  const notice = {materials:'Ціну, наявність і спосіб отримання уточнюйте перед замовленням.',equipment:'Умови залучення техніки узгоджуються окремо.',projects:'Фоторепортаж з майданчика.'}[key];
  const variants = item.media?.length > 1 ? item.media : null;
  const topic = topicBySection[key];
  const inquiryURL = productInquiry(topic,item,variants?.[0].fraction);
  const inquiryLabel = item.inquiryLabel ?? 'Підготувати запит';
  const inquiry = variants
    ? `<a class="button accent" data-variant-inquiry href="${e(inquiryURL)}">${e(inquiryLabel)}</a>`
    : button(inquiryURL,e(inquiryLabel),'accent');
  const variantSelector = variants ? `<label class="product-fraction" hidden>Фракція щебеню
  <select>${variants.map(({fraction},index) => `<option value="${index}" data-inquiry="${e(productInquiry(topic,item,fraction))}">${e(fraction)}</option>`).join('')}</select>
</label>` : '';
  const productContact = resolveProductContact(item);
  const actions = item.contact
    ? `<div class="actions">${inquiry}${button(productContact.tel,productContact.phone,'line')}</div>`
    : inquiry;
  const related = catalogs[key].filter((other) => other.slug !== item.slug &&
    (!item.related || item.related.includes(other.slug))).slice(0,2);
  const media = item.media ? materialDetailMedia(item) : item.image ? `<figure ${key === 'materials' ? `data-product-detail="${item.slug}"` : ''} class="${showOriginalFull ? 'packaging' : ''}">${imageFor(item,true)}${item.imageNote ? `<figcaption class="detail-image-note">${e(item.imageNote)}</figcaption>` : ''}</figure>` : '';
  return pageTitle(item.title,item.short,key) + `<section class="wrap block detail-layout${media ? '' : ' text-only'}">${media}
<div><h2>${key === 'materials' ? 'Характеристики' : 'Опис'}</h2><p>${item.text}</p>${specs}${notice ? `<p class="notice">${notice}</p>` : ''}${variantSelector}${actions}</div></section>` + gallery + (related.length ? `<section class="wrap block"><h2>Також у розділі</h2>${list(key,related)}</section>` : '');
}

const contacts = (concrete = false) => `<section class="wrap order-page" id="inquiry" aria-labelledby="order-title">
<header class="order-intro">
  <h1 id="order-title">${concrete ? 'Замовлення бетону' : 'Як зробити замовлення?'}</h1>
  <p>${concrete ? e(concreteProduct.text) : 'Оберіть потрібний матеріал та зв’яжіться з нами. Узгодимо вартість, кількість і доставку.'}</p>
</header>
<div class="order-cards">${(concrete ? orderingContacts.filter(({destination}) => destination === concreteContact) : orderingContacts).map(orderCard).join('')}</div>
<section class="order-process" aria-labelledby="order-steps-title">
  <h2 id="order-steps-title">Як відбувається замовлення</h2>
  <ol class="order-steps" role="list">${orderingSteps.map(([title,description],index) => `<li>
    <span class="step-number" aria-hidden="true">0${index+1}</span><h3>${title}</h3><p>${description}</p>
  </li>`).join('')}</ol>
</section>
<details class="order-details"${concrete ? ' open' : ''}>
<summary><span><strong>Хочете підготувати детальний запит?</strong><small>Скористайтеся формою для підготовки SMS.</small></span>${interfaceIcon('chevron-down')}</summary>
<div class="order-form">
<p>Сайт готує текст для SMS. Повідомлення ви надсилаєте самостійно.</p>
<noscript><p>Для підготовки тексту потрібен JavaScript. Ви також можете зателефонувати за номером, наведеним на цій сторінці.</p></noscript>
<form id="inquiry-form" data-product-contacts="${e(JSON.stringify(inquiryContacts))}" hidden>
<label for="topic">Тема<select id="topic" name="topic">${Object.entries(inquiryTopics).filter(([key]) => !concrete || key === 'concrete').map(([key,value])=>`<option value="${key}" data-sms="${e(smsByTopic.get(key) || company.sms)}">${value}</option>`).join('')}</select></label>
<div class="form-row"><label for="name">Ім’я<input id="name" name="name" required maxlength="80" autocomplete="name"></label>
<label for="phone">Ваш телефон<input id="phone" name="phone" type="tel" required maxlength="24" autocomplete="tel" inputmode="tel" placeholder="Наприклад, +380 50 123 45 67"></label></div>
<label for="message">Деталі запиту<textarea id="message" name="message" rows="4" maxlength="500"></textarea></label>
<button class="button accent" type="submit">Підготувати текст</button>
<p id="form-status" role="status"></p>
<div id="message-preview" hidden><label for="message-output">Текст повідомлення<textarea id="message-output" readonly rows="6"></textarea></label><div class="actions"><a class="button accent" id="open-sms" href="${concrete ? concreteContact.sms : company.sms}">Відкрити SMS</a><button class="button line" id="copy-text" type="button">${interfaceIcon('copy')}Скопіювати текст</button></div></div>
</form><p>${navLink('privacy/','Як обробляються дані')}</p></div></details></section>`;

const socialImageFor = (item) =>
  item.preview?.image ?? (item.media?.length ? item.media[0].asset+'-bag' : item.image);
const hostingPrivacy = 'Вебсайт розміщено на Cloudflare. Інформацію про обробку технічних даних вебзапитів дивіться в <a href="https://www.cloudflare.com/privacypolicy/">політиці конфіденційності Cloudflare</a>.';

const pages = [
  {route:'',title:'Будівельні матеріали з доставкою',description:'Річковий пісок, щебінь, відсів, керамзит, гіпс, холодний асфальт і бетон. Доставка та самовивіз.',image:'industrial-panorama-1200',body:home},
  ...Object.entries(sections).flatMap(([key,section])=>[
    {route:key+'/',title:section.title,description:section.intro,image:socialImageFor(section),body:pageTitle(section.title,section.intro)+`<section class="wrap block">${key === 'materials' ? materialCatalog(true) : list(key,catalogs[key],2)}</section>`+band('Обговорімо ваш запит','Підготуйте деталі або зателефонуйте, щоб уточнити умови.',topicBySection[key])},
    ...catalogs[key].filter((item) => key !== 'materials' || item.slug !== 'concrete').map((item)=>({route:key+'/'+item.slug+'/',title:item.title,description:item.text,image:socialImageFor(item),body:detail(key,item)})),
  ]),
  {route:concreteRoute,title:'Бетон і залізобетонні вироби',description:concreteIntro,image:socialImageFor(concreteProduct),body:concreteLandscape()},
  {route:orderRoute,title:'Замовлення бетону',description:concreteProduct.text,image:socialImageFor(concreteProduct),body:contacts(true)+
    `<section class="wrap block gallery-section"><h2>Ілюстрації</h2><div class="gallery">${concreteProduct.gallery.map(([file,alt]) => `<a href="assets/${file}.webp">${photo(file,alt,false,false,galleryImageSizes)}</a>`).join('')}</div></section>`},
  {route:precastRoute,title:'Залізобетонні вироби',description:'Перейти до каталогу залізобетонних виробів у розділі «Бетон».',noindex:true,redirect:'/'+concreteRoute+'#precast-catalog',body:pageTitle('Залізобетонні вироби',concreteIntro)+`<div class="wrap block">${button(concreteRoute+'#precast-catalog','Перейти до каталогу виробів','accent')}</div>`},
  {route:'about/',title:'Про компанію',description:'Продаж сипучих матеріалів і холодного асфальту. Доставка та самовивіз.',body:pageTitle('Про компанію','«Столиця & Сервіс» продає будівельні матеріали в мішках і навалом.')+`<section class="wrap block editorial"><figure>${photo('yard','Майданчик завантаження матеріалів',true)}</figure><div><h2>Матеріали й отримання</h2><p>В асортименті — річковий пісок, щебінь, відсів, керамзит і холодний асфальт. Фракції та фасування, вказані на упаковках, наведено в каталозі.</p><p>Перед замовленням можна обговорити потрібний обсяг, доставку на об’єкт або самовивіз.</p>${button('materials/','Переглянути матеріали','line')}</div></section>`},
  {route:'careers/',title:'Кар’єра',description:'Контакти для запитів щодо працевлаштування.',body:pageTitle('Кар’єра','Запити щодо працевлаштування можна обговорити телефоном.')+`<section class="wrap block prose"><h2>Вакансії</h2><p>Наразі на сайті немає опублікованих вакансій. Якщо хочете уточнити можливості працевлаштування, підготуйте короткий запит із вашим досвідом і напрямом роботи.</p>${button(contact('career'),'Підготувати запит','accent')}</section>`},
  {route:'contacts/',title:'Контакти',description:'Телефон Столиця & Сервіс для замовлень та консультацій. Підготуйте запит щодо матеріалів, доставки або техніки.',body:contacts()+locationSection},
  {route:'privacy/',title:'Політика конфіденційності',description:'Як сайт працює з даними під час підготовки запиту.',body:pageTitle('Політика конфіденційності','Інформація про роботу форми й зовнішніх застосунків.')+`<section class="wrap block prose"><h2>Дані у формі</h2><p>Ім’я, телефон і деталі, які ви вводите, використовуються у вашому браузері для підготовки тексту. Форма не передає ці поля на сервер. Ви самі вирішуєте, чи копіювати текст і чи надсилати його через SMS.</p><h2>Зв’язок і хостинг</h2><p>Під час дзвінка чи надсилання SMS застосовуються умови вашого оператора або застосунку. ${hostingPrivacy}</p><h2>Карта й зовнішні посилання</h2><p>Коли блок карти з’являється на екрані, браузер запитує фрагменти карти в OpenStreetMap. Постачальник отримує IP-адресу та стандартні дані вебзапиту. Карта не запитує геолокацію пристрою і не передає дані з форми. Деталі наведено в <a href="https://osmfoundation.org/wiki/Privacy_Policy">політиці конфіденційності OpenStreetMap Foundation</a>. За посиланням Google Maps ви переходите на окремий сервіс Google.</p><h2>Запитання про дані</h2><p>Щодо даних, переданих під час спілкування з компанією, звертайтеся за номером ${phone()}.</p></section>`},
  {route:'404.html',title:'Сторінку не знайдено',description:'Поверніться на головну або перегляньте каталог будівельних матеріалів.',noindex:true,body:pageTitle('Сторінку не знайдено','Перевірте адресу або перейдіть до каталогу матеріалів.')+`<div class="wrap block actions">${button('./','На головну','accent')}${button('materials/','До каталогу','line')}</div>`},
];

function legacyPage({route, title, redirect}) {
  const missing = route === '404.html';
  const destination = new URL(missing ? '' : redirect ?? route, productionUrl);
  const canonical = destination.origin + destination.pathname;
  // Only the browser knows the fragment. Keep the HTML fallback out of the JS navigation.
  const navigation = missing ? '' : `<link rel="canonical" href="${e(canonical)}">
<script>location.replace(${JSON.stringify(canonical)} + location.search + (location.hash || ${JSON.stringify(destination.hash)}))</script>
<noscript><meta http-equiv="refresh" content="0;url=${e(destination.href)}"></noscript>`;
  return `<!doctype html>
<html lang="uk"><head><meta charset="utf-8"><title>${e(title)} | ${e(company.name)}</title>
${navigation}
</head><body><h1>${e(title)}</h1><a href="${e(destination.href)}">Перейти на сайт Столиця &amp; Сервіс</a></body></html>
`;
}

const render = target === 'github-pages' ? legacyPage : shell;
const documents = new Map(pages.map((page) => [
  page.route.endsWith('.html') ? page.route : page.route+'index.html', render(page),
]));
if (target === 'github-pages') {
  await rm(output, {recursive:true, force:true});
} else {
  const socialFiles = siteUrl ? pages.filter(({noindex}) => !noindex).map(({image}) => socialAsset(image)) : [];
  const assets = await prepareCloudflare(output, documents, socialFiles);
  await writeCloudflareHeaders(output, siteUrl);
  console.log(`Copied ${assets} public assets into ${output}/.`);
}
for (const [path, html] of documents) {
  const file = join(output, path);
  await mkdir(dirname(file), {recursive:true});
  await writeFile(file,html);
}
if (siteUrl) {
  const urls = pages.filter(({noindex}) => !noindex).map(({route}) =>
    `  <url><loc>${e(new URL(route,siteUrl).href)}</loc></url>`).join('\n');
  await writeFile(join(output,'sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
}
await writeFile(join(output,'robots.txt'),`User-agent: *\nAllow: /\n${siteUrl ? `Sitemap: ${siteUrl}sitemap.xml\n` : ''}`);
console.log(`Built ${pages.length} pages.`);
