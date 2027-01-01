// To add a game: copy one entry, give it its own id and key, and put its pictures in img/ (name.webp and name-sm.webp).
const GAMES = [
  {
    id: 'city-vs-city', key: 'cvc', name: 'Tactical Gladiators', logo: 'img/tactical-gladiators.webp', url: '../city-vs-city/',
    // one button per map; leave this out for a game with a single Play button
    plays: [['Play in New York', '../city-vs-city/?map=nyc'], ['Play in New Orleans', '../city-vs-city/?map=nola'], ['Play in Los Angeles', '../city-vs-city/?map=la'], ['Play in Chicago', '../city-vs-city/?map=chicago'], ['Play in Detroit', '../city-vs-city/?map=detroit']],
    about: 'City vs city, in real downtowns. This is a tactical shooter for computers and phones. Pick Detroit, Chicago, Los Angeles, New Orleans or New York, choose your rival, and fight four on four at Hart Plaza, by Buckingham Fountain, under L.A. City Hall, in Jackson Square or in the middle of Times Square. First city to 25 wins, and the winner hosts the next match.',
    shots: [['New York, night', 'cvc-nyc-night'], ['New York, day', 'cvc-nyc-day'], ['New Orleans, day', 'cvc-nola-day'], ['New Orleans, sunset', 'cvc-nola-sunset'], ['Los Angeles, day', 'cvc-la-day'], ['Los Angeles, sunset', 'cvc-la-sunset'], ['Chicago, night', 'cvc-chi-night'], ['Chicago, day', 'cvc-chi-day'], ['Detroit, sunset', 'cvc-sunset'], ['Detroit, day', 'cvc-day']],
    // stage shows above the facts; delete it when the game is finished
    stage: 'Still being built. More cities are on the way, so play early and tell us what to fix.',
    facts: [['5', 'real downtowns so far'], ['4v4', 'squad battles'], ['3', 'weapons to master'], ['$0', 'no download, no login']],
    // real player counts stay hidden until they pass these numbers
    show: { plays: 100, votes: 20 },
    updated: 'January 1, 2027',
    news: ['New York joins: Times Square with live billboards, the red steps, taxi traffic, tour buses and the New Year ball','New Orleans joins: Jackson Square, St. Louis Cathedral, balconies you can fight from, live oaks, a streetcar, a riverboat and Mardi Gras floats','Real-looking palms, flowering hillside and mission doors in Los Angeles, and detailed building walls in every city','New vehicles: painted taco trucks, a lowrider, taxis, sport coupes and detailed trains','Any city can host now, so Detroit and Chicago can settle it on neutral ground in L.A.','Los Angeles joins: Grand Park, City Hall, palm trees, taco trucks and Angels Flight','Pick any two cities and choose who has home court','New name and logo: City vs City is now Tactical Gladiators','Hart Plaza rebuilt: stairs down the sunken pit, lawns, hedges, flowers and a working fountain','The People Mover runs through Detroit, with a station you can climb']
  }
];
const TAGS = [['look', 'Love the look'], ['guns', 'Weapons feel great'], ['slow', 'Runs slow on my device'], ['hard', 'Too hard'], ['easy', 'Too easy'], ['multi', 'I want to play with friends']];
