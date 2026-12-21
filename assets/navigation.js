// Native disclosure menus also work without JavaScript.
(() => {
  const header = document.querySelector('.site-header');
  if (!header) return;
  const menus = header.querySelectorAll('details');
  const close = event => {
    for (const menu of menus) {
      if (menu.open && (!menu.contains(event.target) || event.target.closest('a'))) menu.open = false;
    }
  };
  document.addEventListener('click', close);
  document.addEventListener('focusin', event => {
    for (const menu of menus) {
      if (menu.open && !menu.contains(event.target)) menu.open = false;
    }
  });
  header.addEventListener('keydown', event => {
    const menu = event.target.closest('details[open]');
    if (event.key === 'Escape' && menu) {
      menu.open = false;
      menu.querySelector('summary').focus();
    }
  });

  // Open the relevant section for bookmarks from the former profile.
  if (document.querySelector('.contribution-list')) {
    const revealContribution = () => {
      const target = document.getElementById(location.hash.slice(1));
      if (target?.matches('.contribution-list summary')) target.parentElement.open = true;
    };
    revealContribution();
    window.addEventListener('hashchange', revealContribution);
  }

  // Research and Publications are two destinations in the same document.
  if (document.body.classList.contains('publications-page')) {
    // The single-file preview shortens same-page links to just the fragment.
    const links = header.querySelectorAll('a[href$="/pub.html"], a[href$="#publications-heading"]');
    const markSection = () => {
      const inPublications = document.querySelector('.published-papers :target');
      for (const link of links) {
        const current = Boolean(link.hash) === Boolean(inPublications);
        link.classList.toggle('active', current);
        if (current) link.setAttribute('aria-current', inPublications ? 'location' : 'page');
        else link.removeAttribute('aria-current');
      }
    };
    markSection();
    window.addEventListener('hashchange', markSection);
    window.addEventListener('pageshow', markSection);

    // Share a permanent public URL, never a local file path or a preview address.
    const base = document.querySelector('link[rel="canonical"]')?.href
      || 'https://zijguo.github.io/research/pub.html';
    const status = document.createElement('div');
    status.className = 'sr-only';
    status.setAttribute('role', 'status');
    document.body.append(status);

    const offerManualCopy = (button, url) => {
      const field = document.createElement('input');
      field.className = 'paper-url';
      field.readOnly = true;
      field.value = url;
      field.setAttribute('aria-label', 'Paper link. Press Control+C or Command+C to copy.');
      button.after(field);
      field.focus();
      field.select();
      field.addEventListener('blur', () => field.remove(), { once: true });
      field.addEventListener('keydown', event => {
        if (event.key === 'Escape') button.focus();
      });
    };

    for (const article of document.querySelectorAll('.publication-entry[id]')) {
      const title = article.querySelector('p > a:not(.resource-link)');
      if (!title) continue;
      const name = title.textContent.trim().replace(/\s+/g, ' ').replace(/\.$/, '');
      const url = new URL('#' + article.id, base).href;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'paper-link';
      button.setAttribute('aria-label', 'Copy link — ' + name);
      button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg><span>Copy link</span>';
      const label = button.lastElementChild;
      let reset;
      button.addEventListener('click', async () => {
        clearTimeout(reset);
        label.textContent = 'Copy link';
        status.textContent = '';
        try {
          await navigator.clipboard.writeText(url);
          label.textContent = 'Copied';
          status.textContent = 'Link copied: ' + name;
          reset = setTimeout(() => { label.textContent = 'Copy link'; }, 2200);
        } catch {
          offerManualCopy(button, url);
        }
      });
      title.parentElement.append(' ', button);
    }
  }
})();
