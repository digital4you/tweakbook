import { labs } from '../labs/core.js';
import { teach, btn, primary } from './kit.js';

// Use the same routes and outcomes as the gallery so a chosen path survives reopening.
function journey({ id, view, one, act, esc, fields, set, say }, scenario, value) {
  const { rows, outcomes } = labs.get(id).journey;
  const index = value - fields[1].min,
    step = fields[1].options;
  let current = index;
  view(
    step
      ? 'Inspect each part of the brief and compare services.'
      : 'Follow a request or change the conditions at the current step.',
    '<div class="row scenarios"></div><div class="stack stages"></div><div class="sheet"></div>',
  );
  function show() {
    one('.scenarios').innerHTML = fields[0].options
      .map((s, i) => btn('s' + i, esc(s), 'aria-pressed="' + (i === scenario) + '"'))
      .join('');
    one('.stages').innerHTML = rows[scenario]
      .map((s, i) =>
        btn(
          i,
          '<small>' + (step ? esc(step[i]) : '0' + (i + 1)) + '</small><span>' + esc(s) + '</span>',
          'aria-pressed="' + (i === current) + '"',
        ),
      )
      .join('');
    one('.sheet').textContent = step
      ? step[current] + ' · ' + rows[scenario][current]
      : current === 2
        ? outcomes[scenario]
        : 'Next · ' + rows[scenario][current + 1];
    say(
      step
        ? 'Compare ' + step[current].toLowerCase() + ' across all three services.'
        : 'Step ' + (current + 1) + ' · ' + rows[scenario][current] + '.',
    );
  }
  act((k) => {
    if (k[0] === 's') {
      scenario = +k[1];
      set(0, scenario);
    } else {
      current = +k;
      set(1, current + fields[1].min);
    }
    show();
    one('[data-act="' + k + '"]').focus({ preventScroll: true });
  });
  show();
}
function trace({ id, fields, view, one, act, esc, set, say }, choice, compare) {
  const { task, routes, outcomes } = labs.get(id).paths;
  view(
    'Choose an implementation and inspect the path it takes.',
    '<b>' + esc(task) + '</b><div class="row"></div><div class="stack paths"></div>',
  );
  function show() {
    one('.row').innerHTML = fields[0].options
      .map((s, i) => btn(i, esc(s), 'aria-pressed="' + (choice === i) + '"'))
      .join('');
    one('.paths').innerHTML = (compare ? [choice, 1 - choice] : [choice])
      .map(
        (i) =>
          '<details ' +
          (choice === i ? 'open' : '') +
          '><summary>' +
          esc(fields[0].options[i]) +
          ' · ' +
          esc(routes[i]) +
          '</summary>' +
          esc(outcomes[i]) +
          '</details>',
      )
      .join('');
    say('Selected path · ' + outcomes[choice] + '.');
  }
  act((k) => {
    choice = +k;
    set(0, choice);
    show();
    one('[data-act="' + k + '"]').focus({ preventScroll: true });
  });
  show();
}
for (const [id, lab] of labs) {
  if (lab.journey) teach(id, journey);
  if (lab.paths && !lab.interact) teach(id, trace);
}
teach('core-loop', ({ view, one, set, say, act, local }, loop, step) => {
  const names = [
    ['Explore', 'Collect', 'Unlock'],
    ['Gather', 'Craft', 'Upgrade'],
    ['Train', 'Race', 'Improve'],
  ][loop];
  view(
    'Finish a round and see what the reward unlocks.',
    '<div class="row track"></div>' + primary('next', 'Next'),
  );
  let round = (local.round ??= 1);
  function draw() {
    one('.track').innerHTML = names
      .map((s, i) => '<span class="sheet ' + (step === i + 1 ? 'cursor' : '') + '">' + s + '</span>')
      .join('');
    one('.go').textContent = names[step - 1];
    say(
      'Round ' +
        round +
        ' · ' +
        (step === 3 ? 'Finish this action to begin the next round.' : 'Next up is ' + names[step] + '.'),
    );
  }
  act(() => {
    if (step === 3) round = ++local.round;
    step = (step % 3) + 1;
    set(1, step);
    draw();
  });
  draw();
});
