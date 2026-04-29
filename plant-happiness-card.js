/**
 * plant-happiness-card.js  v2.0
 * Home Assistant Custom Lovelace Card
 *
 * Displays plant health as an animated pot face, now with four sensor panels:
 *   Soil Moisture · Ambient Light · Temperature · Humidity
 *
 * ── Preferred config (use with plant_happiness integration) ──────────────
 *   type: custom:plant-happiness-card
 *   entity: sensor.monstera_happiness      # plant_happiness sensor entity
 *   name: Monstera Deliciosa               # optional override
 *
 * ── Legacy / standalone config ──────────────────────────────────────────
 *   type: custom:plant-happiness-card
 *   name: Monstera Deliciosa
 *   moisture_entity:    sensor.plant_soil_moisture
 *   light_entity:       sensor.plant_ambient_light
 *   temperature_entity: sensor.plant_temperature    # optional
 *   humidity_entity:    sensor.plant_humidity        # optional
 *   moisture_weight:    0.35   # optional, used in legacy mode only
 *   light_weight:       0.25
 *   temperature_weight: 0.25
 *   humidity_weight:    0.15
 *
 * Install: copy to /config/www/plant-happiness-card/plant-happiness-card.js
 * Register: Settings > Dashboards > Resources
 *           add /local/plant-happiness-card/plant-happiness-card.js (module)
 */

// ─── Face SVG Definitions ───────────────────────────────────────────────────

const FACES = {
  thriving: `
    <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 30 Q26 19 34 30" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M56 30 Q64 19 72 30" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M20 46 Q45 66 70 46" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="12" cy="44" rx="8" ry="5" fill="#ff6b8a" opacity="0.65"/>
      <ellipse cx="78" cy="44" rx="8" ry="5" fill="#ff6b8a" opacity="0.65"/>
      <circle cx="76" cy="18" r="2.5" fill="white" opacity="0.8"/>
      <circle cx="82" cy="12" r="1.5" fill="white" opacity="0.5"/>
      <circle cx="79" cy="25" r="1"   fill="white" opacity="0.5"/>
    </svg>`,

  happy: `
    <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 30 Q26 20 34 30" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M56 30 Q64 20 72 30" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M26 49 Q45 63 64 49" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <ellipse cx="14" cy="46" rx="7" ry="4.5" fill="#ff6b8a" opacity="0.55"/>
      <ellipse cx="76" cy="46" rx="7" ry="4.5" fill="#ff6b8a" opacity="0.55"/>
    </svg>`,

  okay: `
    <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="26" cy="28" rx="10" ry="7" fill="white"/>
      <ellipse cx="64" cy="28" rx="10" ry="7" fill="white"/>
      <circle cx="26" cy="29" r="5" fill="#1a1a1a"/>
      <circle cx="64" cy="29" r="5" fill="#1a1a1a"/>
      <circle cx="27" cy="27" r="1.5" fill="white"/>
      <circle cx="65" cy="27" r="1.5" fill="white"/>
      <line x1="31" y1="54" x2="59" y2="54" stroke="white" stroke-width="4" stroke-linecap="round"/>
    </svg>`,

  struggling: `
    <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
      <path d="M18 33 Q26 24 34 31" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M56 31 Q64 24 72 33" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M26 58 Q45 48 64 58" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M21 20 Q26 15 31 20" stroke="white" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M59 20 Q64 15 69 20" stroke="white" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    </svg>`,

  need_water: `
    <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
      <path d="M17 31 Q26 22 35 31" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M55 31 Q64 22 73 31" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M29 56 Q45 47 61 56" stroke="white" stroke-width="4.5" stroke-linecap="round" fill="none"/>
      <path d="M23 40 Q21 46 23 50 Q27.5 50 25.5 40Z" fill="#6eb5ff" opacity="0.9"/>
      <path d="M66 40 Q64 46 66 50 Q70.5 50 68.5 40Z" fill="#6eb5ff" opacity="0.9"/>
    </svg>`,

  dark: `
    <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
      <line x1="17" y1="19" x2="33" y2="35" stroke="white" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="33" y1="19" x2="17" y2="35" stroke="white" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="57" y1="19" x2="73" y2="35" stroke="white" stroke-width="4.5" stroke-linecap="round"/>
      <line x1="73" y1="19" x2="57" y2="35" stroke="white" stroke-width="4.5" stroke-linecap="round"/>
      <path d="M30 52 Q45 60 60 52" stroke="white" stroke-width="3.5" stroke-linecap="round" fill="none"/>
    </svg>`,

  critical: `
    <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
      <path d="M26 28 Q26 20 22 19 Q15 19 15 26 Q15 34 26 34 Q35 34 35 26 Q35 21 30 21"
            stroke="white" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <path d="M64 28 Q64 20 60 19 Q53 19 53 26 Q53 34 64 34 Q73 34 73 26 Q73 21 68 21"
            stroke="white" stroke-width="2.5" stroke-linecap="round" fill="none"/>
      <polyline points="27,58 35,50 43,58 51,50 59,58 67,50"
                stroke="white" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    </svg>`,
};

// ─── Threshold tables (kept in card for legacy / standalone use) ─────────────

const MOISTURE_THRESHOLDS = [
  { max: 10,  status: 'Critically Dry',  color: '#f85149' },
  { max: 25,  status: 'Very Thirsty',    color: '#f85149' },
  { max: 40,  status: 'Thirsty',         color: '#ff9a4a' },
  { max: 70,  status: 'Hydrated',        color: '#58a6ff' },
  { max: 85,  status: 'Well Watered',    color: '#7dff9a' },
  { max: 101, status: 'Overwatered',     color: '#e3b341' },
];

const LIGHT_THRESHOLDS = [
  { max: 8,   status: 'No Light',    color: '#555555' },
  { max: 20,  status: 'Too Dark',    color: '#8b7355' },
  { max: 35,  status: 'Low Light',   color: '#e3b341' },
  { max: 70,  status: 'Perfect',     color: '#7dff9a' },
  { max: 85,  status: 'Bright',      color: '#58a6ff' },
  { max: 101, status: 'Very Bright', color: '#ff9a4a' },
];

const TEMPERATURE_THRESHOLDS = [
  { max: 5,   status: 'Dangerously Cold', color: '#4fc3f7' },
  { max: 12,  status: 'Too Cold',         color: '#81d4fa' },
  { max: 18,  status: 'Cool',             color: '#b3e5fc' },
  { max: 27,  status: 'Perfect',          color: '#7dff9a' },
  { max: 32,  status: 'Warm',             color: '#e3b341' },
  { max: 38,  status: 'Too Hot',          color: '#ff9a4a' },
  { max: 999, status: 'Dangerously Hot',  color: '#f85149' },
];

const HUMIDITY_THRESHOLDS = [
  { max: 20,  status: 'Very Dry Air',  color: '#f85149' },
  { max: 35,  status: 'Dry Air',       color: '#ff9a4a' },
  { max: 60,  status: 'Comfortable',   color: '#7dff9a' },
  { max: 75,  status: 'Humid',         color: '#58a6ff' },
  { max: 101, status: 'Very Humid',    color: '#e3b341' },
];

function getThreshold(value, thresholds) {
  return thresholds.find(t => value < t.max) || thresholds[thresholds.length - 1];
}

// ─── Scoring (used in legacy / standalone mode) ──────────────────────────────

function bellScore(value, peak, width) {
  const diff = value - peak;
  return Math.max(0, 100 * Math.exp(-(diff * diff) / (2 * width * width)));
}

function computeHappiness(moisture, light, temperature, humidity, weights) {
  const sensors = [
    { val: moisture,    peak: 55, width: 22, w: weights.moisture    },
    { val: light,       peak: 48, width: 25, w: weights.light       },
    { val: temperature, peak: 22, width: 7,  w: weights.temperature },
    { val: humidity,    peak: 50, width: 18, w: weights.humidity    },
  ];
  let totalW = 0, totalS = 0;
  for (const s of sensors) {
    if (s.val !== null && s.val !== undefined && !isNaN(s.val)) {
      totalS += bellScore(s.val, s.peak, s.width) * s.w;
      totalW += s.w;
    }
  }
  return totalW > 0 ? Math.round(totalS / totalW) : 0;
}

function getMoodFromScore(score, moisture, light) {
  if (score >= 88) return 'thriving';
  if (score >= 70) return 'happy';
  if (score >= 50) return 'okay';
  if (moisture !== null && moisture < 25) return 'need_water';
  if (light    !== null && light    < 15) return 'dark';
  if (score >= 30) return 'struggling';
  return 'critical';
}

function getMoodLabel(mood) {
  return {
    thriving:    '🌟 Thriving',
    happy:       '😊 Happy',
    okay:        '😐 Okay',
    struggling:  '😟 Struggling',
    need_water:  '💧 Need Water',
    dark:        '🌑 Too Dark',
    critical:    '💀 Critical',
    unavailable: '❓ Unavailable',
  }[mood] || '😐 Unknown';
}

function getBadgeColor(score) {
  if (score >= 80) return { bg: '#7dff9a', text: '#0d2010' };
  if (score >= 60) return { bg: '#e3b341', text: '#1a1200' };
  if (score >= 40) return { bg: '#ff9a4a', text: '#1a0a00' };
  return { bg: '#f85149', text: '#fff' };
}

function relativeTime(lastChanged) {
  if (!lastChanged) return '';
  const diff = Math.round((Date.now() - new Date(lastChanged).getTime()) / 1000);
  if (diff < 60)   return `Updated ${diff}s ago`;
  if (diff < 3600) return `Updated ${Math.round(diff / 60)}m ago`;
  return `Updated ${Math.round(diff / 3600)}h ago`;
}

// ─── CSS ─────────────────────────────────────────────────────────────────────

const CARD_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700;800&display=swap');

  :host { display: block; font-family: 'JetBrains Mono', monospace; }

  .phc-card {
    background: var(--ha-card-background, #f0f4f0);
    border-radius: 24px;
    padding: 14px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    box-shadow: var(--ha-card-box-shadow, 0 4px 20px rgba(0,0,0,0.12));
    font-family: 'JetBrains Mono', monospace;
  }

  .phc-name {
    font-size: 10px; font-weight: 700; letter-spacing: 0.2em;
    color: #5a7a5a; text-transform: uppercase;
  }

  /* ── Pot ── */
  .phc-pot-outer { position: relative; width: 220px; height: 200px; overflow: visible; }

  .phc-leaves {
    position: absolute; bottom: 100px; left: 50%; transform: translateX(-50%);
    width: 220px; height: 130px; overflow: visible; pointer-events: none; z-index: 0;
  }

  .phc-pot-body {
    position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);
    width: 150px; height: 108px; z-index: 1;
    background: linear-gradient(145deg, #8fa888, #6b7f65);
    border-radius: 50% 50% 42% 42% / 40% 40% 55% 55%;
    box-shadow:
      inset -8px -5px 0 rgba(0,0,0,0.13),
      inset 5px 4px 0 rgba(255,255,255,0.12),
      0 6px 22px rgba(0,0,0,0.2);
    transition: filter 0.6s ease, transform 0.3s ease;
  }

  .phc-screen {
    position: absolute; bottom: 14px; left: 50%; transform: translateX(-50%);
    width: 100px; height: 72px; background: #141414; border-radius: 16px;
    box-shadow: inset 0 0 14px rgba(0,0,0,0.7), 0 0 0 2px rgba(0,0,0,0.35);
    display: flex; align-items: center; justify-content: center; overflow: hidden;
    transition: box-shadow 0.5s ease;
  }

  .phc-screen::before {
    content: ''; position: absolute; top: 5px; left: 9px;
    width: 28px; height: 12px; background: rgba(255,255,255,0.05);
    border-radius: 50%; pointer-events: none;
  }

  .phc-face { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
  .phc-face svg { width: 84px; height: 64px; }

  /* ── Badge ── */
  .phc-badge {
    font-size: 10px; font-weight: 800; letter-spacing: 0.16em;
    padding: 6px 18px; border-radius: 20px; text-transform: uppercase;
    transition: background 0.4s ease, color 0.4s ease;
  }

  .phc-mood-label {
    font-size: 10px; font-weight: 600; color: #6b8f71;
    letter-spacing: 0.1em; text-transform: uppercase;
  }

  /* ── Sensor panels — 2 per row, expand to fill ── */
  .phc-sensors { width: 100%; display: flex; gap: 9px; flex-wrap: wrap; }

  .phc-sensor {
    flex: 1 1 calc(50% - 5px); min-width: 0;
    background: rgba(0,0,0,0.05); border-radius: 14px;
    padding: 10px 11px; display: flex; flex-direction: column; gap: 5px;
  }

  .phc-sensor-label {
    font-size: 8px; font-weight: 700; letter-spacing: 0.14em;
    color: #6b8f71; text-transform: uppercase;
  }

  .phc-sensor-value {
    font-size: 19px; font-weight: 800;
    color: var(--primary-text-color, #2a3a2a); line-height: 1;
  }

  .phc-bar-track { height: 5px; background: rgba(0,0,0,0.1); border-radius: 3px; overflow: hidden; }

  .phc-bar-fill {
    height: 100%; border-radius: 3px;
    transition: width 0.8s cubic-bezier(0.4,0,0.2,1), background 0.5s ease;
  }

  .phc-sensor-status {
    font-size: 8px; font-weight: 700; letter-spacing: 0.1em;
    text-transform: uppercase; transition: color 0.4s ease;
  }

  /* Hidden until optional sensor data is available */
  .phc-sensor--hidden { display: none !important; }

  /* ── Timestamp ── */
  .phc-updated { font-size: 8px; color: #9aad96; letter-spacing: 0.07em; }

  /* ── Mood animations ── */
  @keyframes phc-bounce  { 0%,100%{bottom:0} 50%{bottom:6px} }
  @keyframes phc-sway    { 0%,100%{transform:translateX(-50%) rotate(-1.8deg)} 50%{transform:translateX(-50%) rotate(1.8deg)} }
  @keyframes phc-droop   { 0%,100%{transform:translateX(-50%) rotate(-0.8deg) translateY(1px)} 50%{transform:translateX(-50%) rotate(0.8deg) translateY(3px)} }
  @keyframes phc-glow    { 0%,100%{box-shadow:inset 0 0 14px rgba(0,0,0,0.7),0 0 0 2px rgba(0,0,0,0.35)} 50%{box-shadow:inset 0 0 14px rgba(0,0,0,0.7),0 0 0 2px rgba(0,0,0,0.35),0 0 18px rgba(125,255,154,0.45)} }

  .mood-thriving  .phc-pot-body { animation: phc-bounce 1s ease-in-out infinite; }
  .mood-thriving  .phc-screen   { animation: phc-glow 2s ease-in-out infinite; }
  .mood-happy     .phc-pot-body { animation: phc-sway 2.4s ease-in-out infinite; transform-origin: bottom center; }
  .mood-struggling .phc-pot-body{ animation: phc-droop 3.2s ease-in-out infinite; }
  .mood-critical  .phc-pot-body { filter: saturate(0.2); }
  .mood-critical  .phc-screen   { filter: saturate(0); }
`;

// ─── Card Class ───────────────────────────────────────────────────────────────

class PlantHappinessCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._config       = {};
    this._hass         = null;
    this._refreshTimer = null;
    this._rendered     = false;
    this._lastChanged  = null;
  }

  static getStubConfig() {
    return {
      type:   'custom:plant-happiness-card',
      entity: 'sensor.my_plant_happiness',
      name:   'My Plant',
    };
  }

  static getConfigElement() {
    return document.createElement('plant-happiness-card-editor');
  }

  setConfig(config) {
    if (!config.entity && !config.moisture_entity) {
      throw new Error(
        '[plant-happiness-card] Provide either "entity" (plant_happiness sensor) ' +
        'or "moisture_entity" + "light_entity" for legacy mode.'
      );
    }
    this._config = {
      moisture_weight:    0.35,
      light_weight:       0.25,
      temperature_weight: 0.25,
      humidity_weight:    0.15,
      ...config,
    };
    this._rendered = false;
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    this._update();
    clearInterval(this._refreshTimer);
    this._refreshTimer = setInterval(() => this._updateTimestamp(), 30000);
  }

  getCardSize() { return 5; }

  disconnectedCallback() {
    clearInterval(this._refreshTimer);
  }

  // ── DOM skeleton (built once) ─────────────────────────────────────────────

  _render() {
    const shadow = this.shadowRoot;
    shadow.innerHTML = '';

    const style = document.createElement('style');
    style.textContent = CARD_STYLES;
    shadow.appendChild(style);

    const card = document.createElement('ha-card');
    card.innerHTML = `
      <div class="phc-card mood-happy" id="phc-root">
        <div class="phc-name" id="phc-name">${this._config.name || 'My Plant'}</div>

        <div class="phc-pot-outer">
          <svg class="phc-leaves" viewBox="0 0 220 130" fill="none" xmlns="http://www.w3.org/2000/svg" style="overflow:visible">
            <g transform="translate(110,128) rotate(-75)">
              <path d="M0,0 C11,-8 10,-22 0,-38 C-10,-22 -11,-8 0,0Z" fill="#2d6535"/>
              <path d="M0,0 C5,-5 5,-18 0,-36Z" fill="#3a7d44" opacity="0.45"/>
              <line x1="0" y1="0" x2="0" y2="-36" stroke="#1e4a25" stroke-width="1" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(75)">
              <path d="M0,0 C11,-8 10,-22 0,-38 C-10,-22 -11,-8 0,0Z" fill="#2d6535"/>
              <path d="M0,0 C5,-5 5,-18 0,-36Z" fill="#3a7d44" opacity="0.45"/>
              <line x1="0" y1="0" x2="0" y2="-36" stroke="#1e4a25" stroke-width="1" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(-55)">
              <path d="M0,0 C16,-11 15,-32 0,-54 C-15,-32 -16,-11 0,0Z" fill="#3a7d44"/>
              <path d="M0,0 C7,-7 7,-26 0,-52Z" fill="#4fa355" opacity="0.4"/>
              <line x1="0" y1="0" x2="0" y2="-52" stroke="#2d5c35" stroke-width="1.2" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(55)">
              <path d="M0,0 C16,-11 15,-32 0,-54 C-15,-32 -16,-11 0,0Z" fill="#4a9455"/>
              <path d="M0,0 C7,-7 7,-26 0,-52Z" fill="#62b56a" opacity="0.4"/>
              <line x1="0" y1="0" x2="0" y2="-52" stroke="#2d5c35" stroke-width="1.2" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(-35)">
              <path d="M0,0 C22,-14 21,-42 0,-70 C-21,-42 -22,-14 0,0Z" fill="#4a9455"/>
              <path d="M0,0 C10,-8 10,-32 0,-68Z" fill="#62b56a" opacity="0.38"/>
              <line x1="0" y1="0" x2="0" y2="-68" stroke="#2d5c35" stroke-width="1.4" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(35)">
              <path d="M0,0 C22,-14 21,-42 0,-70 C-21,-42 -22,-14 0,0Z" fill="#3a7d44"/>
              <path d="M0,0 C10,-8 10,-32 0,-68Z" fill="#4fa355" opacity="0.38"/>
              <line x1="0" y1="0" x2="0" y2="-68" stroke="#2d5c35" stroke-width="1.4" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(-16)">
              <path d="M0,0 C25,-15 24,-48 0,-80 C-24,-48 -25,-15 0,0Z" fill="#3a7d44"/>
              <path d="M0,0 C11,-9 11,-38 0,-78Z" fill="#4fa355" opacity="0.35"/>
              <line x1="0" y1="0" x2="0" y2="-78" stroke="#2d5c35" stroke-width="1.5" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(16)">
              <path d="M0,0 C25,-15 24,-48 0,-80 C-24,-48 -25,-15 0,0Z" fill="#4a9455"/>
              <path d="M0,0 C11,-9 11,-38 0,-78Z" fill="#62b56a" opacity="0.35"/>
              <line x1="0" y1="0" x2="0" y2="-78" stroke="#2d5c35" stroke-width="1.5" stroke-linecap="round"/>
            </g>
            <g transform="translate(110,128) rotate(0)">
              <path d="M0,0 C27,-17 26,-56 0,-92 C-26,-56 -27,-17 0,0Z" fill="#3d8848"/>
              <path d="M0,0 C12,-10 12,-44 0,-90Z" fill="#55a85e" opacity="0.35"/>
              <line x1="0" y1="0" x2="0" y2="-90" stroke="#2d5c35" stroke-width="1.8" stroke-linecap="round"/>
            </g>
          </svg>

          <div class="phc-pot-body">
            <div class="phc-screen" id="phc-screen">
              <div class="phc-face" id="phc-face"></div>
            </div>
          </div>
        </div>

        <div class="phc-badge" id="phc-badge">HAPPINESS: --%</div>
        <div class="phc-mood-label" id="phc-mood-label">loading...</div>

        <div class="phc-sensors">
          <!-- Moisture — always visible -->
          <div class="phc-sensor" id="phc-sensor-moisture">
            <div class="phc-sensor-label">💧 Moisture</div>
            <div class="phc-sensor-value" id="phc-m-val">--%</div>
            <div class="phc-bar-track"><div class="phc-bar-fill" id="phc-m-bar" style="width:0%"></div></div>
            <div class="phc-sensor-status" id="phc-m-status">—</div>
          </div>
          <!-- Light — always visible -->
          <div class="phc-sensor" id="phc-sensor-light">
            <div class="phc-sensor-label">☀️ Light</div>
            <div class="phc-sensor-value" id="phc-l-val">--%</div>
            <div class="phc-bar-track"><div class="phc-bar-fill" id="phc-l-bar" style="width:0%"></div></div>
            <div class="phc-sensor-status" id="phc-l-status">—</div>
          </div>
          <!-- Temperature — hidden until data available -->
          <div class="phc-sensor phc-sensor--hidden" id="phc-sensor-temp">
            <div class="phc-sensor-label">🌡️ Temp</div>
            <div class="phc-sensor-value" id="phc-t-val">--°C</div>
            <div class="phc-bar-track"><div class="phc-bar-fill" id="phc-t-bar" style="width:0%"></div></div>
            <div class="phc-sensor-status" id="phc-t-status">—</div>
          </div>
          <!-- Humidity — hidden until data available -->
          <div class="phc-sensor phc-sensor--hidden" id="phc-sensor-humid">
            <div class="phc-sensor-label">💦 Humidity</div>
            <div class="phc-sensor-value" id="phc-h-val">--%</div>
            <div class="phc-bar-track"><div class="phc-bar-fill" id="phc-h-bar" style="width:0%"></div></div>
            <div class="phc-sensor-status" id="phc-h-status">—</div>
          </div>
        </div>

        <div class="phc-updated" id="phc-updated"></div>
      </div>
    `;
    shadow.appendChild(card);
    this._rendered = true;
  }

  // ── Data extraction ───────────────────────────────────────────────────────

  /**
   * Returns a normalised data object regardless of whether we're in
   * entity mode (plant_happiness integration) or legacy direct-sensor mode.
   */
  _getData() {
    if (!this._hass) return null;

    // ── Entity mode: everything comes from one plant_happiness sensor ─────
    if (this._config.entity) {
      const state = this._hass.states[this._config.entity];
      if (!state || state.state === 'unavailable' || state.state === 'unknown') {
        return { unavailable: true };
      }
      const a = state.attributes;
      return {
        mood:  state.state,
        score: a.happiness_score ?? 0,
        name:  this._config.name || a.friendly_name || 'My Plant',

        moisture:       a.moisture        ?? null,
        moistureStatus: a.moisture_status ?? '—',
        moistureColor:  a.moisture_color  ?? '#888',

        light:       a.light        ?? null,
        lightStatus: a.light_status ?? '—',
        lightColor:  a.light_color  ?? '#888',

        temperature:       a.temperature        ?? null,
        temperatureStatus: a.temperature_status ?? null,
        temperatureColor:  a.temperature_color  ?? '#888',

        humidity:       a.humidity        ?? null,
        humidityStatus: a.humidity_status ?? null,
        humidityColor:  a.humidity_color  ?? '#888',

        // Pull last_changed from the underlying source sensors stored in attrs
        lastChangedMoisture:    this._entityLastChanged(a.moisture_entity_id),
        lastChangedLight:       this._entityLastChanged(a.light_entity_id),
        lastChangedTemperature: this._entityLastChanged(a.temperature_entity_id),
        lastChangedHumidity:    this._entityLastChanged(a.humidity_entity_id),
      };
    }

    // ── Legacy mode: read individual sensor entities and compute locally ──
    const mState = this._hass.states[this._config.moisture_entity];
    const lState = this._hass.states[this._config.light_entity];
    const tState = this._config.temperature_entity
                   ? this._hass.states[this._config.temperature_entity] : null;
    const hState = this._config.humidity_entity
                   ? this._hass.states[this._config.humidity_entity]    : null;

    if (!mState || !lState ||
        mState.state === 'unavailable' || lState.state === 'unavailable') {
      return { unavailable: true };
    }

    const moisture    = parseFloat(mState.state);
    const light       = parseFloat(lState.state);
    const temperature = tState && tState.state !== 'unavailable' ? parseFloat(tState.state) : null;
    const humidity    = hState && hState.state !== 'unavailable' ? parseFloat(hState.state) : null;

    if (isNaN(moisture) || isNaN(light)) return { unavailable: true };

    const weights = {
      moisture:    this._config.moisture_weight,
      light:       this._config.light_weight,
      temperature: this._config.temperature_weight,
      humidity:    this._config.humidity_weight,
    };

    const score = computeHappiness(moisture, light, temperature, humidity, weights);
    const mood  = getMoodFromScore(score, moisture, light);

    const mT = getThreshold(moisture, MOISTURE_THRESHOLDS);
    const lT = getThreshold(light,    LIGHT_THRESHOLDS);
    const tT = temperature !== null ? getThreshold(temperature, TEMPERATURE_THRESHOLDS) : null;
    const hT = humidity    !== null ? getThreshold(humidity,    HUMIDITY_THRESHOLDS)    : null;

    return {
      mood, score,
      name: this._config.name || 'My Plant',

      moisture,
      moistureStatus: mT.status,
      moistureColor:  mT.color,

      light,
      lightStatus: lT.status,
      lightColor:  lT.color,

      temperature,
      temperatureStatus: tT ? tT.status : null,
      temperatureColor:  tT ? tT.color  : '#888',

      humidity,
      humidityStatus: hT ? hT.status : null,
      humidityColor:  hT ? hT.color  : '#888',

      lastChangedMoisture:    mState.last_changed,
      lastChangedLight:       lState.last_changed,
      lastChangedTemperature: tState ? tState.last_changed : null,
      lastChangedHumidity:    hState ? hState.last_changed : null,
    };
  }

  _entityLastChanged(entityId) {
    if (!entityId || !this._hass) return null;
    return this._hass.states[entityId]?.last_changed ?? null;
  }

  // ── DOM update ────────────────────────────────────────────────────────────

  _update() {
    if (!this._hass || !this._rendered) return;
    const $ = (id) => this.shadowRoot.getElementById(id);
    const data = this._getData();

    if (!data || data.unavailable) {
      $('phc-face').innerHTML = `
        <svg viewBox="0 0 90 68" xmlns="http://www.w3.org/2000/svg">
          <text x="45" y="40" text-anchor="middle" font-size="28" fill="white" opacity="0.4">?</text>
        </svg>`;
      $('phc-badge').textContent       = 'UNAVAILABLE';
      $('phc-mood-label').textContent  = 'sensor offline';
      return;
    }

    const {
      mood, score, name,
      moisture, moistureStatus, moistureColor,
      light,    lightStatus,    lightColor,
      temperature, temperatureStatus, temperatureColor,
      humidity,    humidityStatus,    humidityColor,
      lastChangedMoisture, lastChangedLight,
      lastChangedTemperature, lastChangedHumidity,
    } = data;

    const bc = getBadgeColor(score);

    // Name, face, mood class
    $('phc-name').textContent  = name;
    $('phc-face').innerHTML    = FACES[mood] || FACES.okay;
    $('phc-root').className    = `phc-card mood-${mood}`;

    // Badge
    const badge = $('phc-badge');
    badge.textContent       = `HAPPINESS: ${score}%`;
    badge.style.background  = bc.bg;
    badge.style.color       = bc.text;

    // Mood label
    $('phc-mood-label').textContent = getMoodLabel(mood);

    // Moisture panel
    $('phc-m-val').textContent      = `${Math.round(moisture)}%`;
    $('phc-m-bar').style.width      = `${Math.min(100, moisture)}%`;
    $('phc-m-bar').style.background = moistureColor;
    $('phc-m-status').textContent   = moistureStatus;
    $('phc-m-status').style.color   = moistureColor;

    // Light panel
    $('phc-l-val').textContent      = `${Math.round(light)}%`;
    $('phc-l-bar').style.width      = `${Math.min(100, light)}%`;
    $('phc-l-bar').style.background = lightColor;
    $('phc-l-status').textContent   = lightStatus;
    $('phc-l-status').style.color   = lightColor;

    // Temperature panel — show only when data is present
    const tempPanel = $('phc-sensor-temp');
    if (temperature !== null && temperature !== undefined && temperatureStatus) {
      tempPanel.classList.remove('phc-sensor--hidden');
      // Scale 0–50°C → 0–100% for the progress bar
      const pct = Math.max(0, Math.min(100, (temperature / 50) * 100));
      $('phc-t-val').textContent      = `${temperature.toFixed(1)}°C`;
      $('phc-t-bar').style.width      = `${pct}%`;
      $('phc-t-bar').style.background = temperatureColor;
      $('phc-t-status').textContent   = temperatureStatus;
      $('phc-t-status').style.color   = temperatureColor;
    } else {
      tempPanel.classList.add('phc-sensor--hidden');
    }

    // Humidity panel — show only when data is present
    const humidPanel = $('phc-sensor-humid');
    if (humidity !== null && humidity !== undefined && humidityStatus) {
      humidPanel.classList.remove('phc-sensor--hidden');
      $('phc-h-val').textContent      = `${Math.round(humidity)}%`;
      $('phc-h-bar').style.width      = `${Math.min(100, humidity)}%`;
      $('phc-h-bar').style.background = humidityColor;
      $('phc-h-status').textContent   = humidityStatus;
      $('phc-h-status').style.color   = humidityColor;
    } else {
      humidPanel.classList.add('phc-sensor--hidden');
    }

    // Timestamp — most recently updated source sensor
    const times = [
      lastChangedMoisture, lastChangedLight,
      lastChangedTemperature, lastChangedHumidity,
    ].filter(Boolean).map(d => new Date(d));

    if (times.length) {
      this._lastChanged = times.sort((a, b) => b - a)[0];
    }
    this._updateTimestamp();
  }

  _updateTimestamp() {
    const el = this.shadowRoot.getElementById('phc-updated');
    if (el && this._lastChanged) {
      el.textContent = relativeTime(this._lastChanged.toISOString());
    }
  }
}

customElements.define('plant-happiness-card', PlantHappinessCard);

// ─── Simple config editor ─────────────────────────────────────────────────────

class PlantHappinessCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; }

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this._render();
  }

  get _fields() {
    return [
      { key: 'name',               label: 'Plant Name',                         type: 'text' },
      { key: 'entity',             label: 'Plant Happiness Entity (recommended)', type: 'text' },
      { key: 'moisture_entity',    label: 'Moisture Entity (legacy mode)',       type: 'text' },
      { key: 'light_entity',       label: 'Light Entity (legacy mode)',          type: 'text' },
      { key: 'temperature_entity', label: 'Temperature Entity (legacy mode)',    type: 'text' },
      { key: 'humidity_entity',    label: 'Humidity Entity (legacy mode)',       type: 'text' },
    ];
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host { display: block; font-family: 'JetBrains Mono', monospace; padding: 8px; }
        label { display: block; font-size: 11px; font-weight: 700; letter-spacing: 0.12em;
                color: #5a7a5a; text-transform: uppercase; margin: 10px 0 4px; }
        input { width: 100%; padding: 7px 10px; border: 2px solid #c5d4c3;
                border-radius: 8px; font-family: 'JetBrains Mono', monospace;
                font-size: 12px; background: #f0f4f0; color: #2a3a2a;
                box-sizing: border-box; }
        input:focus { outline: none; border-color: #6b8f71; }
        .hint { font-size: 9px; color: #9aad96; margin: 8px 0 0; letter-spacing: 0.05em; }
      </style>
      ${this._fields.map(f => `
        <label>${f.label}</label>
        <input type="${f.type}" data-key="${f.key}"
               value="${this._config?.[f.key] ?? ''}"
               placeholder="${f.label}"/>
      `).join('')}
      <p class="hint">
        Tip: set "entity" to a sensor from the Plant Happiness integration for full 4-panel support
        with temperature and humidity.
      </p>
    `;

    this.shadowRoot.querySelectorAll('input').forEach(input => {
      input.addEventListener('change', (e) => {
        const key = e.target.dataset.key;
        this.dispatchEvent(new CustomEvent('config-changed', {
          detail: { config: { ...this._config, [key]: e.target.value } },
        }));
      });
    });
  }
}

customElements.define('plant-happiness-card-editor', PlantHappinessCardEditor);

// ─── Lovelace registration ────────────────────────────────────────────────────

window.customCards = window.customCards || [];
window.customCards.push({
  type:             'plant-happiness-card',
  name:             'Plant Happiness Card',
  description:      'Shows how happy your plant is — moisture, light, temperature & humidity in one cute card.',
  preview:          true,
  documentationURL: 'https://github.com/your-username/plant-happiness-card',
});
