import { fx, burst, noise, sine, tone, events, chirp, amount, ms, pitch, count, R, clamp } from './audio.js';
fx(
  'Creak|Wood groan',
  'Hear an old floorboard bend under a foot',
  'A heavy door opens slowly on a rusty hinge',
  'A creak comes from surfaces sticking and slipping under strain. A series of uneven pitched pulses makes the pressure sound as if it is building.',
  'Can you hear separate slips inside one bend? Group short resonances that rise in pitch as the wood flexes.',
  [pitch(210), count('Slips', 8, 16)],
  (f, n) =>
    events(
      n,
      (i) => 1.07 * (i / n) ** 1.55,
      (t, i) => 0.54 * tone(t, f * (1 + i / n), 21) + 0.17 * tone(t, f * 2.6, 37) + 0.24 * burst(t, 50),
    ),
);
fx(
  'Squeak|Squeal',
  'Make a rubber shoe slip on polished flooring',
  'A high quick chirp as rubber grips and releases',
  'A squeak is a short, high tone from friction. The pitch wobbles as the touching surfaces grip and release.',
  'Does the tone bend before it cuts off? Give a narrow friction tone a rapid pitch wobble and a short release.',
  [pitch(1130, 2400), ms('Contact time', 260, 700)],
  (f, d) => (t) =>
    0.56 * sine(f * t + 1.15 * sine(13 * t) + 220 * t * t) * clamp((d / 1000 - t) * 56) * clamp(t * 150),
);
fx(
  'Rattle|Jangle',
  'Shake loose pieces inside a small box',
  'A loose fitting chatters as a machine vibrates',
  'A rattle is a cluster of irregular impacts from loose parts. The spacing suggests how fast the object shakes and the resonances suggest its material.',
  'Does each shake contain several distinct impacts? Vary the pitch of the parts and group the impacts into uneven clusters.',
  [count('Contacts', 11, 22), pitch(770)],
  (n, f) =>
    events(
      n,
      (i) => ((i + 0.22 * sine(i * 0.38)) * 1.32) / n,
      (t, i) => 0.5 * tone(t, f * (1 + 0.37 * sine(i * 0.79)), 47) + 0.3 * burst(t, 73),
    ),
);
fx(
  'Shatter|Glass break|Smash',
  'Drop a glass and hear small pieces scatter',
  'A brittle crash followed by high tinkling fragments',
  'A shatter begins with a sharp fracture followed by many smaller ringing impacts. Their different pitches and arrival times suggest fragments of different sizes.',
  'Can you hear individual fragments after the crack? Start with a noisy fracture and scatter inharmonic pings across the floor.',
  [count('Shards', 12, 24), ms('Scatter time', 810, 1300)],
  (n, d) => {
    const shards = events(
      n,
      (i) => 0.04 + (d / 1000) * ((i + 0.12 * sine(i * 0.3)) / n) ** 1.4,
      (t, i) => 0.24 * tone(t, 1400 + 1300 * (1 + sine(i * 0.638)), 11 + i * 0.7) + 0.12 * burst(t, 78),
    );
    return (t) => 0.8 * burst(t, 19) + 0.6 * tone(t, 570, 38) + shards(t);
  },
);
fx(
  'Clink|Tink',
  'Tap two thin drinking glasses together',
  'A delicate bright note with a short glassy ring',
  'A clink is a light impact between hard objects. A few narrow, high resonances linger after a very short contact.',
  'Is there a clear pitch after the tap? Add two inharmonic resonances to a tiny contact noise.',
  [pitch(1350, 2800), ms('Ring time', 440)],
  (f, d) => (t) => 0.58 * tone(t, f, 3400 / d) + 0.24 * tone(t, f * 1.74, 5600 / d) + 0.19 * burst(t, 180),
);
fx(
  'Clatter',
  'Drop a handful of metal utensils',
  'Several hard objects bounce and collide on a counter',
  'A clatter is a series of overlapping impacts with different pitches and weights. The loud early hits give way to quieter rebounds.',
  'Does the apparent pile settle? Stagger the arrivals of several hard objects and follow each with a smaller rebound.',
  [count('Objects', 6), ms('Spread', 560)],
  (n, d) =>
    events(
      n,
      (i) => (i * d) / n / 1000,
      (t, i) =>
        0.39 * tone(t, 410 + i * 97, 19) +
        0.34 * burst(t, 42) +
        0.18 * tone(t - 0.18 / (1 + i * 0.12), 670 + 247 * i, 29),
    ),
);
fx(
  'Scrape|Grind',
  'Drag a rough object across a stone floor',
  'A gritty sliding sound with little catches',
  'A scrape is sustained friction as one solid travels over another. Uneven pulses of noise convey roughness while a low resonance suggests weight.',
  'Can you hear a continuous drag beneath the bumps? Modulate abrasive noise with the surface ridges and fade as the object stops.',
  [R('Ridges per second', 5, 75, 37), pitch(140)],
  (n, f) => (t) =>
    clamp(t * 18) *
    clamp((1.12 - t) * 5) *
    (0.42 * noise(t) + 0.3 * sine(f * t + 0.36 * sine(n * t))) *
    (0.62 + 0.3 * sine(n * t) + 0.08 * sine(t * 3)),
);
fx(
  'Rustle|Cloth movement',
  'Brush fabric against a jacket sleeve',
  'Leaves or cloth whisper with each movement',
  'A rustle is a soft succession of brief friction noises. Overlapping swishes suggest thin flexible material folding and sliding.',
  'Can you distinguish the strokes without hearing a pitched note? Overlap soft noise envelopes and vary the pressure between strokes.',
  [count('Strokes', 4, 8), ms('Stroke length', 260, 480)],
  (n, d) =>
    events(
      n,
      (i) => (1.13 * i) / n,
      (t, i) =>
        0.49 *
        noise(t) *
        Math.max(0, 1 - Math.abs((2000 * t) / d - 1)) *
        (0.7 + 0.25 * sine(t * 32 + i * 0.2)),
    ),
);
fx(
  'Crumple|Paper crackle',
  'Squeeze a sheet of paper into a ball',
  'Lots of tiny folds popping in quick succession',
  'Crumpling produces little bursts as a thin sheet buckles. More folds per second make the material feel stiffer and more compact.',
  'Do the creases arrive in irregular groups? Pack sharp noise grains into an accelerating series of small folds.',
  [count('Creases', 23, 44), ms('Fold duration', 70, 180)],
  (n, d) =>
    events(
      n,
      (i) => 1.2 * (1 - (1 - i / n) ** 1.6),
      (t, i) => 0.57 * burst(t, 4400 / d) * (0.7 + 0.27 * sine(i * 0.73)),
    ),
);
fx(
  'Rip|Tear',
  'Tear paper or pull apart a fabric strip',
  'A zipper of tiny cracks speeds up as the sheet splits',
  'A rip combines many small failures along a moving tear. Short bursts run together as the tear accelerates, then end abruptly.',
  'Does the line of cracks accelerate? Shorten successive delays and end the tear with a final louder break.',
  [count('Fibers', 29, 48), ms('Tear length', 630, 1200)],
  (n, d) => {
    const gain = 1 / Math.sqrt(Math.max(1, (n * 16) / d));
    return events(
      n,
      (i) => d * 0.001 * (1 - (1 - i / n) ** 1.35),
      (t, i) => ((i === n - 1 ? 0.82 : 0.47) * burst(t, 110) + 0.15 * tone(t, 440 + i * 37, 130)) * gain,
    );
  },
);
fx(
  'Zip|Zipper pull',
  'Slide a zipper closed quickly',
  'Hear the rapid ticks of little teeth passing the slider',
  'A zipper sound is a train of tiny contacts at successive teeth. A faster pull raises their repetition rate and the apparent pitch of the buzz.',
  'Can you hear a change in speed? Accelerate a train of tiny metal ticks and stop it with a low latch sound.',
  [R('Teeth', 10, 85, 46), ms('Pull time', 480)],
  (n, d) => (t) => {
    const q = (t * 1000) / d;
    if (q >= 1) return 0.53 * tone(t - d * 0.001, 420, 41);
    const step = n * q * (0.6 + 0.4 * q);
    return (0.45 * noise(t) + 0.46 * sine(1300 * t)) * Math.exp(-4 * (step % 1));
  },
);
fx(
  'Ratchet click|Gear ticks',
  'Wind a wrench or a mechanical watch',
  'Even mechanical clicks with a small metal ring',
  'A ratchet clicks as its spring-loaded catch drops between successive teeth. Tooth spacing and rotation speed set the rate, while material sets the pitch.',
  'Are the clicks evenly spaced? Trigger a tiny contact and metal resonance at each passing tooth.',
  [count('Teeth passed', 10, 24), pitch(850)],
  (n, f) =>
    events(
      n,
      (i) => (1.27 * i) / n,
      (t) => 0.58 * tone(t, f, 56) + 0.29 * tone(t, f * 1.74, 76) + 0.22 * burst(t, 118),
    ),
);
fx(
  'Latch|Lock click',
  'Close a door so the bolt clicks into place',
  'A mechanical click followed by a firm catch',
  'A latch sound marks a mechanism sliding and then seating in its socket. A short metallic movement before the lower knock distinguishes it from a single click.',
  'Does the mechanism sound seated after moving? Follow the sliding metal with a spring click and a muted bolt impact.',
  [ms('Slide time', 140, 500), pitch(290)],
  (d, f) => (t) =>
    0.3 * burst(t, 4100 / d) +
    0.4 * tone(t, 920, 63) +
    0.59 * tone(t - d / 1000, f, 28) +
    0.3 * burst(t - d / 1000, 82),
);
fx(
  'Tick tock|Clock ticking',
  'Make a clock alternate between two quiet taps',
  'Two sides of a watch mechanism taking turns',
  'Tick and tock are alternating short impacts from an escapement. A small pitch difference gives the regular pulse its two-part character.',
  'Can the two sides be distinguished without changing the beat? Play alternating short resonances at a steady interval.',
  [ms('Beat interval', 440, 580), R('Pitch gap', 20, 600, 240, 'Hz', 10)],
  (d, f) =>
    events(
      4,
      (i) => (i * d) / 1000,
      (t, i) => 0.54 * tone(t, 760 + (i % 2) * f, 71) + 0.24 * burst(t, 114),
    ),
  2.45,
);
fx(
  'Foley footsteps|Footfall cadence',
  'Walk across a floor with audible heel and toe contacts',
  'Set the pace of a character walking',
  'A footfall often contains a heel strike followed by a quieter toe contact. Their gap shapes the gait while the interval between steps sets walking speed.',
  'Can you hear two contacts in one step? Alternate left and right foot weights with a delayed toe scuff.',
  [R('Steps per minute', 90, 200, 130, 'bpm', 5), ms('Heel to toe', 90, 190)],
  (r, d) =>
    events(
      4,
      (i) => (60 * i) / r,
      (t, i) =>
        0.66 * chirp(t, 81 + (i % 2) * 12, 80, 18) + 0.3 * burst(t, 51) + 0.26 * burst(t - d / 1000, 28),
    ),
  2.6,
);
fx(
  'Squelch|Mud step',
  'Lift a wet boot out of thick mud',
  'Sticky suction gives way to a wet pop',
  'A squelch is a damp pressure change followed by a suction release. A rising hollow tone and tiny bursts suggest air moving through thick liquid.',
  'Is the suction distinct from the wet landing? Follow a damp low impact with a late upward bubble sweep.',
  [pitch(210), ms('Suction length', 330, 680)],
  (f, d) => (t) =>
    0.42 * burst(t, 17) +
    0.32 * tone(t, 83, 14) +
    0.51 * sine(f * (0.4 * t + (680 * t * t) / d)) * clamp((t * 3000) / d) * clamp((d * 0.001 - t) * 51) +
    0.34 * chirp(t - d / 1000, f, -f * 0.7, 34),
);
fx(
  'Swish|Cloth pass',
  'Hear fabric move quickly past the listener',
  'A soft airy stroke without an impact',
  'A swish is a short swell of friction noise that peaks as a light object passes. A fast attack and softer tail suggest an asymmetrical movement.',
  'Does the loudest moment follow the pass point? Give a short air noise a smooth rise and fall around the closest approach.',
  [ms('Pass duration', 420), R('Peak position', 10, 90, 38, '%', 2)],
  (d, p) => (t) => {
    const u = (t * 1000) / d,
      a = p * 0.01;
    return 0.57 * noise(t) * clamp(Math.min(u / a, (1 - u) / (1 - a))) ** 1.5;
  },
);
fx(
  'Sizzle|Frying sound',
  'Hear water hitting a hot pan',
  'A steady fizz with sharp little pops',
  'A sizzle layers continuous hiss with many short bursts. Larger, less frequent pops suggest separate drops boiling away.',
  'Does the hiss persist between the pops? Mix a quiet noise bed with irregular high-frequency sparks.',
  [count('Pops', 26, 52), amount('Hiss')],
  (n, a) => {
    const pops = events(
      n,
      (i) => (1.53 * (i + 0.43 * sine(i * 0.77))) / n,
      (t) => 0.53 * burst(t, 120) + 0.23 * tone(t, 3300, 126),
    );
    return (t) => a * 0.0036 * noise(t) + pops(t);
  },
);
fx(
  'Whack|Smack|Slap',
  'Hit a flat surface with a quick slap',
  'A sharp smack with very little ringing',
  'A whack is a sudden broad contact sound with a short hollow body. A sharp noisy front makes the hit feel flat and fast.',
  'Does the sound die before it becomes a ring? Align a sharp slap with a quickly falling low tone.',
  [amount('Slap level'), pitch(180)],
  (v, f) => (t) => v * 0.008 * burst(t, 56) + 0.64 * chirp(t, f, 300, 43),
);
fx(
  'Crack|Splinter',
  'Snap a dry branch into splinters',
  'A loud fracture with small breaks trailing behind',
  'A crack starts abruptly as stored tension releases. Smaller delayed fractures make a split sound fibrous or brittle.',
  'Do quieter splinters follow the first fracture? Lead with a hard break and distribute smaller clicks across the short tail.',
  [count('Splinters', 6), ms('Break spread', 180, 500)],
  (n, d) => {
    const splinters = events(
      n,
      (i) => 0.011 + d * 0.001 * (i / n) ** 1.4,
      (t, i) => 0.4 * burst(t, 120) + 0.25 * tone(t, 710 + 176 * i, 94),
    );
    return (t) => 0.81 * burst(t, 87) + 0.59 * tone(t, 420, 61) + splinters(t);
  },
);
