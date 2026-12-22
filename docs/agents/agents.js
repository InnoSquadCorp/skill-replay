'use strict';

(() => {
  const $ = s => document.querySelector(s);
  const all = s => [...document.querySelectorAll(s)];
  const {viewports, samples} = globalThis.agentStudy;
  const {shuffled} = globalThis.SkillReplayRounds;
  const conditions = [...new Set(samples.map(s => s.skill))];
  const providers = [...new Set(samples.map(s => s.provider))];
  const names = {codex:'Codex', claude:'Claude Code', antigravity:'Antigravity CLI'};
  const modelNames = {'gpt-6.2-sol':'GPT-6.2-Sol', 'claude-sonnet-5-5':'Claude Sonnet 5.5',
    'gemini-4-neon-medium':'Gemini 4 Neon Medium'};
  const site = $('link[rel=canonical]').href;
  const repo = 'https://github.com/InnoSquadCorp/skill-replay/blob/main/experiments/';
  const fields = all('[data-ko]').map(el => [el,el.textContent]);
  const params = new URLSearchParams(location.search);
  const letters = ['A','B','C'];
  const lang = params.get('lang');
  let ko = ['en','ko'].includes(lang) ? lang === 'ko' : navigator.language.startsWith('ko');
  const t = (en,kr) => ko ? kr : en;
  const skillName = s => s.skill === 'baseline' ? t('Plain prompt','스킬 없음') : s.label;
  const modelName = s => modelNames[s.model] || s.model;
  const buttons = all('[data-size]');
  const dialog = $('#zoom');
  let mode = Object.hasOwn(viewports,params.get('view')) ? params.get('view') : 'desktop';
  let rounds, current, winners, index, shown, selected;
  const element = (tag, text, className) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  };

  function begin(skill, order, reveal) {
    const first = conditions.includes(skill) ? skill : null;
    rounds = first ? [first,...shuffled(conditions.filter(c=>c!==first))] : shuffled(conditions);
    winners = [];
    index = 0;
    match(order, reveal);
  }

  function match(order, reveal=false) {
    const group = samples.filter(s=>s.skill===rounds[index]);
    current = order && order.split('').sort().join('')==='012'
      ? [...order].map(i=>group[Number(i)]) : shuffled(group);
    shown = reveal;
    selected = null;
    $('#manual').hidden = true;
    $('#message').textContent='';
  }

  function matchURL() {
    const link = new URL(site);
    link.searchParams.set('match', conditions.indexOf(rounds[index]).toString(16) +
      current.map(s=>providers.indexOf(s.provider)).join(''));
    link.searchParams.set('view',mode);
    return link.href;
  }

  function zoom(i) {
    $('#caption').textContent = letters[i] + (shown ? ' · '+names[current[i].provider] : '') +
      ' · '+viewports[mode].join(' × ');
    $('#large').src = 'shots/' + current[i].id + '-' + mode + '.png';
    $('#large').alt = $('#caption').textContent;
    dialog.showModal();
  }

  function show(i=null) {
    if (shown) return;
    selected = i;
    shown = true;
    if (selected !== null) winners.push(current[i].provider);
    draw();
    $('#next').focus({preventScroll:true});
    if (innerWidth <= 740) $('#play').scrollIntoView({block:'start'});
  }

  function card(s,i) {
    const f = element('figure');
    const letter = letters[i];
    const shot = element('button',null,'shot');
    const picture = element('img');
    picture.alt = t('Design ','디자인 ') + letter;
    picture.src = 'shots/' + s.id + '-' + mode + '.png';
    shot.setAttribute('aria-label', t('Enlarge '+letter,letter+' 확대'));
    shot.append(picture,element('span','⤢','enlarge'));
    shot.onclick = () => zoom(i);
    f.append(shot);
    if (!shown) {
      const pick = element('button',null,'pick');
      pick.append(element('span',t('Pick '+letter,letter+' 선택')),element('small','↗'));
      pick.onclick=()=>show(i);
      f.append(pick);
      return f;
    }
    const {checks,top,bottom}=s.screens[mode];
    const info=element('figcaption',null,'info');
    info.append(element('span',letter+' · '+names[s.provider]));
    if (i===selected) info.append(element('b',t('Your pick','내 선택')));
    f.append(info,element('p',modelName(s),'model'));
    const detail=element('div',null,'detail');
    const position = top === null ? t('No watch link','재생 링크 없음') : top+'–'+bottom+' px';
    detail.append(element('span',t('Watch','재생')+' · '+position));
    detail.append(element('strong', Object.values(checks).filter(Boolean).length+'/6'));
    const list=element('details');
    list.append(element('summary',t('Inspect checks','검사 내역 보기')));
    const labels = { headline:t('Heading fits','제목이 화면 안에 있음'), action:t('Watch fits and center is clickable','재생 버튼 전체 노출과 중앙 클릭'),
      width:t('No horizontal overflow','가로 넘침 없음'),demo:t('Watch reaches demo','재생 링크 이동'),
      playback:t('Video plays','영상 재생'),evidence:t('Evidence link and figures','근거 링크와 수치') };
    for (const [key, label] of Object.entries(labels)) {
      list.append(element('p',(checks[key] ? '✓ ' : '× ')+label));
    }
    const link=element('a',t('Original HTML ↗','HTML 원본 ↗'));
    link.href=repo+(s.provider==='codex' ? 'design-10/outputs/'+s.skill : 'agents-3/outputs/'+s.id)+'.html';
    link.target='_blank'; link.rel='noopener noreferrer';
    list.append(link);
    f.append(detail,list);
    return f;
  }

  function draw() {
    $('#play .lede').hidden=shown;
    $('#finding').hidden=!shown;
    $('#finding').textContent='';
    if (shown) {
      const fits=current.filter(s=>s.screens[mode].checks.action).length;
      const links=current.filter(s=>s.screens[mode].checks.demo).length;
      $('#finding').append(element('strong',skillName(current[0])),
        t(' · Full watch button in view and clickable on '+fits+'/3 pages. '+links+'/3 links reached the demo.',
          ' · 재생 버튼 전체 노출과 중앙 클릭 '+fits+'/3개, 영상 영역으로 이동 '+links+'/3개.'));
    }
    $('#cards').dataset.view = mode;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.size===mode)));
    $('#dimensions').textContent=viewports[mode].join(' × ')+' px';
    $('#round').textContent=String(index+1).padStart(2,'0')+' / '+rounds.length;
    $('#track').replaceChildren(...rounds.map((_,i)=>element('i',null,i===index?'now':i<index?'past':'')));
    $('#cards').replaceChildren(...current.map(card));
    $('#choice').textContent=!shown ? t('Pick A, B or C.','A, B, C 중 하나를 고르세요.') :
      selected===null ? t('Revealed without a pick','선택 없이 공개한 결과') :
      t('Your pick · ','내 선택 · ')+names[current[selected].provider];
    $('#reveal').hidden=shown;
    $('#next').hidden=!shown;
    const ended=shown && index===rounds.length-1;
    $('#next').textContent=ended ? t('Play again ↻','다시 시작 ↻') : t('Next match →','다음 대결 →');
    $('#finish').hidden=!ended;
    if (ended) {
      $('#finish').replaceChildren(element('h3',t('Your picks','내가 선택한 횟수')),
        element('p',providers.map(id=>names[id]+' '+winners.filter(p=>p===id).length).join('  ·  ')),
        element('p', t('Rounds revealed without a pick are excluded.','선택 없이 공개한 대결은 제외됩니다.')));
    }
    $('#manual').hidden=true;
    $('#message').textContent='';
  }

  function results() {
    const tables = providers.map(provider=>{
      const group = samples.filter(s=>s.provider===provider);
      const box=element('div',null,'score');
      box.append(element('h3',names[provider]),element('p',modelName(group[0]),'model'));
      const table=element('table');
      table.setAttribute('aria-label',names[provider]);
      const heading=element('tr');
      const labels=[t('Viewport','화면'),t('In view','노출'),t('Link','이동'),t('Video','재생'),t('All six','전체')];
      labels.forEach(text=>heading.append(element('th',text)));
      table.append(heading);
      for(const btn of buttons){
        const size=btn.dataset.size;
        const checks=group.map(s=>s.screens[size].checks);
        const tr=element('tr');
        tr.append(element('th',btn.textContent));
        for(const key of ['action','demo','playback','all']){
          const total=checks.filter(check=>key==='all'?Object.values(check).every(Boolean):check[key]).length;
          tr.append(element('td',total+'/'+checks.length));
        }
        table.append(tr);
      }
      box.append(table);
      return box;
    });
    $('#scores').replaceChildren(...tables);
    $('#samples').replaceChildren(...conditions.map(id=>{
      const link=element('a',skillName(samples.find(s=>s.skill===id)));
      link.href='?skill='+id+'&reveal=1&lang='+document.documentElement.lang;
      return link;
    }));
  }

  function translate() {
    document.documentElement.lang=t('en','ko');
    fields.forEach(([el,en])=>el.textContent=t(en,el.dataset.ko));
    $('#lang').textContent=t('KO','EN');
    $('#lang').lang=t('ko','en');
    $('#classic').href=$('.brand').href='../?lang='+document.documentElement.lang;
    $('#submit').href='../submit/?lang='+document.documentElement.lang;
    $('.modes').setAttribute('aria-label',t('Viewport','화면 크기'));
    document.title=$('#title').textContent+' · Skill Replay';
    draw();
    results();
  }

  buttons.forEach(btn=>btn.onclick=()=>{mode=btn.dataset.size;draw();});
  $('#lang').onclick=()=>{ko=!ko;translate();};
  $('#reveal').onclick=()=>show();
  $('#next').onclick=()=>{
    if (index+1===rounds.length) begin();
    else {index++;match();}
    draw();
    $('#play').focus({preventScroll:true});
    window.scrollTo(0,0);
  };
  $('#close').onclick=()=>dialog.close();
  $('#share').onclick=async()=>{
    const href=matchURL();
    try {
      await navigator.clipboard.writeText(href);
      $('#message').textContent=t('Copied. The link hides your pick.','링크를 복사했습니다. 내 선택은 공유되지 않습니다.');
    } catch {
      $('#manual').value=href;
      $('#manual').hidden=false;
      $('#manual').select();
    }
  };
  document.addEventListener('keydown',e=>{
    if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.repeat || shown ||
        e.target.tagName==='INPUT' || $('#cards').getBoundingClientRect().bottom<0) return;
    const i=letters.indexOf(e.key.toUpperCase());
    if(i>=0) show(i);
  });
  const seed=params.get('match') || '';
  const fixed=/^[0-9a][012]{3}$/.test(seed) && seed.slice(1).split('').sort().join('')==='012';
  const requested=params.get('skill');
  begin(fixed?conditions[Number.parseInt(seed[0],16)]:requested,fixed?seed.slice(1):null,
    !fixed && conditions.includes(requested) && params.get('reveal')==='1');
  translate();
})();
