// Modular Chapter 1: Force & Its Types (CBSE Class 4 Science / EVS)
// To add a new chapter later, copy this file pattern and register it in index.html!
(function () {
  const svgPushPull = (dir, label) => `<svg width="260" height="120" viewBox="0 0 260 120" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="96" width="260" height="24" rx="6" fill="#e2e8f0"/>
    <rect x="${dir === 'push' ? 140 : 60}" y="46" width="60" height="50" rx="8" fill="#38bdf8" stroke="#0284c7" stroke-width="3"/>
    <line x1="${dir === 'push' ? 40 : 210}" y1="71" x2="${dir === 'push' ? 130 : 128}" y2="71" stroke="#e11d48" stroke-width="6" stroke-linecap="round"/>
    <polygon points="${dir === 'push' ? '136,71 118,59 118,83' : '122,71 140,59 140,83'}" fill="#e11d48"/>
    <text x="130" y="28" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="16" font-weight="700" fill="#0f3c6e">${label}</text>
  </svg>`;

  const svgMagnet = (p1, p2, effect) => `<svg width="270" height="110" viewBox="0 0 270 110" xmlns="http://www.w3.org/2000/svg">
    <rect x="28" y="34" width="42" height="36" rx="4" fill="#ef4444"/><rect x="70" y="34" width="42" height="36" rx="4" fill="#2563eb"/>
    <text x="49" y="58" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="17" fill="#fff">${p1[0]}</text>
    <text x="91" y="58" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="17" fill="#fff">${p1[1]}</text>
    <rect x="158" y="34" width="42" height="36" rx="4" fill="${p2[0]==='N'?'#ef4444':'#2563eb'}"/><rect x="200" y="34" width="42" height="36" rx="4" fill="${p2[1]==='N'?'#ef4444':'#2563eb'}"/>
    <text x="179" y="58" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="17" fill="#fff">${p2[0]}</text>
    <text x="221" y="58" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="17" fill="#fff">${p2[1]}</text>
    <text x="135" y="24" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="14" font-weight="700" fill="#0f3c6e">${effect}</text>
    <text x="135" y="92" text-anchor="middle" font-family="Nunito,sans-serif" font-size="13" font-weight="800" fill="#475569">${p1[1]} faces ${p2[0]}</text>
  </svg>`;

  const svgAppleDrop = () => `<svg width="200" height="145" viewBox="0 0 200 145" xmlns="http://www.w3.org/2000/svg">
    <circle cx="100" cy="36" r="20" fill="#ef4444"/><rect x="97" y="10" width="6" height="12" rx="3" fill="#78350f"/>
    <ellipse cx="112" cy="14" rx="10" ry="5" fill="#22c55e" transform="rotate(-20 112 14)"/>
    <line x1="100" y1="66" x2="100" y2="112" stroke="#0f3c6e" stroke-width="5" stroke-linecap="round"/>
    <polygon points="100,120 88,104 112,104" fill="#0f3c6e"/>
    <rect x="20" y="124" width="160" height="14" rx="7" fill="#86efac"/>
  </svg>`;

  const svgFloat = () => `<svg width="220" height="130" viewBox="0 0 220 130" xmlns="http://www.w3.org/2000/svg">
    <rect x="20" y="54" width="180" height="66" rx="10" fill="#38bdf8" opacity="0.82"/>
    <rect x="82" y="34" width="56" height="34" rx="8" fill="#f59e0b" stroke="#b45309" stroke-width="3"/>
    <line x1="110" y1="104" x2="110" y2="76" stroke="#0f3c6e" stroke-width="4" stroke-linecap="round"/>
    <polygon points="110,68 100,82 120,82" fill="#0f3c6e"/>
    <text x="110" y="114" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="11" fill="#fff">Upward Push</text>
  </svg>`;

  const questions = [
    // EASY (12)
    { diff: 'easy', format: 'mcq', prompt: 'What is a <strong>force</strong>?', svg: svgPushPull('push', 'Push or Pull?'), answer: 'A push or a pull', options: ['A push or a pull', 'A type of colour', 'Only heat from the Sun', 'A quiet sound'], hint: 'Every time you push a door or pull a bag, you apply force!', steps: 'In science, a <strong>force</strong> is simply a <strong>push or a pull</strong> on an object.' },
    { diff: 'easy', format: 'mcq', prompt: 'Kicking a football uses which type of force?', answer: 'Muscular force', options: ['Muscular force', 'Magnetic force', 'Elastic force', 'Buoyant force'], hint: 'Which part of your body pushes the football?', steps: 'Your leg <strong>muscles</strong> push the football, so it is <strong>muscular force</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Why does a ripe mango fall down from a tree?', svg: svgAppleDrop(), answer: 'Gravitational force', options: ['Gravitational force', 'Magnetic force', 'Elastic force', 'Muscular force'], hint: 'The Earth pulls all objects toward its centre.', steps: '<strong>Gravity (gravitational force)</strong> pulls every object downward toward the Earth.' },
    { diff: 'easy', format: 'mcq', prompt: 'A magnet attracts objects made of which material?', answer: 'Iron', options: ['Iron', 'Plastic', 'Wood', 'Rubber'], hint: 'Think of steel pins and fridge doors!', steps: '<strong>Magnetic force</strong> pulls magnetic metals like <strong>iron and steel</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Opening a kitchen drawer toward you is a _______.', svg: svgPushPull('pull', 'Moving toward you'), answer: 'Pull', options: ['Pull', 'Push', 'Bounce', 'Float'], hint: 'Moving an object closer to you is pulling.', steps: 'Bringing a drawer toward yourself is a <strong>pull</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Stretching a rubber band and letting it snap back uses _______ force.', answer: 'Elastic force', options: ['Elastic force', 'Magnetic force', 'Gravitational force', 'Buoyant force'], hint: 'Think of springs and rubber bands!', steps: 'Objects that stretch and return to their original shape show <strong>elastic force</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'True or False: A rolling ball eventually stops on the floor because of <strong>friction</strong>.', answer: 'True', options: ['True', 'False'], hint: 'Does friction slow down moving things?', steps: '<strong>True!</strong> <strong>Frictional force</strong> acts opposite to motion and slows moving objects down.' },
    { diff: 'easy', format: 'mcq', prompt: 'Which force helps a wooden boat float on water?', svg: svgFloat(), answer: 'Buoyant force', options: ['Buoyant force', 'Magnetic force', 'Elastic force', 'Frictional force'], hint: 'Water pushes floating things upward.', steps: '<strong>Buoyant force</strong> is the upward push given by water to keep objects floating.' },
    { diff: 'easy', format: 'blank', prompt: 'The force that pulls everything down toward the Earth is called _______.', answer: 'gravity', altAnswers: ['gravitational', 'gravitational force'], hint: 'It starts with the letter G!', steps: 'Earth pulls objects downward using <strong>gravity (gravitational force)</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Closing a door away from you is a _______.', answer: 'Push', options: ['Push', 'Pull', 'Gravity', 'Magnet'], hint: 'Moving something away from you is pushing.', steps: 'Moving the door away from yourself is a <strong>push</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Which surface has the <strong>LEAST</strong> friction?', answer: 'Smooth ice', options: ['Smooth ice', 'Sandpaper', 'Rough road', 'Thick grass'], hint: 'Slippery surfaces have very low friction.', steps: '<strong>Smooth ice</strong> is very slippery, so it has the <strong>least friction</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'True or False: Force can change the direction of a moving cricket ball.', answer: 'True', options: ['True', 'False'], hint: 'Think about what happens when a batsman hits the ball!', steps: '<strong>True!</strong> Force can start, stop, speed up, slow down, or change the <strong>direction</strong> of a moving object.' },

    // MEDIUM (11)
    { diff: 'medium', format: 'mcq', prompt: 'Look at the magnets below. What will happen?', svg: svgMagnet('SN', 'NS', 'What happens?'), answer: 'They repel (push away)', options: ['They repel (push away)', 'They attract (pull together)', 'They float upward', 'Nothing happens'], hint: 'Check whether the facing poles are the SAME or DIFFERENT.', steps: 'Both facing poles are <strong>N and N (like poles)</strong>. Like poles always <strong>repel</strong>!' },
    { diff: 'medium', format: 'mcq', prompt: 'Look at the magnets below. What will happen?', svg: svgMagnet('SN', 'SN', 'What happens?'), answer: 'They attract (pull together)', options: ['They attract (pull together)', 'They repel (push away)', 'They melt', 'Nothing happens'], hint: 'Unlike poles (N and S) face each other!', steps: '<strong>N faces S (unlike poles)</strong>. Unlike poles always <strong>attract</strong>!' },
    { diff: 'medium', format: 'mcq', prompt: 'Why do car tyres and shoe soles have grooves (treads)?', answer: 'To increase friction and grip', options: ['To increase friction and grip', 'To decrease friction completely', 'To add magnetic force', 'To make them look shiny'], hint: 'Think about walking on a wet floor with smooth slippers!', steps: 'Grooves make surfaces rougher, which <strong>increases friction</strong> so tyres and shoes do not slip.' },
    { diff: 'medium', format: 'mcq', prompt: 'On which surface will a toy car stop the <strong>FASTEST</strong>?', answer: 'Sandpaper', options: ['Sandpaper', 'Smooth marble', 'Polished wood', 'Glass sheet'], hint: 'Rougher surfaces create more friction!', steps: '<strong>Sandpaper</strong> is the roughest surface, creating the <strong>most friction</strong>, so the car stops fastest.' },
    { diff: 'medium', format: 'mcq', prompt: 'When a potter shapes wet clay into a pot, force is changing the clay’s _______.', answer: 'Shape', options: ['Shape', 'Colour', 'Magnetism', 'Temperature'], hint: 'Does pressing clay make it turn into a new form?', steps: 'Squeezing and pressing clay shows that force can change the <strong>shape</strong> of an object.' },
    { diff: 'medium', format: 'mcq', prompt: 'True or False: Rough surfaces have <strong>LESS</strong> friction than smooth surfaces.', answer: 'False', options: ['True', 'False'], hint: 'Think of sliding on sandpaper vs. sliding on ice!', steps: '<strong>False!</strong> Rough surfaces have <strong>MORE</strong> friction than smooth surfaces.' },
    { diff: 'medium', format: 'mcq', prompt: 'Which pair of forces acts <strong>without touching</strong> the object?', answer: 'Magnetic and Gravitational', options: ['Magnetic and Gravitational', 'Muscular and Frictional', 'Muscular and Elastic', 'Frictional and Muscular'], hint: 'Can a magnet pull a pin from a small distance?', steps: '<strong>Magnetic</strong> and <strong>Gravitational</strong> forces are non-contact forces — they act even without touching!' },
    { diff: 'medium', format: 'mcq', prompt: 'A bowstring pulled back before releasing an arrow stores which force?', answer: 'Elastic force', options: ['Elastic force', 'Buoyant force', 'Magnetic force', 'Frictional force'], hint: 'The bent bow tries to spring back to its normal shape.', steps: 'When stretched or bent, the bow uses <strong>elastic force</strong> to shoot the arrow forward.' },
    { diff: 'medium', format: 'blank', prompt: 'The force that slows down a bicycle when you press the brakes is called _______.', answer: 'friction', altAnswers: ['frictional', 'frictional force'], hint: 'Rubber brake pads rub tightly against the wheel rim!', steps: 'Brakes rub against the wheels to create <strong>friction (frictional force)</strong> and stop the bicycle.' },
    { diff: 'medium', format: 'mcq', prompt: 'If you oil a squeaky door hinge, friction _______.', answer: 'Decreases', options: ['Decreases', 'Increases', 'Turns into gravity', 'Becomes magnetic'], hint: 'Oil makes rubbing parts smoother and slippery.', steps: 'Oil acts as a lubricant, making metal surfaces smoother, so friction <strong>decreases</strong>.' },
    { diff: 'medium', format: 'mcq', prompt: 'A bull pulling a loaded cart uses _______ force.', answer: 'Muscular force', options: ['Muscular force', 'Buoyant force', 'Elastic force', 'Magnetic force'], hint: 'Animals and humans both have muscles!', steps: 'Humans and animals pull or lift heavy loads using <strong>muscular force</strong>.' },

    // HARD (9)
    { diff: 'challenge', format: 'mcq', prompt: 'Why is it difficult to walk on a freshly wet marble floor?', answer: 'Water reduces friction between shoes and floor', options: ['Water reduces friction between shoes and floor', 'Gravity becomes zero on marble', 'Marble attracts magnets', 'Air pushes us down'], hint: 'What keeps our feet from slipping while walking?', steps: 'Water makes the smooth floor slippery, reducing <strong>friction</strong>, so feet slide easily.' },
    { diff: 'challenge', format: 'mcq', prompt: 'Which of these is an example of <strong>MORE THAN ONE</strong> force acting together on a ball thrown upward?', answer: 'Muscular force (throw) + Gravity (pulls back down)', options: ['Muscular force (throw) + Gravity (pulls back down)', 'Magnetic force + Buoyant force', 'Elastic force + Magnetic force', 'Only friction'], hint: 'Your hand throws it up, then what brings it back?', steps: 'Your muscles apply <strong>muscular force</strong> upward, and <strong>gravity</strong> pulls the ball back down to Earth.' },
    { diff: 'challenge', format: 'mcq', prompt: 'Match correctly: <em>Apple falling • Iron nails sticking • Stopping a cycle</em>', answer: 'Gravity • Magnetic • Friction', options: ['Gravity • Magnetic • Friction', 'Friction • Gravity • Elastic', 'Elastic • Buoyant • Muscular', 'Magnetic • Friction • Gravity'], hint: 'Check each example one by one from left to right.', steps: '• Apple falling → <strong>Gravity</strong><br>• Iron nails sticking → <strong>Magnetic</strong><br>• Stopping a cycle → <strong>Friction</strong>.' },
    { diff: 'challenge', format: 'mcq', prompt: 'True or False: A heavy metal ship floats on the sea because <strong>buoyant force</strong> balances its weight.', answer: 'True', options: ['True', 'False'], hint: 'Think about the hollow shape of a ship pushing lots of water aside.', steps: '<strong>True!</strong> Because of its wide, hollow shape, the ship pushes a huge amount of water aside, creating enough <strong>buoyant force</strong> to float.' },
    { diff: 'challenge', format: 'mcq', prompt: 'What would happen if there were <strong>NO friction</strong> at all on Earth?', answer: 'We could not walk, write, or stop moving cars', options: ['We could not walk, write, or stop moving cars', 'Everything would fly into space', 'Magnets would stop working', 'Rain would stop falling'], hint: 'Think of holding a pencil, walking, or pressing car brakes!', steps: 'Without <strong>friction</strong>, feet would slip, pencils could not mark paper, and moving cars could never brake to a stop.' },
    { diff: 'challenge', format: 'blank', prompt: 'Like poles of two magnets _______ each other. (attract / repel)', answer: 'repel', altAnswers: ['push away'], hint: 'North-North or South-South push apart!', steps: '<strong>Like poles (N–N or S–S) repel</strong> each other, while unlike poles (N–S) attract.' },
    { diff: 'challenge', format: 'mcq', prompt: 'A goalkeeper catching a fast-moving football applies force to _______ it.', answer: 'Stop', options: ['Stop', 'Float', 'Magnetize', 'Melt'], hint: 'The ball goes from moving to standing still.', steps: 'Catching uses muscular force to <strong>stop</strong> a moving object.' },
    { diff: 'challenge', format: 'mcq', prompt: 'Which force is a <strong>contact force</strong>?', answer: 'Frictional force', options: ['Frictional force', 'Magnetic force', 'Gravitational force', 'All of these'], hint: 'Contact forces need two surfaces to touch each other.', steps: '<strong>Friction</strong> only happens when two surfaces touch and rub against each other.' },
    { diff: 'challenge', format: 'mcq', prompt: 'Why are ball bearings placed inside bicycle wheels?', answer: 'To reduce friction so wheels spin smoothly', options: ['To reduce friction so wheels spin smoothly', 'To make wheels heavier', 'To stop the cycle faster', 'To add magnetic pull'], hint: 'Rolling balls rub less than flat sliding metal.', steps: 'Rolling creates less friction than sliding, so ball bearings <strong>reduce friction</strong> for smoother rides.' }
  ];

  window.SCIENCE_CHAPTERS.push({
    id: 'force',
    title: 'Force & Its Types',
    icon: '🧲',
    color: '#0284c7',
    btnClass: 'btn-force',
    labTarget: 'friction',
    shortDesc: 'Push & pull, muscular, gravity, friction, magnets, elastic springs & floating buoyancy!',
    questions
  });
})();
