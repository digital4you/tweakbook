import { labs } from '../labs/core.js';
import { teach, topic, btn, primary, drag, clamp } from './kit.js';

function compare({ id, view, one, act, set, say, fields, c, esc, all }, a, b) {
  const { draft } = labs.get(id),
    poem = c.topic === 'Literary devices';
  view(
    'Choose a passage, then try a rewrite in the scratchpad.',
    '<div class="stack passages"></div><label>Scratchpad<textarea spellcheck="false" rows="3" maxlength="600"></textarea></label><div class="spread"><small></small>' +
      btn('restore', 'Restore passage') +
      '</div>',
  );
  const editor = one('textarea');
  const drafts = [draft(0, b), draft(1, b)];
  function format(s) {
    if (!poem || !b) return s;
    const parts = s.split(/(?<=[.!?,]) /);
    if (parts.length === 1) {
      const gap = s.indexOf(' ', Math.floor(s.length * 0.35));
      if (gap > 0) parts.splice(0, 1, s.slice(0, gap), s.slice(gap + 1));
    }
    return parts.join('\n');
  }
  function count() {
    const s = editor.value.trim(),
      n = s ? s.split(/\s+/).length : 0;
    one('.spread small').textContent = n + (n === 1 ? ' word' : ' words') + ' · local draft';
  }
  function paint(resetEditor = true) {
    one('.passages').innerHTML = drafts
      .map((s, i) =>
        btn(
          i,
          '<small>' +
            esc(fields[0].options[i]) +
            '</small><span>' +
            format(s).split('\n').map(esc).join('<br>') +
            '</span>',
          'aria-pressed="' + (i === a) + '"',
        ),
      )
      .join('');
    if (resetEditor) editor.value = format(drafts[a]);
    count();
    say(
      'The prompt uses the selected passage. Scratchpad text stays here until you switch examples or settings.',
    );
  }
  editor.oninput = count;
  act((k) => {
    if (k !== 'restore') {
      if (+k === a) return;
      a = +k;
      set(0, a);
    }
    paint(true);
    if (k === 'restore') editor.focus();
    else all('.passages button')[a].focus({ preventScroll: true });
  });
  paint();
}

function sequence({ id, view, one, act, set, esc, say }, a, b) {
  const values = labs.get(id).parts(a);
  view(
    'Predict the next step, then reveal it to compare.',
    '<div class="stack sequence"></div><label>Your prediction<input type="text" autocomplete="off" placeholder="What comes next?"></label><div class="row">' +
      btn('back', 'Hide last') +
      primary('reveal', 'Reveal next') +
      '</div>',
  );
  function paint() {
    one('.stack').innerHTML = values
      .map(
        (s, i) =>
          '<div class="line-item"><small>0' +
          (i + 1) +
          '</small><span>' +
          (i < b ? esc(s) : 'Hidden') +
          '</span></div>',
      )
      .join('');
    one('[data-act=back]').disabled = b === 1;
    one('.go').textContent = b === 3 ? 'Try again' : 'Reveal next';
    say(
      b +
        ' of 3 steps visible. ' +
        (b === 3
          ? 'Compare the last step with your prediction.'
          : 'Your prediction is private to this example.'),
    );
  }
  act((k) => {
    if (k === 'back') b = Math.max(1, b - 1);
    else if (b === 3) {
      b = 1;
      one('input').value = '';
    } else b++;
    set(1, b);
    paint();
  });
  one('input').onkeydown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      one('.go').click();
    }
  };
  paint();
}
for (const [id, lab] of labs) {
  if (lab.draft) teach(id, compare);
  if (lab.parts) teach(id, sequence);
}

topic('Prompt design', ({ id, view, one, act, set, esc, say }, a, b) => {
  const [tasks, addition] = labs.get(id).blocks;
  view(
    'Change the order of the instruction and task. Compare the resulting prompt.',
    '<div class="stack passages"></div><div class="row">' +
      btn('task', 'Switch task') +
      primary('swap', 'Swap order') +
      '</div>',
  );
  function show() {
    const pieces = [
      ['Instruction', addition],
      ['Task', tasks[a]],
    ];
    if (b) pieces.reverse();
    one('.passages').innerHTML = pieces
      .map(([label, text], i) =>
        btn(
          i,
          '<small>' +
            label +
            ' <span aria-hidden="true">' +
            (i ? '↑' : '↓') +
            '</span><span class="sr-only"> (move ' +
            (i ? 'up' : 'down') +
            ')</span></small>' +
            esc(text),
          'title="Move ' + label.toLowerCase() + (i ? ' up' : ' down') + '"',
        ),
      )
      .join('');
    say(
      (b ? 'The task comes first.' : 'The instruction comes first.') + ' Both blocks appear in your prompt.',
    );
  }
  act((k) => {
    if (k === 'task') {
      a = 1 - a;
      set(0, a);
    } else {
      b = 1 - b;
      set(1, b);
    }
    show();
    if (k === '0' || k === '1') one('[data-act="' + (1 - Number(k)) + '"]').focus({ preventScroll: true });
  });
  show();
});
topic('Argument analysis', ({ id, view, one, act, set, esc, say, c }, a, b) => {
  const { p, q, r, verdict } = labs.get(id).argument;
  const blocks = [
    '<small>Premises</small><br>' + esc(p) + '<br>' + esc(q),
    '<small>Conclusion</small><br>' + esc(r),
  ];
  view(
    'Do the premises establish the conclusion? Make a call to see the reasoning.',
    '<div class="stack passages">' +
      [b, 1 - b].map((i) => btn(i, blocks[i])).join('') +
      '</div><div class="row">' +
      btn('yes', 'Follows', 'aria-pressed="false"') +
      btn('no', 'Not established', 'aria-pressed="false"') +
      '</div>',
  );
  const formal = verdict === 'Valid' || verdict === 'Invalid',
    flawedPremise = id === 'false-dilemma' || id === 'circular-reasoning';
  let call = null;
  function show(answer) {
    if (answer) call = answer;
    one('[data-act="0"]').setAttribute('aria-pressed', String(a === 0));
    one('[data-act="1"]').setAttribute('aria-pressed', String(a === 1));
    one('[data-act="yes"]').setAttribute('aria-pressed', String(a === 2 && call === 'yes'));
    one('[data-act="no"]').setAttribute('aria-pressed', String(a === 2 && call === 'no'));
    let feedback;
    if (formal) {
      const prefix = !call ? '' : (call === 'yes') === (verdict === 'Valid') ? 'Correct. ' : 'Not quite. ';
      feedback = prefix + verdict + '. ' + c.apply;
    } else if (flawedPremise) {
      const note =
        id === 'false-dilemma'
          ? 'The form would hold only if those were the only two options, but premise 1 hides alternatives.'
          : 'The conclusion repeats a premise, assuming what it needs to prove without independent evidence.';
      const prefix = !call ? '' : call === 'no' ? 'Good catch. ' : 'Careful. ';
      feedback = prefix + note + ' (' + verdict + '.) ' + c.apply;
    } else {
      const prefix = !call ? '' : call === 'no' ? 'Good catch · ' : 'Not quite · ';
      feedback =
        prefix +
        (call ? 'the ' : 'The ') +
        'premises do not establish the conclusion: ' +
        verdict.toLowerCase() +
        '. ' +
        c.apply;
    }
    say(
      a === 2
        ? feedback
        : a
          ? 'Examine what the claim assumes.'
          : 'Check both premises before choosing.',
    );
  }
  act((k) => {
    a = k === 'yes' || k === 'no' ? 2 : +k;
    set(0, a);
    show(a === 2 ? k : null);
  });
  show();
});
teach('three-act-structure', ({ view, one, set, say, all }, a, b) => {
  view(
    'Drag either boundary to give a different act more space.',
    '<div class="acts"><span>I</span><span>II</span><span>III</span>' +
      btn(
        0,
        '⠿',
        'role="slider" aria-label="End of setup" aria-valuemin="10" aria-valuemax="40" aria-valuenow="' +
          a +
          '" aria-valuetext="' +
          a +
          '%"',
      ) +
      btn(
        1,
        '⠿',
        'role="slider" aria-label="Start of resolution" aria-valuemin="60" aria-valuemax="90" aria-valuenow="' +
          b +
          '" aria-valuetext="' +
          b +
          '%"',
      ) +
      '</div>',
  );
  const box = one('.acts');
  function show() {
    box.style.gridTemplateColumns = a + '% ' + (b - a) + '% ' + (100 - b) + '%';
    all('button').forEach((el, i) => {
      const v = i ? b : a;
      el.style.left = v + '%';
      el.setAttribute('aria-valuenow', String(v));
      el.setAttribute('aria-valuetext', v + '%');
    });
    say('Setup ' + a + '% · Conflict ' + (b - a) + '% · Resolution ' + (100 - b) + '%.');
  }
  function change(i, v) {
    if (i) b = clamp(Math.round(v), 60, 90);
    else a = clamp(Math.round(v), 10, 40);
    set(i, i ? b : a);
    show();
  }
  all('button').forEach((el, i) => {
    drag(el, null, (e) =>
      change(i, (100 * (e.clientX - box.getBoundingClientRect().left)) / box.clientWidth),
    );
    el.onkeydown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        change(i, (i ? b : a) + (e.key === 'ArrowRight' ? 1 : -1));
      }
    };
  });
  show();
});
teach('spaced-repetition', ({ view, one, act, say }, initial, growth) => {
  view(
    'Recall the answer, then rate it to schedule your next review.',
    '<div class="sheet"><b></b><p>Which design principle groups nearby objects?</p><span hidden>Proximity</span></div>' +
      primary('flip', 'Reveal answer') +
      '<div class="row" hidden>' +
      btn('again', 'Forgot') +
      btn('remember', 'Remembered') +
      '</div><small></small>',
  );
  let day = 0,
    streak = 0;
  const path = [0];
  function show() {
    const next = Math.round(initial * growth ** streak),
      upcoming = Array.from({ length: 4 }, (_, i) => Math.round(initial * growth ** (streak + i)) + 'd').join(
        ' → ',
      );
    one('b').textContent = 'Review on day ' + day;
    one('small').textContent =
      'Next intervals · ' + upcoming + (path.length > 1 ? '   /   History · ' + path.slice(-6).join(' → ') : '');
    say(
      'A successful recall schedules the next review in ' +
        next +
        (next === 1 ? ' day' : ' days') +
        '. Forgetting restarts the interval.',
    );
  }
  act((k) => {
    const flip = k === 'flip';
    one('.sheet span').hidden = one('.row').hidden = !flip;
    one('.go').hidden = flip;
    if (flip) {
      one('[data-act=remember]').focus({ preventScroll: true });
    } else {
      if (k === 'again') streak = 0;
      day += Math.round(initial * growth ** streak);
      if (k === 'remember') streak = Math.min(streak + 1, 8);
      path.push(day);
      show();
      one('.go').focus({ preventScroll: true });
    }
  });
  show();
});
