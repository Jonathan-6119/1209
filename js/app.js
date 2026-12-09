// Main Game Controller: Strategic Map, Domestic Affairs, AI Turn, N5 Word of the Month, & 私塾 Academy

(function () {
  const SEASONS = [
    { name: '春', kana: 'はる', months: [3, 4, 5] },
    { name: '夏', kana: 'なつ', months: [6, 7, 8] },
    { name: '秋', kana: 'あき', months: [9, 10, 11] },
    { name: '冬', kana: 'ふゆ', months: [12, 1, 2] }
  ];

  let state = null;
  let setupState = {
    scenarioId: window.SCENARIOS[0].id,
    rulerId: window.SCENARIOS[0].playable[0]
  };

  function getSeason(month) {
    return SEASONS.find(s => s.months.includes(month)) || SEASONS[0];
  }

  function addLog(msg, kind = '') {
    if (!state) return;
    state.logs.unshift({
      date: `${state.year}年${state.month}月`,
      msg,
      kind
    });
    if (state.logs.length > 60) state.logs.length = 60;
  }

  function cloneGameState(scenarioId, playerFaction) {
    const scen = window.SCENARIOS.find(s => s.id === scenarioId);
    const cities = {};
    const generals = {};

    // Initialize all generals from templates
    for (const [gid, tpl] of Object.entries(window.GENERAL_TEMPLATES)) {
      generals[gid] = {
        ...tpl,
        id: gid,
        faction: null,
        cityId: null,
        loyalty: 82,
        acted: false
      };
    }

    for (const ct of window.CITY_TEMPLATES) {
      const sc = scen.setup[ct.id];
      cities[ct.id] = {
        ...ct,
        faction: sc.faction,
        gold: sc.gold,
        food: sc.food,
        pop: sc.pop,
        agri: sc.agri,
        comm: sc.comm,
        water: sc.water,
        def: sc.def,
        order: 75,
        troops: sc.troops,
        morale: sc.morale,
        generals: [...(sc.gens || [])],
        freeGenerals: [...(sc.free || [])],
        tradedThisMonth: false
      };
      for (const gid of cities[ct.id].generals) {
        if (generals[gid]) {
          generals[gid].faction = sc.faction;
          generals[gid].cityId = ct.id;
          generals[gid].loyalty = gid === sc.faction ? 100 : 85;
        }
      }
      for (const gid of cities[ct.id].freeGenerals) {
        if (generals[gid]) {
          generals[gid].faction = null;
          generals[gid].cityId = ct.id;
        }
      }
    }

    const playerCities = Object.values(cities).filter(c => c.faction === playerFaction);
    const firstCity = playerCities[0] || Object.values(cities)[0];

    return {
      scenarioId,
      playerFaction,
      year: scen.year,
      month: scen.month,
      turnCount: 1,
      cities,
      generals,
      selectedCityId: firstCity.id,
      selectedGenId: firstCity.generals[0] || null,
      showKana: true,
      academyQuota: 3, // graded questions per month
      currentWordIndex: 0,
      learnedWords: { [window.N5_VOCAB[0].id]: { seen: true, correct: 0 } },
      quizStats: { answered: 0, correct: 0, goldEarned: 0 },
      battleStats: { won: 0, lost: 0 },
      logs: [{ date: `${scen.year}年${scen.month}月`, msg: `🚩 【${scen.title}】開幕！目標：統一天下！`, kind: 'good' }],
      over: false
    };
  }

  // ---------- Title Screen ----------
  function renderTitleScreen() {
    const scenList = document.getElementById('scenario-list');
    const rulerList = document.getElementById('ruler-list');
    const preview = document.getElementById('ruler-preview');

    const scen = window.SCENARIOS.find(s => s.id === setupState.scenarioId);
    if (!scen.playable.includes(setupState.rulerId)) {
      setupState.rulerId = scen.playable[0];
    }

    scenList.innerHTML = window.SCENARIOS.map(s => `
      <button class="scenario-card ${s.id === setupState.scenarioId ? 'selected' : ''}" data-scen="${s.id}">
        <div class="scenario-title">${window.jpTerm(s.title, s.kana)}</div>
        <div class="scenario-desc">${s.desc}</div>
      </button>
    `).join('');

    rulerList.innerHTML = scen.playable.map(rid => {
      const f = window.FACTIONS[rid];
      return `
        <button class="ruler-btn ${rid === setupState.rulerId ? 'selected' : ''}" data-ruler="${rid}">
          <span class="faction-dot" style="background:${f.banner};"></span>
          ${window.jpTerm(f.name, f.kana)}
        </button>
      `;
    }).join('');

    const rf = window.FACTIONS[setupState.rulerId];
    const rg = window.GENERAL_TEMPLATES[setupState.rulerId];
    const ownedCities = Object.entries(scen.setup).filter(([, c]) => c.faction === setupState.rulerId);
    const totalTroops = ownedCities.reduce((sum, [, c]) => sum + c.troops, 0);

    preview.innerHTML = `
      ${window.GameArt.renderPortraitSVG(rg, 84)}
      <div class="ruler-preview-info">
        <h3>${window.jpTerm(rf.name, rf.kana)}（${rg.trait}）</h3>
        <div class="ruler-preview-stats">
          <span>城池：${ownedCities.length} 座</span>
          <span>初期兵力：${totalTroops.toLocaleString()}</span>
          <span>統率 ${rg.cmd} / 武力 ${rg.war} / 智力 ${rg.int} / 政治 ${rg.pol} / 魅力 ${rg.chr}</span>
        </div>
        <div class="ruler-preview-desc">${rf.desc}</div>
      </div>
    `;

    scenList.querySelectorAll('.scenario-card').forEach(btn => {
      btn.onclick = () => {
        window.GameAudio.unlock();
        window.GameAudio.playSfx('click');
        setupState.scenarioId = btn.dataset.scen;
        renderTitleScreen();
      };
    });

    rulerList.querySelectorAll('.ruler-btn').forEach(btn => {
      btn.onclick = () => {
        window.GameAudio.unlock();
        window.GameAudio.playSfx('click');
        setupState.rulerId = btn.dataset.ruler;
        renderTitleScreen();
      };
    });
  }

  // ---------- Main Strategic Rendering ----------
  function getPlayerCities() {
    return Object.values(state.cities).filter(c => c.faction === state.playerFaction);
  }

  function renderMain() {
    if (!state) return;
    const fac = window.FACTIONS[state.playerFaction];
    const season = getSeason(state.month);
    const pCities = getPlayerCities();
    const totalTroops = pCities.reduce((s, c) => s + c.troops, 0);
    const totalGold = pCities.reduce((s, c) => s + c.gold, 0);

    document.getElementById('player-badge').innerHTML =
      `<span class="faction-dot" style="background:${fac.banner};"></span> ${window.jpTerm(fac.name, fac.kana)}軍`;
    document.getElementById('player-badge').style.borderLeftColor = fac.banner;

    document.getElementById('date-badge').innerHTML =
      `${state.year}年 ${state.month}月（${window.jpTerm(season.name, season.kana)}）`;

    document.getElementById('faction-summary').innerHTML =
      `城池 ${pCities.length}/14 ｜ 總兵力 ${totalTroops.toLocaleString()} ｜ 總資金 ${totalGold.toLocaleString()}`;

    document.getElementById('academy-quota-badge').textContent = state.academyQuota;

    // Strategic Map
    const mapCont = document.getElementById('strategic-map-container');
    const selCity = state.cities[state.selectedCityId];
    const attackTargets = selCity && selCity.faction === state.playerFaction
      ? selCity.neighbors.filter(nid => state.cities[nid].faction !== state.playerFaction)
      : [];
    mapCont.innerHTML = window.GameArt.renderStrategicMapSVG(state, state.selectedCityId, state.showKana, attackTargets);
    mapCont.querySelectorAll('.map-city-node').forEach(node => {
      node.onclick = () => {
        window.GameAudio.playSfx('click');
        state.selectedCityId = node.dataset.city;
        const c = state.cities[state.selectedCityId];
        state.selectedGenId = c.generals[0] || null;
        renderMain();
      };
    });

    // Logs
    const logEl = document.getElementById('game-log');
    logEl.innerHTML = state.logs.map(l => `
      <div class="log-item ${l.kind}">
        <span style="color:#b89e72;">[${l.date}]</span> ${l.msg}
      </div>
    `).join('');

    renderInspector();
  }

  function renderInspector() {
    const c = state.cities[state.selectedCityId];
    const fac = window.FACTIONS[c.faction] || window.FACTIONS.neutral;
    const isOwned = c.faction === state.playerFaction;
    const selGen = state.selectedGenId && c.generals.includes(state.selectedGenId)
      ? state.generals[state.selectedGenId]
      : (c.generals[0] ? state.generals[c.generals[0]] : null);
    if (selGen) state.selectedGenId = selGen.id;

    document.getElementById('city-header').innerHTML = `
      <div>
        <div class="city-title-main">
          ${window.jpTerm(c.name, c.kana)}
          <span style="font-size:0.85rem;font-weight:normal;color:#6b4e2e;">（${c.region}）</span>
        </div>
        <div style="font-size:0.8rem;color:#5c4228;">人口：${c.pop.toLocaleString()} 人｜在野線索：${c.freeGenerals.length > 0 ? '尚有賢才' : '無'}</div>
      </div>
      <div class="city-faction-tag" style="background:${fac.color};">
        ${window.jpTerm(fac.name, fac.kana)}
      </div>
    `;

    document.getElementById('city-stats').innerHTML = `
      <div class="stat-cell"><div class="stat-label">${window.jpTerm('軍資金', 'ぐんしきん')}</div><div class="stat-val">💰 ${c.gold}</div></div>
      <div class="stat-cell"><div class="stat-label">${window.jpTerm('兵糧', 'ひょうろう')}</div><div class="stat-val">🌾 ${c.food}</div></div>
      <div class="stat-cell"><div class="stat-label">${window.jpTerm('兵力', 'へいりょく')}</div><div class="stat-val">⚔️ ${c.troops}</div></div>
      <div class="stat-cell"><div class="stat-label">${window.jpTerm('農業', 'のうぎょう')} / ${window.jpTerm('商業', 'しょうぎょう')}</div><div class="stat-val">${c.agri} / ${c.comm}</div></div>
      <div class="stat-cell"><div class="stat-label">${window.jpTerm('治水', 'ちすい')} / ${window.jpTerm('城防', 'じょうぼう')}</div><div class="stat-val">${c.water} / ${c.def}</div></div>
      <div class="stat-cell"><div class="stat-label">${window.jpTerm('民忠', 'みんちゅう')} / ${window.jpTerm('士氣', 'しき')}</div><div class="stat-val">${c.order} / ${c.morale}</div></div>
    `;

    const cmdPanel = document.getElementById('command-panel');
    if (!isOwned) {
      cmdPanel.innerHTML = `
        <div class="cmd-title"><span>他國城池情報</span></div>
        <div style="font-size:0.86rem;color:#cfb992;">
          點擊己方城池可進行內政或對鄰接敵城發動「出征」。
        </div>
      `;
    } else {
      const canAct = selGen && !selGen.acted;
      const hasAdjFriendly = c.neighbors.some(nid => state.cities[nid].faction === state.playerFaction);
      const hasAdjEnemy = c.neighbors.some(nid => state.cities[nid].faction !== state.playerFaction);
      const dis = (cond) => cond ? 'is-disabled' : '';

      cmdPanel.innerHTML = `
        <div class="cmd-title">
          <span>${window.jpTerm('政令', 'せいれい')}・行動指令</span>
          <span style="font-size:0.8rem;color:#e6c885;">
            ${selGen ? `執行者：${selGen.name}${selGen.acted ? '（已行動）' : ''}` : '無武將'}
          </span>
        </div>
        <div class="cmd-grid">
          <button class="btn-cmd ${dis(!canAct || c.gold < 50)}" data-cmd="agri" title="花費50金提升農業">
            🌾 ${window.jpTerm('開墾', 'かいこん')}
          </button>
          <button class="btn-cmd ${dis(!canAct || c.gold < 50)}" data-cmd="comm" title="花費50金提升商業">
            🪙 ${window.jpTerm('商業', 'しょうぎょう')}
          </button>
          <button class="btn-cmd ${dis(!canAct || c.gold < 50)}" data-cmd="water" title="花費50金提升治水">
            💧 ${window.jpTerm('治水', 'ちすい')}
          </button>
          <button class="btn-cmd ${dis(!canAct || c.gold < 80)}" data-cmd="def" title="花費80金修築城防">
            🧱 ${window.jpTerm('修築', 'しゅうちく')}
          </button>
          <button class="btn-cmd ${dis(!canAct || c.gold < 40)}" data-cmd="patrol" title="花費40金安撫民心">
            🏮 ${window.jpTerm('巡察', 'じゅんさつ')}
          </button>
          <button class="btn-cmd ${dis(!canAct || c.gold < 100)}" data-cmd="recruit" title="花費100金徵召新兵">
            🪖 ${window.jpTerm('徵兵', 'ちょうへい')}
          </button>
          <button class="btn-cmd ${dis(!canAct || c.troops <= 0)}" data-cmd="train" title="訓練部隊提升士氣">
            🏹 ${window.jpTerm('訓練', 'くんれん')}
          </button>
          <button class="btn-cmd ${dis(!canAct)}" data-cmd="search" title="探索人才或財寶">
            🔍 ${window.jpTerm('探索', 'たんさく')}
          </button>
          <button class="btn-cmd market ${dis(c.tradedThisMonth)}" data-cmd="market" title="本月可於市場買賣兵糧">
            ⚖️ ${window.jpTerm('売買', 'ばいばい')}
          </button>
          <button class="btn-cmd ${dis(!canAct || !hasAdjFriendly)}" data-cmd="transport" title="輸送物資或武將至鄰接我方城池">
            🚚 ${window.jpTerm('輸送', 'ゆそう')}
          </button>
          <button class="btn-cmd war ${dis(!canAct || !hasAdjEnemy || c.troops < 300)}" data-cmd="expedition" style="grid-column: span 2;">
            ⚔️ ${window.jpTerm('出征', 'しゅつせい')}・攻打鄰城
          </button>
        </div>
      `;

      cmdPanel.querySelectorAll('.btn-cmd').forEach(btn => {
        btn.onclick = () => {
          if (btn.classList.contains('is-disabled') || btn.disabled) return;
          handleCityCommand(btn.dataset.cmd);
        };
      });
    }

    // Generals List
    const genListEl = document.getElementById('generals-list');
    document.getElementById('city-gen-count').textContent = `${c.generals.length} 名`;
    if (c.generals.length === 0) {
      genListEl.innerHTML = `<div style="color:#a89371;font-size:0.85rem;">此城目前無駐守武將</div>`;
    } else {
      genListEl.innerHTML = c.generals.map(gid => {
        const g = state.generals[gid];
        const isSel = gid === state.selectedGenId;
        const unitLabel = g.unitType === 'cavalry' ? '騎' : g.unitType === 'archer' ? '弓' : '步';
        return `
          <div class="gen-card ${isSel ? 'selected' : ''} ${g.acted ? 'acted' : ''}" data-gid="${gid}">
            ${window.GameArt.renderPortraitSVG(g, 52)}
            <div class="gen-info">
              <div class="gen-name-row">
                <span>${window.jpTerm(g.name, g.kana)} <small style="color:#c9a66b;">[${unitLabel}・${g.trait}]</small></span>
                <span class="gen-badge ${g.acted ? 'done' : ''}">${g.acted ? '已行動' : '待機中'}</span>
              </div>
              <div class="gen-stats-row">
                <span>統 ${g.cmd}</span>
                <span>武 ${g.war}</span>
                <span>智 ${g.int}</span>
                <span>政 ${g.pol}</span>
                <span>魅 ${g.chr}</span>
                <span>忠 ${g.loyalty}</span>
              </div>
            </div>
          </div>
        `;
      }).join('');

      genListEl.querySelectorAll('.gen-card').forEach(card => {
        card.onclick = () => {
          window.GameAudio.playSfx('click');
          state.selectedGenId = card.dataset.gid;
          renderInspector();
        };
      });
    }
  }

  // ---------- Domestic Commands ----------
  function handleCityCommand(cmd) {
    const c = state.cities[state.selectedCityId];
    if (cmd === 'market') {
      openMarketModal(c);
      return;
    }
    const g = state.generals[state.selectedGenId];
    if (!g || g.acted) return;

    if (cmd === 'agri' && c.gold >= 50) {
      c.gold -= 50;
      const gain = Math.max(3, Math.round(g.pol / 12 + Math.random() * 4));
      c.agri = Math.min(100, c.agri + gain);
      g.acted = true;
      window.GameAudio.playSfx('coin');
      addLog(`🌾 ${g.name} 在 ${c.name} 開墾農田，農業 +${gain}（目前 ${c.agri}）。`, 'good');
    } else if (cmd === 'comm' && c.gold >= 50) {
      c.gold -= 50;
      const gain = Math.max(3, Math.round(g.pol / 12 + Math.random() * 4));
      c.comm = Math.min(100, c.comm + gain);
      g.acted = true;
      window.GameAudio.playSfx('coin');
      addLog(`🪙 ${g.name} 振興 ${c.name} 商業，商業 +${gain}（目前 ${c.comm}）。`, 'good');
    } else if (cmd === 'water' && c.gold >= 50) {
      c.gold -= 50;
      const gain = Math.max(3, Math.round(g.pol / 12 + Math.random() * 4));
      c.water = Math.min(100, c.water + gain);
      c.order = Math.min(100, c.order + 2);
      g.acted = true;
      window.GameAudio.playSfx('coin');
      addLog(`💧 ${g.name} 修築 ${c.name} 堤防，治水 +${gain}（目前 ${c.water}）。`, 'good');
    } else if (cmd === 'def' && c.gold >= 80) {
      c.gold -= 80;
      const gain = Math.max(3, Math.round((g.pol * 0.6 + g.cmd * 0.4) / 14 + 2));
      c.def = Math.min(100, c.def + gain);
      g.acted = true;
      window.GameAudio.playSfx('click');
      addLog(`🧱 ${g.name} 加固 ${c.name} 城防，城防 +${gain}（目前 ${c.def}）。`, 'good');
    } else if (cmd === 'patrol' && c.gold >= 40) {
      c.gold -= 40;
      const gain = Math.max(4, Math.round(g.chr / 12 + 3));
      c.order = Math.min(100, c.order + gain);
      for (const gid of c.generals) {
        state.generals[gid].loyalty = Math.min(100, state.generals[gid].loyalty + 3);
      }
      g.acted = true;
      window.GameAudio.playSfx('coin');
      addLog(`🏮 ${g.name} 巡察 ${c.name} 安撫百姓，民忠 +${gain}，城中武將忠誠上升。`, 'good');
    } else if (cmd === 'recruit' && c.gold >= 100) {
      c.gold -= 100;
      const rec = Math.round(350 + g.chr * 5 + g.cmd * 3);
      const actual = Math.min(rec, Math.max(150, Math.floor(c.pop * 0.08)));
      c.troops += actual;
      c.pop = Math.max(5000, c.pop - Math.round(actual * 0.6));
      c.morale = Math.max(40, c.morale - 4);
      g.acted = true;
      window.GameAudio.playSfx('horn');
      addLog(`🪖 ${g.name} 在 ${c.name} 徵募精兵 +${actual} 人！`, 'good');
    } else if (cmd === 'train' && c.troops > 0) {
      const gain = Math.max(5, Math.round((g.cmd * 0.6 + g.war * 0.4) / 10 + 2));
      c.morale = Math.min(100, c.morale + gain);
      g.acted = true;
      window.GameAudio.playSfx('slash');
      addLog(`🏹 ${g.name} 操練 ${c.name} 三軍，士氣 +${gain}（目前 ${c.morale}）。`, 'good');
    } else if (cmd === 'search') {
      g.acted = true;
      if (c.freeGenerals.length > 0 && (Math.random() < 0.45 + g.chr / 220)) {
        const foundId = c.freeGenerals.shift();
        const fg = state.generals[foundId];
        const successRate = 0.42 + (g.chr + g.int) / 300;
        if (Math.random() < successRate) {
          fg.faction = state.playerFaction;
          fg.cityId = c.id;
          fg.loyalty = 82;
          fg.acted = true;
          c.generals.push(foundId);
          window.GameAudio.playSfx('victory');
          addLog(`🌟 ${g.name} 尋訪在野賢才【${fg.name}】，成功說服其加入我軍！`, 'good');
        } else {
          c.freeGenerals.push(foundId);
          window.GameAudio.playSfx('click');
          addLog(`🔍 ${g.name} 拜訪在野名士【${fg.name}】，惜對方暫未出仕。`, 'warn');
        }
      } else {
        const foundGold = Math.round(60 + g.int * 1.1 + Math.random() * 60);
        c.gold += foundGold;
        window.GameAudio.playSfx('coin');
        addLog(`💰 ${g.name} 巡視城鄉發掘義捐物資，獲得軍資金 +${foundGold}！`, 'good');
      }
    } else if (cmd === 'transport') {
      openTransportModal(c, g);
      return;
    } else if (cmd === 'expedition') {
      openExpeditionModal(c, g);
      return;
    }
    renderMain();
  }

  // ---------- Market Modal ----------
  function openMarketModal(city) {
    const rate = 2; // 100 金 <-> 200 兵糧
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.remove('wide');

    card.innerHTML = `
      <div class="modal-header">
        <h2>⚖️ ${window.jpTerm(city.name, city.kana)} ${window.jpTerm('市場売買', 'いちばばいばい')}</h2>
        <button class="btn-close-x" id="close-modal">✕</button>
      </div>
      <div class="word-flashcard" style="padding:16px;">
        <p style="margin-bottom:10px;">
          今日行情：<strong>100 軍資金 ＝ 200 兵糧</strong>（每城每月限交易一次）
        </p>
        <p style="margin-bottom:12px;">目前庫存：💰 ${city.gold} 金 ｜ 🌾 ${city.food} 兵糧</p>
        <div class="form-row">
          <button id="buy-food-100" class="btn-primary" ${city.gold < 100 ? 'disabled' : ''}>買入 200 兵糧（-100 金）</button>
          <button id="buy-food-300" class="btn-primary" ${city.gold < 300 ? 'disabled' : ''}>買入 600 兵糧（-300 金）</button>
          <button id="sell-food-200" class="btn-secondary" ${city.food < 200 ? 'disabled' : ''}>賣出 200 兵糧（+100 金）</button>
        </div>
      </div>
    `;
    document.getElementById('close-modal').onclick = closeModal;
    const doTrade = (dGold, dFood, label) => {
      city.gold += dGold;
      city.food += dFood;
      city.tradedThisMonth = true;
      window.GameAudio.playSfx('coin');
      addLog(`⚖️ ${city.name} 市場交易：${label}。`, 'good');
      closeModal();
      renderMain();
    };
    document.getElementById('buy-food-100').onclick = () => doTrade(-100, 200, '買入 200 兵糧');
    document.getElementById('buy-food-300').onclick = () => doTrade(-300, 600, '買入 600 兵糧');
    document.getElementById('sell-food-200').onclick = () => doTrade(100, -200, '賣出 200 兵糧換得 100 金');
  }

  // ---------- Transport Modal ----------
  function openTransportModal(fromCity, gen) {
    const friends = fromCity.neighbors
      .map(nid => state.cities[nid])
      .filter(c => c.faction === state.playerFaction);
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.remove('wide');

    card.innerHTML = `
      <div class="modal-header">
        <h2>🚚 ${window.jpTerm('輸送', 'ゆそう')}（自 ${window.jpTerm(fromCity.name, fromCity.kana)} 出發・護送武將：${window.jpTerm(gen.name, gen.kana)}）</h2>
        <button class="btn-close-x" id="close-modal">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="form-row">
          <label>目的地：</label>
          <select id="tr-dest" class="input-dark">
            ${friends.map(f => `<option value="${f.id}">${f.name}（現兵 ${f.troops}）</option>`).join('')}
          </select>
        </div>
        <div class="form-row">
          <label>輸送軍資金（上限 ${fromCity.gold}）：</label>
          <input id="tr-gold" type="number" class="input-dark" min="0" max="${fromCity.gold}" step="50" value="${Math.min(200, fromCity.gold)}">
        </div>
        <div class="form-row">
          <label>輸送兵糧（上限 ${fromCity.food}）：</label>
          <input id="tr-food" type="number" class="input-dark" min="0" max="${fromCity.food}" step="100" value="${Math.min(300, fromCity.food)}">
        </div>
        <div class="form-row">
          <label>輸送兵力（上限 ${Math.max(0, fromCity.troops - 200)}）：</label>
          <input id="tr-troops" type="number" class="input-dark" min="0" max="${Math.max(0, fromCity.troops - 200)}" step="100" value="0">
        </div>
        <div class="form-row">
          <label><input id="tr-move-gen" type="checkbox" checked> ${gen.name} 一併調駐該城</label>
        </div>
        <button id="tr-confirm" class="btn-primary">確認輸送</button>
      </div>
    `;
    document.getElementById('close-modal').onclick = closeModal;
    document.getElementById('tr-confirm').onclick = () => {
      const dest = state.cities[document.getElementById('tr-dest').value];
      const gAmt = Math.max(0, Math.min(fromCity.gold, parseInt(document.getElementById('tr-gold').value || 0, 10)));
      const fAmt = Math.max(0, Math.min(fromCity.food, parseInt(document.getElementById('tr-food').value || 0, 10)));
      const tAmt = Math.max(0, Math.min(Math.max(0, fromCity.troops - 200), parseInt(document.getElementById('tr-troops').value || 0, 10)));
      const moveGen = document.getElementById('tr-move-gen').checked;

      fromCity.gold -= gAmt;
      fromCity.food -= fAmt;
      fromCity.troops -= tAmt;
      dest.gold += gAmt;
      dest.food += fAmt;
      dest.troops += tAmt;

      gen.acted = true;
      if (moveGen) {
        fromCity.generals = fromCity.generals.filter(id => id !== gen.id);
        dest.generals.push(gen.id);
        gen.cityId = dest.id;
        state.selectedGenId = fromCity.generals[0] || null;
      }

      window.GameAudio.playSfx('coin');
      addLog(`🚚 ${gen.name} 自 ${fromCity.name} 輸送物資（金${gAmt}/糧${fAmt}/兵${tAmt}）至 ${dest.name}。`, 'good');
      closeModal();
      renderMain();
    };
  }

  // ---------- Expedition Modal ----------
  function openExpeditionModal(fromCity, mainGen) {
    const targets = fromCity.neighbors
      .map(nid => state.cities[nid])
      .filter(c => c.faction !== state.playerFaction);
    const readyGens = fromCity.generals
      .map(gid => state.generals[gid])
      .filter(g => !g.acted);

    const maxTroops = Math.max(300, fromCity.troops - 200);
    const defaultTroops = Math.min(maxTroops, Math.round(fromCity.troops * 0.7));

    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.remove('wide');

    card.innerHTML = `
      <div class="modal-header">
        <h2>⚔️ ${window.jpTerm('出征準備', 'しゅつせいじゅんび')}（自 ${window.jpTerm(fromCity.name, fromCity.kana)} 出發）</h2>
        <button class="btn-close-x" id="close-modal">✕</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="form-row">
          <label>進攻目標：</label>
          <select id="exp-target" class="input-dark">
            ${targets.map(t => {
              const tf = window.FACTIONS[t.faction] || window.FACTIONS.neutral;
              return `<option value="${t.id}">${t.name}（${tf.name}｜守兵 ${t.troops}｜城防 ${t.def}）</option>`;
            }).join('')}
          </select>
        </div>
        <div>
          <div style="margin-bottom:6px;color:#f2cf78;">出陣武將（最多 3 名，主將預設 ${mainGen.name}）：</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            ${readyGens.map(g => `
              <label style="background:#241910;border:1px solid #6b5235;padding:5px 10px;border-radius:5px;cursor:pointer;">
                <input type="checkbox" class="exp-gen-chk" value="${g.id}" ${g.id === mainGen.id ? 'checked' : ''}>
                ${g.name}（統${g.cmd}/武${g.war}/智${g.int}）
              </label>
            `).join('')}
          </div>
        </div>
        <div class="form-row">
          <label>出征兵力（至少 300，上限 ${maxTroops}）：</label>
          <input id="exp-troops" type="number" class="input-dark" min="300" max="${maxTroops}" step="100" value="${defaultTroops}">
        </div>
        <div style="font-size:0.84rem;color:#cbb58d;">
          出征需消耗兵糧（兵力 × 0.25，目前可用兵糧 ${fromCity.food}）。
        </div>
        <button id="exp-launch" class="btn-primary">🚩 擂鼓出陣！</button>
      </div>
    `;

    document.getElementById('close-modal').onclick = closeModal;
    document.getElementById('exp-launch').onclick = () => {
      const checked = Array.from(document.querySelectorAll('.exp-gen-chk:checked')).map(el => el.value);
      if (checked.length === 0 || checked.length > 3) {
        alert('請選擇 1 至 3 名出陣武將！');
        return;
      }
      const troops = Math.max(300, Math.min(maxTroops, parseInt(document.getElementById('exp-troops').value || 300, 10)));
      const foodCost = Math.round(troops * 0.25);
      if (fromCity.food < foodCost) {
        alert(`兵糧不足！需要 ${foodCost} 兵糧，目前僅有 ${fromCity.food}。`);
        return;
      }

      const toCity = state.cities[document.getElementById('exp-target').value];
      fromCity.troops -= troops;
      fromCity.food -= foodCost;
      checked.forEach(gid => { state.generals[gid].acted = true; });

      // Instant capture if undefended neutral city with 0 troops
      if (toCity.troops <= 0 && toCity.generals.length === 0) {
        captureCity(fromCity, toCity, checked, troops, []);
        closeModal();
        renderMain();
        return;
      }

      window.BattleEngine.start({
        fromCity,
        toCity,
        atkGens: checked,
        atkTroops: troops,
        atkFood: foodCost,
        defGens: [...toCity.generals],
        defCity: toCity,
        playerSide: 'atk',
        generalsDict: state.generals,
        onFinish: (result) => resolveBattleOutcome(fromCity, toCity, checked, result, 'atk')
      });
    };
  }

  function resolveBattleOutcome(fromCity, toCity, atkGens, result, playerSide) {
    closeModal();
    const playerWon = result.playerWon;

    if (playerSide === 'atk') {
      if (playerWon) {
        state.battleStats.won++;
        captureCity(fromCity, toCity, atkGens, result.atkSurviving, [...toCity.generals]);
      } else {
        state.battleStats.lost++;
        fromCity.troops += result.atkSurviving;
        toCity.troops = Math.max(100, result.defSurviving);
        addLog(`💀 我軍攻打 ${toCity.name} 失利，殘部 ${result.atkSurviving} 人撤回 ${fromCity.name}。`, 'battle');
      }
    } else {
      // Player was defending toCity
      if (playerWon) {
        state.battleStats.won++;
        toCity.troops = Math.max(200, result.defSurviving);
        fromCity.troops += result.atkSurviving;
        addLog(`🛡️ 我軍成功守住 ${toCity.name}！擊退 ${fromCity.name} 進犯敵軍！`, 'good');
      } else {
        state.battleStats.lost++;
        const oldDefGens = [...toCity.generals];
        transferCityToFaction(toCity, fromCity.faction, atkGens, result.atkSurviving, false);
        // Relocate surviving player generals to another friendly city if any
        const pCities = getPlayerCities();
        if (pCities.length > 0) {
          for (const gid of oldDefGens) {
            state.generals[gid].cityId = pCities[0].id;
            pCities[0].generals.push(gid);
          }
          if (state.selectedCityId === toCity.id) {
            state.selectedCityId = pCities[0].id;
            state.selectedGenId = pCities[0].generals[0] || null;
          }
        }
        addLog(`🔥 警報！${toCity.name} 淪陷於 ${window.FACTIONS[fromCity.faction].name}軍之手！`, 'battle');
        if (pCities.length === 0) {
          showEndingScreen(false);
          return;
        }
      }
    }

    checkVictoryOrDefeat();
    renderMain();
  }

  function transferCityToFaction(toCity, newFaction, movingGens, troops, handleDisplaced = true) {
    const oldFaction = toCity.faction;
    const displaced = [...toCity.generals];
    if (movingGens.length > 0) {
      const fromCity = state.cities[state.generals[movingGens[0]].cityId];
      if (fromCity) {
        fromCity.generals = fromCity.generals.filter(id => !movingGens.includes(id));
      }
    }
    toCity.faction = newFaction;
    toCity.troops = Math.max(200, troops);
    toCity.def = Math.max(30, toCity.def - 10);
    toCity.order = Math.max(45, toCity.order - 10);
    toCity.generals = [...movingGens];
    for (const gid of movingGens) {
      state.generals[gid].cityId = toCity.id;
    }

    if (handleDisplaced && displaced.length > 0 && oldFaction !== 'neutral') {
      const fallback = Object.values(state.cities).find(c => c.faction === oldFaction && c.id !== toCity.id);
      for (const gid of displaced) {
        if (fallback) {
          fallback.generals.push(gid);
          state.generals[gid].cityId = fallback.id;
        } else {
          state.generals[gid].faction = null;
          state.generals[gid].cityId = toCity.id;
          toCity.freeGenerals.push(gid);
        }
      }
    }
  }

  function captureCity(fromCity, toCity, atkGens, atkSurviving, capturedEnemyGens) {
    const oldFacName = (window.FACTIONS[toCity.faction] || window.FACTIONS.neutral).name;
    transferCityToFaction(toCity, state.playerFaction, atkGens, atkSurviving, false);
    state.selectedCityId = toCity.id;
    state.selectedGenId = atkGens[0];

    addLog(`🏯 捷報！我軍攻克原 ${oldFacName} 領地【${toCity.name}】！`, 'good');

    // If enemy had generals, offer recruitment or release!
    if (capturedEnemyGens.length > 0) {
      openPrisonerModal(toCity, capturedEnemyGens);
    }
  }

  function openPrisonerModal(city, enemyGenIds) {
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.remove('wide');

    const rows = enemyGenIds.map(gid => {
      const g = state.generals[gid];
      return `
        <div class="gen-card" style="justify-content:space-between;" data-pgen="${gid}">
          <div style="display:flex;gap:10px;align-items:center;">
            ${window.GameArt.renderPortraitSVG(g, 50)}
            <div>
              <strong>${window.jpTerm(g.name, g.kana)}</strong>
              <div style="font-size:0.8rem;color:#d6c29d;">統${g.cmd} 武${g.war} 智${g.int} 政${g.pol}</div>
            </div>
          </div>
          <div style="display:flex;gap:6px;">
            <button class="btn-primary btn-recruit-pow" data-gid="${gid}">登用</button>
            <button class="btn-secondary btn-release-pow" data-gid="${gid}">釋放</button>
          </div>
        </div>
      `;
    }).join('');

    card.innerHTML = `
      <div class="modal-header">
        <h2>⛓️ ${city.name} 俘虜處置</h2>
        <button class="btn-close-x" id="close-pow">全部釋放</button>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">${rows}</div>
    `;

    const checkDone = () => {
      if (card.querySelectorAll('.btn-recruit-pow').length === 0) {
        closeModal();
        renderMain();
      }
    };

    document.getElementById('close-pow').onclick = () => {
      enemyGenIds.forEach(gid => {
        const g = state.generals[gid];
        if (g.faction !== state.playerFaction) {
          g.faction = null;
          city.freeGenerals.push(gid);
        }
      });
      closeModal();
      renderMain();
    };

    card.querySelectorAll('.btn-recruit-pow').forEach(btn => {
      btn.onclick = () => {
        const gid = btn.dataset.gid;
        const g = state.generals[gid];
        const isMonarch = window.FACTIONS[gid] !== undefined;
        const chance = isMonarch ? 0.35 : 0.72;
        if (Math.random() < chance) {
          g.faction = state.playerFaction;
          g.cityId = city.id;
          g.loyalty = 76;
          g.acted = true;
          city.generals.push(gid);
          window.GameAudio.playSfx('victory');
          addLog(`🤝 俘虜【${g.name}】感佩我軍威德，歸順加入！`, 'good');
        } else {
          g.faction = null;
          city.freeGenerals.push(gid);
          window.GameAudio.playSfx('click');
          addLog(`🌬️ 【${g.name}】寧死不降，遁入民間成為在野武將。`, 'warn');
        }
        btn.closest('.gen-card').remove();
        checkDone();
      };
    });

    card.querySelectorAll('.btn-release-pow').forEach(btn => {
      btn.onclick = () => {
        const gid = btn.dataset.gid;
        const g = state.generals[gid];
        g.faction = null;
        city.freeGenerals.push(gid);
        addLog(`🕊️ 我軍禮遇釋放了【${g.name}】。`, '');
        btn.closest('.gen-card').remove();
        checkDone();
      };
    });
  }

  // ---------- Monthly Turn Resolution & AI ----------
  function endMonthTurn() {
    if (state.over) return;
    window.GameAudio.playSfx('click');

    // 1. AI Faction Turns (compact, fair strategic AI)
    const aiFactions = [...new Set(Object.values(state.cities)
      .map(c => c.faction)
      .filter(f => f !== state.playerFaction && f !== 'neutral'))];

    let pendingDefenseBattle = null;

    for (const fid of aiFactions) {
      const fCities = Object.values(state.cities).filter(c => c.faction === fid);
      for (const c of fCities) {
        for (const gid of c.generals) {
          const g = state.generals[gid];
          if (g.acted) continue;
          g.acted = true;
          if (c.gold >= 60 && c.agri < 85 && Math.random() < 0.35) {
            c.gold -= 50; c.agri = Math.min(100, c.agri + 4);
          } else if (c.gold >= 60 && c.comm < 85 && Math.random() < 0.35) {
            c.gold -= 50; c.comm = Math.min(100, c.comm + 4);
          } else if (c.gold >= 100 && c.troops < 6500 && Math.random() < 0.5) {
            c.gold -= 100; c.troops += 380;
          } else if (c.morale < 85) {
            c.morale = Math.min(100, c.morale + 5);
          }
        }
        // AI considers attacking weaker neighbor (limit 1 player attack per turn)
        if (!pendingDefenseBattle && c.troops >= 3400 && c.generals.length >= 1 && Math.random() < 0.18) {
          const weakTargets = c.neighbors
            .map(nid => state.cities[nid])
            .filter(t => t.faction !== fid && c.troops > t.troops * 1.45);
          if (weakTargets.length > 0) {
            const target = weakTargets[0];
            const atkTroops = Math.round(c.troops * 0.6);
            const atkGens = c.generals.slice(0, 2);
            c.troops -= atkTroops;

            if (target.faction === state.playerFaction) {
              pendingDefenseBattle = { fromCity: c, toCity: target, atkGens, atkTroops };
            } else {
              // Auto-resolve AI vs AI / Neutral
              if (atkTroops > target.troops * 1.15) {
                const surv = Math.round(atkTroops * 0.72);
                const oldFac = (window.FACTIONS[target.faction] || window.FACTIONS.neutral).name;
                transferCityToFaction(target, fid, atkGens, surv);
                addLog(`⚡ 天下軍報：${window.FACTIONS[fid].name}軍攻陷 ${oldFac} 之【${target.name}】！`, 'warn');
              } else {
                c.troops += Math.round(atkTroops * 0.55);
                target.troops = Math.max(200, Math.round(target.troops * 0.75));
              }
            }
          }
        }
      }
    }

    if (pendingDefenseBattle) {
      const b = pendingDefenseBattle;
      addLog(`🚨 緊急軍情！${window.FACTIONS[b.fromCity.faction].name}軍自 ${b.fromCity.name} 進犯我城【${b.toCity.name}】！`, 'battle');
      window.BattleEngine.start({
        fromCity: b.fromCity,
        toCity: b.toCity,
        atkGens: b.atkGens,
        atkTroops: b.atkTroops,
        atkFood: 400,
        defGens: [...b.toCity.generals],
        defCity: b.toCity,
        playerSide: 'def',
        generalsDict: state.generals,
        onFinish: (result) => {
          resolveBattleOutcome(b.fromCity, b.toCity, b.atkGens, result, 'def');
          if (!state.over) advanceMonthClock();
        }
      });
      return;
    }

    advanceMonthClock();
  }

  function advanceMonthClock() {
    state.month++;
    state.turnCount++;
    if (state.month > 12) {
      state.month = 1;
      state.year++;
    }

    // Reset monthly flags & apply upkeep / seasonal income
    let playerTaxGold = 0;
    let playerHarvestFood = 0;

    for (const c of Object.values(state.cities)) {
      c.tradedThisMonth = false;
      for (const gid of c.generals) {
        state.generals[gid].acted = false;
      }

      // Monthly troop food consumption
      const foodNeed = Math.round(c.troops * 0.03);
      if (c.food >= foodNeed) {
        c.food -= foodNeed;
      } else {
        c.food = 0;
        c.morale = Math.max(25, c.morale - 6);
      }

      // Monthly baseline commerce trickle + Jan/Jul big tax
      const monthlyGold = Math.round(c.comm * 1.4 + c.order * 0.4);
      c.gold += monthlyGold;
      if (state.month === 1 || state.month === 7) {
        const bonus = Math.round(c.comm * 4.5 + c.pop * 0.012);
        c.gold += bonus;
        if (c.faction === state.playerFaction) playerTaxGold += bonus;
      }

      // Autumn Harvest (September)
      if (state.month === 9) {
        const harvest = Math.round(c.agri * 12 + c.water * 4 + 250);
        c.food += harvest;
        if (c.faction === state.playerFaction) playerHarvestFood += harvest;
      }

      // Spring Population Growth (March)
      if (state.month === 3) {
        c.pop = Math.min(45000, c.pop + Math.round(c.order * 8));
      }

      // Summer Flood Risk (July)
      if (state.month === 7 && c.water < 48 && Math.random() < 0.35) {
        c.agri = Math.max(20, c.agri - 4);
        if (c.faction === state.playerFaction) {
          addLog(`🌊 ${c.name} 因治水不足遭逢夏汛，農業下降！`, 'warn');
        }
      }
    }

    if (playerTaxGold > 0) {
      addLog(`💰 半年稅收結算：我軍各城共徵得軍資金 +${playerTaxGold}！`, 'good');
    }
    if (playerHarvestFood > 0) {
      addLog(`🌾 金秋豐收！我軍各城共收穫兵糧 +${playerHarvestFood}！`, 'good');
    }

    // Refresh monthly N5 academy quota & rotate Word of the Month
    state.academyQuota = 3;
    state.currentWordIndex = (state.currentWordIndex + 1) % window.N5_VOCAB.length;
    const newWord = window.N5_VOCAB[state.currentWordIndex];
    if (!state.learnedWords[newWord.id]) {
      state.learnedWords[newWord.id] = { seen: true, correct: 0 };
    }

    if (!checkVictoryOrDefeat()) {
      renderMain();
      openWordOfMonthModal(true);
    }
  }

  function checkVictoryOrDefeat() {
    const pCities = getPlayerCities();
    if (pCities.length === 14) {
      showEndingScreen(true);
      return true;
    }
    if (pCities.length === 0) {
      showEndingScreen(false);
      return true;
    }
    return false;
  }

  // ---------- N5 Word of the Month Modal ----------
  function openWordOfMonthModal(isNewMonth = false) {
    const w = window.N5_VOCAB[state.currentWordIndex];
    if (!state.learnedWords[w.id]) {
      state.learnedWords[w.id] = { seen: true, correct: 0 };
    }
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.remove('wide');

    const exPlain = window.stripRubyHtml(w.exJp);
    card.innerHTML = `
      <div class="modal-header">
        <h2>📖 <ruby>今月<rt>こんげつ</rt></ruby>の<ruby>言葉<rt>ことば</rt></ruby> ${window.spkIcon('こんげつのことば')}（${state.year}年${state.month}月 N5 單字卡）</h2>
        <button class="btn-close-x" id="close-modal">✕</button>
      </div>
      <div class="word-flashcard">
        <div class="word-top">
          <div>
            <div style="font-size:0.84rem;color:#7a562e;">【${w.pos}・${w.cat}】</div>
            <div class="word-kanji">${w.word} ${window.spkIcon(w.kana)}</div>
            <div class="word-reading">${w.kana}（${w.romaji}）</div>
          </div>
          <button class="btn-speak" id="btn-speak-word">🔊 朗讀單字</button>
        </div>
        <div class="word-meaning">中文釋義：${w.meaning}</div>
        <div class="word-example">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <div style="font-size:1.05rem;font-weight:bold;">${w.exJp}</div>
            <button class="btn-speak" id="btn-speak-ex" style="padding:4px 10px;font-size:0.8rem;">🔊 朗讀例句</button>
          </div>
          <div style="font-size:0.9rem;color:#5a432a;margin-top:4px;">${w.exZh}</div>
        </div>
        <div class="word-note">💡 小筆記：${w.note}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
        <span style="font-size:0.86rem;color:#d6c29d;">
          ${isNewMonth ? '新的一月開始了！記住這個單字，再到「私塾」答題賺取軍資金吧。' : '隨時可於單字帳重溫所有出現過的 N5 詞彙。'}
        </span>
        <div style="display:flex;gap:8px;">
          <button id="btn-word-to-academy" class="btn-secondary">🎓 前往私塾測驗</button>
          <button id="btn-word-ok" class="btn-primary">記住了（覚えた ${window.spkIcon('おぼえた')}）</button>
        </div>
      </div>
    `;

    document.getElementById('close-modal').onclick = closeModal;
    document.getElementById('btn-word-ok').onclick = () => {
      window.GameAudio.playSfx('click');
      closeModal();
    };
    document.getElementById('btn-speak-word').onclick = () => {
      window.GameAudio.speakJapanese(w.kana);
    };
    document.getElementById('btn-speak-ex').onclick = () => {
      window.GameAudio.speakJapanese(exPlain);
    };
    document.getElementById('btn-word-to-academy').onclick = () => {
      window.GameAudio.playSfx('click');
      openAcademyModal();
    };
  }

  // ---------- 私塾 (N5 Quiz Academy) ----------
  function buildQuizQuestion() {
    const roll = Math.random();
    const seenIds = Object.keys(state.learnedWords);
    const pool = window.N5_VOCAB.filter(v => seenIds.includes(v.id));
    const sourceVocab = pool.length >= 6 && Math.random() < 0.55 ? pool : window.N5_VOCAB;

    if (roll < 0.34) {
      // Grammar question
      const gq = window.N5_GRAMMAR_QUESTIONS[Math.floor(Math.random() * window.N5_GRAMMAR_QUESTIONS.length)];
      const correctText = gq.options[gq.ans];
      const shuffled = [...gq.options].sort(() => Math.random() - 0.5);
      return {
        type: '文法助詞',
        prompt: gq.q,
        options: shuffled,
        answerIdx: shuffled.indexOf(correctText),
        explain: gq.explain,
        vocabId: null,
        speakOptions: false
      };
    } else if (roll < 0.68) {
      // Kana reading question
      const target = sourceVocab[Math.floor(Math.random() * sourceVocab.length)];
      const distractors = window.N5_VOCAB
        .filter(v => v.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(v => v.kana);
      const options = [target.kana, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type: '漢字讀音',
        prompt: `請問「${target.word}」（${target.meaning}）的正確日語讀音是？`,
        options,
        answerIdx: options.indexOf(target.kana),
        explain: `${target.word} 讀作「${target.kana}」（${target.romaji}）。${target.note}`,
        vocabId: target.id,
        speak: target.kana,
        speakOptions: true
      };
    } else {
      // Meaning question
      const target = sourceVocab[Math.floor(Math.random() * sourceVocab.length)];
      const distractors = window.N5_VOCAB
        .filter(v => v.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(v => v.meaning);
      const options = [target.meaning, ...distractors].sort(() => Math.random() - 0.5);
      return {
        type: '單字釋義',
        prompt: `請問日語「${window.jpTerm(target.word, target.kana)}（${target.kana}）」的意思是？`,
        options,
        answerIdx: options.indexOf(target.meaning),
        explain: `${target.word}（${target.kana}）＝ ${target.meaning}。例句：${target.exZh}`,
        vocabId: target.id,
        speak: target.kana,
        speakOptions: false
      };
    }
  }

  function openAcademyModal(practiceMode = false) {
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.remove('wide');

    const pCities = getPlayerCities();
    const targetCity = state.cities[state.selectedCityId]?.faction === state.playerFaction
      ? state.cities[state.selectedCityId]
      : pCities[0];

    const isGraded = !practiceMode && state.academyQuota > 0;
    const q = buildQuizQuestion();

    card.innerHTML = `
      <div class="modal-header">
        <h2>🎓 ${window.jpTerm('私塾', 'しじゅく')}・N5 兵法修練 ${isGraded ? '（有賞測驗）' : '（自由復習模式）'}</h2>
        <button class="btn-close-x" id="close-modal">✕</button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-size:0.9rem;color:#e6c885;flex-wrap:wrap;gap:8px;">
        <span>本月有賞額度：<strong>${state.academyQuota} / 3</strong>（每題答對賞 <strong>+150 金</strong> 至【${targetCity.name}】）</span>
        <span>累計正確率：${state.quizStats.answered > 0 ? Math.round((state.quizStats.correct / state.quizStats.answered) * 100) : 0}%（共賺 ${state.quizStats.goldEarned} 金）</span>
      </div>
      <div class="quiz-box">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span style="font-size:0.82rem;background:#e0cda8;padding:2px 8px;border-radius:10px;color:#54381b;font-weight:bold;">題型：${q.type}</span>
          ${q.speak ? `<button id="quiz-speak" class="btn-speak">🔊 聽發音</button>` : ''}
        </div>
        <div class="quiz-question">${q.prompt}</div>
        <div class="quiz-options">
          ${q.options.map((opt, idx) => `<button class="quiz-opt-btn" data-idx="${idx}" style="display:flex;justify-content:space-between;align-items:center;"><span>${idx + 1}. ${opt}</span>${q.speakOptions ? window.spkIcon(opt) : ''}</button>`).join('')}
        </div>
        <div id="quiz-result-area"></div>
      </div>
    `;

    document.getElementById('close-modal').onclick = () => {
      closeModal();
      renderMain();
    };
    if (q.speak) {
      document.getElementById('quiz-speak').onclick = () => window.GameAudio.speakJapanese(q.speak);
    }

    const optBtns = card.querySelectorAll('.quiz-opt-btn');
    optBtns.forEach(btn => {
      btn.onclick = () => {
        const chosen = parseInt(btn.dataset.idx, 10);
        const correct = chosen === q.answerIdx;
        optBtns.forEach(b => { b.disabled = true; });
        optBtns[q.answerIdx].classList.add('correct');
        if (!correct) btn.classList.add('wrong');

        state.quizStats.answered++;
        if (q.vocabId) {
          if (!state.learnedWords[q.vocabId]) state.learnedWords[q.vocabId] = { seen: true, correct: 0 };
        }

        let rewardMsg = '';
        if (correct) {
          state.quizStats.correct++;
          if (q.vocabId) state.learnedWords[q.vocabId].correct++;
          window.GameAudio.playSfx('coin');
          if (isGraded) {
            state.academyQuota--;
            targetCity.gold += 150;
            state.quizStats.goldEarned += 150;
            rewardMsg = ` 獲得軍資金 <strong>+150 金</strong>（已入庫 ${targetCity.name}）！`;
            addLog(`🎓 私塾測驗答對！獲得軍資金 +150 金入庫 ${targetCity.name}。`, 'good');
          } else {
            rewardMsg = '（自由練習答對！）';
          }
        } else {
          window.GameAudio.playSfx('wrong');
          if (isGraded) state.academyQuota--;
        }

        const resArea = document.getElementById('quiz-result-area');
        resArea.innerHTML = `
          <div class="quiz-feedback ${correct ? 'ok' : 'err'}">
            <strong>${correct ? '⭕ 正確！' : '❌ 可惜答錯了！'}</strong>${rewardMsg}<br>
            ${q.explain}
          </div>
          <div style="display:flex;justify-content:flex-end;gap:10px;">
            <button id="quiz-next" class="btn-primary">
              ${state.academyQuota > 0 ? `繼續下一題（剩 ${state.academyQuota} 題賞金）` : '繼續自由練習'}
            </button>
            <button id="quiz-done" class="btn-secondary">返回政務</button>
          </div>
        `;

        document.getElementById('quiz-next').onclick = () => openAcademyModal(state.academyQuota <= 0);
        document.getElementById('quiz-done').onclick = () => {
          closeModal();
          renderMain();
        };
      };
    });
  }

  // ---------- 単語帳 (Vocabulary Notebook) ----------
  function openVocabModal(fromTitle = false) {
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.add('wide');

    const cats = ['全部', ...new Set(window.N5_VOCAB.map(v => v.cat))];
    let activeCat = '全部';
    const learnedMap = state ? state.learnedWords : {};

    function drawList() {
      const filtered = activeCat === '全部'
        ? window.N5_VOCAB
        : window.N5_VOCAB.filter(v => v.cat === activeCat);

      card.innerHTML = `
        <div class="modal-header">
          <h2>📚 ${window.jpTerm('単語帳', 'たんごちょう')}（JLPT N5 精選 ${window.N5_VOCAB.length} 詞）</h2>
          <button class="btn-close-x" id="close-modal">✕</button>
        </div>
        <div class="vocab-filters">
          ${cats.map(c => `<button class="btn-tool ${c === activeCat ? 'active' : ''}" data-cat="${c}">${c}</button>`).join('')}
        </div>
        <div class="vocab-grid">
          ${filtered.map(v => {
            const stat = learnedMap[v.id];
            const exPlain = window.stripRubyHtml(v.exJp);
            return `
              <div class="vocab-item">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-size:1.2rem;">${v.word}</strong>
                  <button class="btn-speak btn-v-speak" data-kana="${v.kana}" style="padding:3px 8px;font-size:0.78rem;">🔊 ${v.kana}</button>
                </div>
                <div style="color:#1f4f38;font-weight:bold;margin:4px 0;">${v.meaning} <small style="color:#7a562e;">(${v.pos})</small></div>
                <div style="font-size:0.82rem;color:#4f3a26;display:flex;justify-content:space-between;align-items:flex-start;gap:4px;">
                  <span>${v.exJp}</span>
                  ${window.spkIcon(exPlain, '朗讀例句')}
                </div>
                <div style="font-size:0.78rem;color:#6e5236;">${v.exZh}</div>
                ${!fromTitle ? `<div style="font-size:0.74rem;margin-top:4px;color:#824b1c;">${stat ? `已遇見 ｜ 答對 ${stat.correct} 次` : '尚未於月卡登場'}</div>` : ''}
              </div>
            `;
          }).join('')}
        </div>
      `;

      document.getElementById('close-modal').onclick = closeModal;
      card.querySelectorAll('[data-cat]').forEach(btn => {
        btn.onclick = () => {
          activeCat = btn.dataset.cat;
          drawList();
        };
      });
      card.querySelectorAll('.btn-v-speak').forEach(btn => {
        btn.onclick = () => window.GameAudio.speakJapanese(btn.dataset.kana);
      });
    }
    drawList();
  }

  // ---------- Ending Screen ----------
  function showEndingScreen(victory) {
    state.over = true;
    const backdrop = document.getElementById('modal-backdrop');
    const card = document.getElementById('modal-card');
    backdrop.classList.remove('hidden');
    card.classList.remove('wide');

    if (victory) window.GameAudio.playSfx('victory');
    else window.GameAudio.playSfx('wrong');

    const fac = window.FACTIONS[state.playerFaction];
    const acc = state.quizStats.answered > 0
      ? Math.round((state.quizStats.correct / state.quizStats.answered) * 100)
      : 0;

    card.innerHTML = `
      <div class="modal-header">
        <h2>${victory ? '👑 天下統一！大業已成！' : '🌑 霸業終結…'}</h2>
      </div>
      <div class="word-flashcard">
        <h3 style="margin-bottom:8px;color:#3a1f10;">
          ${victory ? `恭喜 ${fac.name} 軍平定十四州、統一天下！` : `${fac.name} 軍失去了最後一座城池…`}
        </h3>
        <p>時間：${state.year}年 ${state.month}月（共歷經 ${state.turnCount} 個月）</p>
        <p>戰績：勝 ${state.battleStats.won} 場 ／ 敗 ${state.battleStats.lost} 場</p>
        <p>日語 N5 修練：私塾答對 ${state.quizStats.correct} / ${state.quizStats.answered} 題（正確率 ${acc}%），共贏得軍資金 ${state.quizStats.goldEarned} 金</p>
        <p>解鎖 N5 單字：${Object.keys(state.learnedWords).length} / ${window.N5_VOCAB.length} 詞</p>
      </div>
      <div style="text-align:center;">
        <button id="btn-restart" class="btn-primary btn-lg">返回標題重開新局</button>
      </div>
    `;

    document.getElementById('btn-restart').onclick = () => {
      closeModal();
      state = null;
      document.getElementById('screen-main').classList.remove('active');
      document.getElementById('screen-title').classList.add('active');
      renderTitleScreen();
    };
  }

  function closeModal() {
    document.getElementById('modal-backdrop').classList.add('hidden');
  }

  // ---------- Initialization & Global Controls ----------
  function init() {
    renderTitleScreen();

    document.getElementById('btn-start-game').onclick = () => {
      window.GameAudio.unlock();
      window.GameAudio.playSfx('horn');
      window.GameAudio.setTheme('map');
      state = cloneGameState(setupState.scenarioId, setupState.rulerId);
      document.getElementById('screen-title').classList.remove('active');
      document.getElementById('screen-main').classList.add('active');
      renderMain();
      openWordOfMonthModal(true);
    };

    document.getElementById('btn-title-vocab').onclick = () => {
      window.GameAudio.unlock();
      window.GameAudio.playSfx('click');
      openVocabModal(true);
    };

    document.getElementById('btn-open-word').onclick = () => {
      window.GameAudio.playSfx('click');
      openWordOfMonthModal(false);
    };

    document.getElementById('btn-open-academy').onclick = () => {
      window.GameAudio.playSfx('click');
      openAcademyModal(false);
    };

    document.getElementById('btn-open-vocab').onclick = () => {
      window.GameAudio.playSfx('click');
      openVocabModal(false);
    };

    document.getElementById('btn-toggle-kana').onclick = (e) => {
      state.showKana = !state.showKana;
      document.body.classList.toggle('kana-hidden', !state.showKana);
      e.currentTarget.classList.toggle('active', state.showKana);
      window.GameAudio.playSfx('click');
      renderMain();
    };

    document.getElementById('btn-toggle-music').onclick = (e) => {
      const on = window.GameAudio.toggleMusic();
      e.currentTarget.classList.toggle('active', on);
      e.currentTarget.textContent = on ? '🎵 音樂' : '🔇 靜音';
    };

    document.getElementById('btn-end-turn').onclick = endMonthTurn;
  }

  window.addEventListener('DOMContentLoaded', init);
})();
