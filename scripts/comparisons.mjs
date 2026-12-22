import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../docs/', import.meta.url));
const data = JSON.parse(await readFile(join(dir, 'evidence.json'), 'utf8'));
const [control, ...skills] = data.variants;
const home = 'https://innosquadcorp.github.io/skill-replay/';
const repo = 'https://github.com/InnoSquadCorp/skill-replay';
const experiment = repo + '/tree/main/experiments/design-10';
const modes = Object.keys(data.viewports);
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const name = d => d.label + (d.classic ? ' · Classic' : '');
const pad = i => String(i).padStart(2, '0');
const score = s => Object.values(s.checks).filter(Boolean).length + '/' + Object.keys(s.checks).length;
const route = (lang, d) => (lang === 'ko' ? 'ko/' : '') + 'compare/' + (d ? d.id + '/' : '');
const files = new Map();
const sitemap = [home, home + 'pr/', home + 'submit/', home + 'agents/'];

// Describe this retained sample, not a skill's typical behavior.
const notes = {
  'frontend-design': [
    'A blue button sits below a two-line headline. In landscape its center fits by just two pixels, so a click can pass while the label is cut off.',
    '두 줄짜리 제목 아래에 파란 버튼이 있습니다. 가로 화면에서 버튼 중심은 화면 끝에서 2px 위에 있어 클릭이 성공해도 문구가 잘립니다.'],
  'design-taste-frontend': [
    'The green button puts “0:12” beside the action. The control keeps the duration in the video player. Compare how quickly you can spot the time on mobile.',
    '연두색 재생 버튼 안에 ‘0:12’가 들어갑니다. 대조군은 영상 플레이어에 길이를 표시합니다. 모바일에서 어느 쪽의 시간이 먼저 눈에 들어오는지 살펴보세요.'],
  'emil-design-eng': [
    'The headline wraps onto three lines on desktop. Pink type and a matching button repeat the emphasis on the dark background.',
    '데스크톱에서 제목이 세 줄로 끊깁니다. 어두운 배경 위에 제목의 강조 문구와 재생 버튼이 같은 분홍색으로 보입니다.'],
  'ui-ux-pro-max': [
    'The final line of the serif headline is italic. A violet button and a pale evidence panel separate the action from the figures below.',
    '세리프 제목의 마지막 줄에 기울임꼴을 썼습니다. 보라색 버튼 아래로 연한 보라색 근거 영역이 이어집니다.'],
  impeccable: [
    'Warm paper tones, an italic accent and a red button give the page an editorial feel. The duration is inside the button.',
    '종이색 바탕에 기울인 제목과 붉은 버튼을 조합했습니다. 영상 길이는 재생 버튼 안에서 바로 확인할 수 있습니다.'],
  'high-end-visual-design': [
    'The headline uses a tall stack of short lines. On desktop it pushes the watch button lower than in any of the other ten samples.',
    '제목을 짧게 여러 줄로 나눴습니다. 이 실험의 데스크톱 화면 11개 중 재생 버튼의 아래쪽 끝이 가장 낮습니다.'],
  'minimalist-ui': [
    'A black button sits below the two-line serif headline. The duration sits beside the button, separate from the label.',
    '두 줄짜리 세리프 제목 아래에 검은 버튼이 있습니다. 영상 길이를 버튼 오른쪽에 따로 배치했습니다.'],
  'industrial-brutalist-ui': [
    'All-caps type, a red rectangular action and heavy rules frame the page. In short landscape the title fits but the button starts well below the fold.',
    '대문자 제목과 붉은 직사각형 버튼, 굵은 구분선이 눈에 들어옵니다. 짧은 가로 화면에서는 제목이 보여도 버튼은 스크롤해야 나타납니다.'],
  'apple-design': [
    'The headline uses heavy black type and a dark red second line. Compare the space between the text and the orange play button at each width.',
    '굵은 검은 제목과 짙은 빨간색 두 번째 줄을 썼습니다. 화면 크기별로 본문과 주황색 재생 버튼 사이의 간격을 비교해 보세요.'],
  hallmark: [
    'The blue action is fully visible in portrait. In short landscape only the first two pixels of the button reach the initial viewport.',
    '세로 화면에서는 파란 버튼 전체가 보입니다. 짧은 가로 화면에서는 버튼 위쪽 2px만 첫 화면 안에 들어옵니다.'],
};

function render(lang, d) {
  const ko = lang === 'ko';
  const t = (en, kr) => ko ? kr : en;
  const other = t('ko', 'en');
  const path = route(lang, d);
  const root = '../'.repeat(path.split('/').length - 1);
  const url = home + path;
  const index = root + route(lang);
  const noSkill = t('No skill', '스킬 미적용');
  const headline = d ? name(d) + ' vs ' + noSkill : t('10 design skills, one brief', '디자인 스킬 10개, 같은 과제');
  const title = d ? t(headline + ' in Codex', 'Codex 디자인 비교 · ' + headline) :
    t('Compare 10 Codex design skills', 'Codex 디자인 스킬 10개 비교');
  const intro = d ? t(...notes[d.id]) : t(
    'How much changes when you add a SKILL.md? Compare each Codex page with the same plain prompt at three screen sizes.',
    'SKILL.md를 한 장 추가하면 얼마나 달라질까요? 같은 프롬프트로 만든 대조군과 각 스킬의 화면을 세 가지 크기로 비교해 보세요.');
  const description = (d ? name(d) + ' · ' : '') + intro;
  const num = skills.indexOf(d) + 1;
  const image = item => root + 'shots/' + item.id;
  const target = item => index + item.id + '/';
  const modeName = k => ({desktop:t('Desktop','데스크톱'),mobile:t('Mobile','모바일'),landscape:t('Landscape','가로 화면')})[k];
  const size = k => data.viewports[k].join(' × ');
  const draw = d ? '#' + [num, ...data.variants.map((_, i) => i).filter(i => i !== num)]
    .map(i => i.toString(16)).join('') : '';
  const itemLink = (item, i) => `<a class="sample" href="${target(item)}">
    <img loading="${i < 2 ? 'eager' : 'lazy'}" width="1280" height="800" src="${image(item)}-desktop.png" alt="">
    <span><b>${pad(i + 1)}</b>${esc(name(item))} <i aria-hidden="true">↗</i></span></a>`;
  const frame = (item, mode) => {
    const label = item === control ? noSkill : name(item);
    const src = image(item) + '-' + mode + '.png';
    const screen = item.screens[mode];
    const [w,h] = data.viewports[mode];
    return `<figure><figcaption>${esc(label)} <small>${score(screen)} ${t('checks','검사 통과')}</small></figcaption>
      <a href="${src}" target="_blank" rel="noopener"><img width="${w}" height="${h}" src="${src}" alt="${esc(label)} · ${size(mode)} · ${esc(screen.observed.headline.text)}"></a></figure>`;
  };
  const tableRow = k => {
    const bounds = item => {
      const {top,bottom} = item.screens[k].observed.watch;
      return `<td>${top}–${bottom}<small>${bottom <= data.viewports[k][1] ? t('Fully visible','전체 노출') :
        top < data.viewports[k][1] ? t('Partly visible','일부 노출') : t('Below fold','화면 아래')}</small></td>`;
    };
    return `<tr><th scope="row">${modeName(k)}<small>${size(k)}</small></th>${bounds(d)}${bounds(control)}</tr>`;
  };
  const diff = d && d.screens.mobile.observed.watch.bottom - control.screens.mobile.observed.watch.bottom;
  const detail = () => `<section class="viewer" aria-label="${t('Screenshot comparison','화면 비교')}">
    ${modes.map((mode,i) => `<input type="radio" name="size" id="${mode}" ${i ? '' : 'checked'}><label for="${mode}">${modeName(mode)}</label>`).join('\n')}
    ${modes.map(mode => `<div class="pair ${mode}">${frame(d,mode)}${frame(control,mode)}</div>`).join('\n')}
  </section>
  <section class="numbers"><div>
    <h2>${t('Where is the watch button?', '재생 버튼은 어디에 있을까요?')}</h2>
    <p>${t(`On mobile, the bottom of the button is ${Math.abs(diff)} px ${diff > 0 ? 'lower' : 'higher'} than in the control. Both links worked after scrolling in landscape.`,
      `모바일 세로 화면에서 버튼 하단이 대조군보다 ${Math.abs(diff)}px ${diff > 0 ? '아래' : '위'}에 있습니다. 가로 화면에서는 스크롤 후 두 링크 모두 작동했습니다.`)}</p>
    <p>${t('Each interval runs from the top to the bottom of the button in CSS pixels, measured before clicking.', '숫자는 클릭 전 화면 맨 위에서 버튼 위쪽과 아래쪽까지의 거리입니다. 단위는 CSS 픽셀입니다.')}</p>
    <a class="pill" href="${root}${draw}">${t('Start with this pair', '이 조합으로 시작하기')} →</a>
  </div>
  <table><thead><tr><th scope="col">${t('Viewport','화면 크기')}</th><th scope="col">${esc(name(d))}</th><th scope="col">${noSkill}</th></tr></thead>
  <tbody>${modes.map(tableRow).join('\n')}</tbody></table></section>
  <div class="refs"><a href="https://github.com/${d.repo}/blob/${d.revision}/${d.file}">${t('Read the pinned SKILL.md','사용한 SKILL.md 보기')} ↗</a>
  <a href="${experiment}/outputs/${d.id}.html">${t('Original HTML','원본 HTML')} ↗</a>
  <a href="${target(skills[num % skills.length])}">${t('Next','다음')} · ${esc(name(skills[num % skills.length]))} →</a></div>`;
  const schema = { '@context': 'https://schema.org', '@type': d ? 'WebPage' : 'CollectionPage', name: title, url,
    description, inLanguage: lang, image: d ? home+'shots/'+d.id+'-desktop.png' : home+'preview.png' };
  if (!d) schema.mainEntity = { '@type': 'ItemList', itemListElement: skills.map((s,i) => ({
    '@type': 'ListItem', position: i+1, name: name(s), url: home+route(lang,s),
  })) };
  return `<!doctype html>
<!-- Generated from the recorded study by scripts/comparisons.mjs. -->
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)} | Skill Replay</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${['en','ko','x-default'].map(l => `<link rel="alternate" hreflang="${l}" href="${home + route(l,d)}">`).join('\n')}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)} | Skill Replay">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${schema.image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${root}mark.svg">
<link rel="stylesheet" href="${root}compare.css">
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<','\\u003c')}</script>
</head>
<body>
<header><a class="brand" href="${root}"><img src="${root}mark.svg" width="34" height="23" alt="">Skill Replay</a>
<nav><a lang="${other}" href="${root+route(other,d)}">${t('한국어','English')}</a>
<a class="pill" href="${root}">${t('Play blind','블라인드 테스트')} ↗</a></nav></header>
<main>
<div class="kicker">${d ? `<a href="${index}">← ${t('All comparisons','전체 비교')}</a> <span>${pad(num)} / 10</span>` : t('Codex · Design study','Codex · 디자인 실험')}</div>
<h1>${d ? esc(name(d)) + ' <span>vs ' + noSkill + '</span>' : headline}</h1>
<p class="intro">${esc(intro)}</p>
${d ? detail() : `<div class="grid">${skills.map(itemLink).join('\n')}</div>`}
</main>
<footer>
<h2>${t('How we measured','측정 방법')}</h2>
<p>${t('One Codex session per condition. We used the same brief and GPT-6.2-Sol with medium effort. Each skill supplied its SKILL.md text only. Six checks cover headline and button visibility, overflow, playback and two links. These checks do not rank visual quality.',
'같은 과제와 GPT-6.2-Sol 중간 추론 설정으로 조건마다 새 Codex 세션을 한 번씩 실행했습니다. 각 스킬은 SKILL.md 본문만 넣었습니다. 제목·버튼 노출, 가로 넘침, 영상 재생, 링크 두 개를 검사했습니다. 검사 수치는 디자인 선호도와 별개입니다.')}</p>
<div class="refs"><a href="${root}submit/?lang=${lang}">${t('Compare or submit your skill','내 스킬 비교·제안하기')} ↗</a>
<a href="${root}agents/?lang=${lang}${d ? '&amp;skill='+d.id : ''}">${t('Compare three agents','세 모델 대결')} ↗</a>
<a href="${experiment}">${t('Study and sources','실험 및 출처')} ↗</a>
<a href="${root}evidence.json">${t('Measurements','측정 원본')} ↗</a><a href="${repo}">GitHub ↗</a></div>
</footer>
</body></html>
`;
}

for (const lang of ['en','ko']) {
  for (const item of [null, ...skills]) {
    const path = route(lang, item);
    files.set(path + 'index.html', render(lang, item));
    sitemap.push(home + path);
  }
}
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemap.map(loc => `  <url><loc>${loc}</loc></url>`).join('\n')}
</urlset>
`);
const input = f => readFile(join(dir, '../experiments/design-10', f), 'utf8');
const brief = { instructions: await input('instructions.txt'), facts: await input('copy.md'), task: await input('task.txt') };
files.set('submit/brief.js', '// Generated by scripts/comparisons.mjs\nglobalThis.replayBrief = ' + JSON.stringify(brief, null, 2) + ';\n');
for (const [path, body] of files) {
  const file = join(dir, path);
  if (process.argv.includes('--check')) {
    if (await readFile(file, 'utf8') !== body) throw new Error('Stale comparison file: ' + path);
  } else {
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, body);
  }
}
console.log((process.argv.includes('--check') ? 'Verified ' : 'Generated ') + (files.size - 2) + ' comparison pages, brief and sitemap.');
