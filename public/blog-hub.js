(() => {
  const pageSize = 9;
  const fold = (value) => value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');

  function enhance(root) {
    if (!root || root.dataset.enhanced) return;
    root.dataset.enhanced = 'true';

    const form = root.querySelector('[data-blog-dates]');
    const from = form.elements.namedItem('from');
    const to = form.elements.namedItem('to');
    const today = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit', day: '2-digit',
    }).formatToParts(new Date());
    const part = (type) => today.find((entry) => entry.type === type).value;
    from.min = `${part('year')}-${part('month')}-${part('day')}`;
    to.min = from.min;
    const updateReturnDate = () => {
      to.min = from.value || from.min;
      if (from.value && (!to.value || to.value < from.value)) to.value = from.value;
    };
    from.addEventListener('input', updateReturnDate);
    from.addEventListener('change', updateReturnDate);
    if (from.value) updateReturnDate();
    const cards = [...root.querySelectorAll('[data-blog-post]')].map((node) => ({
      node, text: fold(node.textContent), topics: node.dataset.topics.split(' '),
    }));
    if (!cards.length) return;

    const search = root.querySelector('input[type="search"]');
    const buttons = [...root.querySelectorAll('[data-blog-topic]')];
    const count = root.querySelector('[data-blog-count]');
    const more = root.querySelector('[data-blog-more]');
    const empty = root.querySelector('[data-blog-empty]');
    let topic = 'all';
    let limit = pageSize;

    function render(focusNext = false) {
      const words = fold(search.value).trim().split(/\s+/).filter(Boolean);
      const matches = cards.filter((card) => (
        (topic === 'all' || card.topics.includes(topic)) && words.every((word) => card.text.includes(word))
      ));
      const visible = new Set(matches.slice(0, limit));
      cards.forEach((card) => { card.node.hidden = !visible.has(card); });
      buttons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.blogTopic === topic)));
      count.textContent = matches.length > limit ? `${limit}/${matches.length} bài viết` : `${matches.length} bài viết`;
      empty.hidden = matches.length > 0;
      more.hidden = matches.length <= limit;
      if (focusNext) matches[limit - pageSize]?.node.querySelector('a').focus();
    }

    search.addEventListener('input', () => { limit = pageSize; render(); });
    buttons.forEach((button) => button.addEventListener('click', () => {
      topic = button.dataset.blogTopic;
      limit = pageSize;
      render();
      button.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }));
    more.addEventListener('click', () => { limit += pageSize; render(true); });
    empty.querySelector('[data-blog-reset]').addEventListener('click', () => {
      search.value = '';
      topic = 'all';
      limit = pageSize;
      render();
      search.focus();
    });
    render();
    root.querySelectorAll('[data-blog-controls]').forEach((control) => { control.hidden = false; });
  }

  window.cmEnhanceBlogHub = enhance;
  document.querySelectorAll('[data-blog-hub]').forEach((root) => enhance(root));
})();
