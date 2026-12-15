import {
  compact,
  allowedChange,
  fieldKey,
  fieldType,
  skipElement,
  textKind,
  editableLink,
} from './editorialFields.mjs';

let loaded;
export function watchWebsiteCopy(route) {
  const path = route.replace(/\/+$/, '') || '/';
  const modifiedLinks = new WeakSet();
  // Let the browser follow the published href instead of the original React Router "to".
  function followEditedLink(event) {
    const link = event.target.closest?.('a');
    if (link && modifiedLinks.has(link)) event.stopPropagation();
  }
  let observer,
    disposed = false,
    frame;
  const root = document.getElementById('root');
  if (!root || !document.querySelector('meta[name="website-copy"]')) return;
  loaded ||= fetch('/data/editor/published.json')
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null);
  loaded.then((all) => {
    const edits = all?.[path];
    if (!edits || disposed) return;
    root.addEventListener('click', followEditedLink, true);
    const touched = new WeakMap();
    function visit(n, parentTag = '') {
      if (n.nodeType === 3) {
        const text = compact(n.data),
          kind = textKind(parentTag, text);
        if (!kind || touched.get(n) === text) return;
        const next = edits[fieldKey(kind, text)];
        if (allowedChange(kind, next) && next !== text) {
          touched.set(n, next);
          n.data = n.data.replace(/\S(?:[\s\S]*\S)?/u, () => next);
        }
        return;
      }
      const tag = n.localName,
        get = (k) => n.getAttribute(k);
      if (!tag || skipElement(tag, get, path)) return;
      if (tag === 'a' && editableLink(get('href'))) {
        const next = edits[fieldKey('link', get('href'))];
        if (allowedChange('link', next) && next !== get('href') && touched.get(n) !== get('href')) {
          modifiedLinks.add(n);
          touched.set(n, next);
          n.setAttribute('href', next);
        }
      }
      if (tag === 'img' && get('src')) {
        const src = get('src'),
          next = edits[fieldKey('image', src)],
          alt = edits[fieldKey('alt', src)];
        if (allowedChange('alt', alt) && get('alt') !== alt) n.alt = alt;
        if (allowedChange('image', next) && src !== next && touched.get(n) !== src) {
          touched.set(n, next);
          n.removeAttribute('sizes');
          n.removeAttribute('srcset');
          n.closest('picture')
            ?.querySelectorAll('source')
            .forEach((s) => {
              s.srcset = next;
            });
          n.setAttribute('src', next);
        }
      }
      for (const c of n.childNodes) visit(c, fieldType(tag, parentTag));
    }
    function apply() {
      frame = undefined;
      if (disposed || (window.location.pathname.replace(/\/+$/, '') || '/') !== path) return;
      const main = root.querySelector('main');
      if (!main) return;
      observer.disconnect();
      visit(main);
      if (edits.seoTitle && document.title !== edits.seoTitle) document.title = edits.seoTitle;
      for (const [key, tags] of Object.entries({
        seoTitle: ['og:title', 'twitter:title'],
        seoDescription: ['description', 'og:description', 'twitter:description'],
        shareImage: ['og:image', 'twitter:image'],
      })) {
        if (!edits[key]) continue;
        for (const tag of tags) {
          const meta = document.querySelector('meta[name="' + tag + '"],meta[property="' + tag + '"]');
          if (meta && meta.content !== edits[key]) meta.content = edits[key];
        }
      }
      listen();
    }
    function listen() {
      const options = {
        subtree: true,
        childList: true,
        characterData: true,
        attributeFilter: ['href', 'src', 'content'],
      };
      observer.observe(root, options);
      observer.observe(document.head, options);
    }
    observer = new MutationObserver(() => {
      if (!frame) frame = requestAnimationFrame(apply);
    });
    listen();
    apply();
  });
  return () => {
    disposed = true;
    root.removeEventListener('click', followEditedLink, true);
    observer?.disconnect();
    if (frame) cancelAnimationFrame(frame);
  };
}
