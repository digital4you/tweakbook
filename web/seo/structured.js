import {
  collection,
  R,
  P,
  seq,
  clamp,
  fade,
  clip,
  white,
  muted,
  mint,
  gold,
  blue,
  pink,
  ink,
  cos,
  sin,
  tau,
} from '../explorations/kit.js';

const add = collection('seo', 'Structured data & previews');

function card(g, x, y, w, h, stroke = fade(muted, 0.4), fill = '#182136', r = 8) {
  g.r(x, y, w, h, fill, r, stroke, 1.1);
}

function pill(g, x, y, w, h, text, bg, fg = ink, size = 10, stroke = null) {
  g.r(x, y, w, h, bg, h / 2, stroke, stroke ? 1 : 0);
  g.txt(text, x + w / 2, y + h / 2 + 0.5, fg, size, 'center', Math.max(8, w - 8));
}

function star(g, cx, cy, r, fill) {
  const pts = seq(10, (i) => {
    const rad = i % 2 === 0 ? r : r * 0.45;
    const ang = (tau * i) / 10 - tau / 4;
    return [cx + rad * cos(ang), cy + rad * sin(ang)];
  });
  g.p(pts, fill, 0);
}

function stars(g, x, y, rating, size = 4.6, gap = 11) {
  for (let i = 0; i < 5; i++) {
    const fill = clamp(rating - i);
    star(g, x + i * gap, y, size, '#374463');
    if (fill > 0) {
      clip(g, x + i * gap - size, y - size, size * 2 * fill, size * 2, () => {
        star(g, x + i * gap, y, size, gold);
      });
    }
  }
}

function landscape(g, x, y, w, h) {
  g.r(x, y, w, h, g.grad(x, y, x, y + h, '#28457a', '#5373a8'), 0);
  g.d(x + w * 0.76, y + h * 0.3, Math.min(w, h) * 0.14, gold);
  g.p(
    [
      [x, y + h],
      [x + w * 0.24, y + h * 0.46],
      [x + w * 0.52, y + h * 0.78],
      [x + w * 0.72, y + h * 0.52],
      [x + w, y + h * 0.74],
      [x + w, y + h],
    ],
    '#2a5458',
    0,
  );
  g.p(
    [
      [x, y + h],
      [x + w * 0.18, y + h * 0.74],
      [x + w * 0.46, y + h * 0.86],
      [x + w * 0.82, y + h * 0.68],
      [x + w, y + h],
    ],
    '#1c383e',
    0,
  );
}

function arc(g, x1, y1, cx, cy, x2, y2, color, lw = 1.4, dash = []) {
  g.p(
    seq(17, (i) => {
      const t = i / 16;
      const u = 1 - t;
      return [u * u * x1 + 2 * u * t * cx + t * t * x2, u * u * y1 + 2 * u * t * cy + t * t * y2];
    }),
    color,
    lw,
    dash,
  );
}

const schemas = [
  {
    type: 'Article',
    title: 'Wet-Weather Trail Guide',
    url: 'example.com/trail-guide',
    snip: 'How lug depth, rubber and gaiters hold up.',
    lines: ['"headline": "Trail Guide",', '"datePublished": "2026-05",'],
    req: '"author": "M. Sato"',
    missing: 'author',
  },
  {
    type: 'Product',
    title: 'Pace 4 Trail Running Shoe',
    url: 'example.com/pace-4',
    snip: 'Cushioned ridge runner with 4 mm lugs.',
    lines: ['"name": "Pace 4 Shoe",', '"ratingValue": "4.8",'],
    req: '"offers.price": "120"',
    missing: 'offers.price',
  },
  {
    type: 'FAQPage',
    title: 'Pace 4 Fit & Care FAQ',
    url: 'example.com/pace-4-faq',
    snip: 'Common sizing and waterproofing answers.',
    lines: ['"mainEntity": [{', '  "name": "Waterproof?",'],
    req: '  "acceptedAnswer": "Yes"',
    missing: 'acceptedAnswer',
  },
  {
    type: 'BreadcrumbList',
    title: 'Trail Running Shoes',
    url: 'example.com/c/14/trail',
    snip: 'Compare traction across muddy singletrack.',
    lines: ['"itemListElement": [', '  { "pos": 1, "name": "Run" },'],
    req: '  { "pos": 2, "name": "Trail" }',
    missing: 'itemListElement[1]',
  },
];

add(
  'Structured Data|JSON-LD|Schema.org|schema markup',
  'Label page details so search engines show enhanced results',
  'Add JSON-LD schema markup for products, articles and FAQs',
  'Structured data uses a shared vocabulary such as Schema.org inside JSON-LD to describe entities on a page. When every required property validates, search engines can unlock rich result layouts.',
  'Does a missing required field disqualify the rich result? Emit valid JSON-LD matching visible page content and verify every required Schema.org property before shipping.',
  [P('Schema type', 'Article|Product|FAQ|Breadcrumb', 1), P('Validation', 'Valid JSON-LD|Missing field', 0)],
  (g, a, b) => {
    const s = schemas[a];
    const valid = b === 0;
    card(g, 10, 10, 188, 138, fade(blue, 0.5), '#121a2b');
    pill(g, 18, 18, 56, 17, 'JSON-LD', fade(blue, 0.22), blue, 9, fade(blue, 0.6));
    pill(g, 136, 18, 54, 17, valid ? 'Valid ✓' : '1 error', valid ? mint : pink, ink, 9);
    const code = [
      '{',
      '  "@context": "schema.org",',
      '  "@type": "' + s.type + '",',
      '  ' + s.lines[0],
      '  ' + s.lines[1],
    ];
    code.forEach((line, i) => {
      g.txt(line, 18, 50 + i * 14, i === 2 ? blue : muted, 9.5, 'left', 172, 'monospace');
    });
    g.r(15, 113, 178, 15, valid ? fade(mint, 0.14) : fade(pink, 0.22), 3);
    g.txt(
      valid ? '  ' + s.req : '  // missing ' + s.missing,
      18,
      120.5,
      valid ? mint : pink,
      9.5,
      'left',
      172,
      'monospace',
    );
    g.txt('}', 18, 135, muted, 9.5, 'left', 40, 'monospace');
    g.arrow(200, 79, 218, 79, valid ? mint : pink);
    card(g, 220, 10, 190, 138, fade(valid ? mint : pink, 0.55), '#19233a');
    pill(
      g,
      228,
      18,
      82,
      17,
      valid ? 'Rich eligible' : 'Not eligible',
      fade(valid ? mint : pink, 0.2),
      valid ? mint : pink,
      9,
      fade(valid ? mint : pink, 0.6),
    );
    g.txt(
      valid && a === 3 ? 'example.com › Run › Trail' : s.url,
      228,
      47,
      valid && a === 3 ? mint : muted,
      9.5,
      'left',
      174,
    );
    g.txt(s.title, 228, 62, blue, 12.5, 'left', 174);
    g.txt(s.snip, 228, 77, muted, 9.5, 'left', 174);
    if (valid) {
      g.r(228, 90, 174, 48, fade(mint, 0.1), 6, fade(mint, 0.45), 1);
      g.r(228, 90, 3.5, 48, mint, 2);
      if (a === 0) {
        g.txt('Article metadata', 238, 104, mint, 9.5, 'left', 156);
        g.txt('By M. Sato · May 14, 2026', 238, 120, white, 10.5, 'left', 156);
      } else if (a === 1) {
        stars(g, 243, 106, 4.8, 4.2, 10);
        g.txt('4.8 · $120', 292, 106, white, 10.5, 'left', 102);
        g.txt('In stock · Free returns', 238, 123, mint, 9.5, 'left', 156);
      } else if (a === 2) {
        g.txt('▸ Is it waterproof?', 238, 105, white, 10, 'left', 156);
        g.r(238, 114, 154, 0.8, fade(muted, 0.3));
        g.txt('▸ True to size?', 238, 124, white, 10, 'left', 156);
      } else {
        pill(g, 238, 104, 42, 18, 'Home', fade(blue, 0.2), blue, 9);
        g.txt('›', 286, 113, mint, 12);
        pill(g, 292, 104, 38, 18, 'Run', fade(blue, 0.2), blue, 9);
        g.txt('›', 336, 113, mint, 12);
        pill(g, 342, 104, 42, 18, 'Trail', fade(mint, 0.24), mint, 9);
      }
    } else {
      g.r(228, 94, 174, 42, fade(pink, 0.08), 6, fade(pink, 0.5), 1);
      g.txt('Plain blue link only', 315, 109, white, 10.5);
      g.txt('Add ' + s.missing, 315, 124, pink, 9.5, 'center', 162);
    }
    return s.type + ' · ' + (valid ? 'valid & rich eligible' : 'missing ' + s.missing);
  },
  {
    actions: [
      ['Next schema', (a) => [(a + 1) % 4]],
      [(_, b) => (b ? 'Restore field' : 'Drop field'), (a, b) => [a, 1 - b]],
    ],
    links: 'rich-snippets open-graph-tags breadcrumb-markup',
  },
);

add(
  'Open Graph Tags|OG tags|social share card|Twitter card',
  'Control the image, title and summary when a link is shared',
  'Make shared links show a crisp social preview card',
  'Open Graph meta tags supply the title, description, canonical URL and preview image that social feeds and chat apps render when someone pastes a link.',
  'Does a square image get cropped inside a wide share card? Populate og:title, og:description, og:url and a 1200×630 og:image so shared links render intact.',
  [P('OG tags', 'Complete|No og:image|Missing all', 0), P('Image ratio', '1.91:1 (1200×630)|Square (1:1)')],
  (g, a, b) => {
    card(g, 12, 10, 258, 138, fade(muted, 0.45), '#141d30', 10);
    g.d(29, 25, 8, blue);
    g.txt('@trailnotes · 2m', 43, 25, muted, 10, 'left', 140);
    g.r(190, 22, 68, 6, fade(muted, 0.25), 3);
    if (a === 0) {
      card(g, 22, 39, 238, 100, fade(b ? gold : mint, 0.55), '#1b2640', 8);
      clip(g, 23, 40, 236, 56, () => {
        if (b === 0) {
          landscape(g, 23, 40, 236, 56);
        } else {
          g.r(23, 40, 236, 56, '#101726');
          landscape(g, 105, 32, 72, 72);
          g.r(23, 40, 82, 56, fade('#0b1120', 0.45));
          g.r(177, 40, 82, 56, fade('#0b1120', 0.45));
          g.p(
            [
              [105, 42],
              [177, 42],
              [177, 94],
              [105, 94],
              [105, 42],
            ],
            gold,
            1.3,
            [4, 3],
          );
          pill(g, 192, 46, 60, 16, '1:1 crop', gold, ink, 8.5);
        }
      });
      g.txt('TRAILNOTES.IO', 31, 105, muted, 8, 'left', 120);
      g.txt('How to Pick Trail Shoes', 31, 117, white, 11, 'left', 220);
      g.txt('Grip, cushion & fit tested over 200 km.', 31, 129, muted, 9, 'left', 220);
    } else if (a === 1) {
      card(g, 22, 48, 238, 78, fade(gold, 0.5), '#1b2640', 8);
      const sw = b ? 54 : 74;
      const sh = b ? 54 : 40;
      const sy = 87 - sh / 2;
      g.r(31, sy, sw, sh, '#12192b', 6, fade(gold, 0.55), 1);
      g.txt('no image', 31 + sw / 2, 87, gold, 8.5, 'center', sw - 4);
      const tx = 31 + sw + 10;
      const tw = 248 - tx;
      g.txt('TRAILNOTES.IO', tx, 66, muted, 8, 'left', tw);
      g.txt('How to Pick Trail Shoes', tx, 81, white, 11, 'left', tw);
      g.txt('Grip, cushion & fit tested', tx, 95, muted, 9, 'left', tw);
      g.txt('over 200 km of ridges.', tx, 107, muted, 9, 'left', tw);
    } else {
      card(g, 22, 68, 238, 40, fade(pink, 0.55), '#161f33', 8);
      g.txt('https://trailnotes.io/p/482', 32, 83, blue, 10, 'left', 218, 'monospace');
      g.txt('Bare link · no preview tags found', 32, 97, pink, 9, 'left', 218);
    }
    card(g, 280, 10, 128, 138, fade(muted, 0.4), '#182136', 8);
    g.txt('Meta tags', 290, 24, white, 10.5, 'left', 108);
    const tags = [
      ['og:title', a < 2],
      ['og:description', a < 2],
      ['og:image', a === 0],
      ['og:url', a < 2],
    ];
    tags.forEach(([name, ok], i) => {
      const y = 44 + i * 19;
      g.d(294, y, 5.5, ok ? mint : pink);
      g.txt(ok ? '✓' : '×', 294, y + 0.5, ink, 8.5);
      g.txt(name, 305, y, ok ? white : muted, 9.5, 'left', 94, 'monospace');
    });
    g.r(290, 115, 108, 24, '#111829', 6, fade(muted, 0.3), 1);
    const rw = b ? 14 : 24;
    const rh = 13;
    g.r(298, 127 - rh / 2, rw, rh, fade(a === 0 ? (b ? gold : mint) : muted, 0.3), 2, a === 0 ? (b ? gold : mint) : muted, 1);
    g.txt(b ? '1:1' : '1.91:1', 330, 127, a === 0 ? (b ? gold : mint) : muted, 9.5, 'left', 62);
    return a === 0
      ? 'Complete OG · ' + (b ? '1:1 crops in wide card' : '1.91:1 fits 1200×630')
      : a === 1
        ? 'No og:image · text-only preview card'
        : 'Missing all OG tags · bare URL shared';
  },
  {
    actions: [
      ['Next tag state', (a) => [(a + 1) % 3]],
      ['Switch ratio', (a, b) => [a, 1 - b]],
    ],
    links: 'structured-data title-tag aspect-ratio',
  },
);

add(
  'Rich Snippets|rich results|enhanced SERP',
  'Expand a search listing with ratings, prices and links',
  'Show star ratings, price and FAQs right in search results',
  'Rich snippets are enhanced search listings that display extra structured details such as star ratings, pricing, stock status, sitelinks or FAQs directly inside the results page.',
  'How much vertical space does the enhanced listing claim? Expose accurate ratings, pricing and key answers in markup so the snippet earns attention without misleading searchers.',
  [P('Enhancement', 'Plain link|Rating + price|FAQ + sitelinks', 1), R('Rating', 3.0, 5.0, 4.8, '★', 0.2)],
  (g, a, b) => {
    const rating = b.toFixed(1);
    const cardH = [52, 70, 114][a];
    const share = [34, 48, 79][a];
    const rivals = [2, 1, 0][a];
    const tone = [muted, gold, mint][a];
    card(g, 12, 10, 282, 138, fade(muted, 0.45), '#111829', 10);
    clip(g, 14, 12, 278, 134, () => {
      card(g, 20, 18, 266, cardH, fade(a ? tone : blue, 0.65), '#1a2540', 8);
      g.txt('example.com/pace-4', 30, 30, muted, 9, 'left', 220);
      g.txt('Pace 4 Trail Running Shoe', 30, 43, blue, 12.5, 'left', 246);
      if (a >= 1) {
        stars(g, 35, 57, b, 4, 9.5);
        g.txt(rating + ' (412) · $120', 82, 57, white, 9.5, 'left', 110);
        g.txt('In stock', 168, 57, mint, 9.5, 'left', 80);
      }
      g.txt(
        'Lightweight 4 mm lugs built for muddy alpine singletrack.',
        30,
        a >= 1 ? 72 : 57,
        muted,
        9,
        'left',
        246,
      );
      if (a === 2) {
        g.r(30, 82, 246, 0.8, fade(muted, 0.25));
        g.txt('Sizing guide', 30, 92, blue, 9, 'left', 110);
        g.txt('Customer reviews', 152, 92, blue, 9, 'left', 118);
        g.txt('▾ Is Pace 4 waterproof?', 30, 107, white, 9, 'left', 246);
        g.txt('▾ What is the heel-to-toe drop?', 30, 120, white, 9, 'left', 246);
      }
      for (let i = 0; i < 2; i++) {
        const ry = 26 + cardH + i * 44;
        if (ry > 144) break;
        card(g, 20, ry, 266, 36, fade(muted, 0.22), '#151e33', 6);
        g.r(30, ry + 10, 118, 6, fade(blue, 0.3), 3);
        g.r(30, ry + 22, 194, 5, fade(muted, 0.25), 2.5);
      }
    });
    card(g, 304, 10, 104, 138, fade(muted, 0.4), '#182136', 8);
    g.txt('Visual share', 356, 23, muted, 9.5);
    g.r(322, 34, 68, 12, '#101726', 6);
    g.r(322, 34, (68 * share) / 100, 12, tone, 6);
    g.txt('~' + share + '%', 356, 61, tone, 17);
    g.txt('Rivals shown: ' + rivals, 356, 78, muted, 9);
    g.r(314, 92, 84, 46, '#111829', 6, fade(a ? gold : muted, 0.4), 1);
    g.txt(a ? 'Shown rating' : 'Rating hidden', 356, 104, a ? gold : muted, 8.5);
    stars(g, 338, 118, b, 3.6, 9);
    g.txt(rating + ' ★', 356, 130, a ? white : muted, 9.5);
    const label = ['Plain link', 'Rating + price', 'FAQ + sitelinks'][a];
    return label + ' · ' + rating + '★ · ~' + share + '% illustrative share';
  },
  {
    actions: [
      ['Next layout', (a) => [(a + 1) % 3]],
      ['4.8★ rating', (a) => [a, 4.8]],
    ],
    links: 'structured-data title-tag meta-description',
  },
);

add(
  'Breadcrumb Markup|BreadcrumbList|SERP breadcrumb',
  'Replace cryptic URLs in search results with a clean trail',
  'Show category hierarchy instead of query strings in Google',
  'BreadcrumbList markup tells search engines where a page sits inside your site hierarchy, turning noisy URL parameters into a readable trail directly above the result title.',
  'Can a searcher tell the section before clicking? Output BreadcrumbList JSON-LD matching the visible page trail with one clean label per level.',
  [R('Path depth', 2, 4, 3), P('Markup', 'Raw URL|BreadcrumbList', 1)],
  (g, a, b) => {
    const clean = b === 1;
    const crumbs = ['example.com', 'Running', 'Trail', 'Pace 4'].slice(0, a);
    const raw = {
      2: 'example.com/c/14?ref=nav',
      3: 'example.com/c/14/p?id=99&s=2',
      4: 'example.com/c/14/s/7/p?id=99&t...',
    }[a];
    card(g, 14, 12, 392, 86, fade(clean ? mint : gold, 0.55), '#19233a', 10);
    g.d(32, 36, 10, fade(blue, 0.25));
    g.txt('P', 32, 36.5, blue, 11);
    g.txt('PeakGear', 50, 29, white, 11, 'left', 140);
    pill(
      g,
      302,
      20,
      94,
      18,
      clean ? 'BreadcrumbList' : 'Raw URL',
      fade(clean ? mint : gold, 0.2),
      clean ? mint : gold,
      9,
      fade(clean ? mint : gold, 0.6),
    );
    if (clean) {
      g.txt(crumbs.join(' › '), 50, 44, mint, 10.5, 'left', 342);
    } else {
      g.txt(raw, 50, 44, gold, 10, 'left', 342, 'monospace');
    }
    g.txt('Pace 4 Trail Shoe · Waterproof Grip', 24, 65, blue, 14, 'left', 370);
    g.txt('Lightweight lugged outsole built for wet alpine singletrack and rock.', 24, 83, muted, 10, 'left', 370);
    card(g, 14, 108, 392, 40, fade(muted, 0.35), '#121a2b', 8);
    const nodes = clean ? ['Home', 'Running', 'Trail', 'Pace 4'].slice(0, a) : ['/', '/c/14', '/s/7', '?id=99'].slice(0, a);
    const pw = 66;
    const gap = 22;
    const totalW = a * pw + (a - 1) * gap;
    const startX = 210 - totalW / 2 - 22;
    nodes.forEach((node, i) => {
      const x = startX + i * (pw + gap);
      if (i) g.arrow(x - gap + 3, 128, x - 3, 128, clean ? mint : gold);
      pill(
        g,
        x,
        118,
        pw,
        20,
        node,
        fade(clean ? (i === a - 1 ? mint : blue) : gold, clean && i === a - 1 ? 0.26 : 0.14),
        clean ? (i === a - 1 ? mint : white) : gold,
        9.5,
        fade(clean ? mint : gold, 0.5),
      );
    });
    g.txt('Depth ' + a, 392, 128, muted, 10, 'right', 60);
    return (clean ? 'BreadcrumbList' : 'Raw URL') + ' · ' + a + ' levels shown in SERP';
  },
  {
    actions: [
      ['Toggle markup', (a, b) => [a, 1 - b]],
      ['Depth 4', (_, b) => [4, b]],
    ],
    links: 'breadcrumbs structured-data url-slug',
  },
);

add(
  'Image SEO|image alt and filenames|image optimization',
  'Help search engines read images without slowing the page',
  'Optimize image filenames, alt text, WebP size and dimensions',
  'Image SEO combines descriptive filenames and concise alt text with explicit width and height attributes plus modern formats like WebP so crawlers understand photos and layouts never jump.',
  'Are both meaning and layout space declared up front? Rename camera filenames, write specific alt text, serve compressed WebP and declare intrinsic dimensions.',
  [P('Metadata', 'IMG_4029.jpg (no alt)|Descriptive + alt', 1), P('Dimensions', 'Unsized (2.4 MB)|Width/height + WebP', 1)],
  (g, a, b) => {
    const metaOk = a === 1;
    const sizeOk = b === 1;
    const file = (metaOk ? 'trail-shoe-ridge' : 'IMG_4029') + (sizeOk ? '.webp' : '.jpg');
    card(g, 12, 10, 182, 138, fade(metaOk ? mint : pink, 0.45), '#182136', 8);
    pill(
      g,
      20,
      17,
      166,
      17,
      file,
      fade(metaOk ? mint : pink, 0.18),
      metaOk ? mint : pink,
      9,
      fade(metaOk ? mint : pink, 0.55),
    );
    clip(g, 22, 40, 162, 74, () => landscape(g, 22, 40, 162, 74));
    g.r(22, 40, 162, 74, null, 4, sizeOk ? mint : pink, 1.3);
    if (sizeOk) {
      pill(g, 69, 46, 68, 16, '800 × 400', '#111725cc', mint, 8.5, fade(mint, 0.6));
    } else {
      g.arrow(103, 50, 103, 72, pink);
      g.arrow(103, 104, 103, 82, pink);
      pill(g, 67, 69, 72, 16, 'no w / h', '#111725dd', pink, 8.5, fade(pink, 0.7));
    }
    pill(
      g,
      20,
      121,
      166,
      20,
      metaOk ? 'alt="Trail shoe on ridge"' : 'alt="" (missing)',
      '#111829',
      metaOk ? mint : pink,
      9,
      fade(metaOk ? mint : pink, 0.6),
    );
    card(g, 204, 10, 204, 138, fade(muted, 0.4), '#182136', 8);
    g.txt('File weight', 216, 25, muted, 10, 'left', 90);
    g.txt(sizeOk ? '95 KB · WebP' : '2400 KB · JPEG', 396, 25, sizeOk ? mint : pink, 10.5, 'right', 110);
    g.r(216, 36, 180, 14, '#101726', 6);
    g.r(216, 36, sizeOk ? 10 : 180, 14, sizeOk ? mint : pink, 6);
    g.txt('Crawler context', 216, 66, muted, 10, 'left', 100);
    pill(
      g,
      216,
      76,
      180,
      22,
      metaOk ? 'Subject clear · indexed' : 'Opaque filename · no alt',
      fade(metaOk ? mint : pink, 0.16),
      metaOk ? mint : pink,
      9.5,
      fade(metaOk ? mint : pink, 0.55),
    );
    pill(
      g,
      216,
      110,
      86,
      26,
      sizeOk ? 'LCP · Fast' : 'LCP · Slow',
      sizeOk ? mint : pink,
      ink,
      10,
    );
    pill(
      g,
      310,
      110,
      86,
      26,
      sizeOk ? 'CLS · Stable' : 'CLS · Shifts',
      sizeOk ? mint : pink,
      ink,
      10,
    );
    const kb = sizeOk ? '95 KB' : '2.4 MB';
    return (metaOk ? 'Descriptive + alt' : 'No alt') + ' · ' + kb + (sizeOk ? ' WebP' : ' unsized');
  },
  {
    actions: [
      ['Toggle metadata', (a, b) => [1 - a, b]],
      ['Toggle sizing/WebP', (a, b) => [a, 1 - b]],
    ],
    links: 'alternative-text largest-contentful-paint cumulative-layout-shift aspect-ratio',
  },
);

add(
  'Index Bloat|indexed low-value pages|index hygiene',
  'Keep thin tags and filter URLs from crowding your index',
  'Measure how many low-value URLs are bloating Google index',
  'Index bloat happens when low-value pages such as empty tag archives, internal search results or duplicate filter URLs fill your search index, diluting crawl focus and overall site quality.',
  'What share of indexed URLs carry no unique value? Consolidate duplicates or use noindex for pages that should stay out of search results. Keep them crawlable so the crawler can see noindex. A robots.txt block alone cannot remove an indexed URL.',
  [R('Core pages', 10, 50, 20, '', 5), R('Low-value URLs', 0, 120, 80, '', 10)],
  (g, core, low) => {
    const total = core + low;
    const bloat = Math.round((low / total) * 100);
    const tone = bloat <= 15 ? mint : bloat <= 45 ? gold : pink;
    g.txt('Search index (' + total + ' URLs)', 16, 22, white, 12, 'left', 220);
    pill(g, 294, 12, 110, 21, bloat + '% index bloat', tone, ink, 10);
    const barW = 388;
    const coreW = (core / total) * barW;
    g.r(16, 40, barW, 24, pink, 6);
    if (coreW > 0) g.r(16, 40, coreW, 24, mint, 6);
    if (coreW > 46) g.txt(core + ' core', 16 + coreW / 2, 52, ink, 10, 'center', coreW - 6);
    if (barW - coreW > 56) g.txt(low + ' low-value', 16 + coreW + (barW - coreW) / 2, 52, ink, 10, 'center', barW - coreW - 6);
    card(g, 16, 72, 388, 56, fade(muted, 0.35), '#121a2b', 8);
    const coreTiles = Math.round(core / 5);
    const totalTiles = Math.round(total / 5);
    const cols = 17;
    const cell = 18;
    const gap = 4;
    const ox = 210 - (cols * (cell + gap) - gap) / 2;
    for (let i = 0; i < totalTiles; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      g.r(ox + col * (cell + gap), 80 + row * (cell + gap), cell, cell, i < coreTiles ? mint : pink, 3);
    }
    g.r(18, 136, 10, 10, mint, 2);
    g.txt('Core: ' + core, 33, 141, white, 9.5, 'left', 70);
    g.r(108, 136, 10, 10, pink, 2);
    g.txt('Thin tags/filters: ' + low, 123, 141, white, 9.5, 'left', 130);
    g.txt('1 tile = 5 URLs', 402, 141, muted, 9, 'right', 96);
    return core + ' core · ' + low + ' low-value · ' + bloat + '% bloat';
  },
  {
    actions: [
      ['No bloat (0)', (a) => [a, 0]],
      ['Heavy bloat (120)', (a) => [a, 120]],
    ],
    links: 'crawl-budget noindex-directive faceted-navigation thin-content',
  },
);

add(
  'Pagination SEO|paginated series|rel prev next',
  'Keep every page of a paginated list crawlable and indexed',
  'Set canonical tags and links on page 2 and beyond',
  'Pagination SEO ensures crawlers can follow sequential archive pages and index each one independently instead of collapsing deeper items into page one or trapping them behind JavaScript buttons.',
  'Can a crawler reach and index page two without clicking a button? Link each page with a plain anchor href and point every paginated URL canonical to itself.',
  [P('Strategy', 'Self-canonical + links|Canonical all to p1|JS-only load more'), R('Page count', 2, 6, 4)],
  (g, a, n) => {
    const tone = [mint, pink, gold][a];
    const indexed = a === 0 ? n : 1;
    const label = ['Self-canonical + links', 'Canonical all to p1', 'JS-only load more'][a];
    g.txt(label, 16, 20, white, 11.5, 'left', 240);
    pill(g, 300, 11, 104, 19, indexed + ' / ' + n + (a === 2 ? ' crawled' : ' indexed'), tone, ink, 9.5);
    const gap = n >= 6 ? 12 : 18;
    const cw = Math.min(54, Math.floor((372 - (n - 1) * gap) / n));
    const totalW = n * cw + (n - 1) * gap;
    const sx = 210 - totalW / 2;
    const cy = 62;
    const ch = 58;
    for (let i = 0; i < n; i++) {
      const x = sx + i * (cw + gap);
      const cx = x + cw / 2;
      const kept = i === 0 || a === 0;
      const col = kept ? mint : a === 1 ? pink : gold;
      if (i > 0) {
        const px = x - gap;
        if (a === 2) {
          g.p(
            [
              [px + 1, cy + 28],
              [x - 1, cy + 28],
            ],
            gold,
            1.4,
            [3, 3],
          );
          g.txt('JS', px + gap / 2, cy + 19, gold, 8);
        } else {
          g.arrow(px + 1, cy + 28, x - 1, cy + 28, blue);
        }
      }
      if (a === 0 || (a === 2 && i === 0)) {
        arc(g, cx - 7, cy - 2, cx, cy - 20, cx + 7, cy - 2, mint, 1.4);
      } else if (a === 1 && i > 0) {
        const p1x = sx + cw / 2 + 4;
        const lift = 18 + i * 5;
        arc(g, cx, cy - 2, (cx + p1x) / 2, cy - lift, p1x, cy - 2, pink, 1.3);
      } else if (a === 2 && i > 0) {
        g.txt('?', cx, cy - 11, gold, 11);
      }
      card(g, x, cy, cw, ch, fade(col, 0.7), '#182136', 6);
      g.txt('p' + (i + 1), cx, cy + 13, white, 11.5);
      g.r(x + 8, cy + 24, cw - 16, 4, fade(muted, 0.35), 2);
      g.r(x + 8, cy + 32, cw - 22, 4, fade(muted, 0.25), 2);
      pill(g, x + 5, cy + 41, cw - 10, 12, kept ? 'OK' : a === 1 ? 'Drop' : 'Miss', col, ink, 8);
    }
    const note = [
      '<a href="?page=n"> + rel="canonical" to self',
      'Pages 2–' + n + ' canonicalized to p1 · deeper items dropped',
      'No <a href> links · pages 2–' + n + ' unreachable',
    ][a];
    pill(g, 16, 129, 388, 19, note, fade(tone, 0.14), tone, 9.5, fade(tone, 0.45));
    return indexed + ' of ' + n + ' pages ' + (a === 2 ? 'reachable' : 'indexed') + ' · ' + ['all kept', 'p2+ dropped', 'JS-trapped'][a];
  },
  {
    actions: [
      ['Next strategy', (a) => [(a + 1) % 3]],
      ['6 pages', (a) => [a, 6]],
    ],
    links: 'pagination canonical-url crawl-depth',
  },
);
