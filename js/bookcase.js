/* The bookcase: take a book out, open it, and there's a screen inside with the characters getting on with their lives */
(() => {
  'use strict';
  const T = THREE,
    slow = matchMedia('(prefers-reduced-motion:reduce)').matches,
    cl = (v, a, b) => (v < a ? a : v > b ? b : v),
    mix = (a, b, k) => a + (b - a) * k,
    ease = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2),
    out = (k) => 1 - (1 - k) ** 3;
  let sd = 7;
  const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    rr = (a, b) => a + (b - a) * rn();

  /* ---------- the little screens: 128 by 104, four tones ---------- */
  const W = 128,
    H = 104,
    FT = {
      A: 23530,
      B: 27566,
      C: 14627,
      D: 27502,
      E: 31143,
      F: 31140,
      G: 14699,
      H: 23533,
      I: 29847,
      J: 4714,
      K: 23469,
      L: 18727,
      M: 24557,
      N: 27501,
      O: 11114,
      P: 27556,
      Q: 11123,
      R: 27565,
      S: 14478,
      T: 29842,
      U: 23407,
      V: 23402,
      W: 23549,
      X: 23213,
      Y: 23186,
      Z: 29351,
      '?': 25218,
      '!': 9346,
      '.': 2,
      ',': 20,
      '\u2019': 9216,
      '-': 448,
      '…': 5,
      1: 11415,
      8: 31727,
    };
  /* letters are 3 by 5, packed top row first */
  const G3 = {
    A: '010101111101101',
    B: '110101110101110',
    C: '011100100100011',
    D: '110101101101110',
    E: '111100110100111',
    F: '111100110100100',
    G: '011100101101011',
    H: '101101111101101',
    I: '111010010010111',
    J: '001001001101010',
    K: '101101110101101',
    L: '100100100100111',
    M: '101111111101101',
    N: '110101101101101',
    O: '010101101101010',
    P: '110101110100100',
    Q: '010101101110011',
    R: '110101110101101',
    S: '011100010001110',
    T: '111010010010010',
    U: '101101101101111',
    V: '101101101101010',
    W: '101101111111101',
    X: '101101010101101',
    Y: '101101010010010',
    Z: '111001010100111',
    '?': '110001010000010',
    '!': '010010010000010',
    '.': '000000000000010',
    ',': '000000000010100',
    '’': '010010000000000',
    '-': '000000111000000',
    '…': '000000000000101',
    8: '111101111101111',
  };
  const SC = () => {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const x = c.getContext('2d');
    let P = ['#111', '#555', '#aaa', '#eee'];
    const R = (k, a, b, w, h) => {
        x.fillStyle = P[k];
        x.fillRect(Math.round(a), Math.round(b), w, h);
      },
      say = (t, a, b, k = 0) => {
        a = Math.round(a);
        b = Math.round(b);
        x.fillStyle = P[k];
        for (const q of t.toUpperCase()) {
          const g = G3[q];
          if (g)
            for (let i = 0; i < 15; i++)
              if (g[i] === '1') x.fillRect(a + (i % 3), b + ((i / 3) | 0), 1, 1);
          a += 4;
        }
      },
      bub = (t, a, b) => {
        const L = t.split('|'),
          w = Math.max(...L.map((q) => q.length)) * 4 + 5,
          h = L.length * 7 + 4;
        a = cl(Math.round(a - w / 2), 2, W - w - 2);
        b = Math.max(2, Math.round(b - h));
        R(0, a + 1, b, w - 2, h);
        R(0, a, b + 1, w, h - 2);
        R(3, a + 1, b + 1, w - 2, h - 2);
        R(0, a + (w >> 1) - 1, b + h, 4, 2);
        R(3, a + (w >> 1), b + h - 1, 2, 2);
        L.forEach((q, i) => say(q, a + 3, b + 3 + i * 7));
      },
      heart = (a, b, k = 0) => {
        R(k, a, b, 2, 2);
        R(k, a + 3, b, 2, 2);
        R(k, a, b + 1, 5, 2);
        R(k, a + 1, b + 3, 3, 1);
        R(k, a + 2, b + 4, 1, 1);
      },
      man = (X, Y, o = {}) => {
        const d = o.d || 1,
          s = o.w != null ? Math.sin(o.w) : 0,
          c = o.c ?? 0,
          f = (k, a, b, w, h) => R(k, X + (d > 0 ? a : -a - w), Y + b, w, h),
          dn = o.kneel ? 7 : o.sit ? 6 : 0;
        if (o.kneel) {
          f(o.l ?? 3, -4, -3, 8, 3);
          f(0, 3, -1, 3, 1);
        } else if (o.sit) {
          f(o.l ?? 3, -2, -8, 8, 3);
          f(o.l ?? 3, 4, -6, 2, 6);
          f(0, 4, -1, 4, 1);
        } else {
          f(o.l ?? 3, -3 + s * 2.4, -9, 3, 9);
          f(o.l ?? 3, 1 - s * 2.4, -9, 3, 9);
          f(0, -3 + s * 2.4, -1, 4, 1);
          f(0, 1 - s * 2.4, -1, 4, 1);
        }
        f(c, -4, -20 + dn, 9, o.kneel || o.sit ? 11 : 12);
        if (!o.shirt) {
          f(c, -6, -12 + dn, 3, 6);
          f(3, 1, -20 + dn, 3, 4);
          f(c ? 0 : 1, -1, -17 + dn, 2, 8);
        } else f(2, -1, -17 + dn, 2, 8);
        if (o.arm) {
          f(c, 3, -18 + dn, 8, 2);
          f(3, 10, -18 + dn, 2, 2);
        }
        f(3, -3, -28 + dn, 8, 8);
        f(0, -4, -31 + dn, 9, 4);
        f(0, -5, -29 + dn, 3, 7);
        f(0, 2, -31 + dn, 4, 2);
        f(0, 3, -25 + dn, 1, 2);
        f(2, 5, -24 + dn, 1, 1);
        if (o.hat) {
          f(0, -6, -31 + dn, 13, 2);
          f(0, -4, -38 + dn, 9, 8);
          f(2, -4, -33 + dn, 9, 1);
        }
      },
      lady = (X, Y, o = {}) => {
        const d = o.d || 1,
          s = o.w != null ? Math.round(Math.sin(o.w)) : 0,
          c = o.c ?? 1,
          f = (k, a, b, w, h) => R(k, X + (d > 0 ? a : -a - w), Y + b, w, h);
        for (let i = 0; i < 15; i++) {
          const w = 7 + ((i * 0.55) | 0);
          f(c, -(w >> 1) + (i > 9 ? s : 0), -15 + i, w, 1);
        }
        f(c ? 0 : 1, 0, -14, 1, 12);
        f(c, -3, -20, 7, 6);
        f(3, -1, -21, 4, 3);
        f(3, -1, -18, 2, 6);
        if (o.arm) {
          f(3, 3, -18, 7, 2);
        }
        if (o.fl) {
          for (const [a, b] of [
            [5, -20],
            [7, -22],
            [9, -20],
            [7, -18],
          ])
            f(0, a, b, 3, 3);
          for (const [a, b] of [
            [6, -19],
            [8, -21],
          ])
            f(3, a, b, 1, 1);
        }
        f(3, -3, -28, 8, 8);
        f(0, -4, -31, 9, 4);
        f(0, -5, -29, 3, 5);
        if (o.long) {
          f(0, -6, -29, 4, 16);
        } else f(0, -7, -31, 4, 4);
        f(0, 3, -25, 1, 2);
        if (o.hat) {
          f(c, -6, -32, 14, 2);
          f(c, -4, -36, 9, 5);
          f(3, -4, -33, 9, 1);
        }
      };
    return { c, x, R, say, bub, heart, man, lady, pal: (p) => (P = p) };
  };
  const near = (o, x, sp, dt) => {
    const q = x - o.x;
    if (Math.abs(q) < 1) {
      o.x = x;
      return true;
    }
    o.d = q > 0 ? 1 : -1;
    o.x += Math.sign(q) * Math.min(Math.abs(q), sp * dt);
    o.w += dt * 9;
    return false;
  };

  const BOOKS = [
    {
      n: 'Pride and Prejudice',
      a: 'Jane Austen',
      cloth: '#f0231c',
      ink: '#ffe9c9',
      pal: ['#33101a', '#a13a52', '#ffb1c0', '#fff1ee'],
      bt: ['Write to her', 'Propose', 'Go for a swim'],
      make(s) {
        let m = { x: 60, d: 1, w: 0 },
          act = 0,
          t0 = 0,
          asked = 0,
          e = { x: 140, d: -1, w: 0 },
          go = 100,
          th = 0;
        const TH = [
          'she is|tolerable',
          'no she|isn’t',
          'i was rude|at the ball',
          'her eyes|though',
          'i hate|dancing',
        ];
        const room = (t) => {
          const { R } = s;
          R(2, 0, 0, W, H);
          for (let i = 0; i < 16; i++) R(3, i * 8 + 3, 6 + (i % 2) * 3, 1, 60);
          R(1, 0, 74, W, 1);
          R(1, 0, 75, W, 30);
          for (let i = 0; i < 7; i++) R(0, i * 20 - 6, 80 + (i % 2) * 9, 14, 1);
          R(0, 12, 14, 26, 34);
          R(1, 14, 16, 22, 30);
          R(3, 29, 19, 4, 4);
          R(0, 24, 16, 1, 30);
          R(0, 14, 30, 22, 1);
          R(3, 8, 12, 4, 40);
          R(3, 38, 12, 4, 40);
          R(0, 86, 34, 2, 44);
          R(0, 122, 34, 2, 44);
          R(3, 84, 30, 42, 6);
          R(0, 84, 29, 42, 1);
          R(3, 88, 58, 34, 12);
          R(0, 88, 70, 34, 6);
          R(1, 90, 60, 9, 7);
          R(3, 85, 36, 5, 22);
          R(0, 52, 30, 14, 24);
          R(3, 54, 32, 10, 20);
          R(2, 56, 34, 3, 14);
          R(0, 46, 64, 24, 2);
          R(0, 47, 66, 2, 12);
          R(0, 67, 66, 2, 12);
          R(3, 63, 57, 2, 7);
          R(0, 63, 56 - (((t * 6) % 2) | 0), 2, 1);
        };
        return {
          act(i) {
            act = i + 1;
            t0 = 0;
            if (i === 1) {
              e.x = 138;
              asked++;
            }
          },
          draw(t, dt) {
            t0 += dt;
            if (act === 3) {
              const { R } = s;
              R(3, 0, 0, W, 40);
              R(2, 0, 34, W, 8);
              for (let i = 0; i < 9; i++)
                R(1, i * 15 - 3, 30 - ((i * 7) % 9), 12, 10 + ((i * 7) % 9));
              const y = 42;
              for (let j = 0; j < 62; j += 3) R(j % 6 ? 2 : 1, 0, y + j, W, 3);
              for (let i = 0; i < 14; i++)
                R(3, (i * 23 + t * 9 * (i % 2 ? 1 : -1) + 500) % W, y + 4 + i * 4, 9, 1);
              const X = 20 + ((t0 * 13) % 96);
              if (t0 < 9) {
                s.man(X, 64 + Math.sin(t * 4) * 1.5, { d: 1, c: 3, shirt: 1, arm: 1, l: 2 });
                R(2, X - 14, 62, 32, 14);
                for (let i = 0; i < 4; i++) R(3, X - 12 + i * 8, 62 + (i % 2), 6, 1);
                if (t0 > 1.2 && t0 < 6) s.bub('this isn’t|in the book', X, 30);
                return;
              }
              act = 0;
            }
            room(t);
            if (act === 1) {
              if (near(m, 50, 34, dt) && t0 < 12) {
                m.d = 1;
                s.man(48, 78, { d: 1, sit: 1, arm: 1 });
                const n = Math.min(9, (t0 * 1.1) | 0);
                for (let i = 0; i < n; i++)
                  (s.R(3, 72 + ((i * 7) % 13), 76 - i * 2, 9, 5),
                    s.R(0, 72 + ((i * 7) % 13), 76 - i * 2, 9, 1));
                s.bub(
                  t0 < 3
                    ? 'dear miss|bennet'
                    : t0 < 6
                      ? 'be not|alarmed'
                      : t0 < 9
                        ? 'also your|mother…'
                        : '8 pages|later',
                  56,
                  40,
                );
                return;
              }
              if (t0 > 12) act = 0;
            }
            if (act === 2) {
              near(m, 56, 34, dt);
              if (t0 < 9.5) {
                near(e, 82, 30, dt);
              } else near(e, 150, 34, dt);
              const k = t0 > 2.6 && t0 < 9.5;
              s.man(m.x, 86, { d: 1, kneel: k, arm: k, w: k ? null : m.w });
              s.lady(e.x, 86, { d: t0 < 9.5 ? -1 : 1, w: t0 < 2.4 || t0 > 9.5 ? e.w : null });
              if (t0 > 2.8 && t0 < 5.6) s.bub('in vain i|have struggled', 58, 48);
              if (t0 > 5.6 && t0 < 9.4) s.bub(asked % 2 ? 'no.' : 'yes!', 84, 50);
              if (t0 > 5.8 && asked % 2 === 0)
                for (let i = 0; i < 7; i++)
                  s.heart(20 + i * 15, 60 - (((t0 - 5.8) * 14 + i * 13) % 60));
              if (t0 > 9.5 && t0 < 13 && asked % 2) s.bub('oh', m.x, 54);
              if (t0 > 14) act = 0;
              return;
            }
            if ((th -= dt) < -6) th = 3.4;
            if (near(m, go, 17, dt)) {
              go = m.x > 70 ? 26 : 104;
            }
            s.man(m.x, 86, { d: m.d, w: m.w });
            if (th > 0) s.bub(TH[((t / 9.4) | 0) % TH.length], m.x, 54);
          },
        };
      },
    },
    {
      n: 'Mrs Dalloway',
      a: 'Virginia Woolf',
      cloth: '#ffd92e',
      ink: '#1c1512',
      pal: ['#23203f', '#5d63a8', '#c3cdf2', '#fdfbe8'],
      bt: ['Buy the flowers', 'Strike the hour', 'Throw the party'],
      make(s) {
        let m = { x: 20, d: 1, w: 0 },
          act = 0,
          t0 = 0,
          fl = 0,
          cx = 150,
          th = 0;
        const TH = [
          'what a|lark',
          'what a|plunge',
          'the war|was over',
          'peter would|hate this',
          'it’s june',
        ];
        return {
          act(i) {
            act = i + 1;
            t0 = 0;
          },
          draw(t, dt) {
            t0 += dt;
            const { R } = s;
            if (act === 3) {
              R(1, 0, 0, W, H);
              for (let i = 0; i < 8; i++) R(2, i * 16, 0, 8, 70);
              R(0, 0, 74, W, 30);
              R(2, 0, 72, W, 2);
              R(3, 58, 4, 12, 3);
              for (let i = 0; i < 5; i++) R(3, 52 + i * 6, 8 + Math.abs(i - 2) * -1 + 2, 2, 4);
              for (let i = 0; i < 6; i++) {
                const X = 12 + i * 21,
                  b = Math.sin(t * 5 + i * 1.7) * 2;
                i % 2
                  ? s.lady(X, 92 + b, { d: i % 4 < 2 ? 1 : -1, c: i % 3 ? 3 : 2, arm: 1 })
                  : s.man(X, 92 + b, { d: i % 4 < 2 ? 1 : -1, c: 0, arm: i % 3 === 0 });
              }
              if (t0 > 1.5) {
                const y = Math.min(96, 70 + t0 * 6);
                s.lady(64, y, { d: 1, c: 2, fl: 1 });
              }
              if (t0 > 4 && t0 < 8) s.bub('there|she was', 64, 58);
              if (t0 > 12) act = 0;
              return;
            }
            R(3, 0, 0, W, H);
            R(2, 0, 60, W, 20);
            for (let i = 0; i < 5; i++) {
              const X = i * 28 - 6;
              R(i % 2 ? 1 : 2, X, 24 + ((i * 5) % 9), 26, 56);
              for (let a = 0; a < 2; a++)
                for (let b = 0; b < 2; b++) R(3, X + 4 + a * 10, 30 + ((i * 5) % 9) + b * 11, 6, 7);
              R(0, X, 60, 26, 20);
              R(i === 2 ? 3 : 2, X + 3, 63, 20, 12);
            }
            R(0, 100, 2, 14, 60);
            R(2, 102, 4, 10, 56);
            R(3, 101, 8, 12, 12);
            R(0, 106, 10, 1, 5);
            R(0, 106, 14, 4, 1);
            R(0, 104, -4, 6, 7);
            R(3, 50, 53, 33, 8);
            R(0, 50, 61, 33, 1);
            s.say('flowers', 53, 55, 0);
            for (let i = 0; i < 6; i++) R(0, 54 + i * 3, 68 + (i % 2), 2, 2);
            R(1, 0, 80, W, 3);
            R(2, 0, 83, W, 21);
            cx -= dt * 34;
            if (cx < -60) cx = 190 + rn() * 140;
            R(0, cx, 86, 36, 9);
            R(0, cx + 8, 78, 20, 9);
            R(3, cx + 11, 80, 6, 5);
            R(3, cx + 19, 80, 6, 5);
            R(1, cx + 4, 93, 7, 5);
            R(1, cx + 25, 93, 7, 5);
            if (act === 2) {
              for (let i = 0; i < 4; i++) {
                const r = (t0 * 16 + i * 15) % 62;
                s.x.strokeStyle = '#23203f';
                s.x.globalAlpha = 1 - r / 62;
                s.x.lineWidth = 1.4;
                s.x.beginPath();
                s.x.arc(107, 14, r + 2, 0, 7);
                s.x.stroke();
              }
              s.x.globalAlpha = 1;
              if (t0 > 1) s.bub('the leaden|circles', 60, 34);
              if (t0 > 8) act = 0;
            }
            if (act === 1) {
              if (t0 < 3.2) {
                near(m, 66, 30, dt);
              } else if (t0 < 4.6) {
                fl = 1;
                return;
              }
              if (t0 > 4.6 && t0 < 8) s.bub('i’ll buy them|myself', m.x, 50);
              if (t0 > 9) act = 0;
            } else if (!act || act === 2) {
              m.x += dt * 13;
              m.d = 1;
              m.w += dt * 8;
              if (m.x > 140) {
                m.x = -12;
                fl = 0;
              }
            }
            s.lady(m.x, 82, { d: m.d, w: m.w, hat: 1, c: 1, fl });
            if ((th -= dt) < -6) th = 3.2;
            if (th > 0 && !act) s.bub(TH[((t / 9.2) | 0) % TH.length], m.x, 46);
          },
        };
      },
    },
    {
      n: 'Frankenstein',
      a: 'Mary Shelley',
      cloth: '#0f6a4d',
      ink: '#d9ffe4',
      pal: ['#0c2418', '#2c7a4d', '#9fdc8f', '#f1ffdc'],
      bt: ['Lightning', 'Say hello', 'Read him a book'],
      make(s) {
        let up = 0,
          act = 0,
          t0 = 0,
          v = { x: 30, d: 1, w: 0 },
          m = { x: 84, d: -1, w: 0 };
        const mon = (X, Y, o = {}) => {
          const f = (k, a, b, w, h) => s.R(k, X + ((o.d || 1) > 0 ? a : -a - w), Y + b, w, h),
            q = o.w != null ? Math.sin(o.w) * 2 : 0,
            z = o.sit ? 8 : 0;
          if (!o.sit) {
            f(0, -5 + q, -11, 5, 11);
            f(0, 2 - q, -11, 5, 11);
          } else {
            f(0, -4, -8, 12, 5);
            f(0, 6, -6, 4, 6);
          }
          f(0, -7, -28 + z, 15, 18);
          f(2, -1, -26 + z, 3, 9);
          f(2, -9, -26 + z, 3, 14);
          if (o.wave) {
            f(2, 8, -38 + z + Math.sin(t2 * 9) * 2, 3, 13);
          } else f(2, 8, -26 + z, 3, 14);
          f(2, -5, -40 + z, 12, 12);
          f(0, -6, -43 + z, 14, 5);
          f(0, -6, -40 + z, 2, 4);
          f(0, 2, -35 + z, 2, 2);
          f(0, -1, -35 + z, 1, 2);
          f(0, 1, -31 + z, 5, 1);
          f(0, -7, -32 + z, 2, 3);
          f(3, 7, -32 + z, 2, 3);
          if (o.book) {
            f(3, 5, -20, 11, 8);
            f(0, 10, -20, 1, 8);
          }
        };
        let t2 = 0;
        return {
          act(i) {
            act = i + 1;
            t0 = 0;
          },
          draw(t, dt) {
            t0 += dt;
            t2 = t;
            const { R } = s,
              fl = act === 1 && t0 < 2.4 && Math.random() < 0.4;
            R(fl ? 3 : 1, 0, 0, W, H);
            for (let i = 0; i < 7; i++)
              for (let j = 0; j < 5; j++) R(fl ? 2 : 0, i * 20 + (j % 2) * 10 - 4, j * 15, 18, 1);
            R(0, 44, 6, 34, 34);
            R(fl ? 3 : 1, 46, 8, 30, 30);
            R(0, 60, 8, 2, 30);
            if (fl) {
              R(3, 66, 8, 2, 9);
              R(3, 63, 16, 4, 2);
              R(3, 62, 17, 2, 12);
              R(3, 59, 28, 4, 2);
            }
            R(0, 0, 80, W, 24);
            R(1, 0, 80, W, 1);
            R(2, 6, 54, 18, 3);
            R(0, 7, 57, 2, 23);
            R(0, 21, 57, 2, 23);
            R(3, 9, 45, 5, 9);
            R(2, 9, 49, 5, 5);
            R(3, 16, 48, 4, 6);
            for (let i = 0; i < 3; i++) R(3, 10 + i, 42 - ((t * 9 + i * 7) % 16), 1, 1);
            if (!up) {
              R(2, 66, 66, 54, 4);
              R(0, 70, 70, 3, 14);
              R(0, 113, 70, 3, 14);
              R(1, 72, 56, 34, 10);
              R(2, 104, 55, 11, 11);
              R(0, 112, 53, 4, 13);
              R(0, 108, 59, 1, 2);
              if (act !== 1) {
                s.man(v.x, 90, { d: 1, w: null, c: 3, l: 0 });
                if (t % 8 < 3) s.bub('almost|done', v.x + 4, 56);
              }
            }
            if (act === 1) {
              if (t0 < 2.4) {
                s.man(v.x, 90, { d: 1, c: 3, l: 0, arm: 1 });
              } else {
                up = 1;
                m.x = 88;
                mon(88, 92, { d: -1 });
                if (t0 < 5) {
                  s.man(v.x, 90, { d: 1, c: 3, l: 0 });
                  s.bub('oh no', v.x + 4, 56);
                } else {
                  v.x -= dt * 44;
                  v.w += dt * 14;
                  s.man(v.x, 90, { d: -1, c: 3, l: 0, w: v.w });
                  if (t0 > 6.4) s.bub('dad?', m.x, 46);
                }
                if (t0 > 10) act = 0;
              }
              return;
            }
            if (up) {
              if (act === 2) {
                mon(m.x, 92, { d: -1, wave: 1 });
                s.bub(t0 < 4 ? 'hello' : 'please|stay', m.x, 46);
                if (t0 > 8) act = 0;
              } else if (act === 3) {
                mon(m.x, 92, { d: -1, sit: 1, book: 1 });
                s.bub(t0 < 3.4 ? 'paradise|lost' : t0 < 7 ? '…' : 'this is|about me', m.x - 4, 48);
                if (t0 > 12) act = 0;
              } else {
                if (near(m, 60 + Math.sin(((t / 7) | 0) * 2.3) * 44, 14, dt)) m.w = 0;
                mon(m.x, 92, { d: m.d, w: m.w || null });
                if (t % 9 < 2.6) s.bub('hungry', m.x, 46);
              }
            } else if (act > 1) {
              s.bub('he isn’t|awake', 64, 40);
              if (t0 > 3) act = 0;
            }
          },
        };
      },
    },
    {
      n: 'Wuthering Heights',
      a: 'Emily Brontë',
      cloth: '#3d2f63',
      ink: '#e8dcff',
      pal: ['#120f26', '#463c78', '#a79bd6', '#f3efff'],
      bt: ['Open the window', 'Slam a door', 'Go out on the moor'],
      make(s) {
        let act = 0,
          t0 = 0,
          m = { x: 40, d: 1, w: 0 },
          go = 96,
          sh = 0;
        const snow = [...Array(46)].map(() => [rn() * W, rn() * H, rr(8, 22)]),
          ghost = (X, Y, t) => {
            const { R } = s;
            for (let i = 0; i < 20; i++)
              R(
                3,
                X - 5 + Math.sin(t * 3 + i * 0.5) * 1.6,
                Y - 20 + i,
                11 - (i > 14 ? i - 14 : 0),
                1,
              );
            R(3, X - 3, Y - 28, 8, 9);
            R(2, X - 6, Y - 30, 5, 17);
            R(2, X - 4, Y - 31, 10, 4);
            R(0, X + 3, Y - 25, 1, 2);
            R(0, X, Y - 25, 1, 2);
            R(3, X + 5, Y - 18, 8, 2);
          };
        return {
          act(i) {
            act = i + 1;
            t0 = 0;
            if (i === 1) sh = 0.7;
          },
          draw(t, dt) {
            t0 += dt;
            const { R } = s;
            if (act === 3) {
              R(1, 0, 0, W, H);
              R(3, 96, 10, 14, 14);
              R(1, 92, 8, 13, 13);
              for (let k = 0; k < 3; k++)
                for (let i = 0; i < W; i += 4) {
                  const h = 16 + k * 12 + Math.sin((i + t0 * (6 + k * 9)) * 0.05 + k * 2) * 7;
                  R([2, 1, 0][k], i, 58 + k * 13 - h * 0.35, 4, 60);
                }
              const tx = 140 - ((t0 * 14) % 190);
              R(0, tx, 42, 3, 34);
              for (let i = 0; i < 9; i++) R(0, tx + i * 2, 44 - i, 9, 2);
              const b = Math.abs(Math.sin(t0 * 8)) * 2;
              s.man(50, 86 - b, { d: 1, w: t0 * 9, c: 0, l: 1 });
              s.lady(72, 86 - b, { d: 1, w: t0 * 9, c: 3, long: 1 });
              if (t0 > 2 && t0 < 6) s.bub('i am|heathcliff', 72, 46);
              if (t0 > 12) act = 0;
              return;
            }
            sh = Math.max(0, sh - dt);
            s.x.save();
            if (sh) s.x.translate((Math.random() - 0.5) * 7, (Math.random() - 0.5) * 4);
            R(1, -6, -6, W + 12, H + 12);
            for (let i = 0; i < 9; i++) R(0, i * 16 - 2, 0, 1, 80);
            R(0, -6, 80, W + 12, 30);
            R(0, 36, 8, 48, 54);
            R(2, 39, 11, 42, 48);
            for (const f of snow) {
              f[1] += f[2] * dt;
              f[0] -= dt * 9;
              if (f[1] > 59 || f[0] < 39) {
                f[1] = 11;
                f[0] = 39 + rn() * 42;
              }
              if (f[0] < 81 && f[1] > 11) R(3, f[0], f[1], 1, 1);
            }
            const op = act === 1 && t0 > 2;
            if (!op || t0 < 8) ghost(60 + Math.sin(t * 0.8) * 6, 56 - (op ? (t0 - 2) * 3 : 0), t);
            if (!op) {
              R(0, 59, 11, 2, 48);
              R(0, 39, 34, 42, 2);
            } else {
              R(0, 30, 9, 6, 52);
              R(0, 84, 9, 6, 52);
              for (let i = 0; i < 16; i++)
                R(3, (i * 31 + t * 40) % W, 20 + ((i * 17 + t * 24) % 64), 2, 1);
            }
            R(3, 99, 52, 28, 16);
            R(0, 97, 66, 31, 14);
            R(3, 101, 54, 10, 8);
            R(0, 4, 24, 18, 56);
            R(2, 6, 26, 14, 54);
            R(0, 17, 52, 2, 2);
            if (sh > 0.1) R(3, 2, 22, 22, 2);
            if (act === 1 && t0 < 14) {
              near(m, 72, 30, dt);
              s.man(m.x, 94, {
                d: -1,
                w: Math.abs(m.x - 72) > 1 ? m.w : null,
                c: 0,
                l: 1,
                arm: t0 > 1.6,
              });
              s.bub(t0 < 2.4 ? 'cathy?' : t0 < 8 ? 'come in' : 'she’s|gone', m.x + 4, 60);
            } else if (act === 2 && t0 < 5) {
              near(m, 30, 60, dt);
              s.man(m.x, 94, { d: -1, c: 0, l: 1, arm: 1 });
              if (t0 > 0.8) s.bub('i am fine', m.x + 14, 60);
            } else {
              if (act) act = 0;
              if (near(m, go, 22, dt)) go = m.x > 70 ? 34 : 104;
              s.man(m.x, 94, { d: m.d, w: m.w, c: 0, l: 1 });
              if (t % 8 < 3) s.bub('let me in', 62, 18);
            }
            s.x.restore();
          },
        };
      },
    },
    {
      n: 'Alice in Wonderland',
      a: 'Lewis Carroll',
      cloth: '#4aa8ff',
      ink: '#0c1c3a',
      pal: ['#12253f', '#3d78b8', '#ffd0dc', '#fffdf3'],
      bt: ['Drink me', 'Eat me', 'Join the tea party'],
      make(s) {
        let k = 1,
          g = 1,
          act = 0,
          t0 = 0,
          m = { x: 30, d: 1, w: 0 },
          go = 96,
          rb = 150;
        const ali = (X, Y, z, o = {}) => {
            const x = s.x;
            x.save();
            x.translate(Math.round(X), Math.round(Y));
            x.scale(z, z);
            s.lady(0, 0, { c: 1, long: 1, ...o });
            s.R(3, -2, -15, 5, 11);
            s.R(0, -4, -32, 10, 1);
            x.restore();
          },
          rab = (X, Y, t) => {
            const { R } = s,
              b = Math.abs(Math.sin(t * 9)) * 4;
            R(3, X - 3, Y - 12 - b, 8, 12);
            R(3, X - 3, Y - 20 - b, 9, 9);
            R(3, X - 2, Y - 29 - b, 2, 10);
            R(3, X + 3, Y - 29 - b, 2, 10);
            R(1, X - 3, Y - 11 - b, 8, 6);
            R(0, X + 3, Y - 17 - b, 1, 2);
            R(0, X + 6, Y - 9 - b, 3, 3);
          };
        return {
          act(i) {
            act = i + 1;
            t0 = 0;
            if (i === 0) g = Math.max(0.32, g * 0.5);
            if (i === 1) g = Math.min(2.7, g * 1.75);
          },
          draw(t, dt) {
            t0 += dt;
            k += (g - k) * (1 - Math.exp(-dt * 2.4));
            const { R } = s;
            if (act === 3) {
              g = 1;
              R(2, 0, 0, W, H);
              for (let i = 0; i < 6; i++) R(1, i * 24 - 4, 20 - ((i * 7) % 11), 20, 22);
              R(3, 0, 78, W, 26);
              R(1, 0, 40, W, 38);
              R(3, 14, 64, 100, 5);
              R(0, 18, 69, 2, 16);
              R(0, 108, 69, 2, 16);
              const J = ['no room!', 'no room!', 'there’s plenty', 'it’s always|tea time'];
              s.man(34, 82, { d: 1, sit: 1, c: 0, hat: 1, arm: t % 2 < 1 });
              rab(64, 72, t * 0.4);
              s.lady(96, 84, { d: -1, c: 1, long: 1, arm: t % 3 < 1 });
              R(3, 14, 64, 100, 6);
              for (let i = 0; i < 6; i++) {
                R(0, 20 + i * 17, 59, 7, 5);
                R(3, 21 + i * 17, 60, 5, 3);
                R(3, 22 + i * 17, 55 - ((t * 5 + i * 3) % 5), 1, 2);
              }
              const q = (t0 / 2.6) | 0;
              if (q < 4) s.bub(J[q], [36, 66, 96, 36][q], q === 3 || q === 0 ? 38 : 42);
              if (t0 > 12) act = 0;
              return;
            }
            for (let j = 0; j < 8; j++)
              for (let i = 0; i < 8; i++) if (j < 5) R((i + j) % 2 ? 2 : 3, i * 16, j * 16, 16, 16);
            R(1, 0, 80, W, 24);
            for (let i = 0; i < 9; i++)
              R(3, ((i * 32) % W) + (i > 3 ? 16 : 0), 80 + (i > 3 ? 12 : 0), 16, 12);
            R(0, 0, 79, W, 1);
            for (let i = 0; i < 4; i++) {
              R(0, 6 + i * 32, 46, 20, 33);
              R(1, 8 + i * 32, 48, 16, 31);
              R(3, 20 + i * 32, 62, 2, 2);
            }
            R(0, 102, 66, 9, 13);
            R(3, 104, 68, 5, 11);
            R(1, 56, 66, 18, 2);
            R(1, 64, 68, 2, 12);
            R(3, 58, 58, 4, 8);
            R(0, 59, 56, 2, 2);
            R(3, 66, 62, 6, 4);
            R(0, 67, 63, 1, 1);
            R(0, 70, 63, 1, 1);
            rb -= dt * 30;
            if (rb < -20) rb = 170 + rn() * 90;
            rab(rb, 98, t);
            if (rb > 10 && rb < 100) s.bub('i’m late', rb + 6, 66);
            if (near(m, go, 16 * Math.max(0.6, k), dt)) go = m.x > 66 ? 24 : 104;
            const big = k > 1.9;
            ali(m.x, big ? 104 : 96, k, { d: m.d, w: m.w });
            if (act && t0 < 4)
              s.bub(act === 1 ? 'curious' : 'and|curiouser', m.x, Math.max(26, 92 - 34 * k));
            else if (act) act = 0;
            else if (k > 2.2 && t % 7 < 3) s.bub('ow', m.x, 18);
            else if (k < 0.45 && t % 7 < 3) s.bub('down here', m.x, 72);
          },
        };
      },
    },
  ];

  /* ---------- textures ---------- */
  const cnv = (w, h, f) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      f(c.getContext('2d'), w, h);
      return c;
    },
    tex = (c, srgb = 1) => {
      const t = new T.CanvasTexture(c);
      if (srgb) t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = 8;
      return t;
    };
  const grain = (x, w, h, n, a) => {
    const d = x.getImageData(0, 0, w, h),
      p = d.data;
    for (let i = 0; i < p.length; i += 4) {
      const v = (Math.random() - 0.5) * n;
      p[i] += v;
      p[i + 1] += v;
      p[i + 2] += v;
    }
    x.putImageData(d, 0, 0);
  };
  const wood = () =>
    cnv(1024, 1024, (x, w, h) => {
      const d = x.createImageData(w, h),
        p = d.data,
        R = [...Array(4096)].map(() => rn()),
        ns = (a, b) => {
          const i = Math.floor(a),
            j = Math.floor(b),
            f = a - i,
            g = b - j,
            u = f * f * (3 - 2 * f),
            v = g * g * (3 - 2 * g),
            q = (m, n) => R[(((m * 131 + n * 977) % 4096) + 4096) % 4096];
          return mix(mix(q(i, j), q(i + 1, j), u), mix(q(i, j + 1), q(i + 1, j + 1), u), v);
        };
      for (let j = 0; j < h; j++)
        for (let i = 0; i < w; i++) {
          const a = i / w,
            b = j / h,
            wv = ns(a * 3, b * 5) * 1.6,
            r = Math.sin((b * 26 + wv * 5 + ns(a * 2, b * 30) * 1.2) * 3.1) * 0.5 + 0.5,
            f = ns(a * 7, b * 330),
            k = 0.62 + 0.2 * r + 0.2 * f - (ns(a * 30, b * 700) > 0.86 ? 0.16 : 0),
            q = (j * w + i) * 4;
          p[q] = 172 * k + 18;
          p[q + 1] = 108 * k + 8;
          p[q + 2] = 58 * k + 3;
          p[q + 3] = 255;
        }
      x.putImageData(d, 0, 0);
    });
  const FIL = [
    'Middlemarch|Eliot',
    'Emma|Austen',
    'Villette|C. Brontë',
    'Orlando|Woolf',
    'To the Lighthouse|Woolf',
    'Bleak House|Dickens',
    'Dracula|Stoker',
    'Persuasion|Austen',
    'The Waves|Woolf',
    'Dubliners|Joyce',
    'Ulysses|Joyce',
    'The Awakening|Chopin',
    'The House of Mirth|Wharton',
    'The Age of Innocence|Wharton',
    'The American|James',
    'The Turn of the Screw|James',
    'The Moonstone|Collins',
    'Moby-Dick|Melville',
    'Sentimental Education|Flaubert',
    'Madame Bovary|Flaubert',
    'Anna Karenina|Tolstoy',
    'The Idiot|Dostoevsky',
    'Crime and Punishment|Dostoevsky',
    'Fathers and Sons|Turgenev',
    'The Portrait of a Lady|James',
    'Tess|Hardy',
    'Jude the Obscure|Hardy',
    'The Mill on the Floss|Eliot',
    'Cranford|Gaskell',
    'North and South|Gaskell',
    'Ladies Almanack|Barnes',
    'Passing|Larsen',
    'Quicksand|Larsen',
    'Tender Buttons|Stein',
    'Three Lives|Stein',
    'The Garden Party|Mansfield',
    'Bliss|Mansfield',
    'A Passage to India|Forster',
    'Howards End|Forster',
    'Maurice|Forster',
    'Kim|Kipling',
    'Lolly Willowes|Warner',
    'Swann’s Way|Proust',
    'The Metamorphosis|Kafka',
    'The Trial|Kafka',
    'Dream Story|Schnitzler',
    'Tristram Shandy|Sterne',
    'Evelina|Burney',
    'Pamela|Richardson',
    'Sonnets|Shakespeare',
    'Hamlet|Shakespeare',
    'Twelfth Night|Shakespeare',
    'Poems|Dickinson',
    'Don Juan|Byron',
    'The Prelude|Wordsworth',
    'Aurora Leigh|E. B. Browning',
    'Goblin Market|C. Rossetti',
    'Confessions|Augustine',
    'The Decameron|Boccaccio',
    'Metamorphoses|Ovid',
    'The Odyssey|Homer',
    'Painting Doubt|Lent',
  ];
  const CLO = [
      '#7b1e22',
      '#1d3a5f',
      '#234f3a',
      '#5b2a4a',
      '#8a5a1f',
      '#2b2b33',
      '#a63a2a',
      '#365a78',
      '#4d5a2a',
      '#c9b48a',
      '#d8cbb2',
      '#6d3b22',
      '#c23b4e',
      '#2f6f73',
      '#e0a93b',
      '#efe4cf',
      '#94304f',
      '#3f3a6b',
    ],
    SF = 'Newsreader,Georgia,serif';
  const spineArt = (x, X, Y, w, h, ttl, au, c, ink, st) => {
    x.save();
    x.translate(X, Y);
    x.beginPath();
    x.rect(0, 0, w, h);
    x.clip();
    x.fillStyle = c;
    x.fillRect(0, 0, w, h);
    const g = x.createLinearGradient(0, 0, w, 0);
    g.addColorStop(0, '#0007');
    g.addColorStop(0.22, '#fff2');
    g.addColorStop(0.5, '#fff1');
    g.addColorStop(1, '#0008');
    x.strokeStyle = x.fillStyle = ink;
    if (st === 0) {
      for (const y of [0.06, 0.075, 0.2, 0.8, 0.925, 0.94]) x.fillRect(0, h * y, w, h * 0.004 + 1);
    } else if (st === 1) {
      x.globalAlpha = 0.92;
      x.fillRect(w * 0.14, h * 0.12, w * 0.72, h * 0.6);
      x.globalAlpha = 1;
    } else if (st === 2) {
      x.lineWidth = 2;
      x.strokeRect(w * 0.12, h * 0.03, w * 0.76, h * 0.94);
      x.beginPath();
      x.arc(w / 2, h * 0.88, w * 0.2, 0, 7);
      x.stroke();
    } else {
      for (let i = 0; i < 5; i++) x.fillRect(w * 0.2, h * (0.86 + i * 0.017), w * 0.6, 1.5);
    }
    x.save();
    x.translate(w / 2, h * (st === 1 ? 0.42 : 0.45));
    x.rotate(Math.PI / 2);
    x.fillStyle = st === 1 ? c : ink;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let f = w * 0.6;
    do x.font = `600 ${(f -= 1)}px ${SF}`;
    while (x.measureText(ttl).width > h * (st === 1 ? 0.54 : 0.5) && f > 8);
    x.fillText(ttl, 0, 1);
    x.restore();
    x.save();
    x.translate(w / 2, h * (st === 1 ? 0.86 : 0.76));
    x.fillStyle = ink;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    if (au) {
      x.rotate(Math.PI / 2);
      let q = w * 0.36;
      do x.font = `600 ${(q -= 1)}px ${SF}`;
      while (x.measureText(au).width > h * 0.2 && q > 7);
      x.fillText(au, st === 1 ? 0 : h * 0.02, 1);
    }
    x.restore();
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    x.restore();
  };
  const COV = {
    0: (x, w, h) => {
      x.strokeStyle = '#ffe9c9';
      x.lineWidth = 9;
      for (let k = 0; k < 6; k++) {
        x.beginPath();
        x.ellipse(w / 2, h * 0.65, w * (0.13 + k * 0.058), h * (0.085 + k * 0.043), 0, 0, 7);
        x.stroke();
      }
      x.fillStyle = '#ffe9c9';
      x.beginPath();
      x.moveTo(w / 2, h * 0.71);
      x.bezierCurveTo(w * 0.34, h * 0.63, w * 0.39, h * 0.555, w / 2, h * 0.61);
      x.bezierCurveTo(w * 0.61, h * 0.555, w * 0.66, h * 0.63, w / 2, h * 0.71);
      x.fill();
    },
    1: (x, w, h) => {
      const C = ['#f0231c', '#ff9fcb', '#fff', '#2f2bff', '#1f8a5b'];
      for (let i = 0; i < 34; i++) {
        const a = ((i * 0.618) % 1) * w,
          b = h * (0.42 + 0.5 * ((i * 0.381) % 1));
        x.fillStyle = C[i % 5];
        for (let k = 0; k < 7; k++) {
          const q = (k / 7) * 6.283;
          x.beginPath();
          x.ellipse(a + Math.cos(q) * 24, b + Math.sin(q) * 24, 20, 13, q, 0, 7);
          x.fill();
        }
        x.fillStyle = '#1c1512';
        x.beginPath();
        x.arc(a, b, 11, 0, 7);
        x.fill();
      }
    },
    2: (x, w, h) => {
      x.fillStyle = '#d9ffe4';
      x.beginPath();
      x.moveTo(w * 0.58, h * 0.38);
      x.lineTo(w * 0.3, h * 0.68);
      x.lineTo(w * 0.48, h * 0.68);
      x.lineTo(w * 0.38, h * 0.92);
      x.lineTo(w * 0.74, h * 0.58);
      x.lineTo(w * 0.54, h * 0.58);
      x.closePath();
      x.fill();
      x.strokeStyle = '#d9ffe4';
      x.lineWidth = 6;
      for (let i = 0; i < 9; i++) {
        const y = h * (0.42 + i * 0.056);
        x.beginPath();
        x.moveTo(w * 0.12, y);
        x.lineTo(w * 0.2, y);
        x.moveTo(w * 0.8, y);
        x.lineTo(w * 0.88, y);
        x.stroke();
      }
    },
    3: (x, w, h) => {
      x.fillStyle = '#e8dcff';
      x.beginPath();
      x.arc(w * 0.68, h * 0.5, w * 0.13, 0, 7);
      x.fill();
      x.strokeStyle = '#e8dcff';
      x.lineCap = 'round';
      x.lineWidth = 12;
      x.beginPath();
      x.moveTo(w * 0.3, h * 0.94);
      x.quadraticCurveTo(w * 0.3, h * 0.72, w * 0.42, h * 0.62);
      x.stroke();
      x.lineWidth = 5;
      for (let i = 0; i < 22; i++) {
        x.beginPath();
        const a = h * (0.62 - i * 0.004);
        x.moveTo(w * (0.36 + i * 0.006), a + i * 2);
        x.quadraticCurveTo(
          w * (0.5 + i * 0.01),
          a - 20 - i * 3,
          w * (0.58 + i * 0.018),
          a - 10 + i * 5,
        );
        x.stroke();
      }
      for (let i = 0; i < 26; i++) {
        x.beginPath();
        x.moveTo((w * i) / 25, h);
        x.lineTo(w * (i / 25 + 0.05), h * (0.93 - (i % 3) * 0.015));
        x.stroke();
      }
    },
    4: (x, w, h) => {
      for (let i = 0; i < 8; i++)
        for (let j = 0; j < 7; j++)
          if ((i + j) % 2) {
            x.fillStyle = '#fffdf3';
            x.fillRect((i * w) / 8, h * (0.4 + j * 0.0857), w / 8 + 1, h * 0.0857 + 1);
          }
      x.fillStyle = '#f0231c';
      for (const [a, b] of [
        [0.35, 0.56],
        [0.65, 0.56],
        [0.5, 0.72],
      ]) {
        x.beginPath();
        x.moveTo(w * a, h * (b + 0.085));
        x.bezierCurveTo(
          w * (a - 0.17),
          h * b,
          w * (a - 0.08),
          h * (b - 0.085),
          w * a,
          h * (b - 0.02),
        );
        x.bezierCurveTo(
          w * (a + 0.08),
          h * (b - 0.085),
          w * (a + 0.17),
          h * b,
          w * a,
          h * (b + 0.085),
        );
        x.fill();
      }
    },
  };
  const coverArt = (b, i) =>
    cnv(700, 1000, (x, w, h) => {
      x.fillStyle = b.cloth;
      x.fillRect(0, 0, w, h);
      COV[i](x, w, h);
      x.fillStyle = b.ink;
      x.textBaseline = 'alphabetic';
      const L = b.n.split(' ');
      const lines = [];
      let q = '';
      for (const k of L) {
        if ((q + ' ' + k).trim().length > 11 && q) {
          lines.push(q);
          q = k;
        } else q = (q + ' ' + k).trim();
      }
      lines.push(q);
      let f = 150;
      do x.font = `500 ${(f -= 3)}px ${SF}`;
      while (lines.some((l) => x.measureText(l).width > w * 0.86));
      lines.forEach((l, k) => x.fillText(l, w * 0.07, h * 0.045 + f * 0.86 * (k + 1)));
      x.font = `600 38px ${SF}`;
      x.fillText(b.a, w * 0.075, h * 0.045 + f * 0.86 * lines.length + 66);
      const g = x.createLinearGradient(0, 0, 90, 0);
      g.addColorStop(0, '#0005');
      g.addColorStop(0.35, '#fff2');
      g.addColorStop(0.6, '#0004');
      g.addColorStop(1, '#0000');
      x.fillStyle = g;
      x.fillRect(0, 0, 90, h);
      grain(x, w, h, 16);
    });

  /* ---------- the room ---------- */
  self.bookcase = (cv, hook) => {
    const R3 = new T.WebGLRenderer({
      canvas: cv,
      antialias: true,
      powerPreference: 'high-performance',
    });
    R3.outputColorSpace = T.SRGBColorSpace;
    R3.toneMapping = T.ACESFilmicToneMapping;
    R3.toneMappingExposure = 1.02;
    R3.shadowMap.enabled = true;
    R3.shadowMap.type = T.PCFSoftShadowMap;
    R3.shadowMap.autoUpdate = false;
    const small = innerWidth < 760;
    const sc = new T.Scene(),
      cam = new T.PerspectiveCamera(26, 1, 0.05, 20);
    sc.background = new T.Color('#0b2a21');
    /* something for the brass and the glass to reflect */
    {
      const e = new T.Scene();
      e.background = new T.Color('#2a2621');
      const b = (c, x, y, z, w, h, k) => {
        const m = new T.Mesh(
          new T.PlaneGeometry(w, h),
          new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide }),
        );
        m.position.set(x, y, z);
        m.lookAt(0, 0, 0);
        e.add(m);
      };
      b('#ffe2b0', 0, 4, 2, 4, 1.4, 7);
      b('#ffd0a0', -5, 1, 2, 1.4, 4, 3);
      b('#cfe0ff', 5, 2, 3, 2, 4, 2.2);
      b('#ff8a5c', 0, -3, 4, 7, 1, 0.8);
      const g = new T.PMREMGenerator(R3);
      sc.environment = g.fromScene(e, 0.04).texture;
      g.dispose();
    }
    const wide = () => cv.clientWidth / cv.clientHeight > 1.15,
      CW = wide() ? 2.05 : 1.04,
      CH = 1.12,
      CD = 0.27,
      th = 0.03,
      rows = 3,
      rh = (CH - th) / rows;
    const wd = tex(wood());
    wd.wrapS = wd.wrapT = T.RepeatWrapping;
    const wm = (rx, ry, r = 0) => {
      const t = wd.clone();
      t.repeat.set(rx, ry);
      t.rotation = r;
      t.offset.set(rn(), rn());
      t.needsUpdate = true;
      return new T.MeshStandardMaterial({
        map: t,
        bumpMap: t,
        bumpScale: 0.6,
        roughness: 0.5,
        envMapIntensity: 0.55,
      });
    };
    const wall = tex(
      cnv(1024, 1024, (x, w, h) => {
        x.fillStyle = '#0f4a37';
        x.fillRect(0, 0, w, h);
        x.strokeStyle = '#d8b45a';
        x.fillStyle = '#d8b45a';
        for (let j = -1; j < 5; j++)
          for (let i = -1; i < 5; i++) {
            const a = i * 256 + (j % 2 ? 128 : 0) + 128,
              b = j * 256 + 128;
            x.globalAlpha = 0.34;
            x.lineWidth = 3.4;
            x.beginPath();
            x.moveTo(a, b + 92);
            x.quadraticCurveTo(a + 8, b + 30, a, b - 6);
            x.stroke();
            for (let k = 0; k < 8; k++) {
              const q = (k / 8) * 6.283;
              x.beginPath();
              x.ellipse(a + Math.cos(q) * 24, b - 34 + Math.sin(q) * 24, 19, 9, q, 0, 7);
              x.fill();
            }
            for (const s of [-1, 1]) {
              x.beginPath();
              x.ellipse(a + s * 24, b + 42, 26, 9, s * -0.6, 0, 7);
              x.fill();
            }
          }
        x.globalAlpha = 1;
        grain(x, w, h, 10);
      }),
    );
    wall.wrapS = wall.wrapT = T.RepeatWrapping;
    wall.repeat.set(5, 3.2);
    const M = (g, m, x, y, z, c = 1, r = 1) => {
        const o = new T.Mesh(g, m);
        o.position.set(x, y, z);
        o.castShadow = !!c;
        o.receiveShadow = !!r;
        sc.add(o);
        return o;
      },
      B = (w, h, d) => new T.BoxGeometry(w, h, d);
    M(
      new T.PlaneGeometry(7, 4.4),
      new T.MeshStandardMaterial({ map: wall, roughness: 0.86, envMapIntensity: 0.25 }),
      0,
      1,
      -CD / 2 - 0.012,
      0,
    );
    {
      const s = wm(0.5, 0.12, Math.PI / 2),
        h = wm(CW > 1.5 ? 1.6 : 1, 0.09);
      for (const i of [-1, 1]) M(B(th, CH + 0.05, CD), s, i * (CW / 2 + th / 2), CH / 2, 0);
      for (let r = 0; r <= rows; r++)
        M(
          B(r === rows ? CW + th * 2 + 0.05 : CW, th, r === rows ? CD + 0.035 : CD - 0.008),
          h,
          0,
          r * rh + th / 2 + (r === rows ? 0.012 : 0),
          r === rows ? 0.008 : -0.004,
        );
      M(B(CW, CH, 0.012), wm(1.4, 1), 0, CH / 2, -CD / 2 + 0.004, 0);
      M(B(CW + th * 2 + 0.03, 0.075, CD + 0.02), h, 0, -0.036, 0.004);
    }
    /* a brass picture light over the top */
    {
      const br = new T.MeshStandardMaterial({ color: '#c99a45', metalness: 1, roughness: 0.24 });
      const y = CH + 0.2,
        z = 0.12;
      M(new T.CylinderGeometry(0.019, 0.019, 0.46, 20, 1, true), br, 0, y, z).rotation.z =
        Math.PI / 2;
      for (const i of [-1, 1]) M(new T.SphereGeometry(0.0195, 16, 10), br, i * 0.23, y, z);
      const a = new T.CatmullRomCurve3([
        new T.Vector3(0, CH + 0.11, -CD / 2),
        new T.Vector3(0, CH + 0.2, -CD / 2 + 0.05),
        new T.Vector3(0, CH + 0.26, 0.02),
        new T.Vector3(0, y + 0.018, z),
      ]);
      M(new T.TubeGeometry(a, 24, 0.006, 8), br, 0, 0, 0);
      M(
        B(0.36, 0.012, 0.012),
        new T.MeshBasicMaterial({ color: '#fff0cc' }),
        0,
        y - 0.016,
        z + 0.004,
        0,
        0,
      );
    }
    const key = new T.SpotLight('#ffd9a0', 7.6, 6, 0.95, 0.7, 1.4);
    key.position.set(0, CH + 0.62, 1.35);
    key.target.position.set(0, CH * 0.42, 0);
    key.castShadow = true;
    key.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048);
    key.shadow.camera.near = 0.4;
    key.shadow.camera.far = 4;
    key.shadow.bias = -0.0006;
    key.shadow.radius = 5;
    sc.add(key, key.target);
    const top = new T.PointLight('#ffcf8a', 0.9, 2.2, 1.6);
    top.position.set(0, CH + 0.17, 0.2);
    sc.add(top);
    const fill = new T.HemisphereLight('#ffe6c4', '#2c3b33', 0.55);
    sc.add(fill);
    const glow = new T.PointLight('#fff', 0, 1.1, 1.5);
    sc.add(glow);
    const hand = new T.PointLight('#ffe7c8', 0, 3, 1.2);
    sc.add(hand);

    /* ---------- the books that stay put ---------- */
    const SW = 64,
      SHT = 512,
      AT = cnv(2048, 1024, (x, w, h) => {
        sd = 21;
        FIL.forEach((q, i) => {
          const [a, b] = q.split('|'),
            c = q.startsWith('Painting') ? '#d9ab2a' : CLO[(i * 7 + 3) % CLO.length],
            dk = ['#c9b48a', '#d8cbb2', '#e0a93b', '#efe4cf', '#d9ab2a'].includes(c);
          spineArt(
            x,
            (i % 32) * SW,
            ((i / 32) | 0) * SHT,
            SW,
            SHT,
            a,
            b,
            c,
            dk ? '#2a1a12' : ['#e9c46a', '#f3e6c8', '#ffffff'][i % 3],
            i % 4,
          );
        });
        x.fillStyle = '#e9dcc0';
        x.fillRect(31 * SW, SHT, SW, SHT);
        x.strokeStyle = '#b9a882';
        for (let i = 0; i < 30; i++) {
          x.globalAlpha = 0.5;
          x.beginPath();
          x.moveTo(31 * SW + i * 2.2, SHT);
          x.lineTo(31 * SW + i * 2.2, h);
          x.stroke();
        }
        x.globalAlpha = 1;
        grain(x, w, h, 14);
      });
    {
      const P = [],
        N = [],
        UV = [],
        IX = [],
        q3 = (a, b, c, d, n, u0, v0, u1, v1) => {
          const k = P.length / 3;
          P.push(...a, ...b, ...c, ...d);
          for (let i = 0; i < 4; i++) N.push(...n);
          UV.push(u0, v0, u1, v0, u1, v1, u0, v1);
          IX.push(k, k + 1, k + 2, k, k + 2, k + 3);
        };
      const add = (X, Y, Z, w, h, d, slot, ln = 0) => {
        const c = Math.cos(ln),
          s = Math.sin(ln),
          r = (x, y, z) => [X + x * c + y * s, Y - x * s + y * c, Z + z],
          nn = (x, y, z) => [x * c + y * s, -x * s + y * c, z],
          u = ((slot % 32) * SW) / 2048,
          v = 1 - ((((slot / 32) | 0) + 1) * SHT) / 1024,
          du = SW / 2048,
          dv = SHT / 1024,
          k = 6,
          bz = (i) => {
            const a = (i / k - 0.5) * 2;
            return 0.0075 * (1 - a * a);
          };
        for (let i = 0; i < k; i++) {
          const a = (i / k - 0.5) * w,
            b = ((i + 1) / k - 0.5) * w,
            m = ((i + 0.5) / k - 0.5) * 2,
            l = Math.hypot(m * 0.62, 1);
          q3(
            r(a, 0, bz(i)),
            r(b, 0, bz(i + 1)),
            r(b, h, bz(i + 1)),
            r(a, h, bz(i)),
            nn((m * 0.62) / l, 0, 1 / l),
            u + (du * i) / k,
            v,
            u + (du * (i + 1)) / k,
            v + dv,
          );
        }
        q3(
          r(-w / 2, 0, -d),
          r(-w / 2, 0, 0),
          r(-w / 2, h, 0),
          r(-w / 2, h, -d),
          nn(-1, 0, 0),
          u + 0.001,
          v + 0.02,
          u + 0.002,
          v + dv - 0.02,
        );
        q3(
          r(w / 2, 0, 0),
          r(w / 2, 0, -d),
          r(w / 2, h, -d),
          r(w / 2, h, 0),
          nn(1, 0, 0),
          u + 0.001,
          v + 0.02,
          u + 0.002,
          v + dv - 0.02,
        );
        q3(
          r(-w / 2, h, 0),
          r(w / 2, h, 0),
          r(w / 2, h, -d),
          r(-w / 2, h, -d),
          nn(0, 1, 0),
          u + 0.001,
          v + 0.1,
          u + 0.002,
          v + 0.2,
        );
        const pu = (31 * SW) / 2048;
        q3(
          r(-w / 2 + 0.002, h + 0.0004, -0.004),
          r(w / 2 - 0.002, h + 0.0004, -0.004),
          r(w / 2 - 0.002, h + 0.0004, -d),
          r(-w / 2 + 0.002, h + 0.0004, -d),
          nn(0, 1, 0),
          pu,
          0.02,
          pu + du,
          0.3,
        );
      };
      sd = 33;
      let n = 0;
      const slotGap = [];
      const spots = [];
      const mid = 1,
        gapW = 0.052,
        five = BOOKS.length,
        pos = BOOKS.map((_, i) => (i - (five - 1) / 2) * (CW > 1.5 ? 0.27 : 0.176));
      const things = [
        [2, CW * 0.34, 0.13],
        [0, -CW * 0.32, 0.17],
        [1, CW * 0.455, 0.06],
      ];
      for (let r = 0; r < rows; r++) {
        let x = -CW / 2 + 0.006;
        const y = r * rh + th;
        while (x < CW / 2 - 0.016) {
          const T0 = things.find(
            (t) => t[0] === r && x > t[1] - t[2] / 2 - 0.012 && x < t[1] + t[2] / 2,
          );
          if (T0) {
            x = T0[1] + T0[2] / 2 + 0.012;
            continue;
          }
          if (r === mid) {
            const p = pos.find((q) => x > q - gapW / 2 - 0.024 && x < q + gapW / 2);
            if (p != null) {
              x = p + gapW / 2 + 0.001;
              continue;
            }
          }
          const w = rr(0.017, 0.041),
            h = rr(0.18, Math.min(0.272, rh - th - 0.03)),
            d = rr(0.13, 0.18);
          if (x + w > CW / 2 - 0.004) break;
          const ln = rn() < 0.05 && r !== mid ? rr(0.05, 0.13) : 0;
          add(
            x + w / 2 + ln * h * 0.5,
            y,
            CD / 2 - 0.022 - rr(0, 0.016),
            w,
            h,
            d,
            (n * 17 + r * 5) % 62,
            -ln,
          );
          x += w + 0.0008 + ln * h;
          n++;
        }
      }
      /* a pile lying flat */
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(P, 3));
      g.setAttribute('normal', new T.Float32BufferAttribute(N, 3));
      g.setAttribute('uv', new T.Float32BufferAttribute(UV, 2));
      g.setIndex(IX);
      const t = tex(AT);
      t.generateMipmaps = true;
      M(g, new T.MeshStandardMaterial({ map: t, roughness: 0.66, envMapIntensity: 0.45 }), 0, 0, 0);
      BOOKS.forEach((b, i) => (b.home = new T.Vector3(pos[i], mid * rh + th, CD / 2 - 0.012)));
    }
    /* things on the shelves: a red pot like the one the light tree sits in, a brass bell and a little vase */
    {
      const red = new T.MeshStandardMaterial({ color: '#c8231c', roughness: 0.38 }),
        y2 = 2 * rh + th,
        X = CW * 0.34;
      M(
        new T.LatheGeometry(
          [
            [0, 0],
            [0.036, 0],
            [0.05, 0.06],
            [0.056, 0.062],
            [0.056, 0.074],
            [0.047, 0.074],
            [0.045, 0.066],
            [0, 0.066],
          ].map((p) => new T.Vector2(...p)),
          40,
        ),
        red,
        X,
        y2,
        0.03,
      );
      const leaf = new T.MeshStandardMaterial({ color: '#3f8f56', roughness: 0.55 });
      for (let i = 0; i < 34; i++) {
        const a = i * 2.399,
          q = i / 34,
          o = M(
            new T.SphereGeometry(1, 10, 8),
            leaf,
            X + Math.cos(a) * (0.014 + q * 0.05),
            y2 + 0.095 + (1 - q) * 0.055 + Math.sin(i * 3) * 0.008,
            0.03 + Math.sin(a) * (0.014 + q * 0.045),
          );
        o.scale.set(0.021, 0.006, 0.012);
        o.rotation.set(Math.sin(a) * 0.7, -a, 0.5 + q * 0.5);
      }
      const vs = new T.MeshStandardMaterial({ color: '#f3ead9', roughness: 0.22 }),
        X0 = -CW * 0.32;
      M(
        new T.LatheGeometry(
          [
            [0, 0],
            [0.03, 0],
            [0.055, 0.04],
            [0.058, 0.08],
            [0.03, 0.13],
            [0.022, 0.155],
            [0.03, 0.17],
            [0.025, 0.17],
            [0.017, 0.155],
            [0, 0.15],
          ].map((p) => new T.Vector2(...p)),
          44,
        ),
        vs,
        X0,
        th,
        0.03,
      );
      const st = new T.MeshStandardMaterial({ color: '#2d6b45', roughness: 0.7 });
      ['#ff9fcb', '#ffd92e', '#f0231c'].forEach((c, i) => {
        const e = new T.Vector3(
            X0 + (i - 1) * 0.045,
            th + 0.235 + (i % 2) * 0.022,
            0.03 + 0.02 * (i - 1),
          ),
          q = new T.CatmullRomCurve3([
            new T.Vector3(X0, th + 0.15, 0.03),
            new T.Vector3(X0 + (i - 1) * 0.014, th + 0.2, 0.03),
            e,
          ]);
        M(new T.TubeGeometry(q, 14, 0.0018, 6), st, 0, 0, 0);
        const pm = new T.MeshStandardMaterial({ color: c, roughness: 0.6 });
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * 6.283,
            o = M(
              new T.SphereGeometry(1, 10, 8),
              pm,
              e.x + Math.cos(a) * 0.0125,
              e.y + Math.sin(a) * 0.0125,
              e.z + 0.004,
            );
          o.scale.set(0.011, 0.0065, 0.004);
          o.rotation.z = a;
        }
        M(
          new T.SphereGeometry(0.0065, 12, 9),
          new T.MeshStandardMaterial({ color: '#2a1a12' }),
          e.x,
          e.y,
          e.z + 0.006,
        );
      });
      const br = new T.MeshStandardMaterial({ color: '#c99a45', metalness: 1, roughness: 0.22 }),
        X1 = CW * 0.455,
        y1 = rh + th;
      M(
        new T.LatheGeometry(
          [
            [0, 0.05],
            [0.01, 0.05],
            [0.018, 0.038],
            [0.022, 0.014],
            [0.03, 0.002],
            [0.028, 0.001],
            [0.019, 0.012],
            [0, 0.03],
          ].map((p) => new T.Vector2(...p)),
          36,
        ),
        br,
        X1,
        y1,
        0.05,
      );
      M(new T.CylinderGeometry(0.004, 0.006, 0.034, 12), br, X1, y1 + 0.066, 0.05);
      M(new T.SphereGeometry(0.0068, 14, 10), br, X1, y1 + 0.086, 0.05);
    }

    /* ---------- the five that open ---------- */
    const BWd = 0.158,
      BH = 0.238,
      BT = 0.046,
      CT = 0.0035,
      pap = tex(
        cnv(256, 256, (x, w, h) => {
          x.fillStyle = '#efe3c8';
          x.fillRect(0, 0, w, h);
          x.strokeStyle = '#a8946a';
          for (let i = 0; i < 128; i++) {
            x.globalAlpha = 0.2 + Math.random() * 0.35;
            x.beginPath();
            x.moveTo(0, i * 2);
            x.lineTo(w, i * 2 + Math.random() * 1.5);
            x.stroke();
          }
        }),
      );
    const rbox = (w, h, r) => {
      const s = new T.Shape(),
        a = w / 2 - r,
        b = h / 2 - r;
      s.moveTo(-a, -h / 2);
      s.lineTo(a, -h / 2);
      s.absarc(a, -b, r, -Math.PI / 2, 0);
      s.lineTo(w / 2, b);
      s.absarc(a, b, r, 0, Math.PI / 2);
      s.lineTo(-a, h / 2);
      s.absarc(-a, b, r, Math.PI / 2, Math.PI);
      s.lineTo(-w / 2, -b);
      s.absarc(-a, -b, r, Math.PI, Math.PI * 1.5);
      return s;
    };
    const lcd = (c) => {
      const t = tex(c);
      t.magFilter = t.minFilter = T.NearestFilter;
      t.generateMipmaps = false;
      return new T.ShaderMaterial({
        uniforms: { m: { value: t }, on: { value: 0 } },
        vertexShader:
          'varying vec2 u;varying vec3 v;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);v=q.xyz;gl_Position=projectionMatrix*q;}',
        fragmentShader: `varying vec2 u;varying vec3 v;uniform sampler2D m;uniform float on;void main(){vec2 r=vec2(${W}.,${H}.),p=u*r,f=fract(p);vec3 c=texture2D(m,(floor(p)+.5)/r).rgb;float w=fwidth(p.x);float g=smoothstep(0.,.09+w,f.x)*smoothstep(0.,.09+w,f.y);c*=mix(1.,mix(.8,1.,g),clamp(1.4-w*1.6,0.,1.));vec3 off=vec3(.18,.2,.18);c=mix(off,c,on);float s=smoothstep(.0,.02,.018-abs(u.x+u.y*.42-.38))*.05+smoothstep(.0,.03,.05-abs(u.x+u.y*.42-.5))*.06;vec2 e=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u);c*=mix(.62,1.,e.x*e.y);gl_FragColor=linearToOutputTexel(vec4(c+s,1.));}`,
        toneMapped: false,
      });
    };
    const brass = new T.MeshStandardMaterial({ color: '#caa04e', metalness: 1, roughness: 0.26 }),
      blk = new T.MeshStandardMaterial({ color: '#17130f', roughness: 0.36, metalness: 0.1 }),
      hits = [];
    BOOKS.forEach((b, i) => {
      const g = new T.Group(),
        cloth = new T.Color(b.cloth),
        ct = tex(coverArt(b, i)),
        cm = new T.MeshStandardMaterial({ color: cloth, roughness: 0.72, envMapIntensity: 0.4 }),
        fm = new T.MeshStandardMaterial({ map: ct, roughness: 0.66, envMapIntensity: 0.45 }),
        pm = new T.MeshStandardMaterial({ map: pap, roughness: 0.9 }),
        add = (p, geo, m, x, y, z, c = 1) => {
          const o = new T.Mesh(geo, m);
          o.position.set(x, y, z);
          o.castShadow = !!c;
          o.receiveShadow = true;
          p.add(o);
          return o;
        };
      /* back board, page block, spine */
      add(g, B(BWd, BH, CT), cm, BWd / 2, BH / 2, CT / 2);
      add(
        g,
        B(BWd - 0.007, BH - 0.012, BT - CT * 2),
        [pm, pm, pm, pm, pm, pm],
        BWd / 2 - 0.0015,
        BH / 2,
        BT / 2,
      );
      {
        const s = new T.CylinderGeometry(
            BT * 0.62,
            BT * 0.62,
            BH,
            18,
            1,
            true,
            Math.PI * 1.5 - 0.94,
            1.88,
          ),
          st = tex(
            cnv(256, 1024, (x, w, h) => {
              spineArt(x, 0, 0, w, h, b.n, b.a.split(' ').pop(), b.cloth, b.ink, 0);
              grain(x, w, h, 14);
            }),
          );
        const o = add(
          g,
          s,
          new T.MeshStandardMaterial({
            map: st,
            roughness: 0.66,
            side: T.DoubleSide,
            envMapIntensity: 0.45,
          }),
          BT * 0.368,
          BH / 2,
          BT / 2,
        );
      }
      /* front board, on its hinge */
      const h = new T.Group();
      h.position.set(0, 0, BT - CT);
      g.add(h);
      add(h, B(BWd, BH, CT), [cm, cm, cm, cm, fm, cm], BWd / 2, BH / 2, CT / 2);
      const ep = tex(
        cnv(700, 1000, (x, w, h) => {
          x.fillStyle = '#f6ecd6';
          x.fillRect(0, 0, w, h);
          x.fillStyle = '#2a1a12';
          x.textAlign = 'center';
          let f = 92;
          const L = b.n.split(' ').reduce(
            (a, k) => {
              if ((a[a.length - 1] + ' ' + k).trim().length > 12 && a[a.length - 1]) a.push(k);
              else a[a.length - 1] = (a[a.length - 1] + ' ' + k).trim();
              return a;
            },
            [''],
          );
          x.font = `500 ${f}px ${SF}`;
          L.forEach((l, k) => x.fillText(l, w / 2, 300 + k * 84));
          x.font = `500 40px ${SF}`;
          x.fillText(b.a, w / 2, 320 + L.length * 84);
          x.strokeStyle = '#2a1a12';
          x.lineWidth = 2;
          x.strokeRect(46, 46, w - 92, h - 92);
          x.strokeRect(56, 56, w - 112, h - 112);
          x.fillStyle = b.cloth;
          for (let k = 0; k < 9; k++) {
            const a = (k / 9) * 6.283;
            x.beginPath();
            x.ellipse(w / 2 + Math.cos(a) * 30, 790 + Math.sin(a) * 30, 24, 12, a, 0, 7);
            x.fill();
          }
          x.fillStyle = '#2a1a12';
          x.beginPath();
          x.arc(w / 2, 790, 13, 0, 7);
          x.fill();
          grain(x, w, h, 9);
        }),
      );
      const e = add(
        h,
        new T.PlaneGeometry(BWd - 0.006, BH - 0.01),
        new T.MeshStandardMaterial({ map: ep, roughness: 0.9 }),
        BWd / 2,
        BH / 2,
        -0.0006,
        0,
      );
      e.rotation.y = Math.PI;
      /* the machine, let into the pages */
      const dv = new T.Group();
      dv.position.set(BWd / 2 - 0.001, BH / 2, BT - CT * 1.02);
      g.add(dv);
      const cut = new T.ShapeGeometry(rbox(BWd - 0.007, BH - 0.012, 0.002)),
        pg = add(
          dv,
          cut,
          new T.MeshStandardMaterial({ color: '#f3e8d0', roughness: 0.92 }),
          -0.0005,
          0,
          -0.0004,
          0,
        );
      {
        const s = rbox(0.137, 0.196, 0.013);
        s.holes.push(
          rbox(0.112, 0.0925, 0.004).getPoints
            ? (() => {
                const p = new T.Path(rbox(0.114, 0.0934, 0.004).getPoints(6));
                p.curves.forEach((q) => {
                  q.v1.y += 0.038;
                  q.v2.y += 0.038;
                });
                return p;
              })()
            : null,
        );
        const f = new T.ExtrudeGeometry(s, {
          depth: 0.0032,
          bevelEnabled: true,
          bevelSize: 0.0011,
          bevelThickness: 0.0011,
          bevelSegments: 3,
          curveSegments: 10,
        });
        add(dv, f, blk, 0, 0, -0.001);
        const r = new T.ExtrudeGeometry(
          (() => {
            const q = rbox(0.121, 0.1, 0.006);
            q.holes.push(new T.Path(rbox(0.114, 0.0934, 0.004).getPoints(6)));
            return q;
          })(),
          {
            depth: 0.0012,
            bevelEnabled: true,
            bevelSize: 0.0005,
            bevelThickness: 0.0006,
            bevelSegments: 2,
          },
        );
        add(dv, r, brass, 0, 0.038, 0.0026);
      }
      const S = SC();
      S.pal(b.pal);
      const mt = lcd(S.c),
        sn = new T.Mesh(new T.PlaneGeometry(0.114, 0.0934), mt);
      sn.position.set(0, 0.038, 0.0006);
      dv.add(sn);
      const nm = tex(
        cnv(512, 80, (x, w, h) => {
          x.clearRect(0, 0, w, h);
          x.fillStyle = '#d9b25f';
          x.font = `600 40px ${SF}`;
          x.textAlign = 'center';
          x.textBaseline = 'middle';
          x.fillText(b.n, w / 2, h / 2);
        }),
      );
      const np = new T.Mesh(
        new T.PlaneGeometry(0.09, 0.0141),
        new T.MeshBasicMaterial({ map: nm, transparent: true }),
      );
      np.position.set(0, -0.0245, 0.0035);
      dv.add(np);
      b.bn = [0, 1, 2].map((k) => {
        const c = ['#f0231c', '#ffd92e', '#ff9fcb'][k],
          q = add(
            dv,
            new T.CylinderGeometry(0.0128, 0.0134, 0.006, 30),
            new T.MeshStandardMaterial({ color: c, roughness: 0.3 }),
            (k - 1) * 0.039,
            -0.058,
            0.0052,
          ),
          r = add(
            dv,
            new T.TorusGeometry(0.0148, 0.0014, 10, 36),
            brass,
            (k - 1) * 0.039,
            -0.058,
            0.0036,
          );
        q.rotation.x = Math.PI / 2;
        q.userData = { b, k };
        const z = new T.Mesh(
          new T.PlaneGeometry(0.038, 0.042),
          new T.MeshBasicMaterial({ visible: false }),
        );
        z.position.set((k - 1) * 0.039, -0.058, 0.01);
        z.userData = { b, k };
        dv.add(z);
        hits.push(z);
        return q;
      });
      for (const [a, c] of [
        [-1, 1],
        [1, 1],
        [-1, -1],
        [1, -1],
      ]) {
        const w = add(
          dv,
          new T.CylinderGeometry(0.0024, 0.0024, 0.0012, 14),
          brass,
          a * 0.0615,
          c * 0.0915,
          0.0034,
          0,
        );
        w.rotation.x = Math.PI / 2;
      }
      /* ribbon */
      const rb = add(
        g,
        B(0.0065, 0.05, 0.0006),
        new T.MeshStandardMaterial({ color: i === 0 ? '#ffd92e' : '#f0231c', roughness: 0.5 }),
        0.052,
        -0.016,
        BT * 0.55,
      );
      rb.rotation.z = 0.05;
      g.position.copy(b.home);
      g.rotation.y = Math.PI / 2;
      sc.add(g);
      const hz = new T.Mesh(
        B(BT + 0.012, BH + 0.02, 0.09),
        new T.MeshBasicMaterial({ visible: false }),
      );
      hz.position.set(b.home.x + BT / 2, b.home.y + BH / 2, b.home.z);
      hz.userData = { open: i };
      sc.add(hz);
      hits.push(hz);
      Object.assign(b, { g, h, dv, S, mt, sim: b.make(S), k: 0, o: 0, to: 0, z: hz });
      b.home.x -= BT / 2;
      hz.position.x -= BT / 2;
      g.position.copy(b.home);
    });

    /* ---------- moving about ---------- */
    let cur = -1,
      on = false,
      last = 0,
      tm = 0,
      dirty = 8,
      px = 0,
      py = 0,
      cx = 0,
      cy = 0,
      D0 = 3,
      held = 0,
      spin = 0;
    const look = new T.Vector3(0, CH * 0.565, 0);
    const fit = () => {
      const w = cv.clientWidth,
        h = cv.clientHeight;
      if (!w) return;
      R3.setPixelRatio(Math.min(devicePixelRatio || 1, small ? 1.75 : 2));
      R3.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      const t = Math.tan((13 * Math.PI) / 180);
      D0 = Math.max((CH + 0.4) / 2 / t, (CW + th * 2 + 0.06) / 2 / t / cam.aspect) + CD / 2;
      dirty = 8;
    };
    new ResizeObserver(fit).observe(cv);
    fit();
    /* where an open book sits, and how big */
    const spot = () => {
      const t = Math.tan((13 * Math.PI) / 180),
        n = cam.aspect < 1.1,
        d = n
          ? Math.max((BH * 0.5) / t / 0.86, (BWd * 0.5) / t / cam.aspect / 0.84)
          : Math.max((BH * 0.5) / t / 0.72, (BWd * 1.04) / t / cam.aspect / 0.95);
      const v = new T.Vector3(0, look.y + 0.012, D0 - d);
      v.n = n;
      return v;
    };
    const b0 = new T.Vector3(),
      qa = new T.Vector3();
    const pose = (b) => {
      const k = b.k,
        g = b.g,
        p = b.home,
        s = spot();
      const a = cl(k / 0.34, 0, 1),
        m = cl((k - 0.22) / 0.5, 0, 1),
        o = cl((k - 0.58) / 0.42, 0, 1),
        em = ease(m),
        eo = ease(o);
      b0.set(p.x, p.y, p.z + out(a) * 0.2);
      qa.set(s.x - BWd / 2 + eo * BWd * (s.n ? 0.03 : 0.5), s.y - BH / 2, s.z - BT);
      g.position.lerpVectors(b0, qa, em);
      g.position.z += Math.sin(em * Math.PI) * 0.05;
      g.rotation.y = mix(Math.PI / 2, 0, em) + (k === 1 ? cx * 0.16 : 0);
      g.rotation.x = mix(0, -0.05, em) + (k === 1 ? cy * 0.1 : 0);
      b.h.rotation.y = -eo * 2.72;
      b.o = eo;
      b.dv.visible = eo > 0.05;
      b.mt.uniforms.on.value = cl((o - 0.7) / 0.3, 0, 1);
      b.g.visible = true;
    };
    const draw = (dt) => {
      tm += dt;
      cx += (px - cx) * (1 - Math.exp(-dt * 4));
      cy += (py - cy) * (1 - Math.exp(-dt * 4));
      let mv = false;
      BOOKS.forEach((b, i) => {
        const to = i === cur ? 1 : 0;
        if (b.k !== to) {
          const sp = slow ? 9 : to ? 0.62 : 0.85;
          b.k = to ? Math.min(1, b.k + dt * sp) : Math.max(0, b.k - dt * sp);
          mv = true;
        } else if (!to && !slow && cur < 0) {
          const w = Math.max(0, Math.sin(tm * 1.1 - i * 0.9));
          b.g.position.z = b.home.z + 0.012 * w * w * w;
        }
        if (b.k || mv) pose(b);
        if (b.k === 1) {
          b.sim.draw(tm, dt);
          b.mt.uniforms.m.value.needsUpdate = true;
          b.bn.forEach((q) => {
            q.position.z += ((q.userData.dn > 0 ? 0.0022 : 0.0052) - q.position.z) * 0.4;
            if (q.userData.dn > 0) q.userData.dn -= dt;
          });
        }
      });
      const f = cur >= 0 ? BOOKS[cur].o : Math.max(...BOOKS.map((b) => b.o));
      key.intensity = mix(7.6, 1.5, f);
      top.intensity = mix(0.9, 0.28, f);
      fill.intensity = mix(0.55, 0.3, f);
      sc.environmentIntensity = 1;
      const B1 = cur >= 0 ? BOOKS[cur] : null;
      if (B1) {
        glow.color.set(B1.pal[2]);
        glow.position.set(BWd * 0.55, B1.g.position.y + BH * 0.62, B1.g.position.z + 0.16);
      }
      glow.intensity = f * 0.1;
      {
        let b = null;
        for (const q of BOOKS) if (q.k > 0 && (!b || q.k > b.k)) b = q;
        hand.intensity = b ? ease(cl((b.k - 0.1) / 0.4, 0, 1)) * mix(0.62, 0.3, f) : 0;
        if (b)
          hand.position.set(b.g.position.x - 0.25, b.g.position.y + BH * 1.2, b.g.position.z + 0.5);
      }
      cam.position.set(cx * 0.16 * (1 - f * 0.8), look.y + 0.02 - cy * 0.07 * (1 - f * 0.8), D0);
      cam.lookAt(look);
      if (mv || dirty > 0) {
        R3.shadowMap.needsUpdate = true;
        dirty--;
      }
      R3.render(sc, cam);
    };
    const go = (n) => {
      if (!on) return;
      const dt = Math.min(0.05, (n - last) / 1000 || 0.016);
      last = n;
      if (!(dirty < 7 && cur < 0 && performance.now() - (self.SCR || 0) < 160)) draw(dt);
      requestAnimationFrame(go);
    };
    const open = (i) => {
        if (cur === i) return;
        cur = i;
        hook && hook(i < 0 ? null : BOOKS[i]);
      },
      press = (k) => {
        const b = BOOKS[cur];
        if (!b) return;
        b.bn[k].userData.dn = 0.18;
        b.sim.act(k);
      };
    const rc = new T.Raycaster(),
      v2 = new T.Vector2(),
      at = (e) => {
        const r = cv.getBoundingClientRect();
        v2.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
        rc.setFromCamera(v2, cam);
        const h = rc
          .intersectObjects(hits)
          .filter((q) =>
            cur < 0 ? q.object.userData.open != null : q.object.userData.b === BOOKS[cur],
          )[0];
        return h && h.object.userData;
      };
    let dx = 0,
      dy = 0;
    cv.addEventListener('pointerdown', (e) => {
      dx = e.clientX;
      dy = e.clientY;
    });
    cv.addEventListener('pointermove', (e) => {
      const r = cv.getBoundingClientRect();
      px = ((e.clientX - r.left) / r.width) * 2 - 1;
      py = ((e.clientY - r.top) / r.height) * 2 - 1;
      if (e.pointerType === 'mouse') cv.style.cursor = cur < 0 || at(e) ? 'pointer' : '';
    });
    cv.addEventListener('pointerleave', () => {
      px = py = 0;
    });
    cv.addEventListener('click', (e) => {
      if (Math.hypot(e.clientX - dx, e.clientY - dy) > 12) return;
      const u = at(e);
      if (!u) {
        if (cur >= 0) {
          if (BOOKS[cur].k === 1) open(-1);
          return;
        }
        const r = cv.getBoundingClientRect(),
          mx = e.clientX - r.left,
          my = e.clientY - r.top;
        let b = 0,
          bd = 1e9;
        BOOKS.forEach((q, i) => {
          b0.set(q.home.x, q.home.y, q.home.z).project(cam);
          const X = ((b0.x + 1) / 2) * r.width,
            Y = ((1 - b0.y) / 2) * r.height,
            d = Math.hypot(X - mx, (Y - my) * 0.8);
          if (d < bd) {
            bd = d;
            b = i;
          }
        });
        open(b);
        return;
      }
      if (u.open != null) open(u.open);
      else press(u.k);
    });
    new IntersectionObserver(
      (e) => {
        const v = e[e.length - 1].isIntersecting;
        if (v && !on) {
          on = true;
          last = performance.now();
          dirty = 8;
          requestAnimationFrame(go);
        } else if (!v) on = false;
      },
      { rootMargin: '120px' },
    ).observe(cv);
    return {
      open,
      press,
      books: BOOKS,
      draw,
      stop() {
        on = false;
      },
      get cur() {
        return cur;
      },
    };
  };
})();
