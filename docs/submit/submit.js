'use strict';

(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const designs = globalThis.replayData.designs;
  const sizes = { desktop: [1280, 800], mobile: [390, 844], landscape: [667, 375] };
  const lang = new URLSearchParams(location.search).get('lang');
  let ko = lang ? lang === 'ko' : navigator.language.startsWith('ko');
  const tr = (en, kr) => ko ? kr : en;
  const strings = all('[data-ko]').map(el => [el, el.textContent]);
  const images = new Map();
  const stage = $('#stage');
  const ref = $('#ref');
  const url = $('#url');
  const issue = $('#issue');
  let mode = 'desktop';
  let sequence = 0;

  function label(d) {
    if (d.id === 'baseline') return tr('No skill', '스킬 없음');
    return d.label + (d.classic ? ' · Classic' : '');
  }
  function position(value) {
    $('#split').value = value;
    stage.style.setProperty('--split', value + '%');
    stage.toggleAttribute('data-end', value === 0 || value === 100);
    $('#split').setAttribute('aria-valuetext', 'A ' + value + '%, B ' + (100 - value) + '%');
    all('[data-at]').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.at) === value)));
  }

  function draw() {
    const a = designs.find(d => d.id === ref.value);
    const example = designs[a.id === 'frontend-design' ? 0 : 1];
    const file = images.get(mode);
    const photo = d => '../shots/' + d.id + '-' + mode + '.png';
    $('#left').src = photo(a);
    $('#right').src = file || photo(example);
    $('#ref-name').textContent = label(a);
    $('#sample-name').textContent = file ? tr('Your screenshot', '내 화면') : tr('Example · ', '예시 · ') + label(example);
    for (const [side, name] of [['left', 'ref-name'], ['right', 'sample-name']]) {
      $('#' + side).alt = $('#' + name).textContent;
    }
    stage.classList.toggle('portrait', mode === 'mobile');
    $('#resolution').textContent = sizes[mode].join(' × ') + ' px';
    $('#reset').hidden = !file;
    $('#save-pair').hidden = $('#privacy').hidden = !file;
    $('#hint').hidden = Boolean(file);
    $('#local-status').textContent = file ? tr('Showing your local image. No upload.', '내 기기의 이미지를 표시합니다. 외부로 보내지 않습니다.')
      : tr('B is a recorded example at this size.', '이 크기의 B는 기존 실험 예시입니다.');
    all('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    position(50);
  }

  function saveBlob(blob, name) {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }

  // Render full views at the study's CSS resolution. Never include the local
  // filename, input metadata, public issue URL or optional skill text.
  $('#save-pair').onclick = async () => {
    const button = $('#save-pair');
    if (!images.has(mode) || button.disabled) return;
    button.disabled = true;
    $('#local-error').textContent = '';
    try {
      const [w,h] = sizes[mode];
      const filename = 'skill-replay-' + ref.value + '-vs-local-' + mode + '.png';
      const frames = [$('#left'), $('#right')].map(el => {
        const img = new Image();
        img.src = el.src;
        return {img, title: el.alt};
      });
      await Promise.all(frames.map(({img}) => img.decode()));
      const canvas = document.createElement('canvas');
      const gap = 20;
      canvas.width = w * 2 + gap * 3;
      canvas.height = h + 120;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#fff';
      ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 20px Arial, sans-serif';
      for (const [i, {img,title}] of frames.entries()) {
        const x = gap + i * (w + gap);
        ctx.fillStyle = '#10110c';
        ctx.fillRect(x, 16, 34, 34);
        ctx.fillText(title, x + 45, 34, w - 45);
        ctx.fillStyle = '#ccfa36';
        ctx.fillText(i ? 'B' : 'A', x + 10, 34);
        ctx.drawImage(img, x, 65, w, h);
        ctx.strokeStyle = '#ddd';
        ctx.strokeRect(x - .5, 64.5, w + 1, h + 1);
      }
      ctx.fillStyle = '#10110c';
      ctx.fillText('Skill Replay', gap, h + 93);
      ctx.textAlign = 'right';
      ctx.font = '16px Arial, sans-serif';
      ctx.fillText(w + ' × ' + h + ' px  ·  innosquadcorp.github.io/skill-replay', canvas.width - gap, h + 93);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw new Error();
      saveBlob(blob, filename);
    } catch {
      $('#local-error').textContent = tr('Could not save the image. Try again on the live site.', '이미지를 저장하지 못했습니다. 체험 사이트에서 다시 시도해 주세요.');
    } finally {
      button.disabled = false;
    }
  };

  // Accept literal and browser-encoded Unicode paths. Normalize once before
  // placing the link inside Markdown. Never copy a query, fragment or credential.
  function publicFile(input) {
    const match = /^https:\/\/github\.com\/([A-Za-z0-9-]{1,39})\/([A-Za-z0-9_.-]{1,100})\/blob\/([^?#]+)\/SKILL\.md$/.exec(input);
    if (!match || ['.', '..'].includes(match[2])) return;
    let parts;
    try {
      parts = match[3].split('/').map(decodeURIComponent);
    } catch {
      return;
    }
    if (parts.some(p => !/^[\p{L}\p{N}\p{M}_. -]+$/u.test(p) || p !== p.trim() || p === '.' || p === '..')) return;
    const name = match[1] + '/' + match[2];
    const link = 'https://github.com/' + name + '/blob/' + parts.map(encodeURIComponent).join('/') + '/SKILL.md';
    if (link.length <= 520) return {name, link};
  }

  function draft() {
    issue.removeAttribute('href');
    issue.setAttribute('aria-disabled', 'true');
    const input = url.value.trim();
    const error = $('#url-error');
    error.textContent = '';
    url.removeAttribute('aria-invalid');
    if (!input) return;
    const skill = publicFile(input);
    if (!skill) {
      url.setAttribute('aria-invalid', 'true');
      error.textContent = tr('Use a github.com file link ending in /SKILL.md. Remove query strings and fragments.',
        'github.com에서 SKILL.md 파일을 열고 링크를 복사하세요. ? 또는 # 뒤의 내용은 빼 주세요.');
      return;
    }
    const reference = designs.find(d => d.id === ref.value);
    const request = new URL('https://github.com/InnoSquadCorp/skill-replay/issues/new');
    request.searchParams.set('title', '[Skill request] ' + skill.name);
    request.searchParams.set('body', [
      '## Public SKILL.md', skill.link,
      '', '## Compare with', reference.label + ' (' + reference.id + ')',
      '', '## What should we check?', 'Does the full watch button fit on the first screen at all three sizes?',
      '', 'Submitted for review using the [design comparison protocol](https://github.com/InnoSquadCorp/skill-replay/tree/v1.0.0/experiments/design-10).'
    ].join('\n'));
    issue.href = request.href;
    issue.removeAttribute('aria-disabled');
  }

  function translate() {
    const old = ref.value;
    document.documentElement.lang = ko ? 'ko' : 'en';
    strings.forEach(([el, en]) => { el.textContent = tr(en, el.dataset.ko); });
    document.title = $('h1').textContent + ' · Skill Replay';
    $('#lang').textContent = tr('KO', 'EN');
    $('#lang').lang = tr('ko', 'en');
    $('#study').href = tr('../compare/', '../ko/compare/');
    for (const back of all('.brand, footer a')) back.href = '../?lang=' + document.documentElement.lang;
    $('#split').setAttribute('aria-label', tr('Comparison divider', '비교 구분선'));
    ref.replaceChildren(...designs.map(d => new Option(label(d), d.id)));
    ref.value = old || 'baseline';
    for (const id of ['#local-error', '#md-error', '#md-status']) $(id).textContent = '';
    draw();
    draft();
  }

  async function readShot(file) {
    const id = ++sequence;
    const error = $('#local-error');
    error.textContent = '';
    let objectURL;
    try {
      if (!file || file.size > 8 * 1024 * 1024) throw new Error();
      const b = new Uint8Array(await file.slice(0, 12).arrayBuffer());
      const prefix = String.fromCharCode(...b);
      const type = prefix.startsWith('\x89PNG\r\n\x1a\n') ? 'image/png' :
        prefix.startsWith('\xff\xd8\xff') ? 'image/jpeg' :
        prefix.startsWith('RIFF') && prefix.slice(8) === 'WEBP' ? 'image/webp' : '';
      if (!type) throw new Error();
      objectURL = URL.createObjectURL(file.slice(0, file.size, type));
      const img = new Image();
      img.src = objectURL;
      await img.decode();
      if (id !== sequence) return;
      const key = Object.keys(sizes).find(k => [1, 2, 3].some(scale =>
        sizes[k][0] * scale === img.naturalWidth && sizes[k][1] * scale === img.naturalHeight));
      if (!key) {
        error.textContent = img.naturalWidth + ' × ' + img.naturalHeight +
          tr(' does not match. Use one of the three sizes above at 1×, 2× or 3×.', ' 크기는 비교할 수 없어요. 위 해상도의 1·2·3배로 캡처해 주세요.');
        return;
      }
      mode = key;
      const previous = images.get(mode);
      images.set(mode, objectURL);
      objectURL = null;
      draw();
      if (previous) URL.revokeObjectURL(previous);
      if (stage.getBoundingClientRect().bottom < 100) stage.scrollIntoView({block: 'center'});
    } catch {
      if (id === sequence) error.textContent = tr('Choose a valid PNG, JPG or WebP up to 8 MB.', '8MB 이하 PNG, JPG, WebP 이미지가 필요합니다.');
    } finally {
      if (objectURL) URL.revokeObjectURL(objectURL);
    }
  }

  $('#shot').onchange = e => {
    if (e.target.files.length) readShot(e.target.files[0]);
    e.target.value = '';
  };
  const drop = $('#drop');
  for (const target of [drop, $('label[for=shot]')]) {
    target.ondragover = e => { e.preventDefault(); drop.classList.add('drag'); };
    target.ondragleave = () => drop.classList.remove('drag');
    target.ondrop = e => {
      e.preventDefault();
      drop.classList.remove('drag');
      readShot(e.dataTransfer.files[0]);
    };
  }
  $('#md').onchange = async e => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    $('#md-error').textContent = $('#md-status').textContent = '';
    try {
      if (!/\.md$/i.test(file.name) || file.size > 256 * 1024) throw new Error();
      const text = new TextDecoder('utf-8', {fatal:true}).decode(await file.arrayBuffer());
      if (!text.trim() || text.includes('\0')) throw new Error();
      const {instructions, facts, task} = globalThis.replayBrief;
      const prompt = instructions + '\nOPTIONAL SKILL.md\n' + text + '\n\nMATERIAL\n' + facts + '\n\nDESIGN BRIEF\n' + task;
      saveBlob(new Blob([prompt], {type: 'text/plain;charset=utf-8'}), 'skill-replay-prompt.txt');
      $('#md-status').textContent = tr('Prompt prepared with your local skill.', '내 스킬을 포함한 과제를 만들었습니다.');
    } catch {
      $('#md-error').textContent = tr('Choose a non-empty UTF-8 Markdown file up to 256 KB.', '내용이 있는 256KB 이하의 UTF-8 마크다운 파일을 선택하세요.');
    }
  };
  $('#reset').onclick = () => {
    ++sequence;
    URL.revokeObjectURL(images.get(mode));
    images.delete(mode);
    $('#local-error').textContent = '';
    draw();
    $('#shot').focus();
  };
  ref.onchange = () => { draw(); draft(); };
  url.oninput = draft;
  $('#lang').onclick = () => { ko = !ko; translate(); };
  $('#split').oninput = e => position(Number(e.target.value));
  all('[data-at]').forEach(b => { b.onclick = () => position(Number(b.dataset.at)); });
  all('[data-mode]').forEach(b => { b.onclick = () => { mode = b.dataset.mode; draw(); }; });
  translate();
})();
