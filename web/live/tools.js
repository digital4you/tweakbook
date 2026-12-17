import { teach, topic, btn, primary, each } from './kit.js';

teach('debouncing throttling', ({ id, view, one, act, say, after }, delay, gap, n) => {
  const debounce = id === 'debouncing';
  view(
    'Type quickly or send a burst. Compare the input and request counts.',
    '<label>Search the sample library<input type="search" placeholder="Type a few letters…" autocomplete="off"></label><div class="spread"><b>0 inputs</b><b class="sent">0 requests</b></div><div class="sheet">Waiting for input</div><div class="row">' +
      primary('burst', 'Send ' + n + ' keystrokes') +
      btn('clear', 'Clear') +
      '</div>',
  );
  const input = one('input'),
    box = one('.sheet');
  let count = 0,
    sent = 0,
    last = -Infinity,
    pending,
    burst = [];
  function send() {
    pending = null;
    sent++;
    last = performance.now();
    one('.sent').textContent = sent + (sent === 1 ? ' request' : ' requests');
    box.textContent = 'Last query · ' + (input.value || '(empty)');
    say(
      count +
        (count === 1 ? ' input' : ' inputs') +
        ' triggered ' +
        sent +
        (sent === 1 ? ' local request. ' : ' local requests. ') +
        (debounce ? 'Each new input restarts the wait.' : 'The interval caps the request rate.'),
    );
  }
  function receive() {
    count++;
    one('b').textContent = count + (count === 1 ? ' input' : ' inputs');
    const remaining = last + delay - performance.now();
    if (debounce) {
      clearTimeout(pending);
      pending = after(delay, send);
    } else if (remaining <= 0) {
      clearTimeout(pending);
      send();
    } else if (!pending) pending = after(remaining, send);
  }
  const cancel = () => {
    burst.forEach(clearTimeout);
    burst = [];
  };
  input.oninput = () => {
    cancel();
    receive();
  };
  act((k) => {
    cancel();
    clearTimeout(pending);
    pending = null;
    count = sent = 0;
    last = -Infinity;
    input.value = '';
    one('b').textContent = '0 inputs';
    one('.sent').textContent = '0 requests';
    box.textContent = 'Waiting for input';
    if (k === 'burst')
      for (let j = 0; j < n; j++)
        burst.push(
          after(j * gap, () => {
            input.value += 'typography'[j];
            receive();
          }),
        );
    else {
      input.focus();
      say('Cleared. Counts reset to zero.');
    }
  });
});
teach('race-condition cancellation', ({ view, act, one, say, after }, a, b, mode) => {
  view(
    'Send two searches 80 ms apart. Try a slower first response.',
    '<div class="sheet">No results yet</div><div class="stack"><p>Search A · lake</p><p class="second">Search B · lakeside</p></div>' +
      primary('run', 'Send both searches'),
  );
  act((_, el) => {
    el.disabled = true;
    const A = one('p'),
      B = one('.second'),
      result = one('.sheet');
    A.textContent = 'A · pending';
    B.textContent = 'B · queued';
    result.textContent = 'Searching…';
    let aDone = false,
      bSent = false;
    const first = after(a, () => {
      aDone = true;
      if (mode === 1 && bSent) A.textContent = 'A · stale reply ignored';
      else {
        A.textContent = 'A · returned after ' + a + ' ms';
        result.textContent = 'A · lake';
      }
    });
    after(80, () => {
      bSent = true;
      B.textContent = 'B · pending';
      if (mode === 2 && !aDone) {
        clearTimeout(first);
        A.textContent = 'A · cancelled';
      }
    });
    after(80 + b, () => {
      B.textContent = 'B · returned after ' + b + ' ms';
      result.textContent = 'B · lakeside';
    });
    after((mode === 2 ? 80 + b : Math.max(a, 80 + b)) + 15, () => {
      el.disabled = false;
      say(
        result.textContent.startsWith('A')
          ? 'The older reply overwrote the latest search.'
          : 'The latest search still owns the result.',
      );
    });
  });
});

teach('finite-state-machine', ({ view, one, act, set, say }, result, event) => {
  view(
    'Start a request, resolve it and try sending a second reply.',
    '<div class="sheet"></div><div class="row">' +
      btn(0, 'Start') +
      btn(1, 'Resolve') +
      btn(2, 'Late reply') +
      '</div>',
  );
  function show() {
    const status = event ? ['Ready', 'Failed', 'Cancelled'][result] : 'Loading';
    one('.sheet').textContent =
      'Idle → Loading' + (event ? ' → ' + status + (event === 2 ? ' (late reply ignored)' : '') : '');
    say(event === 2 ? 'A late reply cannot change a finished request.' : 'Current state · ' + status);
  }
  act((k) => {
    if (+k === 1 && event !== 0) {
      say('Start a new request before resolving it.');
      return;
    }
    if (+k === 2 && !event) {
      say('Resolve the request first.');
      return;
    }
    event = +k;
    set(1, event);
    show();
  });
  show();
});
teach('event-delegation', ({ view, one, act, say }, parent, compare) => {
  view(
    'Add a new row and click it. Does the original listener receive it?',
    '<div class="stack">' + btn('one', 'Original row') + '</div>' + primary('add', 'Add row') + '<p></p>',
  );
  const list = one('.stack');
  const describe = (e) => {
    const row = e.target.closest('button');
    if (!row) return;
    one('p').textContent = (parent ? 'Parent' : 'Row') + ' caught the click on ' + row.textContent + '.';
  };
  if (parent) list.onclick = describe;
  else one('button').onclick = describe;
  act((k, el) => {
    if (k === 'add') {
      if (list.children.length >= 12) return;
      list.insertAdjacentHTML('beforeend', btn('new', 'New row ' + list.children.length));
      el.disabled = list.children.length >= 12;
      say(
        el.disabled
          ? 'Reached the 12-row limit. Click a row to test propagation.'
          : 'Click a newly added row to test propagation.',
      );
    } else {
      if (k === 'new' && !parent) one('p').textContent = 'No listener was registered on this row.';
      say(
        compare
          ? 'A parent listener also receives clicks from later children. Direct listeners only cover the original row.'
          : 'The listener is on ' + (parent ? 'the parent.' : 'the original row.'),
      );
    }
  });
});
teach('feature-flags', ({ view, one, set, say, local }, flag, compare) => {
  view(
    'Release a new editor without changing the saved draft.',
    '<label class="line-item">New editor <input type="checkbox"></label><div class="sheet"></div><input type="text" aria-label="Draft" value="Trip notes">',
  );
  const toggle = one('input'),
    draft = one('input[type=text]');
  draft.value = local.flagDraft ?? 'Trip notes';
  draft.oninput = (e) => (local.flagDraft = e.target.value);
  function show() {
    toggle.checked = !!flag;
    one('.sheet').textContent =
      (flag ? 'New editor · formatting enabled' : 'Classic editor · plain text') +
      (compare ? ' · control group uses classic' : '');
    set(0, flag);
    say('The draft survives the change of editor.');
  }
  toggle.onchange = () => {
    flag = +toggle.checked;
    show();
  };
  show();
});

topic('Data structures', ({ id, view, one, act, say, fields }, n, source) => {
  const input = fields[1].options[source].trim().split(/\s+/).map(Number);
  let data = [],
    tail = 0,
    idx = 0;
  const label = {
    stack: 'Pop',
    queue: 'Dequeue',
    'min-heap': 'Extract min',
    'max-priority-queue': 'Extract max',
    'ordered-set': 'Remove first',
    'ring-buffer': 'Read oldest',
  }[id];
  function add() {
    const v = input[idx++ % input.length];
    if (id === 'ordered-set' && data.includes(v)) return 'Duplicate ' + v + ' ignored.';
    if (id === 'ring-buffer') {
      const prev = data[tail];
      data[tail] = v;
      tail = (tail + 1) % 3;
      return prev !== undefined ? 'Replaced ' + prev + ' with ' + v + '.' : 'Inserted ' + v + '.';
    } else data.push(v);
    if (id === 'min-heap') {
      let j = data.length - 1;
      while (j) {
        let p = (j - 1) >> 1;
        if (data[p] <= v) break;
        [data[j], data[p]] = [data[p], v];
        j = p;
      }
    }
    return 'Inserted ' + v + '.';
  }
  function remove() {
    if (id === 'ring-buffer') {
      const i =
        data[tail] !== undefined
          ? tail
          : [1, 2].map((d) => (tail + d) % 3).find((j) => data[j] !== undefined);
      const v = data[i];
      data[i] = undefined;
      return v;
    }
    if (id === 'max-priority-queue') return data.splice(data.indexOf(Math.max(...data)), 1)[0];
    if (id === 'stack') return data.pop();
    if (id === 'min-heap') {
      const v = data[0],
        last = data.pop();
      if (data.length) {
        data[0] = last;
        let j = 0;
        while (true) {
          const l = j * 2 + 1,
            r = l + 1;
          let m = j;
          if (l < data.length && data[l] < data[m]) m = l;
          if (r < data.length && data[r] < data[m]) m = r;
          if (m === j) break;
          [data[j], data[m]] = [data[m], data[j]];
          j = m;
        }
      }
      return v;
    }
    return data.shift();
  }
  view(
    'Add the next number or remove an item. Watch which value leaves.',
    '<div class="row numbers"></div><div class="row">' +
      primary('add', 'Insert') +
      btn('remove', label) +
      btn('clear', 'Clear') +
      '</div>',
  );
  function show() {
    const count = data.filter((x) => x !== undefined).length;
    one('.numbers').innerHTML =
      each(
        id === 'ring-buffer' ? 3 : data.length,
        (i) =>
          '<b class="' +
          (id === 'ring-buffer' && i === tail ? 'cursor' : '') +
          '">' +
          (data[i] ?? '·') +
          '</b>',
      ) || '<small>Empty</small>';
    one('.go').textContent = 'Insert ' + input[idx % input.length];
    one('[data-act=remove]').disabled = !count;
    one('.go').disabled = count >= 12;
  }
  for (let j = 0; j < n; j++) add();
  act((k) => {
    if (k === 'clear') {
      data = [];
      tail = idx = 0;
      say('Empty. The input sequence starts over.');
    } else say(k === 'add' ? add() : 'Removed ' + remove() + '.');
    show();
  });
  show();
});
