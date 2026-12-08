import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const data = JSON.parse(fs.readFileSync(path.join(root, 'scripts/treatments.json'), 'utf8'));

const cut = (a, b) => index.slice(index.indexOf(a), index.indexOf(b) + b.length);
const toHome = (s) => s.replace(/href="#/g, 'href="/#');
const head = index.slice(0, index.indexOf('</head>'));
const header = toHome(cut('<header class="nav">', '</header>'));
const mmenu = toHome(cut('<div class="mmenu">', '</a>\n  </div>'));
const footer = toHome(cut('<footer class="footer">', '</footer>'));
const wa = cut('<a href="https://api.whatsapp.com/send?phone=50687135215" class="whatsapp"', '</a>');

const units = [...index.matchAll(/<a class="unit" href="\/tratamientos\/([^/]+)\/"><div class="unit_img"><img src="([^"]+)"[^>]*><\/div><span class="unit_n">(\d+)<\/span><h3>([^<]+)<\/h3><p>([^<]+)<\/p><\/a>/g)]
  .map((m) => ({ slug: m[1], img: m[2], n: m[3], name: m[4], desc: m[5] }));
const mega = Object.fromEntries([...index.matchAll(/data-img="([^"]+)" href="\/tratamientos\/([^/]+)\/">/g)].map((m) => [m[2], m[1]]));

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slugify = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const pad = (n) => String(n).padStart(2, '0');
const ico = {
  check: '<svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-8"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0119 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
};

function heroImgs(p) {
  const main = p.slug === 'skin-care' ? '/img/IMG_8751.webp' : mega[p.slug];
  const second = p.slug === 'skin-care' ? '/img/DSC00677.webp' : (p.items.find((i) => i.img && !main.endsWith(i.img.split('/').pop()))?.img || p.imgs[1] || p.imgs[0]);
  return { main, second };
}

function itemHTML(it, idx, total, rev) {
  const id = slugify(it.name);
  const media = it.img ? `
      <div class="feature_media titem_media">
        <div class="drop drop--back${idx % 2 ? ' alt' : ''}"></div>
        <div class="drop drop--front"><img src="${it.img}" alt="${esc(it.name)} en Tabush Dermatología" loading="lazy" /></div>
        <div class="outline ${rev ? 'outline--f2' : 'outline--f1'}"></div>
        <span class="titem_badge">${pad(idx + 1)}</span>
      </div>` : '';
  const list = (arr, kind) => arr.map((t) => `<li>${ico[kind]}<span>${esc(t)}</span></li>`).join('');
  return `
    <article class="titem${rev ? ' titem--rev' : ''}${it.img ? '' : ' titem--full'}" id="${id}" data-name="${esc(it.name)}">${media}
      <div class="titem_copy">
        <p class="titem_n">${pad(idx + 1)} <span>/ ${pad(total)}</span></p>
        <h2 class="titem_title">${esc(it.name)}</h2>
        ${it.extra.map((e) => `<p class="titem_chip"><span class="dot"></span>${esc(e)}</p>`).join('')}
        ${it.problema ? `<div class="tblock"><p class="tlabel">¿Qué es el problema a tratar?</p><p>${esc(it.problema)}</p></div>` : ''}
        ${it.procedimiento ? `<div class="tblock"><p class="tlabel">Procedimiento</p><p>${esc(it.procedimiento)}</p></div>` : ''}
        ${it.puede.length || it.nopuede.length ? `<div class="tcards">
          <div class="tc tc--yes"><p class="tc_h">El tratamiento puede</p><ul>${list(it.puede, 'check')}</ul></div>
          <div class="tc tc--no"><p class="tc_h">El tratamiento no puede</p><ul>${list(it.nopuede, 'x')}</ul></div>
        </div>` : ''}
        ${it.resultados ? `<div class="tresult"><p class="tlabel">Resultados</p><p>${esc(it.resultados)}</p></div>` : ''}
        <a href="#contacto" class="ulink titem_cta">Agendar una valoración</a>
      </div>
    </article>`;
}

function bodyFor(p) {
  // Group headings = H2 without content (e.g. "Diagnóstico", "Tratamientos")
  const real = p.items.filter((i) => i.problema || i.procedimiento);
  let out = '', k = 0;
  if (p.slug === 'skin-care') {
    const gallery = p.imgs.filter((u) => !u.endsWith('IMG_8751.webp'));
    out += `
    <section class="tshop">
      <div class="container tshop_grid">
        <div class="tshop_gallery">${gallery.map((u, i) => `<div class="tshop_img tshop_img--${i + 1}"><img src="${u}" alt="Productos Tabush Dermashop" loading="lazy" /></div>`).join('')}</div>
        <div class="tshop_copy">
          <p class="eyebrow">Tabush Dermashop</p>
          <h2 class="section_title">Sedes <em>Dermashop</em></h2>
          <div class="tsedes">${p.items.map((it) => `
            <div class="tsede">${ico.pin}<div><h3>${esc(it.name.replace('Sedes Tabush Dermashop', 'Avenida Escazú'))}</h3><p>${esc(it.extra.join(' '))}</p></div></div>`).join('')}
          </div>
          <a class="btn btn--glow magnetic" href="https://www.tabushdermashop.com" target="_blank" rel="noopener">Visitar tabushdermashop.com</a>
        </div>
      </div>
    </section>`;
    return out;
  }
  p.items.forEach((it) => {
    if (it.problema || it.procedimiento) { out += itemHTML(it, k, real.length, k % 2 === 1); k++; }
    else if (!it.extra.length) out += `
    <div class="tgroup" id="${slugify(it.name)}"><p class="eyebrow no-anim">Etapa</p><h2 class="section_title">${esc(it.name)}</h2></div>`;
    else out += `
    <div class="tnote" id="${slugify(it.name)}"><div class="tnote_inner"><p class="tlabel">${esc(it.name)}</p><p>${esc(it.extra.join(' ')).replace(/(www\.[a-z.]+)/, '<a class="ulink" href="https://$1" target="_blank" rel="noopener">$1</a>')}</p></div></div>`;
  });
  return `<section class="titems">
    <div class="glow glow--features" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span></div>
    <div class="container">${out}
    </div>
  </section>`;
}

function page(p) {
  const u = units.find((x) => x.slug === p.slug);
  const { main, second } = heroImgs(p);
  const sentences = p.intro.join(' ').match(/[^.]+\.(\s|$)/g)?.map((s) => s.trim()) || [p.intro.join(' ')];
  const quote = sentences.length > 2 ? sentences.pop() : '';
  const lead = sentences.join(' ');
  const real = p.items.filter((i) => i.problema || i.procedimiento);
  const idx = p.slug === 'skin-care' ? '' : `
  <nav class="tindex" aria-label="Tratamientos de ${esc(p.title)}">
    <div class="tindex_inner">
      <span class="tindex_label">${esc(u.name)}</span>
      <div class="tindex_scroll">${real.map((it, i) => `<a href="#${slugify(it.name)}" class="tindex_link"><i>${pad(i + 1)}</i>${esc(it.name.replace(/\s*\(.*\)$/, ''))}</a>`).join('')}</div>
      <span class="tindex_bar"><span></span></span>
    </div>
  </nav>`;
  const others = units.filter((x) => x.slug !== p.slug);
  const heading = p.title;
  return `${head.replace(/<title>.*<\/title>/, `<title>${esc(p.title)} | Tabush Dermatología</title>`).replace(/content="Más de 25[^"]*"/, `content="${esc(p.intro[0].slice(0, 155))}"`)}</head>
<body class="tp">
  ${header}

  <!-- Mobile menu -->
  ${mmenu}

  <main>
    <section class="thero">
      <div class="glow glow--hero" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span></div>
      <div class="hero_rings" aria-hidden="true"><span></span><span></span><span></span></div>
      <div class="container thero_grid">
        <div class="thero_copy">
          <p class="crumbs"><a href="/">Inicio</a><span>/</span><a href="/#tratamientos">Tratamientos</a><span>/</span><b>${esc(u.name)}</b></p>
          <p class="eyebrow hero_eyebrow">Unidad especializada · ${u.n}</p>
          <h1 class="thero_title">${esc(heading)}</h1>
          <p class="thero_lead">${esc(lead)}</p>
          ${quote ? `<p class="thero_quote">“${esc(quote.replace(/\.$/, ''))}”</p>` : ''}
          <div class="thero_cta">
            <a href="#contacto" class="btn btn--glow magnetic">Agende su consulta</a>
            ${real.length ? `<span class="thero_count"><strong>${real.length}</strong> ${real.length === 1 ? 'tratamiento<br/>especializado' : 'tratamientos<br/>especializados'}</span>` : ''}
          </div>
        </div>
        <div class="thero_media">
          <div class="thero_back"></div>
          <div class="thero_img"><img src="${main}" alt="${esc(p.title)} en Tabush Dermatología" /></div>
          <div class="thero_small"><img src="${second}" alt="" /></div>
          <div class="outline outline--thero"></div>
          <div class="why_chip thero_chip"><span class="dot"></span>Especialistas certificados</div>
        </div>
      </div>
    </section>
    ${bodyFor(p).replace('<section class="titems">', '<section class="titems">' + idx)}

    <section class="tmore">
      <div class="container tmore_head">
        <div>
          <p class="eyebrow">Otras unidades</p>
          <h2 class="section_title">Un mismo estándar, <em>diez especialidades</em></h2>
        </div>
        <a href="/#tratamientos" class="btn btn--line">Ver todas</a>
      </div>
      <div class="tmore_track">${others.map((o) => `
        <a class="munit" href="/tratamientos/${o.slug}/"><div class="munit_img"><img src="${o.img}" alt="" loading="lazy" /></div><span class="unit_n">${o.n}</span><h3>${esc(o.name)}</h3><p>${esc(o.desc)}</p></a>`).join('')}
      </div>
    </section>

    <section class="tcta" id="contacto">
      <div class="glow glow--cta" aria-hidden="true"><span class="blob b1"></span><span class="blob b2"></span><span class="blob b3"></span></div>
      <div class="container tcta_inner">
        <p class="eyebrow">¡Pide una cita!</p>
        <h2 class="section_title">Agende su valoración en <em>${esc(u.name)}</em></h2>
        <p class="tcta_text">Es hora de cuidar la salud de su piel. Nuestros especialistas le acompañan desde el diagnóstico hasta el resultado, con un plan diseñado solo para usted.</p>
        <div class="tcta_btns">
          <a href="https://api.whatsapp.com/send?phone=50687135215&text=${encodeURIComponent(`Hola Tabush Dermatología, quisiera agendar una cita en ${u.name}.`)}" target="_blank" rel="noopener" class="btn btn--glow magnetic">Escríbanos por WhatsApp</a>
          <a href="tel:+50625882987" class="btn btn--ghost">Llamar (506) 2588-2987</a>
        </div>
        <div class="tcta_sedes">
          <div>${ico.pin}<p><b>Escazú</b>Avenida Escazú, Edificio AE 102, Torre 1. Piso 5.</p></div>
          <div>${ico.pin}<p><b>Pérez Zeledón</b>San Isidro del General, Barrio Cooperativa, contiguo a Seven Arquitectura.</p></div>
        </div>
      </div>
    </section>
  </main>

  ${footer}

  ${wa}

  <script type="module" src="/src/treatment.js"></script>
</body>
</html>
`;
}

for (const p of data) {
  const dir = path.join(root, 'tratamientos', p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page(p));
}
console.log('generated', data.length, 'pages');
