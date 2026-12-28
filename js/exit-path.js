/* Exit Path: tell it what you're building and it plans the milestones, the day and a game for when you've had enough */
(() => {
  'use strict';
  const root = document.getElementById('xp');
  if (!root) return;
  const slow = matchMedia('(prefers-reduced-motion:reduce)').matches,
    el = (t, c, x) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (x != null) e.textContent = x;
      return e;
    },
    $q = (q) => root.querySelector(q),
    pick = (a) => a[(Math.random() * a.length) | 0];
  const IDEAS = [
    ['a dating app for dogs', 'dog owners'],
    ['a library that posts you novels', 'people with long commutes'],
    ['a cake subscription', 'offices on Mondays'],
    ['an alarm clock that reads you poetry', 'people who hate mornings'],
    ['a football league for writers', 'novelists'],
    ['a shop that only sells red things', 'people with one good coat'],
  ];
  const G = {
    customers: [
      'my first ten customers',
      [
        [
          'Talk to twenty {who}',
          'Ask what they do about it at the moment and what that costs them.',
          'Write five questions that don’t mention {thing}',
          'Ring two {who}',
        ],
        [
          'Build the smallest version',
          'Only the part people told you they’d pay for.',
          'Build one screen of {thing}',
          'Show it to somebody before it’s ready',
        ],
        [
          'Get one person using it',
          'Sit next to them while they do it and try not to help.',
          'Fix whatever confused the last person',
          'Watch somebody use it for fifteen minutes',
        ],
        [
          'Charge somebody',
          'Pick a price that makes you slightly nervous.',
          'Write the email with the price in it',
          'Ask one person to pay, out loud',
        ],
        [
          'Ten customers',
          'Ask each of them who else they know.',
          'Write down what the first few have in common',
          'Ask two customers who else needs this',
        ],
      ],
    ],
    launch: [
      'to launch',
      [
        [
          'Decide what’s not in it',
          'Write down everything you’re leaving out so you can stop thinking about it.',
          'Cut the plan for {thing} in half',
          'Ask three {who} which bit they’d miss',
        ],
        [
          'Build it',
          'You’ll want to add things. Put them on the list from last time.',
          'Get one part of {thing} working all the way through',
          'Send a picture of it to somebody you trust',
        ],
        [
          'Give it to five honest friends',
          'The polite ones are no use to you here.',
          'Set it up so five friends can try it',
          'Watch one of them use it and write down where they stop',
        ],
        [
          'Fix the worst three things',
          'Only three, or you’ll never launch.',
          'Fix the most embarrassing bug',
          'Ask the friend who hated it to try again',
        ],
        [
          'Launch day',
          'Tell everyone you’ve ever met.',
          'Write the launch post for {thing}',
          'Message ten {who} yourself',
        ],
      ],
    ],
    raise: [
      'to raise some money',
      [
        [
          'Get your numbers straight',
          'Users, money in, money out, and how fast they’re all changing.',
          'Put every number about {thing} on one page',
          'Get somebody who’s good at maths to check it',
        ],
        [
          'Tell the story in ten slides',
          'Practise it on somebody who doesn’t work in tech.',
          'Write the first three slides',
          'Pitch {thing} to a friend and watch their face',
        ],
        [
          'Find forty investors',
          'And work out who could introduce you to each one.',
          'List ten investors who’ve backed something similar',
          'Ask two people for an introduction',
        ],
        [
          'Do ten meetings',
          'Start with the ones you mind least about.',
          'Rewrite the slide everyone gets stuck on',
          'Send three follow-ups',
        ],
        [
          'Money in the bank',
          'Get a lawyer to read everything before you sign it.',
          'Read the term sheet slowly with a pen',
          'Ring a founder who’s done this before',
        ],
      ],
    ],
    exit: [
      'to sell it',
      [
        [
          'Put the paperwork in one folder',
          'Contracts, patents, payroll and who owns what.',
          'Find every contract you’ve signed',
          'Ask your lawyer what’s missing',
        ],
        [
          'Work out who’d buy it',
          'And what it does for them that they can’t do themselves.',
          'List ten companies who’d want {thing}',
          'Have coffee with somebody who works at one',
        ],
        [
          'Take a week off',
          'Whatever falls over while you’re away is the next thing to fix.',
          'Write down everything only you know how to do',
          'Hand one of those things to somebody else',
        ],
        [
          'Start the conversations',
          'More than one at a time, so you’re not stuck with whoever’s first.',
          'Write the one-page version of {thing}',
          'Message two of the ten',
        ],
        [
          'Sign',
          'With a lawyer, and then go for a very long lunch.',
          'Make a list of what you want to happen to the team',
          'Talk it through with somebody who isn’t being paid',
        ],
      ],
    ],
  };
  const ST = ['just an idea', 'half built', 'a few users in'],
    BY = { 1: 'next month', 3: 'three months', 6: 'six months', 12: 'a year' },
    PK = { am: 'mornings', pm: 'afternoons', night: 'the middle of the night' },
    EX = {
      cls: 'A class',
      gym: 'The gym',
      run: 'The school run',
      pal: 'Lunch with a friend',
      nap: 'A nap',
    };
  const S = {
    thing: IDEAS[0][0],
    who: IDEAS[0][1],
    goal: 'customers',
    st: 0,
    by: 3,
    pk: 'am',
    ex: new Set(['gym']),
    done: 0,
    tick: new Set(),
    sel: 0,
    bad: false,
  };
  const F = (t) => {
      t = t.replace(/\{thing\}/g, S.thing || 'it').replace(/\{who\}/g, S.who || 'people');
      return t[0].toUpperCase() + t.slice(1);
    },
    ms = () => G[S.goal][1],
    day = (k) => {
      const d = new Date();
      d.setDate(d.getDate() + Math.round((S.by * 30.4 * (k + 1)) / 5));
      return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    };
  /* the words you fill in */
  const form = el('form', 'xp-f'),
    sel = (o, v, f, l) => {
      const s = el('select');
      s.setAttribute('aria-label', l);
      for (const [k, t] of Object.entries(o)) {
        const q = el('option', '', t);
        q.value = k;
        q.selected = k == v;
        s.append(q);
      }
      s.onchange = () => {
        f(s.value);
        fitS(s);
        all();
      };
      return s;
    },
    inp = (v, f, l) => {
      const i = el('input');
      i.value = v;
      i.maxLength = 44;
      i.setAttribute('aria-label', l);
      i.autocomplete = 'off';
      i.oninput = () => {
        f(i.value.trim());
        fitS(i);
        clearTimeout(i.t);
        i.t = setTimeout(all, 350);
      };
      return i;
    };
  const cx = document.createElement('canvas').getContext('2d'),
    fitS = (e) => {
      const s = getComputedStyle(e);
      cx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const t = e.tagName === 'SELECT' ? e.selectedOptions[0].textContent : e.value || 'something';
      e.style.width =
        Math.ceil(
          cx.measureText(t).width +
            (parseFloat(s.letterSpacing) || 0) * t.length +
            parseFloat(s.fontSize) * (e.tagName === 'SELECT' ? 0.86 : 0.14),
        ) + 'px';
    };
  const iT = inp(S.thing, (v) => (S.thing = v), 'What are you building?'),
    iW = inp(S.who, (v) => (S.who = v), 'Who is it for?'),
    fresh = () => {
      S.done = S.st;
      S.sel = S.st;
      S.tick.clear();
      S.bad = false;
    };
  const sG = sel(
      Object.fromEntries(Object.entries(G).map(([k, v]) => [k, v[0]])),
      S.goal,
      (v) => {
        S.goal = v;
        fresh();
      },
      'What do you want?',
    ),
    sS = sel(
      ST,
      0,
      (v) => {
        S.st = +v;
        fresh();
      },
      'How far along is it?',
    ),
    sB = sel(BY, 3, (v) => (S.by = +v), 'How long have you got?'),
    sP = sel(
      PK,
      'am',
      (v) => {
        S.pk = v;
        S.tick.clear();
      },
      'When do you work best?',
    );
  form.append(
    'I’m making ',
    iT,
    ' for ',
    iW,
    '. It’s ',
    sS,
    ', I want ',
    sG,
    ' in ',
    sB,
    ', and I’m best in ',
    sP,
    '.',
  );
  form.onsubmit = (e) => e.preventDefault();
  const shuf = el('button', 'pill', 'Give me an idea');
  shuf.type = 'button';
  shuf.onclick = () => {
    let q;
    do q = pick(IDEAS);
    while (q[0] === S.thing);
    [S.thing, S.who] = q;
    iT.value = q[0];
    iW.value = q[1];
    [iT, iW].forEach(fitS);
    fresh();
    all();
  };
  $q('.xp-top').append(form, shuf);

  /* the road */
  const road = $q('.xp-road');
  let len = 0,
    R = null,
    cur = 0,
    to = 0,
    raf = 0;
  const NS = 'http://www.w3.org/2000/svg',
    sv = (t, a) => {
      const e = document.createElementNS(NS, t);
      for (const k in a) e.setAttribute(k, a[k]);
      return e;
    };
  const RUN =
    '<circle cx="9" cy="-47" r="7.5"/><path d="M4-37 -9-24M3-36 13-26 23-31M4-37-2-17M-2-17 9-10 4 2M-2-17-11-5-24-7" fill="none" stroke="currentColor" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round"/>';
  const build = () => {
    const w = road.clientWidth,
      n = w < 760,
      H = n ? 700 : innerWidth >= 1000 && root.closest('.cs') ? 276 : Math.max(400, w * 0.33);
    if (!w) return;
    road.replaceChildren();
    road.style.height = H + 'px';
    const s = sv('svg', { viewBox: `0 0 ${w} ${H}`, width: w, height: H, 'aria-hidden': 'true' });
    /* a stop on the outside of every bend, so there's room for its name */
    const Z = n
        ? [
            [0.15, 46],
            ...[0, 1, 2, 3, 4].map((k) => [k % 2 ? 0.12 : 0.34, 136 + k * 108]),
            [0.17, H - 38],
          ].map(([x, y]) => [x * w, y])
        : [
            [0.03, H - 108],
            ...[0, 1, 2, 3, 4].map((k) => [0.135 + k * 0.178, k % 2 ? H - 108 : 112]),
            [0.95, H * 0.62],
          ].map(([x, y]) => [x * w, y]),
      P = [`M${Z[0]}`];
    Z.slice(1).forEach(([x, y], k) => {
      const [u, v] = Z[k];
      P.push(
        n
          ? k === 0
            ? `C${u + w * 0.12} ${v} ${x} ${v + 26} ${x} ${y}`
            : k === 5
              ? `C${u} ${v + 66} ${x + w * 0.12} ${y} ${x} ${y}`
              : `C${u} ${(v + y) / 2} ${x} ${(v + y) / 2} ${x} ${y}`
          : k === 0
            ? `C${u + w * 0.03} ${v - H * 0.4} ${x - w * 0.05} ${y} ${x} ${y}`
            : k === 5
              ? `C${u + w * 0.05} ${v} ${x - w * 0.05} ${y} ${x} ${y}`
              : `C${(u + x) / 2} ${v} ${(u + x) / 2} ${y} ${x} ${y}`,
      );
    });
    const A = P.join('');
    const a = sv('path', {
        d: A,
        fill: 'none',
        stroke: '#141212',
        'stroke-width': n ? 38 : Math.max(40, w * 0.036),
        'stroke-linecap': 'round',
      }),
      b = sv('path', {
        d: A,
        fill: 'none',
        stroke: '#fff',
        'stroke-width': n ? 3 : 4,
        'stroke-dasharray': '17 15',
      }),
      c = sv('path', {
        d: A,
        fill: 'none',
        stroke: '#f0231c',
        'stroke-width': n ? 38 : Math.max(40, w * 0.036),
        'stroke-linecap': 'round',
      });
    s.append(a, c, b);
    len = a.getTotalLength();
    c.style.strokeDasharray = `${len}`;
    const e = a.getPointAtLength(len),
      dr = sv('g', { transform: `translate(${e.x} ${e.y})scale(${n ? 0.92 : 1.25})` });
    dr.innerHTML =
      '<path fill="#141212" d="M-31 20V-74H33V20Z"/><path fill="#ffd92e" d="M-22 20V-65H24V20Z"/><path fill="#fff" d="M-22 20V-65L9-56V30Z"/><circle cx="1" cy="-17" r="3.4" fill="#141212"/><path fill="#f0231c" d="M-31-101H33V-80H-31Z"/><text x="1" y="-85" text-anchor="middle" fill="#fff" font-size="16" font-weight="800" letter-spacing="1.5" font-family="Hanken Grotesk,Arial,sans-serif">EXIT</text>';
    s.append(dr);
    const M = [1, 2, 3, 4, 5].map(
      (k) => sv('path', { d: P.slice(0, k + 1).join('') }).getTotalLength() / len,
    );
    const m = ms().map((q, k) => {
      const L = len * M[k],
        p = a.getPointAtLength(L),
        b = el('button', 'xp-m');
      b.type = 'button';
      b.style.left = p.x + 'px';
      b.style.top = p.y + 'px';
      b.append(el('i', '', k + 1));
      const t = el('span', n ? 'xsr' : p.y > H * 0.5 ? 'sd' : 'su');
      t.append(el('b', '', F(q[0])), el('small', '', day(k)));
      if (n) t.style.left = w * 0.47 - p.x + 22 + 'px';
      b.append(t);
      b.onclick = () => {
        S.sel = k;
        card();
        marks();
      };
      road.append(b);
      return { b, L };
    });
    const g = sv('g', { fill: '#f0231c', color: '#f0231c', stroke: '#fff', 'stroke-width': 0 });
    g.innerHTML = `<g class="xp-r"><g stroke="#fff" fill="#fff" style="color:#fff" stroke-width="7">${RUN.replace(/8\.5/, '15')}</g><g>${RUN}</g></g>`;
    s.append(g);
    road.prepend(s);
    R = { a, c, g, m, n, M };
    place(cur);
    marks();
  };
  const place = (k) => {
    if (!R) return;
    const L = len * k,
      p = R.a.getPointAtLength(L),
      q = R.a.getPointAtLength(Math.min(len, L + 4)),
      f = q.x < p.x - 0.2 ? -1 : 1,
      z = R.n ? 0.86 : 1.18;
    R.g.setAttribute('transform', `translate(${p.x} ${p.y + 8})scale(${f * z} ${z})`);
    R.c.style.strokeDashoffset = len * (1 - k);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    if (slow) {
      cur = to;
      place(cur);
      return;
    }
    const f = () => {
      cur += (to - cur) * 0.06;
      if (Math.abs(to - cur) < 0.0008) cur = to;
      place(cur);
      R && R.g.firstChild.classList.toggle('jog', cur !== to);
      if (cur !== to) raf = requestAnimationFrame(f);
    };
    f();
  };
  const work = () => rows.filter((r) => r.w),
    marks = () => {
      if (!R) return;
      R.m.forEach((q, k) => {
        q.b.classList.toggle('dn', k < S.done);
        q.b.classList.toggle('on', k === S.sel);
        q.b.setAttribute('aria-pressed', k === S.sel);
        q.b.setAttribute(
          'aria-label',
          `Milestone ${k + 1}: ${F(ms()[k][0])}, by ${day(k)}${k < S.done ? ', done' : ''}`,
        );
      });
      const t = work().length ? work().filter((r) => S.tick.has(r.k)).length / work().length : 0;
      const at = (k) => (k <= 0 ? 0 : R.M[k - 1] + (R.n ? 0.052 : 0.03));
      to = S.done >= 5 ? 1 : at(S.done) + (at(S.done + 1) - at(S.done)) * t * 0.68;
      run();
    };
  /* what this one means */
  const cd = $q('.xp-c'),
    card = () => {
      const k = S.sel,
        q = ms()[k];
      cd.replaceChildren();
      cd.append(
        el('small', '', S.done >= 5 ? 'You’re out' : `Number ${k + 1}, by ${day(k)}`),
        el('h3', '', F(q[0])),
        el('p', '', F(q[1])),
      );
      if (S.done >= 5) {
        const b = el('button', 'pill', 'Start again');
        b.type = 'button';
        b.onclick = () => {
          S.st = 0;
          sS.value = 0;
          fitS(sS);
          fresh();
          all();
        };
        cd.append(b);
        return;
      }
      const b = el('button', 'pill', k < S.done ? 'Not done after all' : 'Done it');
      b.type = 'button';
      b.onclick = () => {
        S.done = k < S.done ? k : k + 1;
        S.tick.clear();
        S.bad = false;
        S.sel = Math.min(4, S.done);
        if (S.done >= 5) party();
        all();
      };
      cd.append(b);
    };
  const party = () => {
    if (slow) return;
    const b = road.getBoundingClientRect();
    for (let i = 0; i < 34; i++) {
      const f = el('i', 'xp-p');
      f.innerHTML = '<svg viewBox="-100 -100 200 200"><use href="#flower"/></svg>';
      f.style.cssText = `left:${b.width * (R.n ? 0.17 : 0.95)}px;top:${b.height * (R.n ? 0.9 : 0.55)}px;color:${pick(['#f0231c', '#ff9fcb', '#fff', '#2f2bff'])};--x:${(Math.random() - 0.75) * 620}px;--y:${-80 - Math.random() * 330}px;--t:${(Math.random() * 500) | 0}deg;--d:${Math.random() * 0.25}s`;
      road.append(f);
      setTimeout(() => f.remove(), 2600);
    }
  };
  /* today */
  let rows = [];
  const T = (t) => `${(t / 60) | 0}:${String(t % 60).padStart(2, '0')}`;
  const plan = () => {
    const q = ms()[Math.min(4, S.done)];
    if (S.bad) {
      const d = new Date();
      let t = Math.min(
        22 * 60,
        Math.max(8 * 60, Math.ceil((d.getHours() * 60 + d.getMinutes() + 5) / 15) * 15),
      );
      return [
        ['one', F(q[3]), 'Twenty-five minutes and then you’re allowed to stop.', 25, 1],
        ['walk', 'Go outside', 'Leave your phone on the side.', 30],
        ['bed', 'Something nice, then bed', 'Everything else has moved to tomorrow.', 0],
      ].map(([k, n, d, l, w]) => {
        const r = { k, n, d, t, w };
        t += l;
        return r;
      });
    }
    const D = {
        k: 'deep',
        n: F(q[2]),
        d: 'An hour and a half with your notifications off.',
        l: 90,
        w: 1,
      },
      P = { k: 'ppl', n: F(q[3]), d: 'The bit you’ll want to put off.', l: 60, w: 1 },
      A = {
        k: 'adm',
        n: 'Emails, invoices, everything boring',
        d: 'All of it in one go, with music on.',
        l: 30,
        w: 1,
      },
      N = {
        k: 'end',
        n: 'Write down tomorrow’s one thing',
        d: 'So you’re not lying there thinking about it.',
        l: 10,
      },
      E = {
        gym: { k: 'gym', n: 'The gym', d: 'It’s in the plan, so it isn’t skiving.', l: 60 },
        cls: { k: 'cls', n: 'Class', d: 'Sit near the front.', l: 60 },
        nap: { k: 'nap', n: 'A nap', d: 'Twenty-five minutes, with an alarm.', l: 25 },
      },
      ex = ['cls', 'gym', 'nap'].filter((k) => S.ex.has(k)).map((k) => E[k]);
    const fx = [
      S.ex.has('pal')
        ? {
            k: 'pal',
            n: 'Lunch with a friend',
            d: 'Who isn’t a founder, if you’ve still got one.',
            l: 75,
            at: 780,
          }
        : { k: 'lun', n: 'Lunch', d: 'Away from your desk.', l: 45, at: 780 },
    ];
    if (S.ex.has('run')) fx.push({ k: 'run', n: 'The school run', d: 'No calls.', l: 45, at: 910 });
    let li, t;
    if (S.pk === 'am') {
      t = 510;
      li = [D, P, ...ex, A, N];
    } else if (S.pk === 'pm') {
      t = 600;
      li = [A, P, D, ...ex, N];
    } else {
      t = 660;
      li = [A, P, ...ex, N];
      fx.push(
        { k: 'din', n: 'Dinner', d: 'Something with a vegetable in it.', l: 60, at: 1110 },
        { ...D, at: 1200 },
      );
    }
    const o = [];
    while (li.length || fx.length) {
      const f = fx[0],
        n = li[0];
      if (f && (!n || t + n.l > f.at + 15 || (n.k === 'end' && fx.length))) {
        t = Math.max(t, f.at);
        o.push({ ...f, t });
        t += f.l;
        fx.shift();
      } else {
        o.push({ ...n, t });
        t += n.l + (n.w ? 10 : 5);
        t = Math.ceil(t / 5) * 5;
        li.shift();
      }
    }
    return o;
  };
  const td = $q('.xp-d'),
    today = () => {
      rows = plan();
      const ol = el('ol');
      rows.forEach((r) => {
        const li = el('li'),
          l = el('label'),
          c = el('input'),
          x = el('span');
        c.type = 'checkbox';
        c.checked = S.tick.has(r.k);
        c.onchange = () => {
          c.checked ? S.tick.add(r.k) : S.tick.delete(r.k);
          marks();
        };
        x.append(el('b', '', r.n), el('small', '', r.d));
        l.append(el('time', '', T(r.t)), x, c);
        li.append(l);
        ol.append(li);
      });
      const ch = el('div', 'xp-x');
      ch.setAttribute('role', 'group');
      ch.setAttribute('aria-label', 'Fit in');
      for (const k in EX) {
        const b = el('button', '', EX[k]);
        b.type = 'button';
        b.setAttribute('aria-pressed', S.ex.has(k));
        b.onclick = () => {
          S.ex.has(k) ? S.ex.delete(k) : S.ex.add(k);
          S.tick.clear();
          S.bad = false;
          today();
          marks();
          td.querySelectorAll('.xp-x button')[Object.keys(EX).indexOf(k)].focus({
            preventScroll: true,
          });
        };
        ch.append(b);
      }
      const bd = el('button', 'pill', S.bad ? 'Actually I’m fine' : 'My day’s gone wrong');
      bd.type = 'button';
      bd.onclick = () => {
        S.bad = !S.bad;
        S.tick.clear();
        today();
        marks();
        td.querySelector('.pill').focus({ preventScroll: true });
      };
      const ft = el('p', 'xp-t', 'What else have you got on?');
      td.replaceChildren(
        el('h3', '', S.bad ? 'New plan' : 'Today'),
        ol,
        ...(S.bad ? [] : [ft, ch]),
        bd,
      );
    };

  /* games */
  const gm = $q('.xp-g'),
    gh = (t, p) => {
      gm.replaceChildren();
      const b = el('button', 'xp-b', 'All games');
      b.type = 'button';
      b.onclick = () => menu(1);
      gm.append(b, el('h3', '', t));
      if (p) gm.append(el('p', '', p));
    };
  const menu = (f) => {
    gm.replaceChildren(el('h3', '', 'Founder games'));
    const u = el('div', 'xp-l');
    [
      ['Say no', 'Your inbox, thirty seconds', no],
      ['Seven words', 'Pitch it to a stranger', seven],
      ['Do the deal', 'What are they saying you’re worth?', deal],
    ].forEach(([a, b, g], i) => {
      const q = el('button');
      q.type = 'button';
      q.append(el('b', '', a), el('span', '', b));
      q.onclick = g;
      u.append(q);
      if (f && !i) setTimeout(() => q.focus({ preventScroll: true }));
    });
    gm.append(u);
  };
  const MAIL = [
      ['A podcast with eleven listeners would love two hours of your time', 2],
      ['A customer can’t log in', 0],
      ['Someone you met once wants to pick your brain', 1],
      ['Your accountant says the deadline’s tonight', 0],
      ['An agency has some thoughts about your logo', 2],
      ['An investor would like an update by Friday', 1],
      ['Your best friend’s having an awful day and wants to ring', 0],
      ['You’re invited to join a panel about panels', 2],
      ['Your co-founder wants to change the name again', 1],
      ['A stranger would like to sell you ten thousand followers', 2],
    ],
    AN = ['Now', 'Later', 'No'];
  const no = () => {
    gh('Say no');
    const L = [...MAIL].sort(() => Math.random() - 0.5);
    let i = 0,
      ok = 0,
      left = 30,
      tm;
    const b = el('p', 'xp-q'),
      r = el('div', 'xp-3'),
      c = el('p', 'xp-s');
    gm.append(c, b, r);
    const end = () => {
        clearInterval(tm);
        r.replaceChildren();
        c.textContent = '';
        b.textContent =
          i < L.length
            ? `Time’s up, and there are ${L.length - i} still unread.`
            : ok >= 9
              ? `${ok} out of ${L.length}. You could run anything.`
              : ok >= 6
                ? `${ok} out of ${L.length}. Not bad, but you’re doing the podcast.`
                : `${ok} out of ${L.length}. You’ve joined the panel about panels.`;
        const a = el('button', 'pill', 'Again');
        a.type = 'button';
        a.onclick = no;
        gm.append(a);
      },
      nx = () => {
        if (i >= L.length) return end();
        b.textContent = L[i][0];
      };
    AN.forEach((t, k) => {
      const q = el('button', 'pill', t);
      q.type = 'button';
      q.onclick = () => {
        if (L[i][1] === k) ok++;
        i++;
        b.classList.remove('nxt');
        void b.offsetWidth;
        b.classList.add('nxt');
        nx();
      };
      r.append(q);
    });
    const tk = () => {
      c.textContent = left + ' seconds';
      if (!b.isConnected) return clearInterval(tm);
      if (left-- <= 0) end();
    };
    tk();
    tm = setInterval(tk, 1000);
    nx();
  };
  const JG = [
    'platform',
    'solution',
    'leverage',
    'synergy',
    'synergies',
    'ecosystem',
    'disrupt',
    'disrupting',
    'disruptive',
    'revolutionary',
    'revolutionise',
    'revolutionize',
    'seamless',
    'innovative',
    'next-gen',
    'ai-powered',
    'ai-driven',
    'end-to-end',
    'empower',
    'empowering',
    'holistic',
    'scalable',
    'cutting-edge',
    'game-changing',
    'world-class',
    'paradigm',
    'stakeholders',
    'unlock',
    'frictionless',
    'b2b2c',
    'web3',
  ];
  const seven = () => {
    gh(
      'Seven words',
      `Tell somebody at a bus stop what ${S.thing || 'it'} is, in seven words or fewer.`,
    );
    const f = el('form', 'xp-7'),
      i = el('input'),
      b = el('button', 'pill', 'Say it'),
      o = el('p', 'xp-q');
    i.setAttribute('aria-label', 'Your pitch');
    i.maxLength = 90;
    i.placeholder = 'Tinder, but the dogs do the swiping';
    b.type = 'submit';
    o.setAttribute('role', 'status');
    f.append(i, b);
    f.onsubmit = (e) => {
      e.preventDefault();
      const v = i.value.trim(),
        w = v.split(/\s+/).filter(Boolean);
      if (!w.length) return;
      const j = w
          .map((x) => x.toLowerCase().replace(/[^a-z0-9-]/g, ''))
          .find((x) => JG.includes(x)),
        N = [
          '',
          'One',
          'Two',
          'Three',
          'Four',
          'Five',
          'Six',
          'Seven',
          'Eight',
          'Nine',
          'Ten',
          'Eleven',
          'Twelve',
        ];
      o.className = 'xp-q';
      if (j) o.textContent = `Their bus has come. Nobody at a bus stop knows what “${j}” means.`;
      else if (w.length > 7)
        o.textContent = `${N[w.length] || w.length} words. You need to lose ${w.length - 7 === 1 ? 'one' : (N[w.length - 7] || w.length - 7).toLowerCase()}.`;
      else if (w.length < 3) o.textContent = 'They’re waiting for the rest of the sentence.';
      else {
        o.classList.add('bus');
        o.textContent = v;
      }
    };
    gm.append(f, o);
    if (!('ontouchstart' in self)) i.focus({ preventScroll: true });
  };
  const mon = (k) =>
    k >= 1000
      ? '£' + (k / 1000).toLocaleString('en-GB', { maximumFractionDigits: 2 }) + 'm'
      : '£' + k + 'k';
  const deal = () => {
    gh('Do the deal');
    let n = 0,
      ok = 0;
    const q = el('p', 'xp-q'),
      r = el('div', 'xp-3'),
      m = el('p', 'xp-s');
    m.setAttribute('role', 'status');
    gm.append(q, r, m);
    const go = () => {
      r.replaceChildren();
      if (n === 5) {
        q.textContent =
          ok === 5
            ? 'Five out of five. Nobody’s going to pull a fast one on you.'
            : `${ok} out of five. Take somebody good at maths with you.`;
        m.textContent = '';
        const a = el('button', 'pill', 'Again');
        a.type = 'button';
        a.onclick = deal;
        r.append(a);
        return;
      }
      n++;
      const a = pick([50, 100, 150, 200, 250, 300, 500]),
        p = pick([5, 10, 20, 25]),
        w = (a * 100) / p;
      q.textContent = `They’ll give you ${mon(a)} for ${p}% of the company. What are they saying it’s worth, with their money in it?`;
      const o = new Set([w]);
      for (const z of [w / 2, w * 2, (a * p) / (p > 10 ? 2 : 1), w * 1.5, w / 5])
        if (o.size < 3 && z !== w && z >= a && z % 1 === 0) o.add(z);
      while (o.size < 3) o.add(w * (o.size + 2));
      [...o]
        .sort((x, y) => x - y)
        .forEach((v) => {
          const b = el('button', 'pill', mon(v));
          b.type = 'button';
          b.onclick = () => {
            const g = v === w;
            if (g) ok++;
            m.textContent = `${g ? 'Yes.' : 'No, it’s ' + mon(w) + '.'} ${mon(a)} divided by ${p}% is ${mon(w)}, so before they turned up it was worth ${mon(w - a)}.`;
            r.replaceChildren();
            const x = el('button', 'pill', n === 5 ? 'How did I do?' : 'Next one');
            x.type = 'button';
            x.onclick = () => {
              m.textContent = '';
              go();
            };
            r.append(x);
            x.focus({ preventScroll: true });
          };
          r.append(b);
        });
    };
    go();
  };

  const all = () => {
    today();
    build();
    card();
  };
  menu();
  all();
  const ff = () => {
    [iT, iW, sG, sS, sB, sP].forEach(fitS);
  };
  ff();
  document.fonts &&
    document.fonts.ready.then(() => {
      ff();
      build();
    });
  let ow = road.clientWidth;
  addEventListener('resize', () => {
    if (road.clientWidth !== ow) {
      ow = road.clientWidth;
      ff();
      build();
    }
  });
  root.classList.add('on');
  self.XP = {
    S,
    plan,
    all,
    get cur() {
      return cur;
    },
    get to() {
      return to;
    },
  };
})();
