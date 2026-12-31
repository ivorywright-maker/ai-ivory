// To add a game: copy one entry, give it its own id and key, and put its pictures in img/ (name.webp and name-sm.webp).
const GAMES = [
  {
    id: 'city-vs-city', key: 'cvc', name: 'City vs City', url: '../city-vs-city/',
    // one button per map; leave this out for a game with a single Play button
    plays: [['Play in Chicago', '../city-vs-city/?map=chicago'], ['Play in Detroit', '../city-vs-city/?map=detroit']],
    about: 'A tactical shooter in real downtowns. Pick Detroit or Chicago and fight four on four at Hart Plaza or by Buckingham Fountain. First city to 25 wins, and the winner hosts the next match. Plays on computers and phones.',
    shots: [['Chicago, night', 'cvc-chi-night'], ['Chicago, sunrise', 'cvc-chi-sunrise'], ['Chicago, day', 'cvc-chi-day'], ['Detroit, night', 'cvc-night'], ['Detroit, sunset', 'cvc-sunset'], ['Detroit, day', 'cvc-day']],
    updated: 'December 31, 2026',
    news: ['New map: Grant Park, Chicago, with Buckingham Fountain and the L', 'Play for either city', 'Best-of-three series. The winner hosts the next match', 'Climb the station platform for the best sniper spot']
  }
];
const TAGS = [['look', 'Love the look'], ['guns', 'Weapons feel great'], ['slow', 'Runs slow on my device'], ['hard', 'Too hard'], ['easy', 'Too easy'], ['multi', 'I want to play with friends']];
