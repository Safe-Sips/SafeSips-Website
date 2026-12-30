// Shared between the page (main.js) and the 3D scene (gl/).
export const S = {
  drink: 'juice', // current drink
  read: 1, // reading: 0 flat, 1 bump
  guess: -1, hover: -1, // the three glasses
  joined: false,
  sound: null, // audio module once switched on
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
};
