/* SECTOR NINE — Web App Game Engine & PeerJS Lobby */

const ROLES = {
  engineer:      { name: "Engineer",      color: "#f59e0b", avatar: "assets/role_engineer.jpg",      passive: "1/turn: Free Shield in your room.", sig: { id: "reinforce", name: "Reinforce", desc: "+1 Energy, +1 Shield", art: "assets/card_3.jpg", cost: 0, effects: { energy: 1, shield: 1 } } },
  medic:         { name: "Medic",         color: "#10b981", avatar: "assets/role_medic.jpg",         passive: "Clear or Assist up to 1 room away.", sig: { id: "triage", name: "Triage", desc: "Clear 1 Threat, Draw 1", art: "assets/room_2.jpg", cost: 0, effects: { clear: 1, draw: 1 } } },
  pilot:         { name: "Pilot",         color: "#38bdf8", avatar: "assets/role_pilot.jpg",         passive: "First Move each turn is FREE.", sig: { id: "evade", name: "Evade", desc: "Move 1, Draw 1", art: "assets/card_1.jpg", cost: 0, effects: { move: 1, draw: 1 } } },
  tactician:     { name: "Tactician",     color: "#f43f5e", avatar: "assets/role_tactician.jpg",     passive: "1st Threat Clear each turn: +1 Energy.", sig: { id: "sweep", name: "Sweep", desc: "Clear 2 Threat", art: "assets/card_2.jpg", cost: 0, effects: { clear: 2 } } },
  hacker:        { name: "Hacker",        color: "#2dd4bf", avatar: "assets/role_hacker.jpg",        passive: "1/turn: Peek 2 Threats & unlock ANY room (or +1⚡).", sig: { id: "override", name: "Sys Override", desc: "+1 Energy, Move 1", art: "assets/room_6.jpg", cost: 0, effects: { energy: 1, move: 1 } } },
  quartermaster: { name: "Quartermaster", color: "#a78bfa", avatar: "assets/role_quartermaster.jpg", passive: "1/turn: First Market card costs -1⚡ (min 1).", sig: { id: "requisition", name: "Requisition", desc: "+2 Energy", art: "assets/card_0.jpg", cost: 0, effects: { energy: 2 } } },
  smuggler:      { name: "Smuggler",      color: "#fb923c", avatar: "assets/card_bm_syphon.jpg",     passive: "Black Market -1⚡; 1/turn: +1⚡ (+2⚡ in 1+ Threat).", sig: { id: "contraband_run", name: "Blackout Run", desc: "+1 Energy, Draw 1", art: "assets/card_bm_syphon.jpg", cost: 0, effects: { energy: 1, draw: 1 } } },
  navigator:     { name: "Navigator",     color: "#60a5fa", avatar: "assets/room_9.jpg",           passive: "1/turn: Free Swap with an adjacent room.", sig: { id: "vector_shift", name: "Vector Shift", desc: "Move 1, then +1 Swap", art: "assets/room_10.jpg", cost: 0, effects: { move: 1, pendingSwap: 1 } } },
  archivist:     { name: "Archivist",     color: "#c084fc", avatar: "assets/role_hacker.jpg",      passive: "1/turn: Draw 1 (+1⚡ if Discard 4+).", sig: { id: "analysis", name: "Analysis", desc: "Draw 2", art: "assets/card_overclock.jpg", cost: 0, effects: { draw: 2 } } },
  chrono:        { name: "Chrono-Ops",    color: "#818cf8", avatar: "assets/role_pilot.jpg",       passive: "1/turn: Bury top Threat to bottom.", sig: { id: "time_slip", name: "Time Slip", desc: "Move 1, Draw 1", art: "assets/card_warprelay.jpg", cost: 0, effects: { move: 1, draw: 1 } } },
  containment:   { name: "Containment",   color: "#22d3ee", avatar: "assets/role_engineer.jpg",    passive: "Your current room has +1 Overload Limit.", sig: { id: "stasis_foam", name: "Stasis Foam", desc: "+1 Shield, Clear 1", art: "assets/card_bulkhead.jpg", cost: 0, effects: { shield: 1, clear: 1 } } }
};

const SVG_ICONS = {
  shield: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2L4 5v6c0 5.5 3.4 10.3 8 11.9 4.6-1.6 8-6.4 8-11.9V5l-8-3z"/></svg>`,
  egg: `<svg class="svg-ico" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.5 2 5 8.5 5 14a7 7 0 0 0 14 0c0-5.5-3.5-12-7-12zm-2 10a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/></svg>`,
  lock: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>`,
  data: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="4" y="4" width="16" height="16" rx="2"/><circle cx="12" cy="12" r="3"/></svg>`,
  breached: `<svg class="svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 2L2 20h20L12 2z"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="17" r="1" fill="currentColor"/></svg>`
};

let sfxEnabled = true;
let tipsEnabled = true;
try {
  if (localStorage.getItem("sector9_sfx") === "0") sfxEnabled = false;
  if (localStorage.getItem("sector9_tips") === "0") tipsEnabled = false;
} catch (_) {}
let _audioCtx = null;
function playSfx(kind) {
  if (!sfxEnabled) return;
  try {
    if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = _audioCtx;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    const now = ctx.currentTime;
    if (kind === "click") {
      o.type = "sine"; o.frequency.setValueAtTime(520, now); o.frequency.exponentialRampToValueAtTime(760, now + 0.06);
      g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      o.start(now); o.stop(now + 0.07);
    } else if (kind === "buy") {
      o.type = "triangle"; o.frequency.setValueAtTime(440, now); o.frequency.setValueAtTime(660, now + 0.06);
      g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      o.start(now); o.stop(now + 0.14);
    } else if (kind === "overload") {
      o.type = "sawtooth"; o.frequency.setValueAtTime(180, now); o.frequency.linearRampToValueAtTime(95, now + 0.25);
      g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      o.start(now); o.stop(now + 0.26);
    } else if (kind === "act2") {
      o.type = "square"; o.frequency.setValueAtTime(320, now); o.frequency.setValueAtTime(480, now + 0.1); o.frequency.setValueAtTime(640, now + 0.2);
      g.gain.setValueAtTime(0.07, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
      o.start(now); o.stop(now + 0.35);
    } else if (kind === "clear") {
      o.type = "sine"; o.frequency.setValueAtTime(600, now); o.frequency.exponentialRampToValueAtTime(880, now + 0.08);
      g.gain.setValueAtTime(0.07, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
      o.start(now); o.stop(now + 0.11);
    } else if (kind === "shield") {
      o.type = "triangle"; o.frequency.setValueAtTime(350, now); o.frequency.setValueAtTime(525, now + 0.05);
      g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      o.start(now); o.stop(now + 0.14);
    } else if (kind === "victory") {
      o.type = "triangle"; o.frequency.setValueAtTime(523, now); o.frequency.setValueAtTime(659, now + 0.1); o.frequency.setValueAtTime(784, now + 0.2); o.frequency.setValueAtTime(1046, now + 0.3);
      g.gain.setValueAtTime(0.09, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      o.start(now); o.stop(now + 0.55);
    } else if (kind === "defeat") {
      o.type = "sawtooth"; o.frequency.setValueAtTime(220, now); o.frequency.linearRampToValueAtTime(90, now + 0.45);
      g.gain.setValueAtTime(0.08, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      o.start(now); o.stop(now + 0.48);
    }
  } catch (_) {}
}

let musicEnabled = false;
let _musicTimer = null;
let _musicStep = 0;
function stopAmbientMusic() {
  if (_musicTimer) { clearInterval(_musicTimer); _musicTimer = null; }
}
function startAmbientMusic() {
  stopAmbientMusic();
  if (!musicEnabled) return;
  const playPulse = () => {
    if (!musicEnabled) return;
    try {
      if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      if (_audioCtx.state === "suspended") _audioCtx.resume();
      const ctx = _audioCtx;
      const now = ctx.currentTime;
      const isAct2 = G && G.act === 2;
      const notes = isAct2 ? [110, 130.81, 146.83, 103.83] : [98, 110, 146.83, 130.81];
      const freq = notes[_musicStep % notes.length];
      _musicStep += 1;

      const osc = ctx.createOscillator();
      const sub = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = isAct2 ? "sawtooth" : "sine";
      sub.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      sub.frequency.setValueAtTime(freq * 0.5, now);

      filter.type = "lowpass";
      filter.frequency.setValueAtTime(isAct2 ? 420 : 280, now);

      const dur = isAct2 ? 0.9 : 1.7;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(isAct2 ? 0.032 : 0.025, now + 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(filter);
      sub.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now); sub.start(now);
      osc.stop(now + dur + 0.05); sub.stop(now + dur + 0.05);
    } catch (_) {}
  };
  playPulse();
  _musicTimer = setInterval(playPulse, (G && G.act === 2) ? 950 : 1800);
}

const ROOM_TEMPLATES = [
  { id: "bridge", name: "Bridge", art: "assets/room_0.jpg", rule: "Starting Room." },
  { id: "reactor", name: "Reactor Core", art: "assets/room_1.jpg", rule: "+2 Collapse | 2+: Brownout/Pulse" },
  { id: "medbay", name: "Medbay", art: "assets/room_2.jpg", rule: "1/turn: 1⚡ → Clear 1", action: "medbay" },
  { id: "hangar", name: "Hangar", art: "assets/room_3.jpg", rule: "Launch Bay." },
  { id: "armory", name: "Armory", art: "assets/room_4.jpg", rule: "Clear cards -1⚡." },
  { id: "hydroponics", name: "Hydroponics", art: "assets/room_5.jpg", rule: "1⚡ → Draw 1 (2+: -1 card)", action: "hydro" },
  { id: "comms", name: "Comms", art: "assets/room_6.jpg", rule: "1/turn: Peek top Threat.", action: "comms" },
  { id: "lab", name: "Lab", art: "assets/room_7.jpg", rule: "1/turn: 1⚡ Trash | 2⚡ Upgrade.", action: "lab" },
  { id: "cargo", name: "Cargo Bay", art: "assets/room_8.jpg", rule: "1/turn: +1⚡ (ally or Solo).", action: "cargo" },
  { id: "airlock", name: "Airlock", art: "assets/room_9.jpg", rule: "2 Moves → Jump to edge.", action: "airlock" },
  { id: "engines", name: "Engines", art: "assets/room_10.jpg", rule: "1/turn: 2⚡ → Swap room.", action: "engines" },
  { id: "cryo", name: "Cryo Bay", art: "assets/room_11.jpg", rule: "Neighbors Overload at 4." },
  { id: "tele_a", name: "Teleporter A", art: "assets/room_12.jpg", rule: "1/turn: 1 Move → Teleporter B.", action: "tele_a" },
  { id: "tele_b", name: "Teleporter B", art: "assets/room_13.jpg", rule: "1/turn: 1 Move → Teleporter A.", action: "tele_b" },
  { id: "transit", name: "Hyper-Tube", art: "assets/room_14.jpg", rule: "+1 Move on entry (1/turn)." },
  // 6 Rotating Pool Rooms
  { id: "shield_array", name: "Shield Array", art: "assets/room_shield_array.jpg", rule: "1/turn: 1⚡ → +1 Shield here.", action: "shield_array" },
  { id: "turret_bay", name: "Turret Bay", art: "assets/room_turret_bay.jpg", rule: "1/turn: 1⚡ → Clear 1 in neighbor.", action: "turret_bay" },
  { id: "sensor_hub", name: "Sensor Hub", art: "assets/room_6.jpg", rule: "1/turn: 1⚡ → Unlock 1 neighbor.", action: "sensor_hub" },
  { id: "foundry", name: "Scrap Foundry", art: "assets/room_10.jpg", rule: "Buy Market card here: +1 Move." },
  { id: "aux_gen", name: "Aux Generator", art: "assets/room_1.jpg", rule: "1/turn: +1⚡ (if 0 Threat here).", action: "aux_gen" },
  { id: "obs_deck", name: "Obs Deck", art: "assets/room_0.jpg", rule: "1/turn: +1 Move (if 0 Threat).", action: "obs_deck" },
  { id: "coolant_loop", name: "Coolant Loop", art: "assets/room_11.jpg", rule: "1/turn: 1⚡ → Cool Reactor (-1).", action: "coolant_loop" },
  { id: "data_vault", name: "Data Vault", art: "assets/room_7.jpg", rule: "1/turn: 2⚡ → Draw 2 cards.", action: "data_vault" },
  { id: "bulkhead_relay", name: "Bulkhead Relay", art: "assets/room_9.jpg", rule: "1/turn: 1⚡ → +1 Shield in neighbor.", action: "bulkhead_relay" }
];

const MARKET_CARDS = [
  ...Array(3).fill(null).map(() => ({ name: "Plasma Cutter", cost: 3, isClear: true, desc: "Clear 2 Threat", art: "assets/card_plasma.jpg", effects: { clear: 2 } })),
  ...Array(3).fill(null).map(() => ({ name: "Solar Capacitor", cost: 3, desc: "+2 Energy", art: "assets/card_solar.jpg", effects: { energy: 2 } })),
  ...Array(3).fill(null).map(() => ({ name: "Mag-Boots", cost: 2, desc: "Move 2 rooms", art: "assets/card_magboots.jpg", effects: { move: 2 } })),
  ...Array(2).fill(null).map(() => ({ name: "Auto-Turret", cost: 4, isClear: true, desc: "Clear 2 Threat, +1 Shield", art: "assets/card_turret.jpg", effects: { clear: 2, shield: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Bulkhead Seal", cost: 3, desc: "Place 2 Shields", art: "assets/card_bulkhead.jpg", effects: { shield: 2 } })),
  ...Array(3).fill(null).map(() => ({ name: "Docking Thruster", cost: 3, desc: "Swap room + Draw 1", art: "assets/card_docking.jpg", effects: { swap: 1, draw: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Nano-Repair", cost: 4, isClear: true, desc: "Clear 2, +1 Energy", art: "assets/card_nano.jpg", effects: { clear: 2, energy: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Overclock", cost: 5, desc: "Draw 2, +1 Energy", art: "assets/card_overclock.jpg", effects: { draw: 2, energy: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Warp Relay", cost: 5, desc: "Move 4 rooms", art: "assets/card_warprelay.jpg", effects: { move: 4 } })),
  ...Array(2).fill(null).map(() => ({ name: "Fusion Core", cost: 6, isClear: true, desc: "+3 Energy, Clear 1", art: "assets/card_fusion.jpg", effects: { energy: 3, clear: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Core Stabilizer", exhaust: true, cost: 5, isClear: true, desc: "-1 Collapse, Clear 1 (Exhausts!)", art: "assets/card_stabilizer.jpg", effects: { reduceCollapse: 1, clear: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Scrapper", cost: 3, desc: "Draw 1, Trash 1 Starter", art: "assets/card_scrapper.jpg", effects: { draw: 1, trashStarter: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Hull Reinforcer", cost: 4, desc: "Repair Fragile + 1 Shield", art: "assets/card_reinforcer.jpg", effects: { repairFragile: 1, shield: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Patch Drone", cost: 4, isClear: true, desc: "Clear 1 here + 1 in neighbor", art: "assets/card_drone.jpg", effects: { clear: 1, splashClear: 1 } })),
  // One-Shot Exhaust Super Cards
  { name: "Orbital Drop", exhaust: true, cost: 4, desc: "+3 Shields here (Exhausts!)", art: "assets/card_orbital.jpg", effects: { shield: 3 } },
  { name: "Hyper-Drive", exhaust: true, cost: 4, desc: "Move 5, +1 Swap (Exhausts!)", art: "assets/card_hyperdrive.jpg", effects: { move: 5, swap: 1 } },
  // Black Market (High power + Risk!)
  { name: "Smuggler's Rig", blackMarket: true, cost: 2, desc: "+2 Energy, next buy → TOP of draw pile — +1 Threat here!", art: "assets/card_rig.jpg", effects: { energy: 2, topDeckNextBuy: 1, selfThreat: 1 } },
  { name: "Overload Syphon", blackMarket: true, cost: 3, desc: "+3 Energy, Draw 1 — +1 Threat here!", art: "assets/card_bm_syphon.jpg", effects: { energy: 3, draw: 1, selfThreat: 1 } },
  { name: "Volatile Laser", blackMarket: true, cost: 3, isClear: true, desc: "Clear 3 — +1 Threat to neighbor!", art: "assets/card_bm_laser.jpg", effects: { clear: 3, neighborThreat: 1 } },
  { name: "Jury-Rigged Jump", blackMarket: true, cost: 2, desc: "Move 3, +1 Swap — +1 Threat here!", art: "assets/card_bm_jump.jpg", effects: { move: 3, swap: 1, selfThreat: 1 } },
  { name: "Neural Override", blackMarket: true, cost: 2, desc: "Draw 2, +1 Energy — +1 Threat here!", art: "assets/card_neural.jpg", effects: { draw: 2, energy: 1, selfThreat: 1 } },
  { name: "Emergency Beacon", blackMarket: true, exhaust: true, cost: 4, desc: "Jump to ally (or +2 Move) — +1 Collapse (Exhausts!)", art: "assets/card_beacon.jpg", effects: { jumpToAlly: 1, addCollapse: 1 } },
  { name: "Void Capacitor", blackMarket: true, exhaust: true, cost: 5, desc: "+4 Energy — +1 Collapse (Exhausts!)", art: "assets/card_bm_void.jpg", effects: { energy: 4, addCollapse: 1 } },
  // Synergy / Build-Around Cards
  ...Array(2).fill(null).map(() => ({ name: "Aegis Pulse", cost: 3, isClear: true, desc: "Clear Threat = ⛨ Shields here (min 1)", art: "assets/card_aegispulse.jpg", effects: { shieldBash: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Hazard Pay", cost: 3, desc: "+1⚡ per Threat here (min 1)", art: "assets/card_hazardpay.jpg", effects: { hazardPay: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Void Echo", cost: 3, desc: "Draw 1, +1⚡ (+1⚡ if card Exhausted)", art: "assets/card_voidecho.jpg", effects: { draw: 1, energy: 1, exhaustBonus: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Momentum Strike", cost: 3, isClear: true, desc: "Clear 1 (Clear 3 if Moved 2+ this turn)", art: "assets/card_momentum.jpg", effects: { momentumStrike: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Field Upgrade", cost: 3, desc: "Upgrade 1 card in hand, +1⚡", art: "assets/card_fieldupgrade.jpg", effects: { energy: 1, upgradeInHand: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Salvage Protocol", cost: 4, desc: "Draw 2 (+1⛨ if Discard 5+)", art: "assets/card_salvage.jpg", effects: { draw: 2, discardShield: 1 } })),
  // Additional Horizontal Market Cards
  ...Array(2).fill(null).map(() => ({ name: "Phase Step", cost: 2, desc: "Move 1, +1 Swap", art: "assets/card_docking.jpg", effects: { move: 1, swap: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Purge Wave", cost: 5, isClear: true, desc: "Clear 3 Threat", art: "assets/card_plasma.jpg", effects: { clear: 3 } })),
  ...Array(2).fill(null).map(() => ({ name: "Energy Relay", cost: 4, desc: "+1⚡, Draw 1, +1⛨ Shield", art: "assets/card_solar.jpg", effects: { energy: 1, draw: 1, shield: 1 } })),
  ...Array(2).fill(null).map(() => ({ name: "Quantum Shift", cost: 4, desc: "+2 Swap, +1⚡ Energy", art: "assets/card_warprelay.jpg", effects: { swap: 2, energy: 1 } })),
  { name: "Reactor Siphon", blackMarket: true, cost: 2, desc: "+3⚡ Energy — +1 Threat here!", art: "assets/card_hazardpay.jpg", effects: { energy: 3, selfThreat: 1 } }
];

const FACTIONS = {
  hive:  { name: "★☆☆☆☆ Neural Hive Mind", art: "assets/card_5.jpg", threatTerm: "Corruption", rule: "Entering any 2+ Corruption room discards 1 card from your hand.", intro: "Your space station has been infiltrated by a <strong>Neural Hive Mind</strong>. Psychic Corruption is spreading—watch your movement into infected rooms!", defeat: "The <strong>Neural Hive Mind</strong> overwhelmed Sector Nine! Corruption consumed the station before the crew could escape." },
  solar: { name: "★★☆☆☆ Solar Flare", art: "assets/faction_solar.jpg", threatTerm: "Radiation", rule: "Starting your turn in an unshielded 2+ Radiation room discards 1 card.", intro: "A massive <strong>Solar Flare</strong> is bombarding the station with lethal Radiation! Use Shields and avoid starting turns in unshielded 2+ Radiation rooms.", defeat: "The <strong>Solar Flare</strong> fried Sector Nine's hull! Radiation overwhelmed the station before the crew could escape." },
  aegis: { name: "★★★☆☆ A.E.G.I.S. AI", art: "assets/faction_aegis.jpg", threatTerm: "System Breach", rule: "Starts with 1 Locked room. Breach hitting a 2-Breach room Locks it (+1 Move to enter; 1 Clear unlocks).", intro: "The station's AI, <strong>A.E.G.I.S.</strong>, has gone rogue! It is locking down corridors and triggering System Breaches across the decks.", defeat: "<strong>A.E.G.I.S. AI</strong> locked down and destroyed Sector Nine before the crew could escape!" },
  parasite: { name: "★★★☆☆ The Parasite", art: "assets/faction_parasite.jpg", threatTerm: "Spores", rule: "Clearing Spores spreads +1 Spores to a random unshielded neighbor! (Shields block spread.)", intro: "A fungal <strong>Parasite</strong> has infested Sector Nine! Clearing Spores scatters them to unshielded neighbors—use Shields as firebreaks!", defeat: "<strong>The Parasite</strong> overtook Sector Nine's life support before the crew could escape!" },
  alien: { name: "★★★★☆ Alien Swarm", art: "assets/card_4.jpg", threatTerm: "Infestation", rule: "Starts with 1 Egg. Overloads leave an Egg. Infestation hitting an Egg room Hatches (+1 Infestation to a neighbor)! Egg rooms Overload at 2.", intro: "A <strong>Xenomorph Alien Swarm</strong> has breached the hull! An Egg has already been spotted—keep Infestation away from Egg rooms before they hatch!", defeat: "The <strong>Alien Swarm</strong> overran Sector Nine! The station collapsed under the Infestation before the crew could escape." },
  quantum: { name: "★★★★☆ Quantum Anomaly", art: "assets/faction_quantum.jpg", threatTerm: "Distortion", rule: "2 rooms are 🔗 Entangled: Distortion hitting one also hits its partner!", intro: "A <strong>Quantum Anomaly</strong> has entangled Sector Nine! Two rooms are <strong>🔗 Entangled</strong>—Distortion hitting one mirrors into its partner.", defeat: "The <strong>Quantum Anomaly</strong> tore Sector Nine's spacetime apart before the crew could escape!" },
  stalker: { name: "★★★★★ The Stalker", art: "assets/boss_stalker.jpg", threatTerm: "Predation", rule: "Acts as a 4th player once per round: stalks 2 rooms toward the nearest player and deals +1 Collapse if it catches you (max 1/round). Spend 1 Clear in its room to push it back.", intro: "A relentless <strong>Apex Stalker</strong> is hunting the crew! It takes its own turn at the end of every round, stalking 2 rooms toward the nearest player—use Clear to repel it or Shift rooms to dodge!", defeat: "<strong>The Stalker</strong> hunted down the crew and tore Sector Nine apart!" },
  leviathan: { name: "★★★★★★ The Void Leviathan", art: "assets/faction_leviathan.jpg", threatTerm: "Entropy", rule: "Every round, strips 1 Shield (or hits Reactor Core if none). Overloads force the active player to discard 1 card!", intro: "An ancient <strong>Void Leviathan</strong> is crushing Sector Nine! It devours Shields every round—or strikes Reactor Core if none remain.", defeat: "<strong>The Void Leviathan</strong> crushed Sector Nine into the void!" }
};

const AGENDAS = [
  { id: "contraband", name: "Contraband", desc: "Buy 1 Black Market card.", target: 1 },
  { id: "responder", name: "First Responder", desc: "Clear 5 Threat/Eggs/Locks.", target: 5 },
  { id: "fortifier", name: "Fortifier", desc: "Place 4 Shields.", target: 4 },
  { id: "explorer", name: "Explorer", desc: "Visit 6 different rooms.", target: 6 }
];

// Networking state
let net = {
  mode: "none", // "host" | "client" | "local"
  peer: null,
  conns: [],
  hostConn: null,
  myPeerId: "local",
  lobbyCode: "",
  lobbyPlayers: []
};

let G = null; // Authoritative GameState
let undoStack = [];

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function upgradeCardObj(card) {
  if (!card || card.upgraded) return false;
  card.upgraded = true;
  card.name = `${card.name}+`;
  card.effects = { ...(card.effects || {}) };
  const keys = [
    ["clear", "Clear"],
    ["energy", "⚡ Energy"],
    ["move", "Move"],
    ["shield", "⛨ Shield"],
    ["swap", "Swap"],
    ["draw", "Draw"]
  ];
  let boosted = null;
  for (const [k, label] of keys) {
    if (card.effects[k]) {
      card.effects[k] += 1;
      boosted = label;
      break;
    }
  }
  if (!boosted) {
    card.effects.energy = (card.effects.energy || 0) + 1;
    boosted = "⚡ Energy";
  }
  card.desc = `${card.desc} (★ +1 ${boosted})`;
  return true;
}

const SHIP_MODULES = [
  { id: "nanite_recycler", name: "Nanite Recycler", desc: "2nd Threat Clear each turn grants +1 Shield here." },
  { id: "kinetic_cap", name: "Kinetic Capacitor", desc: "1st Move each turn grants +1⚡ Energy." },
  { id: "overcharge_coil", name: "Overcharge Coil", desc: "Playing an Exhaust card draws 1 card." },
  { id: "aegis_grid", name: "Aegis Matrix", desc: "Start each turn with +1 Shield in your room." },
  { id: "bm_tuner", name: "Smuggler Tuner", desc: "Black Market cards cost -1⚡ (min 1)." },
  { id: "telemetry_hub", name: "Telemetry Hub", desc: "Gain +1⚡ Energy at the start of every turn." },
  { id: "hazard_scrubber", name: "Hazard Scrubber", desc: "Start turn in 2+ Threat: +1 free Clear." },
  { id: "warp_coil", name: "Warp Coil", desc: "1st Room Swap each turn draws 1 card." },
  { id: "shield_cap", name: "Shield Capacitor", desc: "Placing 2+ Shields in a turn grants +1⚡." },
  { id: "med_stim", name: "Med-Stim Injector", desc: "1st Trash or Upgrade each turn grants +1⚡." }
];

function hasModule(state, id) {
  return (state.modules || []).some(m => m.id === id);
}

function makeStarterDeck(roleKey) {
  const power = () => ({ name: "Power Cell", starter: true, desc: "+1 Energy", art: "assets/card_0.jpg", effects: { energy: 1 } });
  const patch = () => ({ name: "Patch Kit", starter: true, desc: "Clear 1 Threat", art: "assets/card_2.jpg", effects: { clear: 1 } });
  const thrust = () => ({ name: "Thruster", starter: true, desc: "Move 1 room", art: "assets/card_1.jpg", effects: { move: 1 } });
  const shield = () => ({ name: "Deflector", starter: true, desc: "Place 1 Shield", art: "assets/card_3.jpg", effects: { shield: 1 } });
  const shift = () => ({ name: "Micro-Shift", starter: true, desc: "+1 Swap", art: "assets/card_docking.jpg", effects: { swap: 1 } });

  const roleExtras = {
    engineer: [shield(), power()],
    medic: [patch(), thrust()],
    pilot: [thrust(), thrust()],
    tactician: [patch(), patch()],
    hacker: [power(), thrust()],
    quartermaster: [power(), power()],
    smuggler: [power(), thrust()],
    navigator: [thrust(), shift()],
    archivist: [power(), patch()],
    chrono: [thrust(), power()],
    containment: [shield(), patch()]
  };

  const deck = [
    power(), power(), power(),
    patch(), patch(),
    thrust(),
    shield(),
    ...(roleExtras[roleKey] || [power(), thrust()]),
    { ...ROLES[roleKey].sig }
  ];
  return shuffle(deck);
}

function generateStationCells() {
  // 6x4 grid (24 cells). Pick from varied 15-room layouts or random walk!
  const presets = [
    // L-Shape Wing (15 rooms)
    [0, 6, 12, 18, 19, 20, 21, 22, 13, 14, 7, 1, 2, 8, 15],
    // Compact 5x3 (15 rooms)
    [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16],
    // Twin Wings / Cross (15 rooms)
    [2, 3, 7, 8, 9, 10, 11, 13, 14, 15, 16, 17, 19, 20, 21],
    // U-Ring Station (15 rooms)
    [0, 1, 4, 5, 6, 7, 10, 11, 12, 13, 14, 15, 16, 17, 20],
    // S-Corridor (15 rooms)
    [0, 1, 2, 3, 8, 9, 10, 11, 15, 16, 17, 20, 21, 22, 23]
  ];
  if (Math.random() < 0.65) {
    return presets[Math.floor(Math.random() * presets.length)];
  }
  const start = 8 + Math.floor(Math.random() * 2);
  const chosen = [start];
  const set = new Set(chosen);
  while (chosen.length < 15) {
    const frontier = [];
    for (const c of chosen) {
      const r = Math.floor(c / 6), col = c % 6;
      if (r > 0) frontier.push((r - 1) * 6 + col);
      if (r < 3) frontier.push((r + 1) * 6 + col);
      if (col > 0) frontier.push(r * 6 + (col - 1));
      if (col < 5) frontier.push(r * 6 + (col + 1));
    }
    const avail = frontier.filter(x => !set.has(x));
    const pick = avail[Math.floor(Math.random() * avail.length)];
    chosen.push(pick);
    set.add(pick);
  }
  return chosen;
}

function selectMatchRooms() {
  const core = ROOM_TEMPLATES.filter(r => r.id === "bridge" || r.id === "reactor");
  const pool = shuffle(ROOM_TEMPLATES.filter(r => r.id !== "bridge" && r.id !== "reactor" && r.id !== "tele_a" && r.id !== "tele_b"));
  const includeTele = Math.random() < 0.65;
  const picked = includeTele
    ? [...ROOM_TEMPLATES.filter(r => r.id === "tele_a" || r.id === "tele_b"), ...pool.slice(0, 11)]
    : pool.slice(0, 13);
  return shuffle([...core, ...picked]);
}

function createInitialGameState(playersInfo, factionKey, advLevel = 1, gameMode = "standard", mutators = [], tacticalSolo = false) {
  const cells = generateStationCells();
  const rooms = selectMatchRooms().map((r, idx) => ({
    ...r,
    gridIdx: idx,
    cellIdx: cells[idx],
    threat: 0,
    shields: 0,
    egg: false,
    locked: false,
    dataToken: false,
    overloadedOnce: false,
    breached: false,
    fragile: false,
    hauntAnchor: false
  }));

  const bridgeIdx = rooms.findIndex(r => r.id === "bridge");
  const roleKeys = Object.keys(ROLES);

  const pCount = playersInfo.length;
  const handSize = 5;
  const agendaPool = shuffle(AGENDAS);

  const players = playersInfo.map((p, idx) => {
    const role = p.role || roleKeys[idx % roleKeys.length];
    const deck = makeStarterDeck(role);
    const hand = deck.splice(0, handSize);
    return {
      idx,
      peerId: p.peerId,
      clientToken: p.clientToken || null,
      disconnected: false,
      name: p.name || `Player ${idx + 1}`,
      role,
      roomIdx: bridgeIdx,
      deck,
      hand,
      discard: [],
      keycards: [],
      keysFound: [],
      dataCollected: 0,
      escaped: false,
      escapeMethod: null,
      agenda: pCount >= 2 ? { ...agendaPool[idx % agendaPool.length], progress: 0 } : null,
      agendaDone: false,
      agendaPendingChoice: false,
      permMoveBonus: 0,
      permCycle: 0,
      visitedRooms: [bridgeIdx]
    };
  });

  // Build Threat Deck: 15 active Room cards + 4 Drift + 3 Shear + 2 Surge + 2 Fracture + 1 Lockdown (27 cards)
  const roomThreats = shuffle(rooms.map(r => ({ type: "room", roomId: r.id, name: r.name })));
  const drifts = Array(4).fill(null).map(() => ({ type: "drift", name: "Low-Pressure Drift" }));
  const shears = Array(3).fill(null).map(() => ({ type: "shear", name: "Hull Shear" }));
  const surges = Array(2).fill(null).map(() => ({ type: "surge", name: "Cascade Surge" }));
  const fractures = Array(2).fill(null).map(() => ({ type: "fracture", name: "Structural Fracture" }));
  const lockdowns = Array(1).fill(null).map(() => ({ type: "lockdown", name: "Corridor Lockdown" }));
  const threatDeck = shuffle([...roomThreats, ...drifts, ...shears, ...surges, ...fractures, ...lockdowns]);

  const extraBM = mutators.includes("blackout_market")
    ? MARKET_CARDS.filter(c => c.blackMarket).slice(0, 3).map(c => ({ ...c }))
    : [];
  const marketDeck = shuffle([...MARKET_CARDS, ...extraBM]);
  const market = marketDeck.splice(0, 6);

  const maxCollapse = pCount === 1 ? 7 : (pCount === 2 ? 7 : (pCount === 4 ? 11 : 9));
  const act2Trigger = pCount === 1 ? 3 : (pCount === 2 ? 2 : (pCount === 4 ? 4 : 3));

  const state = {
    matchId: Math.random().toString(36).slice(2),
    started: true,
    act: 1,
    round: 1,
    turnIndex: 0,
    tacticalSolo,
    mutators,
    modules: [],
    pendingModuleDraft: mutators.includes("blitz_start") ? shuffle(SHIP_MODULES).slice(0, 3) : null,
    collapse: 0,
    maxCollapse,
    act2Trigger,
    handSize,
    advLevel,
    gameMode,
    faction: factionKey,
    bossRoomIdx: null,
    routes: {},
    winner: null,
    rooms,
    players,
    marketDeck,
    market,
    threatDeck,
    threatDiscard: [],
    boardEvents: [],
    hotDeckCount: 0,
    hotDeckNames: [],
    blastDoors: [],
    brownoutIds: [],
    lastMovedRooms: [],
    eventSeq: 0,
    overloadSeq: 0,
    stasisUsed: false,
    exhaustedCount: 0,
    skipThreatThisTurn: false,
    sealedRoomIdx: null,
    lastHint: "",
    turnPool: { energy: mutators.includes("overcharged") ? 1 : 0, move: 0, clear: 0, shield: 0, swap: 0, passiveUsed: false, clearedThisTurn: 0, movedThisTurn: 0, qmDiscountUsed: false, kineticUsed: false, roomUsed: false, firstMoveFree: true, assistUsed: false, airlockJump: false, transitUsed: false },
    log: [{ text: "Mission started! Survive Act 1 together.", cls: "" }]
  };
  _activeState = state;

  // Faction starting presence
  const nonBridge = state.rooms.filter(r => r.id !== "bridge");
  if (factionKey === "alien" && nonBridge.length > 0) {
    const eggCands = nonBridge.filter(r => r.id !== "reactor");
    const nest = eggCands[Math.floor(Math.random() * eggCands.length)];
    nest.egg = true;
    addLog(state, `Alien Swarm: A Xenomorph Egg spawned in ${nest.name}!`, "threat");
  } else if (factionKey === "aegis" && nonBridge.length > 0) {
    const lockRm = nonBridge[Math.floor(Math.random() * nonBridge.length)];
    lockRm.locked = true;
    addLog(state, `A.E.G.I.S. AI: ${lockRm.name} is Locked down!`, "threat");
  } else if (factionKey === "quantum" && nonBridge.length >= 2) {
    const pair = shuffle(nonBridge).slice(0, 2);
    pair[0].entangled = true;
    pair[1].entangled = true;
    addLog(state, `🔗 Quantum Anomaly: ${pair[0].name} & ${pair[1].name} are Entangled!`, "threat");
  } else if (factionKey === "stalker") {
    const br = Math.floor(state.rooms[bridgeIdx].cellIdx / 6), bc = state.rooms[bridgeIdx].cellIdx % 6;
    const furthest = [...nonBridge].sort((a, b) => {
      const da = Math.abs(Math.floor(a.cellIdx / 6) - br) + Math.abs((a.cellIdx % 6) - bc);
      const db = Math.abs(Math.floor(b.cellIdx / 6) - br) + Math.abs((b.cellIdx % 6) - bc);
      return db - da;
    })[0];
    if (furthest) {
      state.bossRoomIdx = furthest.gridIdx;
      state.bossOriginIdx = furthest.gridIdx;
      addLog(state, `The Stalker emerged in ${furthest.name}!`, "threat");
    }
  }

  // Calm initial threats scaled by player count (5 for 1-2P, 6 for 3P, 7 for 4P) + Lv4 extra threat
  const initCount = (pCount <= 2 ? 5 : (pCount === 4 ? 7 : 6)) + (advLevel >= 4 ? 1 : 0);
  const setupPool = nonBridge.filter(r => !r.egg);
  const setupRooms = shuffle(setupPool).slice(0, initCount);
  for (const sr of setupRooms) {
    sr.threat = 1;
    addLog(state, `Initial ${tTerm(state)} detected in ${sr.name}.`, "threat");
  }
  if (advLevel >= 4 && nonBridge.length > 0) {
    const fragRm = nonBridge[Math.floor(Math.random() * nonBridge.length)];
    fragRm.fragile = true;
    addLog(state, `Lv4 Volatile Hull: ${fragRm.name} starts Fragile (💥2)!`, "threat");
  }
  if (advLevel >= 5) {
    const reactor = state.rooms.find(r => r.id === "reactor");
    if (reactor) {
      reactor.threat = Math.max(reactor.threat, 1);
      addLog(state, `Lv5 Blackout Protocol: Reactor Core starts at 1 ${tTerm(state)}!`, "threat");
    }
    const pairs = [];
    for (let i = 0; i < state.rooms.length; i++) {
      for (const n of getNeighbors(i)) {
        if (i < n) pairs.push(doorKey(state.rooms[i].cellIdx, state.rooms[n].cellIdx));
      }
    }
    for (const dk of shuffle(pairs).slice(0, 2)) {
      state.blastDoors.push(dk);
    }
    addLog(state, `Lv5 Blackout Protocol: 2 Blast Doors slammed shut!`, "threat");
  }
  if (advLevel >= 6 && nonBridge.length > 0) {
    const ovRm = nonBridge[Math.floor(Math.random() * nonBridge.length)];
    ovRm.overloadedOnce = true;
    addLog(state, `Lv6 Nightmare Protocol: ${ovRm.name} starts ⚠1x Overloaded Once!`, "threat");
  }
  if (mutators.includes("volatile_core")) {
    const reactor = state.rooms.find(r => r.id === "reactor");
    if (reactor) {
      reactor.threat = Math.max(reactor.threat, 1);
      addLog(state, `☢️ Mutator — Volatile Core: Reactor Core starts at 1 ${tTerm(state)}!`, "threat");
    }
  }
  if (mutators.includes("double_surge") && nonBridge.length > 0) {
    const pick = nonBridge[Math.floor(Math.random() * nonBridge.length)];
    addThreatToRoom(state, pick.gridIdx, new Set());
    addLog(state, `☣️ Mutator — Double Surge: Extra ${tTerm(state)} in ${pick.name}!`, "threat");
  }
  if (mutators.includes("blast_lock")) {
    const pairs = [];
    for (let i = 0; i < state.rooms.length; i++) {
      for (const n of getNeighbors(i)) {
        if (i < n) {
          const dk = doorKey(state.rooms[i].cellIdx, state.rooms[n].cellIdx);
          if (!state.blastDoors.includes(dk)) pairs.push(dk);
        }
      }
    }
    for (const dk of shuffle(pairs).slice(0, 2)) state.blastDoors.push(dk);
    addLog(state, `🚧 Mutator — Lockdown: 2 Blast Doors slammed shut!`, "threat");
  }
  state.boardEvents = [];
  return state;
}

function areCellsAdjacent(c1, c2) {
  const r1 = Math.floor(c1 / 6), col1 = c1 % 6;
  const r2 = Math.floor(c2 / 6), col2 = c2 % 6;
  return (Math.abs(r1 - r2) + Math.abs(col1 - col2)) === 1;
}

function getNeighbors(roomIdx) {
  const c1 = stateCell(roomIdx);
  const res = [];
  for (let i = 0; i < G_roomsRef().length; i++) {
    if (i !== roomIdx && areCellsAdjacent(c1, G_roomsRef()[i].cellIdx)) res.push(i);
  }
  return res;
}

function stateCell(roomIdx) { return _activeState.rooms[roomIdx].cellIdx; }
function G_roomsRef() { return _activeState.rooms; }
let _activeState = null;

function isEdgeRoom(roomIdx) {
  return getNeighbors(roomIdx).length <= 2;
}

function isStationConnected(rooms) {
  const visited = new Set([0]);
  const queue = [0];
  while (queue.length > 0) {
    const cur = queue.shift();
    for (let i = 0; i < rooms.length; i++) {
      if (!visited.has(i) && areCellsAdjacent(rooms[cur].cellIdx, rooms[i].cellIdx)) {
        visited.add(i);
        queue.push(i);
      }
    }
  }
  return visited.size === rooms.length;
}

function tTerm(state = G) {
  return state && FACTIONS[state.faction] ? FACTIONS[state.faction].threatTerm : "Threat";
}

function fmtThreat(text, state = G) {
  let out = String(text || "").replace(/Threat/g, tTerm(state));
  if (state && state.faction !== "alien") {
    out = out
      .replace(/ & 0 Eggs/g, "")
      .replace(/0 Eggs & /g, "")
      .replace(/ & 0 Egg rooms/g, " rooms")
      .replace(/, 0 Eggs/g, "");
  }
  return out;
}

function addLog(state, text, cls = "") {
  state.log.unshift({ text: fmtThreat(text, state), cls });
  if (state.log.length > 40) state.log.pop();
}

function getOverloadLimit(state, roomIdx) {
  const room = state.rooms[roomIdx];
  let limit = 3;
  const adjCryo = getNeighbors(roomIdx).some(n => state.rooms[n].id === "cryo" && !state.rooms[n].breached);
  if (adjCryo) limit += 1;
  if (room.egg) limit -= 1;
  if (room.overloadedOnce) limit -= 1;
  if ((state.players || []).some(pl => !pl.escaped && pl.role === "containment" && pl.roomIdx === roomIdx)) limit += 1;
  return Math.max(2, limit);
}

function getCardTooltip(card, state) {
  const lines = [`${card.name} — ${fmtThreat(card.desc, state)}`];
  if (card.blackMarket) lines.push("Black Market: High-power contraband with a hazard penalty.");
  if (card.exhaust) lines.push("One-Shot Exhaust: Removed from the game after 1 use.");
  if (card.starter) lines.push("Starter Card: Can be scrapped permanently in the Lab or via Scrapper.");
  if (card.isClear) lines.push("Clear Card: Costs -1⚡ when bought in Armory (doesn't stack with Quartermaster).");
  const fx = card.effects || {};
  if (fx.repairFragile) lines.push("Repairs 💥2 Fragile back to normal Overload limit (3, or 4 next to Cryo).");
  if (fx.splashClear) lines.push("Also clears 1 Threat, Egg, or Lock in a neighboring room.");
  if (fx.topDeckNextBuy) lines.push("Your next Market buy this turn goes straight to the TOP of your Draw Pile.");
  if (fx.reduceCollapse) lines.push("Reduces Station Collapse by 1.");
  if (fx.jumpToAlly) lines.push("Teleports you to an ally's room (or +2 Move in Solo).");
  return lines.join("\n");
}

function getMarketCardCost(state, player, card) {
  const myRoom = state.rooms[player.roomIdx];
  const inArmory = myRoom && !myRoom.breached && myRoom.id === "armory" && card.isClear;
  const isQM = player.role === "quartermaster" && !state.turnPool.qmDiscountUsed;
  const isSmugglerBM = (player.role === "smuggler" || hasModule(state, "bm_tuner")) && card.blackMarket;
  const discount = (inArmory || isQM || isSmugglerBM) ? 1 : 0; // Room & character discounts do not stack
  return Math.max(1, card.cost - discount);
}

function doorKey(c1, c2) {
  return c1 < c2 ? `${c1}-${c2}` : `${c2}-${c1}`;
}

function hasBlastDoor(state, c1, c2) {
  return (state.blastDoors || []).includes(doorKey(c1, c2));
}

function syncStationEffects(state) {
  const reactor = state.rooms.find(r => r.id === "reactor");
  const reactorHot = reactor && (reactor.breached || reactor.threat >= 2);
  if (reactorHot) {
    if (!state.brownoutIds || state.brownoutIds.length === 0) {
      const actionRooms = shuffle(state.rooms.filter(r => r.action && !r.breached && r.id !== "reactor")).slice(0, 3);
      state.brownoutIds = actionRooms.map(r => r.id);
      if (state.brownoutIds.length > 0) {
        addLog(state, `⚡ REACTOR BROWNOUT: ${actionRooms.map(r => r.name).join(", ")} powers offline until Reactor < 2!`, "threat");
      }
    }
  } else if (state.brownoutIds && state.brownoutIds.length > 0) {
    state.brownoutIds = [];
    addLog(state, "⚡ Reactor stabilized — station power restored!");
  }
}

function applyStalkerHit(state, bName, hunted) {
  const dmg = 1;
  state.collapse = Math.min(state.maxCollapse, state.collapse + dmg);
  let extra = "";
  if (state.advLevel >= 3) {
    for (const pl of state.players) {
      if (!pl.escaped && pl.roomIdx === state.bossRoomIdx && pl.hand.length > 0) {
        pl.pendingDiscard = (pl.pendingDiscard || 0) + 1;
        addLog(state, `Lv3 Apex Ambush! ${pl.name} must discard 1 card!`, "threat");
        extra = " + Lv3 Discard!";
      }
    }
  }
  const verb = hunted ? `hunted into ${bName} & struck` : `struck crew in ${bName}`;
  let retreatMsg = "";
  if (state.bossOriginIdx !== undefined && state.bossOriginIdx !== null) {
    state.bossRoomIdx = state.bossOriginIdx;
    retreatMsg = ` & retreated to ${state.rooms[state.bossOriginIdx].name}`;
  }
  addLog(state, `👾 THE STALKER ${verb}${retreatMsg}! (+${dmg} Collapse!${extra})`, "threat");
  setBoardEvent(state, "STALKER TURN!", `The Stalker ${verb}${retreatMsg} (+${dmg} Collapse${extra})!`, true);
}

function runStalkerTurn(state) {
  if (state.faction !== "stalker" || state.bossRoomIdx === null) return;
  const activePlayers = state.players.filter(p => !p.escaped);
  if (activePlayers.length === 0) return;

  let hitThisRound = false;
  for (let step = 0; step < 2; step++) {
    const targetSet = new Set(activePlayers.map(p => p.roomIdx));
    if (targetSet.has(state.bossRoomIdx)) {
      if (!hitThisRound) {
        hitThisRound = true;
        applyStalkerHit(state, state.rooms[state.bossRoomIdx].name, false);
      }
      break;
    }
    const visited = new Set([state.bossRoomIdx]);
    const queue = getNeighbors(state.bossRoomIdx).map(n => ({ room: n, firstStep: n }));
    queue.forEach(q => visited.add(q.room));
    let moved = false;
    while (queue.length > 0) {
      const cur = queue.shift();
      if (targetSet.has(cur.room)) {
        state.bossRoomIdx = cur.firstStep;
        moved = true;
        break;
      }
      for (const nxt of getNeighbors(cur.room)) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push({ room: nxt, firstStep: cur.firstStep });
        }
      }
    }
    if (!moved) break;
    const bName = state.rooms[state.bossRoomIdx].name;
    if (targetSet.has(state.bossRoomIdx) && !hitThisRound) {
      hitThisRound = true;
      applyStalkerHit(state, bName, true);
      break;
    }
  }
  if (!hitThisRound) {
    const bName = state.rooms[state.bossRoomIdx].name;
    addLog(state, `👾 The Stalker prowled to ${bName}.`, "threat");
    setBoardEvent(state, "STALKER TURN", `The Stalker moved 2 steps and is now in ${bName}.`, false);
  }
}

function getThreatDrawCount(state) {
  const n = state.players.length;
  let base = 2;
  if (n === 1) {
    base = state.act === 2 ? (state.round % 2 === 0 ? 3 : 2) : 2;
  } else if (n === 2 || state.act === 2) {
    base = 2;
  } else if (n === 3) {
    base = state.turnIndex >= 1 ? 2 : 1;
  } else {
    base = state.turnIndex >= 2 ? 2 : 1;
  }
  const endlessBonus = state.gameMode === "endless" ? Math.floor((state.round - 1) / 5) : 0;
  const lv6Bonus = (state.advLevel || 1) >= 6 && state.round % 2 === 0 ? 1 : 0;
  return base + endlessBonus + lv6Bonus;
}

function addThreatToRoom(state, roomIdx, overloadedSet, chainLog = []) {
  if (overloadedSet.has(roomIdx)) return;
  const room = state.rooms[roomIdx];
  if (room.breached) {
    overloadedSet.add(roomIdx);
    state.collapse = Math.min(state.maxCollapse, state.collapse + 1);
    addLog(state, `${room.name} is BREACHED! Threat spills straight to +1 Collapse!`, "threat");
    chainLog.push(`${room.name} (Breached) → +1 Collapse`);
    return;
  }
  if (room.shields > 0) {
    room.shields -= 1;
    addLog(state, `Shield in ${room.name} blocked 1 Threat!`);
    chainLog.push(`${room.name} (Shield blocked)`);
    return;
  }
  if (state.faction === "aegis" && room.threat >= 2 && !room.locked) {
    room.locked = true;
    addLog(state, `A.E.G.I.S. locked ${room.name}!`, "threat");
  }
  if (state.faction === "quantum" && room.entangled && !state._entangleActive) {
    const partner = state.rooms.find((r, i) => i !== roomIdx && r.entangled && !r.breached);
    if (partner) {
      state._entangleActive = true;
      addLog(state, `🔗 ENTANGLED! Distortion in ${room.name} mirrored to ${partner.name}!`, "threat");
      chainLog.push(`${room.name} 🔗 ${partner.name}`);
      addThreatToRoom(state, partner.gridIdx, overloadedSet, chainLog);
      state._entangleActive = false;
    }
  }

  room.threat += 1;
  const limit = getOverloadLimit(state, roomIdx);
  if (room.threat >= limit) {
    overloadedSet.add(roomIdx);
    state.overloadSeq = (state.overloadSeq || 0) + 1;
    const colInc = room.id === "reactor" ? 2 : 1;
    state.collapse = Math.min(state.maxCollapse, state.collapse + colInc);
    if (room.overloadedOnce) {
      room.threat = limit;
      room.breached = true;
      addLog(state, `${room.name} BREACHED! Permanently offline & unfixable! (+${colInc} Collapse)`, "threat");
      chainLog.push(`${room.name} BREACHED (+${colInc} Collapse)`);
    } else {
      room.overloadedOnce = true;
      room.threat = 0;
      addLog(state, `OVERLOAD in ${room.name}! Pressure vented to 0. (+${colInc} Collapse)`, "threat");
      chainLog.push(`${room.name} OVERLOADED (+${colInc} Collapse)`);
    }
    if (state.faction === "alien" && !room.breached) room.egg = true;
    const nbrs = getNeighbors(roomIdx);
    if (nbrs.length > 0) {
      const doorNbr = nbrs[Math.floor(Math.random() * nbrs.length)];
      const dk = doorKey(room.cellIdx, state.rooms[doorNbr].cellIdx);
      if (!state.blastDoors.includes(dk)) {
        state.blastDoors.push(dk);
        addLog(state, `🚧 BLAST DOOR slammed shut between ${room.name} & ${state.rooms[doorNbr].name}!`, "threat");
      }
    }
    if (state.faction === "leviathan") {
      const actP = state.players[state.turnIndex];
      if (actP && !actP.escaped && actP.hand.length > 0) {
        actP.pendingDiscard = (actP.pendingDiscard || 0) + 1;
        addLog(state, `🌑 Void Leviathan Overload! ${actP.name} must discard 1 card!`, "threat");
      }
    }
    if (state.advLevel >= 3 && state.faction === "quantum") {
      for (const r of state.rooms) r.entangled = false;
      const pair = shuffle(state.rooms.filter(r => !r.breached)).slice(0, 2);
      if (pair.length === 2) {
        pair[0].entangled = true;
        pair[1].entangled = true;
        addLog(state, `Lv3 Entangle Shift! ${pair[0].name} & ${pair[1].name} are now 🔗 Entangled!`, "threat");
      }
    }
    if (state.advLevel >= 3 && state.faction === "hive") {
      for (const pl of state.players) {
        if (!pl.escaped && pl.hand.length > 0 && getNeighbors(roomIdx).includes(pl.roomIdx)) {
          pl.discard.push(pl.hand.pop());
          addLog(state, `Lv3 Hive Mind Shockwave! ${pl.name} discarded 1 card!`, "threat");
        }
      }
    }
    if (overloadedSet.size < 2) {
      for (const n of getNeighbors(roomIdx)) {
        addThreatToRoom(state, n, overloadedSet, chainLog);
      }
    }
  }
}

function setBoardEvent(state, title, detail, isAct2 = false) {
  state.eventSeq = (state.eventSeq || 0) + 1;
  if (!state.boardEvents) state.boardEvents = [];
  state.boardEvents.push({ id: state.eventSeq, title, detail, isAct2 });
  if (state.boardEvents.length > 15) state.boardEvents.shift();
}

function drawOneThreat(state) {
  if (state.threatDeck.length === 0) {
    state.threatDeck = shuffle(state.threatDiscard);
    state.threatDiscard = [];
    state.collapse = Math.min(state.maxCollapse, state.collapse + 1);
    addLog(state, "Threat Deck reshuffled! Station decay advances Collapse +1!", "threat");
  }
  if (state.threatDeck.length === 0) return;
  const card = state.threatDeck.shift();
  state.threatDiscard.push(card);
  if (state.hotDeckCount > 0) {
    state.hotDeckCount -= 1;
    state.hotDeckNames.shift();
  }

  if (card.type === "room") {
    const idx = state.rooms.findIndex(r => r.id === card.roomId);
    if (idx !== -1) {
      const rm = state.rooms[idx];
      addLog(state, `Threat hits ${card.name}.`, "threat");
      const chain = [];
      const overloaded = new Set();
      let extra = "";
      if (state.faction === "alien" && rm.egg) {
        rm.egg = false;
        const neighbors = getNeighbors(idx);
        const hatchTarget = neighbors[Math.floor(Math.random() * neighbors.length)];
        addLog(state, `Alien Egg in ${rm.name} HATCHED into ${state.rooms[hatchTarget].name}!`, "threat");
        extra = ` Egg HATCHED into ${state.rooms[hatchTarget].name}!`;
        if (state.advLevel >= 3 && !state.rooms[hatchTarget].breached) {
          state.rooms[hatchTarget].egg = true;
          addLog(state, `Lv3 Queen's Brood! ${state.rooms[hatchTarget].name} gained a new Egg!`, "threat");
        }
        addThreatToRoom(state, hatchTarget, overloaded, chain);
      }
      addThreatToRoom(state, idx, overloaded, chain);
      const chainStr = chain.length ? ` [Chain: ${chain.join(" → ")}]` : "";
      const tName = FACTIONS[state.faction].threatTerm;
      setBoardEvent(state, `Card Drawn: ${card.name}`, `Sensors spike in ${card.name}! +1 ${tName} added.${extra}${chainStr}`, false);
    }
  } else if (card.type === "drift") {
    const active = state.rooms.filter(r => !r.breached).sort((a, b) => a.threat - b.threat);
    if (active.length > 0) {
      const target = active[0];
      const chain = [];
      addLog(state, `LOW-PRESSURE DRIFT: +1 Threat hits lowest room (${target.name}).`, "threat");
      addThreatToRoom(state, target.gridIdx, new Set(), chain);
      const chainStr = chain.length ? ` [Chain: ${chain.join(" → ")}]` : "";
      setBoardEvent(state, "Card Drawn: Low-Pressure Drift", `A cold draft creeps through the vents—+1 ${tTerm(state)} drifted into ${target.name}.${chainStr}`, false);
    }
  } else if (card.type === "surge") {
    let botIdx = -1;
    for (let k = state.threatDeck.length - 1; k >= 0; k--) {
      if (state.threatDeck[k].type === "room") { botIdx = k; break; }
    }
    let target = null;
    if (botIdx !== -1) {
      const botCard = state.threatDeck.splice(botIdx, 1)[0];
      state.threatDiscard.push(botCard);
      target = state.rooms.find(r => r.id === botCard.roomId && !r.breached) || null;
    }
    if (!target) {
      const active = state.rooms.filter(r => !r.breached);
      if (active.length > 0) target = active[Math.floor(Math.random() * active.length)];
    }
    const chain = [];
    let surgeNote = "";
    if (target) {
      const beforeT = target.threat;
      const surgeSet = new Set();
      addLog(state, `CASCADE SURGE! +2 ${tTerm(state)} hits ${target.name}!`, "threat");
      addThreatToRoom(state, target.gridIdx, surgeSet, chain);
      addThreatToRoom(state, target.gridIdx, surgeSet, chain);
      surgeNote = ` (${beforeT} → ${target.threat}/${getOverloadLimit(state, target.gridIdx)})`;
    }
    const seen = state.threatDiscard.filter(c => c.type !== "surge");
    state.threatDiscard = state.threatDiscard.filter(c => c.type === "surge");
    const hotTop = shuffle(seen);
    state.threatDeck = [...hotTop, ...state.threatDeck];
    state.hotDeckCount = hotTop.length;
    state.hotDeckNames = hotTop.map(c => c.name);
    const hotNames = state.hotDeckNames.join(", ") || "None";
    addLog(state, `⚠️ INTENSIFY: Reshuffled [${hotNames}] back onto TOP of Threat Deck!`, "act2");
    const chainStr = chain.length ? ` [Chain: ${chain.join(" → ")}]` : "";
    setBoardEvent(state, "Card Drawn: Cascade Surge!", `Warning klaxons shriek! ${target ? `+2 ${tTerm(state)} slammed ${target.name}${surgeNote}.` : ""}${chainStr} Hot Top Deck: [${hotNames}]`, true);
  } else if (card.type === "shear") {
    const edges = state.rooms.filter((_, i) => isEdgeRoom(i)).sort((a, b) => b.threat - a.threat);
    if (edges.length >= 2) {
      swapRooms(state, edges[0].gridIdx, edges[1].gridIdx);
      addLog(state, `HULL SHEAR! Swapped ${edges[0].name} and ${edges[1].name}.`, "threat");
    }
    const rIdx = state.rooms.findIndex(r => r.id === "reactor");
    const chain = [];
    if (rIdx !== -1) addThreatToRoom(state, rIdx, new Set(), chain);
    const chainStr = chain.length ? ` [Chain: ${chain.join(" → ")}]` : "";
    if (edges.length >= 2) {
      setBoardEvent(state, "Card Drawn: Hull Shear!", `Groaning metal echoes as bulkheads tear loose! Swapped ${edges[0].name} & ${edges[1].name}, +1 ${tTerm(state)} to Reactor Core.${chainStr}`, false);
    }
  } else if (card.type === "fracture") {
    const candidates = state.rooms.filter(r => !r.breached && !r.overloadedOnce);
    if (candidates.length > 0) {
      const safeHot = candidates.filter(r => r.threat === 1);
      const underLimit = candidates.filter(r => r.threat < getOverloadLimit(state, r.gridIdx) - 1);
      const pool = safeHot.length > 0 ? safeHot : (underLimit.length > 0 ? underLimit : candidates);
      const target = pool[Math.floor(Math.random() * pool.length)];
      const prevLim = getOverloadLimit(state, target.gridIdx);
      target.overloadedOnce = true;
      const newLim = getOverloadLimit(state, target.gridIdx);
      const chain = [];
      if (target.threat >= newLim) {
        target.threat = Math.max(0, newLim - 1);
        const savedShields = target.shields;
        target.shields = 0;
        addThreatToRoom(state, target.gridIdx, new Set(), chain);
        target.shields = savedShields;
      }
      const chainStr = chain.length ? ` [Chain: ${chain.join(" → ")}]` : "";
      addLog(state, `⚠ STRUCTURAL FRACTURE! ${target.name} cracked (⚠1x) — Overload limit is now ${newLim} (was ${prevLim})!`, "threat");
      setBoardEvent(state, "Card Drawn: Structural Fracture!", `Micro-cracks spiderweb across ${target.name}'s plating! It is now ⚠1x Cracked (Overload limit ${newLim}).${chainStr}`, true);
    }
  } else if (card.type === "lockdown") {
    const counts = state.rooms.map((r, i) => ({
      r,
      cnt: state.players.filter(pl => !pl.escaped && pl.roomIdx === i).length
    })).filter(x => !x.r.breached);
    counts.sort((a, b) => b.cnt - a.cnt);
    const unlockedOccupied = counts.filter(x => x.cnt > 0 && !x.r.locked);
    const unlockedAny = counts.filter(x => !x.r.locked);
    const pick = unlockedOccupied.length > 0 ? unlockedOccupied[0].r : (unlockedAny.length > 0 ? unlockedAny[Math.floor(Math.random() * unlockedAny.length)].r : (counts[0] ? counts[0].r : null));
    if (pick) {
      if (!pick.locked) {
        pick.locked = true;
        addLog(state, `🔒 CORRIDOR LOCKDOWN! ${pick.name} was locked down!`, "threat");
        setBoardEvent(state, "Card Drawn: Corridor Lockdown!", `Blast shutters slam down! ${pick.name} is now 🔒 Locked (+1 Move to enter, or 1 Clear to unlock).`, false);
      } else {
        const chain = [];
        addThreatToRoom(state, pick.gridIdx, new Set(), chain);
        addLog(state, `🔒 CORRIDOR LOCKDOWN! ${pick.name} was already locked → +1 ${tTerm(state)}!`, "threat");
        setBoardEvent(state, "Card Drawn: Corridor Lockdown!", `Security jammed! ${pick.name} was already locked and took +1 ${tTerm(state)}!`, false);
      }
    }
  } else if (card.type === "quarantine") {
    const activeRooms = state.rooms.filter(r => !r.breached);
    const occupied = activeRooms.filter(r => state.players.some(pl => !pl.escaped && pl.roomIdx === r.gridIdx));
    const pool = occupied.length > 0 ? occupied : activeRooms;
    if (pool.length > 0) {
      const target = pool[Math.floor(Math.random() * pool.length)];
      state.sealedRoomIdx = target.gridIdx;
      const nbrs = getNeighbors(target.gridIdx).filter(n => !state.rooms[n].breached);
      const fallbackNbrs = getNeighbors(target.gridIdx);
      const destPool = nbrs.length > 0 ? nbrs : fallbackNbrs;
      let pushedNames = [];
      if (destPool.length > 0) {
        const destIdx = destPool[Math.floor(Math.random() * destPool.length)];
        const destRoom = state.rooms[destIdx];
        for (const pl of state.players) {
          if (!pl.escaped && pl.roomIdx === target.gridIdx) {
            pl.roomIdx = destIdx;
            if (!pl.visitedRooms.includes(destIdx)) {
              pl.visitedRooms.push(destIdx);
              trackAgenda(state, pl, "explorer");
            }
            if (state.act === 2 && pl.keycards.includes(destRoom.id) && !pl.keysFound.includes(destRoom.id)) {
              pl.keysFound.push(destRoom.id);
            }
            pushedNames.push(`${pl.name} → ${destRoom.name}`);
          }
        }
      }
      const pushStr = pushedNames.length ? ` Pushed: ${pushedNames.join(", ")}.` : "";
      addLog(state, `🚫 QUARANTINE SEAL! ${target.name} is shut down for 1 turn!${pushStr}`, "threat");
      setBoardEvent(state, "Card Drawn: Quarantine Seal!", `Emergency vents purge ${target.name}! Unusable for the next turn before reopening.${pushStr}`, true);
    }
  }
}

function swapRooms(state, idxA, idxB) {
  _activeState = state;
  const tmpCell = state.rooms[idxA].cellIdx;
  state.rooms[idxA].cellIdx = state.rooms[idxB].cellIdx;
  state.rooms[idxB].cellIdx = tmpCell;
  state.lastMovedRooms = [idxA, idxB];
}

function triggerFracture(state) {
  state.act = 2;
  state.act2TriggerRound = state.round;
  if (!state.pendingModuleDraft && (state.modules || []).length < 3) {
    const avail = SHIP_MODULES.filter(m => !hasModule(state, m.id));
    if (avail.length > 0) state.pendingModuleDraft = shuffle(avail).slice(0, 3);
  }
  for (const p of state.players) {
    if (!p.escaped) {
      drawCardsForPlayer(p, 2);
      state.rooms[p.roomIdx].hauntAnchor = true;
    }
  }
  const anchorNames = state.rooms.filter(r => r.hauntAnchor).map(r => r.name).join(", ");
  addLog(state, `🔥 ADRENALINE SURGE: Every crew member drew +2 cards! ⚓ Anchor(s): ${anchorNames} (must be 0 ${tTerm(state)} for Team Win).`, "act2");

  const routeDefs = [
    { key: "pods", label: "Escape Pod" },
    { key: "heist", label: "Data Uplink" },
    { key: "cryo", label: "Cryo Pod" },
    { key: "shuttle", label: "Airlock Shuttle" },
    { key: "cure", label: "Bio-Cure" }
  ];
  const needCount = Math.min(routeDefs.length, state.players.length);
  const chosenDefs = shuffle(routeDefs).slice(0, needCount);
  const bayPool = shuffle(state.rooms.filter(r => !r.breached && !r.hauntAnchor && r.id !== "reactor" && r.id !== "bridge"));
  const fallbackPool = shuffle(state.rooms.filter(r => r.id !== "reactor" && r.id !== "bridge"));
  state.routes = {};
  chosenDefs.forEach((def, idx) => {
    const bay = bayPool[idx] || fallbackPool[idx % fallbackPool.length];
    state.routes[def.key] = { name: `${def.label} (${bay.name})`, roomId: bay.id, roomName: bay.name, claimedBy: null };
  });

  const teamGoals = [
    { id: "contain", minRounds: 3, name: "Total Containment", desc: "ALL non-breached rooms at 0 Threat & 0 Eggs + 1 Data collected (3+ Act 2 rds).", twist: "+1 Threat hits 2 random rooms!" },
    { id: "shields", minRounds: 2, name: "Shield Grid", desc: "7+ rooms Shielded at once & Reactor Core at 0 Threat (2+ Act 2 rds).", twist: "1 random room cracks (💥2 Fragile)!" },
    { id: "sweep", minRounds: 2, name: "Station Sweep", desc: "Total Threat ≤ 2 across station with 0 Eggs & 0 Locks (2+ Act 2 rds).", twist: "1 Escape Bay is Locked down!" },
    { id: "power", minRounds: 2, name: "Power Grid Reboot", desc: "Reactor, Bridge, Engines & Comms at 0 Threat + 0 Blast Doors (2+ Act 2 rds).", twist: "1 Blast Door slams shut!" },
    { id: "perimeter", minRounds: 2, name: "Perimeter Seal", desc: "All outer-edge rooms at 0 Threat & 0 Eggs + 1 Data collected (2+ Act 2 rds).", twist: "+1 Threat hits 2 outer-edge rooms!" },
    { id: "meltdown", minRounds: 2, name: "Core Meltdown", desc: "Reactor Core & Engines both Shielded at 0 Threat + 1 Data collected (2+ Act 2 rds).", twist: "+1 Threat hits Reactor Core & Engines!" },
    { id: "lifesupport", minRounds: 3, name: "Life Support Purge", desc: "Hydroponics & Medbay Shielded at 0 Threat + 0 Brownout rooms (3+ Act 2 rds).", twist: "+1 Threat hits Hydroponics & Medbay!" },
    { id: "uplink", minRounds: 2, name: "Black Box Upload", desc: "Comms & Lab both at 0 Threat + 2+ total Data collected by crew (2+ Act 2 rds).", twist: "An extra Data Token spawns far away!" },
    { id: "quarantine_win", minRounds: 2, name: "Silent Quarantine", desc: "0 Locked rooms & 0 Eggs on station + Reactor at 0 Threat (2+ Act 2 rds).", twist: "2 random rooms are Locked down!" },
    { id: "relay", minRounds: 2, name: "Teleport Relay", desc: "Teleporter A, Teleporter B & Hyper-Tube Shielded at 0 Threat + 1 Data (2+ Act 2 rds).", twist: "+1 Threat hits Teleporter A & Teleporter B!" },
    { id: "armory_sweep", minRounds: 2, name: "Armory Lockout", desc: "Armory, Hangar & Airlock Shielded at 0 Threat + 0 Blast Doors (2+ Act 2 rds).", twist: "+1 Threat hits Armory & Hangar!" },
    { id: "reactor_hold", minRounds: 3, name: "Zero-Threat Core", desc: "Reactor Core & all its neighbors at 0 Threat + Reactor Shielded (3+ Act 2 rds).", twist: "+1 Threat hits 2 neighbors of Reactor Core!" },
    { id: "blackout_hold", minRounds: 2, name: "Blackout Containment", desc: "0 Brownout rooms & 0 Locked rooms + 2+ total Data collected (2+ Act 2 rds).", twist: "+1 Threat hits Reactor Core & 1 room Locks!" },
    { id: "evac_hold", minRounds: 3, name: "Emergency Evacuation", desc: "All active Escape Bays Shielded at 0 Threat + Reactor at 0 Threat (3+ Act 2 rds).", twist: "+1 Threat hits 2 Escape Bays!" },
    { id: "omega", minRounds: 3, name: "Omega Protocol", desc: "ALL rooms ≤ 1 Threat, Reactor & Bridge Shielded at 0 + 2 Data (3+ Act 2 rds).", twist: "+1 Threat hits 3 random rooms!" },
    { id: "beacon_grid", minRounds: 2, name: "Sector Purge", desc: "Bridge, Reactor Core & 5+ other rooms at 0 Threat + 0 Brownouts (2+ Act 2 rds).", twist: "+1 Threat hits 2 random rooms!" },
    { id: "data_sweep", minRounds: 2, name: "Telemetry Lock", desc: "0 Brownout rooms, 0 Blast Doors & 2+ total Data collected (2+ Act 2 rds).", twist: "1 Blast Door slams shut!" },
    { id: "defense_net", minRounds: 2, name: "Defense Network", desc: "Reactor Core + Shield Array/Turret Bay/Bulkhead Relay Shielded at 0 Threat + 1 Data (2+ Act 2 rds).", twist: "+1 Threat hits 2 random rooms!" },
    { id: "aux_power", minRounds: 2, name: "Auxiliary Power", desc: "Aux Generator, Coolant Loop & Reactor Core at 0 Threat + 0 Brownouts (2+ Act 2 rds).", twist: "+1 Threat hits Aux Generator & Coolant Loop!" },
    { id: "deep_scan", minRounds: 2, name: "Deep Scan", desc: "Sensor Hub & Data Vault Shielded at 0 Threat + 2 Data (2+ Act 2 rds).", twist: "+1 Threat hits Sensor Hub & Data Vault!" },
    { id: "recon_foundry", minRounds: 2, name: "Recon Foundry", desc: "Scrap Foundry & Obs Deck Shielded at 0 Threat + 0 Blast Doors (2+ Act 2 rds).", twist: "+1 Threat hits Scrap Foundry & Obs Deck!" }
  ];
  const isAlive = id => {
    const rm = state.rooms.find(r => r.id === id);
    return rm && !rm.breached;
  };
  const validGoals = teamGoals.filter(g => {
    if (g.id === "power") return ["reactor", "bridge", "engines", "comms"].every(isAlive);
    if (g.id === "meltdown") return ["reactor", "engines"].every(isAlive);
    if (g.id === "lifesupport") return ["hydroponics", "medbay"].every(isAlive);
    if (g.id === "uplink") return ["comms", "lab"].every(isAlive);
    if (g.id === "relay") return ["tele_a", "tele_b", "transit"].every(isAlive);
    if (g.id === "armory_sweep") return ["armory", "hangar", "airlock"].every(isAlive);
    if (g.id === "reactor_hold" || g.id === "shields" || g.id === "quarantine_win" || g.id === "blackout_hold" || g.id === "evac_hold") return isAlive("reactor");
    if (g.id === "omega" || g.id === "beacon_grid") return isAlive("reactor") && isAlive("bridge");
    if (g.id === "defense_net") return isAlive("reactor") && ["shield_array", "turret_bay", "bulkhead_relay"].some(isAlive);
    if (g.id === "aux_power") return ["reactor", "aux_gen", "coolant_loop"].every(isAlive);
    if (g.id === "deep_scan") return ["sensor_hub", "data_vault"].every(isAlive);
    if (g.id === "recon_foundry") return ["foundry", "obs_deck"].every(isAlive);
    return true;
  });
  const lvl = state.advLevel || 1;
  const byLevel = {
    1: ["power", "uplink", "quarantine_win", "beacon_grid", "data_sweep", "aux_power", "recon_foundry"],
    2: ["meltdown", "relay", "armory_sweep", "defense_net", "data_sweep", "aux_power", "deep_scan"],
    3: ["sweep", "perimeter", "lifesupport", "deep_scan", "recon_foundry"],
    4: ["reactor_hold", "blackout_hold", "evac_hold"],
    5: ["contain", "shields", "omega"],
    6: ["contain", "shields", "omega"]
  };
  const allowedIds = byLevel[lvl] || byLevel[1];
  const levelGoals = validGoals.filter(g => allowedIds.includes(g.id));
  const poolGoals = levelGoals.length > 0 ? levelGoals : (validGoals.length > 0 ? validGoals : teamGoals);
  state.teamGoal = poolGoals[Math.floor(Math.random() * poolGoals.length)];

  addLog(state, `PROTOCOL FRACTURE! ${state.teamGoal.name} — ${state.teamGoal.twist}`, "act2");

  // Setup keycards (1 per player) + 3 Data Tokens
  const nonBridge = state.rooms.filter(r => r.id !== "bridge" && r.id !== "hangar" && r.id !== "airlock").map(r => r.id);
  for (const p of state.players) {
    p.keycards = shuffle(nonBridge).slice(0, 1);
    p.keysFound = [];
  }
  const bridgeIdx = state.rooms.findIndex(r => r.id === "bridge");
  const br = Math.floor(state.rooms[bridgeIdx].cellIdx / 6), bc = state.rooms[bridgeIdx].cellIdx % 6;
  const sorted = [...state.rooms].sort((a, b) => {
    const da = Math.abs(Math.floor(a.cellIdx / 6) - br) + Math.abs((a.cellIdx % 6) - bc);
    const db = Math.abs(Math.floor(b.cellIdx / 6) - br) + Math.abs((b.cellIdx % 6) - bc);
    return db - da;
  });
  for (let i = 0; i < 3; i++) sorted[i].dataToken = true;

  // Apply Haunt Setup Twist
  const tgId = state.teamGoal.id;
  if (tgId === "contain" || tgId === "beacon_grid" || tgId === "defense_net") {
    for (const r of shuffle(state.rooms.filter(x => !x.breached)).slice(0, 2)) {
      addThreatToRoom(state, r.gridIdx, new Set());
    }
  } else if (tgId === "shields") {
    const cands = state.rooms.filter(r => !r.breached && !r.fragile);
    if (cands.length > 0) cands[Math.floor(Math.random() * cands.length)].fragile = true;
  } else if (tgId === "sweep") {
    const bayIds = Object.values(state.routes).map(r => r.roomId);
    const bays = state.rooms.filter(r => !r.breached && bayIds.includes(r.id) && !r.locked);
    if (bays.length > 0) bays[Math.floor(Math.random() * bays.length)].locked = true;
  } else if (tgId === "power" || tgId === "data_sweep") {
    const pairs = [];
    for (let i = 0; i < state.rooms.length; i++) {
      for (const n of getNeighbors(i)) {
        if (i < n) {
          const dk = doorKey(state.rooms[i].cellIdx, state.rooms[n].cellIdx);
          if (!state.blastDoors.includes(dk)) pairs.push(dk);
        }
      }
    }
    if (pairs.length > 0) state.blastDoors.push(pairs[Math.floor(Math.random() * pairs.length)]);
  } else if (tgId === "perimeter") {
    for (const r of shuffle(state.rooms.filter((x, i) => !x.breached && isEdgeRoom(i))).slice(0, 2)) {
      addThreatToRoom(state, r.gridIdx, new Set());
    }
  } else if (tgId === "meltdown") {
    for (const id of ["reactor", "engines"]) {
      const rm = state.rooms.find(r => r.id === id && !r.breached);
      if (rm) addThreatToRoom(state, rm.gridIdx, new Set());
    }
  } else if (tgId === "lifesupport") {
    for (const id of ["hydroponics", "medbay"]) {
      const rm = state.rooms.find(r => r.id === id && !r.breached);
      if (rm) addThreatToRoom(state, rm.gridIdx, new Set());
    }
  } else if (tgId === "aux_power") {
    for (const id of ["aux_gen", "coolant_loop"]) {
      const rm = state.rooms.find(r => r.id === id && !r.breached);
      if (rm) addThreatToRoom(state, rm.gridIdx, new Set());
    }
  } else if (tgId === "deep_scan") {
    for (const id of ["sensor_hub", "data_vault"]) {
      const rm = state.rooms.find(r => r.id === id && !r.breached);
      if (rm) addThreatToRoom(state, rm.gridIdx, new Set());
    }
  } else if (tgId === "recon_foundry") {
    for (const id of ["foundry", "obs_deck"]) {
      const rm = state.rooms.find(r => r.id === id && !r.breached);
      if (rm) addThreatToRoom(state, rm.gridIdx, new Set());
    }
  } else if (tgId === "uplink") {
    const extra = sorted.find(r => !r.dataToken && !r.breached);
    if (extra) extra.dataToken = true;
  } else if (tgId === "quarantine_win") {
    for (const rm of shuffle(state.rooms.filter(r => !r.breached && !r.locked)).slice(0, 2)) {
      rm.locked = true;
    }
  } else if (tgId === "relay") {
    for (const id of ["tele_a", "tele_b"]) {
      const rm = state.rooms.find(r => r.id === id && !r.breached);
      if (rm) addThreatToRoom(state, rm.gridIdx, new Set());
    }
  } else if (tgId === "armory_sweep") {
    for (const id of ["armory", "hangar"]) {
      const rm = state.rooms.find(r => r.id === id && !r.breached);
      if (rm) addThreatToRoom(state, rm.gridIdx, new Set());
    }
  } else if (tgId === "reactor_hold") {
    const rc = state.rooms.find(r => r.id === "reactor");
    if (rc) {
      for (const n of shuffle(getNeighbors(rc.gridIdx)).slice(0, 2)) {
        addThreatToRoom(state, n, new Set());
      }
    }
  } else if (tgId === "blackout_hold") {
    const rc = state.rooms.find(r => r.id === "reactor" && !r.breached);
    if (rc) addThreatToRoom(state, rc.gridIdx, new Set());
    const lc = state.rooms.filter(r => !r.breached && !r.locked);
    if (lc.length > 0) lc[Math.floor(Math.random() * lc.length)].locked = true;
  } else if (tgId === "evac_hold") {
    const bayIds = Object.values(state.routes).map(r => r.roomId);
    for (const r of shuffle(state.rooms.filter(x => !x.breached && bayIds.includes(x.id))).slice(0, 2)) {
      addThreatToRoom(state, r.gridIdx, new Set());
    }
  } else if (tgId === "omega") {
    for (const r of shuffle(state.rooms.filter(x => !x.breached)).slice(0, 3)) {
      addThreatToRoom(state, r.gridIdx, new Set());
    }
  }
}

function drawCardsForPlayer(player, count) {
  for (let i = 0; i < count; i++) {
    if (player.deck.length === 0) {
      if (player.discard.length === 0) break;
      player.deck = shuffle(player.discard);
      player.discard = [];
    }
    player.hand.push(player.deck.shift());
  }
}

function checkWinLoss(state) {
  syncStationEffects(state);
  const reactorCore = state.rooms.find(r => r.id === "reactor");
  if (reactorCore && reactorCore.breached) {
    const escaped = state.players.filter(p => p.escaped);
    if (escaped.length > 0) {
      state.winner = `SURVIVORS: ${escaped.map(p => p.name).join(", ")}`;
      addLog(state, `REACTOR CORE BREACHED! Survivors: ${escaped.map(p => p.name).join(", ")}`, "threat");
    } else {
      state.winner = "THE STATION (Reactor Core Breached — Everyone Loses)";
      addLog(state, "REACTOR CORE BREACHED! Station power lost — Everyone loses.", "threat");
    }
    return;
  }
  if (state.gameMode !== "endless") {
    const shieldedRooms = state.rooms.filter(r => !r.breached && r.shields > 0).length;
    if (state.act === 1 && state.round >= 8 && state.collapse === 0 && shieldedRooms >= 6 && state.rooms.every(r => !r.breached && r.threat === 0 && !r.egg)) {
      state.winner = "FLAWLESS CONTAINMENT! (Rare Act 1 Victory!)";
      addLog(state, "FLAWLESS CONTAINMENT! The crew purged Sector Nine in Act 1!", "act2");
      return;
    }
    if (state.act === 1 && state.collapse >= state.act2Trigger) {
      state.collapse = state.act2Trigger;
      triggerFracture(state);
      setBoardEvent(state, `PROTOCOL FRACTURE! ${state.teamGoal.name}`, `${state.teamGoal.twist} Escapes require 0-Threat Bay + Reactor < 2!`, true);
    }
  }
  const minRounds = (state.teamGoal && state.teamGoal.minRounds) ? state.teamGoal.minRounds : 2;
  if (state.act === 2 && state.teamGoal && !state.winner && state.round >= (state.act2TriggerRound || 0) + minRounds) {
    let teamWon = false;
    const totalData = state.players.reduce((s, p) => s + (p.dataCollected || 0), 0);
    if (state.teamGoal.id === "contain") {
      const allZero = state.rooms.every(r => r.breached || (r.threat === 0 && !r.egg));
      teamWon = allZero && totalData >= 1;
    } else if (state.teamGoal.id === "shields") {
      const reactor = state.rooms.find(r => r.id === "reactor");
      const shieldedCount = state.rooms.filter(r => !r.breached && r.shields > 0).length;
      teamWon = shieldedCount >= 7 && reactor && !reactor.breached && reactor.threat === 0;
    } else if (state.teamGoal.id === "sweep") {
      const totalThreat = state.rooms.reduce((s, r) => s + (r.breached ? 0 : r.threat), 0);
      const anyEggLock = state.rooms.some(r => !r.breached && (r.egg || r.locked));
      teamWon = totalThreat <= 2 && !anyEggLock;
    } else if (state.teamGoal.id === "power") {
      const coreIds = ["reactor", "bridge", "engines", "comms"];
      const coreOk = coreIds.every(id => {
        const rm = state.rooms.find(r => r.id === id);
        return rm && !rm.breached && rm.threat === 0;
      });
      teamWon = coreOk && (state.blastDoors || []).length === 0;
    } else if (state.teamGoal.id === "perimeter") {
      const edgeOk = state.rooms.every((r, idx) => !isEdgeRoom(idx) || r.breached || (r.threat === 0 && !r.egg));
      teamWon = edgeOk && totalData >= 1;
    } else if (state.teamGoal.id === "meltdown") {
      const rc = state.rooms.find(r => r.id === "reactor");
      const en = state.rooms.find(r => r.id === "engines");
      teamWon = rc && en && !rc.breached && !en.breached && rc.threat === 0 && en.threat === 0 && rc.shields > 0 && en.shields > 0 && totalData >= 1;
    } else if (state.teamGoal.id === "lifesupport") {
      const hy = state.rooms.find(r => r.id === "hydroponics");
      const mb = state.rooms.find(r => r.id === "medbay");
      teamWon = hy && mb && !hy.breached && !mb.breached && hy.threat === 0 && mb.threat === 0 && hy.shields > 0 && mb.shields > 0 && (state.brownoutIds || []).length === 0;
    } else if (state.teamGoal.id === "uplink") {
      const cm = state.rooms.find(r => r.id === "comms");
      const lb = state.rooms.find(r => r.id === "lab");
      teamWon = cm && lb && !cm.breached && !lb.breached && cm.threat === 0 && lb.threat === 0 && totalData >= 2;
    } else if (state.teamGoal.id === "quarantine_win") {
      const rc = state.rooms.find(r => r.id === "reactor");
      teamWon = rc && !rc.breached && rc.threat === 0 && state.rooms.every(r => r.breached || (!r.locked && !r.egg));
    } else if (state.teamGoal.id === "relay") {
      teamWon = ["tele_a", "tele_b", "transit"].every(id => {
        const rm = state.rooms.find(r => r.id === id);
        return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
      }) && totalData >= 1;
    } else if (state.teamGoal.id === "armory_sweep") {
      teamWon = ["armory", "hangar", "airlock"].every(id => {
        const rm = state.rooms.find(r => r.id === id);
        return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
      }) && (state.blastDoors || []).length === 0;
    } else if (state.teamGoal.id === "reactor_hold") {
      const rc = state.rooms.find(r => r.id === "reactor");
      if (rc && !rc.breached && rc.threat === 0 && rc.shields > 0) {
        teamWon = getNeighbors(rc.gridIdx).every(n => {
          const nr = state.rooms[n];
          return nr.breached || nr.threat === 0;
        });
      }
    } else if (state.teamGoal.id === "blackout_hold") {
      const noLocks = state.rooms.every(r => r.breached || !r.locked);
      teamWon = (state.brownoutIds || []).length === 0 && noLocks && totalData >= 2;
    } else if (state.teamGoal.id === "evac_hold") {
      const rc = state.rooms.find(r => r.id === "reactor");
      const bayIds = Object.values(state.routes).map(r => r.roomId);
      const baysOk = bayIds.every(id => {
        const rm = state.rooms.find(r => r.id === id);
        return rm && (rm.breached || (rm.threat === 0 && rm.shields > 0));
      });
      teamWon = rc && !rc.breached && rc.threat === 0 && baysOk;
    } else if (state.teamGoal.id === "omega") {
      const rc = state.rooms.find(r => r.id === "reactor");
      const br = state.rooms.find(r => r.id === "bridge");
      const allLow = state.rooms.every(r => r.breached || r.threat <= 1);
      teamWon = allLow && rc && br && !rc.breached && !br.breached && rc.threat === 0 && br.threat === 0 && rc.shields > 0 && br.shields > 0 && totalData >= 2;
    } else if (state.teamGoal.id === "beacon_grid") {
      const rc = state.rooms.find(r => r.id === "reactor");
      const br = state.rooms.find(r => r.id === "bridge");
      const othersZero = state.rooms.filter(r => r.id !== "reactor" && r.id !== "bridge" && !r.breached && r.threat === 0).length;
      teamWon = rc && br && !rc.breached && !br.breached && rc.threat === 0 && br.threat === 0 && othersZero >= 5 && (state.brownoutIds || []).length === 0;
    } else if (state.teamGoal.id === "data_sweep") {
      teamWon = (state.brownoutIds || []).length === 0 && (state.blastDoors || []).length === 0 && totalData >= 2;
    } else if (state.teamGoal.id === "defense_net") {
      const rc = state.rooms.find(r => r.id === "reactor");
      const defRm = ["shield_array", "turret_bay", "bulkhead_relay"].map(id => state.rooms.find(r => r.id === id)).find(r => r && !r.breached);
      teamWon = rc && defRm && !rc.breached && rc.threat === 0 && rc.shields > 0 && defRm.threat === 0 && defRm.shields > 0 && totalData >= 1;
    } else if (state.teamGoal.id === "aux_power") {
      teamWon = ["reactor", "aux_gen", "coolant_loop"].every(id => {
        const rm = state.rooms.find(r => r.id === id);
        return rm && !rm.breached && rm.threat === 0;
      }) && (state.brownoutIds || []).length === 0;
    } else if (state.teamGoal.id === "deep_scan") {
      teamWon = ["sensor_hub", "data_vault"].every(id => {
        const rm = state.rooms.find(r => r.id === id);
        return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
      }) && totalData >= 2;
    } else if (state.teamGoal.id === "recon_foundry") {
      teamWon = ["foundry", "obs_deck"].every(id => {
        const rm = state.rooms.find(r => r.id === id);
        return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
      }) && (state.blastDoors || []).length === 0;
    }
    const anchorsOk = state.rooms.every(r => !r.hauntAnchor || r.breached || r.threat === 0);
    if (teamWon && anchorsOk) {
      state.winner = `TEAM VICTORY: ${state.teamGoal.name.toUpperCase()}!`;
      addLog(state, `TEAM VICTORY (${state.teamGoal.name})! The crew saved Sector Nine together!`, "act2");
      return;
    }
  }
  const escaped = state.players.filter(p => p.escaped);
  if (escaped.length === state.players.length) {
    state.winner = `ALL ${state.players.length} CREW ESCAPED! (Full Victory!)`;
    addLog(state, `ALL ${state.players.length} PLAYERS ESCAPED! Full Victory!`, "act2");
    return;
  }
  if (state.collapse >= state.maxCollapse) {
    if (state.gameMode === "endless") {
      let best = state.round;
      try {
        const prev = parseInt(localStorage.getItem("sector9_best_endless") || "0", 10);
        best = Math.max(prev, state.round);
        localStorage.setItem("sector9_best_endless", String(best));
      } catch (_) {}
      state.winner = `ENDLESS SURVIVAL: ${state.round} ROUNDS! (Best: ${best})`;
      addLog(state, `ENDLESS RUN ENDED at Round ${state.round}! (Best: ${best})`, "threat");
    } else if (escaped.length > 0) {
      state.winner = `SURVIVORS: ${escaped.map(p => p.name).join(", ")}`;
      addLog(state, `Station Collapsed! Survivors: ${escaped.map(p => p.name).join(", ")}`, "threat");
    } else {
      state.winner = "THE STATION (Everyone Loses)";
      addLog(state, "STATION COLLAPSED! Everyone loses.", "threat");
    }
  }
}

function trackAgenda(state, p, kind) {
  if (!p.agenda || p.agendaDone) return;
  if (p.agenda.id === kind) {
    p.agenda.progress += 1;
    if (p.agenda.progress >= p.agenda.target) {
      p.agendaDone = true;
      p.agendaPendingChoice = true;
      addLog(state, `🎯 ${p.name} completed Secret Agenda (${p.agenda.name})! Pick your reward!`, "act2");
      setBoardEvent(state, "SECRET AGENDA COMPLETE!", `${p.name} completed "${p.agenda.name}"! Choose your reward in the Mission panel.`, true);
    }
  }
}

function placeShieldInRoom(state, roomIdx, playerName, ownerPlayer = null) {
  const rm = state.rooms[roomIdx];
  rm.shields += 1;
  addLog(state, `${playerName} placed a Shield in ${rm.name} (${rm.shields} total).`);
  if (ownerPlayer) trackAgenda(state, ownerPlayer, "fortifier");
  if (state.turnPool) {
    state.turnPool.shieldsPlacedThisTurn = (state.turnPool.shieldsPlacedThisTurn || 0) + 1;
    if (state.turnPool.shieldsPlacedThisTurn === 2 && hasModule(state, "shield_cap")) {
      state.turnPool.energy += 1;
      addLog(state, `🔋 Shield Capacitor: 2+ Shields placed → +1⚡ Energy!`);
    }
  }
  if (rm.shields >= 3) {
    const nbrs = getNeighbors(roomIdx);
    if (nbrs.length > 0) {
      const target = nbrs[Math.floor(Math.random() * nbrs.length)];
      const tName = tTerm(state);
      addLog(state, `⚡ OVER-SHIELD SHORT CIRCUIT! ${rm.name} sparked +1 ${tName} into ${state.rooms[target].name}!`, "threat");
      setBoardEvent(state, "POWER GRID SHORT CIRCUIT!", `Excessive shields in ${rm.name} shorted circuits in ${state.rooms[target].name} (+1 ${tName})!`, false);
      addThreatToRoom(state, target, new Set());
      checkWinLoss(state);
    }
  }
}

function advanceTurn(state) {
  const prevRound = state.round;
  let tries = 0;
  do {
    state.turnIndex = (state.turnIndex + 1) % state.players.length;
    if (state.turnIndex === 0) state.round += 1;
    tries++;
  } while (state.players[state.turnIndex].escaped && tries < state.players.length);

  if (state.round > prevRound) {
    const reactor = state.rooms.find(r => r.id === "reactor");
    if (reactor && !reactor.breached && reactor.threat >= 2) {
      const nbrs = getNeighbors(reactor.gridIdx).filter(n => !state.rooms[n].breached);
      const pulsePool = nbrs.length > 0 ? nbrs : getNeighbors(reactor.gridIdx);
      if (pulsePool.length > 0) {
        const targetIdx = pulsePool[Math.floor(Math.random() * pulsePool.length)];
        const chain = [];
        addLog(state, `☢️ REACTOR RADIATION: Reactor Core pulsed +1 ${tTerm(state)} into ${state.rooms[targetIdx].name}!`, "threat");
        addThreatToRoom(state, targetIdx, new Set(), chain);
        const chainStr = chain.length ? ` [Chain: ${chain.join(" → ")}]` : "";
        setBoardEvent(state, "REACTOR RADIATION PULSE!", `Reactor Core (2+ ${tTerm(state)}) pulsed +1 ${tTerm(state)} into ${state.rooms[targetIdx].name}!${chainStr}`, true);
      }
    }
    runStalkerTurn(state);
    if (state.faction === "leviathan") {
      const shielded = state.rooms.filter(r => !r.breached && r.shields > 0);
      if (shielded.length > 0) {
        const pick = shielded[Math.floor(Math.random() * shielded.length)];
        pick.shields -= 1;
        addLog(state, `🌑 Void Leviathan devoured 1 Shield in ${pick.name}!`, "threat");
      } else {
        const rc = state.rooms.find(r => r.id === "reactor");
        if (rc && !rc.breached) {
          addLog(state, `🌑 Void Leviathan struck unshielded Reactor Core (+1 Entropy)!`, "threat");
          addThreatToRoom(state, rc.gridIdx, new Set());
        } else {
          state.collapse = Math.min(state.maxCollapse, state.collapse + 1);
          addLog(state, `🌑 Void Leviathan crushed the breached station (+1 Collapse)!`, "threat");
        }
      }
    }
    checkWinLoss(state);
    if (state.winner) return;
    if (state.act === 2 && state.round % 2 === 0) {
      const dataRooms = state.rooms.filter(r => r.dataToken);
      for (const dr of dataRooms) {
        const nbrs = getNeighbors(dr.gridIdx).filter(n => !state.rooms[n].breached && !state.rooms[n].dataToken);
        if (nbrs.length > 0) {
          const nextIdx = nbrs[Math.floor(Math.random() * nbrs.length)];
          dr.dataToken = false;
          state.rooms[nextIdx].dataToken = true;
          addLog(state, `💾 DATA SHIFT: Data Token drifted from ${dr.name} to ${state.rooms[nextIdx].name}!`, "act2");
        }
      }
    }
    if ((state.advLevel || 1) >= 2) {
      const edges = shuffle(state.rooms.filter((_, i) => isEdgeRoom(i)));
      if (edges.length >= 2) {
        swapRooms(state, edges[0].gridIdx, edges[1].gridIdx);
        addLog(state, `🌀 Zero-G Drift (Lv2): ${edges[0].name} & ${edges[1].name} swapped places!`, "act2");
      }
      if (state.advLevel >= 3 && state.faction === "solar") {
        const shielded = state.rooms.filter(r => r.shields > 0);
        if (shielded.length > 0) {
          const pick = shielded[Math.floor(Math.random() * shielded.length)];
          pick.shields -= 1;
          addLog(state, `Lv3 Solar Storm! Burned 1 Shield in ${pick.name}!`, "threat");
        }
      }
    }
  }

  const nextP = state.players[state.turnIndex];
  state.turnPool = { energy: 0, move: 0, clear: 0, shield: 0, swap: 0, passiveUsed: false, clearedThisTurn: 0, movedThisTurn: 0, shieldsPlacedThisTurn: 0, warpCoilUsed: false, medStimUsed: false, qmDiscountUsed: false, kineticUsed: false, roomUsed: false, firstMoveFree: true, assistUsed: false, airlockJump: false, transitUsed: false };
  if (hasModule(state, "telemetry_hub")) {
    state.turnPool.energy += 1;
    addLog(state, `📡 Telemetry Hub: +1⚡ Energy!`);
  }
  if (hasModule(state, "aegis_grid") && !state.rooms[nextP.roomIdx].breached) {
    placeShieldInRoom(state, nextP.roomIdx, "Aegis Matrix", nextP);
  }
  if (hasModule(state, "hazard_scrubber") && state.rooms[nextP.roomIdx].threat >= 2) {
    state.turnPool.clear += 1;
    addLog(state, `🧹 Hazard Scrubber: Started in 2+ ${tTerm(state)} → +1 free Clear!`);
  }
  if (nextP.permMoveBonus) {
    const cyc = nextP.permCycle || 0;
    const labels = ["+1 Move", "+1 Clear", "+1 Shield", "+1 Energy", "+1 Card Draw"];
    if (cyc === 0) state.turnPool.move += 1;
    else if (cyc === 1) state.turnPool.clear += 1;
    else if (cyc === 2) state.turnPool.shield += 1;
    else if (cyc === 3) state.turnPool.energy += 1;
    else if (cyc === 4) drawCardsForPlayer(nextP, 1);
    nextP.permCycle = (cyc + 1) % 5;
    addLog(state, `🎯 ${nextP.name}'s Rotating Agenda Perk: ${labels[cyc]}!`);
  }
  if (state.faction === "solar") {
    const rm = state.rooms[nextP.roomIdx];
    if (rm.threat >= 2 && rm.shields === 0 && nextP.hand.length > 0) {
      nextP.pendingDiscard = (nextP.pendingDiscard || 0) + 1;
      addLog(state, `Solar Flare! ${nextP.name} took Radiation in ${rm.name} — choose 1 card to discard!`, "threat");
    }
  }
  addLog(state, `--- ${nextP.name}'s Turn ---`);
}

function applyAction(state, seatIdx, action) {
  _activeState = state;
  if (state.winner || seatIdx !== state.turnIndex) return false;
  state.lastMovedRooms = [];
  state.lastHint = "";
  const p = state.players[seatIdx];
  const pool = state.turnPool;

  if (action.type === "shiftToEmpty") {
    if (pool.swap <= 0) return false;
    const targetCell = action.cellIdx;
    if (state.rooms.some(r => r.cellIdx === targetCell)) return false;
    const oldCell = state.rooms[p.roomIdx].cellIdx;
    state.rooms[p.roomIdx].cellIdx = targetCell;
    if (!isStationConnected(state.rooms)) {
      state.rooms[p.roomIdx].cellIdx = oldCell;
      return false;
    }
    pool.swap -= 1;
    state.lastMovedRooms = [p.roomIdx];
    addLog(state, `${p.name} shifted ${state.rooms[p.roomIdx].name} to a new dock!`);
    if (hasModule(state, "warp_coil") && !pool.warpCoilUsed) {
      pool.warpCoilUsed = true;
      drawCardsForPlayer(p, 1);
      addLog(state, `🌀 Warp Coil: 1st Swap drew 1 card!`);
    }
    return true;
  }

  if (action.type === "upgradeCard") {
    const target = p.hand[action.handIdx];
    if (!target || target.upgraded) return false;
    upgradeCardObj(target);
    addLog(state, `★ ${p.name} upgraded ${target.name}!`);
    if (hasModule(state, "med_stim") && !pool.medStimUsed) {
      pool.medStimUsed = true;
      pool.energy += 1;
      addLog(state, `💉 Med-Stim Injector: +1⚡ Energy!`);
    }
    return true;
  }

  if (action.type === "pickModule") {
    if (!state.pendingModuleDraft || !state.pendingModuleDraft[action.modIdx]) return false;
    const mod = state.pendingModuleDraft[action.modIdx];
    state.modules = state.modules || [];
    state.modules.push(mod);
    state.pendingModuleDraft = null;
    addLog(state, `🧩 Installed Ship Module: ${mod.name} (${mod.desc})`, "act2");
    return true;
  }

  if (action.type === "forcedDiscard") {
    if (!p.pendingDiscard || p.pendingDiscard <= 0 || !p.hand[action.cardIdx]) return false;
    p.pendingDiscard -= 1;
    const disc = p.hand.splice(action.cardIdx, 1)[0];
    p.discard.push(disc);
    addLog(state, `${p.name} discarded ${disc.name}.`);
    return true;
  }

  if (action.type === "playCard") {
    if (p.pendingDiscard > 0) return false;
    const card = p.hand.splice(action.handIdx, 1)[0];
    if (!card) return false;
    if (!card.exhaust) p.discard.push(card);
    else {
      state.exhaustedCount = (state.exhaustedCount || 0) + 1;
      addLog(state, `⚡ ${card.name} was Exhausted (removed from game)!`);
      if (hasModule(state, "overcharge_coil")) {
        drawCardsForPlayer(p, 1);
        addLog(state, `🔋 Overcharge Coil: Exhausting ${card.name} drew 1 card!`);
      }
    }
    if (card.effects.energy) pool.energy += card.effects.energy;
    if (card.effects.move) pool.move += card.effects.move;
    if (card.effects.clear) pool.clear += card.effects.clear;
    if (card.effects.shield) pool.shield += card.effects.shield;
    if (card.effects.swap) pool.swap += card.effects.swap;
    if (card.effects.pendingSwap) pool.pendingSwap = (pool.pendingSwap || 0) + card.effects.pendingSwap;
    if (card.effects.topDeckNextBuy) pool.topDeckNextBuy = true;
    if (card.effects.shieldBash) {
      const sh = state.rooms[p.roomIdx]?.shields || 0;
      pool.clear += Math.max(1, sh);
    }
    if (card.effects.hazardPay) {
      const th = state.rooms[p.roomIdx]?.threat || 0;
      pool.energy += Math.max(1, th);
    }
    if (card.effects.exhaustBonus && (state.exhaustedCount || 0) > 0) {
      pool.energy += 1;
    }
    if (card.effects.momentumStrike) {
      pool.clear += (pool.movedThisTurn || 0) >= 2 ? 3 : 1;
    }
    if (card.effects.discardShield && p.discard.length >= 5) {
      pool.shield += 1;
    }
    if (card.effects.draw) drawCardsForPlayer(p, card.effects.draw);
    if (card.effects.selfThreat) {
      addThreatToRoom(state, p.roomIdx, new Set());
    }
    if (card.effects.neighborThreat) {
      const nbrs = getNeighbors(p.roomIdx);
      if (nbrs.length > 0) {
        const pick = nbrs[Math.floor(Math.random() * nbrs.length)];
        addThreatToRoom(state, pick, new Set());
      }
    }
    if (card.effects.addCollapse) {
      state.collapse = Math.min(state.maxCollapse, state.collapse + card.effects.addCollapse);
    }
    if (card.effects.reduceCollapse) {
      state.collapse = Math.max(0, state.collapse - card.effects.reduceCollapse);
    }
    if (card.effects.repairFragile) {
      const rm = state.rooms[p.roomIdx];
      if (rm.overloadedOnce || rm.fragile) {
        rm.overloadedOnce = false;
        rm.fragile = false;
        addLog(state, `🔧 ${p.name} repaired hull cracks in ${rm.name}!`);
      }
    }
    if (card.effects.splashClear) {
      const nbrs = getNeighbors(p.roomIdx)
        .map(n => state.rooms[n])
        .filter(r => !r.breached && (r.threat > 0 || r.egg || r.locked))
        .sort((a, b) => b.threat - a.threat);
      if (nbrs.length > 0) {
        const nr = nbrs[0];
        if (nr.threat > 0) nr.threat -= 1;
        else if (nr.egg) nr.egg = false;
        else if (nr.locked) nr.locked = false;
        addLog(state, `🤖 Patch Drone cleared 1 hazard in neighboring ${nr.name}!`);
      }
    }
    if (card.effects.jumpToAlly) {
      const ally = state.players.find(o => o.idx !== p.idx && !o.escaped && o.roomIdx !== p.roomIdx && o.roomIdx !== state.sealedRoomIdx);
      if (ally) {
        p.roomIdx = ally.roomIdx;
        const dest = state.rooms[ally.roomIdx];
        if (!p.visitedRooms.includes(ally.roomIdx)) {
          p.visitedRooms.push(ally.roomIdx);
          trackAgenda(state, p, "explorer");
        }
        if (state.act === 2 && p.keycards.includes(dest.id) && !p.keysFound.includes(dest.id)) {
          p.keysFound.push(dest.id);
        }
        addLog(state, `📡 Emergency Beacon! ${p.name} jumped to ${ally.name} in ${dest.name}!`);
      } else {
        pool.move += 2;
        addLog(state, `📡 Emergency Beacon! No ally to jump to → gained +2 Move.`);
      }
    }
    addLog(state, `${p.name} played ${card.name}.`);
    checkWinLoss(state);
    return true;
  }

  if (action.type === "buyCard") {
    const card = state.market[action.marketIdx];
    if (!card) return false;
    const cost = getMarketCardCost(state, p, card);
    if (pool.energy < cost) return false;
    pool.energy -= cost;
    const myRoom = state.rooms[p.roomIdx];
    const inArmory = myRoom && !myRoom.breached && myRoom.id === "armory" && card.isClear;
    if (p.role === "quartermaster" && !pool.qmDiscountUsed && !inArmory) {
      pool.qmDiscountUsed = true;
    }
    if (pool.topDeckNextBuy) {
      pool.topDeckNextBuy = false;
      p.deck.unshift(card);
      addLog(state, `${p.name} bought ${card.name} (${cost}⚡) → placed on TOP of draw pile!`);
    } else {
      p.discard.push(card);
      addLog(state, `${p.name} bought ${card.name} (${cost}⚡).`);
    }
    state.market.splice(action.marketIdx, 1);
    if (state.marketDeck.length > 0) state.market.push(state.marketDeck.shift());
    if (card.blackMarket) trackAgenda(state, p, "contraband");
    if (myRoom && !myRoom.breached && myRoom.id === "foundry") {
      pool.move += 1;
      addLog(state, `⚙️ Scrap Foundry: Market buy granted +1 Move!`);
    }
    return true;
  }

  if (action.type === "clickRoom") {
    const targetIdx = action.roomIdx;
    const targetRoom = state.rooms[targetIdx];
    const myRoom = state.rooms[p.roomIdx];
    const isAdj = getNeighbors(p.roomIdx).includes(targetIdx);

    // Airlock jump to any edge room (checked before swap)
    if (pool.airlockJump && isEdgeRoom(targetIdx) && targetIdx !== p.roomIdx) {
      if (targetIdx === state.sealedRoomIdx) {
        state.lastHint = `🚫 ${targetRoom.name} is under Quarantine Seal until next turn!`;
        return true;
      }
      pool.airlockJump = false;
      p.roomIdx = targetIdx;
      addLog(state, `${p.name} airlock-jumped to ${targetRoom.name}!`);
      if (!p.visitedRooms.includes(targetIdx)) {
        p.visitedRooms.push(targetIdx);
        trackAgenda(state, p, "explorer");
      }
      if (state.act === 2 && p.keycards.includes(targetRoom.id) && !p.keysFound.includes(targetRoom.id)) {
        p.keysFound.push(targetRoom.id);
        addLog(state, `${p.name} collected Keycard in ${targetRoom.name}!`, "act2");
      }
      return true;
    }

    // Swap mode priority (unless player explicitly chose Move)
    if (action.forceAction !== "move" && pool.swap > 0 && isAdj) {
      pool.swap -= 1;
      swapRooms(state, p.roomIdx, targetIdx);
      addLog(state, `${p.name} swapped ${myRoom.name} with ${targetRoom.name}!`);
      if (hasModule(state, "warp_coil") && !pool.warpCoilUsed) {
        pool.warpCoilUsed = true;
        drawCardsForPlayer(p, 1);
        addLog(state, `🌀 Warp Coil: 1st Swap drew 1 card!`);
      }
      return true;
    }

    // Move to adjacent room (unless Medic is clearing from 1 room away or Blast Door blocks)
    const blockedByDoor = isAdj && hasBlastDoor(state, myRoom.cellIdx, targetRoom.cellIdx);
    if (blockedByDoor && pool.clear > 0) {
      pool.clear -= 1;
      const dk = doorKey(myRoom.cellIdx, targetRoom.cellIdx);
      state.blastDoors = state.blastDoors.filter(d => d !== dk);
      trackAgenda(state, p, "responder");
      addLog(state, `🚧 ${p.name} pried open the Blast Door between ${myRoom.name} & ${targetRoom.name}!`);
      return true;
    }
    const medicRemoteClear = p.role === "medic" && isAdj && pool.clear > 0 && (action.forceClear || pool.move < (targetRoom.locked ? 2 : 1));
    if (isAdj && !medicRemoteClear) {
      if (targetIdx === state.sealedRoomIdx) {
        state.lastHint = `🚫 ${targetRoom.name} is under Quarantine Seal until next turn!`;
        return true;
      }
      if (blockedByDoor) {
        state.lastHint = `🚧 Blast Door between ${myRoom.name} & ${targetRoom.name}! Spend 1 Clear to open it.`;
        return true;
      }
      const freePilot = p.role === "pilot" && pool.firstMoveFree;
      const moveCost = (targetRoom.locked ? 2 : 1);
      if (!freePilot && pool.move < moveCost) return false;
      if (freePilot) pool.firstMoveFree = false;
      else pool.move -= moveCost;
      pool.movedThisTurn = (pool.movedThisTurn || 0) + 1;
      if (hasModule(state, "kinetic_cap") && !pool.kineticUsed) {
        pool.kineticUsed = true;
        pool.energy += 1;
        addLog(state, `⚡ Kinetic Capacitor: 1st Move granted +1 Energy!`);
      }

      if (state.faction === "hive" && targetRoom.threat >= 2 && p.hand.length > 0) {
        p.pendingDiscard = (p.pendingDiscard || 0) + 1;
        addLog(state, `Hive Mind! ${p.name} entered a 2+ ${tTerm(state)} room and must choose 1 card to discard!`, "threat");
      }
      p.roomIdx = targetIdx;
      addLog(state, `${p.name} moved to ${targetRoom.name}.`);
      if (pool.pendingSwap > 0) {
        pool.swap += pool.pendingSwap;
        pool.pendingSwap = 0;
        addLog(state, `Vector Shift: +1 Swap ready!`);
      }
      if (targetRoom.id === "transit" && !targetRoom.breached && !pool.transitUsed && !freePilot) {
        pool.transitUsed = true;
        pool.move += 1;
        addLog(state, `Hyper-Tube boost! ${p.name} gained +1 Move.`);
      }
      if (!p.visitedRooms.includes(targetIdx)) {
        p.visitedRooms.push(targetIdx);
        trackAgenda(state, p, "explorer");
      }

      // Check Escape Pods keycard pickup
      if (state.act === 2 && p.keycards.includes(targetRoom.id) && !p.keysFound.includes(targetRoom.id)) {
        p.keysFound.push(targetRoom.id);
        addLog(state, `${p.name} collected Keycard in ${targetRoom.name}!`, "act2");
      }
      return true;
    }

    // Action on current room (or 1 away for Medic)
    const canReach = (targetIdx === p.roomIdx) || (p.role === "medic" && isAdj);
    if (canReach) {
      const hasClearable = (!targetRoom.breached && targetRoom.threat > 0) || targetRoom.egg || targetRoom.locked || targetRoom.dataToken || (state.bossRoomIdx === targetIdx);
      if (action.forceAction !== "shield" && pool.clear > 0 && hasClearable) {
        pool.clear -= 1;
        if (state.bossRoomIdx === targetIdx) {
          const nbrs = getNeighbors(targetIdx).filter(n => n !== p.roomIdx);
          const pushTo = nbrs.length > 0 ? nbrs[Math.floor(Math.random() * nbrs.length)] : getNeighbors(targetIdx)[0];
          if (pushTo !== undefined) state.bossRoomIdx = pushTo;
          addLog(state, `${p.name} repelled The Stalker to ${state.rooms[state.bossRoomIdx].name}!`);
        } else if (targetRoom.dataToken && state.act === 2) {
          targetRoom.dataToken = false;
          p.dataCollected += 1;
          addLog(state, `${p.name} grabbed a Data Token! (${p.dataCollected}/2)`, "act2");
        } else if (targetRoom.locked) {
          targetRoom.locked = false;
          trackAgenda(state, p, "responder");
          addLog(state, `${p.name} unlocked ${targetRoom.name}.`);
          if (state.advLevel >= 3 && state.faction === "aegis") {
            const others = state.rooms.filter(r => !r.locked && !r.breached && r.gridIdx !== targetIdx);
            if (others.length > 0) {
              const relock = others[Math.floor(Math.random() * others.length)];
              relock.locked = true;
              addLog(state, `Lv3 A.E.G.I.S. Reroute! ${relock.name} was Locked!`, "threat");
            }
          }
        } else if (targetRoom.egg) {
          targetRoom.egg = false;
          trackAgenda(state, p, "responder");
          addLog(state, `${p.name} destroyed Alien Egg in ${targetRoom.name}.`);
        } else if (!targetRoom.breached && targetRoom.threat > 0) {
          targetRoom.threat -= 1;
          pool.clearedThisTurn += 1;
          trackAgenda(state, p, "responder");
          if (p.role === "tactician" && pool.clearedThisTurn === 1) {
            pool.energy += 1;
            addLog(state, `Tactician bonus: +1 Energy!`);
          }
          if (hasModule(state, "nanite_recycler") && pool.clearedThisTurn === 2) {
            placeShieldInRoom(state, targetIdx, "Nanite Recycler", p);
          }
          addLog(state, `${p.name} cleared 1 Threat in ${targetRoom.name}.`);
          if (state.faction === "parasite") {
            const unshielded = getNeighbors(targetIdx).filter(n => !state.rooms[n].breached && state.rooms[n].shields === 0);
            if (unshielded.length > 0) {
              const spreadIdx = unshielded[Math.floor(Math.random() * unshielded.length)];
              addLog(state, `🍄 SPORE BURST! Clearing ${targetRoom.name} spread +1 Spores to ${state.rooms[spreadIdx].name}!`, "threat");
              addThreatToRoom(state, spreadIdx, new Set());
              checkWinLoss(state);
            }
          }
          syncStationEffects(state);
        }
        playSfx("clear");
        state._lastFloat = { roomId: targetRoom.id, text: `-1 ${tTerm(state)}`, color: "#4ade80", seq: (state.eventSeq || 0) + Math.random() };
        return true;
      }
      if (pool.shield > 0 && targetIdx === p.roomIdx && !targetRoom.breached) {
        pool.shield -= 1;
        placeShieldInRoom(state, targetIdx, p.name, p);
        playSfx("shield");
        state._lastFloat = { roomId: targetRoom.id, text: "+1 ⛨ Shield", color: "#fbbf24", seq: (state.eventSeq || 0) + Math.random() };
        return true;
      }
    }
    return false;
  }

  if (action.type === "useRolePassive") {
    if (pool.passiveUsed) return false;
    if (p.role === "engineer") {
      if (state.rooms[p.roomIdx].breached) return false;
      pool.passiveUsed = true;
      placeShieldInRoom(state, p.roomIdx, `${p.name} (Engineer)`, p);
      return true;
    }
    if (p.role === "hacker") {
      pool.passiveUsed = true;
      const top2 = state.threatDeck.slice(0, 2).map(c => c.name).join(" → ") || "Empty";
      const lockedRooms = state.rooms.filter(r => r.locked && !r.breached);
      let unlockMsg = "";
      if (lockedRooms.length > 0) {
        const pick = lockedRooms[Math.floor(Math.random() * lockedRooms.length)];
        pick.locked = false;
        trackAgenda(state, p, "responder");
        unlockMsg = ` Remotely unlocked ${pick.name}!`;
      } else {
        pool.energy += 1;
        unlockMsg = " No Locked rooms → gained +1⚡!";
      }
      addLog(state, `${p.name} (Hacker) scanned Threat Deck: [${top2}].${unlockMsg}`);
      setBoardEvent(state, "HACKER SCAN", `Next Threats: ${top2}.${unlockMsg}`, false);
      return true;
    }
    if (p.role === "smuggler") {
      pool.passiveUsed = true;
      const bonus = state.rooms[p.roomIdx].threat >= 1 ? 2 : 1;
      pool.energy += bonus;
      addLog(state, `${p.name} (Smuggler) siphoned +${bonus} Energy in ${state.rooms[p.roomIdx].name}!`);
      return true;
    }
    if (p.role === "navigator") {
      pool.passiveUsed = true;
      pool.swap += 1;
      addLog(state, `${p.name} (Navigator) prepped a free Room Swap!`);
      return true;
    }
    if (p.role === "archivist") {
      pool.passiveUsed = true;
      drawCardsForPlayer(p, 1);
      const gotE = p.discard.length >= 4;
      if (gotE) pool.energy += 1;
      addLog(state, `${p.name} (Archivist) drew 1 card${gotE ? " + gained +1⚡ (Discard 4+)" : ""}!`);
      return true;
    }
    if (p.role === "chrono") {
      pool.passiveUsed = true;
      if (state.threatDeck.length > 0) {
        const buried = state.threatDeck.shift();
        state.threatDeck.push(buried);
        addLog(state, `${p.name} (Chrono-Ops) buried ${buried.name} to the bottom of the Threat Deck!`);
        setBoardEvent(state, "CHRONO-OPS SHIFT", `Buried top Threat (${buried.name}) to the bottom of the deck!`, false);
      } else {
        pool.energy += 1;
        addLog(state, `${p.name} (Chrono-Ops) found empty Threat Deck → +1⚡!`);
      }
      return true;
    }
    return false;
  }

  if (action.type === "useRoomPower") {
    const room = state.rooms[p.roomIdx];
    if (pool.roomUsed || room.breached || p.roomIdx === state.sealedRoomIdx || (state.brownoutIds || []).includes(room.id)) {
      if (p.roomIdx === state.sealedRoomIdx) state.lastHint = `🚫 ${room.name} is under Quarantine Seal until next turn!`;
      else if ((state.brownoutIds || []).includes(room.id)) state.lastHint = `⚡ ${room.name} is in Reactor Brownout! Cool Reactor Core below 2.`;
      return p.roomIdx === state.sealedRoomIdx || (state.brownoutIds || []).includes(room.id);
    }
    if (room.action === "medbay" && pool.energy >= 1 && room.threat > 0) {
      pool.energy -= 1; room.threat -= 1; pool.roomUsed = true; pool.clearedThisTurn += 1;
      trackAgenda(state, p, "responder");
      if (p.role === "tactician" && pool.clearedThisTurn === 1) pool.energy += 1;
      addLog(state, `${p.name} used Medbay to clear 1 Threat.`);
      return true;
    }
    if (room.action === "hydro" && pool.energy >= 1) {
      pool.energy -= 1; drawCardsForPlayer(p, 1); pool.roomUsed = true;
      addLog(state, `${p.name} used Hydroponics to draw 1 card.`);
      return true;
    }
    if (room.action === "comms" && state.threatDeck.length > 0) {
      pool.roomUsed = true;
      addLog(state, `${p.name} peeked Comms: Next Threat is ${state.threatDeck[0].name}.`);
      return true;
    }
    if (room.action === "lab") {
      if (action.labMode === "upgrade" && pool.energy >= 2 && p.hand[action.cardIdx] && !p.hand[action.cardIdx].upgraded) {
        const upg = p.hand[action.cardIdx];
        upgradeCardObj(upg);
        pool.energy -= 2;
        pool.roomUsed = true;
        addLog(state, `★ ${p.name} spent 2⚡ & upgraded ${upg.name} in the Lab!`);
        if (hasModule(state, "med_stim") && !pool.medStimUsed) {
          pool.medStimUsed = true;
          pool.energy += 1;
          addLog(state, `💉 Med-Stim Injector: +1⚡ Energy!`);
        }
        return true;
      }
      if (pool.energy >= 1 && p.hand.some(c => c.starter)) {
        const idx = (action.cardIdx !== undefined && p.hand[action.cardIdx]?.starter) ? action.cardIdx : p.hand.findIndex(c => c.starter);
        const trashed = p.hand.splice(idx, 1)[0];
        pool.energy -= 1;
        pool.roomUsed = true;
        addLog(state, `${p.name} spent 1⚡ & trashed ${trashed.name} in the Lab.`);
        if (hasModule(state, "med_stim") && !pool.medStimUsed) {
          pool.medStimUsed = true;
          pool.energy += 1;
          addLog(state, `💉 Med-Stim Injector: +1⚡ Energy!`);
        }
        return true;
      }
    }
    if (room.action === "shield_array" && pool.energy >= 1) {
      pool.energy -= 1; pool.roomUsed = true;
      placeShieldInRoom(state, p.roomIdx, "Shield Array", p);
      return true;
    }
    if (room.action === "turret_bay" && pool.energy >= 1) {
      const nbrs = getNeighbors(p.roomIdx)
        .map(n => state.rooms[n])
        .filter(r => !r.breached && (r.threat > 0 || r.egg || r.locked))
        .sort((a, b) => b.threat - a.threat);
      if (nbrs.length > 0) {
        const nr = nbrs[0];
        pool.energy -= 1; pool.roomUsed = true;
        if (nr.threat > 0) nr.threat -= 1;
        else if (nr.egg) nr.egg = false;
        else if (nr.locked) nr.locked = false;
        trackAgenda(state, p, "responder");
        addLog(state, `🔫 ${p.name} fired Turret Bay → cleared 1 hazard in ${nr.name}!`);
        return true;
      }
    }
    if (room.action === "sensor_hub" && pool.energy >= 1) {
      const lockedNbr = getNeighbors(p.roomIdx).map(n => state.rooms[n]).find(r => !r.breached && r.locked);
      if (lockedNbr) {
        pool.energy -= 1; pool.roomUsed = true;
        lockedNbr.locked = false;
        trackAgenda(state, p, "responder");
        addLog(state, `📡 ${p.name} used Sensor Hub → unlocked ${lockedNbr.name}!`);
        return true;
      }
    }
    if (room.action === "aux_gen" && room.threat === 0) {
      pool.energy += 1; pool.roomUsed = true;
      addLog(state, `⚡ ${p.name} tapped Aux Generator for +1 Energy.`);
      return true;
    }
    if (room.action === "obs_deck" && room.threat === 0) {
      pool.move += 1; pool.roomUsed = true;
      addLog(state, `🔭 ${p.name} plotted route from Obs Deck (+1 Move).`);
      return true;
    }
    if (room.action === "coolant_loop" && pool.energy >= 1) {
      const rc = state.rooms.find(r => r.id === "reactor");
      if (rc && !rc.breached && rc.threat > 0) {
        pool.energy -= 1; rc.threat -= 1; pool.roomUsed = true;
        syncStationEffects(state);
        addLog(state, `❄️ ${p.name} vented Coolant Loop → cooled Reactor Core (-1)!`);
        return true;
      }
    }
    if (room.action === "data_vault" && pool.energy >= 2) {
      pool.energy -= 2; drawCardsForPlayer(p, 2); pool.roomUsed = true;
      addLog(state, `💾 ${p.name} decrypted Data Vault → drew 2 cards!`);
      return true;
    }
    if (room.action === "bulkhead_relay" && pool.energy >= 1) {
      const nbrs = getNeighbors(p.roomIdx).map(n => state.rooms[n]).filter(r => !r.breached).sort((a, b) => b.threat - a.threat);
      if (nbrs.length > 0) {
        pool.energy -= 1; pool.roomUsed = true;
        placeShieldInRoom(state, nbrs[0].gridIdx, `Bulkhead Relay (${p.name})`, p);
        return true;
      }
    }
    if (room.action === "cargo" && (state.players.length === 1 || state.players.some(o => o.idx !== p.idx && !o.escaped && o.roomIdx === p.roomIdx))) {
      pool.energy += 1; pool.roomUsed = true;
      addLog(state, `${p.name} gained +1 Energy in Cargo Bay.`);
      return true;
    }
    if (room.action === "engines" && pool.energy >= 2) {
      pool.energy -= 2; pool.swap += 1; pool.roomUsed = true;
      addLog(state, `${p.name} fired Engines (2⚡ → +1 Swap).`);
      return true;
    }
    if (room.action === "airlock" && pool.move >= 2) {
      pool.move -= 2; pool.airlockJump = true; pool.roomUsed = true;
      addLog(state, `${p.name} opened the Airlock! Click any outer-edge room to jump there.`);
      return true;
    }
    if ((room.action === "tele_a" || room.action === "tele_b") && pool.move >= 1) {
      const destId = room.action === "tele_a" ? "tele_b" : "tele_a";
      const destRoom = state.rooms.find(r => r.id === destId);
      if (destRoom && !destRoom.breached && destRoom.gridIdx !== state.sealedRoomIdx) {
        pool.move -= 1; pool.roomUsed = true;
        if (state.faction === "hive" && destRoom.threat >= 2 && p.hand.length > 0) {
          p.pendingDiscard = (p.pendingDiscard || 0) + 1;
          addLog(state, `Hive Mind! ${p.name} teleported into a 2+ ${tTerm(state)} room and must choose 1 card to discard!`, "threat");
        }
        p.roomIdx = destRoom.gridIdx;
        addLog(state, `${p.name} teleported to ${destRoom.name}!`);
        if (!p.visitedRooms.includes(destRoom.gridIdx)) {
          p.visitedRooms.push(destRoom.gridIdx);
          trackAgenda(state, p, "explorer");
        }
        if (state.act === 2 && p.keycards.includes(destRoom.id) && !p.keysFound.includes(destRoom.id)) {
          p.keysFound.push(destRoom.id);
          addLog(state, `${p.name} collected Keycard in ${destRoom.name}!`, "act2");
        }
        return true;
      }
    }
    state.lastHint = `Cannot use ${room.name} right now (check Energy, Move, or room conditions).`;
    return true;
  }

  if (action.type === "attemptEscape") {
    if (state.act !== 2 || p.escaped) return false;
    const room = state.rooms[p.roomIdx];
    const rts = state.routes;
    const reactor = state.rooms.find(r => r.id === "reactor");
    const reactorOffline = reactor && (reactor.breached || reactor.threat >= 2);
    const baySafe = !room.breached && room.threat === 0 && !room.locked && room.gridIdx !== state.sealedRoomIdx && !reactorOffline;

    const finishEscapeTurn = () => {
      checkWinLoss(state);
      if (!state.winner) {
        p.discard.push(...p.hand);
        p.hand = [];
        drawCardsForPlayer(p, state.handSize || 5);
        if (state.skipThreatThisTurn) {
          state.skipThreatThisTurn = false;
          addLog(state, "Emergency Stasis froze the station — 0 enemy cards drawn this turn!", "act2");
        } else {
          for (let i = 0; i < getThreatDrawCount(state); i++) drawOneThreat(state);
        }
        checkWinLoss(state);
        if (!state.winner) advanceTurn(state);
      }
    };

    if (action.route === "pods" && rts.pods && room.id === rts.pods.roomId && baySafe && !rts.pods.claimedBy && p.keysFound.length >= 1 && pool.energy >= 4) {
      rts.pods.claimedBy = p.name;
      p.escaped = true; p.escapeMethod = rts.pods.name;
      addLog(state, `${p.name} escaped via ${rts.pods.name}!`, "act2");
      finishEscapeTurn();
      return true;
    }
    if (action.route === "heist" && rts.heist && room.id === rts.heist.roomId && baySafe && !rts.heist.claimedBy && p.dataCollected >= 2 && pool.energy >= 3) {
      rts.heist.claimedBy = p.name;
      p.escaped = true; p.escapeMethod = rts.heist.name;
      addLog(state, `${p.name} transmitted the Black Box at ${rts.heist.roomName} & escaped!`, "act2");
      finishEscapeTurn();
      return true;
    }
    if (action.route === "cryo" && rts.cryo && room.id === rts.cryo.roomId && baySafe && !rts.cryo.claimedBy && p.keysFound.length >= 1 && p.dataCollected >= 1 && pool.energy >= 4) {
      rts.cryo.claimedBy = p.name;
      p.escaped = true; p.escapeMethod = rts.cryo.name;
      addLog(state, `${p.name} escaped via ${rts.cryo.name}!`, "act2");
      finishEscapeTurn();
      return true;
    }
    if (action.route === "shuttle" && rts.shuttle && room.id === rts.shuttle.roomId && baySafe && !rts.shuttle.claimedBy && p.keysFound.length >= 1 && pool.energy >= 4) {
      rts.shuttle.claimedBy = p.name;
      p.escaped = true; p.escapeMethod = rts.shuttle.name;
      addLog(state, `${p.name} escaped via ${rts.shuttle.name}!`, "act2");
      finishEscapeTurn();
      return true;
    }
    if (action.route === "cure" && rts.cure && room.id === rts.cure.roomId && baySafe && !rts.cure.claimedBy && p.dataCollected >= 1 && pool.energy >= 4) {
      rts.cure.claimedBy = p.name;
      p.escaped = true; p.escapeMethod = rts.cure.name;
      addLog(state, `${p.name} synthesized the Bio-Cure at ${rts.cure.roomName} & escaped!`, "act2");
      finishEscapeTurn();
      return true;
    }
    if (action.route === "sacrifice" && room.id === "reactor" && !room.breached && room.threat === 0 && state.collapse >= (state.maxCollapse - 3) && state.collapse <= (state.maxCollapse - 1) && pool.energy >= 4) {
      state.winner = `HEROIC SACRIFICE VICTORY! (${p.name} purged the Core — Fleet Saved!)`;
      addLog(state, `${p.name} triggered the Reactor Purge! Everyone aboard perished, but the Threat is wiped out!`, "act2");
      return true;
    }
    return false;
  }

  if (action.type === "agendaReward") {
    if (!p.agendaPendingChoice) return false;
    p.agendaPendingChoice = false;
    if (action.choice === "burst") {
      pool.energy += 2;
      drawCardsForPlayer(p, 1);
      addLog(state, `🎯 ${p.name} claimed Agenda Burst (+2⚡ & Draw 1)!`, "act2");
    } else if (action.choice === "perm") {
      p.permMoveBonus = (p.permMoveBonus || 0) + 1;
      pool.move += 1;
      addLog(state, `🎯 ${p.name} claimed Permanent +1 Move every turn!`, "act2");
    }
    return true;
  }

  if (action.type === "trashCard") {
    if (action.handIdx === undefined || !p.hand[action.handIdx]?.starter) return false;
    const trashed = p.hand.splice(action.handIdx, 1)[0];
    addLog(state, `${p.name} scrapped ${trashed.name} permanently.`);
    return true;
  }

  if (action.type === "assist") {
    if (pool.assistUsed) return false;
    const ally = state.players.find(o => o.idx !== p.idx && !o.escaped && (o.roomIdx === p.roomIdx || (p.role === "medic" && getNeighbors(p.roomIdx).includes(o.roomIdx))));
    if (!ally || p.hand.length === 0) return false;
    const cIdx = (action.cardIdx !== undefined && p.hand[action.cardIdx]) ? action.cardIdx : (p.hand.length - 1);
    pool.assistUsed = true;
    const card = p.hand.splice(cIdx, 1)[0];
    ally.hand.push(card);
    addLog(state, `${p.name} gave ${card.name} to ${ally.name}.`);
    return true;
  }

  if (action.type === "emergencyStasis") {
    if (state.stasisUsed || pool.energy < 3) return false;
    const routeRoomIds = Object.values(state.routes || {}).map(r => r.roomId).filter(Boolean);
    const critical = ["reactor", "hangar", "comms", "cryo", ...routeRoomIds];
    const candidates = state.rooms.filter(r => !r.breached && !critical.includes(r.id));
    if (candidates.length === 0) return false;
    pool.energy -= 3;
    state.stasisUsed = true;
    state.skipThreatThisTurn = true;
    const sacrificed = candidates[Math.floor(Math.random() * candidates.length)];
    sacrificed.breached = true;
    addLog(state, `EMERGENCY STASIS! ${p.name} spent 3⚡ & vented ${sacrificed.name} (💀 BREACHED) to skip the enemy turn!`, "act2");
    setBoardEvent(state, "EMERGENCY STASIS ACTIVATED", `${sacrificed.name} was permanently vented (💀) to freeze the enemy this turn!`, true);
    return true;
  }

  if (action.type === "endTurn") {
    if (p.pendingDiscard > 0 && p.hand.length > 0) return false;
    p.pendingDiscard = 0;
    state.lastMovedRooms = [];
    // Hydroponics Life Support check
    const hydro = state.rooms.find(r => r.id === "hydroponics");
    const oxygenLow = hydro && (hydro.breached || hydro.threat >= 2) && state.rooms[p.roomIdx].threat >= 1;
    p.discard.push(...p.hand);
    p.hand = [];
    drawCardsForPlayer(p, state.handSize || 5);
    if (oxygenLow && p.hand.length > 0) {
      p.discard.push(p.hand.pop());
      addLog(state, `🌿 Oxygen Low (Hydroponics >= 2)! ${p.name} starts next turn with -1 card!`, "threat");
    }
    if (state.sealedRoomIdx !== null) {
      addLog(state, `🔓 Quarantine Seal lifted on ${state.rooms[state.sealedRoomIdx]?.name || "room"}.`);
      state.sealedRoomIdx = null;
    }

    if (state.skipThreatThisTurn) {
      state.skipThreatThisTurn = false;
      addLog(state, "Emergency Stasis froze the station — 0 enemy cards drawn this turn!", "act2");
    } else {
      const threats = getThreatDrawCount(state);
      for (let i = 0; i < threats; i++) {
        drawOneThreat(state);
      }
    }

    checkWinLoss(state);
    if (!state.winner) {
      advanceTurn(state);
    }
    return true;
  }

  return false;
}

// ---------------- UI & NETWORKING ----------------
function getMySeat() {
  if (!G) return 0;
  if (net.mode === "local") return G.turnIndex;
  const idx = G.players.findIndex(p => p.peerId === net.myPeerId);
  return idx === -1 ? 0 : idx;
}

function sendAction(action) {
  if (action.type === "buyCard") playSfx("buy");
  else playSfx("click");
  if (net.mode === "client") {
    net.hostConn.send({ type: "action", action });
  } else {
    const seat = getMySeat();
    const noUndo = ["endTurn", "attemptEscape", "emergencyStasis", "forcedDiscard"].includes(action.type);
    const snap = (!noUndo && G) ? JSON.stringify(G) : null;
    if (applyAction(G, seat, action)) {
      if (noUndo) undoStack = [];
      else if (snap) {
        undoStack.push(snap);
        if (undoStack.length > 25) undoStack.shift();
      }
      broadcastState();
      renderGame();
    }
  }
}

function broadcastState() {
  if (net.mode !== "host") return;
  net.conns = net.conns.filter(c => c && c.open);
  for (const c of net.conns) {
    try { c.send({ type: "state", state: G }); } catch (_) {}
  }
}

function renderLobby() {
  const list = document.getElementById("lobby-players-list");
  list.innerHTML = "";
  const roleKeys = Object.keys(ROLES);
  for (let i = 0; i < 4; i++) {
    const p = net.lobbyPlayers[i];
    const div = document.createElement("div");
    div.className = "player-slot";
    if (p) {
      const isMe = (p.peerId === net.myPeerId);
      const opts = roleKeys.map(rk => `<option value="${rk}" ${p.role === rk ? "selected" : ""}>${ROLES[rk].name}</option>`).join("");
      div.innerHTML = `<strong>${p.name}</strong>` +
        (isMe ? `<select class="lobby-role-select">${opts}</select>` : `<span class="muted">Role: ${ROLES[p.role || roleKeys[i % roleKeys.length]].name}</span>`);
      if (isMe) {
        div.querySelector("select").onchange = (e) => {
          const newRole = e.target.value;
          if (net.mode === "host") {
            p.role = newRole;
            renderLobby();
            net.conns.forEach(c => c.open && c.send({ type: "lobby", players: net.lobbyPlayers }));
          } else if (net.mode === "client") {
            net.hostConn.send({ type: "pickRole", role: newRole });
          }
        };
      }
    } else {
      div.innerHTML = `<strong class="muted">Open Slot ${i + 1}</strong><span class="muted">Waiting...</span>`;
    }
    list.appendChild(div);
  }
  document.getElementById("lobby-status").textContent = `Players in lobby: ${net.lobbyPlayers.length} / 4 (2–4 recommended)`;
  const startBtn = document.getElementById("btn-start-game");
  if (net.mode === "host") {
    startBtn.classList.remove("hidden");
    startBtn.disabled = net.lobbyPlayers.length < 1;
  }
}

function renderGame() {
  if (!G) return;
  _activeState = G;
  document.getElementById("lobby-screen").classList.add("hidden");
  document.getElementById("game-screen").classList.remove("hidden");

  const mySeat = getMySeat();
  const me = G.players[mySeat];
  const isMyTurn = (G.turnIndex === mySeat) && !G.winner;

  // Top bar
  const phaseBadge = document.getElementById("phase-badge");
  if (G.gameMode === "endless") {
    phaseBadge.textContent = `ENDLESS: RD ${G.round}`;
    phaseBadge.className = "badge act2";
  } else {
    phaseBadge.textContent = G.act === 1 ? "ACT 1: CO-OP" : "ACT 2: EVACUATION";
    phaseBadge.className = `badge ${G.act === 1 ? "act1" : "act2"}`;
  }

  const fBadge = document.getElementById("faction-badge");
  fBadge.textContent = `${FACTIONS[G.faction].name} (Lv ${G.advLevel || 1})`;
  fBadge.setAttribute("data-tip", `${FACTIONS[G.faction].name} (Level ${G.advLevel || 1}):\n${FACTIONS[G.faction].rule}`);

  const pips = document.getElementById("collapse-pips");
  pips.innerHTML = "";
  for (let i = 1; i <= G.maxCollapse; i++) {
    const d = document.createElement("div");
    d.className = "collapse-pip" + (i <= G.collapse ? " filled" : "");
    pips.appendChild(d);
  }
  document.getElementById("collapse-count").textContent = `${G.collapse} / ${G.maxCollapse}`;
  const activeP = G.players[G.turnIndex];
  document.getElementById("turn-indicator").textContent = G.winner
    ? `WINNER: ${G.winner}`
    : `Turn: ${activeP.name}${activeP.disconnected ? " (Offline)" : ""}`;
  document.getElementById("btn-restart").classList.toggle("hidden", net.mode === "client");

  // Market
  document.getElementById("market-deck-count").textContent = `${G.marketDeck.length} left`;
  const mList = document.getElementById("market-list");
  mList.innerHTML = "";
  G.market.forEach((c, idx) => {
    const cost = getMarketCardCost(G, me, c);
    const el = document.createElement("div");
    el.className = "market-item" + (c.blackMarket ? " black-market" : "");
    el.setAttribute("data-tip", getCardTooltip(c, G));
    el.innerHTML = `
      <img src="${c.art}" alt="${c.name}" />
      <div>${c.blackMarket ? `<span class="bm-tag">Black Market</span>` : (c.exhaust ? `<span class="exhaust-tag">One-Shot Exhaust</span>` : "")}<h4>${c.name}</h4><p>${fmtThreat(c.desc)}</p></div>
      <button class="btn small primary" ${(!isMyTurn || G.turnPool.energy < cost) ? "disabled" : ""}>${cost}⚡</button>
    `;
    el.querySelector("button").onclick = () => sendAction({ type: "buyCard", marketIdx: idx });
    mList.appendChild(el);
  });

  // 6x4 Station Grid (12 rooms + 12 empty space cells)
  const grid = document.getElementById("station-grid");
  grid.innerHTML = "";
  if (G.overloadSeq && G.overloadSeq !== window._lastOverloadSeq) {
    window._lastOverloadSeq = G.overloadSeq;
    grid.classList.remove("shake");
    void grid.offsetWidth;
    grid.classList.add("shake");
  }
  const adjSet = new Set(getNeighbors(me.roomIdx));
  const cellToRoom = new Map();
  G.rooms.forEach((rm, idx) => cellToRoom.set(rm.cellIdx, idx));

  for (let cell = 0; cell < 24; cell++) {
    if (!cellToRoom.has(cell)) {
      const empty = document.createElement("div");
      let canShiftHere = false;
      if (isMyTurn && G.turnPool.swap > 0 && G.rooms.some((r, rIdx) => rIdx !== me.roomIdx && areCellsAdjacent(r.cellIdx, cell))) {
        const oldC = G.rooms[me.roomIdx].cellIdx;
        G.rooms[me.roomIdx].cellIdx = cell;
        canShiftHere = isStationConnected(G.rooms);
        G.rooms[me.roomIdx].cellIdx = oldC;
      }
      empty.className = "empty-cell" + (canShiftHere ? " shift-target" : "");
      if (canShiftHere) {
        empty.textContent = "⇄ SHIFT HERE";
        empty.onclick = () => sendAction({ type: "shiftToEmpty", cellIdx: cell });
      }
      grid.appendChild(empty);
      continue;
    }

    const idx = cellToRoom.get(cell);
    const rm = G.rooms[idx];
    const limit = getOverloadLimit(G, idx);
    const tile = document.createElement("div");
    tile.className = "room-tile";
    tile.setAttribute("data-room-id", rm.id);
    if (idx === me.roomIdx) tile.classList.add("my-room");
    else if (adjSet.has(idx) || (G.turnPool.airlockJump && isEdgeRoom(idx))) tile.classList.add("adj-room");
    if (rm.threat >= limit - 1) tile.classList.add("danger");
    if (rm.threat >= 1 && !rm.breached) tile.classList.add("infected", `inf-${G.faction}`);
    if (G.faction === "stalker" && G.bossRoomIdx !== null && getNeighbors(G.bossRoomIdx).includes(idx)) {
      tile.classList.add("stalker-range");
    }
    if (rm.breached) tile.classList.add("breached-room");
    else if (rm.overloadedOnce) tile.classList.add("overloaded-once");
    if ((G.brownoutIds || []).includes(rm.id)) tile.classList.add("brownout-room");
    if ((G.lastMovedRooms || []).includes(idx)) tile.classList.add("room-moved");

    const pawnsHtml = G.players.filter(pl => !pl.escaped && pl.roomIdx === idx).map(pl =>
      `<span class="pawn-dot" style="background:${ROLES[pl.role].color}"><img class="pawn-avatar" src="${ROLES[pl.role].avatar}" alt="${pl.name}" />${pl.name}</span>`
    ).join("");

    let pipHtml = "";
    const pipTotal = Math.max(limit, rm.threat);
    for (let t = 1; t <= pipTotal; t++) {
      pipHtml += `<span class="t-pip ${t <= rm.threat ? `on ${G.faction}` : ""}"></span>`;
    }

    const badges = [
      G.bossRoomIdx === idx ? `<span class="room-token-badge boss" data-tip="The Stalker Boss! Spend 1 Clear in its room to push it back."><img class="pawn-avatar" src="assets/boss_stalker.jpg" alt="Boss" /> BOSS</span>` : "",
      rm.breached ? `<span class="room-token-badge breached" data-tip="Breached: Permanently offline & unfixable. Future hits spill directly into +1 Collapse!">${SVG_ICONS.breached}</span>` : "",
      (!rm.breached && rm.overloadedOnce) ? `<span class="room-token-badge overloaded-warn" data-tip="Cracked (⚠1x): Overload limit reduced to ${limit} — next Overload will Breach this room! (Repair with Hull Reinforcer)">⚠${limit}</span>` : "",
      (G.brownoutIds || []).includes(rm.id) ? `<span class="room-token-badge brownout" data-tip="Reactor Brownout: Room action offline until Reactor Core drops below 2 Threat.">⚡</span>` : "",
      rm.shields > 0 ? `<span class="room-token-badge shield" data-tip="Shields (${rm.shields}): Blocks 1 Threat per Shield. 3+ Shields short-circuit a neighbor!">${SVG_ICONS.shield}${rm.shields}</span>` : "",
      rm.egg ? `<span class="room-token-badge egg" data-tip="Alien Egg: Room Overloads at 2. Spend 1 Clear to destroy before Infestation hatches it!">${SVG_ICONS.egg}</span>` : "",
      rm.locked ? `<span class="room-token-badge lock" data-tip="Locked: Costs 2 Move to enter, or spend 1 Clear to unlock.">${SVG_ICONS.lock}</span>` : "",
      rm.dataToken ? `<span class="room-token-badge data" data-tip="Data Token: Spend 1 Clear in this room to collect for Act 2 Escapes & Goals.">${SVG_ICONS.data}</span>` : "",
      (G.act === 2 && me.keycards.includes(rm.id) && !me.keysFound.includes(rm.id)) ? `<span class="room-token-badge keycard" data-tip="Your Keycard: Move into this room to collect for Act 2 Escapes.">🔑</span>` : "",
      rm.hauntAnchor ? `<span class="room-token-badge anchor" data-tip="Haunt Anchor: Crew stood here when Act 2 began — must be at 0 Threat for Team Victory!">⚓</span>` : "",
      rm.entangled ? `<span class="room-token-badge entangled" data-tip="Quantum Entangled: Distortion hitting this room also hits its entangled partner!">🔗 ENTANGLED</span>` : ""
    ].filter(Boolean).join("");

    const rRow = Math.floor(cell / 6), rCol = cell % 6;
    const corridors = [
      rRow > 0 && cellToRoom.has(cell - 6) ? `<div class="corr-n${hasBlastDoor(G, cell, cell - 6) ? " corr-door" : ""}"></div>` : "",
      rRow < 3 && cellToRoom.has(cell + 6) ? `<div class="corr-s${hasBlastDoor(G, cell, cell + 6) ? " corr-door" : ""}"></div>` : "",
      rCol > 0 && cellToRoom.has(cell - 1) ? `<div class="corr-w${hasBlastDoor(G, cell, cell - 1) ? " corr-door" : ""}"></div>` : "",
      rCol < 5 && cellToRoom.has(cell + 1) ? `<div class="corr-e${hasBlastDoor(G, cell, cell + 1) ? " corr-door" : ""}"></div>` : ""
    ].join("");

    const hasClearTarget = (!rm.breached && rm.threat > 0) || rm.egg || rm.locked || (G.act === 2 && rm.dataToken) || G.bossRoomIdx === idx;
    const showHereChoice = isMyTurn && idx === me.roomIdx && !rm.breached && G.turnPool.clear > 0 && hasClearTarget && G.turnPool.shield > 0;
    const showAdjMoveSwap = isMyTurn && adjSet.has(idx) && G.turnPool.swap > 0 && (G.turnPool.move > 0 || (me.role === "pilot" && G.turnPool.firstMoveFree));

    const isNewFloat = G._lastFloat && G._lastFloat.roomId === rm.id && G._lastFloat.seq !== window._shownFloatSeq;
    if (isNewFloat) {
      tile.classList.add(G._lastFloat.fx || (G._lastFloat.text.includes("Shield") ? "fx-shield" : "fx-clear"));
    }
    const floatHtml = isNewFloat
      ? `<div class="room-float-pop" style="color:${G._lastFloat.color};">${G._lastFloat.text}</div>`
      : "";

    tile.innerHTML = `
      ${corridors}
      <img class="room-bg" src="${rm.art}" alt="${rm.name}" />
      ${floatHtml}
      <div class="room-overlay">
        <div class="room-top">
          <span class="room-name">${rm.name}</span>
          <span class="room-badges">${badges}</span>
        </div>
        <div class="room-mid">${pawnsHtml}</div>
        <div class="room-bottom">
          <div class="room-rule" data-tip="${rm.name}: ${fmtThreat(rm.rule)}">${fmtThreat(rm.rule)}</div>
          <div class="threat-row">
            <div class="threat-pips">${pipHtml}</div>
            ${(idx === me.roomIdx && rm.action && !rm.breached && !(G.brownoutIds || []).includes(rm.id) && isMyTurn && !G.turnPool.roomUsed) ? `<button class="room-use-btn">Use</button>` : ""}
            ${showHereChoice ? `<button class="room-clear-btn">⌖ Clear</button><button class="room-shield-btn">⛨ Shield</button>` : ""}
            ${showAdjMoveSwap ? `<button class="room-move-btn">➤ Move</button><button class="room-swap-btn">⇄ Swap</button>` : ""}
            ${(me.role === "medic" && adjSet.has(idx) && isMyTurn && G.turnPool.clear > 0 && hasClearTarget) ? `<button class="room-clear-btn">⌖ Clear</button>` : ""}
          </div>
        </div>
      </div>
    `;
    const useBtn = tile.querySelector(".room-use-btn");
    if (useBtn) {
      useBtn.onclick = (e) => {
        e.stopPropagation();
        if (rm.action === "lab") {
          const canTrash = G.turnPool.energy >= 1 && me.hand.some(c => c.starter);
          const canUpg = G.turnPool.energy >= 2 && me.hand.some(c => !c.upgraded);
          if (canUpg && canTrash) {
            document.getElementById("modal-title").textContent = "Lab — Choose Operation";
            document.getElementById("modal-body").innerHTML = `
              <div style="display:flex;flex-direction:column;gap:8px;">
                <button id="btn-lab-trash" class="btn secondary">🧪 Trash 1 Starter Card (1⚡)</button>
                <button id="btn-lab-upgrade" class="btn primary">★ Upgrade 1 Card in Hand (2⚡)</button>
              </div>
            `;
            document.getElementById("modal-overlay").classList.remove("hidden");
            document.getElementById("btn-lab-trash").onclick = () => {
              openCardPicker("Lab — Choose a Starter Card to Trash (1⚡)", c => c.starter, (cIdx) => sendAction({ type: "useRoomPower", labMode: "trash", cardIdx: cIdx }));
            };
            document.getElementById("btn-lab-upgrade").onclick = () => {
              openCardPicker("Lab — Choose a Card to Upgrade (2⚡)", c => !c.upgraded, (cIdx) => sendAction({ type: "useRoomPower", labMode: "upgrade", cardIdx: cIdx }));
            };
          } else if (canUpg) {
            openCardPicker("Lab — Choose a Card to Upgrade (2⚡)", c => !c.upgraded, (cIdx) => sendAction({ type: "useRoomPower", labMode: "upgrade", cardIdx: cIdx }));
          } else if (canTrash) {
            openCardPicker("Lab — Choose a Starter Card to Trash (1⚡)", c => c.starter, (cIdx) => sendAction({ type: "useRoomPower", labMode: "trash", cardIdx: cIdx }));
          }
        } else {
          sendAction({ type: "useRoomPower" });
        }
      };
    }
    const clrBtn = tile.querySelector(".room-clear-btn");
    if (clrBtn) {
      clrBtn.onclick = (e) => { e.stopPropagation(); sendAction({ type: "clickRoom", roomIdx: idx, forceClear: true, forceAction: "clear" }); };
    }
    const shBtn = tile.querySelector(".room-shield-btn");
    if (shBtn) {
      shBtn.onclick = (e) => { e.stopPropagation(); sendAction({ type: "clickRoom", roomIdx: idx, forceAction: "shield" }); };
    }
    const mvBtn = tile.querySelector(".room-move-btn");
    if (mvBtn) {
      mvBtn.onclick = (e) => { e.stopPropagation(); sendAction({ type: "clickRoom", roomIdx: idx, forceAction: "move" }); };
    }
    const swBtn = tile.querySelector(".room-swap-btn");
    if (swBtn) {
      swBtn.onclick = (e) => { e.stopPropagation(); sendAction({ type: "clickRoom", roomIdx: idx, forceAction: "swap" }); };
    }
    tile.onclick = () => { if (isMyTurn) sendAction({ type: "clickRoom", roomIdx: idx }); };
    grid.appendChild(tile);
  }

  document.getElementById("action-hint").textContent = G.lastHint || "Play cards from your hand, then click rooms to Move, Clear, or Swap.";

  // Scenario & Log
  const facObj = FACTIONS[G.faction];
  const sBox = document.getElementById("scenario-box");
  if (sBox && facObj) {
    let hdr = sBox.querySelector(".scenario-hdr");
    if (!hdr) {
      const h3 = sBox.querySelector("h3");
      hdr = document.createElement("div");
      hdr.className = "scenario-hdr";
      h3.replaceWith(hdr);
    }
    hdr.innerHTML = `<img class="faction-portrait" src="${facObj.art}" alt="${facObj.name}" /><div><h3>Mission Status</h3><span class="faction-sub">${facObj.name}</span></div>`;
  }
  const sDesc = document.getElementById("scenario-desc");
  const escDiv = document.getElementById("escape-progress");
  if (G.gameMode === "endless") {
    const bonus = Math.floor((G.round - 1) / 5);
    const nextSpike = Math.ceil(G.round / 5) * 5 + 1;
    let best = 0;
    try { best = parseInt(localStorage.getItem("sector9_best_endless") || "0", 10); } catch (_) {}
    sDesc.innerHTML = `<strong>Endless Survival Mode:</strong> Survive as many rounds as possible! Threat draws escalate by <strong>+1 every 5 rounds</strong> (Current: <strong>+${bonus}</strong>, next spike at Rd ${nextSpike}).<br>${best > 0 ? `<em>Personal Best: ${best} rounds</em><br>` : ""}<br><em>Faction (${FACTIONS[G.faction].name}): ${FACTIONS[G.faction].rule}</em>`;
    escDiv.innerHTML = "";
  } else if (G.act === 1) {
    sDesc.innerHTML = `Survive Act 1 together and build your decks! <strong>Protocol Fracture</strong> triggers when Station Collapse hits <strong>${G.act2Trigger} / ${G.maxCollapse}</strong>.<br><br><em>Faction (${FACTIONS[G.faction].name}): ${FACTIONS[G.faction].rule}</em>`;
    escDiv.innerHTML = "";
  } else {
    const findRm = id => G.rooms.find(r => r.id === id);
    const rts = G.routes;
    const statusOf = (rt, rm) => rm.breached ? "💀 DESTROYED" : (rt.claimedBy ? `✅ ${rt.claimedBy}` : "OPEN");

    const sacMin = G.maxCollapse - 3, sacMax = G.maxCollapse - 1;
    let routeLines = "";
    if (rts.pods) routeLines += `🚀 <strong>${rts.pods.roomName}</strong> (🔑1 + 4⚡): ${statusOf(rts.pods, findRm(rts.pods.roomId))}<br>`;
    if (rts.heist) routeLines += `📡 <strong>${rts.heist.roomName}</strong> (💾2 + 3⚡): ${statusOf(rts.heist, findRm(rts.heist.roomId))}<br>`;
    if (rts.cryo) routeLines += `❄️ <strong>${rts.cryo.roomName}</strong> (🔑1 + 💾1 + 4⚡): ${statusOf(rts.cryo, findRm(rts.cryo.roomId))}<br>`;
    if (rts.shuttle) routeLines += `🛸 <strong>${rts.shuttle.roomName}</strong> (🔑1 + 4⚡): ${statusOf(rts.shuttle, findRm(rts.shuttle.roomId))}<br>`;
    if (rts.cure) routeLines += `🧬 <strong>${rts.cure.roomName}</strong> (💾1 + 4⚡): ${statusOf(rts.cure, findRm(rts.cure.roomId))}<br>`;

    const tg = G.teamGoal;
    let tgProg = "";
    const totalData = G.players.reduce((s, p) => s + (p.dataCollected || 0), 0);
    if (tg) {
      if (tg.id === "contain") {
        const cleanCount = G.rooms.filter(r => !r.breached && r.threat === 0 && !r.egg).length;
        const needClean = G.rooms.filter(r => !r.breached).length;
        tgProg = `${cleanCount}/${needClean} clean, ${totalData}/1 Data`;
      } else if (tg.id === "shields") {
        const sc = G.rooms.filter(r => !r.breached && r.shields > 0).length;
        tgProg = `${sc}/7 Shielded`;
      } else if (tg.id === "sweep") {
        const tot = G.rooms.reduce((s, r) => s + (r.breached ? 0 : r.threat), 0);
        tgProg = `${tot} total ${tTerm()} (need ≤2)`;
      } else if (tg.id === "power") {
        const ok = ["reactor", "bridge", "engines", "comms"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0;
        }).length;
        tgProg = `${ok}/4 Core, ${(G.blastDoors || []).length} Doors`;
      } else if (tg.id === "perimeter") {
        const bad = G.rooms.filter((r, i) => isEdgeRoom(i) && !r.breached && (r.threat > 0 || r.egg)).length;
        tgProg = `${bad} edge left, ${totalData}/1 Data`;
      } else if (tg.id === "meltdown") {
        const ok = ["reactor", "engines"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
        }).length;
        tgProg = `${ok}/2 Shielded+0, ${totalData}/1 Data`;
      } else if (tg.id === "lifesupport") {
        const ok = ["hydroponics", "medbay"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
        }).length;
        tgProg = `${ok}/2 Shielded+0, ${(G.brownoutIds || []).length} Brownout`;
      } else if (tg.id === "uplink") {
        const ok = ["comms", "lab"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0;
        }).length;
        tgProg = `${ok}/2 at 0, ${totalData}/2 Data`;
      } else if (tg.id === "quarantine_win") {
        const bad = G.rooms.filter(r => !r.breached && (r.locked || r.egg)).length;
        const rc = G.rooms.find(r => r.id === "reactor");
        const rcOk = rc && !rc.breached && rc.threat === 0 ? 1 : 0;
        tgProg = `${bad} locked/egg left, Reactor ${rcOk}/1`;
      } else if (tg.id === "relay") {
        const ok = ["tele_a", "tele_b", "transit"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
        }).length;
        tgProg = `${ok}/3 Shielded+0, ${totalData}/1 Data`;
      } else if (tg.id === "beacon_grid") {
        const oz = G.rooms.filter(r => r.id !== "reactor" && r.id !== "bridge" && !r.breached && r.threat === 0).length;
        tgProg = `${oz}/5+ clean rooms, ${(G.brownoutIds || []).length} Brownout`;
      } else if (tg.id === "data_sweep") {
        tgProg = `${(G.blastDoors || []).length} Doors, ${totalData}/2 Data`;
      } else if (tg.id === "defense_net") {
        const rc = G.rooms.find(r => r.id === "reactor");
        const rcOk = rc && !rc.breached && rc.threat === 0 && rc.shields > 0 ? 1 : 0;
        tgProg = `Core ${rcOk}/1, ${totalData}/1 Data`;
      } else if (tg.id === "aux_power") {
        const ok = ["reactor", "aux_gen", "coolant_loop"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0;
        }).length;
        tgProg = `${ok}/3 at 0, ${(G.brownoutIds || []).length} Brownout`;
      } else if (tg.id === "deep_scan") {
        const ok = ["sensor_hub", "data_vault"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
        }).length;
        tgProg = `${ok}/2 Shielded+0, ${totalData}/2 Data`;
      } else if (tg.id === "recon_foundry") {
        const ok = ["foundry", "obs_deck"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
        }).length;
        tgProg = `${ok}/2 Shielded+0, ${(G.blastDoors || []).length} Doors`;
      } else if (tg.id === "armory_sweep") {
        const ok = ["armory", "hangar", "airlock"].filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && !rm.breached && rm.threat === 0 && rm.shields > 0;
        }).length;
        tgProg = `${ok}/3 Shielded+0, ${(G.blastDoors || []).length} Doors`;
      } else if (tg.id === "reactor_hold") {
        const rc = G.rooms.find(r => r.id === "reactor");
        const rcOk = rc && !rc.breached && rc.threat === 0 && rc.shields > 0 ? 1 : 0;
        const badNbrs = rc ? getNeighbors(rc.gridIdx).filter(n => !G.rooms[n].breached && G.rooms[n].threat > 0).length : 0;
        tgProg = `Reactor ${rcOk}/1, ${badNbrs} hot neighbors`;
      } else if (tg.id === "blackout_hold") {
        const locks = G.rooms.filter(r => !r.breached && r.locked).length;
        tgProg = `${(G.brownoutIds || []).length} Brownout, ${locks} Locked, ${totalData}/2 Data`;
      } else if (tg.id === "evac_hold") {
        const bayIds = Object.values(G.routes).map(r => r.roomId);
        const ok = bayIds.filter(id => {
          const rm = G.rooms.find(r => r.id === id);
          return rm && (rm.breached || (rm.threat === 0 && rm.shields > 0));
        }).length;
        tgProg = `${ok}/${bayIds.length} Bays Shielded+0`;
      } else if (tg.id === "omega") {
        const hot = G.rooms.filter(r => !r.breached && r.threat > 1).length;
        tgProg = `${hot} rooms >1, ${totalData}/2 Data`;
      }
      const hotAnchors = G.rooms.filter(r => r.hauntAnchor && !r.breached && r.threat > 0).length;
      if (hotAnchors > 0) tgProg += `, ${hotAnchors} ⚓ hot`;
    }
    const needRds = (tg && tg.minRounds) ? tg.minRounds : 2;
    const act2Rounds = Math.min(needRds, G.round - (G.act2TriggerRound || 0));
    const reactorRm = findRm("reactor");
    const reactorOff = reactorRm && (reactorRm.breached || reactorRm.threat >= 2);
    sDesc.innerHTML = `<strong>Escape Routes (1 slot each, Bay=0 ${tTerm()} &amp; Reactor &lt;2):</strong><br>${routeLines}
      ${reactorOff ? `<span style="color:#fb7185;">⚠️ Reactor Brownout: All Escape Bays offline until Reactor &lt; 2!</span><br>` : ""}
      💥 <strong>Sacrifice (Collapse ${sacMin}–${sacMax}):</strong> 0-${tTerm()} Reactor + 4⚡<br>
      🛡️ <strong>${tg ? tg.name : "Stabilize"}:</strong> ${tg ? fmtThreat(tg.desc) : ""} <em>(${tgProg} | Act 2 Rd ${act2Rounds}/${needRds})</em>`;

    const myRoom = G.rooms[me.roomIdx];
    const baySafe = !myRoom.breached && myRoom.threat === 0 && !myRoom.locked && myRoom.gridIdx !== G.sealedRoomIdx && !reactorOff;
    const canPods = rts.pods && isMyTurn && !me.escaped && myRoom.id === rts.pods.roomId && baySafe && !rts.pods.claimedBy && me.keysFound.length >= 1 && G.turnPool.energy >= 4;
    const canHeist = rts.heist && isMyTurn && !me.escaped && myRoom.id === rts.heist.roomId && baySafe && !rts.heist.claimedBy && me.dataCollected >= 2 && G.turnPool.energy >= 3;
    const canCryo = rts.cryo && isMyTurn && !me.escaped && myRoom.id === rts.cryo.roomId && baySafe && !rts.cryo.claimedBy && me.keysFound.length >= 1 && me.dataCollected >= 1 && G.turnPool.energy >= 4;
    const canShuttle = rts.shuttle && isMyTurn && !me.escaped && myRoom.id === rts.shuttle.roomId && baySafe && !rts.shuttle.claimedBy && me.keysFound.length >= 1 && G.turnPool.energy >= 4;
    const canCure = rts.cure && isMyTurn && !me.escaped && myRoom.id === rts.cure.roomId && baySafe && !rts.cure.claimedBy && me.dataCollected >= 1 && G.turnPool.energy >= 4;
    const canSac = isMyTurn && !me.escaped && myRoom.id === "reactor" && !myRoom.breached && myRoom.threat === 0 && G.collapse >= sacMin && G.collapse <= sacMax && G.turnPool.energy >= 4;

    const keyNames = me.keycards.map(k => {
      const rmObj = G.rooms.find(r => r.id === k);
      const label = rmObj ? rmObj.name : k;
      return me.keysFound.includes(k) ? `✅ ${label}` : `🔑 ${label}`;
    }).join(", ");
    escDiv.innerHTML = `<strong>Your Key:</strong> ${keyNames} | <strong>💾 Data:</strong> ${me.dataCollected}/2<br>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;">
        ${rts.pods ? `<button class="btn small accent" data-target-room="${rts.pods.roomId}" onclick="sendAction({type:'attemptEscape',route:'pods'})" ${canPods ? "" : "disabled"}>🚀 ${rts.pods.roomName} (4⚡)</button>` : ""}
        ${rts.heist ? `<button class="btn small accent" data-target-room="${rts.heist.roomId}" onclick="sendAction({type:'attemptEscape',route:'heist'})" ${canHeist ? "" : "disabled"}>📡 ${rts.heist.roomName} (3⚡)</button>` : ""}
        ${rts.cryo ? `<button class="btn small accent" data-target-room="${rts.cryo.roomId}" onclick="sendAction({type:'attemptEscape',route:'cryo'})" ${canCryo ? "" : "disabled"}>❄️ ${rts.cryo.roomName} (4⚡)</button>` : ""}
        ${rts.shuttle ? `<button class="btn small accent" data-target-room="${rts.shuttle.roomId}" onclick="sendAction({type:'attemptEscape',route:'shuttle'})" ${canShuttle ? "" : "disabled"}>🛸 ${rts.shuttle.roomName} (4⚡)</button>` : ""}
        ${rts.cure ? `<button class="btn small accent" data-target-room="${rts.cure.roomId}" onclick="sendAction({type:'attemptEscape',route:'cure'})" ${canCure ? "" : "disabled"}>🧬 ${rts.cure.roomName} (4⚡)</button>` : ""}
        <button class="btn small danger" data-target-room="reactor" onclick="sendAction({type:'attemptEscape',route:'sacrifice'})" ${canSac ? "" : "disabled"}>💥 Sacrifice (4⚡)</button>
      </div>`;
  }
  if (me.agenda) {
    if (me.agendaPendingChoice) {
      escDiv.innerHTML += `<div style="margin-top:8px;padding:6px;border:1px solid #fbbf24;border-radius:6px;background:#1e1b18;font-size:0.74rem;color:#fbbf24;">
        🎯 <strong>Agenda Complete! Choose Reward:</strong><br>
        <div style="display:flex;gap:4px;margin-top:4px;">
          <button class="btn small primary" onclick="sendAction({type:'agendaReward',choice:'burst'})" ${isMyTurn ? "" : "disabled"}>+2⚡ &amp; Draw 1</button>
          <button class="btn small accent" onclick="sendAction({type:'agendaReward',choice:'perm'})" ${isMyTurn ? "" : "disabled"}>Rotating Bonus/Turn</button>
        </div>
      </div>`;
    } else {
      const agStatus = me.agendaDone ? (me.permMoveBonus ? "Done (Rotating Bonus)" : "Done (+2⚡ & Draw 1)") : `${me.agenda.progress}/${me.agenda.target}`;
      escDiv.innerHTML += `<div style="margin-top:8px;padding-top:6px;border-top:1px solid #334155;font-size:0.74rem;color:#fbbf24;">🎯 <strong>Secret Agenda (${me.agenda.name}):</strong> ${fmtThreat(me.agenda.desc)} <em>[${agStatus}]</em></div>`;
    }
  }

  document.getElementById("threat-deck-count").textContent = `Threat: ${G.threatDeck.length}`;
  if (G.hotDeckCount > 0 && G.hotDeckNames?.length) {
    const hotHtml = G.hotDeckNames.slice(0, 6).map(name => {
      const rmObj = G.rooms.find(r => r.name === name);
      return rmObj ? `<span class="hot-deck-pill" data-target-room="${rmObj.id}">${name}</span>` : `<span>${name}</span>`;
    }).join(" ");
    escDiv.innerHTML += `<div style="margin-top:6px;font-size:0.72rem;color:#fb7185;">🔥 <strong>Hot Top Deck (${G.hotDeckCount}):</strong> ${hotHtml}</div>`;
  }
  escDiv.querySelectorAll("[data-target-room]").forEach(btn => {
    const targetId = btn.getAttribute("data-target-room");
    btn.onmouseenter = () => {
      const t = document.querySelector(`.room-tile[data-room-id="${targetId}"]`);
      if (t) t.classList.add("route-highlight");
    };
    btn.onmouseleave = () => {
      const t = document.querySelector(`.room-tile[data-room-id="${targetId}"]`);
      if (t) t.classList.remove("route-highlight");
    };
  });
  const logEl = document.getElementById("game-log");
  logEl.innerHTML = G.log.map(l => `<div class="log-entry ${l.cls}">${l.text}</div>`).join("");

  // Bottom bar
  document.getElementById("my-role-badge").textContent = `${me.name} — ${ROLES[me.role].name}`;
  document.getElementById("my-role-badge").style.background = ROLES[me.role].color;
  document.getElementById("my-passive-text").textContent = fmtThreat(ROLES[me.role].passive);
  const modBar = document.getElementById("active-modules-bar");
  if (modBar) {
    modBar.innerHTML = (G.modules || []).map(m =>
      `<span class="module-badge" data-tip="${m.name}: ${m.desc}">🧩 ${m.name}</span>`
    ).join("");
  }
  if (musicEnabled && window._lastMusicAct !== G.act) {
    window._lastMusicAct = G.act;
    startAmbientMusic();
  }

  const myPool = isMyTurn ? G.turnPool : { energy: 0, move: 0, clear: 0, shield: 0, swap: 0, firstMoveFree: false };
  document.getElementById("res-energy").textContent = myPool.energy;
  document.getElementById("res-move").textContent = myPool.move + (isMyTurn && me.role === "pilot" && myPool.firstMoveFree ? " (+1 Free)" : "");
  document.getElementById("res-clear").textContent = myPool.clear;
  document.getElementById("res-shield").textContent = myPool.shield;
  document.getElementById("res-swap").textContent = myPool.swap;

  const hasAllyInRange = G.players.some(o => o.idx !== me.idx && !o.escaped && (o.roomIdx === me.roomIdx || (me.role === "medic" && adjSet.has(o.roomIdx))));
  const undoBtn = document.getElementById("btn-undo");
  if (undoBtn) undoBtn.disabled = !isMyTurn || undoStack.length === 0 || net.mode === "client";
  document.getElementById("btn-passive").disabled = !isMyTurn || !["engineer", "hacker", "smuggler", "navigator", "archivist", "chrono"].includes(me.role) || G.turnPool.passiveUsed;
  document.getElementById("btn-assist").disabled = !isMyTurn || G.turnPool.assistUsed || me.hand.length === 0 || !hasAllyInRange;
  const stasisBtn = document.getElementById("btn-stasis");
  stasisBtn.disabled = !isMyTurn || G.stasisUsed || G.turnPool.energy < 3;
  stasisBtn.textContent = G.stasisUsed ? "🛑 Stasis (Used)" : "🛑 Stasis (3⚡+💀)";
  document.getElementById("btn-end-turn").disabled = !isMyTurn;

  const drawEl = document.getElementById("draw-pile-count");
  const discardEl = document.getElementById("discard-pile-count");
  drawEl.textContent = me.deck.length;
  discardEl.textContent = me.discard.length;
  if (window._prevDrawLen !== undefined && window._prevDrawLen !== me.deck.length) {
    const box = drawEl.closest(".pile-box");
    if (box) { box.classList.remove("pile-pulse"); void box.offsetWidth; box.classList.add("pile-pulse"); }
  }
  if (window._prevDiscardLen !== undefined && window._prevDiscardLen !== me.discard.length) {
    const box = discardEl.closest(".pile-box");
    if (box) { box.classList.remove("pile-pulse"); void box.offsetWidth; box.classList.add("pile-pulse"); }
  }
  window._prevDrawLen = me.deck.length;
  window._prevDiscardLen = me.discard.length;

  const handKey = `${G.matchId}-${G.round}-${G.turnIndex}-${mySeat}`;
  const isNewHandTurn = window._lastHandKey !== handKey;
  const prevHandLen = window._prevHandLen || 0;
  window._lastHandKey = handKey;
  window._prevHandLen = me.hand.length;

  const handEl = document.getElementById("hand-cards");
  handEl.innerHTML = "";
  me.hand.forEach((c, idx) => {
    const cardEl = document.createElement("div");
    const isNewCard = isNewHandTurn || idx >= prevHandLen;
    cardEl.className = "hand-card" + (c.blackMarket ? " black-market" : "") + (c.upgraded ? " upgraded" : "") + (isNewCard ? " card-new" : "");
    if (isNewCard) cardEl.style.animationDelay = `${(isNewHandTurn ? idx : idx - prevHandLen) * 40}ms`;
    cardEl.setAttribute("data-tip", getCardTooltip(c, G));
    cardEl.innerHTML = `
      <img src="${c.art}" alt="${c.name}" />
      <div class="hand-card-body">
        ${c.upgraded ? `<span class="upgrade-tag">★ Upgraded</span>` : (c.blackMarket ? `<span class="bm-tag">Black Market</span>` : (c.exhaust ? `<span class="exhaust-tag">One-Shot Exhaust</span>` : ""))}
        <h4>${c.name}</h4>
        <p>${fmtThreat(c.desc)}</p>
      </div>
    `;
    cardEl.onclick = () => {
      if (!isMyTurn || cardEl.classList.contains("card-playing")) return;
      cardEl.classList.add("card-playing");
      const needsTrash = c.effects?.trashStarter;
      const needsUpgrade = c.effects?.upgradeInHand;
      setTimeout(() => {
        sendAction({ type: "playCard", handIdx: idx });
        if (needsTrash && G) {
          const curMe = G.players[getMySeat()];
          if (curMe.hand.some(hc => hc.starter)) {
            openCardPicker("Scrapper — Choose a Starter Card to Trash", hc => hc.starter, (cIdx) => {
              sendAction({ type: "trashCard", handIdx: cIdx });
            });
          }
        } else if (needsUpgrade && G) {
          const curMe = G.players[getMySeat()];
          if (curMe.hand.some(hc => !hc.upgraded)) {
            openCardPicker("Field Upgrade — Choose a Card to Upgrade", hc => !hc.upgraded, (cIdx) => {
              sendAction({ type: "upgradeCard", handIdx: cIdx });
            });
          }
        }
      }, 120);
    };
    handEl.appendChild(cardEl);
  });

  // Overload screen-shake & sound
  if (G._lastFloat) window._shownFloatSeq = G._lastFloat.seq;
  if (G.winner && window._shownEndFor !== G.matchId) {
    playSfx(G.winner.startsWith("THE STATION") ? "defeat" : "victory");
  }
  if (G.overloadSeq && G.overloadSeq !== window._lastOverloadSeq) {
    window._lastOverloadSeq = G.overloadSeq;
    playSfx("overload");
    grid.classList.remove("board-shake");
    void grid.offsetWidth;
    grid.classList.add("board-shake");
  }

  // Step-by-step Board Event Pop-Up Queue (stays until dismissed!)
  if (!window._seenEventIds) window._seenEventIds = new Set();
  if (!window._eventQueue) window._eventQueue = [];
  if (G.boardEvents && G.boardEvents.length) {
    for (const ev of G.boardEvents) {
      if (!window._seenEventIds.has(ev.id)) {
        window._seenEventIds.add(ev.id);
        window._eventQueue.push(ev);
      }
    }
  }
  const showNextEvent = () => {
    const toast = document.getElementById("threat-toast");
    if (!window._eventQueue.length) {
      toast.classList.add("hidden");
      return;
    }
    const ev = window._eventQueue[0];
    if (ev.isAct2) playSfx("act2");
    const facArt = FACTIONS[G.faction]?.art;
    toast.className = "threat-toast" + (ev.isAct2 ? " act2" : "");
    toast.innerHTML = `
      <div class="toast-head">
        ${facArt ? `<img class="toast-portrait" src="${facArt}" alt="Threat" />` : ""}
        <h4>${ev.title}</h4>
      </div>
      <p>${ev.detail}</p>
      <div class="toast-footer">
        <span>${window._eventQueue.length > 1 ? `${window._eventQueue.length - 1} more alert(s)` : "Board Action"}</span>
        <button id="btn-toast-next" class="btn small primary">${window._eventQueue.length > 1 ? "Next →" : "OK"}</button>
      </div>
    `;
    toast.querySelector("#btn-toast-next").onclick = () => {
      window._eventQueue.shift();
      showNextEvent();
    };
  };
  if (window._eventQueue.length > 0 && document.getElementById("threat-toast").classList.contains("hidden")) {
    showNextEvent();
  }

  // Ship Module Draft Modal (Act 2 or Blitz Start)
  if (isMyTurn && G.pendingModuleDraft && G.pendingModuleDraft.length > 0 && document.getElementById("modal-overlay").classList.contains("hidden")) {
    document.getElementById("modal-title").textContent = "INSTALL SHIP MODULE (CHOOSE 1 OF 3)";
    document.getElementById("modal-body").innerHTML = `
      <p style="margin-bottom:10px;">Select a permanent passive Ship Module for the crew:</p>
      <div style="display:flex;flex-direction:column;gap:8px;">
        ${G.pendingModuleDraft.map((m, i) => `
          <button class="btn secondary pick-mod-btn" data-mod-idx="${i}" style="text-align:left;padding:10px 12px;">
            <strong style="color:#38bdf8;">🧩 ${m.name}</strong><br/>
            <span style="font-size:0.82rem;color:#cbd5e1;text-transform:none;">${m.desc}</span>
          </button>
        `).join("")}
      </div>
    `;
    document.getElementById("modal-overlay").classList.remove("hidden");
    document.querySelectorAll(".pick-mod-btn").forEach(btn => {
      btn.onclick = () => {
        const modIdx = parseInt(btn.getAttribute("data-mod-idx"), 10);
        document.getElementById("modal-overlay").classList.add("hidden");
        sendAction({ type: "pickModule", modIdx });
      };
    });
  }

  // Forced Discard Picker (Solar Flare / Hive Mind)
  if (isMyTurn && me.pendingDiscard > 0 && me.hand.length > 0 && document.getElementById("modal-overlay").classList.contains("hidden")) {
    openCardPicker(`Enemy Effect — Choose 1 Card to Discard (${me.pendingDiscard} left)`, () => true, (cIdx) => {
      sendAction({ type: "forcedDiscard", cardIdx: cIdx });
    });
  }

  // Interactive 1-Turn Guided Tutorial Banner
  const tutBanner = document.getElementById("tutorial-banner");
  if (tutBanner) {
    if (G.isTutorial && G.tutorialStep !== undefined && G.tutorialStep < 4 && !G.winner) {
      const tp = G.turnPool || {};
      if (G.tutorialStep === 0 && (tp.energy > 0 || tp.move > 0 || tp.clear > 0 || tp.shield > 0)) G.tutorialStep = 1;
      else if (G.tutorialStep === 1 && (me.discard.length >= 2 || me.roomIdx !== G.rooms.findIndex(r => r.id === "bridge"))) G.tutorialStep = 2;
      else if (G.tutorialStep === 2 && (tp.passiveUsed || tp.clearedThisTurn > 0)) G.tutorialStep = 3;
      if (G.round >= 2) G.tutorialStep = 4;

      if (G.tutorialStep < 4) {
        const steps = [
          "🎓 Step 1/4: Click a card in your hand below (e.g. Power Cell or Thruster) to load ⚡ Energy or ➤ Move.",
          "🎓 Step 2/4: Buy a card from the Station Market (left) with ⚡, or click a glowing adjacent room to Move!",
          "🎓 Step 3/4: Click 'Use Role Power' (bottom-right) or click a room with Threat to Clear it.",
          "🎓 Step 4/4: Click 'End Turn' (bottom-right) to draw 5 new cards and flip 1 Threat Card!"
        ];
        tutBanner.classList.remove("hidden");
        tutBanner.innerHTML = `<span>${steps[G.tutorialStep]}</span><button id="btn-skip-tut" class="btn small secondary">Skip</button>`;
        tutBanner.querySelector("#btn-skip-tut").onclick = () => { G.tutorialStep = 4; tutBanner.classList.add("hidden"); };
      } else {
        tutBanner.classList.add("hidden");
      }
    } else {
      tutBanner.classList.add("hidden");
    }
  }

  // Start-of-Game Mission Briefing Pop-Up
  if (G.matchId && window._shownIntroFor !== G.matchId && !G.winner && !G.isTutorial) {
    window._shownIntroFor = G.matchId;
    window._shownEndFor = null;
    const fac = FACTIONS[G.faction];
    document.getElementById("modal-title").textContent = `MISSION BRIEFING — ${fac.name}`;
    document.getElementById("modal-body").innerHTML = `
      <p style="margin-bottom:10px;">${fac.intro}</p>
      <p style="margin-bottom:10px;"><strong>Starting Position:</strong> All crew members begin in the <strong>Bridge</strong>.</p>
      <p><strong>Objective:</strong> Work together to build your decks and keep Station Collapse below <strong>${G.act2Trigger} / ${G.maxCollapse}</strong>. When Collapse hits <strong>${G.act2Trigger}</strong>, <strong>Protocol Fracture</strong> triggers Act 2—opening <strong>random Escape Routes</strong> (or a <strong>Team Co-op Stabilize Victory</strong>)!</p>
    `;
    document.getElementById("modal-overlay").classList.remove("hidden");
  }

  // End-of-Game Result Pop-Up
  if (G.winner && window._shownEndFor !== G.matchId) {
    window._shownEndFor = G.matchId;
    recordMatchResult(G);
    const fac = FACTIONS[G.faction];
    const isLoss = G.winner.startsWith("THE STATION");
    const stationSaved = G.winner.startsWith("TEAM VICTORY") || G.winner.startsWith("FLAWLESS");
    const crewSummary = G.players.map(p =>
      `<li><strong>${p.name}</strong> (${ROLES[p.role].name}): ${p.escaped ? `✅ Escaped via ${p.escapeMethod}` : (stationSaved ? "🛡️ Survived (Station Saved!)" : "💀 Perished on station")}</li>`
    ).join("");
    document.getElementById("modal-title").textContent = isLoss ? "MISSION FAILED — STATION LOST" : "MISSION COMPLETE!";
    document.getElementById("modal-body").innerHTML = `
      <p style="margin-bottom:10px;font-size:1rem;"><strong>${isLoss ? fac.defeat : G.winner}</strong></p>
      <p style="margin-bottom:8px;">Survived <strong>${G.round}</strong> round(s) | Final Collapse: <strong>${G.collapse} / ${G.maxCollapse}</strong></p>
      <ul style="margin-left:18px;margin-bottom:14px;">${crewSummary}</ul>
      ${net.mode !== "client" ? `<button id="btn-end-play-again" class="btn primary" style="width:100%;">Play Again (Choose Adversary)</button>` : ""}
    `;
    document.getElementById("modal-overlay").classList.remove("hidden");
    const pa = document.getElementById("btn-end-play-again");
    if (pa) pa.onclick = () => document.getElementById("btn-restart").click();
  }
}

// ---------------- EVENT LISTENERS ----------------
function getSelectedMutators() {
  return Array.from(document.querySelectorAll("#mutator-list input:checked")).map(cb => cb.value);
}

document.getElementById("btn-tutorial").onclick = () => {
  net.mode = "local";
  const name = document.getElementById("host-name").value.trim() || "Cadet";
  const picked = document.getElementById("host-role").value || "engineer";
  window._seenEventIds = new Set();
  window._eventQueue = [];
  G = createInitialGameState([{ peerId: "p1", name: `${name} (Tutorial)`, role: picked }], "hive", 1, "standard", [], false);
  G.isTutorial = true;
  G.tutorialStep = 0;
  renderGame();
};

document.getElementById("btn-local-test").onclick = () => {
  net.mode = "local";
  const name = document.getElementById("host-name").value.trim() || "Commander";
  const picked = document.getElementById("host-role").value || "engineer";
  const rawCount = document.getElementById("local-player-count")?.value || "solo2";
  const isTacticalSolo = rawCount === "solo2";
  const pCount = isTacticalSolo ? 2 : parseInt(rawCount, 10);
  const others = Object.keys(ROLES).filter(r => r !== picked);
  const botNames = ["Nova", "Vex", "Kael"];
  const players = [{ peerId: "p1", name: isTacticalSolo ? `${name} (Crew 1)` : `${name} (P1)`, role: picked }];
  for (let i = 1; i < pCount; i++) {
    players.push({ peerId: `p${i + 1}`, name: isTacticalSolo ? `${name} (Crew 2)` : `${botNames[i - 1]} (P${i + 1})`, role: others[i - 1] });
  }
  const faction = document.getElementById("select-faction")?.value || "hive";
  const advLevel = parseInt(document.getElementById("select-adv-level")?.value || "1", 10);
  const gameMode = document.getElementById("select-game-mode")?.value || "standard";
  const mutators = getSelectedMutators();
  window._seenEventIds = new Set();
  window._eventQueue = [];
  G = createInitialGameState(players, faction, advLevel, gameMode, mutators, isTacticalSolo);
  renderGame();
};

function getClientToken() {
  try {
    let tok = sessionStorage.getItem("sector9_client_token");
    if (!tok) {
      tok = Math.random().toString(36).slice(2) + Date.now().toString(36);
      sessionStorage.setItem("sector9_client_token", tok);
    }
    return tok;
  } catch (_) {
    return null;
  }
}

document.getElementById("btn-create-lobby").onclick = () => {
  const name = document.getElementById("host-name").value.trim() || "Host";
  const picked = document.getElementById("host-role").value || "engineer";
  const code = Math.random().toString(36).substring(2, 6).toUpperCase();
  net.mode = "host";
  net.lobbyCode = code;
  net.peer = new Peer(`sector9-${code}`);

  net.peer.on("open", (id) => {
    net.myPeerId = id;
    net.lobbyPlayers = [{ peerId: id, name, role: picked }];
    document.getElementById("lobby-start-panel").classList.add("hidden");
    document.getElementById("lobby-waiting-panel").classList.remove("hidden");
    document.getElementById("display-lobby-code").textContent = code;
    renderLobby();
  });

  net.peer.on("disconnected", () => {
    setTimeout(() => {
      if (net.peer && !net.peer.destroyed) {
        try { net.peer.reconnect(); } catch (_) {}
      }
    }, 1500);
  });

  net.peer.on("connection", (conn) => {
    net.conns.push(conn);
    conn.on("data", (msg) => {
      if (msg.type === "ping") {
        if (conn.open) try { conn.send({ type: "pong" }); } catch (_) {}
        return;
      }
      if (msg.type === "join") {
        if (!G) {
          const existing = msg.clientToken ? net.lobbyPlayers.find(x => x.clientToken === msg.clientToken) : null;
          if (existing) {
            existing.peerId = conn.peer;
            existing.name = msg.name || existing.name;
            renderLobby();
            net.conns.forEach(c => c.open && c.send({ type: "lobby", players: net.lobbyPlayers }));
          } else if (net.lobbyPlayers.length < 4) {
            const roles = ["engineer", "medic", "pilot", "tactician"];
            net.lobbyPlayers.push({ peerId: conn.peer, clientToken: msg.clientToken || null, name: msg.name, role: roles[net.lobbyPlayers.length] });
            renderLobby();
            net.conns.forEach(c => c.open && c.send({ type: "lobby", players: net.lobbyPlayers }));
          } else {
            try { conn.send({ type: "joinError", message: "Lobby is full (4/4)." }); } catch (_) {}
          }
        } else {
          const match = G.players.find(p =>
            (msg.clientToken && p.clientToken === msg.clientToken) ||
            (p.disconnected && p.name.toLowerCase() === String(msg.name || "").toLowerCase())
          );
          if (match) {
            match.peerId = conn.peer;
            match.disconnected = false;
            addLog(G, `🔄 ${match.name} reconnected!`);
            try { conn.send({ type: "state", state: G }); } catch (_) {}
            broadcastState();
            renderGame();
          } else {
            try { conn.send({ type: "joinError", message: "Match already in progress." }); } catch (_) {}
          }
        }
      } else if (msg.type === "pickRole" && !G) {
        const lp = net.lobbyPlayers.find(x => x.peerId === conn.peer);
        if (lp && ROLES[msg.role]) {
          lp.role = msg.role;
          renderLobby();
          net.conns.forEach(c => c.open && c.send({ type: "lobby", players: net.lobbyPlayers }));
        }
      } else if (msg.type === "action" && G) {
        const seat = G.players.findIndex(p => p.peerId === conn.peer);
        if (seat !== -1 && applyAction(G, seat, msg.action)) {
          broadcastState();
          renderGame();
        }
      }
    });

    const handleDisconnect = () => {
      net.conns = net.conns.filter(c => c !== conn);
      if (G) {
        const p = G.players.find(pl => pl.peerId === conn.peer);
        if (p && !p.disconnected) {
          p.disconnected = true;
          addLog(G, `⚠️ ${p.name} disconnected (waiting for reconnect...)`, "threat");
          broadcastState();
          renderGame();
        }
      } else {
        const before = net.lobbyPlayers.length;
        net.lobbyPlayers = net.lobbyPlayers.filter(lp => lp.peerId !== conn.peer);
        if (net.lobbyPlayers.length !== before) {
          renderLobby();
          net.conns.forEach(c => c.open && c.send({ type: "lobby", players: net.lobbyPlayers }));
        }
      }
    };
    conn.on("close", handleDisconnect);
    conn.on("error", handleDisconnect);
  });

  net.peer.on("error", (err) => {
    document.getElementById("lobby-error").textContent = `Connection error: ${err.type}`;
  });
};

let clientReconnectTimer = null;
let clientHeartbeatTimer = null;
let clientRetryCount = 0;

function connectClientToHost(code, name, isAutoRetry = false) {
  if (clientReconnectTimer) { clearTimeout(clientReconnectTimer); clientReconnectTimer = null; }
  if (clientHeartbeatTimer) { clearInterval(clientHeartbeatTimer); clientHeartbeatTimer = null; }
  if (net.peer && !net.peer.destroyed) { try { net.peer.destroy(); } catch (_) {} }

  net.mode = "client";
  net.lobbyCode = code;
  net.peer = new Peer();
  const errEl = document.getElementById("lobby-error");
  if (isAutoRetry && errEl) errEl.textContent = `Reconnecting to ${code} (attempt ${clientRetryCount}/10)...`;

  net.peer.on("open", (id) => {
    net.myPeerId = id;
    const conn = net.peer.connect(`sector9-${code}`, { reliable: true });
    net.hostConn = conn;
    conn.on("open", () => {
      clientRetryCount = 0;
      if (errEl) errEl.textContent = "";
      try { sessionStorage.setItem("sector9_client_session", JSON.stringify({ code, name })); } catch (_) {}
      document.getElementById("lobby-start-panel").classList.add("hidden");
      document.getElementById("lobby-waiting-panel").classList.remove("hidden");
      document.getElementById("display-lobby-code").textContent = code;
      conn.send({ type: "join", name, clientToken: getClientToken() });
      clientHeartbeatTimer = setInterval(() => {
        if (conn.open) try { conn.send({ type: "ping" }); } catch (_) {}
      }, 10000);
    });
    conn.on("data", (msg) => {
      if (msg.type === "pong") return;
      if (msg.type === "joinError") {
        clientRetryCount = 99;
        if (errEl) errEl.textContent = msg.message || "Could not join lobby.";
        return;
      }
      if (msg.type === "lobby") {
        net.lobbyPlayers = msg.players;
        renderLobby();
      } else if (msg.type === "state") {
        G = msg.state;
        renderGame();
      }
    });
    conn.on("close", () => {
      if (clientHeartbeatTimer) { clearInterval(clientHeartbeatTimer); clientHeartbeatTimer = null; }
      if (clientRetryCount < 10) {
        clientRetryCount += 1;
        const hintEl = document.getElementById("action-hint");
        if (hintEl && G) hintEl.textContent = `⚠️ Connection lost — reconnecting (${clientRetryCount}/10)...`;
        if (errEl) errEl.textContent = `⚠️ Connection lost — reconnecting (${clientRetryCount}/10)...`;
        clientReconnectTimer = setTimeout(() => connectClientToHost(code, name, true), 3000);
      }
    });
  });

  net.peer.on("error", (err) => {
    if (errEl) errEl.textContent = `Could not join lobby: ${err.type}`;
    if (clientRetryCount > 0 && clientRetryCount < 10) {
      clientRetryCount += 1;
      clientReconnectTimer = setTimeout(() => connectClientToHost(code, name, true), 3000);
    }
  });
}

document.getElementById("btn-join-lobby").onclick = () => {
  const name = document.getElementById("join-name").value.trim() || "Crew";
  const code = document.getElementById("join-code").value.trim().toUpperCase();
  if (!code) return;
  clientRetryCount = 0;
  connectClientToHost(code, name, false);
};

// Pre-fill previous client session if page refreshed mid-match
try {
  const prev = JSON.parse(sessionStorage.getItem("sector9_client_session") || "null");
  if (prev && prev.code && prev.name) {
    document.getElementById("join-name").value = prev.name;
    document.getElementById("join-code").value = prev.code;
    document.getElementById("lobby-error").textContent = `Previous session (${prev.code}) found — click Join Lobby to reconnect.`;
  }
} catch (_) {}

document.getElementById("btn-start-game").onclick = () => {
  const faction = document.getElementById("select-faction").value;
  const advLevel = parseInt(document.getElementById("select-adv-level")?.value || "1", 10);
  const gameMode = document.getElementById("select-game-mode")?.value || "standard";
  const mutators = getSelectedMutators();
  window._seenEventIds = new Set();
  window._eventQueue = [];
  G = createInitialGameState(net.lobbyPlayers, faction, advLevel, gameMode, mutators, false);
  broadcastState();
  renderGame();
};

document.getElementById("btn-copy-code").onclick = () => {
  navigator.clipboard?.writeText(net.lobbyCode);
};

document.getElementById("btn-sound").onclick = () => {
  sfxEnabled = !sfxEnabled;
  try { localStorage.setItem("sector9_sfx", sfxEnabled ? "1" : "0"); } catch (_) {}
  document.getElementById("btn-sound").textContent = sfxEnabled ? "🔊 SFX" : "🔇 Muted";
};

document.getElementById("btn-music").onclick = () => {
  musicEnabled = !musicEnabled;
  document.getElementById("btn-music").textContent = musicEnabled ? "🎵 Music: ON" : "🎵 Music: OFF";
  if (musicEnabled) startAmbientMusic();
  else stopAmbientMusic();
};
document.getElementById("btn-tips").onclick = () => {
  tipsEnabled = !tipsEnabled;
  try { localStorage.setItem("sector9_tips", tipsEnabled ? "1" : "0"); } catch (_) {}
  document.getElementById("btn-tips").textContent = tipsEnabled ? "💬 Tips: ON" : "💬 Tips: OFF";
  if (!tipsEnabled) document.getElementById("ui-tooltip")?.classList.add("hidden");
};
if (!sfxEnabled) document.getElementById("btn-sound").textContent = "🔇 Muted";
if (!tipsEnabled) document.getElementById("btn-tips").textContent = "💬 Tips: OFF";

function openCardPicker(title, filterFn, onPick) {
  if (!G) return;
  const me = G.players[getMySeat()];
  const choices = me.hand.map((c, idx) => ({ c, idx })).filter(x => filterFn(x.c));
  if (choices.length === 0) return;
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-body").innerHTML = `
    <div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;">
      ${choices.map(x => `
        <button class="btn small secondary pick-card-btn" data-idx="${x.idx}" style="text-align:center;min-width:110px;">
          <strong>${x.c.name}</strong><br><span style="font-size:0.72rem;color:#94a3b8;">${fmtThreat(x.c.desc)}</span>
        </button>
      `).join("")}
    </div>
  `;
  document.getElementById("modal-overlay").classList.remove("hidden");
  document.querySelectorAll(".pick-card-btn").forEach(btn => {
    btn.onclick = () => {
      const cIdx = parseInt(btn.getAttribute("data-idx"), 10);
      document.getElementById("modal-overlay").classList.add("hidden");
      onPick(cIdx);
    };
  });
}

document.getElementById("btn-undo").onclick = () => {
  if (!G || undoStack.length === 0 || net.mode === "client") return;
  G = JSON.parse(undoStack.pop());
  _activeState = G;
  broadcastState();
  renderGame();
};
document.getElementById("btn-passive").onclick = () => sendAction({ type: "useRolePassive" });
document.getElementById("btn-assist").onclick = () => {
  if (!G) return;
  const me = G.players[getMySeat()];
  const adj = new Set(getNeighbors(me.roomIdx));
  const ally = G.players.find(o => o.idx !== me.idx && !o.escaped && (o.roomIdx === me.roomIdx || (me.role === "medic" && adj.has(o.roomIdx))));
  if (!ally) return;
  openCardPicker(`Assist ${ally.name} — Choose a Card to Give`, () => true, (cIdx) => {
    sendAction({ type: "assist", cardIdx: cIdx });
  });
};
document.getElementById("btn-stasis").onclick = () => sendAction({ type: "emergencyStasis" });
document.getElementById("btn-end-turn").onclick = () => {
  if (G && !G.winner) {
    const me = G.players[G.turnIndex];
    const tp = G.turnPool || {};
    const myRoom = me ? G.rooms[me.roomIdx] : null;
    const nbrs = me ? getNeighbors(me.roomIdx) : [];
    const unused = [];
    if (me && me.hand && me.hand.length > 0) unused.push(`${me.hand.length} unplayed card(s)`);
    // Only warn about Energy if the player can actually spend it on Market, Room Power, or Stasis
    if (tp.energy > 0 && me && myRoom) {
      const canBuyAny = (G.market || []).some(c => tp.energy >= getMarketCardCost(G, me, c));
      const roomAvailable = !tp.roomUsed && !myRoom.breached && !(G.brownoutIds || []).includes(myRoom.id);
      const canRoomEnergy = roomAvailable && (
        (myRoom.action === "medbay" && tp.energy >= 1 && myRoom.threat > 0) ||
        (myRoom.action === "hydro" && tp.energy >= 1) ||
        (myRoom.action === "lab" && tp.energy >= 1 && me.hand.some(c => c.starter)) ||
        (myRoom.action === "engines" && tp.energy >= 2)
      );
      const canStasis = !G.stasisUsed && tp.energy >= 3;
      if (canBuyAny || canRoomEnergy || canStasis) unused.push(`${tp.energy}⚡ Energy`);
    }
    // Only warn about Move if there is a reachable adjacent room (or teleporter)
    if (tp.move > 0 && me && myRoom) {
      const canMoveAdj = nbrs.some(nIdx => {
        const nr = G.rooms[nIdx];
        const blocked = hasBlastDoor(G, myRoom.cellIdx, nr.cellIdx);
        return !blocked && tp.move >= (nr.locked ? 2 : 1);
      });
      const canTele = !tp.roomUsed && !myRoom.breached && !(G.brownoutIds || []).includes(myRoom.id) &&
        (myRoom.action === "tele_a" || myRoom.action === "tele_b") && tp.move >= 1;
      if (canMoveAdj || canTele) unused.push(`${tp.move}➤ Move`);
    }
    // Only warn about Clear if there is an actual threat/egg/lock/boss/blast door in range
    if (tp.clear > 0 && me && myRoom) {
      const hasDoor = nbrs.some(nIdx => hasBlastDoor(G, myRoom.cellIdx, G.rooms[nIdx].cellIdx));
      const hereTarget = (!myRoom.breached && myRoom.threat > 0) || myRoom.egg || myRoom.locked || G.bossRoomIdx === me.roomIdx || hasDoor;
      const medicAdjTarget = me.role === "medic" && nbrs.some(nIdx => {
        const nr = G.rooms[nIdx];
        return (!nr.breached && nr.threat > 0) || nr.egg || nr.locked || G.bossRoomIdx === nIdx;
      });
      if (hereTarget || medicAdjTarget) unused.push(`${tp.clear}⌖ Clear`);
    }
    if (tp.shield > 0 && myRoom && !myRoom.breached) unused.push(`${tp.shield}⛨ Shield`);
    if (tp.swap > 0 && nbrs.length > 0) unused.push(`${tp.swap}⇄ Swap`);
    if (unused.length > 0) {
      document.getElementById("modal-title").textContent = "End Turn Early?";
      document.getElementById("modal-body").innerHTML = `
        <p>You still have usable resources: <strong>${unused.join(", ")}</strong>.</p>
        <p style="margin-top:8px;color:var(--muted);">Unspent actions and Energy are lost when your turn ends.</p>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;">
          <button class="btn small" id="confirm-cancel-end">Cancel</button>
          <button class="btn small danger" id="confirm-force-end">End Turn Anyway</button>
        </div>
      `;
      document.getElementById("modal-overlay").classList.remove("hidden");
      document.getElementById("confirm-cancel-end").onclick = () => {
        document.getElementById("modal-overlay").classList.add("hidden");
      };
      document.getElementById("confirm-force-end").onclick = () => {
        document.getElementById("modal-overlay").classList.add("hidden");
        sendAction({ type: "endTurn" });
      };
      return;
    }
  }
  sendAction({ type: "endTurn" });
};

document.getElementById("btn-restart").onclick = () => {
  if (net.mode === "client") return;
  const opts = Object.keys(FACTIONS).map(k =>
    `<option value="${k}" ${G.faction === k ? "selected" : ""}>${FACTIONS[k].name}</option>`
  ).join("");
  const roleSelects = G.players.map((pl, i) => {
    const rOpts = Object.keys(ROLES).map(rk =>
      `<option value="${rk}" ${pl.role === rk ? "selected" : ""}>${ROLES[rk].name} — ${ROLES[rk].passive}</option>`
    ).join("");
    return `<label style="display:block;font-size:0.78rem;color:#94a3b8;margin-top:6px;">${pl.name} Character</label>
      <select class="restart-role-select" data-seat="${i}">${rOpts}</select>`;
  }).join("");
  document.getElementById("modal-title").textContent = "Restart Mission — Setup";
  document.getElementById("modal-body").innerHTML = `
    <p style="margin-bottom:8px;">Switch Character, Adversary, or Level:</p>
    ${roleSelects}
    <label style="display:block;font-size:0.78rem;color:#94a3b8;margin-top:6px;">Adversary</label>
    <select id="restart-faction-select">${opts}</select>
    <label style="display:block;font-size:0.78rem;color:#94a3b8;margin-top:6px;">Difficulty Level</label>
    <select id="restart-level-select">
      <option value="1" ${(G.advLevel||1)===1?"selected":""}>Level 1 — Standard (Core Rules)</option>
      <option value="2" ${(G.advLevel||1)===2?"selected":""}>Level 2 — Zero-G Drift (2 edge rooms swap every round)</option>
      <option value="3" ${(G.advLevel||1)===3?"selected":""}>Level 3 — Apex Protocol (Zero-G Drift + Adversary Signature Twist)</option>
      <option value="4" ${(G.advLevel||1)===4?"selected":""}>Level 4 — Volatile Hull (Lv 3 + 1 Fragile room + 1 extra Threat)</option>
      <option value="5" ${(G.advLevel||1)===5?"selected":""}>Level 5 — Blackout Protocol (Lv 4 + Reactor starts at 1 + 2 Blast Doors)</option>
      <option value="6" ${(G.advLevel||1)===6?"selected":""}>Level 6 — Nightmare Protocol (Lv 5 + 1 Overloaded room + extra even-round Threat)</option>
    </select>
    <label style="display:block;font-size:0.78rem;color:#94a3b8;margin-top:6px;">Game Mode</label>
    <select id="restart-mode-select">
      <option value="standard" ${(G.gameMode||"standard")==="standard"?"selected":""}>Standard (2-Act Haunt &amp; Escape)</option>
      <option value="endless" ${G.gameMode==="endless"?"selected":""}>Endless Survival (Survive as many rounds as possible)</option>
    </select>
    <button id="btn-confirm-restart" class="btn primary" style="width:100%;margin-top:10px;">Start New Mission</button>
  `;
  document.getElementById("modal-overlay").classList.remove("hidden");
  document.getElementById("btn-confirm-restart").onclick = () => {
    const chosenFaction = document.getElementById("restart-faction-select").value;
    const chosenLevel = parseInt(document.getElementById("restart-level-select").value, 10);
    const chosenMode = document.getElementById("restart-mode-select").value;
    const playersInfo = G.players.map((p, i) => {
      const sel = document.querySelector(`.restart-role-select[data-seat="${i}"]`);
      return { peerId: p.peerId, name: p.name, role: sel ? sel.value : p.role };
    });
    window._seenEventIds = new Set();
    window._eventQueue = [];
    G = createInitialGameState(playersInfo, chosenFaction, chosenLevel, chosenMode);
    document.getElementById("modal-overlay").classList.add("hidden");
    broadcastState();
    renderGame();
  };
};

function loadCareerStats() {
  try {
    const raw = localStorage.getItem("sectorNineCareerStats");
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return { gamesPlayed: 0, wins: 0, losses: 0, currentStreak: 0, bestStreak: 0, highestRound: 0, roleWins: {}, factionWins: {} };
}

function saveCareerStats(stats) {
  try { localStorage.setItem("sectorNineCareerStats", JSON.stringify(stats)); } catch (_) {}
}

const MEDALS = [
  { id: "first_win", name: "First Escape", desc: "Win your first mission." },
  { id: "streak_3", name: "Veteran Commander", desc: "Reach a 3-win streak." },
  { id: "solo_tactician", name: "Solo Tactician", desc: "Win a 2-Crew Tactical Solo mission." },
  { id: "all_roles", name: "Full Roster", desc: "Win with at least 4 different Roles." },
  { id: "void_slayer", name: "Void Slayer", desc: "Defeat The Void Leviathan (6★)." },
  { id: "apex_hunter", name: "Apex Hunter", desc: "Defeat The Stalker (5★)." },
  { id: "endless_10", name: "Iron Hull", desc: "Survive 10+ rounds in a single run." },
  { id: "mutator_win", name: "Challenge Accepted", desc: "Win with a Challenge Mutator active." },
  { id: "nightmare_win", name: "Nightmare Survivor", desc: "Win on Level 6 (Nightmare Protocol)." },
  { id: "flawless", name: "Purifier", desc: "Win an Act 1 Flawless Containment victory." },
  { id: "sacrifice", name: "Heroic Sacrifice", desc: "Win via Sacrifice at Reactor Core." },
  { id: "master_cmd", name: "Master Commander", desc: "Defeat all 8 Adversary Factions." }
];

function recordMatchResult(state) {
  const stats = loadCareerStats();
  const isLoss = state.winner.startsWith("THE STATION");
  stats.gamesPlayed = (stats.gamesPlayed || 0) + 1;
  stats.highestRound = Math.max(stats.highestRound || 0, state.round || 0);
  stats.medals = stats.medals || [];
  const unlock = (id) => { if (!stats.medals.includes(id)) stats.medals.push(id); };
  if (state.round >= 10) unlock("endless_10");
  if (isLoss) {
    stats.losses = (stats.losses || 0) + 1;
    stats.currentStreak = 0;
  } else {
    stats.wins = (stats.wins || 0) + 1;
    stats.currentStreak = (stats.currentStreak || 0) + 1;
    stats.bestStreak = Math.max(stats.bestStreak || 0, stats.currentStreak);
    const me = state.players[getMySeat()];
    if (me && me.role) {
      stats.roleWins = stats.roleWins || {};
      stats.roleWins[me.role] = (stats.roleWins[me.role] || 0) + 1;
    }
    if (state.faction) {
      stats.factionWins = stats.factionWins || {};
      stats.factionWins[state.faction] = (stats.factionWins[state.faction] || 0) + 1;
    }
    unlock("first_win");
    if (stats.currentStreak >= 3) unlock("streak_3");
    if (state.tacticalSolo) unlock("solo_tactician");
    if (Object.keys(stats.roleWins || {}).length >= 4) unlock("all_roles");
    if (state.faction === "leviathan") unlock("void_slayer");
    if (state.faction === "stalker") unlock("apex_hunter");
    if ((state.mutators || []).length > 0) unlock("mutator_win");
    if ((state.advLevel || 1) >= 6) unlock("nightmare_win");
    if (state.winner.startsWith("FLAWLESS")) unlock("flawless");
    if (state.winner.startsWith("HEROIC SACRIFICE")) unlock("sacrifice");
    if (Object.keys(stats.factionWins || {}).length >= Object.keys(FACTIONS).length) unlock("master_cmd");
  }
  saveCareerStats(stats);
}

function openCareerStatsModal() {
  const s = loadCareerStats();
  const winRate = s.gamesPlayed > 0 ? Math.round((s.wins / s.gamesPlayed) * 100) : 0;
  const unlocked = new Set(s.medals || []);
  const medalHtml = MEDALS.map(m => {
    const got = unlocked.has(m.id);
    return `<div style="padding:5px 7px;border:1px solid ${got ? "#fbbf24" : "rgba(148,163,184,0.2)"};background:${got ? "rgba(251,191,36,0.1)" : "rgba(15,23,42,0.5)"};opacity:${got ? 1 : 0.55};">
      <div style="font-weight:700;font-size:0.75rem;color:${got ? "#fbbf24" : "#94a3b8"};">${got ? "🏅" : "🔒"} ${m.name}</div>
      <div style="font-size:0.68rem;color:#cbd5e1;">${m.desc}</div>
    </div>`;
  }).join("");
  const roleRows = Object.entries(ROLES).map(([k, r]) =>
    `<div style="display:flex;justify-content:space-between;padding:3px 6px;border-bottom:1px solid rgba(148,163,184,0.12);"><span style="color:${r.color};font-weight:600;">${r.name}</span><span>${(s.roleWins && s.roleWins[k]) || 0} wins</span></div>`
  ).join("");
  const facRows = Object.entries(FACTIONS).map(([k, f]) =>
    `<div style="display:flex;justify-content:space-between;padding:3px 6px;border-bottom:1px solid rgba(148,163,184,0.12);"><span>${f.name}</span><span>${(s.factionWins && s.factionWins[k]) || 0} wins</span></div>`
  ).join("");
  document.getElementById("modal-title").textContent = "SECTOR NINE — Career Stats & Medals";
  document.getElementById("modal-body").innerHTML = `
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:12px;text-align:center;">
      <div style="background:rgba(15,23,42,0.7);padding:8px;border:1px solid var(--border);"><div style="font-size:1.15rem;font-weight:700;color:#38bdf8;">${s.gamesPlayed}</div><div style="font-size:0.72rem;color:#94a3b8;">Missions</div></div>
      <div style="background:rgba(15,23,42,0.7);padding:8px;border:1px solid var(--border);"><div style="font-size:1.15rem;font-weight:700;color:#4ade80;">${s.wins} (${winRate}%)</div><div style="font-size:0.72rem;color:#94a3b8;">Wins</div></div>
      <div style="background:rgba(15,23,42,0.7);padding:8px;border:1px solid var(--border);"><div style="font-size:1.15rem;font-weight:700;color:#fbbf24;">${s.currentStreak} / ${s.bestStreak}</div><div style="font-size:0.72rem;color:#94a3b8;">Streak / Best</div></div>
    </div>
    <p style="font-size:0.8rem;color:#cbd5e1;margin-bottom:8px;">Longest Survival: <strong>${s.highestRound}</strong> round(s) | Medals: <strong>${unlocked.size} / ${MEDALS.length}</strong></p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px;">${medalHtml}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:0.78rem;margin-bottom:12px;">
      <div><h4 style="margin-bottom:4px;color:#94a3b8;">Wins by Role</h4>${roleRows}</div>
      <div><h4 style="margin-bottom:4px;color:#94a3b8;">Factions Defeated</h4>${facRows}</div>
    </div>
    <button id="btn-reset-stats" class="btn small danger" style="width:100%;">Reset Career Stats</button>
  `;
  document.getElementById("modal-overlay").classList.remove("hidden");
  document.getElementById("btn-reset-stats").onclick = () => {
    saveCareerStats({ gamesPlayed: 0, wins: 0, losses: 0, currentStreak: 0, bestStreak: 0, highestRound: 0, roleWins: {}, factionWins: {} });
    openCareerStatsModal();
  };
}

document.getElementById("btn-stats").onclick = openCareerStatsModal;

document.getElementById("btn-rules").onclick = () => {
  document.getElementById("modal-title").textContent = "SECTOR NINE — Quick Rules";
  document.getElementById("modal-body").innerHTML = `
    <p><strong>1. Play Cards:</strong> Click cards in your hand to gain ⚡ Energy, ➤ Move, ⌖ Clear, ⛨ Shield, or ⇄ Swap Rooms.</p><br>
    <p><strong>2. Click Rooms:</strong> Click an adjacent room to Move (or Swap). Click your current room to Clear Threat or place a Shield.</p><br>
    <p><strong>3. Buy Upgrades:</strong> Spend ⚡ Energy in the Station Market on the left.</p><br>
    <p><strong>4. End Turn:</strong> Draws 5 new cards and flips 1 Threat Card (2 in Act 2). At <strong>3 Threat</strong>, a room <strong>Overloads</strong> (+1 Collapse and +1 Threat to neighbors)!</p><br>
    <p style="font-size:12px;border-top:1px solid var(--border);padding-top:8px;"><strong>Icon & Status Legend:</strong> 🔑 Key | 💾 Data | ⛨ Shield | 🔒 Locked | 🚧 Red Blast Door | ⚡OUT Brownout | 💥2 Fragile | ⚠1x Overloaded Once | 🚫 SEALED (1T) | ⚓ Anchor | 💀 Breached | 👾 Boss</p>
    <p style="font-size:12px;color:#94a3b8;margin-top:6px;"><strong>Shortcuts:</strong> <code>1–9</code> Play Card | <code>R</code> Role Power | <code>A</code> Assist | <code>Space</code> End Turn | <code>Esc</code> Close Modal</p>
  `;
  document.getElementById("modal-overlay").classList.remove("hidden");
};
document.getElementById("btn-close-modal").onclick = () => {
  if (G && !G.winner) {
    const me = G.players[getMySeat()];
    if (me && me.pendingDiscard > 0 && me.hand.length > 0 && getMySeat() === G.turnIndex) return;
  }
  document.getElementById("modal-overlay").classList.add("hidden");
};

// Instant Floating Tooltip for [data-tip] elements
(() => {
  const tipEl = document.createElement("div");
  tipEl.id = "ui-tooltip";
  tipEl.className = "ui-tooltip hidden";
  document.body.appendChild(tipEl);

  const positionTip = (e) => {
    const pad = 12;
    const rect = tipEl.getBoundingClientRect();
    let x = e.clientX + 14;
    let y = e.clientY + 14;
    if (x + rect.width + pad > window.innerWidth) x = Math.max(pad, e.clientX - rect.width - 10);
    if (y + rect.height + pad > window.innerHeight) y = Math.max(pad, e.clientY - rect.height - 10);
    tipEl.style.left = `${x}px`;
    tipEl.style.top = `${y}px`;
  };

  document.addEventListener("mouseover", (e) => {
    if (!tipsEnabled) return;
    const target = e.target.closest("[data-tip]");
    if (!target) return;
    const msg = target.getAttribute("data-tip");
    if (!msg) return;
    tipEl.textContent = msg;
    tipEl.classList.remove("hidden");
    positionTip(e);
  });
  document.addEventListener("mousemove", (e) => {
    if (!tipEl.classList.contains("hidden")) positionTip(e);
  });
  document.addEventListener("mouseout", (e) => {
    const target = e.target.closest("[data-tip]");
    if (target && (!e.relatedTarget || !target.contains(e.relatedTarget))) {
      tipEl.classList.add("hidden");
    }
  });
})();

// Desktop Keyboard Shortcuts
document.addEventListener("keydown", (e) => {
  if (!G || G.winner) return;
  const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : "";
  if (tag === "input" || tag === "select" || tag === "textarea") return;

  const modalOpen = !document.getElementById("modal-overlay").classList.contains("hidden");
  if (e.key === "Escape" && modalOpen) {
    document.getElementById("btn-close-modal").click();
    return;
  }
  if (modalOpen) return;

  if (e.key >= "1" && e.key <= "9") {
    const idx = parseInt(e.key, 10) - 1;
    const cards = document.querySelectorAll("#hand-cards .hand-card");
    if (cards[idx]) cards[idx].click();
  } else if (e.key === " " || e.code === "Space") {
    e.preventDefault();
    const endBtn = document.getElementById("btn-end-turn");
    if (endBtn && !endBtn.disabled) endBtn.click();
  } else if (e.key === "r" || e.key === "R") {
    const pBtn = document.getElementById("btn-passive");
    if (pBtn && !pBtn.disabled) pBtn.click();
  } else if (e.key === "a" || e.key === "A") {
    const aBtn = document.getElementById("btn-assist");
    if (aBtn && !aBtn.disabled) aBtn.click();
  }
});
