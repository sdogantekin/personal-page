// Paste into the Browser pane (javascript_tool) on http://localhost:8990/index.html?v=N#reading.
// Set KEY to the book's data-reel key (var, so it can be pasted again on the same page). Then:
//   go(k)        jump to scene k and keep playing
//   snap(k, ms)  jump to scene k and pause after ms milliseconds (screenshot after ms + 1000)
//   resume()     un-pause when done
var KEY = 'rendezvous-with-rama';
var reelRoot = document.querySelector(`[data-reel="${KEY}"]`);
var toggle = () => reelRoot.querySelector('[data-reel-toggle]').click();
window.go = (k) => {
  reelRoot.scrollIntoView({ block: 'center' });
  reelRoot.querySelectorAll('.progress button')[k]?.click();
  if (reelRoot.querySelector('.stage').classList.contains('paused')) toggle();
};
// the first seek after a page load is sometimes swallowed, so seek twice
window.snap = (k, ms) => { go(k); setTimeout(() => go(k), 600); setTimeout(toggle, 600 + ms); };
window.resume = () => { if (reelRoot.querySelector('.stage').classList.contains('paused')) toggle(); };
reelRoot.querySelectorAll('.progress button').length;
