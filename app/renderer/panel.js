import { DollView, motionFace, SKILL_MOTIONS } from 'pet://app/renderer/doll.js';
import { DollAudio } from 'pet://app/renderer/audio.js';
import { speciesInfo, SPECIES, CHAINS } from 'pet://app/renderer/species.js';

const FACE_PRESETS = [
  ['Idle', '平和 · 默认'],
  ['Happy', '开心'],
  ['Anger', '生气'],
  ['Sad', '难过'],
  ['Fear', '害怕'],
  ['Shock', '惊讶'],
  ['SleepStand', '睡觉'],
];

const MOTION_ORDER = [
  'Idle', 'Anger', 'Fear', 'Happy', 'Relax', 'Sad', 'Shock', 'Show', 'CallOut',
  'Run', 'Walk', 'SleepStand', 'Stun', 'Attack1', 'Attack2', 'Attack3',
  'Skill1', 'Skill2', 'Skill3',
];

const canvas = document.getElementById('stage');
const motionSel = document.getElementById('motionSel');
const faceSel = document.getElementById('faceSel');
const facePin = document.getElementById('facePin');
const pitch = document.getElementById('pitch');
const pitchChip = document.getElementById('pitchChip');
const formAvatar = document.getElementById('formAvatar');
const avatarPicker = document.getElementById('avatarPicker');
const petName = document.getElementById('petName');
const petNameText = document.getElementById('petNameText');
const petTag = document.getElementById('petTag');
const formToggle = document.getElementById('formToggle');
const speciesPicker = document.getElementById('speciesPicker');
const toneLow = document.getElementById('toneLow');
const toneHigh = document.getElementById('toneHigh');
const loadingEl = document.getElementById('loading');
const chainPicker = document.getElementById('chainPicker');
const chainBtn = document.getElementById('chainBtn');
const chainName = document.getElementById('chainName');
const chainMenu = document.getElementById('chainMenu');
const listenBtn = document.getElementById('listenBtn');

const view = new DollView(canvas);
const audio = new DollAudio();
view.onMotionEnd = (name) => window.petAPI.send({ type: 'motion-ended', motion: name });

let state = null;
let selectsSpecies = null;
let menusChain = null;

function makeCheck() {
  const ns = 'http://www.w3.org/2000/svg';
  const check = document.createElementNS(ns, 'svg');
  check.setAttribute('class', 'check');
  check.setAttribute('viewBox', '0 0 16 16');
  check.setAttribute('fill', 'none');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', 'M3 8.4 6.4 11.8 13 4.6');
  path.setAttribute('stroke', 'currentColor');
  path.setAttribute('stroke-width', '2');
  path.setAttribute('stroke-linecap', 'round');
  path.setAttribute('stroke-linejoin', 'round');
  check.append(path);
  return check;
}

function buildMenus(chainId) {
  menusChain = chainId;
  const members = SPECIES.filter((s) => s.chain === chainId);
  const avatarMenu = document.getElementById('avatarMenu');
  avatarMenu.innerHTML = '';
  for (const sp of members) {
    const btn = document.createElement('button');
    btn.className = 'avatar-option';
    btn.type = 'button';
    btn.setAttribute('role', 'option');
    btn.dataset.species = sp.id;
    const img = document.createElement('img');
    img.src = `pet://app/assets/avatars/${sp.id}_${sp.shiny && state && state.form === 'shiny' ? 'shiny' : 'normal'}.png`;
    img.alt = '';
    const name = document.createElement('span');
    name.textContent = sp.name;
    btn.append(img, name);
    if (sp.tag) {
      const tag = document.createElement('span');
      tag.className = 'avatar-tag';
      tag.textContent = sp.tag;
      btn.append(tag);
    }
    btn.addEventListener('click', () => {
      setAvatarMenu(false);
      if (state && state.species === sp.id) return;
      window.petAPI.send({ type: 'set-species', species: sp.id });
    });
    avatarMenu.append(btn);
  }

  const speciesMenu = document.getElementById('speciesMenu');
  speciesMenu.innerHTML = '';
  for (const sp of members) {
    const btn = document.createElement('button');
    btn.className = 'species-option';
    btn.type = 'button';
    btn.setAttribute('role', 'option');
    btn.dataset.species = sp.id;
    const labelWrap = document.createElement('span');
    labelWrap.className = 'species-label';
    const name = document.createElement('span');
    name.textContent = sp.name;
    labelWrap.append(name);
    if (sp.tag) {
      const tag = document.createElement('span');
      tag.className = 'boss-tag';
      tag.textContent = sp.tag;
      labelWrap.append(tag);
    }
    btn.append(labelWrap);
    btn.append(makeCheck());
    btn.addEventListener('click', () => {
      setSpeciesMenu(false);
      if (state && state.species === sp.id) return;
      window.petAPI.send({ type: 'set-species', species: sp.id });
    });
    speciesMenu.append(btn);
  }
}

function buildChainMenu() {
  chainMenu.innerHTML = '';
  for (const chain of CHAINS) {
    const btn = document.createElement('button');
    btn.className = 'chain-option';
    btn.type = 'button';
    btn.setAttribute('role', 'option');
    btn.dataset.chain = chain.id;
    const name = document.createElement('span');
    name.textContent = chain.name;
    btn.append(name, makeCheck());
    btn.addEventListener('click', () => {
      setChainMenu(false);
      if (state && speciesInfo(state.species).chain === chain.id) return;
      const first = SPECIES.find((s) => s.chain === chain.id);
      if (first) window.petAPI.send({ type: 'set-species', species: first.id });
    });
    chainMenu.append(btn);
  }
}

function updatePitchUI(v) {
  pitchChip.textContent = v === 0 ? '原声 0' : `音调 ${v > 0 ? '+' : ''}${v}`;
  toneLow.classList.toggle('on', v <= -96);
  toneHigh.classList.toggle('on', v >= 96);
}

function buildSelects(m, speciesId) {
  const skillOfPart = new Map();
  for (const [name, skill] of Object.entries(SKILL_MOTIONS)) {
    for (const [part] of skill.parts) skillOfPart.set(part, name);
  }
  const entries = new Map();
  for (const mo of m.motions) {
    const skillName = skillOfPart.get(mo.name);
    if (skillName) {
      if (!entries.has(skillName)) entries.set(skillName, SKILL_MOTIONS[skillName].label);
      continue;
    }
    entries.set(mo.name, mo.label);
  }
  const ordered = [
    ...MOTION_ORDER.filter((n) => entries.has(n)),
    ...[...entries.keys()].filter((n) => !MOTION_ORDER.includes(n)),
  ];
  motionSel.innerHTML = '';
  for (const name of ordered) {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = entries.get(name);
    motionSel.appendChild(opt);
  }
  faceSel.innerHTML = '';
  for (const [key, label] of FACE_PRESETS) {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = label;
    faceSel.appendChild(opt);
  }
  const auto = document.createElement('option');
  auto.value = '';
  auto.textContent = '跟随动作';
  faceSel.appendChild(auto);
  selectsSpecies = speciesId;
}

function applyState(s) {
  const info = speciesInfo(s.species);
  const form = s.form === 'shiny' && info.shiny ? 'shiny' : 'normal';
  state = { ...s, form };
  if (menusChain !== info.chain || document.querySelectorAll('#avatarMenu .avatar-option').length === 0) buildMenus(info.chain);
  view.setSpecies(info.id);
  view.setForm(form);
  const manifest = view.manifests[info.id];
  if (manifest && selectsSpecies !== info.id) buildSelects(manifest, info.id);
  const chain = CHAINS.find((c) => c.id === info.chain) || CHAINS[0];
  if (chainName.textContent !== chain.name) chainName.textContent = chain.name;
  document.querySelectorAll('.chain-option').forEach((o) => {
    const on = o.dataset.chain === chain.id;
    o.classList.toggle('active', on);
    o.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('.species-option').forEach((o) => {
    const on = o.dataset.species === info.id;
    o.classList.toggle('active', on);
    o.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  document.querySelectorAll('.avatar-option').forEach((o) => {
    const on = o.dataset.species === info.id;
    o.classList.toggle('active', on);
    o.setAttribute('aria-selected', on ? 'true' : 'false');
    const img = o.querySelector('img');
    const optShiny = form === 'shiny' && speciesInfo(o.dataset.species).shiny;
    const src = `pet://app/assets/avatars/${o.dataset.species}_${optShiny ? 'shiny' : 'normal'}.png`;
    if (img && img.getAttribute('src') !== src) img.src = src;
  });
  const hasVoice = manifest ? !!manifest.voice : true;
  listenBtn.disabled = !hasVoice;
  listenBtn.title = hasVoice ? '' : '该形态暂无语音';
  petNameText.textContent = info.name;
  petTag.textContent = info.tag || '';
  petTag.hidden = !info.tag;
  formToggle.hidden = !info.shiny;
  formToggle.querySelectorAll('.form-opt').forEach((b) => {
    b.classList.toggle('active', b.dataset.form === form);
  });
  const avatarSrc = `pet://app/assets/avatars/${info.id}_${form === 'shiny' ? 'shiny' : 'normal'}.png`;
  if (formAvatar.getAttribute('src') !== avatarSrc) formAvatar.src = avatarSrc;
  const motionVal = [...motionSel.options].some((o) => o.value === state.motion) ? state.motion : 'Idle';
  if (motionSel.value !== motionVal) motionSel.value = motionVal;
  const faceVal = state.faceOverride || motionFace(state.species, state.motion) || '';
  if (faceSel.value !== faceVal) faceSel.value = faceVal;
  facePin.checked = !!state.facePinned;
  if (document.activeElement !== pitch) {
    pitch.value = state.pitch;
    updatePitchUI(state.pitch);
  }
}

motionSel.addEventListener('change', () => {
  window.petAPI.send({ type: 'play-motion', name: motionSel.value });
});

faceSel.addEventListener('change', () => {
  window.petAPI.send({ type: 'set-face', name: faceSel.value || null });
});

facePin.addEventListener('change', () => {
  if (!state) return;
  if (!facePin.checked) {
    window.petAPI.send({ type: 'set-face-pin', pinned: false });
    return;
  }
  let name = faceSel.value;
  if (!name) {
    const manifest = view.manifests[state.species];
    const key = motionFace(state.species, state.motion) || state.motion;
    name = manifest && manifest.face && manifest.face[key] ? key : 'Idle';
    if (![...faceSel.options].some((o) => o.value === name)) name = 'Idle';
  }
  window.petAPI.send({ type: 'set-face-pin', pinned: true, name });
});

function setSpeciesMenu(open) {
  speciesPicker.classList.toggle('open', open);
  petName.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function setAvatarMenu(open) {
  avatarPicker.classList.toggle('open', open);
  formAvatar.setAttribute('aria-expanded', open ? 'true' : 'false');
}

function setChainMenu(open) {
  chainPicker.classList.toggle('open', open);
  chainBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

chainBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  setSpeciesMenu(false);
  setAvatarMenu(false);
  setChainMenu(!chainPicker.classList.contains('open'));
});

petName.addEventListener('click', (e) => {
  e.stopPropagation();
  setAvatarMenu(false);
  setChainMenu(false);
  setSpeciesMenu(!speciesPicker.classList.contains('open'));
});

formAvatar.addEventListener('click', (e) => {
  e.stopPropagation();
  setSpeciesMenu(false);
  setChainMenu(false);
  setAvatarMenu(!avatarPicker.classList.contains('open'));
});

formAvatar.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    setSpeciesMenu(false);
    setChainMenu(false);
    setAvatarMenu(!avatarPicker.classList.contains('open'));
  }
});

buildMenus(CHAINS[0].id);
buildChainMenu();

petName.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    setChainMenu(false);
    setSpeciesMenu(!speciesPicker.classList.contains('open'));
  }
});

document.addEventListener('click', (e) => {
  if (!speciesPicker.contains(e.target)) setSpeciesMenu(false);
  if (!avatarPicker.contains(e.target)) setAvatarMenu(false);
  if (!chainPicker.contains(e.target)) setChainMenu(false);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    setSpeciesMenu(false);
    setAvatarMenu(false);
    setChainMenu(false);
  }
});

formToggle.querySelectorAll('.form-opt').forEach((b) => {
  b.addEventListener('click', () => {
    if (!state || state.form === b.dataset.form) return;
    window.petAPI.send({ type: 'set-form', form: b.dataset.form });
  });
});

pitch.addEventListener('input', () => {
  const v = Number(pitch.value);
  updatePitchUI(v);
  window.petAPI.send({ type: 'set-pitch', value: v });
});

listenBtn.addEventListener('click', () => {
  window.petAPI.send({ type: 'listen-voice' });
});

document.getElementById('closeBtn').addEventListener('click', () => window.petAPI.send({ type: 'close-panel' }));

canvas.addEventListener('click', (e) => {
  if (!view.hitTest(e.clientX, e.clientY)) return;
  window.petAPI.send({ type: 'poke' });
});

window.petAPI.onMessage((msg) => {
  switch (msg.type) {
    case 'state':
      applyState(msg.state);
      break;
    case 'play':
      view.playMotion(msg.motion, msg.dir);
      break;
    case 'face-override':
      view.setFaceOverride(msg.name);
      break;
    case 'voice-motion': {
      const m = view.manifests[msg.species];
      if (m) audio.playMotionVoice(msg.motion, msg.pitch, m, msg.species);
      break;
    }
    case 'voice-main':
      audio.playMainVoice(msg.pitch, msg.species, view.manifests[msg.species]);
      break;
    default:
      break;
  }
});

window.__test = {
  play: (name) => window.petAPI.send({ type: 'play-motion', name }),
  setSpecies: (species) => window.petAPI.send({ type: 'set-species', species }),
  setForm: (form) => window.petAPI.send({ type: 'set-form', form }),
};

view.load()
  .then(() => {
    buildSelects(view.manifests[view.species], view.species);
    loadingEl.style.display = 'none';
    if (state) applyState(state);
  })
  .catch((err) => {
    console.error('panel init failed', err);
    loadingEl.textContent = '加载失败：' + err.message;
  });

function fitPanel() {
  const page = document.querySelector('.page');
  const top = document.querySelector('.topbar');
  const cs = getComputedStyle(page);
  const gap = parseFloat(cs.rowGap) || 0;
  let h = top.offsetHeight + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  [...page.children].forEach((c, i) => { h += c.offsetHeight + (i ? gap : 0); });
  window.petAPI.send({ type: 'resize-panel', height: Math.ceil(h) });
}

fitPanel();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitPanel);

window.petAPI.send({ type: 'hello' });
