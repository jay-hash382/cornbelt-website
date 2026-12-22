(() => {
  const section = document.getElementById('results');
  if (!section) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 1200;
  const running = new WeakMap();
  const visible = new WeakSet();
  const values = new WeakMap();

  // Cancelling a running counter restores the exact published value, never an intermediate number.
  function stopCount(node, original) {
    if (!node) return;
    cancelAnimationFrame(running.get(node));
    running.delete(node);
    if (original != null) node.textContent = original;
  }
  function count(node, original, delay = 0) {
    stopCount(node, original);
    const match = original.match(/^([+−-]?)([\d,]+(?:\.\d+)?)([\s\S]*)$/);
    if (!match || reduceMotion.matches) return;
    const [, sign, raw, suffix] = match;
    const target = Number(raw.replace(/,/g, ''));
    if (!Number.isFinite(target)) return;
    const decimals = (raw.split('.')[1] || '').length;
    const format = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: raw.includes(',')
    });
    let start;
    const write = value => { node.textContent = sign + format.format(value) + suffix; };
    write(0);
    function frame(now) {
      if (!node.isConnected) { running.delete(node); return; }
      if (start == null) start = now + delay;
      const t = Math.max(0, Math.min(1, (now - start) / duration));
      if (reduceMotion.matches || t === 1) { stopCount(node, original); return; }
      write(target * (1 - Math.pow(1 - t, 3)));
      running.set(node, requestAnimationFrame(frame));
    }
    running.set(node, requestAnimationFrame(frame));
  }

  // Wait until a meaningful portion enters, and reset only after the element fully leaves the viewport.
  // This prevents flicker at the threshold, and allows replay in either scrolling direction.
  function watch(entries, threshold, enter, leave) {
    for (const entry of entries) {
      const el = entry.target;
      if (!entry.isIntersecting) {
        if (visible.has(el)) { visible.delete(el); leave(el); }
      } else if (entry.intersectionRatio >= threshold && !visible.has(el)) {
        visible.add(el);
        if (!reduceMotion.matches) enter(el);
      }
    }
  }
  const overviewObserver = new IntersectionObserver(entries => watch(entries, 0.22, card => {
    card.classList.add('motion-in');
    const value = card.querySelector('[data-count]');
    if (value) count(value, values.get(value), 100);
  }, card => {
    card.classList.remove('motion-in');
    const value = card.querySelector('[data-count]');
    if (value) stopCount(value, values.get(value));
  }), {threshold:[0,0.22], rootMargin:'0px 0px -3% 0px'});
  section.querySelectorAll('.result-reveal').forEach(card => {
    const value = card.querySelector('[data-count]');
    if (value) {
      values.set(value, value.textContent);
      value.setAttribute('aria-hidden','true');
    }
    overviewObserver.observe(card);
  });

  function enterValue(el) {
    if (!el.isConnected) return;
    if (el.classList.contains('stackbar')) {
      el.classList.add('motion-column');
    } else if (el.matches('.countybar i')) {
      el.classList.add('motion-bar');
    } else {
      let visual=el.querySelector('.result-visual-number');
      if (!visual) {
        const original=el.textContent;
        if (!/^[+−-]?[\d,]+(?:\.\d+)?/.test(original) || el.children.length) return;
        visual=document.createElement('span');visual.className='result-visual-number';visual.setAttribute('aria-hidden','true');visual.textContent=original;
        const accessible=document.createElement('span');accessible.className='result-sr-only';accessible.textContent=original;
        values.set(visual,original);
        el.replaceChildren(visual,accessible);
      }
      count(visual,values.get(visual));
    }
  }
  function leaveValue(el) {
    el.classList.remove('motion-column','motion-bar');
    const visual=el.querySelector('.result-visual-number');
    if (visual) stopCount(visual,values.get(visual));
  }
  const valueObserver = new IntersectionObserver(entries => watch(entries, .14, enterValue, leaveValue),
    {threshold:[0,.14],rootMargin:'0px 0px -1% 0px'});

  const yieldChart = document.getElementById('countyYieldChart');
  if (yieldChart) {
    const chartObserver = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        yieldChart.classList.add('county-chart-playing');
        chartObserver.disconnect();
      }
    }, {threshold: .25});
    chartObserver.observe(yieldChart);
  }

  const selectors = {
    classMetrics:'.countybar i, .class-area-row strong',
    monthChart:'.stackbar, .month-col strong',
  };
  for (const [id, selector] of Object.entries(selectors)) {
    const container=document.getElementById(id);
    if (!container) continue;
    let registered=new Set();
    const register=()=>{
      const current=new Set(container.querySelectorAll(selector));
      for (const el of registered) if (!current.has(el)) {
        valueObserver.unobserve(el); visible.delete(el); leaveValue(el);
      }
      for (const el of current) if (!registered.has(el)) valueObserver.observe(el);
      registered=current;
    };
    register();
    // Only child-list replacement matters, not counter text updates.
    new MutationObserver(register).observe(container,{childList:true});
  }

  // Clicking a highlight opens the matching existing interactive result.
  section.querySelectorAll('.research-stat[data-select]').forEach(link => {
    link.addEventListener('click',()=>{
      const sel = section.querySelector(link.dataset.select);
      if (sel) sel.click();
      if (link.dataset.monthSelect != null) {
        const button = document.querySelector('#monthChart button[data-month="'+link.dataset.monthSelect+'"]');
        if (button) button.click();
      }
    });
  });
})();
