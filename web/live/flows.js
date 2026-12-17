import { teach, btn, primary, each } from './kit.js';
teach('progressive-disclosure', ({ view, one, all, act, set, say }, open, n, enabled) => {
  view(
    'Change a setting under Advanced, then collapse the options.',
    '<div class="spread"><strong>Export PNG</strong><small>cover.png</small></div>' +
      btn('advanced', 'Advanced', 'class="wide" aria-controls="advanced"') +
      '<div id="advanced" class="stack">' +
      each(
        n,
        (i) =>
          '<label class="line-item">' +
          ['Include metadata', 'Interlace', 'Watermark', 'Sharpen'][i] +
          '<input type="checkbox" ' +
          (i < enabled ? 'checked' : '') +
          '></label>',
      ) +
      '</div>' +
      primary('export', 'Export preview'),
  );
  function sync() {
    const active = all('input:checked').length;
    one('#advanced').hidden = !open;
    one('.wide').textContent = 'Advanced · ' + active + ' active   ' + (open ? '⌃' : '⌄');
    one('.wide').setAttribute('aria-expanded', String(!!open));
    set(0, open);
    set(2, active);
    say(active + (active === 1 ? ' option' : ' options') + ' will apply even if you close the panel.');
  }
  all('input').forEach((x) => (x.onchange = sync));
  act((k) => {
    if (k === 'advanced') {
      open = 1 - open;
      sync();
    } else
      say(
        'Preview ready · ' +
          all('input:checked').length +
          ' of ' +
          n +
          ' options enabled. No file was written.',
      );
  });
  sync();
});
teach('optimistic-ui', ({ view, one, act, say, after }, delay, reject, wait) => {
  view(
    'Like the photo, then change your mind while the request is pending.',
    '<div class="landscape scene-3">Lake Brienz</div><div class="spread">' +
      btn('like', '♡ 24') +
      '<small>Saved</small></div>',
  );
  let confirmed = false,
    wanted = false,
    seq = 0;
  const show = (value) => {
    one('button').textContent = value ? '♥ 25' : '♡ 24';
    one('button').setAttribute('aria-pressed', String(value));
  };
  act(() => {
    wanted = !wanted;
    const n = ++seq,
      like = wanted;
    if (!wait) show(like);
    one('small').textContent = 'Saving…';
    say(
      wait
        ? 'Waiting for confirmation before changing the count.'
        : 'The count changed before the server replied.',
    );
    after(delay, () => {
      if (n !== seq) return;
      if (!reject) confirmed = like;
      wanted = confirmed;
      show(confirmed);
      one('small').textContent = reject ? 'Could not save' : 'Saved';
      say(
        (reject
          ? wait
            ? 'Rejected. The original count stayed visible.'
            : 'Rejected. Rolled back to the last confirmed count.'
          : 'Confirmed after ' + delay + ' ms.') + ' Older replies cannot overwrite a later tap.',
      );
    });
  });
});
teach(
  'perceived-latency skeleton-loading reduced-motion',
  ({ id, view, one, act, say, after, reduced }, delay, feedback) => {
    const motion = id === 'reduced-motion';
    view(
      motion
        ? 'Load the list and compare the feedback options.'
        : 'Load the collection, then try different feedback at the same speed.',
      '<div class="spread"><strong>Collections</strong>' +
        primary('load', 'Load list') +
        '</div><div class="stack"></div>',
    );
    const box = one('.stack');
    const rows = (loading) =>
      each(
        3,
        (i) =>
          '<div class="line-item"><i class="swatch scene-' +
          i +
          '"></i><span>' +
          (loading ? '' : ['Recently added', 'Reading list', 'Team favorites'][i]) +
          '</span></div>',
      );
    box.innerHTML = rows(false);
    act((_, el) => {
      el.disabled = true;
      const moving = feedback === 2 && !reduced();
      box.innerHTML = feedback ? rows(true) : '';
      box.className = 'stack waiting' + (moving ? ' shimmer' : '');
      say(feedback === 2 && reduced() ? 'Reduced motion keeps the placeholder still.' : 'Loading…');
      after(delay, () => {
        box.className = 'stack';
        box.innerHTML = rows(false);
        el.disabled = false;
        say(
          'Three results loaded in ' +
            delay +
            ' ms. ' +
            (feedback
              ? 'Placeholder rows reserved their space.'
              : 'Blank feedback left the result area empty.'),
        );
      });
    });
  },
);
teach('accordion', ({ view, all, set, say }, open, hints) => {
  view(
    'Open a heading, then inspect another with the keyboard.',
    ['Shipping', 'Returns', 'Order tracking']
      .map(
        (s, i) =>
          '<details ' +
          (!i && open ? 'open' : '') +
          '><summary>' +
          s +
          (hints ? ' · ' + ['2 days', '30 days', 'By email'][i] : '') +
          '</summary>' +
          [
            'Delivery takes two working days.',
            'Return unused items within 30 days.',
            'Find the tracking link in your receipt.',
          ][i] +
          '</details>',
      )
      .join(''),
  );
  all('details').forEach(
    (el) =>
      (el.ontoggle = () => {
        const count = all('details[open]').length;
        set(0, Number(count > 0));
        say(count + ' of 3 sections are open. Hidden answers stay out of the tab order.');
      }),
  );
});
teach('natural-mapping', ({ view, one, all, set, act, say }, a, hints) => {
  const names = ['Front left', 'Front right', 'Back left', 'Back right'];
  view(
    'Match each switch to the light in the same position.',
    '<div class="lights">' +
      each(4, () => '<div></div>') +
      '</div><div class="lights">' +
      names.map((s, i) => btn(i, hints ? s : 'Switch ' + (i + 1), 'aria-label="' + s + '"')).join('') +
      '</div>',
  );
  function toggle(i) {
    const on = all('.lights div')[i].classList.toggle('lit');
    all('button')[i].setAttribute('aria-pressed', String(on));
    set(0, i % 2);
    say(names[i] + ' light is ' + (on ? 'on.' : 'off.'));
  }
  act((k) => toggle(+k));
  toggle(a);
});

teach('undo', ({ view, one, act, say }, a, hints) => {
  const verb = a ? 'Remove' : 'Archive';
  view(
    'Move one draft out of the list, then undo the change.',
    '<div class="stack"></div><div class="row"></div>',
  );
  const items = ['Travel notes', 'Trip budget', 'Map legend'],
    history = [];
  function paint() {
    one('.stack').innerHTML =
      items
        .map(
          (s, i) =>
            '<div class="spread"><span>' +
            s +
            '</span>' +
            btn(i, verb, 'aria-label="' + verb + ' ' + s + '"') +
            '</div>',
        )
        .join('') || '<p>No drafts left</p>';
    one('.row').innerHTML = history.length ? btn('undo', 'Undo ' + (hints ? history.at(-1).name : '')) : '';
  }
  act((k) => {
    if (k === 'undo') {
      const { index, name } = history.pop();
      items.splice(index, 0, name);
      paint();
      one('[data-act="' + index + '"]').focus();
      say(name + ' returned to position ' + (index + 1) + '.');
    } else {
      const name = items.splice(+k, 1)[0];
      history.push({ index: +k, name });
      paint();
      one('[data-act=undo]').focus();
      say(name + ' ' + (a ? 'removed' : 'archived') + '. You can restore it.');
    }
  });
  paint();
});

teach('file-upload', ({ view, act, one, after, say }, fail, hints) => {
  view(
    'Queue the sample files. Try cancelling one upload or retry a failure.',
    '<div class="spread"><b>Attachments</b>' +
      primary('add', 'Add samples') +
      '</div><small>' +
      (hints ? 'PNG or PDF up to 5 MB · sample files only' : 'Sample files only') +
      '</small><div class="stack"></div>',
  );
  const jobs = [];
  function render() {
    one('.stack').innerHTML = jobs
      .map(
        ({ name, state }, i) =>
          '<div class="spread"><div>' +
          name +
          '<br><small>' +
          state +
          '</small></div>' +
          (state === 'Uploading…'
            ? btn(i, 'Cancel')
            : state === 'Complete'
              ? '✓'
              : state === 'Too large'
                ? btn(i, 'Replace')
                : btn(i, 'Retry')) +
          '</div>',
      )
      .join('');
  }
  function start(i, first = false) {
    const job = jobs[i];
    if (job.state === 'Too large') job.name = 'Small.png';
    job.state = 'Uploading…';
    job.timer = after(900 + i * 420, () => {
      job.state = first && fail && i === 1 ? 'Interrupted' : 'Complete';
      render();
      say(
        jobs.filter((j) => j.state === 'Complete').length +
          ' of 3 files completed. Other files keep their own status.',
      );
    });
  }
  act((k, el) => {
    if (k === 'add') {
      el.disabled = true;
      jobs.push({ name: 'Brief.pdf' }, { name: 'Cover.png' }, { name: 'Map.png · 9 MB', state: 'Too large' });
      start(0, true);
      start(1, true);
    } else if (jobs[k].state === 'Uploading…') {
      clearTimeout(jobs[k].timer);
      jobs[k].state = 'Cancelled';
      say('Only ' + jobs[k].name + ' was cancelled.');
    } else start(+k);
    render();
  });
});

teach(
  'form-submission live-regions inline-validation forgiving-input contextual-help',
  ({ id, view, one, after, say, act }, a, hints) => {
    const normalize = id === 'forgiving-input',
      help = id === 'contextual-help',
      inline = id === 'inline-validation',
      live = id === 'live-regions';
    const [name, initial, hint] = normalize
      ? [
          'Booking code',
          a ? 'AB-12-34' : ' AB 12 34 ',
          'Two letters and four digits. Spaces and dashes are fine.',
        ]
      : help
        ? [
            a ? 'Alias' : 'Page slug',
            '',
            a
              ? 'A short alternative name, such as atlas.'
              : 'Use lowercase words separated by hyphens, such as spring-trip.',
          ]
        : inline
          ? ['Email', a ? '@example.test' : 'alex@', 'Try alex@example.test.']
          : ['Project name', 'Trip journal', 'Choose a name you can recognize later.'];
    view(
      inline
        ? 'Leave the field to validate it, then correct the error.'
        : live
          ? 'Save and continue typing. Watch where focus stays.'
          : 'Edit the sample and submit it. The text stays in this example.',
      '<form novalidate autocomplete="off"><label>' +
        name +
        '<input type="text" maxlength="64" aria-describedby="field-hint feedback" value="' +
        initial +
        '"></label><small id="field-hint" ' +
        (hints ? '' : 'hidden') +
        '>' +
        hint +
        '</small><p id="feedback" role="status"></p><div class="row"><button type="submit" class="go">' +
        (normalize ? 'Check code' : 'Save') +
        '</button>' +
        btn('help', 'Help') +
        '</div></form>',
    );
    const field = one('input'),
      msg = one('#feedback'),
      submit = one('[type=submit]');
    let online = !a;
    function validate() {
      const s = field.value.trim(),
        normalized = s.replace(/[\s-]/g, '').toUpperCase();
      const error = !s
        ? 'Enter a value.'
        : normalize && !/^[A-Z]{2}\d{4}$/.test(normalized)
          ? 'Use a code such as AB-12-34.'
          : inline && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(s)
            ? 'Enter a complete email such as alex@example.test.'
            : help && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(s)
              ? 'Use lowercase letters, numbers and hyphens.'
              : '';
      field.setAttribute('aria-invalid', String(!!error));
      msg.textContent = error || (normalize ? 'Recognized ' + normalized + '.' : '');
      return !error;
    }
    if (inline) field.onblur = validate;
    field.oninput = () => {
      if (field.getAttribute('aria-invalid') === 'true') validate();
    };
    act(() => {
      one('small').hidden = !one('small').hidden;
    });
    one('form').onsubmit = (e) => {
      e.preventDefault();
      if (submit.disabled || !validate() || normalize) return;
      if (help) {
        msg.textContent = 'Preview /' + field.value.trim();
        return;
      }
      if (inline) {
        msg.textContent = 'Valid address. Saved in this example.';
        return;
      }
      const submitted = field.value;
      field.focus();
      submit.disabled = true;
      submit.textContent = 'Saving…';
      msg.textContent = '';
      after(780, () => {
        msg.textContent = online
          ? field.value === submitted
            ? 'Saved.'
            : 'Previous version saved. You have new edits.'
          : 'Could not save. Your draft is intact.';
        submit.disabled = false;
        submit.textContent = online ? 'Save' : 'Reconnect and retry';
        online = true;
      });
    };
  },
);

teach('error-prevention', ({ view, one, all, act, say }, sold, hints) => {
  view(
    'Choose a checkout date. Unavailable dates cannot be submitted.',
    '<b>Check in · June 12</b><div class="row">' +
      each(5, (i) => btn(i, 'Jun ' + (i + 11), i < 2 || (sold && i === 2) ? 'disabled' : '')) +
      '</div><small>' +
      (hints
        ? 'Choose a later date.' + (sold ? ' June 13 is fully booked.' : '')
        : 'Unavailable dates are dimmed.') +
      '</small>' +
      primary('book', 'Confirm dates'),
  );
  let date;
  one('.go').disabled = true;
  act((k, el) => {
    if (k === 'book') {
      say('Demo booking confirmed for June 12 to ' + date + '.');
      return;
    }
    date = el.textContent;
    all('button:not(.go)').forEach((x) => x.setAttribute('aria-pressed', String(x === el)));
    one('.go').disabled = false;
    say('Checkout selected for ' + date + '.');
  });
});

teach('sensible-defaults settings-page', ({ id, view, one, act, say }, a, hints) => {
  const def = id === 'sensible-defaults';
  view(
    'Change the preset and compare the effect of saving and restoring it.',
    '<b>' +
      (def ? 'Share a draft' : a ? 'All projects' : 'This project') +
      '</b><label class="line-item"><input type="checkbox">' +
      (def ? 'Anyone with the link can view' : 'Email notifications') +
      '</label><small></small><div class="row">' +
      primary('apply', 'Save changes') +
      btn('restore', 'Restore default') +
      '</div>',
  );
  const input = one('input');
  input.checked = def ? !!a : !a;
  function status() {
    one('small').textContent = hints
      ? def
        ? input.checked
          ? 'Public preview. Anyone with the link can read it.'
          : 'Only invited people can open this draft.'
        : a
          ? 'Changes apply to every project.'
          : 'Other projects will stay the same.'
      : 'Review before saving.';
  }
  input.onchange = () => {
    status();
    say('Changes are pending.');
  };
  act((k) => {
    if (k === 'restore') input.checked = def ? !!a : !a;
    status();
    say(
      k === 'restore'
        ? 'Preset restored.'
        : 'Saved in this example · ' + (input.checked ? 'enabled.' : 'disabled.'),
    );
  });
  status();
});

teach(
  'command-palette recognition-over-recall missing-page-recovery',
  ({ id, view, one, act, say }, a, hints) => {
    const palette = id === 'command-palette',
      missing = id === 'missing-page-recovery';
    const items = palette
      ? [
          ['Export PDF', 'download save file'],
          ['Search notes', 'find lookup'],
          ['New draft', 'create add'],
        ]
      : [
          ['Trip journal', 'recent notes'],
          ['Field guide', 'frequent book'],
          ['Lake photos', 'pictures album'],
        ];
    if (a) items.unshift(items.splice(1, 1)[0]);
    view(
      palette
        ? 'Search for “download” or “find”, then press Enter.'
        : 'Search by a word you remember or pick a suggestion.',
      '<b>' +
        (missing
          ? '404 · This note moved'
          : palette
            ? 'Commands'
            : a
              ? 'Frequently opened'
              : 'Recently opened') +
        '</b><input type="search" aria-label="Search example" placeholder="Search…" autocomplete="off"><div class="stack"></div>' +
        (missing ? btn('parent', a ? 'Back to results' : 'All notes') : '') +
        '<p></p>',
    );
    const input = one('input');
    function filter() {
      const s = input.value.toLowerCase().trim();
      one('.stack').innerHTML =
        items
          .map(([name, tags], i) =>
            (name + ' ' + tags).toLowerCase().includes(s)
              ? btn(i, name + (hints ? ' <small>' + tags.split(' ')[0] + '</small>' : ''))
              : '',
          )
          .join('') || '<small>No matches</small>';
    }
    input.oninput = filter;
    input.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        const el = one('.stack button');
        if (e.key === 'Enter') el?.click();
        else el?.focus();
      }
    };
    act((k) => {
      if (k === 'parent') {
        input.value = '';
        filter();
        one('b').textContent = a ? 'Search results' : 'All notes';
        return;
      }
      const name = items[k][0];
      one('p').textContent = palette
        ? {
            'Export PDF': 'PDF preview ready.',
            'Search notes': 'Note search opened.',
            'New draft': 'Blank draft created.',
          }[name]
        : 'Opened ' + name + '.';
      say('Matched ' + name + '.');
    });
    filter();
  },
);
teach('filter-controls empty-states', ({ id, view, one, all, say, act }, a, hints) => {
  const empty = id === 'empty-states' && !a;
  const items = empty
    ? []
    : [
        ['Trip notes', 'Text'],
        ['Lake.jpg', 'Photo'],
        ['Budget', 'Text'],
      ];
  let active = a ? 'Video' : empty ? 'All' : 'Text';
  view(
    'Filter the collection and recover from an empty result.',
    '<div class="row">' +
      ['All', 'Text', 'Photo', 'Video'].map((s) => btn(s, s)).join('') +
      '</div><div class="stack"></div>',
  );
  function draw() {
    const shown = items.filter((x) => active === 'All' || x[1] === active);
    all('.row button').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.act === active)));
    one('.stack').innerHTML =
      shown.map(([s]) => '<div class="sheet">' + s + '</div>').join('') ||
      (!items.length
        ? '<p>Your collection is empty.</p>' + primary('new', 'Create first note')
        : '<p>No matching files.</p>' + primary('All', 'Clear filters'));
    say(shown.length + ' results' + (hints ? ' · ' + active + ' selected.' : '.'));
  }
  act((k) => {
    if (k === 'new') {
      items.push(['First note', 'Text']);
      active = 'All';
    } else active = k;
    draw();
  });
  draw();
});

teach('breadcrumbs information-scent', ({ id, view, one, act, say }, a, hints) => {
  const crumbs = id === 'breadcrumbs',
    path = crumbs
      ? a
        ? ['Library', 'Brand', 'Logo.svg']
        : ['Workspace', 'Billing', 'Invoice 04']
      : a
        ? ['Workspace', 'Account', 'Edit profile']
        : ['Workspace', 'Reports', 'April report'];
  view(
    crumbs
      ? 'Follow an ancestor, then return to the original item.'
      : 'Pick a destination and compare the labels with its contents.',
    '<div class="row"></div><div class="sheet"></div>',
  );
  function go(i) {
    one('.row').innerHTML = path
      .slice(0, i + 1)
      .map((s, j) => (i === j ? '<b>' + s + '</b>' : btn(j, s) + ' › '))
      .join('');
    one('.sheet').innerHTML =
      (i < 2
        ? btn(i + 1, hints ? path[i + 1] : 'View more')
        : path[2] + ' · ' + (crumbs ? 'File details' : a ? 'Profile preferences' : '12 exports')) +
      (hints && i < 2 ? '<small>Contains ' + path[2] + '</small>' : '');
    say('Current location · ' + path.slice(0, i + 1).join(' / ') + '.');
  }
  act((k) => go(+k));
  go(crumbs ? 2 : 0);
});

teach('onboarding-flow peak-end-rule subscription-cancellation', ({ id, view, one, act, say }, a, hints) => {
  const cancel = id === 'subscription-cancellation',
    setup = id === 'onboarding-flow';
  const steps = cancel
    ? [
        'Studio plan · active',
        'Cancel your plan? Access continues through June 30.',
        'Cancelled · access ends June 30. Receipt 1042.',
      ]
    : setup
      ? ['Start a workspace', 'Select a starter project', 'Your first project is ready.']
      : a
        ? ['Collect order 18', 'Pickup desk changed. Use desk B.', 'Collected · receipt 18']
        : [
            'Track order 18',
            'Delivery delayed. Choose a later slot.',
            'Confirmed · delivery tomorrow at 10.',
          ];
  const actions = cancel
    ? ['Cancel plan', 'Confirm cancellation', 'Restore demo plan']
    : setup
      ? ['Start', 'Use field notes', 'Start again']
      : ['Check status', a ? 'Find desk B' : 'Accept new slot', 'Try again'];
  let step = a && setup ? 1 : a && cancel ? 2 : 0;
  view(
    'Walk through the process and inspect the final result.',
    '<div class="spread"></div><div class="sheet"></div><div class="row"></div>',
  );
  function show() {
    one('.spread').textContent = 'Step ' + (step + 1) + ' of 3';
    one('.sheet').textContent = steps[step];
    one('.row').innerHTML =
      primary('next', actions[step]) +
      (step === 1 ? btn('back', cancel ? 'Keep plan' : 'Back') : '') +
      (setup && step < 2 ? btn('skip', 'Skip setup') : '');
    say(
      hints
        ? step === 2
          ? 'The final state remains available for review.'
          : cancel
            ? 'Only the sample subscription is affected.'
            : 'You can return to the previous step.'
        : steps[step],
    );
  }
  act((k) => {
    step = k === 'skip' ? 2 : k === 'back' ? 0 : (step + 1) % 3;
    show();
    one('button').focus({ preventScroll: true });
  });
  show();
});

teach(
  'notification-center dashboard-review pricing-comparison',
  ({ id, view, one, act, say, set }, a, hints) => {
    if (id === 'pricing-comparison') {
      view(
        'Switch billing periods and select a plan.',
        '<div class="row">' + btn(0, 'Monthly') + btn(1, 'Annual') + '</div><div class="row plans"></div>',
      );
      function show() {
        one('.plans').innerHTML = [8, 18]
          .map((p, i) =>
            btn(
              'plan' + i,
              (i ? 'Studio' : 'Solo') +
                ' · $' +
                p * (a ? 10 : 1) +
                (a ? ' / year' : ' / mo') +
                (hints ? ' · ' + (i ? 10 : 1) + ' seats' : ''),
            ),
          )
          .join('');
        say(a ? 'Two months included with annual billing.' : 'Monthly billing with no commitment.');
      }
      act((k) => {
        if (k.startsWith('plan'))
          say('Selected a plan costing $' + (+k.at(-1) ? 18 : 8) * (a ? 10 : 12) + ' per year.');
        else {
          a = +k;
          set(0, a);
          show();
        }
      });
      show();
    } else if (id === 'dashboard-review') {
      view(
        'Inspect a total to see the individual sources.',
        '<small>' +
          (a ? 'Last week · stale' : 'Today · current') +
          '</small><div class="row">' +
          btn(0, 'Visits · 420') +
          btn(1, 'Orders · 42') +
          '</div><div class="sheet">Select a metric</div>',
      );
      act((k) => {
        one('.sheet').textContent = +k
          ? 'Direct 30 + search 12 = 42 orders'
          : 'Direct 250 + search 170 = 420 visits';
        say(
          hints && a
            ? 'Refresh stale figures before acting.'
            : 'The components reconcile with the selected total.',
        );
      });
    } else {
      view(
        'Open an alert or mark everything as read.',
        '<div class="stack"></div>' + btn('all', 'Mark all read') + '<p></p>',
      );
      const unread = [true, true];
      function draw() {
        one('.stack').innerHTML = ['Report ready', 'Review requested']
          .map((s, i) =>
            btn(i, (unread[i] ? '●  ' : '✓  ') + s + (hints ? (i ? ' · yesterday' : ' · now') : '')),
          )
          .join('');
        say(unread.filter(Boolean).length + ' unread notifications.');
      }
      act((k) => {
        if (k === 'all') unread.fill(false);
        else {
          unread[k] = false;
          one('p').textContent = a
            ? 'This request expired. Open the project archive.'
            : +k
              ? 'Draft 7 awaits review.'
              : 'Report 42 · all checks passed.';
        }
        draw();
      });
      draw();
    }
  },
);
