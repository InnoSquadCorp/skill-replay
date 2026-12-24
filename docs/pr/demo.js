'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const slider = $('#split');
  const stage = $('#stage');
  const film = $('#film');
  const video = $('video');
  const translations = all('[data-ko]').map(el => [el, el.textContent]);
  const language = globalThis.SkillReplayLanguage(location.protocol === 'file:' ? 'pr' : 'demo');
  let ko = language.current === 'ko';
  function split(value) {
    slider.value = value;
    stage.style.setProperty('--split', value + '%');
    stage.toggleAttribute('data-end', value === 0 || value === 100);
    slider.setAttribute('aria-valuetext', ko
      ? '변경 전 ' + value + '%, 변경 후 ' + (100 - value) + '%'
      : value + '% before, ' + (100 - value) + '% after');
    all('[data-position]').forEach(el => el.setAttribute('aria-pressed', String(Number(el.dataset.position) === value)));
  }

  function showScreen(mode) {
    document.body.classList.toggle('mobile', mode === 'mobile');
    all('[data-view]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.view === mode)));
    all('[data-screen]').forEach(el => { el.hidden = el.dataset.screen !== mode; });
    const images = all('.frame:not([hidden]) img');
    all('.crop img').forEach((el, i) => { el.src = images[i].src; });
    $('#resolution').textContent = images[0].getAttribute('width') + ' × ' + images[0].getAttribute('height');
  }
  function translate() {
    document.documentElement.lang = ko ? 'ko' : 'en';
    document.title = (ko ? 'PR #1 전후 비교' : 'Replay PR #1') + ' · Skill Replay';
    for (const [el,en] of translations) el.textContent = ko ? el.dataset.ko : en;
    $('#lang').lang = ko ? 'en' : 'ko';
    $('#lang').textContent = ko ? 'EN' : 'KO';
    $('#close').ariaLabel = ko ? '닫기' : 'Close';
    $('.switch').ariaLabel = ko ? '화면 크기' : 'Viewport';
    slider.ariaLabel = ko ? '변경 전 화면 비율' : 'Show more of the before image';
    const labels = ko ? ['변경 전', '변경 후'] : ['Before', 'After'];
    all('.frame img').forEach((img, i) => {
      const size = i < 2 ? (ko ? '데스크톱' : 'desktop') : (ko ? '모바일' : 'mobile');
      img.alt = labels[i % 2] + ' · ' + size;
    });
    all('.crop img').forEach((img, i) => { img.alt = labels[i] + (ko ? ' 메뉴' : ' navigation'); });
    split(Number(slider.value));
  }

  slider.oninput = () => split(Number(slider.value));
  for (const button of all('[data-position]')) button.onclick = () => split(Number(button.dataset.position));
  for (const button of all('[data-view]')) button.onclick = () => showScreen(button.dataset.view);
  $('#lang').onclick = () => { ko = language.toggle() === 'ko'; translate(); };
  $('#watch').onclick = () => {
    film.showModal();
    video.play().catch(() => { /* Native controls and the download remain available. */ });
  };
  $('#close').onclick = () => film.close();
  film.onclose = () => video.pause();
  film.onclick = e => { if (e.target === film) film.close(); };
  showScreen(matchMedia('(max-width: 660px)').matches ? 'mobile' : 'desktop');
  translate();
})();
