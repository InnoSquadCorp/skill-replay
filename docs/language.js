// Only an explicit toggle saves a preference. A shared link can override it for one visit.
globalThis.SkillReplayLanguage = (scope = 'demo', fallback = navigator.language.startsWith('ko') ? 'ko' : 'en') => {
  const key = 'skill-replay:language:' + scope;
  const valid = value => value === 'en' || value === 'ko';
  const requested = new URLSearchParams(location.search).get('lang');
  let saved;
  try {
    saved = localStorage.getItem(key);
  } catch {
    // Some browsers deny storage to local files.
  }
  let current = valid(requested) ? requested : valid(saved) ? saved : fallback;
  return {
    get current() { return current; },
    toggle() {
      current = current === 'en' ? 'ko' : 'en';
      try {
        localStorage.setItem(key, current);
      } catch {
        // Keep the toggle usable in private or storage-restricted contexts.
      }
      if (requested !== null) {
        const url = new URL(location.href);
        url.searchParams.set('lang', current);
        try {
          history.replaceState(history.state, '', url);
        } catch {
          // A file URL may disallow changing its query.
        }
      }
      return current;
    },
  };
};
