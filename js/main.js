{
  const $ = (i) => document.getElementById(i),
    c = $('bkv'),
    bar = $('bkbar');
  let K = null;
  const put = (b) => {
    bar.replaceChildren();
    const mk = (t, a, z, f) => {
      const e = document.createElement('button');
      e.type = 'button';
      e.textContent = t;
      e.style.setProperty('--c1', a);
      e.style.setProperty('--c2', z);
      e.onclick = f;
      bar.append(e);
      return e;
    };
    if (!b) K.books.forEach((q, i) => mk(q.n, q.cloth, q.ink, () => K.open(i)));
    else {
      b.bt.forEach((t, i) =>
        mk(t, ['#f0231c', '#ffd92e', '#ff9fcb'][i], i ? '#141212' : '#fff', () => K.press(i)),
      );
      mk('Put it back', '#ffffff24', '#fff', () => K.open(-1));
    }
    $('bksaid').textContent = b ? b.n + ' is open' : '';
  };
  document.fonts
    .load('600 20px Newsreader')
    .catch(() => 0)
    .then(() => {
      try {
        K = self.CASE = bookcase(c, (b) => {
          const f = bar.contains(document.activeElement);
          put(b);
          if (f) bar.firstChild.focus({ preventScroll: true });
        });
        put(null);
        requestAnimationFrame(() => requestAnimationFrame(() => c.classList.add('on')));
      } catch (x) {
        bar.hidden = true;
      }
    });
}
