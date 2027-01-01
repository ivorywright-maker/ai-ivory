// To add a game: copy one entry, give it its own id and key, and put its pictures in img/ (name.webp and name-sm.webp).
const GAMES = [
  {
    id: 'city-vs-city', key: 'cvc', name: 'Tactical Gladiators', logo: 'img/tactical-gladiators.webp', url: '../city-vs-city/',
    // one button per map; leave this out for a game with a single Play button
    plays: [['Play in Chicago', '../city-vs-city/?map=chicago'], ['Play in Detroit', '../city-vs-city/?map=detroit']],
    about: 'City vs city, in real downtowns. This is a tactical shooter for computers and phones. Pick Detroit or Chicago and fight four on four at Hart Plaza or by Buckingham Fountain. First city to 25 wins, and the winner hosts the next match.',
    shots: [['Chicago, night', 'cvc-chi-night'], ['Chicago, sunrise', 'cvc-chi-sunrise'], ['Chicago, day', 'cvc-chi-day'], ['Detroit, night', 'cvc-night'], ['Detroit, sunset', 'cvc-sunset'], ['Detroit, day', 'cvc-day']],
    // stage shows above the facts; delete it when the game is finished
    stage: 'Still being built. More cities are on the way, so play early and tell us what to fix.',
    facts: [['2', 'real downtowns so far'], ['4v4', 'squad battles'], ['3', 'weapons to master'], ['$0', 'no download, no login']],
    // real player counts stay hidden until they pass these numbers
    show: { plays: 100, votes: 20 },
    updated: 'January 1, 2027',
    news: ['New name and logo: City vs City is now Tactical Gladiators','Hart Plaza rebuilt: stairs down the sunken pit, lawns, hedges, flowers and a working fountain','The People Mover runs through Detroit, with a station you can climb','Phone controls: crouch, scope zoom, a second fire button, movable buttons']
  }
];
const TAGS = [['look', 'Love the look'], ['guns', 'Weapons feel great'], ['slow', 'Runs slow on my device'], ['hard', 'Too hard'], ['easy', 'Too easy'], ['multi', 'I want to play with friends']];
