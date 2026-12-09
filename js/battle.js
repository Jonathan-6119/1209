// Original Tactical Battle Engine (ROTK III Style Hex/Grid Skirmish)
// Supports both Player-as-Attacker and Player-as-Defender, plus AI Auto-Battle.

window.BattleEngine = (function () {
  const COLS = 9;
  const ROWS = 6;
  const MAX_TURNS = 12;

  const TERRAIN_INFO = {
    plain:    { name: '平地', kana: 'へいち', cost: 1, def: 0,    color: '#9db372', icon: '' },
    forest:   { name: '森林', kana: 'しんりん', cost: 2, def: 0.20, color: '#587d48', icon: '🌲' },
    mountain: { name: '山地', kana: 'さんち', cost: 2, def: 0.28, color: '#8a7961', icon: '⛰️' },
    river:    { name: '河川', kana: 'かせん', cost: 2, def: -0.10,color: '#5089a3', icon: '〰️' },
    wall:     { name: '城壁', kana: 'じょうへき', cost: 99, def: 0.4, color: '#6b645c', icon: '🧱' },
    gate:     { name: '本陣', kana: 'ほんじん', cost: 1, def: 0.30, color: '#9c4338', icon: '🏯' }
  };

  const UNIT_CFG = {
    infantry: { label: '步兵', kana: 'ほへい', move: 3, minR: 1, maxR: 1, icon: '🛡️' },
    cavalry:  { label: '騎兵', kana: 'きへい', move: 4, minR: 1, maxR: 1, icon: '🐎' },
    archer:   { label: '弓兵', kana: 'きゅうへい', move: 2, minR: 1, maxR: 2, icon: '🏹' }
  };

  let bState = null;

  function generateMap(cityTerrain) {
    const grid = [];
    for (let y = 0; y < ROWS; y++) {
      const row = [];
      for (let x = 0; x < COLS; x++) {
        let t = 'plain';
        if (x === 7 && (y === 0 || y === 1 || y === 4 || y === 5)) {
          t = 'wall';
        } else if (x === 8 && y === 2) {
          t = 'gate';
        } else if (x >= 2 && x <= 5) {
          const r = Math.random();
          if (cityTerrain === 'mountain') {
            if (r < 0.34) t = 'mountain';
            else if (r < 0.56) t = 'forest';
          } else if (cityTerrain === 'river') {
            if (x === 4 && y !== 2 && y !== 3) t = 'river';
            else if (r < 0.25) t = 'forest';
          } else {
            if (r < 0.24) t = 'forest';
            else if (r < 0.34) t = 'mountain';
          }
        }
        row.push(t);
      }
      grid.push(row);
    }
    // Ensure middle corridor is passable
    grid[2][4] = cityTerrain === 'river' ? 'river' : 'plain';
    grid[3][4] = 'plain';
    return grid;
  }

  function createUnit(gen, troops, morale, side, x, y, idx) {
    return {
      id: `${side}_${idx}_${gen.id}`,
      side,
      genId: gen.id,
      name: gen.name,
      kana: gen.kana,
      cmd: gen.cmd,
      war: gen.war,
      int: gen.int,
      chr: gen.chr,
      unitType: gen.unitType,
      troops: Math.max(100, Math.round(troops)),
      maxTroops: Math.max(100, Math.round(troops)),
      morale: morale || 75,
      sp: 60,
      x, y,
      moved: false,
      acted: false
    };
  }

  function start(params) {
    // params: { fromCity, toCity, atkGens, atkTroops, atkFood, defGens, defCity, playerSide ('atk'|'def'), generalsDict, onFinish }
    const grid = generateMap(params.toCity.terrain);
    const units = [];

    const atkPerGen = Math.floor(params.atkTroops / params.atkGens.length);
    const atkPos = [[0, 2], [0, 3], [1, 1]];
    params.atkGens.forEach((gid, i) => {
      const g = params.generalsDict[gid];
      const t = i === 0 ? params.atkTroops - atkPerGen * (params.atkGens.length - 1) : atkPerGen;
      units.push(createUnit(g, t, params.fromCity.morale, 'atk', atkPos[i][0], atkPos[i][1], i));
    });

    const defGens = params.defGens.slice(0, 3);
    const defPos = [[7, 2], [7, 3], [6, 2]];
    if (defGens.length === 0) {
      // Militia commander
      const militia = { id: 'militia', name: '守城民兵', kana: 'みんぺい', cmd: 52, war: 50, int: 45, chr: 50, unitType: 'infantry' };
      units.push(createUnit(militia, params.toCity.troops, params.toCity.morale, 'def', 7, 2, 0));
    } else {
      const defPerGen = Math.floor(params.toCity.troops / defGens.length);
      defGens.forEach((gid, i) => {
        const g = params.generalsDict[gid];
        const t = i === 0 ? params.toCity.troops - defPerGen * (defGens.length - 1) : defPerGen;
        units.push(createUnit(g, t, params.toCity.morale, 'def', defPos[i][0], defPos[i][1], i));
      });
    }

    bState = {
      turn: 1,
      activeSide: 'atk',
      playerSide: params.playerSide,
      fromCity: params.fromCity,
      toCity: params.toCity,
      atkFood: params.atkFood,
      grid,
      units,
      gateHp: Math.max(600, params.toCity.def * 22),
      maxGateHp: Math.max(600, params.toCity.def * 22),
      selectedUnitId: null,
      mode: 'select', // 'select' | 'move' | 'attack' | 'fire'
      reachable: [],
      targets: [],
      autoMode: false,
      logs: [`⚔️ ${params.fromCity.name}軍 進攻 ${params.toCity.name}！作戰開始！`],
      finished: false,
      onFinish: params.onFinish
    };

    window.GameAudio.setTheme('battle');
    window.GameAudio.playSfx('horn');
    selectFirstReadyUnit();
    render();

    if (bState.activeSide !== bState.playerSide) {
      setTimeout(runAiSideTurn, 500);
    }
  }

  function aliveUnits(side) {
    return bState.units.filter(u => u.troops > 0 && (!side || u.side === side));
  }

  function unitAt(x, y) {
    return bState.units.find(u => u.troops > 0 && u.x === x && u.y === y);
  }

  function selectFirstReadyUnit() {
    const ready = aliveUnits(bState.activeSide).find(u => !u.acted);
    bState.selectedUnitId = ready ? ready.id : null;
    bState.mode = 'select';
    bState.reachable = [];
    bState.targets = [];
  }

  function computeReachable(unit) {
    const cfg = UNIT_CFG[unit.unitType];
    const maxMove = cfg.move;
    const dist = {};
    const queue = [{ x: unit.x, y: unit.y, cost: 0 }];
    dist[`${unit.x},${unit.y}`] = 0;
    const result = [];

    while (queue.length > 0) {
      queue.sort((a, b) => a.cost - b.cost);
      const cur = queue.shift();
      const dirs = [[1,0],[-1,0],[0,1],[0,-1]];
      for (const [dx, dy] of dirs) {
        const nx = cur.x + dx;
        const ny = cur.y + dy;
        if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
        const t = bState.grid[ny][nx];
        let stepCost = TERRAIN_INFO[t].cost;
        if (unit.unitType === 'cavalry' && (t === 'forest' || t === 'mountain')) stepCost += 1;
        if (stepCost >= 99) continue;
        const occ = unitAt(nx, ny);
        if (occ && occ.side !== unit.side) continue;
        const nextCost = cur.cost + stepCost;
        if (nextCost <= maxMove) {
          const key = `${nx},${ny}`;
          if (dist[key] === undefined || nextCost < dist[key]) {
            dist[key] = nextCost;
            queue.push({ x: nx, y: ny, cost: nextCost });
            if (!occ) result.push({ x: nx, y: ny });
          }
        }
      }
    }
    return result;
  }

  function computeTargets(unit, kind) {
    const minR = kind === 'fire' ? 1 : UNIT_CFG[unit.unitType].minR;
    const maxR = kind === 'fire' ? 2 : UNIT_CFG[unit.unitType].maxR;
    const res = [];
    for (const other of aliveUnits()) {
      if (other.side === unit.side) continue;
      const d = Math.abs(other.x - unit.x) + Math.abs(other.y - unit.y);
      if (d >= minR && d <= maxR) {
        res.push({ type: 'unit', x: other.x, y: other.y, unit: other });
      }
    }
    if (kind === 'attack' && unit.side === 'atk' && bState.gateHp > 0) {
      const dGate = Math.abs(8 - unit.x) + Math.abs(2 - unit.y);
      if (dGate >= minR && dGate <= maxR) {
        res.push({ type: 'gate', x: 8, y: 2 });
      }
    }
    return res;
  }

  function calcDamage(atk, def, dist, isGate = false) {
    const atkPower = (atk.war * 0.65 + atk.cmd * 0.45) * (0.65 + atk.morale / 220);
    const troopFactor = Math.sqrt(atk.troops) * 14;
    let mult = 1.0;

    if (atk.unitType === 'cavalry') {
      const t = bState.grid[atk.y][atk.x];
      if (t === 'plain') mult += 0.18;
      if (t === 'forest' || t === 'mountain') mult -= 0.15;
    }

    if (isGate) {
      if (atk.unitType === 'infantry') mult += 0.30;
      const dmg = Math.max(80, Math.round((troopFactor * (atkPower / 75)) * mult * (0.9 + Math.random() * 0.2)));
      return dmg;
    }

    // Type triangle: cavalry > infantry > archer > cavalry (soft 15%)
    if ((atk.unitType === 'cavalry' && def.unitType === 'infantry') ||
        (atk.unitType === 'infantry' && def.unitType === 'archer') ||
        (atk.unitType === 'archer' && def.unitType === 'cavalry')) {
      mult += 0.16;
    }

    const defTerrain = TERRAIN_INFO[bState.grid[def.y][def.x]].def;
    const defPower = (def.cmd * 0.65 + def.war * 0.35) * (1 + defTerrain);
    const ratio = Math.max(0.45, Math.min(2.1, atkPower / Math.max(30, defPower)));
    const dmg = Math.max(70, Math.round(troopFactor * ratio * mult * (0.88 + Math.random() * 0.24)));
    return Math.min(def.troops, dmg);
  }

  function performAttack(unit, target) {
    window.GameAudio.playSfx('slash');
    if (target.type === 'gate') {
      const dmg = calcDamage(unit, null, 1, true);
      bState.gateHp = Math.max(0, bState.gateHp - dmg);
      bState.logs.unshift(`🔨 ${unit.name} 猛攻本陣城門，造成 ${dmg} 傷害！（城門耐久 ${bState.gateHp}）`);
    } else {
      const enemy = target.unit;
      const dist = Math.abs(enemy.x - unit.x) + Math.abs(enemy.y - unit.y);
      const dmg = calcDamage(unit, enemy, dist, false);
      enemy.troops = Math.max(0, enemy.troops - dmg);
      enemy.morale = Math.max(15, enemy.morale - 8);
      bState.logs.unshift(`⚔️ ${unit.name} 攻擊 ${enemy.name}，殲滅 ${dmg} 兵力！`);

      if (enemy.troops <= 0) {
        bState.logs.unshift(`💥 ${enemy.name} 部隊潰散！`);
      } else if (dist === 1 && UNIT_CFG[enemy.unitType].minR === 1) {
        const counter = Math.round(calcDamage(enemy, unit, 1, false) * 0.45);
        unit.troops = Math.max(0, unit.troops - counter);
        bState.logs.unshift(`↩️ ${enemy.name} 反擊，造成 ${unit.name} ${counter} 損失。`);
        if (unit.troops <= 0) bState.logs.unshift(`💥 ${unit.name} 部隊潰散！`);
      }
    }
    unit.acted = true;
    checkBattleEnd();
  }

  function performFire(unit, target) {
    if (unit.sp < 40) return;
    unit.sp -= 40;
    window.GameAudio.playSfx('fire');
    const enemy = target.unit;
    const t = bState.grid[enemy.y][enemy.x];
    const forestBonus = t === 'forest' ? 1.45 : 1.0;
    const intDiff = Math.max(0.55, (unit.int + 20) / (enemy.int + 25));
    const dmg = Math.min(enemy.troops, Math.round((240 + unit.int * 4.5) * intDiff * forestBonus * (0.9 + Math.random() * 0.2)));
    enemy.troops = Math.max(0, enemy.troops - dmg);
    enemy.morale = Math.max(10, enemy.morale - 18);
    bState.logs.unshift(`🔥 ${unit.name} 施展火計焚燒 ${enemy.name}${t === 'forest' ? '（森林火勢倍增！）' : ''}，造成 ${dmg} 損失與士氣大降！`);
    if (enemy.troops <= 0) bState.logs.unshift(`💥 ${enemy.name} 陷入火海潰敗！`);
    unit.acted = true;
    checkBattleEnd();
  }

  function performEncourage(unit) {
    if (unit.sp < 30) return;
    unit.sp -= 30;
    window.GameAudio.playSfx('coin');
    let count = 0;
    for (const ally of aliveUnits(unit.side)) {
      const d = Math.abs(ally.x - unit.x) + Math.abs(ally.y - unit.y);
      if (d <= 1) {
        ally.morale = Math.min(100, ally.morale + 18);
        count++;
      }
    }
    bState.logs.unshift(`🚩 ${unit.name} 擂鼓振奮軍心，${count} 支部隊士氣大幅提升！`);
    unit.acted = true;
    advanceAfterUnitAction();
  }

  function checkBattleEnd() {
    if (bState.finished) return true;
    const atkAlive = aliveUnits('atk');
    const defAlive = aliveUnits('def');

    if (defAlive.length === 0 || bState.gateHp <= 0) {
      finishBattle('atk', bState.gateHp <= 0 ? '攻破本陣城門！' : '全殲守軍！');
      return true;
    }
    if (atkAlive.length === 0) {
      finishBattle('def', '進攻軍全軍覆沒！');
      return true;
    }
    advanceAfterUnitAction();
    return false;
  }

  function advanceAfterUnitAction() {
    if (bState.finished) return;
    const remaining = aliveUnits(bState.activeSide).filter(u => !u.acted);
    if (remaining.length === 0) {
      endSidePhase();
    } else {
      selectFirstReadyUnit();
      render();
      if (bState.activeSide !== bState.playerSide || bState.autoMode) {
        setTimeout(runAiStep, 350);
      }
    }
  }

  function endSidePhase() {
    if (bState.finished) return;
    if (bState.activeSide === 'atk') {
      bState.activeSide = 'def';
    } else {
      bState.turn++;
      if (bState.turn > MAX_TURNS) {
        finishBattle('def', '攻城超過 12 回合糧盡退兵，守軍獲勝！');
        return;
      }
      bState.activeSide = 'atk';
    }
    for (const u of aliveUnits(bState.activeSide)) {
      u.moved = false;
      u.acted = false;
      u.sp = Math.min(100, u.sp + 15);
    }
    selectFirstReadyUnit();
    render();
    if (bState.activeSide !== bState.playerSide || bState.autoMode) {
      setTimeout(runAiSideTurn, 380);
    }
  }

  function runAiSideTurn() {
    if (!bState || bState.finished) return;
    runAiStep();
  }

  function runAiStep() {
    if (!bState || bState.finished) return;
    const unit = aliveUnits(bState.activeSide).find(u => !u.acted);
    if (!unit) {
      endSidePhase();
      return;
    }

    // Check immediate targets
    let targets = computeTargets(unit, 'attack');
    if (targets.length === 0 && !unit.moved) {
      // Move toward nearest enemy or gate (if atk)
      const reach = computeReachable(unit);
      const foes = aliveUnits(unit.side === 'atk' ? 'def' : 'atk');
      let goalX = unit.side === 'atk' ? 8 : 0;
      let goalY = 2;
      if (foes.length > 0) {
        foes.sort((a, b) => (Math.abs(a.x - unit.x) + Math.abs(a.y - unit.y)) - (Math.abs(b.x - unit.x) + Math.abs(b.y - unit.y)));
        goalX = foes[0].x;
        goalY = foes[0].y;
      }
      if (reach.length > 0) {
        const minR = UNIT_CFG[unit.unitType].minR;
        const maxR = UNIT_CFG[unit.unitType].maxR;
        reach.sort((a, b) => {
          const da = Math.abs(a.x - goalX) + Math.abs(a.y - goalY);
          const db = Math.abs(b.x - goalX) + Math.abs(b.y - goalY);
          const aInRange = (da >= minR && da <= maxR) ? -10 : 0;
          const bInRange = (db >= minR && db <= maxR) ? -10 : 0;
          return (da + aInRange) - (db + bInRange);
        });
        unit.x = reach[0].x;
        unit.y = reach[0].y;
        unit.moved = true;
      }
    }

    // Re-evaluate fire or attack
    const fireTargets = unit.sp >= 40 && unit.int >= 72 ? computeTargets(unit, 'fire') : [];
    targets = computeTargets(unit, 'attack');

    if (fireTargets.length > 0 && Math.random() < 0.65) {
      fireTargets.sort((a, b) => a.unit.troops - b.unit.troops);
      performFire(unit, fireTargets[0]);
    } else if (targets.length > 0) {
      targets.sort((a, b) => {
        if (a.type === 'gate') return 1;
        if (b.type === 'gate') return -1;
        return a.unit.troops - b.unit.troops;
      });
      performAttack(unit, targets[0]);
    } else {
      unit.sp = Math.min(100, unit.sp + 12);
      unit.acted = true;
      bState.logs.unshift(`🛡️ ${unit.name} 整軍待機。`);
      advanceAfterUnitAction();
    }
  }

  function finishBattle(winner, reason) {
    bState.finished = true;
    const playerWon = winner === bState.playerSide;
    if (playerWon) window.GameAudio.playSfx('victory');
    else window.GameAudio.playSfx('wrong');

    const atkSurviving = aliveUnits('atk').reduce((s, u) => s + u.troops, 0);
    const defSurviving = aliveUnits('def').reduce((s, u) => s + u.troops, 0);

    const summary = {
      winner,
      playerWon,
      reason,
      atkSurviving,
      defSurviving,
      atkUnits: bState.units.filter(u => u.side === 'atk'),
      defUnits: bState.units.filter(u => u.side === 'def')
    };
    render(summary);
  }

  function render(finishSummary = null) {
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.add('wide');

    const sel = bState.units.find(u => u.id === bState.selectedUnitId);
    const isPlayerTurn = bState.activeSide === bState.playerSide && !bState.finished;

    // Build Grid SVG
    const tileW = 68;
    const tileH = 62;
    let cellsSvg = '';
    for (let y = 0; y < ROWS; y++) {
      for (let x = 0; x < COLS; x++) {
        const t = bState.grid[y][x];
        const ti = TERRAIN_INFO[t];
        const px = x * tileW;
        const py = y * tileH;
        const isReach = bState.mode === 'move' && bState.reachable.some(r => r.x === x && r.y === y);
        const isTarget = (bState.mode === 'attack' || bState.mode === 'fire') && bState.targets.some(tg => tg.x === x && tg.y === y);

        cellsSvg += `
          <g class="battle-cell" data-bx="${x}" data-by="${y}" style="cursor:pointer;">
            <rect x="${px + 1}" y="${py + 1}" width="${tileW - 2}" height="${tileH - 2}" rx="4"
                  fill="${ti.color}" stroke="${isTarget ? '#ff5252' : isReach ? '#4fc3f7' : '#3a2d1f'}"
                  stroke-width="${isTarget || isReach ? 3 : 1}" />
            ${ti.icon ? `<text x="${px + 10}" y="${py + 18}" font-size="13">${ti.icon}</text>` : ''}
            ${t === 'gate' ? `<text x="${px + tileW/2}" y="${py + tileH - 6}" text-anchor="middle" font-size="10" font-weight="bold" fill="#fff">門 ${bState.gateHp}</text>` : ''}
            ${isReach ? `<rect x="${px + 4}" y="${py + 4}" width="${tileW - 8}" height="${tileH - 8}" rx="3" fill="rgba(79,195,247,0.32)"/>` : ''}
            ${isTarget ? `<rect x="${px + 4}" y="${py + 4}" width="${tileW - 8}" height="${tileH - 8}" rx="3" fill="rgba(229,57,53,0.38)"/>` : ''}
          </g>
        `;
      }
    }

    // Units SVG
    let unitsSvg = '';
    for (const u of aliveUnits()) {
      const px = u.x * tileW;
      const py = u.y * tileH;
      const isSel = u.id === bState.selectedUnitId;
      const facColor = u.side === 'atk' ? '#c9433c' : '#2b5b9e';
      const cfg = UNIT_CFG[u.unitType];
      const hpRatio = Math.max(0.05, u.troops / u.maxTroops);
      unitsSvg += `
        <g class="battle-unit" data-uid="${u.id}" data-bx="${u.x}" data-by="${u.y}" style="cursor:pointer;">
          ${isSel ? `<rect x="${px + 2}" y="${py + 2}" width="${tileW - 4}" height="${tileH - 4}" rx="5" fill="none" stroke="#ffd54f" stroke-width="3"/>` : ''}
          <rect x="${px + 8}" y="${py + 8}" width="${tileW - 16}" height="34" rx="5"
                fill="${facColor}" stroke="#f7e8c8" stroke-width="1.5" opacity="${u.acted ? 0.58 : 1}"/>
          <text x="${px + tileW / 2}" y="${py + 24}" text-anchor="middle" font-size="12" font-weight="bold" fill="#fff">
            ${cfg.icon} ${u.name.slice(0, 3)}
          </text>
          <text x="${px + tileW / 2}" y="${py + 38}" text-anchor="middle" font-size="10" fill="#ffe8b0">
            ${u.troops}
          </text>
          <rect x="${px + 8}" y="${py + 46}" width="${tileW - 16}" height="6" rx="2" fill="#1a120b"/>
          <rect x="${px + 8}" y="${py + 46}" width="${Math.round((tileW - 16) * hpRatio)}" height="6" rx="2" fill="#5ce08b"/>
        </g>
      `;
    }

    card.innerHTML = `
      <div class="modal-header">
        <h2>⚔️ ${window.jpTerm('野戰', 'やせん')}・${window.jpTerm('攻城戦', 'こうじょうせん')}：${window.jpTerm(bState.fromCity.name, bState.fromCity.kana)} ➔ ${window.jpTerm(bState.toCity.name, bState.toCity.kana)}</h2>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="date-pill">第 ${bState.turn} / ${MAX_TURNS} ${window.jpTerm('回合', 'ターン')}</span>
          ${!bState.finished ? `<button id="btn-battle-auto" class="btn-tool ${bState.autoMode ? 'active' : ''}">🤖 ${bState.autoMode ? '自動中' : '委任自動'}</button>` : ''}
        </div>
      </div>

      <div class="battle-layout">
        <div>
          <svg viewBox="0 0 ${COLS * tileW} ${ROWS * tileH}" class="battle-grid-svg">
            ${cellsSvg}
            ${unitsSvg}
          </svg>
          <div style="display:flex;gap:12px;font-size:0.8rem;color:#d6c29d;margin-top:6px;flex-wrap:wrap;">
            <span>🟩${window.jpTerm('平地', 'へいち')}</span>
            <span>🌲${window.jpTerm('森林', 'しんりん')}(防+20%/火計倍增)</span>
            <span>⛰️${window.jpTerm('山地', 'さんち')}(防+28%)</span>
            <span>〰️${window.jpTerm('河川', 'かせん')}(防-10%)</span>
            <span>🏯${window.jpTerm('本陣', 'ほんじん')}耐久：${bState.gateHp}/${bState.maxGateHp}</span>
          </div>
        </div>

        <div class="battle-side">
          <div class="battle-unit-box">
            ${sel ? `
              <div style="display:flex;gap:10px;align-items:center;margin-bottom:8px;">
                ${sel.genId !== 'militia' ? window.GameArt.renderPortraitSVG(sel.genId, 56) : ''}
                <div>
                  <div style="font-weight:bold;color:#f2cf78;font-size:1.05rem;">
                    ${window.jpTerm(sel.name, sel.kana)}（${sel.side === 'atk' ? '攻方' : '守方'}）
                  </div>
                  <div style="font-size:0.82rem;color:#e0cda8;">
                    ${window.jpTerm(UNIT_CFG[sel.unitType].label, UNIT_CFG[sel.unitType].kana)} | 兵力 ${sel.troops} | 士氣 ${sel.morale} | 策力 ${sel.sp}
                  </div>
                  <div style="font-size:0.78rem;color:#c7b089;">
                    統 ${sel.cmd}・武 ${sel.war}・智 ${sel.int}・地形: ${window.jpTerm(TERRAIN_INFO[bState.grid[sel.y][sel.x]].name, TERRAIN_INFO[bState.grid[sel.y][sel.x]].kana)}
                  </div>
                </div>
              </div>
            ` : `<div style="color:#cbb58d;">請選擇己方部隊下達指令</div>`}

            ${finishSummary ? `
              <div class="quiz-feedback ${finishSummary.playerWon ? 'ok' : 'err'}" style="margin-top:6px;">
                <strong>${finishSummary.playerWon ? '🎉 勝利！' : '💀 敗北…'}</strong> ${finishSummary.reason}
              </div>
              <button id="btn-battle-finish" class="btn-primary" style="width:100%;">確認戰果</button>
            ` : isPlayerTurn ? `
              <div class="battle-actions">
                <button id="act-move" class="btn-cmd ${!sel || sel.moved || sel.acted ? 'is-disabled' : ''}">
                  ${window.jpTerm('移動', 'いどう')}
                </button>
                <button id="act-attack" class="btn-cmd war ${!sel || sel.acted ? 'is-disabled' : ''}">
                  ${window.jpTerm('攻撃', 'こうげき')}
                </button>
                <button id="act-fire" class="btn-cmd ${!sel || sel.acted || sel.sp < 40 ? 'is-disabled' : ''}">
                  🔥 ${window.jpTerm('火計', 'かけい')} (40)
                </button>
                <button id="act-encourage" class="btn-cmd market ${!sel || sel.acted || sel.sp < 30 ? 'is-disabled' : ''}">
                  🚩 ${window.jpTerm('鼓舞', 'こぶ')} (30)
                </button>
                <button id="act-wait" class="btn-cmd ${!sel || sel.acted ? 'is-disabled' : ''}">
                  ${window.jpTerm('待機', 'たいき')}
                </button>
                <button id="act-retreat" class="btn-cmd ${bState.playerSide !== 'atk' ? 'is-disabled' : ''}">
                  ${window.jpTerm('撤退', 'てったい')}
                </button>
              </div>
            ` : `<div style="color:#f2cf78;font-size:0.9rem;">⏳ 敵軍行動中…</div>`}
          </div>

          <div class="battle-log">
            ${bState.logs.map(l => `<div style="margin-bottom:4px;">${l}</div>`).join('')}
          </div>
        </div>
      </div>
    `;

    wireEvents(finishSummary);
  }

  function wireEvents(finishSummary) {
    if (finishSummary) {
      document.getElementById('btn-battle-finish').onclick = () => {
        const cb = bState.onFinish;
        bState = null;
        window.GameAudio.setTheme('map');
        cb(finishSummary);
      };
      return;
    }

    const autoBtn = document.getElementById('btn-battle-auto');
    if (autoBtn) {
      autoBtn.onclick = () => {
        bState.autoMode = !bState.autoMode;
        if (bState.autoMode && bState.activeSide === bState.playerSide) {
          runAiStep();
        } else {
          render();
        }
      };
    }

    const sel = bState.units.find(u => u.id === bState.selectedUnitId);

    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.onclick = () => {
        if (el.classList.contains('is-disabled') || el.disabled) return;
        fn();
      };
    };

    bind('act-move', () => {
      if (!sel || sel.moved) return;
      bState.mode = 'move';
      bState.reachable = computeReachable(sel);
      bState.targets = [];
      render();
    });
    bind('act-attack', () => {
      if (!sel) return;
      bState.mode = 'attack';
      bState.targets = computeTargets(sel, 'attack');
      bState.reachable = [];
      render();
    });
    bind('act-fire', () => {
      if (!sel || sel.sp < 40) return;
      bState.mode = 'fire';
      bState.targets = computeTargets(sel, 'fire');
      bState.reachable = [];
      render();
    });
    bind('act-encourage', () => {
      if (sel) performEncourage(sel);
    });
    bind('act-wait', () => {
      if (!sel) return;
      sel.sp = Math.min(100, sel.sp + 12);
      sel.acted = true;
      bState.logs.unshift(`🛡️ ${sel.name} 整頓軍容待機。`);
      advanceAfterUnitAction();
    });
    bind('act-retreat', () => {
      if (bState.playerSide === 'atk') {
        finishBattle('def', '進攻軍主動撤退。');
      }
    });

    document.querySelectorAll('.battle-cell, .battle-unit').forEach(el => {
      el.onclick = () => {
        if (bState.activeSide !== bState.playerSide || bState.autoMode) return;
        const bx = parseInt(el.dataset.bx, 10);
        const by = parseInt(el.dataset.by, 10);

        if (bState.mode === 'move' && sel) {
          if (bState.reachable.some(r => r.x === bx && r.y === by)) {
            sel.x = bx;
            sel.y = by;
            sel.moved = true;
            bState.mode = 'select';
            bState.reachable = [];
            window.GameAudio.playSfx('click');
            render();
            return;
          }
        }

        if ((bState.mode === 'attack' || bState.mode === 'fire') && sel) {
          const tg = bState.targets.find(t => t.x === bx && t.y === by);
          if (tg) {
            if (bState.mode === 'fire') performFire(sel, tg);
            else performAttack(sel, tg);
            return;
          }
        }

        const clickedUnit = unitAt(bx, by);
        if (clickedUnit && clickedUnit.side === bState.playerSide && !clickedUnit.acted) {
          bState.selectedUnitId = clickedUnit.id;
          bState.mode = 'select';
          bState.reachable = [];
          bState.targets = [];
          window.GameAudio.playSfx('click');
          render();
        }
      };
    });
  }

  return { start };
})();
