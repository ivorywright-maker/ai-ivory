// To add a game: copy one entry, give it its own id and key, and put its pictures in img/ (name.webp and name-sm.webp).
const GAMES = [
  {
    id: 'city-vs-city', key: 'cvc', name: 'Tactical Gladiators', logo: 'img/tactical-gladiators.webp', url: '../city-vs-city/',
    // one button per map; leave this out for a game with a single Play button
    plays: [['Play Special Ops', '../city-vs-city/?map=ops'], ['Play in Las Vegas', '../city-vs-city/?map=lv'], ['Play in New York', '../city-vs-city/?map=nyc'], ['Play in New Orleans', '../city-vs-city/?map=nola'], ['Play in Los Angeles', '../city-vs-city/?map=la'], ['Play in Chicago', '../city-vs-city/?map=chicago'], ['Play in Detroit', '../city-vs-city/?map=detroit']],
    about: 'City vs city, in real downtowns. This is a tactical shooter for computers and phones. Pick Detroit, Chicago, Los Angeles, New Orleans, New York or Las Vegas, or suit up as Special Ops, choose your rival, and fight four on four at Hart Plaza, by Buckingham Fountain, under L.A. City Hall, in Jackson Square, in the middle of Times Square, on the Las Vegas Strip or at a special operations training base. First city to 25 wins, and the winner hosts the next match.',
    shots: [['Special Ops, sunset', 'cvc-ops-sunset'], ['Special Ops, night', 'cvc-ops-night'], ['Special Ops, day', 'cvc-ops-day'], ['Las Vegas, night', 'cvc-lv-night'], ['Las Vegas, day', 'cvc-lv-day'], ['New York, night', 'cvc-nyc-night'], ['New Orleans, day', 'cvc-nola-day'], ['Los Angeles, day', 'cvc-la-day'], ['Chicago, night', 'cvc-chi-night'], ['Detroit, sunset', 'cvc-sunset']],
    // stage shows above the facts; delete it when the game is finished
    stage: 'Still being built, so play early and tell us what to fix.',
    facts: [['7', 'places to fight in'], ['4v4', 'squad battles'], ['3', 'weapons to master'], ['$0', 'no download, no login']],
    // real player counts stay hidden until they pass these numbers
    show: { plays: 100, votes: 20 },
    updated: 'January 1, 2027',
    news: ['Special Ops joins: Camp Ironwater, a training base by the sea with a kill house, rope tower, assault boats, a hovering helicopter and a practice ship','Las Vegas joins: the Strip with dancing fountains, a casino palace, skybridges, a golden gladiator, limousines and fireworks','New York joins: Times Square with live billboards, the red steps, taxi traffic, tour buses and the New Year ball','New Orleans joins: Jackson Square, St. Louis Cathedral, balconies you can fight from, live oaks, a streetcar, a riverboat and Mardi Gras floats','Real-looking palms, flowering hillside and mission doors in Los Angeles, and detailed building walls in every city','New vehicles: painted taco trucks, a lowrider, taxis, sport coupes and detailed trains','Any city can host now, so Detroit and Chicago can settle it on neutral ground in L.A.','Los Angeles joins: Grand Park, City Hall, palm trees, taco trucks and Angels Flight','Pick any two cities and choose who has home court','New name and logo: City vs City is now Tactical Gladiators','Hart Plaza rebuilt: stairs down the sunken pit, lawns, hedges, flowers and a working fountain','The People Mover runs through Detroit, with a station you can climb']
  }
];
const TAGS = [['look', 'Love the look'], ['guns', 'Weapons feel great'], ['slow', 'Runs slow on my device'], ['hard', 'Too hard'], ['easy', 'Too easy'], ['multi', 'I want to play with friends']];
