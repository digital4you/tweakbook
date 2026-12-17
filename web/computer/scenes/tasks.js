// A click on a depicted object performs the corresponding simulated operation.
// The same actions are always available as keyboard-operable controls.
const pair = (split, step) => (x, y, a, n) => [+(x > split), Math.min(step, Math.max(2, n + 1))];
const clickAt = {
  osworld: pair(210, 4),
  visualwebarena: pair(210, 4),
  mind2web: pair(272, 4),
  browsergym: pair(210, 4),
  androidworld: pair(89, 4),
  webarena: (x, y, b, n) => [+(x < 222), n === 1 ? 2 : Math.min(n + 1, 4)],
  webvoyager: pair(211, 4),
  'vision-language-action-models': pair(210, 4),
  'hierarchical-task-planning': pair(210, 4),
  'human-in-the-loop-control': (x, y, a, n) => [+(x > 210), n === 3 ? 4 : 3],
  'keyboard-scancodes': (x) => [+(x > 144)],
  'world-models': (x, y, a, b) => [b ? 1 : 1 - a, b],
  'action-space-reduction': (x) => [+(x > 210)],
  'semantic-locators': (x, y) => (x < 210 ? [0, 0] : [1, 1]),
  'destructive-action-confirmation': (x) => [+(x > 210)],
  'spatial-memory': (x, y) => [+(y > 78), +(x > 210)],
  'speaker-diarization': (x, y) => [+(y > 85), +(x < 210)],
  'core-graphics': (x, y) => [+(x > 210), +(y > 80)],
};
const instructions = {
  osworld: 'Choose a folder for Q4. Save and check its destination.',
  webarena: 'Use − or + on the basket to change the quantity, then check the order.',
  visualwebarena: 'Pick the blue mug by its picture and check your selection.',
  webvoyager: 'Select Friday or Saturday and check the ticket date.',
  mind2web: 'Choose Account or Support and compare it with the recorded click.',
  browsergym: 'Submit or cancel the sample form to see the reward.',
  androidworld: 'Set the hour using 07 or 08, then inspect the saved alarm.',
  'windows-agent-arena': 'Select the export format below. Advance to verify the file extension.',
  'vision-language-action-models': 'Choose a cup to give the instruction. Step through the reach and grasp.',
  'hierarchical-task-planning': 'Pick a branch and expand it until you reach an executable task.',
  'human-in-the-loop-control':
    'Select Allow or Deny to decide whether the new version can replace the draft.',
  'keyboard-scancodes': 'Press the first or second highlighted key and switch layouts.',
  'world-models': 'Tap to apply the predicted result as the next starting state.',
  'action-space-reduction': 'Select the text or image to see which commands remain available.',
  'semantic-locators': 'Select a control to match its role and name. Change one property to break the match.',
  'destructive-action-confirmation': 'Choose a file and check whether the current confirmation covers it.',
  'spatial-memory': 'Pick the left or right edge, near the top or bottom, to move the tool.',
  'speaker-diarization': 'Choose one speaker above or two below. Tap left for overlapping speech.',
  'core-graphics': 'Choose a quadrant to switch geometry and fill.',
};
export function direct(id, model) {
  if (clickAt[id]) {
    model.point = clickAt[id];
    model.tip = instructions[id];
  }
}
