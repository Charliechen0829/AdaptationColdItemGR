'use strict';
const $ = (id) => document.getElementById(id);
const all = (s) => [...document.querySelectorAll(s)];
const num = (x, digits = 0) =>
  x.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });
const pct = (x, d = 1) => num(x * 100, d) + '%';
const en = new URLSearchParams(location.search).get('lang') !== 'zh';
const t = (zh, eng) => (en ? eng : zh);
if (en) {
  document.documentElement.lang = 'en';
  $('play').setAttribute('aria-label', 'Replay the illustrative ranking change');
  all('[data-en]').forEach((el) => (el.textContent = el.dataset.en));
  $('language').querySelector('span').textContent = '中文';
  $('language').setAttribute('aria-label', '切换到中文版');
  document.querySelector('.picture img').alt = 'Alpine Sunrise';
  $('prev').setAttribute('aria-label', 'Previous step');
  $('next').setAttribute('aria-label', 'Next step');
} else {
  document.title = '生成式推荐中的冷物品竞争 · ColdStart GR';
  document.querySelector('meta[name=description]').content =
    '冷物品如何进入推荐列表？通过交互实验了解生成式推荐中的束搜索、候选竞争与个性化。';
}
$('language').onclick = () => {
  const url = new URL(location.href);
  url.searchParams.set('lang', en ? 'zh' : 'en');
  const anchors = all('.hero,.primer,.basics,.findings,.chapter,.walk,.ranklab,.experiment,details,.bridge');
  const at = anchors.filter((el) => el.getBoundingClientRect().top < innerHeight * 0.4).at(-1) || anchors[0];
  const state = {
    anchor: anchors.indexOf(at),
    offset: at.getBoundingClientRect().top,
    step,
    round,
    scroll: scrollY,
    open: all('details').map((el) => el.open),
    values: all('.seg').map((el) => [el.id, el.querySelector('[aria-pressed=true]').dataset.key]),
  };
  try {
    sessionStorage.setItem('article-switch', JSON.stringify({ url: url.href, state }));
  } catch {}
  location.href = url.href;
};
function setMenu(open) {
  $('nav').classList.toggle('opened', open);
  $('menu').setAttribute('aria-expanded', open);
}
$('menu').onclick = () => setMenu(!$('nav').classList.contains('opened'));
document.addEventListener('click', (e) => {
  if (!e.target.closest('#menu')) setMenu(false);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false);
});
const dataUrl = URL.createObjectURL(
  new Blob([JSON.stringify(RESULTS, null, 2)], { type: 'application/json' }),
);
$('export').href = dataUrl;

function segment(id, options, initial, label, callback) {
  const el = $(id);
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', label);
  el.replaceChildren();
  for (const [value, text] of options) {
    const button = document.createElement('button');
    button.textContent = text;
    button.dataset.key = value;
    button.setAttribute('aria-pressed', value === initial);
    button.onclick = () => {
      for (const other of el.children) other.setAttribute('aria-pressed', button === other);
      callback(value);
    };
    el.append(button);
  }
}
function table(head, rows) {
  return (
    '<table><thead><tr>' +
    head.map((h) => '<th scope="col">' + h + '</th>').join('') +
    '</tr></thead><tbody>' +
    rows
      .map(
        (r) =>
          '<tr><th scope="row">' +
          r[0] +
          '</th>' +
          r
            .slice(1)
            .map((x) => '<td>' + x + '</td>')
            .join('') +
          '</tr>',
      )
      .join('') +
    '</tbody></table>'
  );
}
const videos = [
  { id: '2710', name: t('海岸落日', 'By the Sea'), img: 'coast', score: 0.31 },
  { id: '2713', name: t('雪山日出', 'Alpine Sunrise'), img: 'peak', score: 0.18, cold: true },
  { id: '2781', name: t('森林露营', 'Forest Camp'), img: 'forest', score: 0.24 },
  { id: '2780', name: t('湖边漫游', 'Lake Walk'), img: 'lake', score: 0.09, cold: true },
  { id: '3160', name: t('山野星空', 'Starry Sky'), img: 'night', score: 0.18, cold: true },
];
// Each item already has an ID. One possible completion is shown in the introduction.
function lookup(token) {
  const video = videos.find((v) => v.id === '271' + token);
  $('sid-match').innerHTML = '<img src="assets/' + video.img + '.svg" alt=""><b>' + video.name + '</b>';
}
segment(
  'last-token',
  [
    ['3', '3'],
    ['0', '0'],
  ],
  '3',
  t('选择第四位编号', 'Choose the fourth token'),
  lookup,
);
lookup('3');
$('replay').onclick = () => {
  const el = $('predict');
  el.classList.remove('running');
  void el.offsetWidth;
  el.classList.add('running');
};
const modes = [
  ['all', t('全部视频', 'All videos')],
  ['cold', t('仅冷视频', 'Cold only')],
];
const modeLabel = t('最后一步允许参与的视频', 'Eligible videos in the final round');
const thumb = (v) => '<span class="thumb ' + v.img + '"></span>';
function showRank(mode) {
  const cold = mode === 'cold';
  $('scene').classList.toggle('won', cold);
  [0, 2, 1, 3].forEach((idx, i) => {
    const rank = cold ? [2, 3, 0, 1][i] : i;
    const row = $('rank' + idx);
    row.style.setProperty('--place', rank);
    row.classList.toggle('off', rank >= (cold ? 2 : 3));
    row.setAttribute('aria-hidden', rank >= (cold ? 2 : 3));
    row.querySelector('.place').textContent = rank + 1;
  });
  $('verdict').innerHTML =
    '<b>' +
    t('示例', 'Illustration') +
    '</b> ' +
    (cold
      ? t(
          '分数仍是 0.18。只剩两条冷视频，雪山日出排到第 1。',
          'At the same score of 0.18, Alpine Sunrise ranks first among two cold videos.',
        )
      : t(
          '雪山日出排第 3，没进前两名。试试「仅冷视频」。',
          'Alpine Sunrise ranks third at 0.18. Select “Cold only” to exclude warm rivals.',
        ));
  const d =
    'M0 134H210C282 134 261 83 330 83S390 184 450 184' +
    (cold ? 'C515 184 482 51 540 51' : 'C500 184 493 213 540 213');
  for (const p of all('#trail,.flow')) p.setAttribute('d', d);
}
$('ranking').innerHTML = [0, 2, 1, 3]
  .map((idx) => {
    const v = videos[idx];
    return (
      '<div id="rank' +
      idx +
      '" class="rank ' +
      (idx === 1 ? 'target' : '') +
      '"><b class="place"></b>' +
      thumb(v) +
      '<strong>' +
      v.name +
      '</strong><span>' +
      v.score.toFixed(2) +
      '</span></div>'
    );
  })
  .join('');
let demoTimer;
function stopReplay() {
  clearTimeout(demoTimer);
  $('scene').classList.remove('playing');
}
$('play').onclick = () => {
  stopReplay();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) {
    $('hero-mode').children[$('scene').classList.contains('won') ? 0 : 1].click();
    return;
  }
  $('hero-mode').children[0].click();
  void $('scene').offsetWidth;
  $('scene').classList.add('playing');
  $('verdict').textContent = t(
    '逐位生成 2 · 7 · 1 · 3，在所有视频中排名第 3。',
    'Decoding 2 · 7 · 1 · 3. The target ranks third among all finalists.',
  );
  demoTimer = setTimeout(() => $('hero-mode').children[1].click(), 2700);
};
segment('hero-mode', modes, 'all', modeLabel, (m) => {
  stopReplay();
  showRank(m);
});
showRank('all');

// Prefix scores and leaves follow the worked example in Figure 1.
const phrases = [
  t('预先登记', 'Catalog'),
  t('第一位', 'First token'),
  t('第二位', 'Second token'),
  t('第三位', 'Third token'),
  t('第四位', 'Final token'),
];
const notes = [
  t('相同的前三位，指向一组相似的视频。', 'Matching first three tokens group similar videos.'),
  t('2 和 3 都留下，目标走的是 2。', 'Both paths survive. Our target starts with 2.'),
  t('2 · 7 仍然代表四条不同的视频。', 'Four videos still share the prefix 2 · 7.'),
  t('第三条路径出局，剩下两组视频。', 'The third path drops out. Two groups remain.'),
  t('四条视频争两个位置，目标排第 3。', 'Four videos compete for two slots. Our target ranks third.'),
];
let step = -1;
const stories = all('#narrative article');
stories.forEach((item, i) => (item.dataset.step = 'STEP 0' + i));
function codes(id, active) {
  return (
    '<span class="codes">' +
    Array.from(id, (n, i) => '<i class="' + (i < active ? 'lit' : '') + '">' + n + '</i>').join('') +
    '</span>'
  );
}
function renderDemo() {
  const last = step === 4;
  const rows = last ? [0, 2, 1, 3] : [0, 1, 2, 3, 4];
  const pathScores = [{}, { 2: 0.82, 3: 0.18 }, { 27: 0.82, 31: 0.18 }, { 271: 0.49, 278: 0.33, 316: 0.18 }];
  const groups = new Map();
  for (const idx of rows) {
    const id = videos[idx].id;
    const prefix = step === 0 ? id : id.slice(0, step);
    if (!groups.has(prefix)) groups.set(prefix, []);
    groups.get(prefix).push(idx);
  }
  let content = '';
  let rank = 0;
  for (const [prefix, ids] of groups) {
    const first = videos[ids[0]];
    const active = ids.includes(1);
    const dropped = step === 3 && prefix === '316';
    if (!dropped) rank++;
    const score = last ? first.score : pathScores[step][prefix];
    const mark =
      step === 0
        ? first.cold
          ? t('冷', 'Cold')
          : t('暖', 'Warm')
        : dropped
          ? t('出局', 'Out')
          : last
            ? '#' + rank
            : t('保留', 'Keep');
    const cls = dropped ? 'muted' : last && rank <= 2 ? 'kept' : '';
    content +=
      '<div class="group ' +
      cls +
      '">' +
      ids
        .map((idx) => {
          const v = videos[idx];
          return (
            '<div class="candidate ' +
            (idx === 1 ? 'marked' : '') +
            '">' +
            thumb(v) +
            '<b>' +
            v.name +
            '</b>' +
            codes(v.id, step || 4) +
            '</div>'
          );
        })
        .join('') +
      '<div class="score ' +
      (active ? 'chosen' : '') +
      '">' +
      (score ? score.toFixed(2) : '') +
      '<small>' +
      mark +
      '</small></div></div>';
  }
  $('demo').innerHTML =
    '<div class="demo-hint"><b>' +
    phrases[step] +
    '</b><span>' +
    (step ? t('路径得分', 'Path score') : t('语义编号 SID', 'Semantic ID')) +
    '</span></div><div class="rows">' +
    content +
    '</div><div class="demo-end">' +
    '<p aria-live="polite">' +
    notes[step] +
    '</p>' +
    (last
      ? '<a class="try-link" href="#ranklab">' + t('换一批对手试试 ↓', 'Change the final round ↓') + '</a>'
      : '') +
    '</div>';
  $('prev').disabled = step === 0;
  $('next').disabled = last;
  stories.forEach((el, i) => {
    el.classList.toggle('current', i === step);
    $('step-dots').children[i].setAttribute('aria-pressed', i === step);
  });
}
const compact = matchMedia('(max-width: 820px), (max-height: 690px)');
function setStep(n) {
  if (step === n || n < 0 || n >= stories.length) return;
  step = n;
  renderDemo();
}
function seek(n) {
  if (n < 0 || n >= stories.length) return;
  setStep(n);
  if (!compact.matches) stories[n].scrollIntoView({ block: 'center', behavior: 'instant' });
  else {
    const card = document.querySelector('.demo').getBoundingClientRect();
    const text = stories[n].getBoundingClientRect();
    window.scrollBy({ top: Math.max(text.top - 78, card.bottom - innerHeight + 15), behavior: 'instant' });
  }
}
$('step-dots').innerHTML = phrases
  .map((s, i) => '<button aria-label="' + s + '">' + i + '</button>')
  .join('');
[...$('step-dots').children].forEach((b, i) => (b.onclick = () => seek(i)));
$('prev').onclick = () => seek(step - 1);
$('next').onclick = () => seek(step + 1);
setStep(0);

const [absent, supported] = RESULTS.support;
$('support').innerHTML =
  table(
    [
      t('三位前缀', 'Prefix'),
      t('存活率', 'Survival'),
      t('存活后命中', 'Hit if retained'),
      t('总命中率', 'Hit rate'),
    ],
    [supported, absent].map((r, i) => [
      i ? t('未见过', 'Unseen') : t('见过', 'Seen'),
      pct(r.surviving / r.requests, 3),
      pct(r.joint / r.surviving, 2),
      pct(r.joint / r.requests, 3),
    ]),
  ) +
  '<p class="small">' +
  t(
    '前缀是否见过，取决于是否有训练目标与它共享前三位编号。两组各有 65,970 和 105,299 条请求。',
    'A prefix is seen if a training target shared its first three tokens. Seen: 65,970 requests. Unseen: 105,299.',
  ) +
  '</p>';

const explanations = {
  all: t(
    '从 417 次到 3,095 次，一共多了 2,678 次。随机去掉同样多的对手，平均就能多命中 2,411.44 次。',
    'Hits rise from 417 to 3,095. Of those 2,678 extra hits, we’d expect 2,411.44 just from removing the same number of rivals at random.',
  ),
  larger: t(
    '冷候选仍然多于位置时，换掉哪些对手就更重要了。',
    'With more than 20 cold candidates, which rivals remain matters more. The share falls from 90.0% to 59.4%.',
  ),
  fits: t(
    '只要目标走到最后一步，留下的冷视频就都能入选。',
    'If the target survives, every remaining cold video fits.',
  ),
  neutral: t(
    '把同组视频的需求权重设成一样后，候选变少仍能复现大部分增益。',
    'Here we share evidence equally among items with the same three-token prefix. Matching candidate counts still recovers most of the gain.',
  ),
};
function countChart(key) {
  const r = RESULTS.cohorts[key];
  $('count-info').textContent =
    'KuaiRec   /   FET   /   ' +
    t('束宽 50', 'Width 50') +
    '   /   Top 20   ·   ' +
    num(r.requests) +
    t(' 条冷请求', ' cold requests');
  const share = (r.matched - r.joint) / (r.terminal - r.joint);
  const raw = [r.joint, r.matched, r.terminal];
  $('counts').innerHTML = [
    t('冷暖一起排', 'All candidates'),
    t('随机保留等量候选', 'Count matched'),
    t('最后只留冷视频', 'Cold final step'),
  ]
    .map(
      (label, i) =>
        '<div class="bar"><div><span>' +
        label +
        '</span><b>' +
        num(raw[i], i === 1 ? 2 : 0) +
        '</b></div><div class="rail"><i style="--size:' +
        pct(raw[i] / r.terminal, 3) +
        '"></i></div></div>',
    )
    .join('');
  $('share').innerHTML =
    '<div class="big">' +
    pct(share) +
    '</div><b>' +
    t('的增益可由等量抽样复现', 'of the gain recovered') +
    '</b><p>' +
    explanations[key] +
    '</p>';
  $('equation').textContent =
    t('增益复现比例', 'Matched share') +
    ' = (' +
    num(r.matched, 2) +
    ' − ' +
    num(r.joint) +
    ') / (' +
    num(r.terminal) +
    ' − ' +
    num(r.joint) +
    ') = ' +
    pct(share);
}
segment(
  'cohort',
  [
    ['all', t('全部', 'All')],
    ['fits', t('最多 20 个', '≤20 cold')],
    ['larger', t('超过 20 个', '>20 cold')],
    ['neutral', t('等权对照', 'Equal weights')],
  ],
  'all',
  t('按冷候选数分组或切换对照', 'Cold candidate count or weighting'),
  countChart,
);
countChart('all');

let cutoff = 20,
  width = 50;
const models = ['fet', 'liger'];
const names = ['FET', 'LIGER'];
const widths = [50, 100, 200];
const series = (m, w) => RESULTS.beams[m][w][cutoff];
function beamChart() {
  const xs = [88, 282, 476];
  const y = (v) => 239 - v * 182;
  let svg =
    '<svg viewBox="0 0 540 290" aria-hidden="true"><rect x="' +
    (xs[widths.indexOf(width)] - 38) +
    '" y="12" width="76" height="245" rx="12" fill="#f0f3f8"/>';
  for (const tick of [0, 0.25, 0.5, 0.75, 1])
    svg +=
      '<path class="grid" d="M53 ' +
      y(tick) +
      'H527"/><text class="axis" x="41" y="' +
      (y(tick) + 5) +
      '" text-anchor="end">' +
      tick * 100 +
      '%</text>';
  for (const [i, w] of widths.entries())
    svg +=
      '<text class="axis" x="' +
      xs[i] +
      '" y="279" text-anchor="middle" font-weight="' +
      (w === width ? 800 : 500) +
      '">' +
      w +
      '</text>';
  const points = [];
  models.forEach((m, j) => {
    const ys = widths.map((w) => y(series(m, w).fraction));
    svg += '<path class="plot s' + j + '" d="M' + xs.map((x, i) => x + ' ' + ys[i]).join(' L') + '"/>';
    ys.forEach((v, i) => {
      const same = Math.abs(v - y(series(models[1 - j], widths[i]).fraction)) < 0.05;
      const up = same ? j === 1 : v <= y(series(models[1 - j], widths[i]).fraction);
      const label = pct(series(m, widths[i]).fraction);
      points.push(
        '<g class="dot s' +
          j +
          '"><circle cx="' +
          xs[i] +
          '" cy="' +
          v +
          '" r="' +
          (width === widths[i] ? 7 : 5) +
          '"/><text x="' +
          xs[i] +
          '" y="' +
          (v + (up ? -16 : 28)) +
          '" text-anchor="middle">' +
          label +
          '</text></g>',
      );
    });
  });
  $('linechart').innerHTML = svg + points.join('') + '</svg>';
  const rows = models.map((m, j) => {
    const r = series(m, width);
    return [names[j], num(r.surviving), r.terminal, pct(r.fraction)];
  });
  $('beam-numbers').innerHTML = table(
    [t('模型', 'Model'), t('存活', 'Survivors'), t('末层限冷命中', 'Cold hits'), t('比例', 'Share')],
    rows,
  );
  $('beam-note').textContent = {
    10: t(
      '只给 10 个位置时，FET 的等量抽样比例随束宽上升。列表长度也会改变结论。',
      'With ten slots, the matched share rises with beam width for FET. The cutoff matters.',
    ),
    20: t(
      '束宽从 100 到 200，LIGER 存活的目标从 112 增至 148，最后只留冷视频时的命中却从 82 降到 52。更多对手也进了最后一轮。',
      'Look at LIGER as the beam widens from 100 to 200. More targets reach the last step (148 versus 112), but so do more rivals. Even when only cold videos compete there, hits fall from 82 to 52.',
    ),
    50: t(
      '50 个位置足以装下不少请求的冷候选。比例取一位小数，100.0% 包括四舍五入后的结果。',
      'Fifty slots fit all cold candidates on many requests. Shares are rounded to one decimal, including values displayed as 100.0%.',
    ),
  }[cutoff];
  const more = [];
  for (const [j, m] of models.entries())
    for (const w of [...widths, ...(j ? [] : ['exact'])]) {
      const r = series(m, w);
      more.push([
        names[j] + ' ' + (w === 'exact' ? t('穷举', 'exact') : w),
        r.joint,
        num(r.matched, 2),
        r.terminal,
        r.prefix_only ?? '—',
        r.both ?? '—',
        pct(r.fraction),
      ]);
    }
  $('beam-table').innerHTML =
    '<p>' +
    t(
      '每种限制只改变候选资格，打分不变。穷举直接给全目录打分，没有前三步的筛选。',
      'Scores stay fixed when eligibility changes. Exact ranking scores every item without prefix pruning.',
    ) +
    '</p><div class="table-scroll" tabindex="0">' +
    table(
      [
        'Top ' + cutoff,
        t('联合', 'Joint'),
        t('等量期望', 'Matched'),
        t('只限末层', 'Final only'),
        t('只限前缀', 'Prefix only'),
        t('全程限冷', 'Both'),
        t('复现比例', 'Share'),
      ],
      more,
    ) +
    '</div>';
}
segment(
  'beam',
  widths.map((w) => [w, w]),
  width,
  t('束宽', 'Width'),
  (w) => {
    width = w;
    beamChart();
  },
);
segment(
  'cutoff',
  [10, 20, 50].map((k) => [k, 'Top ' + k]),
  cutoff,
  t('列表长度', 'List length'),
  (k) => {
    cutoff = k;
    beamChart();
  },
);
$('linechart').onclick = (e) => {
  const box = $('linechart').getBoundingClientRect();
  const x = (e.clientX - box.left) / box.width;
  $('beam').children[x < 0.344 ? 0 : x < 0.702 ? 1 : 2].click();
};
beamChart();

const domains = [
  ['beauty', 'Beauty'],
  ['video', 'Video Games'],
  ['kuai', 'KuaiRec'],
];
let domain = 'kuai',
  round = -1;
function exchange() {
  const r = RESULTS.pairing[domain];
  const bin = { beauty: 1, video: 2, kuai: 15 }[domain];
  const low = Math.floor(Math.min(...r.draws, r.own) / bin) * bin;
  const high = Math.ceil(Math.max(...r.draws, r.own) / bin) * bin + bin;
  const bins = Array.from({ length: Math.round((high - low) / bin) }, () => 0);
  for (const h of r.draws) bins[Math.floor((h - low) / bin)]++;
  const x = (v) => 28 + (495 * (v - low + 0.5 * bin)) / (high - low);
  const bottom = 203,
    size = 495 / bins.length;
  const max = Math.max(...bins);
  let svg =
    '<svg viewBox="0 0 550 251" role="img" aria-label="' +
    t('200 轮列表交换的命中分布', 'Hits in 200 reassignments') +
    '">';
  for (const f of [0, 0.5, 1]) svg += '<path class="grid" d="M28 ' + (bottom - f * 134) + 'H523"/>';
  bins.forEach((v, i) => {
    const b = low + bin * i;
    const h = (134 * v) / max;
    const lit = round >= 0 && Math.floor((r.draws[round] - low) / bin) === i;
    svg +=
      '<rect x="' +
      (x(b) - size / 2 + 0.8) +
      '" y="' +
      (bottom - h) +
      '" rx="1.7" width="' +
      (size - 1.6) +
      '" height="' +
      h +
      '" fill="' +
      (lit ? '#08806f' : '#97adea') +
      '"><title>' +
      b +
      (bin === 1 ? '' : '–' + (b + bin - 1)) +
      ' · ' +
      v +
      t(' 轮', ' trials') +
      '</title></rect>';
  });
  for (const [i, v] of [r.expected, r.own].entries()) {
    const c = i ? '#dc4b22' : '#344eac';
    svg +=
      '<path stroke="' +
      c +
      '" stroke-width="2.8" ' +
      (i ? 'stroke-dasharray="6 4"' : '') +
      ' d="M' +
      x(v) +
      ' 44V203"/><text x="' +
      Math.max(39, Math.min(512, x(v))) +
      '" y="31" fill="' +
      c +
      '" font-weight="bold" text-anchor="middle">' +
      num(v, i ? 0 : 2) +
      '</text>';
  }
  const ticks = Array.from({ length: 5 }, (_, i) => Math.round(low + ((high - low - bin) * i) / 4));
  for (const v of ticks)
    svg += '<text class="axis" x="' + x(v) + '" y="232" text-anchor="middle">' + num(v) + '</text>';
  $('histogram').innerHTML = svg + '</svg>';
  $('hist-key').innerHTML =
    '<span>' +
    t('交换后期望', 'Expected after swap') +
    '</span><span>' +
    t('原列表命中', 'Original hits') +
    '</span>';
  const gap = ((r.own - r.expected) / r.requests) * 100;
  $('pair-result').innerHTML =
    '<div class="big">' +
    num(r.own) +
    '<i>→</i>' +
    num(r.expected, 2) +
    '</div><p>' +
    t('原用户命中 → 交换后期望', 'Original hits → expected hits') +
    '</p><b>' +
    t('原配对优势 ', 'Original advantage ') +
    num(gap, 3) +
    t(' 个百分点', ' pp') +
    '</b>';
  $('draw').textContent =
    round < 0
      ? t('可逐轮查看 200 次交换结果。', 'Step through 200 recorded shuffles.')
      : t(
          '第 ' + (round + 1) + ' / 200 轮，命中 ' + num(r.draws[round]) + ' 次。',
          'Round ' + (round + 1) + ' / 200 · ' + num(r.draws[round]) + ' hits.',
        );
  const range = r.ci_pp.map((v) => num(v, 3)).join(', ');
  $('pair-note').textContent =
    (domain === 'kuai'
      ? t('换人后，总命中变化很小。', 'Swapping recipients barely changes the total.')
      : t('原列表交给其他用户后，命中大幅减少。', 'Reassignment sharply reduces hits.')) +
    t(
      ' 柱高表示 200 轮中落入各命中区间的次数。',
      ' Bars count shuffles in each hit range across 200 trials.',
    ) +
    ' ' +
    num(r.requests) +
    t(' 条冷请求，原配对优势的 95% 区间为 ', ' cold requests. 95% interval for the advantage: ') +
    '[' +
    range +
    ']' +
    t(' 个百分点。', ' pp.');
}
segment('domain', domains, domain, t('数据集', 'Dataset'), (d) => {
  domain = d;
  round = -1;
  exchange();
});
$('shuffle').onclick = () => {
  round = (round + 1) % RESULTS.pairing[domain].draws.length;
  exchange();
};
exchange();
function quota(n) {
  const r = RESULTS.slots[n];
  $('slot-out').innerHTML =
    '<div class="seats" role="img" aria-label="' +
    n +
    ' / 20">' +
    Array.from({ length: 20 }, (_, i) => '<i class="' + (i < 20 - n ? '' : 'reserved') + '"></i>').join('') +
    '</div>' +
    table(
      [
        t('策略', 'Strategy'),
        t('暖命中', 'Warm hits'),
        t('冷命中', 'Cold hits'),
        t('冷视频种数', 'Distinct cold'),
      ],
      ['fixed', 'static'].map((m, i) => [
        i ? t('固定列表', 'Static') : t('按历史生成', 'Generated'),
        num(r[m].warm),
        num(r[m].cold),
        num(r[m].items),
      ]),
    );
}
segment(
  'slots',
  [1, 2, 5, 10, 20].map((n) => [n, n]),
  2,
  t('预留位置', 'Cold slots'),
  quota,
);
quota(2);
$('datasets').innerHTML = table(
  [
    t('数据集', 'Dataset'),
    t('训练截点', 'Cutoff'),
    t('冷请求', 'Cold requests'),
    t('冷目标数', 'Cold items'),
  ],
  domains.map(([key, name], i) => [
    name,
    ['2013-12-27', '2021-08-11', '2020-08-15'][i],
    num(RESULTS.pairing[key].requests),
    ['544', '2,183', '810'][i],
  ]),
);

const links = all('#nav a');
let scheduled = false;
function onScroll() {
  scheduled = false;
  $('read').style.transform =
    'scaleX(' + scrollY / (document.documentElement.scrollHeight - innerHeight) + ')';
  const active =
    scrollY + innerHeight >= document.body.scrollHeight - 5
      ? links.at(-1)
      : links.filter((l) => $(l.hash.slice(1)).getBoundingClientRect().top <= innerHeight * 0.41).at(-1);
  links.forEach((l) => l.classList.toggle('here', l === active));
  if (!compact.matches) {
    let closest = 0,
      best = Infinity;
    stories.forEach((el, i) => {
      const r = el.getBoundingClientRect();
      const d = Math.abs(r.top + r.height / 2 - innerHeight * 0.5);
      if (d < best) {
        closest = i;
        best = d;
      }
    });
    setStep(closest);
  }
}
function schedule() {
  if (!scheduled) requestAnimationFrame(onScroll);
  scheduled = true;
}
window.addEventListener('scroll', schedule, { passive: true });
window.addEventListener('resize', schedule);
onScroll();

function restoreLanguageState() {
  let saved;
  try {
    saved = JSON.parse(sessionStorage.getItem('article-switch'));
    sessionStorage.removeItem('article-switch');
  } catch {
    return;
  }
  if (saved?.url !== location.href) return;
  const s = saved.state;
  history.scrollRestoration = 'manual';
  for (const [id, value] of s.values) {
    const button = [...$(id).children].find((b) => b.dataset.key === value);
    button?.click();
  }
  if (s.step === step) renderDemo();
  else setStep(s.step);
  round = s.round;
  exchange();
  all('details').forEach((el, i) => (el.open = s.open[i]));
  window.addEventListener('load', async () => {
    await document.fonts.ready;
    requestAnimationFrame(() => {
      const a = all('.hero,.primer,.basics,.findings,.chapter,.walk,.ranklab,.experiment,details,.bridge')[
        s.anchor
      ];
      let top = s.scroll < 5 ? 0 : a.getBoundingClientRect().top + scrollY - s.offset;
      if (a.classList.contains('walk') && s.offset < 0 && !compact.matches) {
        const text = stories[s.step].getBoundingClientRect();
        top = scrollY + text.top + text.height / 2 - innerHeight / 2;
      }
      window.scrollTo({ top, behavior: 'instant' });
      history.scrollRestoration = 'auto';
    });
  });
}
restoreLanguageState();
