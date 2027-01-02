// To add a game: copy one entry, give it its own id and key, and put its pictures in img/ (name.webp and name-sm.webp).
const GAMES = [
  {
    id: 'stand-by', key: 'sb', name: 'Stand By', logo: 'img/stand-by.webp', url: '../stand-by/',
    plays: [['Shoot USPSA stages', '../stand-by/?org=uspsa'], ['Shoot IDPA stages', '../stand-by/?org=idpa']],
    about: 'Real match stages, built to the foot. Stand By recreates 13 published USPSA and IDPA courses of fire with the same distances, target sizes, walls and rules. Walk the stage, make ready, wait for the beep, then draw and shoot. Your hits are scored line by line the way a real range officer would, with hit factor for USPSA and time plus points down for IDPA. Unofficial and fan-made, not connected to either organization.',
    shots: [['El Presidente', 'sb-elpres'], ['Darwinism, new for 2026', 'sb-darwin'], ['Wish You Were Here', 'sb-wish'], ['IDPA classifier, barrels', 'sb-idpa'], ['The range officer', 'sb-ro']],
    stage: 'Brand new, so play early and tell us what to fix.',
    facts: [['13', 'real stages'], ['2', 'sports, USPSA and IDPA'], ['215', 'rounds to shoot it all'], ['$0', 'no download, no login']],
    show: { plays: 100, votes: 20 },
    playsLabel: 'stages shot',
    share: 'Shoot real USPSA and IDPA stages in your browser.',
    tags: [['look', 'Love the look'], ['real', 'Feels like a real match'], ['guns', 'Pistol feels great'], ['slow', 'Runs slow on my device'], ['hard', 'Too hard'], ['more', 'I want more stages']],
    updated: 'January 2, 2027',
    news: ['Stand By is out: nine USPSA classifiers and four IDPA classifier stages, each built from its published stage sheet', 'USPSA: El Presidente, Can You Count, Disaster Factor, Six, Hi-Jinx, Wish You Were Here, Righty Tighty, Life\'s Little Problems and Darwinism', 'IDPA: the 5x5 and all three stages of the 72-round classifier, with strong hand, weak hand and shooting on the move', 'A range officer runs you with real commands and a shot timer, and your score sheet shows every hole', 'Shoot four scored USPSA stages to earn a class, from D to Grand Master']
  },
  {
    id: 'city-vs-city', key: 'cvc', name: 'Tactical Gladiators', logo: 'img/tactical-gladiators.webp', url: '../city-vs-city/',
    // one button per map; leave this out for a game with a single Play button
    plays: [['Play Story Mode', '../city-vs-city/?story=1'], ['Play the Shoot House', '../city-vs-city/?house=1'], ['Play Special Ops', '../city-vs-city/?map=ops'], ['Play in Las Vegas', '../city-vs-city/?map=lv'], ['Play in New York', '../city-vs-city/?map=nyc'], ['Play in New Orleans', '../city-vs-city/?map=nola'], ['Play in Los Angeles', '../city-vs-city/?map=la'], ['Play in Chicago', '../city-vs-city/?map=chicago'], ['Play in Detroit', '../city-vs-city/?map=detroit']],
    about: 'City vs city, in real downtowns. This is a tactical shooter for computers and phones. Story Mode sends your city down the road: beat every other city on its own ground, learn how each one fights, and earn a shot at Special Ops, the hardest squad in the game. Then go in alone with one pistol and run the Shoot House. Or play a quick match between any two cities in Detroit, Chicago, Los Angeles, New Orleans, New York, Las Vegas or a special operations base. Look closely while you play. Something is hidden in every arena.',
    shots: [['Shoot House, plate rack', 'cvc-house'], ['Shoot House, guards', 'cvc-guards'], ['Shoot House, dark room', 'cvc-dark'], ['Shoot House, hotel', 'cvc-hotel'], ['Special Ops, sunset', 'cvc-ops-sunset'], ['Special Ops, night', 'cvc-ops-night'], ['Special Ops, day', 'cvc-ops-day'], ['Las Vegas, night', 'cvc-lv-night'], ['Las Vegas, day', 'cvc-lv-day'], ['New York, night', 'cvc-nyc-night'], ['New Orleans, day', 'cvc-nola-day'], ['Los Angeles, day', 'cvc-la-day'], ['Chicago, night', 'cvc-chi-night'], ['Detroit, sunset', 'cvc-sunset']],
    // stage shows above the facts; delete it when the game is finished
    stage: 'Still being built, so play early and tell us what to fix.',
    facts: [['8', 'places to fight in'], ['4v4', 'squad battles'], ['7', 'fighting styles to beat'], ['$0', 'no download, no login']],
    // real player counts stay hidden until they pass these numbers
    show: { plays: 100, votes: 20 },
    updated: 'January 2, 2027',
    news: ['New phone controls: hold one button to aim and shoot, lean around corners, tilt to aim, and pick Easy, Standard or Pro','Shoot House update: smarter guards and more of them, pitch-dark halls, smoky rooms, cardboard threats with innocents mixed in, and a clear path to the win','The Shoot House: a pistol-only run through six sections. Clear ten-plate racks for more rounds, and ignore the steel that wants your attention','Story Mode: take your city through every arena, then face Special Ops and their commander in a three-part finale','Every city now fights its own way, and computer players climb to the high ground','Secrets are hidden in every arena','Special Ops joins: Camp Ironwater, a training base by the sea with a kill house, rope tower, assault boats, a hovering helicopter and a practice ship','Las Vegas joins: the Strip with dancing fountains, a casino palace, skybridges, a golden gladiator, limousines and fireworks','New York joins: Times Square with live billboards, the red steps, taxi traffic, tour buses and the New Year ball','New Orleans joins: Jackson Square, St. Louis Cathedral, balconies you can fight from, live oaks, a streetcar, a riverboat and Mardi Gras floats','Real-looking palms, flowering hillside and mission doors in Los Angeles, and detailed building walls in every city','New vehicles: painted taco trucks, a lowrider, taxis, sport coupes and detailed trains','Any city can host now, so Detroit and Chicago can settle it on neutral ground in L.A.','Los Angeles joins: Grand Park, City Hall, palm trees, taco trucks and Angels Flight','Pick any two cities and choose who has home court','New name and logo: City vs City is now Tactical Gladiators','Hart Plaza rebuilt: stairs down the sunken pit, lawns, hedges, flowers and a working fountain','The People Mover runs through Detroit, with a station you can climb']
  },
  {
    id: 'detroit-racer', key: 'dr', name: 'Detroit Racer', logo: 'img/detroit-racer.webp', url: '../detroit-racer/',
    plays: [['Street Race', '../detroit-racer/?mode=race'], ['Time Trial', '../detroit-racer/?mode=trial'], ['Free Roam', '../detroit-racer/?mode=free']],
    about: 'Street racing through real downtown Detroit, right in your browser. Race three rivals down Jefferson Avenue, up Woodward and around Campus Martius, chase your own ghost in Time Trial, or cruise the whole downtown and slide the corners for drift points. Pick from five cars in the garage, from a sport coupe to a stretch limo, and race at day, sunset or night. Drive onto the grass and you are held to 20 mph, so stay on the road.',
    shots: [['Sunset on Washington', 'dr-sunset'], ['Campus Martius at night', 'dr-night'], ['Time Trial, day', 'dr-day'], ['The garage', 'dr-garage']],
    stage: 'Brand new, so play early and tell us what to fix.',
    facts: [['2', 'street courses'], ['5', 'cars in the garage'], ['3', 'ways to drive'], ['$0', 'no download, no login']],
    show: { plays: 100, votes: 20 },
    playsLabel: 'races run',
    share: 'Race through downtown Detroit in your browser.',
    tags: [['look', 'Love the look'], ['drive', 'Cars feel great'], ['slow', 'Runs slow on my device'], ['hard', 'Rivals too fast'], ['easy', 'Rivals too slow'], ['more', 'I want more tracks']],
    updated: 'January 2, 2027',
    news: ['Detroit Racer is out: the browser edition of the Unreal game, built from the real downtown street map', 'Two courses: the Downtown Loop and the Campus Martius Grand Prix around the fountain', 'Street Race against three rivals, Time Trial with a ghost of your best lap, and Free Roam with drift scoring', 'Five cars with their own speed, grip and drift, and 79 storefronts with their own signs and logos', 'Works with keyboard, game controllers and touch screens']
  }
];
const TAGS = [['look', 'Love the look'], ['guns', 'Weapons feel great'], ['slow', 'Runs slow on my device'], ['hard', 'Too hard'], ['easy', 'Too easy'], ['multi', 'I want to play with friends']];
