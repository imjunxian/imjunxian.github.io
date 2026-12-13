(() => {
  const section = document.querySelector('#resume');
  const source = section?.querySelector('.section-content');
  if (!source) return;
  section.classList.add('resume-readable');
  const shell = document.createElement('div');
  shell.className = 'resume-reading-shell';
  const heading = document.createElement('header');
  heading.className = 'resume-reading-heading';
  const headline = source.querySelector('h2');
  headline.innerHTML = headline.innerHTML.replace(/<br\s*\/?\s*>/gi, ' ');
  heading.append(section.querySelector('.chapter-marker'), source.querySelector('h2'), source.querySelector('.lede'));
  const nav = document.createElement('nav');
  nav.className = 'resume-jump-nav';
  nav.setAttribute('aria-label', 'Resume sections');
  const layout = document.createElement('div');
  layout.className = 'resume-reading-grid';
  for (const group of source.querySelectorAll('.resume-group')) {
    const title = group.querySelector('h3');
    const name = title.textContent;
    const key = name.toLowerCase();
    group.classList.add(`resume-${key}`);
    group.id = `resume-${key}`;
    group.tabIndex = -1;
    title.id = `resume-${key}-heading`;
    group.setAttribute('role', 'region');
    group.setAttribute('aria-labelledby', title.id);
    const entries = [...group.querySelectorAll('.entry')];
    const count = document.createElement('span');
    count.className = 'resume-entry-count';
    count.textContent = String(entries.length).padStart(2, '0');
    count.setAttribute('aria-hidden', 'true');
    title.append(count);
    for (const [index, entry] of entries.entries()) {
      entry.classList.add('resume-reading-entry');
      const role = entry.querySelector('h3');
      const roleHeading = document.createElement('h4');
      roleHeading.textContent = role.textContent;
      role.replaceWith(roleHeading);
      const org = entry.querySelector('h4:not(:first-of-type)');
      const organization = document.createElement('p');
      organization.className = 'resume-organization';
      organization.textContent = org.textContent;
      org.replaceWith(organization);
      const date = entry.querySelector('time');
      if (/Present/.test(date.textContent)) {
        entry.classList.add('resume-current');
        const current = document.createElement('span');
        current.className = 'resume-current-label';
        current.textContent = 'Current role';
        entry.insertBefore(current, date);
      }
      const description = [...entry.querySelectorAll('p')].find(p => !p.classList.contains('resume-organization'));
      if (description && /^\s*-/.test(description.textContent)) {
        const list = document.createElement('ul');
        list.className = 'resume-achievements';
        for (const line of description.innerHTML.split(/<br\s*\/?\s*>/i)) {
          const text = line.replace(/^\s*-\s*/, '').trim();
          if (!text) continue;
          const item = document.createElement('li');
          item.innerHTML = text;
          list.append(item);
        }
        description.replaceWith(list);
      }
      const dateColumn = document.createElement('div');
      dateColumn.className = 'resume-date-column';
      dateColumn.append(date);
      const currentLabel = entry.querySelector('.resume-current-label');
      if (currentLabel) dateColumn.append(currentLabel);
      const body = document.createElement('div');
      body.className = 'resume-entry-body';
      body.append(...entry.children);
      entry.append(dateColumn, body);
      entry.style.setProperty('--resume-delay', `${Math.min(index * 45, 135)}ms`);
    }
    const link = document.createElement('a');
    link.href = `#${group.id}`;
    link.textContent = name;
    nav.append(link);
    layout.append(group);
  }
  const rail = document.createElement('div');
  rail.className = 'resume-reading-rail';
  rail.append(heading);
  const scrollHint = document.createElement('p');
  scrollHint.className = 'resume-reading-hint';
  scrollHint.textContent = 'SCROLL THROUGH THE JOURNEY ↓';
  scrollHint.setAttribute('aria-hidden', 'true');
  rail.append(scrollHint);
  nav.append(scrollHint);
  shell.append(rail, nav, layout);
  source.replaceWith(shell);
  nav.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    event.preventDefault();
    const target = document.getElementById(link.hash.slice(1));
    target.focus({preventScroll: true});
    target.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start'});
  });
  let queued = false;
  function updatePosition() {
    queued = false;
    const groups = [...layout.querySelectorAll('.resume-group')];
    const education = groups[1];
    const active = education.getBoundingClientRect().top <= innerHeight * .45 ? education.id : groups[0].id;
    for (const link of nav.querySelectorAll('a')) {
      if (link.hash === `#${active}`) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function queuePosition() {
    if (!queued) {queued = true; requestAnimationFrame(updatePosition);}
  }
  window.addEventListener('scroll', queuePosition, {passive: true});
  window.addEventListener('resize', queuePosition);
  queuePosition();
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('resume-in-view');
        observer.unobserve(entry.target);
      }
    }, {threshold: .08});
    section.querySelectorAll('.resume-reading-entry').forEach(entry => observer.observe(entry));
  }
})();
