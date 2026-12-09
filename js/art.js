// Original Procedural SVG Art: General Portraits & Strategic Map
// Zero external image assets used.

window.GameArt = (function () {
  function renderPortraitSVG(gen, size = 72) {
    if (!gen) return '';
    const g = typeof gen === 'string' ? window.GENERAL_TEMPLATES[gen] : gen;
    if (!g) return '';
    const hue = g.hue || '#4a5568';
    const skin = g.arch === 'tiger' ? '#d8a67b' : '#eac39c';
    const skinShadow = g.arch === 'tiger' ? '#b88358' : '#cfa178';
    const hair = g.beard === 'white' ? '#dcdcdc' : '#26201d';
    const accent = '#d4af37';

    // Headgear variants
    let headgear = '';
    if (g.hat === 'crown') {
      headgear = `
        <path d="M22 24 L26 11 L36 16 L40 9 L44 16 L54 11 L58 24 Z" fill="#c99e32" stroke="#5e4310" stroke-width="1.5"/>
        <rect x="22" y="21" width="36" height="6" rx="2" fill="#231c18" stroke="#c99e32" stroke-width="1.2"/>
        <circle cx="40" cy="18" r="2.2" fill="#d94e41"/>
      `;
    } else if (g.hat === 'pheasant') {
      headgear = `
        <path d="M22 25 Q40 12 58 25 Z" fill="#706677" stroke="#2e2633" stroke-width="1.5"/>
        <path d="M26 18 Q10 2 6 12" fill="none" stroke="#c74336" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M54 18 Q70 2 74 12" fill="none" stroke="#c74336" stroke-width="2.5" stroke-linecap="round"/>
        <polygon points="40,11 43,19 37,19" fill="${accent}"/>
      `;
    } else if (g.hat === 'plume') {
      headgear = `
        <path d="M23 26 Q40 11 57 26 Z" fill="#8f98a6" stroke="#2c333d" stroke-width="1.5"/>
        <path d="M40 12 Q45 2 54 6" fill="none" stroke="#d94e41" stroke-width="4" stroke-linecap="round"/>
        <rect x="23" y="23" width="34" height="4" fill="${accent}"/>
      `;
    } else if (g.hat === 'helmet') {
      headgear = `
        <path d="M22 27 Q40 9 58 27 Z" fill="#6d7682" stroke="#222" stroke-width="1.5"/>
        <path d="M20 27 L60 27 L58 31 L22 31 Z" fill="#464d56"/>
        <polygon points="40,10 43,21 37,21" fill="${accent}"/>
      `;
    } else if (g.hat === 'daoist') {
      headgear = `
        <path d="M24 25 L28 11 Q40 7 52 11 L56 25 Z" fill="#2d3b34" stroke="#18211c" stroke-width="1.5"/>
        <circle cx="40" cy="18" r="3.5" fill="none" stroke="${accent}" stroke-width="1.2"/>
      `;
    } else if (g.hat === 'scholar') {
      headgear = `
        <path d="M24 25 L26 14 Q40 10 54 14 L56 25 Z" fill="#262833" stroke="#12131a" stroke-width="1.5"/>
        <path d="M18 22 L25 22 M55 22 L62 22" stroke="#262833" stroke-width="3" stroke-linecap="round"/>
      `;
    } else if (g.hat === 'turban') {
      headgear = `
        <path d="M22 26 Q40 12 58 26 L56 30 L24 30 Z" fill="${hue}" stroke="#1c1c1c" stroke-width="1.5"/>
        <circle cx="40" cy="24" r="2.6" fill="${accent}"/>
      `;
    } else {
      // headband / wild hair
      headgear = `
        <path d="M22 28 Q40 14 58 28 L56 23 Q40 11 24 23 Z" fill="${hair}"/>
        <rect x="23" y="22" width="34" height="4.5" fill="#b83b32"/>
      `;
    }

    // Beard variants
    let beardSvg = '';
    if (g.beard === 'long') {
      beardSvg = `<path d="M31 49 Q40 53 49 49 L45 72 Q40 76 35 72 Z" fill="${hair}"/>`;
    } else if (g.beard === 'full') {
      beardSvg = `<path d="M27 45 Q27 59 40 62 Q53 59 53 45 L49 52 Q40 55 31 52 Z" fill="${hair}"/>`;
    } else if (g.beard === 'wild') {
      beardSvg = `<path d="M26 44 L29 58 L35 55 L40 61 L45 55 L51 58 L54 44 L48 49 L40 51 L32 49 Z" fill="${hair}"/>`;
    } else if (g.beard === 'short' || g.beard === 'white') {
      beardSvg = `<path d="M32 50 Q40 56 48 50 L45 58 Q40 61 35 58 Z" fill="${hair}"/>`;
    } else if (g.beard === 'goatee') {
      beardSvg = `
        <path d="M32 46 Q40 49 48 46" fill="none" stroke="${hair}" stroke-width="2" stroke-linecap="round"/>
        <path d="M37 52 L40 59 L43 52 Z" fill="${hair}"/>
      `;
    }

    // Eyes & eyebrows
    const browAngle = (g.arch === 'tiger' || g.arch === 'warrior') ? 3 : 1;
    const eyesSvg = `
      <line x1="29" y1="${35 - browAngle}" x2="37" y2="${35 + browAngle * 0.5}" stroke="#1c1512" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="51" y1="${35 - browAngle}" x2="43" y2="${35 + browAngle * 0.5}" stroke="#1c1512" stroke-width="2.2" stroke-linecap="round"/>
      ${g.eyepatch
        ? `<rect x="29" y="36" width="8" height="6" rx="2" fill="#181818"/><line x1="24" y1="34" x2="54" y2="41" stroke="#181818" stroke-width="1.3"/>`
        : `<ellipse cx="33.5" cy="39" rx="2.5" ry="1.8" fill="#1a1412"/><circle cx="34.2" cy="38.5" r="0.7" fill="#fff"/>`
      }
      <ellipse cx="46.5" cy="39" rx="2.5" ry="1.8" fill="#1a1412"/>
      <circle cx="47.2" cy="38.5" r="0.7" fill="#fff"/>
    `;

    // Outfit (robe vs armor)
    const isScholar = g.arch === 'strategist' || g.arch === 'emperor';
    const outfitSvg = isScholar
      ? `
        <path d="M12 80 Q18 57 40 57 Q62 57 68 80 Z" fill="${hue}" stroke="#1a1a1a" stroke-width="1.5"/>
        <path d="M31 58 L40 73 L49 58" fill="none" stroke="#f0e4c8" stroke-width="3.5"/>
        <path d="M31 58 L40 73 L49 58" fill="none" stroke="${accent}" stroke-width="1.2"/>
      `
      : `
        <path d="M10 80 Q17 56 40 56 Q63 56 70 80 Z" fill="#4f5661" stroke="#1b1e23" stroke-width="1.5"/>
        <path d="M14 64 Q22 55 30 61 L26 70 Z" fill="${hue}" stroke="${accent}" stroke-width="1.2"/>
        <path d="M66 64 Q58 55 50 61 L54 70 Z" fill="${hue}" stroke="${accent}" stroke-width="1.2"/>
        <circle cx="40" cy="67" r="5" fill="${accent}" stroke="#594212" stroke-width="1.2"/>
      `;

    return `
      <svg viewBox="0 0 80 80" width="${size}" height="${size}" class="portrait-svg" aria-hidden="true">
        <defs>
          <radialGradient id="bg_${g.name}" cx="50%" cy="40%" r="65%">
            <stop offset="0%" stop-color="#f3e5c3"/>
            <stop offset="100%" stop-color="${hue}" stop-opacity="0.32"/>
          </radialGradient>
        </defs>
        <rect x="0" y="0" width="80" height="80" rx="6" fill="#221b15"/>
        <rect x="2" y="2" width="76" height="76" rx="5" fill="url(#bg_${g.name})" stroke="#c9a55c" stroke-width="1.5"/>
        ${outfitSvg}
        <!-- Neck & Face -->
        <rect x="35" y="49" width="10" height="10" fill="${skinShadow}"/>
        <path d="M25 32 Q25 53 40 55 Q55 53 55 32 Q55 21 40 21 Q25 21 25 32 Z" fill="${skin}" stroke="#6b4b32" stroke-width="1.2"/>
        <!-- Ears -->
        <ellipse cx="24.5" cy="40" rx="2.5" ry="4.5" fill="${skinShadow}"/>
        <ellipse cx="55.5" cy="40" rx="2.5" ry="4.5" fill="${skinShadow}"/>
        <!-- Nose & Mouth -->
        <path d="M40 38 L38.5 44 L41.5 44" fill="none" stroke="#8a5e3c" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M36 48 Q40 50 44 48" fill="none" stroke="#7d4636" stroke-width="1.5" stroke-linecap="round"/>
        ${eyesSvg}
        ${beardSvg}
        ${headgear}
      </svg>
    `;
  }

  function renderStrategicMapSVG(state, selectedCityId, showKana, attackTargets) {
    const W = 980;
    const H = 620;
    const cities = state.cities;

    // Build road lines
    const drawnPairs = new Set();
    let roadsSvg = '';
    for (const c of Object.values(cities)) {
      for (const nId of c.neighbors) {
        const key = [c.id, nId].sort().join('--');
        if (drawnPairs.has(key)) continue;
        drawnPairs.add(key);
        const n = cities[nId];
        const isAdjSelected = selectedCityId && (c.id === selectedCityId || nId === selectedCityId);
        const isAttackLine = attackTargets && attackTargets.includes(c.id) && nId === selectedCityId
          || attackTargets && attackTargets.includes(nId) && c.id === selectedCityId;
        roadsSvg += `
          <line x1="${c.x}" y1="${c.y}" x2="${n.x}" y2="${n.y}"
            stroke="${isAttackLine ? '#c9382c' : isAdjSelected ? '#9e6b2b' : '#7b684b'}"
            stroke-width="${isAttackLine ? 3.5 : isAdjSelected ? 2.8 : 2}"
            stroke-dasharray="${isAttackLine ? '7,4' : '5,5'}"
            opacity="${isAdjSelected ? 0.95 : 0.62}" />
        `;
      }
    }

    // City nodes
    let citiesSvg = '';
    for (const c of Object.values(cities)) {
      const fac = window.FACTIONS[c.faction] || window.FACTIONS.neutral;
      const isSelected = c.id === selectedCityId;
      const isPlayer = c.faction === state.playerFaction;
      const isTarget = attackTargets && attackTargets.includes(c.id);
      const idleGens = c.generals.filter(gid => !state.generals[gid].acted).length;

      citiesSvg += `
        <g class="map-city-node ${isSelected ? 'selected' : ''} ${isTarget ? 'targetable' : ''}"
           data-city="${c.id}" transform="translate(${c.x}, ${c.y})" style="cursor:pointer;">
          ${isSelected ? `<circle r="30" fill="none" stroke="#ffd54f" stroke-width="3" stroke-dasharray="5,3"/>` : ''}
          ${isTarget ? `<circle r="29" fill="rgba(209,54,44,0.22)" stroke="#e53935" stroke-width="2.5"/>` : ''}
          <!-- Castle base -->
          <rect x="-15" y="-14" width="30" height="24" rx="4" fill="${fac.color}" stroke="#f4e6c2" stroke-width="2"/>
          <path d="M-17 -14 L-17 -20 L-10 -20 L-10 -15 L-3 -15 L-3 -20 L3 -20 L3 -15 L10 -15 L10 -20 L17 -20 L17 -14 Z"
                fill="${fac.banner}" stroke="#2b1e12" stroke-width="1"/>
          <rect x="-5" y="-2" width="10" height="12" rx="1" fill="#2d1d11"/>
          <!-- Faction flag -->
          <line x1="16" y1="-12" x2="16" y2="-33" stroke="#3a2818" stroke-width="2"/>
          <polygon points="16,-33 34,-28 16,-22" fill="${fac.banner}" stroke="#2b1e12" stroke-width="0.8"/>
          <!-- Idle general badge for player -->
          ${isPlayer && idleGens > 0 ? `
            <circle cx="-17" cy="-19" r="7.5" fill="#e69d24" stroke="#2b1e12" stroke-width="1.2"/>
            <text x="-17" y="-15.5" text-anchor="middle" font-size="10" font-weight="bold" fill="#1a120b">${idleGens}</text>
          ` : ''}
          <!-- Name & Troops pill -->
          <rect x="-36" y="14" width="72" height="${showKana ? 30 : 20}" rx="4" fill="rgba(28, 21, 15, 0.88)" stroke="${fac.banner}" stroke-width="1.2"/>
          <text x="0" y="27" text-anchor="middle" font-size="12" font-weight="bold" fill="#f7ebd2">
            ${c.name} ${Math.floor(c.troops / 100) / 10}k
          </text>
          ${showKana ? `<text x="0" y="39" text-anchor="middle" font-size="9.5" fill="#d9c398">${c.kana}</text>` : ''}
        </g>
      `;
    }

    return `
      <svg viewBox="0 0 ${W} ${H}" class="strategic-map-svg" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="mapParchment" cx="50%" cy="48%" r="65%">
            <stop offset="0%" stop-color="#e9d8b4"/>
            <stop offset="68%" stop-color="#d5be8f"/>
            <stop offset="100%" stop-color="#b89a64"/>
          </radialGradient>
          <filter id="softPaper">
            <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#2b1d0e" flood-opacity="0.35"/>
          </filter>
        </defs>
        <rect x="0" y="0" width="${W}" height="${H}" fill="url(#mapParchment)" rx="8"/>
        <!-- Subtle parchment grid -->
        <g stroke="#b89b6a" stroke-width="0.7" opacity="0.35">
          <line x1="0" y1="155" x2="${W}" y2="155"/>
          <line x1="0" y1="310" x2="${W}" y2="310"/>
          <line x1="0" y1="465" x2="${W}" y2="465"/>
          <line x1="245" y1="0" x2="245" y2="${H}"/>
          <line x1="490" y1="0" x2="490" y2="${H}"/>
          <line x1="735" y1="0" x2="735" y2="${H}"/>
        </g>
        <!-- Stylized East China Sea -->
        <path d="M845,0 L980,0 L980,620 L800,620 Q855,540 870,450 Q895,350 845,270 Q800,200 845,120 Q870,60 845,0 Z"
              fill="#8fb4b8" opacity="0.45"/>
        <!-- Yellow River (黃河) -->
        <path d="M120,165 Q230,125 320,175 Q410,235 450,285 Q520,275 615,255 Q720,210 835,165"
              fill="none" stroke="#5b93a6" stroke-width="7" stroke-linecap="round" opacity="0.65"/>
        <!-- Yangtze River (長江) -->
        <path d="M135,510 Q260,545 385,510 Q495,525 595,485 Q705,445 865,425"
              fill="none" stroke="#4d88a1" stroke-width="8.5" stroke-linecap="round" opacity="0.7"/>
        <!-- Decorative Mountain Ridges -->
        <g fill="#9e8253" opacity="0.55">
          <polygon points="300,340 318,315 336,340"/>
          <polygon points="325,345 345,318 365,345"/>
          <polygon points="410,210 426,184 442,210"/>
          <polygon points="432,214 450,188 468,214"/>
          <polygon points="180,435 198,405 216,435"/>
          <polygon points="205,440 225,410 245,440"/>
          <polygon points="620,460 638,434 656,460"/>
          <polygon points="645,465 662,440 679,465"/>
        </g>
        <!-- Compass & Watermark -->
        <g transform="translate(88, 540)" opacity="0.65">
          <circle r="28" fill="none" stroke="#5b4326" stroke-width="1.5"/>
          <polygon points="0,-26 5,-5 0,-9 -5,-5" fill="#8b2e24"/>
          <polygon points="0,26 5,5 0,9 -5,5" fill="#5b4326"/>
          <text x="0" y="-31" text-anchor="middle" font-size="11" font-weight="bold" fill="#5b4326">北(きた)</text>
          <text x="0" y="40" text-anchor="middle" font-size="10" fill="#5b4326">南(みなみ)</text>
          <text x="-38" y="4" text-anchor="middle" font-size="10" fill="#5b4326">西</text>
          <text x="38" y="4" text-anchor="middle" font-size="10" fill="#5b4326">東</text>
        </g>
        <!-- Roads -->
        ${roadsSvg}
        <!-- Cities -->
        ${citiesSvg}
      </svg>
    `;
  }

  return {
    renderPortraitSVG,
    renderStrategicMapSVG
  };
})();
