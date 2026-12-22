'use strict';
(() => {
  const $ = (selector) => document.querySelector(selector);
  const main = $('#main');
  const dialog = $('#modal');
  const { designs, brief, viewports } = globalThis.replayData;
  const { shuffled, choose } = globalThis.SkillReplayRounds;
  const ids = designs.map((d) => d.id);
  const design = (id) => designs.find((d) => d.id === id);
  const fields = ['headline', 'action', 'width', 'demo', 'playback', 'evidence'];
  const words = {
    en: {
      question: 'Which one would you ship?',
      intro: '10 design skills. One plain prompt. Pick your favorite before the names are revealed.',
      pick: 'Pick',
      how: 'How it works',
      all: 'All designs',
      reveal: 'Reveal now',
      undo: 'Undo',
      zoom: 'Enlarge',
      mix: 'Shuffle remaining designs',
      close: 'Close',
      mobile: 'Mobile',
      desktop: 'Desktop',
      landscape: 'Landscape',
      title: 'Your pick',
      back: 'Back',
      restart: 'Play again',
      copy: 'Copy result',
      copied: 'Copied!',
      cardHeading: 'Share your pick',
      cardHint: 'Copy your result and a link so friends can try the same lineup.',
      cardLabel: 'MY AI DESIGN PICK',
      cardCount: '11 designs. 10 rounds.',
      cardSave: 'Save PNG',
      cardShare: 'Share',
      cardLoading: 'Making your card…',
      cardFailed: 'Couldn’t create the image. You can still copy your result.',
      shareFailed: 'Sharing is unavailable. Save the PNG or copy your result.',
      star: 'Star on GitHub',
      compare: 'Compare your own pages',
      compareSkills: 'Compare skills',
      comparison: 'Compare with no skill',
      round: 'Round',
      of: 'of',
      check: 'browser checks',
      raw: 'View raw results',
      source: 'View SKILL.md',
      baseline: 'No skill',
      plain: 'The same prompt with no design instructions added.',
      gallery: 'One prompt. Eleven pages.',
      revisit: 'Revisit your pick',
      hint: 'Choose a design to inspect all three screen sizes. The scores below cover first-screen visibility, links and playback.',
      show: 'Read the prompt',
      details: 'Read the experiment',
      outcome: 'The landscape test',
      checks: [
        'Full headline in view',
        'Full watch button in view and clickable',
        'No horizontal overflow',
        'Watch link reached the demo',
        'The 12-second video played with controls',
        'Evidence link reached both times and the batch size',
      ],
      steps: [
        'We gave the same launch-page brief to GPT-6.2-Sol eleven times. Ten runs each included one design skill’s SKILL.md. One had no skill at all. Can you spot it?',
        'Pick A or B. Winners return to the end of the queue until one page remains. Use A and B on your keyboard, or tap a screenshot to enlarge it. Your choices stay in this tab.',
        'We captured the original pages without design edits. Each got six browser checks at three sizes. The short landscape screen was an extra test. A visible button and a working link are separate checks.',
        'This is one sample per skill. No plugins, scripts or extra skill references ran. Classic labels mark three earlier Taste Skill styles. The numbers inside each design come from a separate validator demo.',
      ],
      verdict:
        'All 11 pages passed every desktop and portrait check. At 667 × 375, none showed the full watch button. All 11 links still worked.',
      watch: 'Button bottom',
      edge: 'screen height',
      snapshot: 'Dec 22, 2026',
      installs: 'installs on skills.sh',
      stars: 'repository stars',
      revealTitle: 'Behind the two pages',
      open: 'Inspect',
      pair: 'Both names are visible. You can return to this round.',
      share:
        'I picked {name} in Skill Replay. Ten design skills and one plain prompt. Which would you ship?',
    },
    ko: {
      question: '어느 쪽을 출시하시겠어요?',
      intro: '같은 과제로 만든 11개 화면 중 하나는 스킬 없이 만들었어요. 이름을 보기 전에 골라보세요.',
      pick: '선택',
      how: '참여 방법',
      all: '전체 보기',
      reveal: '이름 공개',
      undo: '되돌리기',
      zoom: '확대',
      mix: '남은 디자인 섞기',
      close: '닫기',
      mobile: '모바일',
      desktop: '데스크톱',
      landscape: '가로 화면',
      title: '내가 고른 디자인',
      back: '돌아가기',
      restart: '다시 하기',
      copy: '결과 복사',
      copied: '복사했어요',
      cardHeading: '내 선택 공유하기',
      cardHint: '결과를 복사하면 친구도 같은 대진으로 시작할 수 있는 링크가 담겨요.',
      cardLabel: '내가 고른 AI 디자인',
      cardCount: '11개 디자인, 10번의 선택',
      cardSave: 'PNG 저장',
      cardShare: '공유',
      cardLoading: '카드를 만들고 있어요…',
      cardFailed: '이미지를 만들지 못했어요. 결과를 복사해 주세요.',
      shareFailed: '공유할 수 없어요. PNG를 저장하거나 결과를 복사해 주세요.',
      star: 'GitHub에서 스타 주기',
      compare: '내 화면 직접 비교하기',
      compareSkills: '스킬 비교',
      comparison: '스킬 미적용 화면과 비교',
      round: '라운드',
      of: '/',
      check: '브라우저 검사 통과',
      raw: '측정 원본 보기',
      source: 'SKILL.md 보기',
      baseline: '스킬 미적용',
      plain: '디자인 스킬을 추가하지 않고 같은 프롬프트로 생성한 화면입니다.',
      gallery: '같은 과제, 11개의 화면',
      revisit: '내 선택 보기',
      hint: '디자인을 누르면 세 가지 화면 크기에서 첫 화면, 링크, 영상 재생을 검사한 결과가 나옵니다.',
      show: '원문 프롬프트 보기',
      details: '실험 방법 읽기',
      outcome: '작은 가로 화면에서는',
      checks: [
        '첫 화면에 제목 전체가 보임',
        '첫 화면에서 재생 버튼 전체가 보이고 클릭 가능',
        '가로 스크롤 없음',
        '재생 링크로 데모 영역에 도달',
        '조작 버튼이 있는 12초 영상 재생',
        '근거 링크로 이동해 두 측정값과 처리 건수 확인',
      ],
      steps: [
        'GPT-6.2-Sol에 같은 출시 페이지를 11번 요청했습니다. 10번은 디자인 스킬의 SKILL.md를 하나씩 제공했고, 한 번은 스킬을 빼고 만들었습니다. 어느 화면일까요?',
        'A와 B 중 하나를 고르세요. 선택한 화면은 대기열 끝으로 이동합니다. 한 개가 남을 때까지 총 10번 고릅니다. 키보드 A와 B로 고를 수 있고 화면을 누르면 확대됩니다. 선택 내용은 현재 탭에만 남습니다.',
        '생성된 원본을 그대로 캡처하고 세 가지 화면 크기에서 6개 항목을 검사했습니다. 짧은 가로 화면은 추가 조건입니다. 버튼이 보이는지와 눌렀을 때 동작하는지를 따로 확인했습니다.',
        '스킬마다 한 번씩만 생성했습니다. 플러그인, 스크립트, 추가 참고 문서는 사용하지 않았습니다. Classic은 Taste Skill의 예전 개별 스타일입니다. 화면 속 수치는 별도 검증기 실험에서 가져왔습니다.',
      ],
      verdict:
        '11개 모두 데스크톱과 모바일 세로에서 모든 검사를 통과했습니다. 667 × 375에서는 재생 버튼 전체가 보인 페이지가 하나도 없었습니다. 링크는 11개 모두 동작했습니다.',
      watch: '버튼 하단',
      edge: '화면 높이',
      snapshot: '2026년 12월 22일',
      installs: '회 설치 · skills.sh',
      stars: '개 · 저장소 스타',
      revealTitle: '두 화면에 사용한 스킬',
      open: '결과 보기',
      pair: '스킬 이름을 공개했습니다. 돌아가면 같은 라운드에서 이어집니다.',
      share:
        'Skill Replay에서 제가 고른 디자인은 {name}입니다. 같은 과제로 만든 11개 디자인 중 어떤 걸 출시하시겠어요?',
    },
  };
  const requestedLanguage = new URLSearchParams(location.search).get('lang');
  let lang = ['ko', 'en'].includes(requestedLanguage) ? requestedLanguage :
    (navigator.language.startsWith('ko') ? 'ko' : 'en');
  let t = words[lang];
  // Share the draw only. Picks are never put into a URL.
  const draw = /^#[0-9a]{11}$/.test(location.hash)
    ? location.hash
        .slice(1)
        .split('')
        .map((c) => ids[parseInt(c, 16)])
    : [];
  let queue = draw.length === ids.length && ids.every((id) => draw.includes(id)) ? draw : shuffled(ids);
  let history = [];
  let mode = matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop';
  let inspectMode = mode;
  let view = 'play';
  let origin = 'play';
  let selected;
  const esc = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch],
    );
  const icon = (name) => '<svg aria-hidden="true"><use href="#' + name + '"/></svg>';
  const btn = (action, text, extra = '') =>
    '<button class="btn ' + extra + '" data-action="' + action + '">' + text + '</button>';
  const name = (item) =>
    item.id === 'baseline' ? t.baseline : item.label + (item.classic ? ' · Classic' : '');
  const score = (item, viewport) => Object.values(item.checks[viewport]).filter(Boolean).length + '/6';
  const resultsUrl = globalThis.resultsUrl || 'evidence.json';
  const path = (id, screen) => {
    const file = 'shots/' + id + '-' + screen + '.png';
    return globalThis.shots?.[file] || file;
  };
  const source = (item) =>
    item.repo ? 'https://github.com/' + item.repo + '/blob/' + item.revision + '/' + item.file : '';
  const repo = $('nav .github').href;
  const site = $('link[rel=canonical]').href;
  const comparisons = () => (location.protocol === 'file:' ? site : '') + (lang === 'ko' ? 'ko/' : '') + 'compare/';
  function resultText() {
    const order = history[0].map((id) => ids.indexOf(id).toString(16)).join('');
    return t.share.replace('{name}', name(design(selected))) + '\n' + site + '#' + order;
  }
  function sharePanel(d) {
    const guide = lang === 'ko' ? '/blob/main/README.ko.md#내-작업-비교하기' : '#replay-your-own-work';
    const file = 'skill-replay-' + d.id + '-' + lang + '.png';
    return `<section class="share-panel" aria-labelledby="share-heading">
      <div class="poster"><img alt="${t.cardLabel} · ${esc(name(d))}" hidden>
        <p role="status">${t.cardLoading}</p></div>
      <div class="share-tools">
        <h1 id="share-heading">${t.cardHeading}</h1>
        <p>${t.cardHint}</p>
        <div class="controls">
          <a class="btn primary" download="${file}" hidden>${icon('save')}${t.cardSave}</a>
          ${btn('copy', icon('copy') + t.copy)}
          <button class="btn" data-action="share" hidden>${icon('share')}${t.cardShare}</button>
        </div>
        <div class="project-links">
          <a href="${repo}" target="_blank" rel="noopener noreferrer">${icon('star')}${t.star}</a>
          <a href="${repo + guide}" target="_blank" rel="noopener noreferrer">${t.compare}${icon('external')}</a>
        </div>
      </div>
    </section>`;
  }
  let card;
  function clearCard() {
    if (card) URL.revokeObjectURL(card.url);
    card = null;
  }
  async function prepareCard(d) {
    const panel = $('.share-panel');
    const status = panel.querySelector('[role=status]');
    const save = panel.querySelector('[download]');
    const preview = panel.querySelector('img');
    try {
      if (card?.key !== save.download) {
        clearCard();
        const blob = await globalThis.makeReplayCard({
          title: name(d),
          caption: t.cardLabel,
          question: t.question,
          count: t.cardCount,
          site: site.replace(/^https:\/\//, '').replace(/\/$/, ''),
          images: location.protocol === 'file:' && !globalThis.shots
            ? []
            : [path(d.id, 'desktop'), path(d.id, 'mobile')],
        });
        if (!panel.isConnected) return;
        card = { key: save.download, blob, url: URL.createObjectURL(blob) };
      }
      preview.src = save.href = card.url;
      status.hidden = true;
      preview.hidden = save.hidden = false;
    } catch {
      status.textContent = t.cardFailed;
      return;
    }
    // Some embedded browsers expose Web Share but block files or restrict the API.
    try {
      if (!navigator.share || !navigator.canShare) return;
      const files = [new File([card.blob], save.download, { type: 'image/png' })];
      const payload = { files, text: resultText() };
      if (navigator.canShare(payload)) {
        card.payload = payload;
        panel.querySelector('[data-action=share]').hidden = false;
      }
    } catch {
      // Saving the PNG and copying the link are always separate from native sharing.
    }
  }
  function shot(id, screen, label) {
    return (
      '<button class="shot" aria-label="' +
      t.zoom +
      ' ' +
      label +
      '" data-action="zoom" data-id="' +
      id +
      '" data-mode="' +
      screen +
      '" data-label="' +
      label +
      '"><img draggable="false" alt="' +
      label +
      '" src="' +
      path(id, screen) +
      '"><span class="enlarge">' +
      icon('expand') +
      '</span></button>'
    );
  }
  function tabs(active, inspect = false) {
    const modes = inspect ? Object.keys(viewports) : ['desktop', 'mobile'];
    return (
      '<div class="tools"><div class="views">' +
      modes
        .map(
          (k) =>
            '<button data-action="screen" data-mode="' +
            k +
            '" aria-pressed="' +
            (active === k) +
            '">' +
            (inspect ? '' : icon(k)) +
            t[k] +
            '</button>',
        )
        .join('') +
      '</div>' +
      (inspect
        ? ''
        : '<button data-action="mix" aria-label="' +
          t.mix +
          '" title="' +
          t.mix +
          '">' +
          icon('shuffle') +
          '</button>') +
      '</div>'
    );
  }

  function play() {
    const round = history.length + 1;
    const cells = ids
      .slice(1)
      .map((_, i) => '<i class="' + (i < round ? 'filled' : '') + '"></i>')
      .join('');
    const options = queue
      .slice(0, 2)
      .map((id, i) => {
        const key = 'AB'[i];
        const label = lang === 'ko' ? key + ' ' + t.pick : t.pick + ' ' + key;
        return (
          '<div class="option">' +
          shot(id, mode, key) +
          '<button class="pick" data-action="pick" data-side="' +
          i +
          '" aria-keyshortcuts="' +
          key +
          '">' +
          label +
          '<kbd aria-hidden="true">' +
          key +
          '</kbd></button></div>'
        );
      })
      .join('');
    main.innerHTML =
      '<div class="intro"><div><h1>' +
      t.question +
      '</h1><p>' +
      t.intro +
      '</p></div>' +
      '<div class="counter"><b>' +
      String(round).padStart(2, '0') +
      '</b> / 10<div class="progress">' +
      cells +
      '</div></div></div>' +
      tabs(mode) +
      '<div class="match ' +
      mode +
      '">' +
      options +
      '</div><div class="bar">' +
      '<button class="btn" data-action="undo" ' +
      (!history.length ? 'disabled' : '') +
      '>' +
      icon('undo') +
      t.undo +
      '</button>' +
      btn('reveal', icon('eye') + t.reveal, 'primary') +
      '</div>';
    $('#status').textContent = t.round + ' ' + round + ' ' + t.of + ' 10';
  }
  function gallery() {
    const pair = view === 'pair';
    const entries = pair ? queue.slice(0, 2).map(design) : designs;
    const cards = entries
      .map(
        (d, i) =>
          '<button class="thumb" data-action="inspect" data-id="' +
          d.id +
          '"><img src="' +
          path(d.id, 'desktop') +
          '" alt=""><strong>' +
          (pair ? 'AB'[i] + ' · ' : '') +
          name(d) +
          '</strong><small>' +
          Object.keys(viewports)
            .map((k) => t[k] + ' ' + score(d, k))
            .join(' · ') +
          '</small></button>',
      )
      .join('');
    main.innerHTML =
      '<div class="head"><div><h1>' +
      (pair ? t.revealTitle : t.gallery) +
      '</h1><p>' +
      (pair ? t.pair : t.hint) +
      '</p></div>' +
      btn('back', icon('undo') + (queue.length === 1 ? t.revisit : t.back)) +
      '</div><div class="gallery">' +
      cards +
      '</div><p class="result-note">' +
      t.verdict +
      ' <a href="' +
      resultsUrl +
      '" target="_blank">' +
      t.raw +
      '</a></p>';
  }
  function inspect() {
    const winner = view === 'winner';
    const d = design(selected);
    const tests = d.checks[inspectMode];
    const checks = fields
      .map(
        (key, i) =>
          '<li class="' +
          (tests[key] ? '' : 'miss') +
          '"><span>' +
          (tests[key] ? '✓' : '×') +
          '</span>' +
          t.checks[i] +
          '</li>',
      )
      .join('');
    const attribution = d.repo
      ? '<a href="' +
        source(d) +
        '" target="_blank" rel="noopener noreferrer">' +
        t.source +
        ' ↗</a> · ' +
        (d.installs ? d.installs + ' ' + t.installs : d.repoStars.toLocaleString('en-US') + ' ' + t.stars) +
        ' · ' +
        t.snapshot
      : t.plain;
    const height = viewports[inspectMode][1];
    const lowerEdge = d.watch[inspectMode];
    const details =
      viewports[inspectMode].join(' × ') +
      ' · ' +
      (lowerEdge > height
        ? lang === 'ko'
          ? '버튼 하단이 화면을 ' + (lowerEdge - height) + 'px 벗어났어요'
          : 'Watch button ends ' + (lowerEdge - height) + ' px below the screen'
        : t.watch + ' ' + lowerEdge + ' px / ' + t.edge + ' ' + height + ' px');
    main.innerHTML =
      (winner ? sharePanel(d) : '') +
      '<div class="head"><div>' +
      (winner ? '<h2>' : '<h1>') +
      name(d) +
      (winner ? '</h2>' : '</h1>') +
      '<p>' +
      (winner ? t.title + ' · ' : '') +
      details +
      '</p></div><div class="controls">' +
      (winner
        ? btn('restart', t.restart)
        : btn('back', icon('undo') + t.back)) +
      '</div></div><div class="result-row"><div>' +
      shot(d.id, inspectMode, name(d)) +
      tabs(inspectMode, true) +
      '</div><div><h2>' +
      score(d, inspectMode) +
      ' ' +
      t.check +
      '</h2><ul class="checks">' +
      checks +
      '</ul><div class="source">' +
      attribution +
      (d.repo ? '<a class="study" href="' + comparisons() + d.id + '/">' + t.comparison + ' →</a>' : '') +
      '</div></div></div>' +
      '<p class="result-note"><strong>' +
      t.outcome +
      '</strong><br>' +
      t.verdict +
      ' <a href="' +
      resultsUrl +
      '" target="_blank">' +
      t.raw +
      '</a></p>' +
      (winner
        ? '<div class="bar">' +
          btn('undo', icon('undo') + t.undo) +
          btn('all', t.all + icon('next')) +
          '</div>'
        : '');
    if (winner) {
      $('#status').textContent = t.title + ' · ' + name(d);
      prepareCard(d);
    }
  }
  function modal(title, content, zoom = false) {
    dialog.classList.toggle('zoom', zoom);
    $('#modal-title').textContent = title;
    $('#content').innerHTML = content;
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  function render(focus = false) {
    if (view !== 'winner') clearCard();
    document.documentElement.lang = lang;
    document.title = t.question + ' · Skill Replay';
    $('#how').textContent = t.how;
    $('#all').textContent = t.all;
    $('#compare').href = comparisons();
    $('#compare span').textContent = t.compareSkills;
    $('#compare').ariaLabel = t.compareSkills;
    $('#compare').title = t.compareSkills;
    $('#agent-nav').href = $('#agent-test').href = (location.protocol === 'file:' ? site : '') + 'agents/?lang=' + lang;
    $('#agent-nav').textContent = lang === 'ko' ? '모델 대결' : 'Agent match';
    $('#agent-test').textContent = lang === 'ko' ? '세 모델 블라인드 대결 →' : 'Compare three agents →';
    $('#submit-skill').href = (location.protocol === 'file:' ? site : '') + 'submit/?lang=' + lang;
    $('#submit-skill span:last-child').textContent = lang === 'ko' ? '내 스킬 비교·제안하기' : 'Compare your skill';
    $('#pr-demo').href = (location.protocol === 'file:' ? site : '') + 'pr/?lang=' + lang;
    $('#pr-demo span:last-of-type').textContent = lang === 'ko' ? '실제 PR 전후 비교하기' : 'Compare a real pull request';
    $('#lang').textContent = lang === 'ko' ? 'EN' : 'KO';
    $('#lang').lang = lang === 'ko' ? 'en' : 'ko';
    $('#close').ariaLabel = t.close;
    if (view === 'play') play();
    else if (view === 'pair' || view === 'all') gallery();
    else inspect();
    if (focus) {
      main.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }
  function go(next) {
    view = next;
    render(true);
  }
  function pick(side) {
    if (view !== 'play') return;
    history.push(queue);
    queue = choose(queue, side);
    if (queue.length === 1) {
      selected = queue[0];
      inspectMode = 'landscape';
      go('winner');
    } else go('play');
  }
  function openGallery() {
    go('all');
  }
  $('#all').onclick = openGallery;
  $('#lang').onclick = () => {
    lang = lang === 'ko' ? 'en' : 'ko';
    t = words[lang];
    render();
  };
  $('#how').onclick = () =>
    modal(
      t.how,
      '<div class="guide">' +
        t.steps.map((s) => '<p>' + s + '</p>').join('') +
        '<details><summary>' +
        t.show +
        '</summary><pre>' +
        esc(brief) +
        '</pre></details><div class="controls"><a href="' +
        resultsUrl +
        '" target="_blank">' +
        t.raw +
        '</a> · <a target="_blank" rel="noopener" href="' +
        repo +
        '/tree/main/experiments/design-10">' +
        t.details +
        ' ↗</a></div></div>',
    );
  $('#close').onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (e.target === dialog) dialog.close();
  };
  document.addEventListener('keydown', (e) => {
    if (e.repeat || e.altKey || e.metaKey || e.ctrlKey || dialog.open || view !== 'play') return;
    const side = ['a', 'b'].indexOf(e.key.toLowerCase());
    if (side !== -1) {
      e.preventDefault();
      pick(side);
    }
  });
  main.onclick = async (event) => {
    const el = event.target.closest('[data-action]');
    if (!el) return;
    const { action, side, id, label, mode: screen } = el.dataset;
    if (action === 'pick') pick(Number(side));
    if (action === 'undo' && history.length) {
      queue = history.pop();
      go('play');
    }
    if (action === 'mix') {
      const next = shuffled(queue);
      if (queue[0] === next[0] && queue[1] === next[1]) next.reverse();
      queue = next;
      render();
      $('[data-action=mix]').focus({ preventScroll: true });
    }
    if (action === 'screen') {
      if (view === 'play') mode = screen;
      else inspectMode = screen;
      render();
      $('[data-mode="' + screen + '"][data-action="screen"]').focus({ preventScroll: true });
    }
    if (action === 'zoom')
      modal(
        label + ' · ' + viewports[screen].join(' × '),
        '<img src="' + path(id, screen) + '" alt="' + label + '">',
        true,
      );
    if (action === 'reveal') go('pair');
    if (action === 'inspect') {
      selected = id;
      origin = view;
      inspectMode = mode;
      go('detail');
    }
    if (action === 'back') {
      if (view === 'detail') go(origin);
      else if (queue.length === 1) {
        selected = queue[0];
        go('winner');
      } else go('play');
    }
    if (action === 'all') openGallery();
    if (action === 'restart') {
      history = [];
      queue = shuffled(ids);
      go('play');
    }
    if (action === 'share' && card?.payload) {
      try {
        await navigator.share(card.payload);
      } catch (error) {
        if (error?.name !== 'AbortError' && el.isConnected) modal(t.cardShare, '<p>' + t.shareFailed + '</p>');
      }
    }
    if (action === 'copy') {
      const message = resultText();
      try {
        await navigator.clipboard.writeText(message);
        if (!el.isConnected) return;
        el.textContent = t.copied;
        $('#status').textContent = t.copied;
        setTimeout(() => {
          el.innerHTML = icon('copy') + t.copy;
        }, 2000);
      } catch {
        if (!el.isConnected) return;
        modal(t.copy, '<textarea class="copy-result" readonly aria-label="' + t.copy + '">' + esc(message) + '</textarea>');
        $('.copy-result').select();
      }
    }
  };
  render();
})();
