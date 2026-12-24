'use strict';

(() => {
  const kit = globalThis.skillReplayKit;
  // A browser can share local storage across different file URLs.
  const scope = globalThis.skillReplayMedia ? kit.id + '-standalone' : kit.id;
  const language = globalThis.SkillReplayLanguage(scope, 'en');
  const $ = selector => document.querySelector(selector);
  const nav = $('nav');
  const main = $('main');
  const text = (en, ko) => language.current === 'ko' ? ko : en;
  const demo = 'https://innosquadcorp.github.io/skill-replay/';
  const replay = () => demo + '?lang=' + language.current;
  let notification;

  function element(tag, label, className) {
    const item = document.createElement(tag);
    if (label) item.textContent = label;
    if (className) item.className = className;
    return item;
  }

  function link(label, href) {
    const a = element('a', label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noreferrer';
    return a;
  }

  async function copy(pre) {
    const message = $('#note');
    let done = false;
    try {
      await navigator.clipboard.writeText(pre.textContent);
      done = true;
    } catch {
      if (!pre.isConnected) return;
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      try { done = document.execCommand('copy'); } catch { /* Leave the selection intact. */ }
    }
    if (!pre.isConnected) return;
    message.textContent = done ? text('Copied', '복사했습니다') :
      text('Text selected. Press ⌘C or Ctrl+C to copy.', '본문을 선택했습니다. ⌘C 또는 Ctrl+C를 누르세요.');
    clearTimeout(notification);
    notification = setTimeout(() => { message.textContent = ''; }, 2200);
  }

  function snippet([label, body], shortLinks) {
    const section = element('section', '', 'entry');
    const toolbar = element('div', '', 'toolbar');
    const title = element('div', label);
    const count = Array.from(shortLinks ? body.replace(/https?:\/\/\S+/g, 'x'.repeat(23)) : body).length;
    const suffix = shortLinks ? text(' · shortened links', ' · 링크 환산') : '';
    title.append(element('span', count + text(' chars', '자') + suffix, 'length'));
    const pre = element('pre', body);
    const button = element('button', text('Copy', '복사'), 'copy');
    button.setAttribute('aria-label', text('Copy ', '복사 · ') + label);
    button.onclick = () => copy(pre);
    toolbar.append(title, button);
    section.append(toolbar, pre);
    return section;
  }

  const descriptions = {
    'x-blind': ['Desktop pair A and B', '데스크톱 대결 A와 B'],
    'threads-blind': ['Portrait pair A and B', '세로 화면 대결 A와 B'],
    'ph-1-pick': ['First match', '첫 대결'],
    'ph-2-mobile': ['Mobile comparison', '모바일 비교'],
    'ph-3-result': ['Landscape checks', '가로 화면 검사'],
    'frontend-design-landscape': ['Partly visible button', '일부만 보이는 버튼'],
    'industrial-brutalist-ui-landscape': ['Button below the fold', '첫 화면 아래에 있는 버튼'],
    'skill-replay-mark': ['Project logo', '프로젝트 로고'],
    'skill-replay': ['Blind test trailer', '블라인드 테스트 영상'],
    'csv-demo': ['CSV example', 'CSV 예제'],
    'hallmark-impeccable': ['Hallmark and Impeccable', 'Hallmark와 Impeccable'],
  };

  function figure(pattern) {
    const name = pattern.replace('{lang}', language.current);
    const url = globalThis.skillReplayMedia?.[name] ?? 'media/' + name;
    const video = name.endsWith('.mp4');
    const caption = text(...descriptions[pattern.split('.')[0].replace('-{lang}', '')]);
    const figure = element('figure');
    const media = element(video ? 'video' : 'img');
    if (video) {
      media.controls = media.muted = media.playsInline = true;
      media.preload = 'metadata';
      media.setAttribute('aria-label', caption);
    } else {
      media.alt = caption;
    }
    media.src = url;
    const bar = element('figcaption', caption + (video ? ' · MP4' : ' · PNG'), 'asset');
    const download = element('a', text('Download ↓', '다운로드 ↓'), 'save');
    download.download = name;
    download.href = url;
    bar.append(download);
    figure.append(bar, media);
    return figure;
  }

  function channel(card) {
    const content = card[language.current];
    const mast = element('div', '', 'mast');
    mast.append(element('h1', content.title), element('span', content.label, 'tag'));
    const columns = element('div', '', 'cols');
    const posts = element('div');
    for (const part of content.parts) posts.append(snippet(part, card.slug === 'x' || card.slug === 'x-csv'));
    const aside = element('aside');
    const targets = element('div', '', 'targets');
    const destination = card.link.startsWith(demo) ? card.link.replace(demo, replay()) : card.link;
    targets.append(link(text('Check the link ↗', '연결 주소 확인 ↗'), destination),
      link(text('Open channel ↗', '채널 열기 ↗'), card.site));
    aside.append(element('h3', text('Before sharing', '게시 메모')), element('p', content.note), targets);
    aside.append(...card.media.map(figure));
    columns.append(posts, aside);
    main.append(mast, element('h2', content.headline), element('p', content.intro, 'intro'), columns);
  }

  function guide(data) {
    const article = element('article');
    const list = items => {
      const ul = element('ul');
      ul.append(...items.map(item => element('li', item)));
      return ul;
    };
    article.append(element('h1', data.heading), list(data.steps));
    const wrapper = element('div', '', 'table');
    const table = element('table');
    const header = table.createTHead().insertRow();
    header.append(...data.columns.map(label => element('th', label)));
    const body = table.createTBody();
    for (const [channel, a, b, order] of data.rows) {
      const row = body.insertRow();
      for (const label of [channel, a, b]) row.insertCell().textContent = label;
      row.insertCell().append(link(text('Play ↗', '체험하기 ↗'), replay() + '#' + order));
    }
    wrapper.append(table);
    const links = element('div', '', 'targets');
    for (const [label, url] of data.links) links.append(link(label + ' ↗', url === demo ? replay() : url));
    article.append(wrapper, element('h2', text('What to check', '확인할 사항')), list(data.rules), links);
    main.append(article);
  }

  function render() {
    const lang = language.current;
    const instructions = kit.guides[lang];
    const id = location.hash.slice(1);
    const card = kit.cards.find(c => c.id === id) || kit.cards[0];
    const active = id === 'plan' ? 'plan' : card.id;
    const title = kit.id === 'press' ? text('Press kit', '채널별 홍보 원고') :
      text('Community kit', '커뮤니티와 개발 도구 등록');
    document.documentElement.lang = lang;
    document.title = title + ' · Skill Replay';
    $('#demo').textContent = text('Play ↗', '체험판 ↗');
    $('#demo').href = replay();
    $('#kit').textContent = title;
    $('#draft').textContent = text('Drafts only · Nothing is posted automatically', '초안 · 자동 게시 및 예약 없음');
    $('#lang').textContent = text('한국어', 'English');
    $('#lang').lang = text('ko', 'en');
    $('#note').textContent = '';
    const press = kit.id === 'press';
    const other = press ? text('Community kit', '커뮤니티 자료') : text('Press kit', '채널별 홍보 원고');
    const next = demo + 'kits/' + (press ? 'communities.html' : '') + '?lang=' + lang;
    const release = 'https://github.com/InnoSquadCorp/skill-replay/releases/download/v1.1.0/';
    $('footer').replaceChildren(link(other + ' ↗', next),
      link(text('Offline HTML ↓', '오프라인 HTML ↓'), release + (press ? 'Skill-Replay-Press-Kit.html' : 'Skill-Replay-Communities.html')),
      link(text('Drafts and media ZIP ↓', '원고와 미디어 ZIP ↓'), release + (press ? 'Skill-Replay-Launch.zip' : 'Skill-Replay-Community-Kit.zip')));
    nav.setAttribute('aria-label', text('Channels', '원고 선택'));
    nav.replaceChildren();
    const picker = element('select');
    picker.setAttribute('aria-label', nav.getAttribute('aria-label'));
    picker.onchange = () => { location.hash = picker.value; };
    function menuItem(key, label) {
      const button = element('button', label);
      button.prepend(element('span', key === 'plan' ? '00' : key));
      button.dataset.id = key;
      button.setAttribute('aria-current', String(key === active));
      button.onclick = () => { location.hash = key; };
      nav.append(button);
      picker.add(new Option((key === 'plan' ? '00' : key) + '   ' + label, key, false, key === active));
    }
    menuItem('plan', instructions.title);
    for (const c of kit.cards) menuItem(c.id, c[lang].title);
    nav.append(picker);
    main.replaceChildren();
    if (active === 'plan') guide(instructions);
    else channel(card);
    const selected = nav.querySelector('[aria-current=true]');
    if (selected.offsetLeft + selected.offsetWidth > nav.offsetLeft + nav.clientWidth) {
      nav.scrollLeft = selected.offsetLeft - nav.offsetLeft;
    }
  }
  $('#lang').onclick = () => {
    language.toggle();
    render();
  };
  window.addEventListener('hashchange', () => {
    render();
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });
  render();
})();
