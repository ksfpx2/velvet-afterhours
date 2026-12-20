const ageDialog = document.querySelector('#age-dialog');
const gameDialog = document.querySelector('#game-dialog');
const frameWrap = document.querySelector('#game-frame-wrap');
let ageConfirmed = false;
let lastPlayButton;
let storyMode = false;

function openGame() {
  const frame = document.createElement('iframe');
  frame.title = storyMode ? 'Velvet Afterhours story' : 'Vesper Bay 3D sandbox';
  frame.src = storyMode ? 'game/index.html' : 'village/index.html';
  frame.allow = 'autoplay; fullscreen';
  frame.allowFullscreen = true;
  frameWrap.replaceChildren(frame);
  gameDialog.showModal();
}

document.querySelectorAll('[data-play]').forEach(button => {
  button.addEventListener('click', () => {
    lastPlayButton = button;
    storyMode = false;
    if (ageConfirmed) openGame();
    else ageDialog.showModal();
  });
});
document.querySelectorAll('[data-story]').forEach(button => {
  button.addEventListener('click', () => {
    lastPlayButton = button;
    storyMode = true;
    if (ageConfirmed) openGame();
    else ageDialog.showModal();
  });
});
document.querySelector('#confirm-age').addEventListener('click', () => {
  ageConfirmed = true;
  ageDialog.close();
  openGame();
});
document.querySelector('#cancel-age').addEventListener('click', () => ageDialog.close());
function closeGame() {
  if (window.confirm('Close the game? Any unsaved progress will be lost.')) {
    gameDialog.close();
  }
}
document.querySelector('#close-game').addEventListener('click', closeGame);
gameDialog.addEventListener('cancel', event => {
  event.preventDefault();
  closeGame();
});
gameDialog.addEventListener('close', () => {
  frameWrap.replaceChildren();
  lastPlayButton?.focus();
});
ageDialog.addEventListener('close', () => {
  if (!ageConfirmed) lastPlayButton?.focus();
});
