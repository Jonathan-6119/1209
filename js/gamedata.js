// Original Game Data: Cities, Factions, Generals, and Scenarios
// All numerical parameters, formulas, and visual seeds are original creations.

window.FACTIONS = {
  caocao: { id: 'caocao', name: '曹操', kana: 'そうそう', color: '#2b5b9e', banner: '#4f86d6', desc: '挾天子以令諸侯的亂世梟雄，文武兼備、人才濟濟。' },
  liubei: { id: 'liubei', name: '劉備', kana: 'りゅうび', color: '#2d7a4f', banner: '#4caf75', desc: '漢室宗親，仁德著稱，得關羽、張飛等萬人敵相助。' },
  sunjian: { id: 'sunjian', name: '孫堅', kana: 'そんけん', color: '#b53a34', banner: '#df5c55', desc: '江東猛虎，水戰與機動力出眾，雄踞江南。' },
  sunquan: { id: 'sunquan', name: '孫權', kana: 'そんけん', color: '#b53a34', banner: '#df5c55', desc: '承父兄之業，據長江天險與江東俊傑虎視中原。' },
  yuanshao: { id: 'yuanshao', name: '袁紹', kana: 'えんしょう', color: '#a87d22', banner: '#d4a63a', desc: '四世三公的名門望族，河北兵精糧足、聲勢浩大。' },
  dongzhuo: { id: 'dongzhuo', name: '董卓', kana: 'とうたく', color: '#5b3a70', banner: '#8c5ba8', desc: '盤踞西涼與兩京的權臣，麾下猛將如雲但民心低落。' },
  mateng: { id: 'mateng', name: '馬騰', kana: 'ばとう', color: '#7a5836', banner: '#a87c4f', desc: '西涼騎兵世家，精於野戰突擊，地處西北要衝。' },
  liubiao: { id: 'liubiao', name: '劉表', kana: 'りゅうひょう', color: '#2b7a78', banner: '#48a8a5', desc: '荊州牧，坐擁襄陽與江陵水陸要衝，文風鼎盛。' },
  liuzhang: { id: 'liuzhang', name: '劉璋', kana: 'りゅうしょう', color: '#6b7a38', banner: '#94a84f', desc: '據守天府之國巴蜀，糧草豐足但急需名將輔佐。' },
  taoqian: { id: 'taoqian', name: '陶謙', kana: 'とうけん', color: '#756648', banner: '#a3916a', desc: '徐州牧，州郡富庶和平，需防備各方勢力覬覦。' },
  neutral: { id: 'neutral', name: '空白地', kana: 'くうはくち', color: '#6c665c', banner: '#999184', desc: '尚未被群雄佔領的無主城池。' }
};

window.CITY_TEMPLATES = [
  { id: 'wuwei', name: '武威', kana: 'ぶい', region: '涼州', x: 230, y: 175, terrain: 'plain', neighbors: ['jinyang', 'changan'] },
  { id: 'jinyang', name: '晉陽', kana: 'しんよう', region: '并州', x: 525, y: 170, terrain: 'mountain', neighbors: ['wuwei', 'ji', 'ye', 'luoyang', 'changan'] },
  { id: 'ji', name: '薊', kana: 'けい', region: '幽州', x: 745, y: 120, terrain: 'plain', neighbors: ['jinyang', 'ye'] },
  { id: 'ye', name: '鄴', kana: 'ぎょう', region: '冀州', x: 635, y: 205, terrain: 'plain', neighbors: ['jinyang', 'ji', 'luoyang', 'xuchang', 'xiapi'] },
  { id: 'changan', name: '長安', kana: 'ちょうあん', region: '關中', x: 380, y: 300, terrain: 'mountain', neighbors: ['wuwei', 'jinyang', 'luoyang', 'hanzhong'] },
  { id: 'luoyang', name: '洛陽', kana: 'らくよう', region: '司隸', x: 535, y: 300, terrain: 'plain', neighbors: ['jinyang', 'ye', 'changan', 'xuchang', 'xiangyang'] },
  { id: 'xuchang', name: '許昌', kana: 'きょしょう', region: '豫州', x: 635, y: 330, terrain: 'plain', neighbors: ['ye', 'luoyang', 'xiapi', 'xiangyang', 'jianye'] },
  { id: 'xiapi', name: '下邳', kana: 'かひ', region: '徐州', x: 765, y: 305, terrain: 'river', neighbors: ['ye', 'xuchang', 'jianye'] },
  { id: 'hanzhong', name: '漢中', kana: 'かんちゅう', region: '漢中', x: 355, y: 405, terrain: 'mountain', neighbors: ['changan', 'chengdu', 'xiangyang'] },
  { id: 'chengdu', name: '成都', kana: 'せいと', region: '益州', x: 255, y: 495, terrain: 'mountain', neighbors: ['hanzhong', 'jiangling'] },
  { id: 'xiangyang', name: '襄陽', kana: 'じょうよう', region: '荊北', x: 535, y: 425, terrain: 'river', neighbors: ['luoyang', 'xuchang', 'hanzhong', 'jiangling', 'jianye'] },
  { id: 'jiangling', name: '江陵', kana: 'こうりょう', region: '荊南', x: 525, y: 505, terrain: 'river', neighbors: ['chengdu', 'xiangyang', 'jianye', 'kuaiji'] },
  { id: 'jianye', name: '建業', kana: 'けんぎょう', region: '揚州', x: 765, y: 430, terrain: 'river', neighbors: ['xuchang', 'xiapi', 'xiangyang', 'jiangling', 'kuaiji'] },
  { id: 'kuaiji', name: '會稽', kana: 'かいけい', region: '吳越', x: 825, y: 520, terrain: 'river', neighbors: ['jiangling', 'jianye'] }
];

// Original general profiles with deterministic portrait traits
window.GENERAL_TEMPLATES = {
  caocao:   { name: '曹操', kana: 'そうそう', cmd: 94, war: 74, int: 92, pol: 93, chr: 94, unitType: 'cavalry', trait: '亂世奸雄', arch: 'emperor', beard: 'full', hat: 'crown', hue: '#2b5b9e' },
  xiahoudun:{ name: '夏侯惇', kana: 'かこうとん', cmd: 86, war: 90, int: 62, pol: 64, chr: 78, unitType: 'cavalry', trait: '剛勇', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#2b5b9e', eyepatch: true },
  xiahouyuan:{name: '夏侯淵', kana: 'かこうえん', cmd: 83, war: 88, int: 58, pol: 55, chr: 74, unitType: 'archer', trait: '神速', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#3a6db3' },
  xunyu:    { name: '荀彧', kana: 'じゅんいく', cmd: 70, war: 36, int: 93, pol: 95, chr: 88, unitType: 'infantry', trait: '王佐', arch: 'strategist', beard: 'goatee', hat: 'scholar', hue: '#2f5785' },
  guojia:   { name: '郭嘉', kana: 'かくか', cmd: 74, war: 34, int: 96, pol: 84, chr: 82, unitType: 'archer', trait: '鬼謀', arch: 'strategist', beard: 'none', hat: 'band', hue: '#3c6ca8' },
  zhangliao:{ name: '張遼', kana: 'ちょうりょう', cmd: 91, war: 91, int: 78, pol: 68, chr: 84, unitType: 'cavalry', trait: '威震', arch: 'warrior', beard: 'goatee', hat: 'plume', hue: '#2b5b9e' },
  xuchu:    { name: '許褚', kana: 'きょちょ', cmd: 74, war: 95, int: 42, pol: 38, chr: 64, unitType: 'infantry', trait: '虎癡', arch: 'tiger', beard: 'wild', hat: 'band', hue: '#43699c' },
  xuhuang:  { name: '徐晃', kana: 'じょこう', cmd: 85, war: 88, int: 68, pol: 62, chr: 76, unitType: 'infantry', trait: '周亞夫', arch: 'warrior', beard: 'short', hat: 'turban', hue: '#2f5f9e' },
  simayi:   { name: '司馬懿', kana: 'しばい', cmd: 92, war: 62, int: 96, pol: 91, chr: 80, unitType: 'infantry', trait: '深謀', arch: 'strategist', beard: 'goatee', hat: 'crown', hue: '#324a78' },

  liubei:   { name: '劉備', kana: 'りゅうび', cmd: 80, war: 72, int: 76, pol: 82, chr: 97, unitType: 'infantry', trait: '仁德', arch: 'emperor', beard: 'short', hat: 'crown', hue: '#2d7a4f' },
  guanyu:   { name: '關羽', kana: 'かんう', cmd: 93, war: 96, int: 75, pol: 68, chr: 90, unitType: 'cavalry', trait: '武聖', arch: 'warrior', beard: 'long', hat: 'turban', hue: '#256e43' },
  zhangfei: { name: '張飛', kana: 'ちょうひ', cmd: 84, war: 97, int: 46, pol: 40, chr: 68, unitType: 'cavalry', trait: '萬人敵', arch: 'tiger', beard: 'wild', hat: 'band', hue: '#2d7a4f' },
  zhaoyun:  { name: '趙雲', kana: 'ちょううん', cmd: 90, war: 95, int: 78, pol: 70, chr: 88, unitType: 'cavalry', trait: '一身是膽', arch: 'noble', beard: 'none', hat: 'plume', hue: '#358c5b' },
  zhugeliang:{name: '諸葛亮', kana: 'しょかつりょう', cmd: 92, war: 45, int: 99, pol: 96, chr: 92, unitType: 'archer', trait: '神算', arch: 'strategist', beard: 'goatee', hat: 'daoist', hue: '#2d7a4f' },
  pangtong: { name: '龐統', kana: 'ほうとう', cmd: 80, war: 42, int: 94, pol: 86, chr: 74, unitType: 'archer', trait: '連環', arch: 'strategist', beard: 'short', hat: 'scholar', hue: '#3b8259' },
  huangzhong:{name: '黃忠', kana: 'こうちゅう', cmd: 83, war: 92, int: 62, pol: 56, chr: 78, unitType: 'archer', trait: '百步穿楊', arch: 'warrior', beard: 'white', hat: 'helmet', hue: '#2a6b45' },
  weiyan:   { name: '魏延', kana: 'ぎえん', cmd: 84, war: 90, int: 66, pol: 54, chr: 62, unitType: 'infantry', trait: '奇襲', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#327850' },

  sunjian:  { name: '孫堅', kana: 'そんけん', cmd: 88, war: 90, int: 72, pol: 70, chr: 86, unitType: 'infantry', trait: '江東猛虎', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#b53a34' },
  sunce:    { name: '孫策', kana: 'そんさく', cmd: 89, war: 93, int: 74, pol: 70, chr: 90, unitType: 'cavalry', trait: '小霸王', arch: 'noble', beard: 'none', hat: 'plume', hue: '#c9433c' },
  sunquan:  { name: '孫權', kana: 'そんけん', cmd: 82, war: 68, int: 83, pol: 89, chr: 92, unitType: 'archer', trait: '制衡', arch: 'emperor', beard: 'short', hat: 'crown', hue: '#b53a34' },
  zhouyu:   { name: '周瑜', kana: 'しゅうゆ', cmd: 94, war: 74, int: 94, pol: 86, chr: 93, unitType: 'archer', trait: '火攻', arch: 'noble', beard: 'none', hat: 'scholar', hue: '#c9433c' },
  lusu:     { name: '魯肅', kana: 'ろしゅく', cmd: 78, war: 52, int: 88, pol: 91, chr: 88, unitType: 'infantry', trait: '榻上策', arch: 'strategist', beard: 'short', hat: 'scholar', hue: '#a1342f' },
  lumeng:   { name: '呂蒙', kana: 'りょもう', cmd: 89, war: 82, int: 87, pol: 78, chr: 82, unitType: 'infantry', trait: '白衣渡江', arch: 'warrior', beard: 'goatee', hat: 'helmet', hue: '#b53a34' },
  luxun:    { name: '陸遜', kana: 'りくそん', cmd: 91, war: 66, int: 94, pol: 88, chr: 87, unitType: 'archer', trait: '火燒連營', arch: 'noble', beard: 'none', hat: 'scholar', hue: '#c74c46' },
  huanggai: { name: '黃蓋', kana: 'こうがい', cmd: 80, war: 85, int: 70, pol: 64, chr: 78, unitType: 'infantry', trait: '苦肉', arch: 'tiger', beard: 'white', hat: 'band', hue: '#9c322d' },
  chengpu:  { name: '程普', kana: 'ていふ', cmd: 81, war: 82, int: 72, pol: 70, chr: 79, unitType: 'infantry', trait: '老練', arch: 'warrior', beard: 'white', hat: 'helmet', hue: '#a33630' },
  ganning:  { name: '甘寧', kana: 'かんねい', cmd: 84, war: 93, int: 70, pol: 48, chr: 74, unitType: 'cavalry', trait: '錦帆賊', arch: 'tiger', beard: 'none', hat: 'band', hue: '#d14942' },
  taishici: { name: '太史慈', kana: 'たいしじ', cmd: 84, war: 92, int: 68, pol: 58, chr: 80, unitType: 'archer', trait: '神射', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#b53a34' },

  yuanshao: { name: '袁紹', kana: 'えんしょう', cmd: 79, war: 68, int: 68, pol: 76, chr: 88, unitType: 'infantry', trait: '名門', arch: 'emperor', beard: 'full', hat: 'crown', hue: '#a87d22' },
  yanliang: { name: '顏良', kana: 'がんりょう', cmd: 81, war: 93, int: 46, pol: 42, chr: 64, unitType: 'cavalry', trait: '勇猛', arch: 'tiger', beard: 'short', hat: 'helmet', hue: '#a87d22' },
  wenchou:  { name: '文醜', kana: 'ぶんしゅう', cmd: 80, war: 92, int: 48, pol: 40, chr: 62, unitType: 'cavalry', trait: '突擊', arch: 'tiger', beard: 'wild', hat: 'helmet', hue: '#946d1c' },
  zhanghe:  { name: '張郃', kana: 'ちょうこう', cmd: 88, war: 87, int: 74, pol: 66, chr: 78, unitType: 'cavalry', trait: '巧變', arch: 'noble', beard: 'goatee', hat: 'plume', hue: '#b88928' },
  tianfeng: { name: '田豐', kana: 'でんぽう', cmd: 70, war: 35, int: 90, pol: 88, chr: 72, unitType: 'archer', trait: '直言', arch: 'strategist', beard: 'goatee', hat: 'scholar', hue: '#99721f' },
  jushou:   { name: '沮授', kana: 'そじゅ', cmd: 74, war: 38, int: 91, pol: 87, chr: 76, unitType: 'archer', trait: '深謀', arch: 'strategist', beard: 'short', hat: 'scholar', hue: '#a87d22' },

  dongzhuo: { name: '董卓', kana: 'とうたく', cmd: 78, war: 84, int: 64, pol: 52, chr: 38, unitType: 'cavalry', trait: '暴虐', arch: 'tiger', beard: 'full', hat: 'crown', hue: '#5b3a70' },
  lubu:     { name: '呂布', kana: 'りょふ', cmd: 87, war: 99, int: 40, pol: 32, chr: 58, unitType: 'cavalry', trait: '天下無雙', arch: 'warrior', beard: 'none', hat: 'pheasant', hue: '#784896' },
  liru:     { name: '李儒', kana: 'りじゅ', cmd: 68, war: 32, int: 90, pol: 82, chr: 52, unitType: 'archer', trait: '毒策', arch: 'strategist', beard: 'goatee', hat: 'scholar', hue: '#5b3a70' },
  huaxiong: { name: '華雄', kana: 'かゆう', cmd: 76, war: 90, int: 44, pol: 38, chr: 55, unitType: 'cavalry', trait: '猛將', arch: 'tiger', beard: 'wild', hat: 'helmet', hue: '#6a4482' },

  mateng:   { name: '馬騰', kana: 'ばとう', cmd: 82, war: 84, int: 64, pol: 66, chr: 82, unitType: 'cavalry', trait: '西涼鐵騎', arch: 'warrior', beard: 'full', hat: 'turban', hue: '#7a5836' },
  machao:   { name: '馬超', kana: 'ばちょう', cmd: 87, war: 95, int: 56, pol: 48, chr: 82, unitType: 'cavalry', trait: '錦馬超', arch: 'noble', beard: 'none', hat: 'plume', hue: '#8f6740' },
  pangde:   { name: '龐德', kana: 'ほうとく', cmd: 82, war: 92, int: 60, pol: 50, chr: 72, unitType: 'cavalry', trait: '決死', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#7a5836' },

  liubiao:  { name: '劉表', kana: 'りゅうひょう', cmd: 72, war: 52, int: 76, pol: 82, chr: 84, unitType: 'infantry', trait: '守成', arch: 'emperor', beard: 'long', hat: 'crown', hue: '#2b7a78' },
  huangzu:  { name: '黃祖', kana: 'こうそ', cmd: 72, war: 74, int: 58, pol: 56, chr: 54, unitType: 'archer', trait: '江防', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#2b7a78' },
  kuaiyue:  { name: '蒯越', kana: 'かいえつ', cmd: 66, war: 36, int: 85, pol: 86, chr: 74, unitType: 'infantry', trait: '治政', arch: 'strategist', beard: 'goatee', hat: 'scholar', hue: '#358a87' },

  liuzhang: { name: '劉璋', kana: 'りゅうしょう', cmd: 58, war: 42, int: 62, pol: 72, chr: 74, unitType: 'infantry', trait: '寬厚', arch: 'emperor', beard: 'short', hat: 'crown', hue: '#6b7a38' },
  zhangren: { name: '張任', kana: 'ちょうじん', cmd: 84, war: 84, int: 78, pol: 64, chr: 76, unitType: 'archer', trait: '忠義', arch: 'warrior', beard: 'short', hat: 'helmet', hue: '#6b7a38' },
  yanyan:   { name: '嚴顏', kana: 'げんがん', cmd: 80, war: 83, int: 70, pol: 66, chr: 80, unitType: 'archer', trait: '老當益壯', arch: 'warrior', beard: 'white', hat: 'helmet', hue: '#5d6b30' },
  fazheng:  { name: '法正', kana: 'ほうせい', cmd: 82, war: 48, int: 93, pol: 84, chr: 68, unitType: 'archer', trait: '奇策', arch: 'strategist', beard: 'none', hat: 'scholar', hue: '#74853c' },

  taoqian:  { name: '陶謙', kana: 'とうけん', cmd: 64, war: 46, int: 68, pol: 80, chr: 82, unitType: 'infantry', trait: '讓賢', arch: 'emperor', beard: 'white', hat: 'crown', hue: '#756648' },
  mizhu:    { name: '麋竺', kana: 'びじく', cmd: 58, war: 38, int: 76, pol: 88, chr: 84, unitType: 'infantry', trait: '富商', arch: 'strategist', beard: 'short', hat: 'scholar', hue: '#756648' },
  jiangwei: { name: '姜維', kana: 'きょうい', cmd: 88, war: 88, int: 90, pol: 76, chr: 84, unitType: 'cavalry', trait: '繼志', arch: 'noble', beard: 'none', hat: 'plume', hue: '#3f7a58' }
};

window.SCENARIOS = [
  {
    id: '189_dongzhuo',
    year: 189,
    month: 1,
    title: '189年 反董卓聯盟',
    kana: 'はんとうたくれんめい',
    desc: '董卓挾少帝專權洛陽，關東諸侯起兵討伐，群雄逐鹿中原就此拉開序幕！',
    playable: ['caocao', 'liubei', 'sunjian', 'yuanshao', 'dongzhuo', 'mateng', 'liubiao', 'liuzhang', 'taoqian'],
    setup: {
      wuwei:    { faction: 'mateng', gold: 900, food: 1600, pop: 18000, agri: 48, comm: 44, water: 50, def: 62, troops: 4200, morale: 78, gens: ['mateng', 'machao', 'pangde'] },
      jinyang:  { faction: 'neutral', gold: 600, food: 1200, pop: 16000, agri: 45, comm: 42, water: 52, def: 58, troops: 1500, morale: 55, gens: [], free: ['zhaoyun', 'xuhuang'] },
      ji:       { faction: 'liubei', gold: 850, food: 1500, pop: 21000, agri: 52, comm: 48, water: 58, def: 60, troops: 3600, morale: 82, gens: ['liubei', 'guanyu', 'zhangfei'] },
      ye:       { faction: 'yuanshao', gold: 1300, food: 2200, pop: 28000, agri: 66, comm: 62, water: 60, def: 68, troops: 5800, morale: 76, gens: ['yuanshao', 'yanliang', 'wenchou', 'tianfeng', 'jushou'] },
      changan:  { faction: 'dongzhuo', gold: 1200, food: 1900, pop: 26000, agri: 58, comm: 60, water: 55, def: 75, troops: 5200, morale: 72, gens: ['huaxiong', 'zhangliao'] },
      luoyang:  { faction: 'dongzhuo', gold: 1500, food: 2100, pop: 30000, agri: 62, comm: 68, water: 58, def: 78, troops: 6400, morale: 74, gens: ['dongzhuo', 'lubu', 'liru'], free: ['simayi'] },
      xuchang:  { faction: 'caocao', gold: 1100, food: 1800, pop: 25000, agri: 60, comm: 58, water: 62, def: 64, troops: 4500, morale: 80, gens: ['caocao', 'xiahoudun', 'xiahouyuan', 'xunyu'], free: ['guojia', 'xuchu'] },
      xiapi:    { faction: 'taoqian', gold: 950, food: 1700, pop: 22000, agri: 62, comm: 58, water: 56, def: 58, troops: 3000, morale: 68, gens: ['taoqian', 'mizhu'] },
      hanzhong: { faction: 'neutral', gold: 700, food: 1400, pop: 17000, agri: 50, comm: 45, water: 55, def: 65, troops: 1400, morale: 55, gens: [], free: ['fazheng', 'weiyan'] },
      chengdu:  { faction: 'liuzhang', gold: 1100, food: 2400, pop: 26000, agri: 72, comm: 60, water: 68, def: 66, troops: 3800, morale: 68, gens: ['liuzhang', 'zhangren', 'yanyan'], free: ['jiangwei'] },
      xiangyang:{ faction: 'liubiao', gold: 1000, food: 1900, pop: 24000, agri: 60, comm: 58, water: 62, def: 65, troops: 3800, morale: 70, gens: ['liubiao', 'kuaiyue', 'huangzu'], free: ['zhugeliang', 'pangtong', 'huangzhong'] },
      jiangling:{ faction: 'sunjian', gold: 950, food: 1700, pop: 22000, agri: 56, comm: 56, water: 64, def: 62, troops: 4200, morale: 84, gens: ['sunjian', 'sunce', 'huanggai', 'chengpu'], free: ['ganning'] },
      jianye:   { faction: 'neutral', gold: 900, food: 1600, pop: 23000, agri: 58, comm: 64, water: 62, def: 60, troops: 1600, morale: 58, gens: [], free: ['zhouyu', 'lusu', 'taishici'] },
      kuaiji:   { faction: 'neutral', gold: 750, food: 1400, pop: 19000, agri: 54, comm: 56, water: 60, def: 55, troops: 1200, morale: 55, gens: [], free: ['lumeng', 'luxun'] }
    }
  },
  {
    id: '200_guandu',
    year: 200,
    month: 1,
    title: '200年 官渡爭鋒',
    kana: 'かんとそうほう',
    desc: '袁紹一統河北四州，南下進逼許昌；曹操力挽狂瀾，南北決戰一觸即發！',
    playable: ['caocao', 'yuanshao', 'liubei', 'sunquan', 'liubiao', 'mateng', 'liuzhang'],
    setup: {
      wuwei:    { faction: 'mateng', gold: 1000, food: 1700, pop: 19000, agri: 52, comm: 48, water: 52, def: 66, troops: 4600, morale: 80, gens: ['mateng', 'machao', 'pangde'] },
      jinyang:  { faction: 'yuanshao', gold: 950, food: 1800, pop: 21000, agri: 55, comm: 52, water: 56, def: 64, troops: 4200, morale: 76, gens: ['zhanghe'] },
      ji:       { faction: 'yuanshao', gold: 1000, food: 1900, pop: 22000, agri: 58, comm: 54, water: 58, def: 64, troops: 4500, morale: 78, gens: ['wenchou', 'jushou'] },
      ye:       { faction: 'yuanshao', gold: 1500, food: 2600, pop: 30000, agri: 72, comm: 68, water: 65, def: 74, troops: 6800, morale: 78, gens: ['yuanshao', 'yanliang', 'tianfeng'] },
      changan:  { faction: 'caocao', gold: 1050, food: 1800, pop: 25000, agri: 58, comm: 58, water: 56, def: 74, troops: 4400, morale: 78, gens: ['xiahouyuan', 'xuhuang'] },
      luoyang:  { faction: 'caocao', gold: 1200, food: 2000, pop: 27000, agri: 62, comm: 65, water: 60, def: 76, troops: 5200, morale: 80, gens: ['xiahoudun', 'zhangliao'], free: ['simayi'] },
      xuchang:  { faction: 'caocao', gold: 1450, food: 2300, pop: 29000, agri: 68, comm: 68, water: 66, def: 72, troops: 6000, morale: 84, gens: ['caocao', 'guojia', 'xunyu', 'xuchu'] },
      xiapi:    { faction: 'liubei', gold: 900, food: 1650, pop: 23000, agri: 60, comm: 56, water: 58, def: 62, troops: 4200, morale: 86, gens: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'mizhu'] },
      hanzhong: { faction: 'neutral', gold: 750, food: 1500, pop: 18000, agri: 52, comm: 46, water: 56, def: 66, troops: 1800, morale: 60, gens: [], free: ['weiyan'] },
      chengdu:  { faction: 'liuzhang', gold: 1200, food: 2500, pop: 27000, agri: 75, comm: 62, water: 70, def: 68, troops: 4200, morale: 70, gens: ['liuzhang', 'zhangren', 'yanyan', 'fazheng'], free: ['jiangwei'] },
      xiangyang:{ faction: 'liubiao', gold: 1100, food: 2000, pop: 25000, agri: 64, comm: 62, water: 64, def: 68, troops: 4400, morale: 72, gens: ['liubiao', 'kuaiyue'], free: ['zhugeliang', 'pangtong'] },
      jiangling:{ faction: 'liubiao', gold: 950, food: 1800, pop: 22000, agri: 58, comm: 56, water: 64, def: 64, troops: 3600, morale: 72, gens: ['huangzu', 'huangzhong'], free: ['ganning'] },
      jianye:   { faction: 'sunquan', gold: 1350, food: 2100, pop: 27000, agri: 64, comm: 70, water: 66, def: 68, troops: 5200, morale: 84, gens: ['sunquan', 'zhouyu', 'lusu', 'taishici'] },
      kuaiji:   { faction: 'sunquan', gold: 950, food: 1700, pop: 21000, agri: 58, comm: 62, water: 64, def: 60, troops: 3400, morale: 80, gens: ['lumeng', 'huanggai', 'chengpu'], free: ['luxun'] }
    }
  },
  {
    id: '208_chibi',
    year: 208,
    month: 1,
    title: '208年 赤壁風雲',
    kana: 'せきへきのふううん',
    desc: '曹操平定北方揮師南下，孫權與劉備結盟抗曹，決戰長江赤壁，天下三分之勢初現！',
    playable: ['caocao', 'liubei', 'sunquan', 'mateng', 'liuzhang'],
    setup: {
      wuwei:    { faction: 'mateng', gold: 1050, food: 1800, pop: 20000, agri: 54, comm: 50, water: 54, def: 68, troops: 4800, morale: 82, gens: ['mateng', 'machao', 'pangde'] },
      jinyang:  { faction: 'caocao', gold: 1000, food: 1900, pop: 22000, agri: 58, comm: 56, water: 58, def: 66, troops: 4000, morale: 78, gens: ['xuhuang'] },
      ji:       { faction: 'caocao', gold: 1000, food: 1900, pop: 23000, agri: 60, comm: 56, water: 60, def: 66, troops: 4200, morale: 78, gens: ['tianfeng'] },
      ye:       { faction: 'caocao', gold: 1300, food: 2300, pop: 28000, agri: 70, comm: 66, water: 64, def: 72, troops: 5200, morale: 80, gens: ['zhanghe', 'jushou'] },
      changan:  { faction: 'caocao', gold: 1100, food: 1950, pop: 25000, agri: 60, comm: 60, water: 58, def: 74, troops: 4600, morale: 80, gens: ['xiahouyuan'] },
      luoyang:  { faction: 'caocao', gold: 1350, food: 2200, pop: 28000, agri: 64, comm: 68, water: 62, def: 78, troops: 5400, morale: 82, gens: ['xunyu', 'simayi'] },
      xuchang:  { faction: 'caocao', gold: 1600, food: 2500, pop: 31000, agri: 72, comm: 72, water: 68, def: 76, troops: 6800, morale: 84, gens: ['caocao', 'xiahoudun', 'xuchu'] },
      xiapi:    { faction: 'caocao', gold: 1100, food: 2000, pop: 25000, agri: 64, comm: 62, water: 62, def: 68, troops: 4600, morale: 82, gens: ['zhangliao'] },
      hanzhong: { faction: 'liubei', gold: 900, food: 1700, pop: 20000, agri: 56, comm: 50, water: 58, def: 70, troops: 3800, morale: 84, gens: ['weiyan', 'huangzhong'] },
      chengdu:  { faction: 'liuzhang', gold: 1300, food: 2600, pop: 28000, agri: 76, comm: 64, water: 72, def: 70, troops: 4600, morale: 72, gens: ['liuzhang', 'zhangren', 'yanyan', 'fazheng'], free: ['jiangwei'] },
      xiangyang:{ faction: 'caocao', gold: 1200, food: 2100, pop: 26000, agri: 64, comm: 62, water: 64, def: 70, troops: 5500, morale: 80, gens: ['kuaiyue', 'huangzu'] },
      jiangling:{ faction: 'liubei', gold: 1150, food: 2100, pop: 25000, agri: 62, comm: 60, water: 66, def: 68, troops: 5200, morale: 88, gens: ['liubei', 'guanyu', 'zhangfei', 'zhaoyun', 'zhugeliang', 'pangtong'] },
      jianye:   { faction: 'sunquan', gold: 1500, food: 2400, pop: 29000, agri: 68, comm: 74, water: 68, def: 72, troops: 6200, morale: 88, gens: ['sunquan', 'zhouyu', 'lusu', 'ganning', 'taishici'] },
      kuaiji:   { faction: 'sunquan', gold: 1050, food: 1850, pop: 22000, agri: 60, comm: 64, water: 66, def: 64, troops: 4000, morale: 84, gens: ['lumeng', 'luxun', 'huanggai', 'chengpu'] }
    }
  }
];
