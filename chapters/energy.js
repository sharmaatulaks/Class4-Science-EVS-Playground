// Modular Chapter 2: Energy & Its Types (CBSE Class 4 Science / EVS)
(function () {
  const svgSolar = () => `<svg width="280" height="108" viewBox="0 0 280 108" xmlns="http://www.w3.org/2000/svg">
    <circle cx="48" cy="54" r="24" fill="#fbbf24" stroke="#f59e0b" stroke-width="4"/>
    <text x="48" y="96" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="12" fill="#92400e">Sun</text>
    <line x1="82" y1="54" x2="112" y2="54" stroke="#f59e0b" stroke-width="4"/><polygon points="118,54 106,46 106,62" fill="#f59e0b"/>
    <rect x="124" y="34" width="54" height="40" rx="6" fill="#0284c7" stroke="#0f3c6e" stroke-width="3"/>
    <text x="151" y="96" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="12" fill="#0f3c6e">Panel</text>
    <line x1="186" y1="54" x2="212" y2="54" stroke="#10b981" stroke-width="4"/><polygon points="218,54 206,46 206,62" fill="#10b981"/>
    <circle cx="242" cy="50" r="18" fill="#fef08a" stroke="#eab308" stroke-width="3"/>
    <rect x="235" y="68" width="14" height="10" rx="2" fill="#64748b"/>
    <text x="242" y="96" text-anchor="middle" font-family="Fredoka,sans-serif" font-size="12" fill="#854d0e">Bulb</text>
  </svg>`;

  const svgWindmill = () => `<svg width="200" height="135" viewBox="0 0 200 135" xmlns="http://www.w3.org/2000/svg">
    <rect x="94" y="56" width="12" height="66" rx="4" fill="#cbd5e1" stroke="#475569" stroke-width="2"/>
    <circle cx="100" cy="56" r="8" fill="#0f3c6e"/>
    <polygon points="100,52 92,10 108,10" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
    <polygon points="104,58 144,78 134,90" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
    <polygon points="96,58 56,78 66,90" fill="#38bdf8" stroke="#0284c7" stroke-width="2"/>
    <rect x="30" y="120" width="140" height="10" rx="5" fill="#86efac"/>
  </svg>`;

  const questions = [
    // EASY (12)
    { diff: 'easy', format: 'mcq', prompt: 'What is <strong>energy</strong>?', answer: 'The ability to do work', options: ['The ability to do work', 'The shape of a rock', 'The colour of water', 'A type of glass'], hint: 'We need energy to run, play, cook, and glow a bulb!', steps: '<strong>Energy</strong> is defined as the <strong>ability to do work</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Which is the <strong>main source</strong> of heat and light energy on Earth?', answer: 'The Sun', options: ['The Sun', 'The Moon', 'A wooden table', 'A plastic bottle'], hint: 'It shines brightly in the sky every daytime!', steps: '<strong>The Sun</strong> gives us natural <strong>solar energy</strong> (both heat and light).' },
    { diff: 'easy', format: 'mcq', prompt: 'Which energy helps us to <strong>see</strong> objects around us?', answer: 'Light energy', options: ['Light energy', 'Sound energy', 'Magnetic energy', 'Wind energy'], hint: 'In a dark room, switching on a bulb gives this energy.', steps: '<strong>Light energy</strong> from the Sun, bulbs, or torches helps us see.' },
    { diff: 'easy', format: 'mcq', prompt: 'Playing a drum or ringing a school bell produces _______ energy.', answer: 'Sound energy', options: ['Sound energy', 'Solar energy', 'Wind energy', 'Chemical energy'], hint: 'You hear this energy with your ears!', steps: 'Vibrating objects like bells and drums produce <strong>sound energy</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Which energy do we use to cook food on a stove?', answer: 'Heat energy', options: ['Heat energy', 'Sound energy', 'Light energy', 'Magnetic energy'], hint: 'Boiling water and baking chapatis need warmth.', steps: '<strong>Heat (thermal) energy</strong> is used for cooking food and keeping warm.' },
    { diff: 'easy', format: 'mcq', prompt: 'Moving air turns the blades of a windmill using _______ energy.', svg: svgWindmill(), answer: 'Wind energy', options: ['Wind energy', 'Sound energy', 'Chemical energy', 'Heat energy'], hint: 'Think of kites flying on a breezy day!', steps: 'A windmill uses moving air — <strong>wind energy</strong> — to generate electricity.' },
    { diff: 'easy', format: 'mcq', prompt: 'Where do humans and animals get energy from?', answer: 'Food', options: ['Food', 'Stones', 'Paper', 'Steel'], hint: 'Why do you feel tired when you skip breakfast?', steps: 'We get <strong>chemical energy</strong> from eating healthy <strong>food</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'Which energy powers a TV, ceiling fan, and refrigerator?', answer: 'Electrical energy', options: ['Electrical energy', 'Wind energy', 'Sound energy', 'Solar only'], hint: 'They plug into a wall socket!', steps: 'Household appliances run on <strong>electrical energy</strong>.' },
    { diff: 'easy', format: 'blank', prompt: 'Energy that comes directly from the Sun is called _______ energy.', answer: 'solar', altAnswers: ['solar energy'], hint: 'Think of solar panels and solar cookers!', steps: 'The Sun’s energy is called <strong>solar energy</strong>.' },
    { diff: 'easy', format: 'mcq', prompt: 'True or False: Flowing water can be used to produce electricity.', answer: 'True', options: ['True', 'False'], hint: 'Think of big dams and turbines!', steps: '<strong>True!</strong> Flowing water produces <strong>hydro (water) energy</strong> to spin turbines and make electricity.' },
    { diff: 'easy', format: 'mcq', prompt: 'Which energy helps green plants make their own food?', answer: 'Solar (light) energy', options: ['Solar (light) energy', 'Sound energy', 'Electrical energy', 'Wind energy'], hint: 'Plants sit in sunlight to do photosynthesis!', steps: 'Plants capture <strong>solar / light energy</strong> from the Sun to prepare food.' },
    { diff: 'easy', format: 'mcq', prompt: 'True or False: Leaving fans and lights ON in an empty room saves energy.', answer: 'False', options: ['True', 'False'], hint: 'Switching them off saves electricity!', steps: '<strong>False!</strong> Always switch off fans, lights, and TVs when not in use to save energy.' },

    // MEDIUM (11)
    { diff: 'medium', format: 'mcq', prompt: 'Look at the diagram: What energy change happens in a <strong>solar panel → bulb</strong>?', svg: svgSolar(), answer: 'Solar → Electrical → Light', options: ['Solar → Electrical → Light', 'Sound → Heat → Wind', 'Wind → Light → Food', 'Chemical → Wind → Sound'], hint: 'Follow each picture from left to right!', steps: 'The panel turns <strong>Solar</strong> energy into <strong>Electrical</strong> energy, and the bulb turns it into <strong>Light</strong> energy!' },
    { diff: 'medium', format: 'mcq', prompt: 'What kind of energy is stored inside a torch <strong>battery</strong>?', answer: 'Chemical energy', options: ['Chemical energy', 'Wind energy', 'Sound energy', 'Solar energy'], hint: 'Batteries store energy inside chemicals until switched ON.', steps: 'Batteries store <strong>chemical energy</strong> and change it into electrical energy.' },
    { diff: 'medium', format: 'mcq', prompt: 'An electric iron changes <strong>electrical energy</strong> mainly into _______ energy.', answer: 'Heat energy', options: ['Heat energy', 'Sound energy', 'Wind energy', 'Hydro energy'], hint: 'Why does an iron press wrinkled clothes?', steps: 'An electric iron converts <strong>electrical energy → heat energy</strong>.' },
    { diff: 'medium', format: 'mcq', prompt: 'Which energy does a moving bicycle or a running child have?', answer: 'Mechanical energy', options: ['Mechanical energy', 'Sound energy', 'Light energy', 'Solar energy'], hint: 'Energy of motion / moving objects!', steps: 'Moving objects like a bicycle or running child have <strong>mechanical energy</strong>.' },
    { diff: 'medium', format: 'mcq', prompt: 'Which of these is a <strong>RENEWABLE</strong> (clean, never-ending) source of energy?', answer: 'Sunlight', options: ['Sunlight', 'Coal', 'Petrol', 'Diesel'], hint: 'Which one comes back every single day?', steps: '<strong>Sunlight, wind, and flowing water</strong> are renewable — they never run out and do not pollute!' },
    { diff: 'medium', format: 'mcq', prompt: 'Which of these is a <strong>NON-RENEWABLE</strong> source of energy?', answer: 'Petrol', options: ['Petrol', 'Wind', 'Solar', 'Flowing water'], hint: 'It comes from underground and can run out one day.', steps: '<strong>Coal, petrol, diesel, and natural gas</strong> are limited fossil fuels (non-renewable).' },
    { diff: 'medium', format: 'mcq', prompt: 'A television changes electrical energy into _______ and _______ energy.', answer: 'Light and Sound', options: ['Light and Sound', 'Wind and Water', 'Magnetic and Elastic', 'Food and Heat'], hint: 'You both watch and listen to a TV!', steps: 'A TV converts electrical energy into <strong>light</strong> (pictures) and <strong>sound</strong> (audio).' },
    { diff: 'medium', format: 'mcq', prompt: 'A ceiling fan turns electrical energy into _______ energy.', answer: 'Mechanical (moving) energy', options: ['Mechanical (moving) energy', 'Light energy', 'Chemical energy', 'Solar energy'], hint: 'The fan blades spin round and round!', steps: 'Spinning blades mean <strong>electrical → mechanical energy</strong>.' },
    { diff: 'medium', format: 'blank', prompt: 'Electricity generated using fast-flowing river water in dams is called _______ energy.', answer: 'hydro', altAnswers: ['water', 'hydroelectric', 'hydro energy'], hint: 'Starts with the letter H (same root as hydrate!).', steps: 'Moving water energy used in dams is called <strong>hydro (water) energy</strong>.' },
    { diff: 'medium', format: 'mcq', prompt: 'True or False: Sound energy can travel easily through empty outer space.', answer: 'False', options: ['True', 'False'], hint: 'Sound needs air, water, or a solid to travel.', steps: '<strong>False!</strong> Sound needs a medium (like air) to vibrate — space has no air, so it is silent.' },
    { diff: 'medium', format: 'mcq', prompt: 'When you rub your palms together quickly in winter, mechanical energy changes into _______ energy.', answer: 'Heat energy', options: ['Heat energy', 'Light energy', 'Solar energy', 'Wind energy'], hint: 'What do your hands feel like after rubbing?', steps: 'Friction between your palms converts <strong>mechanical → heat energy</strong>!' },

    // HARD (9)
    { diff: 'challenge', format: 'mcq', prompt: 'Which energy transformation happens when you <strong>eat lunch and then ride a bicycle</strong>?', answer: 'Chemical → Mechanical', options: ['Chemical → Mechanical', 'Solar → Sound', 'Electrical → Light', 'Wind → Heat'], hint: 'Food stores chemical energy; riding uses motion!', steps: '<strong>Chemical energy</strong> in food converts into <strong>mechanical energy</strong> in your moving legs.' },
    { diff: 'challenge', format: 'mcq', prompt: 'Match correctly: <em>Solar cooker • Wind turbine • Speaker</em>', answer: 'Solar→Heat • Wind→Electric • Electric→Sound', options: ['Solar→Heat • Wind→Electric • Electric→Sound', 'Wind→Heat • Solar→Sound • Sound→Light', 'Heat→Wind • Electric→Food • Light→Wind', 'Sound→Solar • Hydro→Light • Heat→Sound'], hint: 'Check what goes IN and what useful energy comes OUT.', steps: '• Solar cooker: Solar → <strong>Heat</strong><br>• Wind turbine: Wind → <strong>Electric</strong><br>• Speaker: Electric → <strong>Sound</strong>.' },
    { diff: 'challenge', format: 'mcq', prompt: 'Why should we prefer <strong>renewable energy</strong> (solar &amp; wind) over coal and petrol?', answer: 'It never runs out and causes less pollution', options: ['It never runs out and causes less pollution', 'It creates more smoke', 'It works only at night', 'It runs out in one week'], hint: 'Think about clean air and future generations!', steps: 'Renewable sources like <strong>solar and wind</strong> are clean, eco-friendly, and will never run out.' },
    { diff: 'challenge', format: 'mcq', prompt: 'In a burning candle, chemical energy in wax changes into _______ and _______ energy.', answer: 'Heat and Light', options: ['Heat and Light', 'Sound and Wind', 'Water and Magnetic', 'Elastic and Sound'], hint: 'A glowing candle both lights up a room and feels warm.', steps: 'Burning wax turns <strong>chemical → heat + light energy</strong>.' },
    { diff: 'challenge', format: 'mcq', prompt: 'True or False: Energy can be created out of nothing and completely destroyed.', answer: 'False', options: ['True', 'False'], hint: 'Remember the golden rule of energy!', steps: '<strong>False!</strong> Energy cannot be created or destroyed — it only <strong>changes from one form to another</strong>.' },
    { diff: 'challenge', format: 'blank', prompt: 'Energy stored inside fuels like coal, wood, petrol, and food is called _______ energy.', answer: 'chemical', altAnswers: ['chemical energy'], hint: 'Starts with C (same as chemistry!).', steps: 'Fuels, batteries, and food all store <strong>chemical energy</strong>.' },
    { diff: 'challenge', format: 'mcq', prompt: 'Which of these uses <strong>NO electricity</strong> from a plug or battery?', answer: 'Solar water heater', options: ['Solar water heater', 'Mixer grinder', 'Ceiling fan', 'Electric iron'], hint: 'Which device works purely from sunlight?', steps: 'A <strong>solar water heater</strong> captures heat directly from the Sun — no electricity needed!' },
    { diff: 'challenge', format: 'mcq', prompt: 'A torch turned ON shows which complete energy chain?', answer: 'Chemical → Electrical → Light (+ Heat)', options: ['Chemical → Electrical → Light (+ Heat)', 'Wind → Sound → Heat', 'Solar → Hydro → Sound', 'Mechanical → Gravity → Light'], hint: 'Start from the battery inside the torch!', steps: 'Battery (<strong>Chemical</strong>) → wire (<strong>Electrical</strong>) → bulb (<strong>Light + Heat</strong>).' },
    { diff: 'challenge', format: 'mcq', prompt: 'Using LED bulbs instead of old filament bulbs is smart because LEDs _______.', answer: 'Use less electricity and waste less heat', options: ['Use less electricity and waste less heat', 'Stop gravity in the room', 'Need coal inside them', 'Never give light'], hint: 'Old bulbs get very hot to touch!', steps: 'LED bulbs turn more electricity directly into <strong>light</strong> and waste far less as heat, saving energy!' }
  ];

  window.SCIENCE_CHAPTERS.push({
    id: 'energy',
    title: 'Energy & Its Types',
    icon: '⚡',
    color: '#f59e0b',
    btnClass: 'btn-energy',
    labTarget: 'energy',
    shortDesc: 'Solar, wind, hydro, heat, light, sound, chemical, electrical & renewable energy!',
    questions
  });
})();
