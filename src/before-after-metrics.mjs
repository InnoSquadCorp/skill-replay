export const viewports = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
};

export function inspectPage(selectors) {
  const round = number => Math.round(number * 100) / 100;
  const text = node => (node.innerText ?? node.textContent ?? '').trim().replace(/\s+/g, ' ');
  function observe(node) {
    if (!node) return null;
    const bounds = node.getBoundingClientRect();
    const css = getComputedStyle(node);
    return {
      text: text(node),
      box: { x: round(bounds.x), y: round(bounds.y), width: round(bounds.width), height: round(bounds.height) },
      inViewport: bounds.width > 0 && bounds.height > 0 && bounds.x >= -0.5 && bounds.y >= -0.5
        && bounds.right <= innerWidth + 0.5 && bounds.bottom <= innerHeight + 0.5
        && css.visibility === 'visible' && css.opacity !== '0',
      fontPx: parseFloat(css.fontSize),
      fill: css.backgroundColor,
    };
  }
  const one = selector => selector ? document.querySelector(selector) : null;
  const region = one(selectors.section);
  const regionBox = observe(region);
  const sectionHeading = region?.querySelector('h2, h3, [role="heading"]');
  return {
    width: innerWidth,
    height: innerHeight,
    horizontalOverflowPx: Math.max(0, document.documentElement.scrollWidth - innerWidth),
    headline: observe(one(selectors.headline)),
    action: observe(one(selectors.action)),
    section: regionBox ? { box: regionBox.box, heading: sectionHeading ? text(sectionHeading) : null } : null,
  };
}


const px = value => value == null ? null : value + ' px';

export function checksFor(before, after, fields) {
  const checks = [];
  function add(id, label, read) {
    const first = read(before) ?? null;
    const second = read(after) ?? null;
    const status = first == null || second == null ? 'unavailable' : first === second ? 'same' : 'changed';
    checks.push({ id, label, before: first, after: second, status });
  }
  if (fields.headline) {
    add('headline', 'Desktop headline', run => run.captures.desktop.headline?.text);
    add('headline-size', 'Mobile headline size', run => px(run.captures.mobile.headline?.fontPx));
  }
  if (fields.action) {
    add('action-text', 'Primary action label', run => run.captures.desktop.action?.text);
    add('action-fill', 'Primary action fill', run => run.captures.desktop.action?.fill);
    add('action-fold', 'Mobile primary action in first viewport', run => {
      const action = run.captures.mobile.action;
      return action && (action.inViewport ? 'In view' : 'Outside viewport');
    });
  }
  if (fields.section) {
    add('section-heading', fields.sectionLabel + ' heading', run => {
      const section = run.captures.desktop.section;
      return section ? section.heading || 'No heading' : 'Section missing';
    });
    add('section-top', fields.sectionLabel + ' top on desktop', run => px(run.captures.desktop.section?.box.y));
  }
  add('overflow', 'Mobile horizontal overflow', run => px(run.captures.mobile.horizontalOverflowPx));
  if (fields.expectHash) {
    add('interaction', 'Click primary action on desktop', run => {
      const { pass, detail } = run.interaction;
      return pass ? detail : 'Failed · ' + detail;
    });
  }
  return checks;
}
