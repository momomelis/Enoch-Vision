/* ============================================================
   THE PROTOCOL — Live Status Dashboard
   Simulates real-time on-chain data with animated counters
   and a live activity feed.
   ============================================================ */

'use strict';

/* ---------- Seed data ------------------------------------- */

const SEED = {
  treasury:  42_380,   // SOL
  sensors:   347,
  members:   1_284,
  proposals: 3,
};

const SEED_EVENTS = [
  {
    text: 'Proposal <strong>#47</strong> executed: Firmware v2.3 deployment approved',
    age:  8,
  },
  {
    text: '<strong>12 new members</strong> joined governance',
    age:  23,
  },
  {
    text: 'Treasury diversification vote: <strong>72% consensus</strong>',
    age:  41,
  },
  {
    text: 'Sensor batch <strong>#8</strong> shipped to EU distributors',
    age:  67,
  },
  {
    text: 'Cross-chain bridge to <strong>Ethereum</strong> deployed',
    age:  112,
  },
];

const LIVE_EVENTS = [
  'New wallet <strong>0x…a4f7</strong> delegated 40 SOL to treasury',
  'Proposal <strong>#48</strong> submitted: Expand sensor network to Asia-Pacific',
  '<strong>7 sensors</strong> came online in Berlin cluster',
  'Governance quorum reached on <strong>#47</strong>',
  'Firmware v2.3 validated by <strong>23 nodes</strong>',
  '<strong>3 new members</strong> ratified via KYC-free wallet proof',
  'Smart contract audit report published on IPFS',
  'Treasury yield: <strong>+18.4 SOL</strong> from liquidity provision',
  'Sensor #312 anomaly detected — auto-quarantined',
  'Cross-chain message relayed to <strong>Polygon</strong> bridge',
];

/* ---------- State ----------------------------------------- */

let state = {
  treasury:  SEED.treasury,
  sensors:   SEED.sensors,
  members:   SEED.members,
  proposals: SEED.proposals,
};

/* ---------- DOM refs -------------------------------------- */

const el = (id) => document.getElementById(id);

const DOM = {
  treasury:  el('treasury-amount'),
  sensors:   el('sensors-count'),
  members:   el('members-count'),
  proposals: el('proposals-count'),
  feed:      el('activity-feed'),
};

/* ---------- Number formatting ----------------------------- */

function fmt(n, decimals = 0) {
  return n.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/* ---------- Animated counter ------------------------------ */

function animateTo(el, from, to, duration = 800, decimals = 0) {
  const start = performance.now();
  const delta = to - from;

  function tick(now) {
    const elapsed = Math.min(now - start, duration);
    const progress = elapsed / duration;
    // ease-out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = fmt(from + delta * eased, decimals);
    if (elapsed < duration) requestAnimationFrame(tick);
    else el.textContent = fmt(to, decimals);
  }

  requestAnimationFrame(tick);
}

/* ---------- Flash effect on update ------------------------ */

function flash(el) {
  el.classList.add('flash');
  setTimeout(() => el.classList.remove('flash'), 600);
}

/* ---------- Activity feed --------------------------------- */

function timeAgo(minutes) {
  if (minutes < 1)   return 'just now';
  if (minutes < 60)  return `${Math.round(minutes)}m ago`;
  if (minutes < 1440) return `${Math.round(minutes / 60)}h ago`;
  return `${Math.round(minutes / 1440)}d ago`;
}

function buildFeedItem(text, ageMinutes, isNew = false) {
  const li = document.createElement('li');
  if (isNew) li.classList.add('new-entry');

  li.innerHTML = `
    <span class="activity-bullet" aria-hidden="true">•</span>
    <span class="activity-text">${text}</span>
    <span class="activity-timestamp">${timeAgo(ageMinutes)}</span>
  `;
  return li;
}

function populateFeed() {
  DOM.feed.innerHTML = '';
  SEED_EVENTS.forEach(({ text, age }) => {
    DOM.feed.appendChild(buildFeedItem(text, age));
  });
}

function prependActivity(text) {
  const li = buildFeedItem(text, 0, true);
  DOM.feed.prepend(li);

  // Remove the new-entry highlight after transition
  setTimeout(() => li.classList.remove('new-entry'), 1500);

  // Cap feed at 12 entries
  while (DOM.feed.children.length > 12) {
    DOM.feed.removeChild(DOM.feed.lastChild);
  }
}

/* ---------- Metric updater -------------------------------- */

function updateMetric(key, newValue, domEl, parentEl, decimals = 0) {
  const old = state[key];
  if (newValue === old) return;

  animateTo(domEl, old, newValue, 700, decimals);
  flash(parentEl);
  state[key] = newValue;
}

/* ---------- Simulated tick (replace with real RPC calls) -- */

function tick() {
  // Treasury: random walk ±0–25 SOL per tick
  const tDelta = (Math.random() * 50 - 5);
  const newTreasury = Math.max(0, state.treasury + tDelta);
  updateMetric('treasury', newTreasury, DOM.treasury, el('treasury-value'), 0);

  // Sensors: occasionally increment
  if (Math.random() < 0.25) {
    updateMetric('sensors', state.sensors + 1, DOM.sensors, el('sensors-value'));
  }

  // Members: occasionally increment (rarely decrement)
  if (Math.random() < 0.2) {
    const delta = Math.random() < 0.9 ? 1 : -1;
    const newMembers = Math.max(0, state.members + delta);
    updateMetric('members', newMembers, DOM.members, el('members-value'));
  }

  // Proposals: small random change (0-5 range)
  if (Math.random() < 0.1) {
    const newProp = Math.max(0, Math.min(5, state.proposals + (Math.random() < 0.5 ? 1 : -1)));
    updateMetric('proposals', newProp, DOM.proposals, el('proposals-value'));
  }

  // Activity event (randomly)
  if (Math.random() < 0.15) {
    const evt = LIVE_EVENTS[Math.floor(Math.random() * LIVE_EVENTS.length)];
    prependActivity(evt);
  }
}

/* ---------- Boot ------------------------------------------ */

function boot() {
  // Render initial metric values via animated counter from 0
  animateTo(DOM.treasury,  0, SEED.treasury,  1200, 0);
  animateTo(DOM.sensors,   0, SEED.sensors,   900,  0);
  animateTo(DOM.members,   0, SEED.members,   1000, 0);
  animateTo(DOM.proposals, 0, SEED.proposals, 600,  0);

  populateFeed();

  // Simulate live updates every 4–6 s
  function schedule() {
    const delay = 4000 + Math.random() * 2000;
    setTimeout(() => {
      tick();
      schedule();
    }, delay);
  }

  schedule();
}

document.addEventListener('DOMContentLoaded', boot);
