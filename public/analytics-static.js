(() => {
  if (location.hostname !== 'www.carmatch.vn' || window.gtag) return;

  const measurementId = 'G-7RGKVMJS7Q';
  const pageLocation = location.origin + location.pathname;
  const pageReferrer = document.referrer.split(/[?#]/, 1)[0];
  const blogPath = location.pathname.replace(/\/$/, '');
  if (/^\/blog(?:\/[a-z0-9-]+)?$/.test(blogPath)) {
    try {
      const key = 'carmatch_blog_landing_v1';
      const previous = JSON.parse(sessionStorage.getItem(key) || 'null');
      const referrer = document.referrer ? new URL(document.referrer) : null;
      const sameSite = referrer?.origin === location.origin;
      const now = Date.now();
      const continuing = sameSite && referrer.pathname.replace(/\/$/, '') === previous?.lastPath
        && now >= previous.at && now - previous.at <= 30 * 60 * 1000;
      const campaign = new URLSearchParams();
      const search = new URLSearchParams(location.search);
      for (const name of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid']) {
        if (search.has(name)) campaign.set(name, search.get(name).slice(0, 200));
      }
      sessionStorage.setItem(key, JSON.stringify({
        landing: continuing ? previous.landing : blogPath,
        referrerHost: continuing ? previous.referrerHost : !sameSite ? referrer?.hostname || null : null,
        campaign: continuing ? previous.campaign : campaign.toString(),
        lastPath: blogPath,
        article: blogPath.startsWith('/blog/') ? blogPath.slice(6) : continuing ? previous.article : null,
        startedAt: continuing ? previous.startedAt : now,
        at: now,
      }));
    } catch {
      // Browsing with storage disabled still supports the same booking flow.
    }
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', measurementId, { send_page_view: false, page_location: pageLocation, page_referrer: pageReferrer });
  window.gtag('event', 'page_view', { page_location: pageLocation, page_referrer: pageReferrer });

  let loaded = false;
  function loadTag() {
    if (loaded) return;
    loaded = true;
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(tag);
  }
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadTag, { timeout: 4000 });
  } else {
    window.setTimeout(loadTag, 3500);
  }

  document.addEventListener('click', (event) => {
    const link = event.target?.closest?.('a[href]');
    if (!link) return;
    const url = new URL(link.href, location.href);
    const channel = url.protocol === 'tel:' ? 'phone' : url.hostname === 'zalo.me' ? 'zalo' : '';
    const blogAction = link.dataset.blogAction;
    const action = blogAction || link.dataset.cta;
    if (!channel && !action) return;
    const payload = {
      page_location: pageLocation,
      page_path: location.pathname,
      ...(action ? { action } : {}),
      ...(url.origin === location.origin ? { target_path: url.pathname } : {}),
    };
    if (channel) {
      window.gtag('event', channel === 'phone' ? 'cm_phone_click' : 'cm_zalo_click', {
        ...payload,
        contact_channel: channel,
      });
    }
    if (blogAction && location.pathname.startsWith('/blog/')) {
      window.gtag('event', 'blog_conversion_click', {
        ...payload,
        article_slug: location.pathname.split('/')[2],
      });
    } else if (!channel && action) {
      window.gtag('event', 'cm_cta_click', payload);
    }
    loadTag();
  });

  document.addEventListener('submit', (event) => {
    const form = event.target;
    const action = form.dataset?.cta;
    if (!action) return;
    const url = new URL(form.action, location.href);
    if (url.origin !== location.origin) return;
    window.gtag('event', 'cm_cta_click', {
      action,
      cta: action,
      page_location: pageLocation,
      page_path: location.pathname,
      target_path: url.pathname,
    });
    loadTag();
  });
})();
