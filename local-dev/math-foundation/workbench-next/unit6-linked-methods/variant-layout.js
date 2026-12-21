/* Private Unit 6 linked-method review: no model, permission or storage changes. */
'use strict';
(() => {
 function install() {
  const panel = document.querySelector('#method-variants');
  const mount = panel?.querySelector('[data-unit6-variants]');
  const choice = mount?.querySelector('#unit6-method-choice');
  const output = mount?.querySelector('#unit6-method-output');
  const controls = mount?.querySelector(':scope > fieldset');
  if (!panel || !choice || !output || !controls) return;

  const desk = document.querySelector('main > nav a[href="unit-06-learning-desk-v95a.html"]');
  const toolbar = choice.parentElement;
  let isProjection = false;

  const el = (tag, text = '') => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };
  const button = text => {
    const node = el('button', text);
    node.type = 'button';
    return node;
  };
  panel.classList.add('unit6-variant-layout');
  toolbar.classList.add('unit6-method-toolbar');
  mount.querySelector(':scope > p:not([role])')?.classList.add('unit6-method-premise');
  mount.querySelector('[role=status]')?.classList.add('unit6-method-status');
  if (desk) {
    const back = desk.cloneNode(true);
    back.classList.add('unit6-projection-return');
    back.textContent = 'Back to Unit 6 Learning Desk';
    toolbar.prepend(back);
  }

  const projector = button('Presentation view');
  projector.setAttribute('aria-pressed', 'false');
  const print = button('Print current worksheet');
  print.addEventListener('click', () => {
    summarize();
    window.print();
  });
  toolbar.append(projector, print);

  const printSummary = el('div');
  printSummary.className = 'unit6-worksheet-summary';
  printSummary.hidden = true;
  const head = el('header');
  const brand = el('img');
  brand.src = new URL('../assets/branding/physics-with-sir-najam-logo.png', location.href);
  brand.alt = '';
  brand.width = 38;
  brand.height = 38;
  head.append(brand, el('strong', 'Physics with Sir Najam · Grade XI · Unit 6'));
  const worksheet = el('h1', 'Fluid Dynamics · Method worksheet');
  const label = el('p');
  const inputs = el('dl');
  printSummary.append(head, worksheet, label, inputs);
  output.before(printSummary);

  function summarize() {
    const explore = [...toolbar.querySelectorAll('button[aria-pressed]')]
      .some(node => node.textContent === 'Explore' && node.getAttribute('aria-pressed') === 'true');
    label.textContent = 'Independently authored · Ungraded · ' +
      (explore ? 'Explore inputs (current state)' : 'Learn inputs (fixed reference)');
    inputs.replaceChildren();
    controls.querySelectorAll('input').forEach(node => {
      inputs.append(el('dt', node.labels?.[0]?.textContent || 'Input'),
                    el('dd', node.value === '' ? 'Not entered' : node.value));
    });
  }
  function setProjection(active) {
    isProjection = active;
    document.body.classList.toggle('unit6-variant-projection', active);
    projector.setAttribute('aria-pressed', String(active));
    projector.textContent = active ? 'Exit presentation' : 'Presentation view';
    if (active) window.scrollTo({top:0, behavior:'instant'});
    projector.focus({preventScroll:true});
  }
  projector.addEventListener('click', () => setProjection(!isProjection));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && isProjection) {
      event.preventDefault();
      setProjection(false);
    }
  });
  window.addEventListener('beforeprint', summarize);

  function identifySections() {
    const content = output.firstElementChild;
    if (!content || content.dataset.unit6Layout === 'yes') return;
    content.dataset.unit6Layout = 'yes';
    const visuals = el('div');
    visuals.className = 'unit6-method-visuals';
    // Layout styling only. Keep headings, SVG and result nodes intact; place figures after the worked result.
    for (const h of content.querySelectorAll(':scope > h3')) {
      const node = h.nextElementSibling;
      const kind = {P:'formula', OL:'steps', DL:'results'}[node?.tagName] ||
        (node?.tagName === 'FIGURE' && node.querySelector('svg[aria-labelledby^="unit6-method-setup"]')
          ? 'visual' : node?.tagName === 'FIGURE' ? 'graph' : '');
      if (!kind) continue;
      h.classList.add('unit6-method-heading', 'unit6-heading-' + kind);
      node.classList.add('unit6-body-' + kind);
      if (kind === 'visual' || kind === 'graph') visuals.append(h,node);
    }
    if (visuals.childElementCount) output.append(visuals);
  }
  new MutationObserver(identifySections).observe(output, {childList:true});
  identifySections();
 }
 if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, {once:true});
 else install();
})();
