window.AlchemySVG = (() => {
  const GEMS = [
    { id: 'ruby', name: '烈焰紅寶石', hex: '#F43F5E', glow: '#FDA4AF', desc: '蘊含熾熱魔力的赤紅晶簇' },
    { id: 'sapphire', name: '星海藍寶石', hex: '#3B82F6', glow: '#93C5FD', desc: '深邃如夜空的六角藍晶柱' },
    { id: 'emerald', name: '翡翠祖母綠', hex: '#10B981', glow: '#6EE7B7', desc: '閃耀森之生機的翠綠晶簇' },
    { id: 'amethyst', name: '幻紫水晶', hex: '#8B5CF6', glow: '#C4B5FD', desc: '雙尖發光的神祕魔力紫晶' },
    { id: 'topaz', name: '晨曦黃玉', hex: '#F59E0B', glow: '#FDE68A', desc: '宛如陽光流轉的蜂蜜金晶' },
    { id: 'aquamarine', name: '冰晶海藍寶', hex: '#06B6D4', glow: '#A5F3FC', desc: '清澈透亮的冰川海藍棱晶' },
    { id: 'rose', name: '櫻花玫瑰石', hex: '#EC4899', glow: '#FBCFE8', desc: '溫柔珍珠光澤的粉晶叢簇' },
    { id: 'citrine', name: '太陽琥珀晶', hex: '#F97316', glow: '#FED7AA', desc: '夕陽般燦爛的琥珀橘晶柱' },
    { id: 'opal', name: '彩虹歐泊石', hex: '#6366F1', glow: '#E0E7FF', desc: '折射極光七彩的八角夢幻歐泊' },
    { id: 'turquoise', name: '秘境綠松石', hex: '#14B8A6', glow: '#99F6E4', desc: '古王國守護的深青綠寶晶' },
    { id: 'moonstone', name: '月光寶石', hex: '#60A5FA', glow: '#E0F2FE', desc: '內藏新月銀輝的月華晶簇' },
    { id: 'diamond', name: '聖光鑽石', hex: '#E2E8F0', glow: '#FFFFFF', desc: '折射霓虹星芒的至純白金鑽' }
  ];

  const POTIONS = [
    { id: 'love', name: '愛心勇氣靈藥', hex: '#F43F5E', glow: '#FDA4AF', effect: '喝一口充滿勇氣，上台發表也不緊張！' },
    { id: 'moon', name: '月光智慧靈藥', hex: '#8B5CF6', glow: '#C4B5FD', effect: '讓腦袋像月光一樣清晰，瞬間看懂難題！' },
    { id: 'luck', name: '幸運金光靈藥', hex: '#F59E0B', glow: '#FDE68A', effect: '閃耀金色幸運星芒，今天好事一直來！' },
    { id: 'ocean', name: '海洋記憶靈藥', hex: '#06B6D4', glow: '#A5F3FC', effect: '像大海一樣記住所有生字，過目不忘！' },
    { id: 'heal', name: '翡翠治癒靈藥', hex: '#10B981', glow: '#6EE7B7', effect: '充滿森林元氣，瞬間恢復滿滿精神！' },
    { id: 'star', name: '星辰飛翔靈藥', hex: '#3B82F6', glow: '#93C5FD', effect: '輕飄飄飛上星空，俯瞰整座魔法樂園！' },
    { id: 'rainbow', name: '彩虹歡樂靈藥', hex: '#EC4899', glow: '#FBCFE8', effect: '釋放七彩泡泡，讓身邊每個人都哈哈大笑！' },
    { id: 'speed', name: '閃電疾風靈藥', hex: '#F97316', glow: '#FED7AA', effect: '跑得像風一樣快，寫字答題超流暢！' },
    { id: 'focus', name: '紫晶專注靈藥', hex: '#6366F1', glow: '#C7D2FE', effect: '隔絕雜音干擾，專心讀書效率加倍！' },
    { id: 'frost', name: '雪花冷靜靈藥', hex: '#38BDF8', glow: '#E0F2FE', effect: '清涼薄荷微風，遇到難關也能冷靜思考！' },
    { id: 'invis', name: '極光隱形靈藥', hex: '#14B8A6', glow: '#99F6E4', effect: '披上極光薄霧，玩捉迷藏誰都找不到你！' },
    { id: 'dream', name: '幻夢甜睡靈藥', hex: '#A855F7', glow: '#F5D0FE', effect: '灑下溫柔星砂，每晚都能夢見奇幻冒險！' }
  ];

  const POTION_REWARD_MAP = {
    'p2-qi': 'star',
    'p2-xiao': 'focus',
    'p2-jie': 'luck',
    'p2-fen': 'love',
    'p2-zhong': 'heal',
    'p2-qiang': 'speed',
    'p2-chong': 'ocean',
    'p2-pang': 'dream',
    'p2-na': 'luck',
    'p2-tai': 'heal',
    'p2-shu': 'moon',
    'p2-da': 'focus',
    'p2-du': 'moon',
    'p2-shan': 'frost',
    'p2-jian': 'invis',
    'p2-xian': 'frost',
    'p2-qu': 'rainbow',
    'p2-dao': 'luck',
    'p2-du12': 'love',
    'p4-bo': 'ocean',
    'p4-lao': 'speed',
    'p4-li': 'luck',
    'p4-ji': 'speed',
    'p4-jing': 'heal',
    'p4-lin': 'star',
    'p4-fo': 'dream',
    'p4-hua': 'ocean',
    'p4-hua9': 'luck',
    'p4-xuan': 'invis',
    'p4-bian': 'rainbow',
    'p4-li10': 'ocean',
    'p4-bei': 'heal',
    'p4-shan': 'frost',
    'p4-chi': 'focus',
    'p4-jiang': 'luck',
    'p4-qie': 'focus',
    'p4-liu': 'star',
    'p4-bo2': 'heal',
    'p4-chang8': 'moon',
    'p4-shang9': 'love',
    'p4-jian10': 'focus',
    'p4-yao11': 'invis',
    'p4-qiang12': 'speed'
  };

  const SPELLS = [
    { id: 'flame', name: '炎焰爆裂術', element: '炎', hex: '#F97316', glow: '#FDBA74', effect: '喚出赤紅火鳥守護字陣，點亮暗處的魔法火把！' },
    { id: 'aqua', name: '清泉治癒術', element: '水', hex: '#0EA5E9', glow: '#7DD3FC', effect: '凝聚海浪甘霖洗去疲勞，讓思考像泉水般清澈！' },
    { id: 'frost', name: '極光冰晶術', element: '冰', hex: '#06B6D4', glow: '#A5F3FC', effect: '凝結六角冰霜結晶，遇到困難也能冷靜解題！' },
    { id: 'thunder', name: '雷霆閃電術', element: '雷', hex: '#A855F7', glow: '#D8B4FE', effect: '閃爍紫電螺旋之力，一瞬間看穿所有字謎答案！' },
    { id: 'wind', name: '疾風飛翔術', element: '風', hex: '#10B981', glow: '#6EE7B7', effect: '張開翠綠雙翼乘風而起，飛躍高塔傳遞好消息！' },
    { id: 'earth', name: '大地岩盾術', element: '岩', hex: '#F59E0B', glow: '#FDE68A', effect: '築起金黃岩晶護盾，穩固保護學園和夥伴！' },
    { id: 'nature', name: '森之召喚術', element: '草', hex: '#22C55E', glow: '#86EFAC', effect: '喚醒心葉芽精靈，讓整座花園開滿奇幻花朵！' },
    { id: 'portal', name: '青銅傳送術', element: '場', hex: '#14B8A6', glow: '#99F6E4', effect: '開啟幾何星門通道，隨時前往世界各國找生字！' },
    { id: 'illusion', name: '幻海鏡像術', element: '幻', hex: '#3B82F6', glow: '#93C5FD', effect: '編織海月星光幻象，在故事裡展現神奇奇蹟！' },
    { id: 'mind', name: '心靈透視術', element: '心', hex: '#8B5CF6', glow: '#C4B5FD', effect: '透過紫晶之眼洞察真意，輕鬆理解字詞心情！' },
    { id: 'gold', name: '黃金咒造術', element: '金', hex: '#EAB308', glow: '#FEF08A', effect: '驅動黃金齒輪與皇冠，把部件重新鍛造成新字！' },
    { id: 'sun', name: '旭日解識術', element: '日', hex: '#FB923C', glow: '#FED7AA', effect: '綻放橘金陽光智慧球，驅散烏雲照亮未知字謎！' }
  ];

  const GRADE_PET_THEMES = {
    1: { grade: 1, label: '一年級', title: '萌芽花園系', bg: 'linear-gradient(135deg, #FEF3C7 0%, #FCE7F3 100%)', accent: '#F59E0B' },
    2: { grade: 2, label: '二年級', title: '童話水木系', bg: 'linear-gradient(135deg, #CCFBF1 0%, #D1FAE5 100%)', accent: '#10B981' },
    3: { grade: 3, label: '三年級', title: '森林月光系', bg: 'linear-gradient(135deg, #FEF9C3 0%, #E0E7FF 100%)', accent: '#6366F1' },
    4: { grade: 4, label: '四年級', title: '星火雷鳴系', bg: 'linear-gradient(135deg, #FFEDD5 0%, #FEF08A 100%)', accent: '#EA580C' },
    5: { grade: 5, label: '五年級', title: '冰晶紫曜系', bg: 'linear-gradient(135deg, #E0F2FE 0%, #EDE9FE 100%)', accent: '#0EA5E9' },
    6: { grade: 6, label: '六年級', title: '神話虹光系', bg: 'linear-gradient(135deg, #FCE7F3 0%, #F3E8FF 100%)', accent: '#EC4899' }
  };

  const PETS = [
    {
      id: 'cloudcat', name: '雲朵魔法貓', element: '嵐風', gradeGroup: 1, gradeLabel: '一年級', hex: '#38BDF8', glow: '#BAE6FD',
      unlockRule: '完成任一冊第 9 課成語／詞語試煉（或在戰鬥大廳免費召喚）', unlockLesson: 9, milestone: null,
      desc: '戴著迷你魔法帽的小藍貓，尾巴會飄出蓬鬆的星雲！',
      evolutions: [
        { stage: 1, minLv: 1, name: '雲朵魔法貓', title: '幼年雲貓' },
        { stage: 2, minLv: 4, name: '風鈴星雲貓', title: '覺醒風靈' },
        { stage: 3, minLv: 8, name: '天空聖光貓', title: '究極聖獸' }
      ]
    },
    {
      id: 'honeypanda', name: '蜜星小熊貓', element: '金琥', gradeGroup: 1, gradeLabel: '一年級', hex: '#D97706', glow: '#FDE68A',
      unlockRule: '收集滿 3 種功能魔藥', unlockLesson: null, milestone: 'potions3',
      desc: '綁著金色鈴鐺緞帶的小熊貓，抱著香甜的蜂蜜星晶罐！',
      evolutions: [
        { stage: 1, minLv: 1, name: '蜜星小熊貓', title: '幼年甜熊' },
        { stage: 2, minLv: 4, name: '金鈴蜜熊', title: '覺醒琥珀' },
        { stage: 3, minLv: 8, name: '琥珀星皇熊', title: '究極聖獸' }
      ]
    },
    {
      id: 'bubbledragon', name: '泡泡水龍寶', element: '潮水', gradeGroup: 2, gradeLabel: '二年級', hex: '#06B6D4', glow: '#A5F3FC',
      unlockRule: '完成任一冊第 11 課全部詞語／成語試煉', unlockLesson: 11, milestone: null,
      desc: '拍動精靈小翅膀、會吹出彩虹魔力泡泡的頑皮小水龍！',
      evolutions: [
        { stage: 1, minLv: 1, name: '泡泡水龍寶', title: '幼年龍寶' },
        { stage: 2, minLv: 4, name: '潮汐彩翼龍', title: '覺醒潮龍' },
        { stage: 3, minLv: 8, name: '蒼海彩虹龍王', title: '究極龍王' }
      ]
    },
    {
      id: 'leafdeer', name: '森靈小鹿', element: '森木', gradeGroup: 2, gradeLabel: '二年級', hex: '#10B981', glow: '#A7F3D0',
      unlockRule: '完成任一冊第 10 課全部詞語／成語試煉', unlockLesson: 10, milestone: null,
      desc: '鹿角上開滿發光小花與晨露珠的翠綠小靈鹿！',
      evolutions: [
        { stage: 1, minLv: 1, name: '森靈小鹿', title: '幼年靈鹿' },
        { stage: 2, minLv: 4, name: '翡翠花冠鹿', title: '覺醒森靈' },
        { stage: 3, minLv: 8, name: '生命聖樹神鹿', title: '究極神鹿' }
      ]
    },
    {
      id: 'moonbunny', name: '月光垂耳兔', element: '月華', gradeGroup: 3, gradeLabel: '三年級', hex: '#F59E0B', glow: '#FEF3C7',
      unlockRule: '完成任一冊第 8 課全部試煉（或在戰鬥大廳免費召喚）', unlockLesson: 8, milestone: null,
      desc: '頭頂月亮光環的雪白兔寶寶，抱著星星魔法書陪伴大家！',
      evolutions: [
        { stage: 1, minLv: 1, name: '月光垂耳兔', title: '幼年月兔' },
        { stage: 2, minLv: 4, name: '銀月星兔', title: '覺醒月詠' },
        { stage: 3, minLv: 8, name: '滿月神諭靈兔', title: '究極月神' }
      ]
    },
    {
      id: 'starfox', name: '星塵小狐', element: '星火', gradeGroup: 4, gradeLabel: '四年級', hex: '#F97316', glow: '#FED7AA',
      unlockRule: '初始戰寵 / 完成第 7 課試煉', unlockLesson: 7, milestone: null,
      desc: '戴著星空藍圍巾的小狐狸，尾巴閃爍溫暖的星晶光芒！',
      evolutions: [
        { stage: 1, minLv: 1, name: '星塵小狐', title: '幼年星狐' },
        { stage: 2, minLv: 4, name: '星耀魔狐', title: '覺醒熾狐' },
        { stage: 3, minLv: 8, name: '九尾星辰天狐', title: '究極天狐' }
      ]
    },
    {
      id: 'sparkcorgi', name: '雷鳴小柯基', element: '閃雷', gradeGroup: 4, gradeLabel: '四年級', hex: '#EAB308', glow: '#FEF08A',
      unlockRule: '完成任一冊第 12 課全部詞語／成語試煉', unlockLesson: 12, milestone: null,
      desc: '披著星星斗篷的活潑小柯基，耳朵旁跳躍著金色星電火花！',
      evolutions: [
        { stage: 1, minLv: 1, name: '雷鳴小柯基', title: '幼年雷犬' },
        { stage: 2, minLv: 4, name: '疾電星柯基', title: '覺醒電光' },
        { stage: 3, minLv: 8, name: '蒼雷聖騎士犬', title: '究極聖騎' }
      ]
    },
    {
      id: 'frostpenguin', name: '冰晶小企鵝', element: '極冰', gradeGroup: 5, gradeLabel: '五年級', hex: '#0EA5E9', glow: '#E0F2FE',
      unlockRule: '收集滿 3 種傳奇寶石', unlockLesson: null, milestone: 'gems3',
      desc: '戴著晶瑩雪花小皇冠的圓滾滾極地小企鵝！',
      evolutions: [
        { stage: 1, minLv: 1, name: '冰晶小企鵝', title: '幼年冰企' },
        { stage: 2, minLv: 4, name: '霜冠戰鵝', title: '覺醒極冰' },
        { stage: 3, minLv: 8, name: '極光冰皇企鵝', title: '究極冰皇' }
      ]
    },
    {
      id: 'crystalowl', name: '紫晶智慧鴞', element: '心靈', gradeGroup: 5, gradeLabel: '五年級', hex: '#8B5CF6', glow: '#DDD6FE',
      unlockRule: '習得滿 3 種元素魔法', unlockLesson: null, milestone: 'spells3',
      desc: '戴著小圓眼鏡與紫水晶胸針的博學貓頭鷹博士！',
      evolutions: [
        { stage: 1, minLv: 1, name: '紫晶智慧鴞', title: '幼年學梟' },
        { stage: 2, minLv: 4, name: '星語魔導鴞', title: '覺醒心靈' },
        { stage: 3, minLv: 8, name: '蒼穹真理聖鴞', title: '究極聖鴞' }
      ]
    },
    {
      id: 'sakurafawn', name: '櫻夢獨角獸', element: '虹光', gradeGroup: 6, gradeLabel: '六年級', hex: '#EC4899', glow: '#FBCFE8',
      unlockRule: '任一隻魔法寵物升到 Lv.3', unlockLesson: null, milestone: 'petLv3',
      desc: '散發七彩星光的粉櫻色獨角獸寶寶，象徵極致默契！',
      evolutions: [
        { stage: 1, minLv: 1, name: '櫻夢獨角獸', title: '幼年幻獸' },
        { stage: 2, minLv: 4, name: '虹翼天馬', title: '覺醒虹羽' },
        { stage: 3, minLv: 8, name: '創世星辰獨角獸', title: '傳說創世' }
      ]
    }
  ];

  function getPetEvolution(petId, level = 1) {
    const meta = getPetMeta(petId);
    const evos = Array.isArray(meta.evolutions) && meta.evolutions.length > 0
      ? meta.evolutions
      : [{ stage: 1, minLv: 1, name: meta.name, title: '萌芽幼寵' }];
    const lv = Math.max(1, Number(level) || 1);
    let current = evos[0];
    let next = null;
    for (let i = 0; i < evos.length; i += 1) {
      if (lv >= evos[i].minLv) {
        current = evos[i];
        next = evos[i + 1] || null;
      }
    }
    return { meta, current, next, allStages: evos, isMaxStage: !next };
  }

  const TITLES = [
    { id: 'idiom_1', icon: '📜', name: '成語小博士', desc: '完成任一課全部「成語典故試煉」' },
    { id: 'idiom_3', icon: '📚', name: '典故說書人', desc: '累計完成 3 課全部「成語典故試煉」' },
    { id: 'idiom_6', icon: '🐉', name: '魔法寵物大宗師', desc: '完成全部 6 課「成語典故試煉」並集齊夥伴' },
    { id: 'pot_1', icon: '🧪', name: '初階魔藥師', desc: '完成任一課全部「變形魔藥」考驗' },
    { id: 'pot_2', icon: '🧪', name: '進階調藥師', desc: '累計完成 2 課全部「變形魔藥」' },
    { id: 'pot_4', icon: '🧪', name: '星光魔藥大師', desc: '累計完成 4 課全部「變形魔藥」' },
    { id: 'pot_6', icon: '👑', name: '傳奇魔藥宗師', desc: '完成全部 6 課「變形魔藥」考驗' },
    { id: 'ore_1', icon: '💎', name: '見習寶石學徒', desc: '完成任一課全部「幻影礦石」考驗' },
    { id: 'ore_2', icon: '💎', name: '寶石商人', desc: '累計完成 2 課全部「幻影礦石」' },
    { id: 'ore_4', icon: '💎', name: '皇家珠寶鑑定師', desc: '累計完成 4 課全部「幻影礦石」' },
    { id: 'ore_6', icon: '👑', name: '傳奇寶石大亨', desc: '完成全部 6 課「幻影礦石」考驗' },
    { id: 'fus_1', icon: '✨', name: '初階元素法師', desc: '完成任一課全部「元素融合」考驗' },
    { id: 'fus_2', icon: '✨', name: '星象喚術師', desc: '累計完成 2 課全部「元素融合」' },
    { id: 'fus_4', icon: '✨', name: '七曜元素導師', desc: '累計完成 4 課全部「元素融合」' },
    { id: 'fus_6', icon: '👑', name: '彩虹大魔導師', desc: '完成全部 6 課「元素融合」考驗' },
    { id: 'lesson_7', icon: '🏅', name: '第7課・美食鍊金騎士', desc: '第7課三大工坊關卡全破！' },
    { id: 'lesson_8', icon: '🏅', name: '第8課・奇蹟探索學士', desc: '第8課三大工坊關卡全破！' },
    { id: 'lesson_9', icon: '🏅', name: '第9課・秘境解謎智者', desc: '第9課三大工坊關卡全破！' },
    { id: 'lesson_10', icon: '🏅', name: '第10課・幻境尋寶達人', desc: '第10課三大工坊關卡全破！' },
    { id: 'lesson_11', icon: '🏅', name: '第11課・魔門守護法師', desc: '第11課三大工坊關卡全破！' },
    { id: 'lesson_12', icon: '🏅', name: '第12課・傳奇大魔導師', desc: '第12課三大工坊關卡全破！' }
  ];

  let svgUid = 0;
  function nextUid(prefix) {
    svgUid += 1;
    return `${prefix}_${svgUid}`;
  }

  function getGemMeta(gemId) {
    return GEMS.find((g) => g.id === gemId) || GEMS[0];
  }

  function getPotionMeta(potionId) {
    return POTIONS.find((p) => p.id === potionId) || POTIONS[0];
  }

  function getSpellMeta(spellId) {
    return SPELLS.find((s) => s.id === spellId) || SPELLS[0];
  }

  function getPetMeta(petId) {
    return PETS.find((p) => p.id === petId) || PETS[0];
  }

  function getLessonPet(lessonNum) {
    const ln = Math.max(1, Number(lessonNum) || 1);
    return PETS[(ln - 1) % 6] || PETS[0];
  }

  function hashCatalogId(itemId, catalog) {
    const s = String(itemId || '');
    let hash = 0;
    for (let i = 0; i < s.length; i += 1) {
      hash = ((hash * 31) + s.charCodeAt(i)) >>> 0;
    }
    return catalog[hash % catalog.length].id;
  }

  function pickGemForItem(itemId) {
    return hashCatalogId(itemId, GEMS);
  }

  function pickUncollectedFirst(preferredId, catalog, collectedMap) {
    if (collectedMap && typeof collectedMap === 'object' && (collectedMap[preferredId] || 0) > 0) {
      const missing = catalog.find((entry) => !(collectedMap[entry.id] > 0));
      if (missing) return missing.id;
    }
    return preferredId;
  }

  function pickPotionForItem(itemId, collectedMap = null) {
    const preferred = POTION_REWARD_MAP[itemId] || hashCatalogId(itemId, POTIONS);
    return pickUncollectedFirst(preferred, POTIONS, collectedMap);
  }

  function pickSpellForItem(itemId, collectedMap = null) {
    const preferred = hashCatalogId(itemId, SPELLS);
    return pickUncollectedFirst(preferred, SPELLS, collectedMap);
  }

  function renderCollectibleIMG(meta, folder, locked, lockedAlt) {
    if (locked) {
      return `
        <div class="gem-img-wrap gem-locked-wrap">
          <img class="alchemy-gem-img gem-locked" src="./images/${folder}/${meta.id}.png?v=40" alt="${lockedAlt}" draggable="false">
          <span class="gem-lock-q" aria-hidden="true">?</span>
        </div>
      `;
    }
    return `
      <div class="gem-img-wrap">
        <img class="alchemy-gem-img" src="./images/${folder}/${meta.id}.png?v=40" alt="${meta.name}" draggable="false">
      </div>
    `;
  }

  function renderGemSVG(gemId, locked = false) {
    return renderCollectibleIMG(getGemMeta(gemId), 'gems', locked, '未解鎖寶石');
  }

  function renderPotionSVG(potionId, locked = false) {
    return renderCollectibleIMG(getPotionMeta(potionId), 'potions', locked, '未調配魔藥');
  }

  function renderSpellSVG(spellId, locked = false) {
    return renderCollectibleIMG(getSpellMeta(spellId), 'spells', locked, '未習得魔法');
  }

  function renderPetSVG(petId, locked = false) {
    return renderCollectibleIMG(getPetMeta(petId), 'pets', locked, '未收服魔法寵物');
  }

  function renderFlaskSVG(color, zhuyin) {
    const id = nextUid('flask');
    const len = String(zhuyin || '').length;
    const fz = len >= 4 ? 22 : (len === 3 ? 25 : 29);
    const ty = len >= 4 ? 99 : 102;
    return `
      <svg class="alchemy-flask-svg" viewBox="0 0 130 148" aria-hidden="true">
        <defs>
          <linearGradient id="${id}_glass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.92"/>
            <stop offset="45%" stop-color="#E2E8F0" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#CBD5E1" stop-opacity="0.82"/>
          </linearGradient>
          <radialGradient id="${id}_liq" cx="38%" cy="35%" r="70%">
            <stop offset="0%" stop-color="#FFFFFF" stop-opacity="0.72"/>
            <stop offset="32%" stop-color="${color}" stop-opacity="0.94"/>
            <stop offset="100%" stop-color="${color}" stop-opacity="1"/>
          </radialGradient>
          <clipPath id="${id}_bulb">
            <circle cx="65" cy="94" r="44"/>
          </clipPath>
        </defs>
        <path d="M51,10 L79,10 L76,26 L54,26 Z" fill="#D97706" stroke="#78350F" stroke-width="2.5"/>
        <ellipse cx="65" cy="10" rx="14" ry="3.5" fill="#F59E0B" stroke="#78350F" stroke-width="2"/>
        <rect x="49" y="25" width="32" height="27" rx="4" fill="url(#${id}_glass)" stroke="#94A3B8" stroke-width="2.5"/>
        <rect x="44" y="22" width="42" height="8" rx="4" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2.5"/>
        <circle cx="65" cy="94" r="47" fill="url(#${id}_glass)" stroke="#FDE68A" stroke-width="3.5"/>
        <g clip-path="url(#${id}_bulb)">
          <path d="M12,78 Q40,70 65,78 T118,78 L118,145 L12,145 Z" fill="url(#${id}_liq)"/>
          <ellipse cx="65" cy="78" rx="44" ry="6" fill="#FFFFFF" opacity="0.35"/>
          <circle cx="42" cy="112" r="5" fill="#FFFFFF" opacity="0.45"/>
          <circle cx="84" cy="98" r="4" fill="#FFFFFF" opacity="0.5"/>
          <circle cx="68" cy="122" r="3" fill="#FFFFFF" opacity="0.4"/>
        </g>
        <rect x="14" y="68" width="102" height="48" rx="15" fill="#FFFDF5" stroke="#D97706" stroke-width="3"/>
        <text x="65" y="${ty}" text-anchor="middle" font-size="${fz}" font-weight="900" fill="#2E1A47" font-family="'M PLUS Rounded 1c','Noto Sans TC',sans-serif">${zhuyin}</text>
        <path d="M31,72 C25,84 26,104 35,116" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.72"/>
      </svg>
    `;
  }

  function renderCauldronSVG(mode = 'idle') {
    const id = nextUid('caul');
    const liqColor = mode === 'golden'
      ? '#FBBF24'
      : (mode === 'smoke' ? '#475569' : '#38BDF8');
    const liqHi = mode === 'golden'
      ? '#FEF3C7'
      : (mode === 'smoke' ? '#94A3B8' : '#BAE6FD');

    return `
      <svg class="alchemy-cauldron-svg" viewBox="0 0 220 175" aria-hidden="true">
        <defs>
          <radialGradient id="${id}_iron" cx="35%" cy="32%" r="72%">
            <stop offset="0%" stop-color="#4C3868"/>
            <stop offset="60%" stop-color="#27193C"/>
            <stop offset="100%" stop-color="#140C24"/>
          </radialGradient>
          <linearGradient id="${id}_gold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#D97706"/>
            <stop offset="50%" stop-color="#FDE047"/>
            <stop offset="100%" stop-color="#B45309"/>
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="160" rx="74" ry="12" fill="#F97316" opacity="0.4"/>
        <path d="M72,158 Q85,134 95,152 Q110,124 126,152 Q138,134 148,158 Z" fill="#FB923C"/>
        <path d="M88,158 Q100,140 110,152 Q122,138 132,158 Z" fill="#FDE047"/>
        <path d="M58,132 L48,158 L64,158 L72,136 Z" fill="#140C24"/>
        <path d="M162,132 L172,158 L156,158 L148,136 Z" fill="#140C24"/>
        <circle cx="34" cy="78" r="14" fill="none" stroke="url(#${id}_gold)" stroke-width="6"/>
        <circle cx="186" cy="78" r="14" fill="none" stroke="url(#${id}_gold)" stroke-width="6"/>
        <path d="M40,56 C30,112 58,148 110,148 C162,148 190,112 180,56 Z" fill="url(#${id}_iron)" stroke="#140C24" stroke-width="3"/>
        <path d="M42,82 Q110,96 178,82" fill="none" stroke="url(#${id}_gold)" stroke-width="5" opacity="0.92"/>
        <path d="M110,98 L114,108 L125,109 L117,116 L119,127 L110,121 L101,127 L103,116 L95,109 L106,108 Z" fill="url(#${id}_gold)"/>
        <ellipse cx="110" cy="54" rx="74" ry="18" fill="url(#${id}_gold)" stroke="#78350F" stroke-width="2.5"/>
        <ellipse cx="110" cy="54" rx="64" ry="13" fill="#0F172A"/>
        <ellipse cx="110" cy="55" rx="60" ry="11" fill="${liqColor}"/>
        <ellipse cx="96" cy="52" rx="22" ry="4.5" fill="${liqHi}" opacity="0.78"/>
        <circle cx="136" cy="48" r="4.5" fill="${liqHi}" opacity="0.88"/>
        <circle cx="82" cy="44" r="3.5" fill="${liqHi}" opacity="0.72"/>
      </svg>
    `;
  }

  function renderMagicCircleBgSVG() {
    return `<img class="arcane-ring-img" src="./images/fusion-circle-bg.png?v=40" alt="" aria-hidden="true" draggable="false">`;
  }

  return {
    GEMS,
    POTIONS,
    SPELLS,
    PETS,
    GRADE_PET_THEMES,
    TITLES,
    getGemMeta,
    getPotionMeta,
    getSpellMeta,
    getPetMeta,
    getPetEvolution,
    getLessonPet,
    pickGemForItem,
    pickPotionForItem,
    pickSpellForItem,
    renderGemSVG,
    renderPotionSVG,
    renderSpellSVG,
    renderPetSVG,
    renderFlaskSVG,
    renderCauldronSVG,
    renderMagicCircleBgSVG
  };
})();
