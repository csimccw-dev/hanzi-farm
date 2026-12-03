(() => {
  // ================= 1. COMPLETE SPATIAL LAYOUT CLASSIFIER =================
  const BT_CHARS = new Set([
    '榮', '營', '螢', '瑩',
    '分', '各', '吉', '名', '字', '忘', '念', '背', '案', '桌',
    '泰', '帶', '盒', '盆', '蛋', '袋', '掌', '然', '盜', '勢', '幕',
    '緊', '慕', '暮', '熱', '盤', '醬', '變', '當', '常', '堂', '鬱',
    '表', '哥', '想', '思', '忍', '怒', '忠', '急', '架', '駕', '梨', '犁',
    '婆', '幫', '照', '點', '賀', '臂', '壁', '煮', '盛', '盆'
  ]);

  const TB_CHARS = new Set([
    '筒', '竿', '景', '奇', '芳', '芭', '苦', '蒼', '菇', '蘑', '答', '等',
    '客', '容', '室', '審', '霜', '箱', '露', '零', '草', '花', '藍', '籃',
    '安', '百', '享', '京', '尚', '芝', '突', '苔', '南', '隻', '竟', '異',
    '富', '最', '菜', '華', '歲', '節', '罩', '義', '蒼', '蒸', '篇', '蔔',
    '蔬', '震', '舉', '薄', '羅', '蘿', '壽', '首', '黃', '嵐', '英', '秧', '菲',
    '爸', '芽', '茉', '蔓', '管', '茄', '蘆', '著', '暑', '星', '篷', '完', '完', '室'
  ]);

  const RL_CHARS = new Set([
    '刻', '效', '朗', '頂', '題', '彩', '刊', '剛', '利', '別', '到', '動',
    '助', '功', '勁', '領', '頭', '頸', '顏', '額', '歌', '歡', '欺', '鵝',
    '鴿', '鴨', '雞', '新', '斬', '對', '封', '翻', '離', '鄰', '都', '部',
    '郵', '邦', '切', '划', '印', '形', '刺', '既', '郁', '師', '項', '數',
    '匙', '敲', '故', '鬍', '胡', '判', '敏', '飄', '顆', '鋒', '戰', '政', '規', '視', '現', '勝'
  ]);

  const WRAP_OUT_CHARS = new Set([
    '遍', '逃', '迫', '通', '進', '近', '返', '退', '遠', '這', '追', '送',
    '迷', '過', '遇', '運', '道', '達', '違', '遙', '邊', '邏', '迅', '逛', '遲', '邁',
    '房', '扁', '扇', '底', '店', '座', '庭', '府', '廣', '廟', '龐', '尼', '廳',
    '困', '圓', '園', '國', '圖', '團', '圍', '開', '閉', '閒', '間', '閃', '闖', '爬',
    '超', '圍', '違', '遺', '避', '蓬', '週'
  ]);

  const WRAP_IN_CHARS = new Set(['問', '聞', '悶']);

  const TOP_RADICALS = new Set(['艹', '竹', '宀', '穴', '雨', '罒', '亠']);
  const RIGHT_RADICALS = new Set(['刂', '卩', '彡', '攵', '欠', '頁', '鳥', '隹', '斤', '寸', '阝']);
  const BOTTOM_RADICALS = new Set(['心', '皿', '灬', '呂', '玉']);
  const OUT_RADICALS = new Set(['囗', '辶', '走', '广', '戶', '尸', '門']);

  const prevLayoutFn = typeof window.getFusionLayout === 'function' ? window.getFusionLayout : null;
  window.getFusionLayout = function getFusionLayout(resultChar, stem, answerRadical) {
    const ch = String(resultChar || '').trim();
    const rad = String(answerRadical || '').trim();
    const st = String(stem || '').trim();
    if (st === '榮字頭' || BT_CHARS.has(ch)) {
      return { layout: 'bt', label: '上下結構・核心在上 ＋ 部首在下', radPlaceholder: '＋下部首' };
    }
    if (RL_CHARS.has(ch) && ch !== '題') {
      return { layout: 'rl', label: '左右結構・聲旁在左 ＋ 部首在右', radPlaceholder: '＋右部首' };
    }
    if (ch === '題') {
      return { layout: 'rl', label: '包圍結構・左半「是」 ＋ 右半「頁」', radPlaceholder: '＋右頁部' };
    }
    if (TB_CHARS.has(ch) || TOP_RADICALS.has(rad)) {
      return { layout: 'tb', label: '上下結構・部首在上 ＋ 核心在下', radPlaceholder: '＋上部首' };
    }
    if (WRAP_IN_CHARS.has(ch)) {
      return { layout: 'wrap-in', label: '包圍結構・外框 ＋ 部首在內', radPlaceholder: '＋內部首' };
    }
    if (WRAP_OUT_CHARS.has(ch) || OUT_RADICALS.has(rad)) {
      return { layout: 'wrap-out', label: '包圍結構・部首在外框包住核心', radPlaceholder: '＋外框部首' };
    }
    if (BOTTOM_RADICALS.has(rad)) {
      return { layout: 'bt', label: '上下結構・核心在上 ＋ 部首在下', radPlaceholder: '＋下部首' };
    }
    if (RIGHT_RADICALS.has(rad) && ch !== '郊' && !ch.startsWith('阿')) {
      return { layout: 'rl', label: '左右結構・聲旁在左 ＋ 部首在右', radPlaceholder: '＋右部首' };
    }
    if (prevLayoutFn) return prevLayoutFn(resultChar, stem, answerRadical);
    return { layout: 'lr', label: '左右結構・部首在左 ＋ 核心在右', radPlaceholder: '＋左部首' };
  };

  // Helper to render stem cleanly — including the stacked 火火 above 冖 SVG for 榮字頭
  window.renderFusionStemVisual = function renderFusionStemVisual(circle) {
    if (circle && circle.stemVisualType === 'rong-top') {
      return `
        <svg class="fusion-stem-svg" viewBox="0 0 110 72" aria-label="榮字頭（兩個火在冖上方）" role="img">
          <text x="30" y="34" text-anchor="middle" font-size="31" font-weight="900" fill="currentColor" font-family="'M PLUS Rounded 1c','Noto Sans TC',sans-serif">火</text>
          <text x="80" y="34" text-anchor="middle" font-size="31" font-weight="900" fill="currentColor" font-family="'M PLUS Rounded 1c','Noto Sans TC',sans-serif">火</text>
          <path d="M12 58 L12 44 L98 44 L92 56" fill="none" stroke="currentColor" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      `;
    }
    const raw = (circle && (circle.displayStem || circle.stem)) || '';
    return String(raw).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  };

  // ================= 2. RUNE BANK =================
  const RUNE_BANK = {
    '氵': { radical: '氵', name: '水元素', icon: '💧', color: '#3B82F6' },
    '木': { radical: '木', name: '木元素', icon: '🌳', color: '#10B981' },
    '禾': { radical: '禾', name: '禾元素', icon: '🌾', color: '#CA8A04' },
    '忄': { radical: '忄', name: '心元素', icon: '💗', color: '#EC4899' },
    '心': { radical: '心', name: '心底元素', icon: '❤️', color: '#EF4444' },
    '艹': { radical: '艹', name: '草元素', icon: '🌿', color: '#16A34A' },
    '竹': { radical: '竹', name: '竹元素', icon: '🎋', color: '#059669' },
    '虫': { radical: '虫', name: '虫元素', icon: '🪲', color: '#22C55E' },
    '玉': { radical: '玉', name: '玉石元素', icon: '💎', color: '#8B5CF6' },
    '呂': { radical: '呂', name: '營區呂', icon: '⛺', color: '#F59E0B' },
    '金': { radical: '金', name: '金元素', icon: '🪙', color: '#D97706' },
    '日': { radical: '日', name: '日光元素', icon: '☀️', color: '#F59E0B' },
    '目': { radical: '目', name: '目元素', icon: '👁️', color: '#0EA5E9' },
    '言': { radical: '言', name: '言元素', icon: '💬', color: '#8B5CF6' },
    '魚': { radical: '魚', name: '魚元素', icon: '🐳', color: '#0284C7' },
    '子': { radical: '子', name: '子元素', icon: '🧒', color: '#F59E0B' },
    '刂': { radical: '刂', name: '刀刃元素', icon: '🗡️', color: '#6366F1' },
    '亻': { radical: '亻', name: '人元素', icon: '🧑', color: '#F59E0B' },
    '扌': { radical: '扌', name: '手元素', icon: '✋', color: '#F97316' },
    '口': { radical: '口', name: '口元素', icon: '👄', color: '#EC4899' },
    '土': { radical: '土', name: '土元素', icon: '🪨', color: '#B45309' },
    '石': { radical: '石', name: '石元素', icon: '⛰️', color: '#64748B' },
    '食': { radical: '食', name: '食元素', icon: '🍚', color: '#F97316' },
    '火': { radical: '火', name: '火元素', icon: '🔥', color: '#EF4444' },
    '糸': { radical: '糸', name: '糸元素', icon: '🧵', color: '#8B5CF6' },
    '米': { radical: '米', name: '米元素', icon: '🌾', color: '#EAB308' },
    '月': { radical: '月', name: '月肉元素', icon: '🌙', color: '#6366F1' },
    '足': { radical: '足', name: '足元素', icon: '🦶', color: '#10B981' },
    '辶': { radical: '辶', name: '辵走路', icon: '👣', color: '#0EA5E9' },
    '車': { radical: '車', name: '車元素', icon: '🚗', color: '#0284C7' },
    '攵': { radical: '攵', name: '攴元素', icon: '📐', color: '#6366F1' },
    '頁': { radical: '頁', name: '頁頭元素', icon: '🙂', color: '#F59E0B' },
    '女': { radical: '女', name: '女元素', icon: '👧', color: '#EC4899' },
    '犬': { radical: '犭', name: '犬元素', icon: '🐺', color: '#D97706' },
    '犭': { radical: '犭', name: '犬元素', icon: '🐺', color: '#D97706' },
    '巾': { radical: '巾', name: '布巾元素', icon: '🧣', color: '#EC4899' },
    '貝': { radical: '貝', name: '貝財元素', icon: '🐚', color: '#F59E0B' },
    '山': { radical: '山', name: '山元素', icon: '🏔️', color: '#10B981' },
    '皿': { radical: '皿', name: '器皿元素', icon: '🥣', color: '#D97706' },
    '宀': { radical: '宀', name: '屋頂宀', icon: '🏠', color: '#10B981' },
    '广': { radical: '广', name: '屋宇广', icon: '🏛️', color: '#64748B' },
    '戶': { radical: '戶', name: '門戶元素', icon: '🚪', color: '#0EA5E9' },
    '彡': { radical: '彡', name: '彩筆彡', icon: '🎨', color: '#A855F7' },
    '彳': { radical: '彳', name: '雙人彳', icon: '🚶', color: '#0EA5E9' },
    '牛': { radical: '牛', name: '牛元素', icon: '🐮', color: '#B45309' },
    '大': { radical: '大', name: '大元素', icon: '🌟', color: '#8B5CF6' },
    '雨': { radical: '雨', name: '雨元素', icon: '🌧️', color: '#3B82F6' },
    '冫': { radical: '冫', name: '冰元素', icon: '❄️', color: '#38BDF8' },
    '風': { radical: '風', name: '風元素', icon: '🌬️', color: '#06B6D4' },
    '走': { radical: '走', name: '走元素', icon: '🏃', color: '#10B981' },
    '灬': { radical: '灬', name: '火底灬', icon: '🔥', color: '#F97316' },
    '衤': { radical: '衤', name: '衣元素', icon: '👕', color: '#0EA5E9' },
    '力': { radical: '力', name: '力元素', icon: '💪', color: '#EF4444' },
    '阝': { radical: '阝', name: '阜邑阝', icon: '⛰️', color: '#F59E0B' },
    '寸': { radical: '寸', name: '寸元素', icon: '📏', color: '#6366F1' },
    '戈': { radical: '戈', name: '戈元素', icon: '⚔️', color: '#DC2626' },
    '見': { radical: '見', name: '見元素', icon: '👀', color: '#0EA5E9' },
    '示': { radical: '示', name: '示神元素', icon: '🏮', color: '#EAB308' },
    '礻': { radical: '礻', name: '示旁元素', icon: '🏮', color: '#EAB308' },
    '囗': { radical: '囗', name: '圍框囗', icon: '🔲', color: '#10B981' },
    '舟': { radical: '舟', name: '船舟元素', icon: '⛵', color: '#0284C7' },
    '王': { radical: '王', name: '玉王旁', icon: '💎', color: '#8B5CF6' },
    '立': { radical: '立', name: '立元素', icon: '🧍', color: '#059669' },
    '尸': { radical: '尸', name: '屋檐尸', icon: '🏠', color: '#64748B' },
    '身': { radical: '身', name: '身元素', icon: '🏃', color: '#8B5CF6' },
    '弓': { radical: '弓', name: '弓元素', icon: '🏹', color: '#D97706' },
    '羽': { radical: '羽', name: '羽元素', icon: '🪶', color: '#0EA5E9' },
    '呂': { radical: '呂', name: '營區呂', icon: '⛺', color: '#F59E0B' },
    '玉': { radical: '玉', name: '玉石元素', icon: '💎', color: '#8B5CF6' },
    '禾': { radical: '禾', name: '禾元素', icon: '🌾', color: '#CA8A04' },
    '禾 ': { radical: '禾', name: '禾元素', icon: '🌾', color: '#CA8A04' },
    '馬': { radical: '馬', name: '馬元素', icon: '🐴', color: '#D97706' },
    '酉': { radical: '酉', name: '酒甕酉', icon: '🍶', color: '#8B5CF6' },
    '欠': { radical: '欠', name: '欠詠元素', icon: '🎶', color: '#EC4899' }
  };

  function getRuneObj(rad) {
    return RUNE_BANK[rad] || { radical: rad, name: `${rad}元素`, icon: '✨', color: '#8B5CF6' };
  }

  // ================= 3. CURATED SAME-COMPONENT FAMILIES (2..6 WORDS EACH) =================
  const FAM = {
    '肖': {
      stem: '肖',
      displayStem: '肖',
      subtitle: '這四個字都有共同聲旁「肖」，加上不同左部首就會變成意思完全不同的字喔！一起在同頁找出來！',
      tasks: [
        { res: '消', zy: 'ㄒㄧㄠ', rad: '氵', word: '消息', clue: '音訊、消失或溶化退去', tip: '「氵」＋「肖」＝「消」（消息、消失）' },
        { res: '梢', zy: 'ㄕㄠ', rad: '木', word: '樹梢', clue: '大樹枝幹最頂端的部分', tip: '「木」＋「肖」＝「梢」（樹梢、眉梢）' },
        { res: '稍', zy: 'ㄕㄠ', rad: '禾', word: '稍微', clue: '表示一點點、略微的程度', tip: '「禾」＋「肖」＝「稍」（稍微、稍等）' },
        { res: '悄', zy: 'ㄑㄧㄠ', rad: '忄', word: '悄然', clue: '安靜不出聲音、輕輕地', tip: '「忄」＋「肖」＝「悄」（悄然、靜悄悄）' }
      ]
    },
    '榮字頭': {
      stem: '榮字頭',
      displayStem: '榮字頭',
      stemVisualType: 'rong-top',
      subtitle: '上方都是兩個「火」加上「冖」（像燈火輝映），底下放上不同部件就能變出「光榮、露營、螢火蟲、晶瑩」四個好字！',
      tasks: [
        { res: '榮', zy: 'ㄖㄨㄥˊ', rad: '木', word: '光榮', clue: '榮耀體面、讓人引以為傲', tip: '上方「榮字頭」＋ 下方「木」＝「榮」（光榮、繁榮）' },
        { res: '營', zy: 'ㄧㄥˊ', rad: '呂', word: '露營', clue: '在戶外搭帳篷過夜休息', tip: '上方「榮字頭」＋ 下方「呂」＝「營」（露營、軍營）' },
        { res: '螢', zy: 'ㄧㄥˊ', rad: '虫', word: '螢火蟲', clue: '夏夜草叢裡會一閃一閃發亮的小動物', tip: '上方「榮字頭」＋ 下方「虫」＝「螢」（螢火蟲）' },
        { res: '瑩', zy: 'ㄧㄥˊ', rad: '玉', word: '晶瑩', clue: '像寶石一樣光潔透亮', tip: '上方「榮字頭」＋ 下方「玉」＝「瑩」（晶瑩剔透）' }
      ]
    },
    '同': {
      stem: '同',
      displayStem: '同',
      subtitle: '核心部件都是「同」，但有的部首在上面、有的部首在左邊，仔細看清楚方位並選出正確元素！',
      tasks: [
        { res: '筒', zy: 'ㄊㄨㄥˇ', rad: '竹', word: '筆筒', clue: '圓管狀用來裝筆的容器', tip: '「竹」在上 ＋ 「同」在下 ＝「筒」（筆筒、郵筒）' },
        { res: '洞', zy: 'ㄉㄨㄥˋ', rad: '氵', word: '山洞', clue: '山壁裡凹陷或貫穿的孔穴', tip: '「氵」在左 ＋ 「同」在右 ＝「洞」（山洞、破洞）' },
        { res: '銅', zy: 'ㄊㄨㄥˊ', rad: '金', word: '銅板', clue: '黃紅色金屬做成的硬幣或大鐘', tip: '「金」在左 ＋ 「同」在右 ＝「銅」（銅板、銅鐘）' }
      ]
    },
    '亥': {
      stem: '亥',
      displayStem: '亥',
      subtitle: '「亥」在右邊可組成「孩子、應該」，但「刻」字的「亥」在左邊、部首在右邊喔！看準結構來融合！',
      tasks: [
        { res: '孩', zy: 'ㄏㄞˊ', rad: '子', word: '孩子', clue: '快樂長大的小朋友', tip: '「子」在左 ＋ 「亥」在右 ＝「孩」（孩子）' },
        { res: '刻', zy: 'ㄎㄜˋ', rad: '刂', word: '立刻', clue: '一瞬間、馬上動手或雕琢記號', tip: '「亥」在左 ＋ 「刂」在右 ＝「刻」（立刻、雕刻）' },
        { res: '該', zy: 'ㄍㄞ', rad: '言', word: '應該', clue: '依照道理正應當這麼做', tip: '「言」在左 ＋ 「亥」在右 ＝「該」（應該）' }
      ]
    },
    '京': {
      stem: '京',
      displayStem: '京',
      subtitle: '共同部件是「京」！注意「風景」的部首是在「京」的上方喔，其餘詞語部首在左邊！',
      tasks: [
        { res: '涼', zy: 'ㄌㄧㄤˊ', rad: '氵', word: '清涼', clue: '微風吹來舒適不悶熱', tip: '「氵」在左 ＋ 「京」在右 ＝「涼」（清涼、涼爽）' },
        { res: '景', zy: 'ㄐㄧㄥˇ', rad: '日', word: '風景', clue: '陽光照耀下美麗的自然景色', tip: '「日」在上 ＋ 「京」在下 ＝「景」（風景、景色）' },
        { res: '諒', zy: 'ㄌㄧㄤˋ', rad: '言', word: '原諒', clue: '聽了道歉後寬容對方不再計較', tip: '「言」在左 ＋ 「京」在右 ＝「諒」（原諒、體諒）' },
        { res: '鯨', zy: 'ㄐㄧㄥ', rad: '魚', word: '鯨魚', clue: '生活在海洋裡體型巨大的哺乳動物', tip: '「魚」在左 ＋ 「京」在右 ＝「鯨」（鯨魚）' }
      ]
    },
    '青': {
      stem: '青', displayStem: '青',
      subtitle: '「青」是最經典的聲旁家族！把右邊的「青」加上不同左部首，一起變出四個常用字！',
      tasks: [
        { res: '清', zy: 'ㄑㄧㄥ', rad: '氵', word: '清潔', clue: '透明乾淨不混濁', tip: '「氵」＋「青」＝「清」（清潔、清水）' },
        { res: '晴', zy: 'ㄑㄧㄥˊ', rad: '日', word: '晴天', clue: '雨停放晴露出太陽的好天氣', tip: '「日」＋「青」＝「晴」（晴天）' },
        { res: '情', zy: 'ㄑㄧㄥˊ', rad: '忄', word: '心情', clue: '內心喜怒哀樂的感受', tip: '「忄」＋「青」＝「情」（心情、事情）' },
        { res: '睛', zy: 'ㄐㄧㄥ', rad: '目', word: '眼睛', clue: '用來觀看世界的身體器官', tip: '「目」＋「青」＝「睛」（眼睛）' }
      ]
    },
    '包': {
      stem: '包', displayStem: '包',
      subtitle: '都有部件「包」，加上不同元素就能變成吹出泡泡、吃飽或鞭炮喔！',
      tasks: [
        { res: '泡', zy: 'ㄆㄠˋ', rad: '氵', word: '泡茶', clue: '用水沖泡茶葉或吹出圓圓氣泡', tip: '「氵」＋「包」＝「泡」（泡茶、泡泡）' },
        { res: '飽', zy: 'ㄅㄠˇ', rad: '食', word: '吃飽', clue: '享用美味餐點後肚子很滿足', tip: '「食」＋「包」＝「飽」（吃飽、飽滿）' },
        { res: '炮', zy: 'ㄆㄠˋ', rad: '火', word: '鞭炮', clue: '過節點燃發出喜慶巨響', tip: '「火」＋「包」＝「炮」（鞭炮、大炮）' },
        { res: '抱', zy: 'ㄅㄠˋ', rad: '扌', word: '擁抱', clue: '張開雙臂緊緊摟住家人或寵物', tip: '「扌」＋「包」＝「抱」（擁抱）' }
      ]
    },
    '良': {
      stem: '良', displayStem: '良',
      subtitle: '共同部件「良」：注意「朗」的部首在右邊，另外三個字的部首在左邊！',
      tasks: [
        { res: '浪', zy: 'ㄌㄤˋ', rad: '氵', word: '浪花', clue: '大海拍打岸邊捲起的白色水花', tip: '「氵」＋「良」＝「浪」（浪花、海浪）' },
        { res: '朗', zy: 'ㄌㄤˇ', rad: '月', word: '晴朗', clue: '明亮清楚沒有烏雲遮蔽', tip: '「良」在左 ＋「月」在右 ＝「朗」（晴朗、朗讀）' },
        { res: '狼', zy: 'ㄌㄤˊ', rad: '犭', word: '野狼', clue: '在荒野奔跑嚎叫的野生動物', tip: '「犭」＋「良」＝「狼」（野狼）' },
        { res: '娘', zy: 'ㄋㄧㄤˊ', rad: '女', word: '姑娘', clue: '親切稱呼年輕女孩或阿姨', tip: '「女」＋「良」＝「娘」（姑娘、新娘）' }
      ]
    },
    '喿': {
      stem: '喿', displayStem: '喿',
      subtitle: '右邊都是「喿」，一起根據生活意思辨認左邊應該放哪一種元素！',
      tasks: [
        { res: '澡', zy: 'ㄗㄠˇ', rad: '氵', word: '洗澡', clue: '天天把身體洗得香香淨淨', tip: '「氵」＋「喿」＝「澡」（洗澡）' },
        { res: '燥', zy: 'ㄗㄠˋ', rad: '火', word: '乾燥', clue: '缺乏水分非常乾渴', tip: '「火」＋「喿」＝「燥」（乾燥、枯燥）' },
        { res: '躁', zy: 'ㄗㄠˋ', rad: '足', word: '急躁', clue: '心裡不安著急得一直想跺腳', tip: '「足」＋「喿」＝「躁」（急躁、暴躁）' },
        { res: '噪', zy: 'ㄗㄠˋ', rad: '口', word: '噪音', clue: '雜亂又大聲讓人耳朵不舒服的聲音', tip: '「口」＋「喿」＝「噪」（噪音）' }
      ]
    },
    '莫': {
      stem: '莫', displayStem: '莫',
      subtitle: '注意「摸」的部首在左邊，而「幕、慕、暮」的部首都在「莫」的正下方！',
      tasks: [
        { res: '摸', zy: 'ㄇㄛ', rad: '扌', word: '撫摸', clue: '伸出雙手輕輕碰觸毛孩的頭', tip: '「扌」在左 ＋「莫」在右 ＝「摸」（撫摸）' },
        { res: '幕', zy: 'ㄇㄨˋ', rad: '巾', word: '螢幕', clue: '電腦畫面或舞台上的布簾', tip: '「莫」在上 ＋「巾」在下 ＝「幕」（螢幕、開幕）' },
        { res: '慕', zy: 'ㄇㄨˋ', rad: '心', word: '羨慕', clue: '打從心底覺得好棒而佩服嚮往', tip: '「莫」在上 ＋「心」在下 ＝「慕」（羨慕、敬慕）' },
        { res: '暮', zy: 'ㄇㄨˋ', rad: '日', word: '日暮', clue: '太陽快下山的黃昏傍晚時刻', tip: '「莫」在上 ＋「日」在下 ＝「暮」（日暮、暮色）' }
      ]
    },
    '方': {
      stem: '方', displayStem: '方',
      subtitle: '共同部件是「方」！看清楚部首在左邊、上邊還是外面屋頂，把四個字排出來！',
      tasks: [
        { res: '訪', zy: 'ㄈㄤˇ', rad: '言', word: '拜訪', clue: '登門去問候看望親友', tip: '「言」＋「方」＝「訪」（拜訪、訪問）' },
        { res: '芳', zy: 'ㄈㄤ', rad: '艹', word: '芬芳', clue: '花草飄散出迷人的香氣', tip: '「艹」在上 ＋「方」在下 ＝「芳」（芬芳）' },
        { res: '仿', zy: 'ㄈㄤˇ', rad: '亻', word: '模仿', clue: '學習別人的動作或樣子', tip: '「亻」＋「方」＝「仿」（模仿）' },
        { res: '房', zy: 'ㄈㄤˊ', rad: '戶', word: '房間', clue: '屋子裡面隔開居住的空間', tip: '「戶」在外包住「方」＝「房」（房間、書房）' }
      ]
    },
    '交': {
      stem: '交', displayStem: '交',
      subtitle: '都有「交」部件！「效」的部首在右邊，「校、較、咬」的部首則在左邊！',
      tasks: [
        { res: '校', zy: 'ㄒㄧㄠˋ', rad: '木', word: '學校', clue: '每天上課讀書學習的好地方', tip: '「木」＋「交」＝「校」（學校、校園）' },
        { res: '較', zy: 'ㄐㄧㄠˋ', rad: '車', word: '比較', clue: '把兩個事物並列觀察高低長短', tip: '「車」＋「交」＝「較」（比較）' },
        { res: '咬', zy: 'ㄧㄠˇ', rad: '口', word: '咬一口', clue: '用牙齒用力合起來嚙住食物', tip: '「口」＋「交」＝「咬」（咬一口）' },
        { res: '效', zy: 'ㄒㄧㄠˋ', rad: '攵', word: '效果', clue: '努力之後產生的好成果或作用', tip: '「交」在左 ＋「攵」在右 ＝「效」（效果）' }
      ]
    },
    '丁': {
      stem: '丁', displayStem: '丁',
      subtitle: '共同部件「丁」！注意「頂」的部首在右邊，「訂、盯、打」的部首在左邊！',
      tasks: [
        { res: '頂', zy: 'ㄉㄧㄥˇ', rad: '頁', word: '山頂', clue: '山峰最上方、最高的地方', tip: '「丁」在左 ＋「頁」在右 ＝「頂」（山頂、頭頂）' },
        { res: '訂', zy: 'ㄉㄧㄥˋ', rad: '言', word: '訂正', clue: '把寫錯的地方修正改好或約定', tip: '「言」＋「丁」＝「訂」（訂正）' },
        { res: '盯', zy: 'ㄉㄧㄥ', rad: '目', word: '盯著看', clue: '集中精神睜大眼睛看著', tip: '「目」＋「丁」＝「盯」（盯著看）' },
        { res: '打', zy: 'ㄉㄚˇ', rad: '扌', word: '打開', clue: '用手拍擊或開啟門窗盒子', tip: '「扌」＋「丁」＝「打」（打開、打球）' }
      ]
    },
    '干': {
      stem: '干', displayStem: '干',
      subtitle: '共同部件「干」加上不同偏旁，變成細竹竿、木欄杆、流汗等常用字！',
      tasks: [
        { res: '竿', zy: 'ㄍㄢ', rad: '竹', word: '竹竿', clue: '用細長竹子做成的釣竿或長棍', tip: '「竹」在上 ＋「干」在下 ＝「竿」（竹竿、釣竿）' },
        { res: '杆', zy: 'ㄍㄢ', rad: '木', word: '欄杆', clue: '木頭立成的圍欄或旗杆', tip: '「木」＋「干」＝「杆」（欄杆、旗杆）' },
        { res: '汗', zy: 'ㄏㄢˋ', rad: '氵', word: '流汗', clue: '跑步運動後額頭流出的水珠', tip: '「氵」＋「干」＝「汗」（流汗）' }
      ]
    },
    '采': {
      stem: '采', displayStem: '采',
      subtitle: '「采」家族大集結！「彩」的部首在右邊，「踩、睬」的部首在左邊，「菜」的部首在最上面！',
      tasks: [
        { res: '彩', zy: 'ㄘㄞˇ', rad: '彡', word: '彩虹', clue: '雨過天晴天空出現七色光弧', tip: '「采」在左 ＋「彡」在右 ＝「彩」（彩虹）' },
        { res: '踩', zy: 'ㄘㄞˇ', rad: '足', word: '踩踏', clue: '舉起腳板踏在地墊或階梯上', tip: '「足」＋「采」＝「踩」（踩踏）' },
        { res: '睬', zy: 'ㄘㄞˇ', rad: '目', word: '理睬', clue: '轉過頭看看別人並回應對方', tip: '「目」＋「采」＝「睬」（理睬）' },
        { res: '菜', zy: 'ㄘㄞˋ', rad: '艹', word: '青菜', clue: '餐桌上營養好吃的植物蔬菜', tip: '「艹」在上 ＋「采」在下 ＝「菜」（青菜、菜色）' }
      ]
    },
    '每': {
      stem: '每', displayStem: '每',
      subtitle: '以「每」為核心，加上左部首就能變成海邊的大海、梅花和後悔！',
      tasks: [
        { res: '海', zy: 'ㄏㄞˇ', rad: '氵', word: '大海', clue: '遼闊無邊際的藍色大海洋', tip: '「氵」＋「每」＝「海」（大海、海洋）' },
        { res: '梅', zy: 'ㄇㄟˊ', rad: '木', word: '梅花', clue: '冬天越冷開得越香的花樹', tip: '「木」＋「每」＝「梅」（梅花、烏梅）' },
        { res: '悔', zy: 'ㄏㄨㄟˇ', rad: '忄', word: '後悔', clue: '發現自己做錯了感到懊惱抱歉', tip: '「忄」＋「每」＝「悔」（後悔）' }
      ]
    },
    '主': {
      stem: '主', displayStem: '主',
      subtitle: '把右邊的核心「主」加上左部首，就能拼出居住、注意與柱子！',
      tasks: [
        { res: '住', zy: 'ㄓㄨˋ', rad: '亻', word: '居住', clue: '人待在安穩的家裡過生活', tip: '「亻」＋「主」＝「住」（居住、記住）' },
        { res: '注', zy: 'ㄓㄨˋ', rad: '氵', word: '注意', clue: '集中精神留心觀察或灌注液體', tip: '「氵」＋「主」＝「注」（注意、專注）' },
        { res: '柱', zy: 'ㄓㄨˋ', rad: '木', word: '柱子', clue: '直立支撐房屋屋頂的粗木梁', tip: '「木」＋「主」＝「柱」（柱子）' }
      ]
    },
    '巴': {
      stem: '巴', displayStem: '巴',
      subtitle: '都有「巴」部件！「芭」的部首在上面，另外兩個字的部首在左邊！',
      tasks: [
        { res: '把', zy: 'ㄅㄚˇ', rad: '扌', word: '把握', clue: '用力抓握住或緊緊抓住機會', tip: '「扌」＋「巴」＝「把」（把握、把手）' },
        { res: '吧', zy: '˙ㄅㄚ', rad: '口', word: '好吧', clue: '開口說話時放在句尾的語氣助詞', tip: '「口」＋「巴」＝「吧」（好吧、走吧）' },
        { res: '芭', zy: 'ㄅㄚ', rad: '艹', word: '芭樂', clue: '清脆香甜的綠色植物水果', tip: '「艹」在上 ＋「巴」在下 ＝「芭」（芭樂、芭蕉）' }
      ]
    },
    '分': {
      stem: '分', displayStem: '分',
      subtitle: '以「分」為核心！「盆」的部首在正下方，「份、紛、粉」的部首在左邊！',
      tasks: [
        { res: '份', zy: 'ㄈㄣˋ', rad: '亻', word: '一份', clue: '分給每個人的數量單元', tip: '「亻」＋「分」＝「份」（一份、月份）' },
        { res: '紛', zy: 'ㄈㄣ', rad: '糸', word: '繽紛', clue: '彩帶花朵飛舞得豐富熱鬧', tip: '「糸」＋「分」＝「紛」（繽紛、紛紛）' },
        { res: '粉', zy: 'ㄈㄣˇ', rad: '米', word: '粉筆', clue: '研磨成細末的白色米麵或粉筆', tip: '「米」＋「分」＝「粉」（粉筆、麵粉）' },
        { res: '盆', zy: 'ㄆㄣˊ', rad: '皿', word: '花盆', clue: '用來種花或裝水洗臉的深底容器', tip: '「分」在上 ＋「皿」在下 ＝「盆」（花盆、臉盆）' }
      ]
    },
    '皮': {
      stem: '皮', displayStem: '皮',
      subtitle: '核心「皮」加上不同左部首，拼出水上波浪、山坡、打破與披風！',
      tasks: [
        { res: '波', zy: 'ㄅㄛ', rad: '氵', word: '波浪', clue: '湖面或海面上隨風起伏的水紋', tip: '「氵」＋「皮」＝「波」（波浪）' },
        { res: '坡', zy: 'ㄆㄛ', rad: '土', word: '山坡', clue: '傾斜往上延伸的土地斜坡', tip: '「土」＋「皮」＝「坡」（山坡）' },
        { res: '破', zy: 'ㄆㄛˋ', rad: '石', word: '打破', clue: '原本完整的物品碎裂開了', tip: '「石」＋「皮」＝「破」（打破、破洞）' },
        { res: '披', zy: 'ㄆㄧ', rad: '扌', word: '披風', clue: '輕輕披掛在肩膀上保暖的衣物', tip: '「扌」＋「皮」＝「披」（披風）' }
      ]
    },
    '台': {
      stem: '台', displayStem: '台',
      subtitle: '「台」字家族！「苔」的部首在正上方，其餘三個字的部首在左邊！',
      tasks: [
        { res: '抬', zy: 'ㄊㄞˊ', rad: '扌', word: '抬頭', clue: '把視線往上揚起或用手搬高', tip: '「扌」＋「台」＝「抬」（抬頭、抬起）' },
        { res: '治', zy: 'ㄓˋ', rad: '氵', word: '治水', clue: '疏導洪水或照顧醫病恢復健康', tip: '「氵」＋「台」＝「治」（治水、治療）' },
        { res: '始', zy: 'ㄕˇ', rad: '女', word: '開始', clue: '故事或遊戲剛展開的第一步', tip: '「女」＋「台」＝「始」（開始、始終）' },
        { res: '苔', zy: 'ㄊㄞˊ', rad: '艹', word: '海苔', clue: '海中或石頭上綠色薄脆的植物', tip: '「艹」在上 ＋「台」在下 ＝「苔」（海苔、青苔）' }
      ]
    },
    '半': {
      stem: '半', displayStem: '半',
      subtitle: '以「半」為核心！「判」的部首在右邊，「伴、拌、胖」的部首在左邊！',
      tasks: [
        { res: '伴', zy: 'ㄅㄢˋ', rad: '亻', word: '夥伴', clue: '彼此陪伴、一起冒險的好朋友', tip: '「亻」＋「半」＝「伴」（夥伴、陪伴）' },
        { res: '拌', zy: 'ㄅㄢˋ', rad: '扌', word: '攪拌', clue: '拿起湯匙均勻調和醬汁沙拉', tip: '「扌」＋「半」＝「拌」（攪拌）' },
        { res: '胖', zy: 'ㄆㄤˋ', rad: '月', word: '胖嘟嘟', clue: '臉頰或身體圓滾滾好可愛', tip: '「月」＋「半」＝「胖」（胖嘟嘟）' },
        { res: '判', zy: 'ㄆㄢˋ', rad: '刂', word: '判斷', clue: '清楚分別並裁決事情是非', tip: '「半」在左 ＋「刂」在右 ＝「判」（判斷、裁判）' }
      ]
    },
    '平': {
      stem: '平', displayStem: '平',
      subtitle: '把「平」加上左部首，就會變出評分、草坪與秤重量的秤喔！',
      tasks: [
        { res: '評', zy: 'ㄆㄧㄥˊ', rad: '言', word: '評分', clue: '公平地說出優點或給出分數', tip: '「言」＋「平」＝「評」（評分、評審）' },
        { res: '坪', zy: 'ㄆㄧㄥˊ', rad: '土', word: '草坪', clue: '一大片平整青綠的公園草地', tip: '「土」＋「平」＝「坪」（草坪）' },
        { res: '秤', zy: 'ㄔㄥˋ', rad: '禾', word: '磅秤', clue: '量測水果或包裹有多重的工具', tip: '「禾」＋「平」＝「秤」（磅秤、天秤）' }
      ]
    },
    '寺': {
      stem: '寺', displayStem: '寺',
      subtitle: '都是「寺」部件家族，看看加上太陽、走路或動物偏旁會變成什麼字！',
      tasks: [
        { res: '時', zy: 'ㄕˊ', rad: '日', word: '時間', clue: '鐘錶走動的光陰與時刻', tip: '「日」＋「寺」＝「時」（時間、時候）' },
        { res: '待', zy: 'ㄉㄞˋ', rad: '彳', word: '等待', clue: '在原地停下腳步盼望朋友來到', tip: '「彳」＋「寺」＝「待」（等待）' },
        { res: '特', zy: 'ㄊㄜˋ', rad: '牛', word: '特別', clue: '與眾不同、非常獨特出眾', tip: '「牛」＋「寺」＝「特」（特別、特色）' },
        { res: '詩', zy: 'ㄕ', rad: '言', word: '唐詩', clue: '押韻優美、念起來好聽的文學句子', tip: '「言」＋「寺」＝「詩」（唐詩、古詩）' }
      ]
    },
    '兆': {
      stem: '兆', displayStem: '兆',
      subtitle: '以「兆」為核心！「逃」是「辶」從外面包住，「跳、桃、挑」的部首在左邊！',
      tasks: [
        { res: '跳', zy: 'ㄊㄧㄠˋ', rad: '足', word: '跳躍', clue: '雙腳蹬離地面高高彈起', tip: '「足」＋「兆」＝「跳」（跳躍、跳高）' },
        { res: '逃', zy: 'ㄊㄠˊ', rad: '辶', word: '逃走', clue: '遇見危險趕緊離開跑走', tip: '「辶」外包 ＋「兆」＝「逃」（逃走）' },
        { res: '桃', zy: 'ㄊㄠˊ', rad: '木', word: '桃子', clue: '果樹上粉紅多汁的水蜜桃', tip: '「木」＋「兆」＝「桃」（桃子）' },
        { res: '挑', zy: 'ㄊㄧㄠ', rad: '扌', word: '挑選', clue: '仔細選擇最喜歡的一樣東西', tip: '「扌」＋「兆」＝「挑」（挑選、挑戰）' }
      ]
    },
    '申': {
      stem: '申', displayStem: '申',
      subtitle: '共同部件「申」！注意「審」是屋頂部首在正上方，其餘三個在左邊！',
      tasks: [
        { res: '伸', zy: 'ㄕㄣ', rad: '亻', word: '伸展', clue: '把手腳張開拉直舒展筋骨', tip: '「亻」＋「申」＝「伸」（伸展）' },
        { res: '紳', zy: 'ㄕㄣ', rad: '糸', word: '紳士', clue: '舉止有禮貌、服裝整齊的男士', tip: '「糸」＋「申」＝「紳」（紳士）' },
        { res: '審', zy: 'ㄕㄣˇ', rad: '宀', word: '審題', clue: '在安靜室內仔細檢視題目內容', tip: '「宀」在上 ＋「申」在下 ＝「審」（審題、評審）' }
      ]
    },
    '古': {
      stem: '古', displayStem: '古',
      subtitle: '「古」家族大集合！「苦」的部首在上方，「故」在右邊，「枯、姑」在左邊！',
      tasks: [
        { res: '枯', zy: 'ㄎㄨ', rad: '木', word: '枯黃', clue: '花草樹木缺水乾涸失去翠綠', tip: '「木」＋「古」＝「枯」（枯黃）' },
        { res: '姑', zy: 'ㄍㄨ', rad: '女', word: '姑丈', clue: '對爸爸姊妹或親戚長輩的稱呼', tip: '「女」＋「古」＝「姑」（姑丈、姑姑）' },
        { res: '苦', zy: 'ㄎㄨˇ', rad: '艹', word: '吃苦', clue: '像中藥或苦瓜般不容易的味道', tip: '「艹」在上 ＋「古」在下 ＝「苦」（吃苦、苦瓜）' },
        { res: '故', zy: 'ㄍㄨˋ', rad: '攵', word: '故事', clue: '精彩動人的情節或從前舊事', tip: '「古」在左 ＋「攵」在右 ＝「故」（故事、故鄉）' }
      ]
    },
    '工': {
      stem: '工', displayStem: '工',
      subtitle: '核心「工」字家族！注意「功」在右邊，「江、紅、虹」在左邊！',
      tasks: [
        { res: '江', zy: 'ㄐㄧㄤ', rad: '氵', word: '大江', clue: '長長寬廣、奔流到大海的大河川', tip: '「氵」＋「工」＝「江」（大江、江河）' },
        { res: '紅', zy: 'ㄏㄨㄥˊ', rad: '糸', word: '紅色', clue: '過年春聯與蘋果的喜氣顏色', tip: '「糸」＋「工」＝「紅」（紅色）' },
        { res: '虹', zy: 'ㄏㄨㄥˊ', rad: '虫', word: '彩虹', clue: '雨停放晴掛在天空的七彩弧橋', tip: '「虫」＋「工」＝「虹」（彩虹）' },
        { res: '功', zy: 'ㄍㄨㄥ', rad: '力', word: '功課', clue: '花力氣認真學習或得到的成就', tip: '「工」在左 ＋「力」在右 ＝「功」（功課、成功）' }
      ]
    },
    '扁': {
      stem: '扁', displayStem: '扁',
      subtitle: '以「扁」為核心！看準「遍」在外框包住、「篇」在上面、「編、偏」在左邊！',
      tasks: [
        { res: '遍', zy: 'ㄅㄧㄢˋ', rad: '辶', word: '普遍', clue: '到處走遍全都有、很常見', tip: '「辶」外包 ＋「扁」＝「遍」（普遍、走遍）' },
        { res: '編', zy: 'ㄅㄧㄢ', rad: '糸', word: '編織', clue: '把毛線彩帶交叉織出圖案或寫書', tip: '「糸」＋「扁」＝「編」（編織、編寫）' },
        { res: '篇', zy: 'ㄆㄧㄢ', rad: '竹', word: '篇章', clue: '文章段落的計量詞（古書竹簡）', tip: '「竹」在上 ＋「扁」在下 ＝「篇」（一篇、篇章）' },
        { res: '偏', zy: 'ㄆㄧㄢ', rad: '亻', word: '偏心', clue: '歪斜不正、偏向某一邊', tip: '「亻」＋「扁」＝「偏」（偏心、偏遠）' }
      ]
    },
    '各': {
      stem: '各', displayStem: '各',
      subtitle: '「各」字大合體！「客」是屋頂在正上方，其餘三個的部首在左邊！',
      tasks: [
        { res: '客', zy: 'ㄎㄜˋ', rad: '宀', word: '客人', clue: '走進家門來作客拜訪的朋友', tip: '「宀」在上 ＋「各」在下 ＝「客」（客人、請客）' },
        { res: '格', zy: 'ㄍㄜˊ', rad: '木', word: '格子', clue: '整齊方正的小方塊（九宮格）', tip: '「木」＋「各」＝「格」（格子、及格）' },
        { res: '路', zy: 'ㄌㄨˋ', rad: '足', word: '道路', clue: '用雙腳一步步走過的寬敞大街', tip: '「足」＋「各」＝「路」（道路、馬路）' },
        { res: '烙', zy: 'ㄌㄠˋ', rad: '火', word: '烙餅', clue: '用火在平底鍋上煎烤香酥麵餅', tip: '「火」＋「各」＝「烙」（烙餅）' }
      ]
    },
    '是': {
      stem: '是', displayStem: '是',
      subtitle: '核心「是」字！「題」是右邊有「頁」部，「提、堤」則是左邊有偏旁！',
      tasks: [
        { res: '提', zy: 'ㄊㄧˊ', rad: '扌', word: '提醒', clue: '用手舉起或主動關懷叮嚀朋友', tip: '「扌」＋「是」＝「提」（提醒、提水）' },
        { res: '題', zy: 'ㄊㄧˊ', rad: '頁', word: '題目', clue: '課本上待解答的問題與考題', tip: '「是」在左 ＋「頁」在右 ＝「題」（題目、問題）' },
        { res: '堤', zy: 'ㄊㄧˊ', rad: '土', word: '河堤', clue: '河邊用泥土高高築起的防洪建築', tip: '「土」＋「是」＝「堤」（河堤、堤防）' }
      ]
    },
    '白': {
      stem: '白', displayStem: '白',
      subtitle: '都有部件「白」！「迫」是「辶」包住右邊的「白」，「怕、拍、伯」則在左邊！',
      tasks: [
        { res: '怕', zy: 'ㄆㄚˋ', rad: '忄', word: '害怕', clue: '遇到黑漆漆或打雷心裡感到恐懼', tip: '「忄」＋「白」＝「怕」（害怕）' },
        { res: '拍', zy: 'ㄆㄞ', rad: '扌', word: '拍手', clue: '雙手合掌鼓掌喝采或拍照', tip: '「扌」＋「白」＝「拍」（拍手、拍球）' },
        { res: '迫', zy: 'ㄆㄛˋ', rad: '辶', word: '迫不及待', clue: '心情著急緊迫一刻都不想等', tip: '「辶」外包 ＋「白」＝「迫」（迫不及待）' },
        { res: '伯', zy: 'ㄅㄛˊ', rad: '亻', word: '伯父', clue: '爸爸的哥哥稱為大伯或伯父', tip: '「亻」＋「白」＝「伯」（伯父）' }
      ]
    },
    '才': {
      stem: '才', displayStem: '才',
      subtitle: '以「才」為聲旁（念 ㄘㄞˊ），看左邊元素決定它是木材食材還是金銀財寶！',
      tasks: [
        { res: '材', zy: 'ㄘㄞˊ', rad: '木', word: '食材', clue: '做料理的原料或木料品質', tip: '「木」＋「才」＝「材」（食材、木材）' },
        { res: '財', zy: 'ㄘㄞˊ', rad: '貝', word: '財寶', clue: '珍貴的寶藏與零用金錢', tip: '「貝」＋「才」＝「財」（財寶、發財）' }
      ]
    },
    '谷': {
      stem: '谷', displayStem: '谷',
      subtitle: '都有部件「谷」！「容」是屋頂在正上方，「浴、俗」的部首在左邊！',
      tasks: [
        { res: '浴', zy: 'ㄩˋ', rad: '氵', word: '沐浴', clue: '進浴室洗去灰塵舒舒服服泡澡', tip: '「氵」＋「谷」＝「浴」（沐浴、浴室）' },
        { res: '俗', zy: 'ㄙㄨˊ', rad: '亻', word: '風俗', clue: '地方代代流傳的生活習慣', tip: '「亻」＋「谷」＝「俗」（風俗、習俗）' },
        { res: '容', zy: 'ㄖㄨㄥˊ', rad: '宀', word: '容易', clue: '不困難、寬大接納一切', tip: '「宀」在上 ＋「谷」在下 ＝「容」（容易、包容）' }
      ]
    },
    '荒': {
      stem: '荒', displayStem: '荒',
      subtitle: '「荒」字偏旁練習，看看加上哪個偏旁分別表示心慌或說謊！',
      tasks: [
        { res: '慌', zy: 'ㄏㄨㄤ', rad: '忄', word: '慌張', clue: '心裡突然七上八下緊張不安', tip: '「忄」＋「荒」＝「慌」（慌張）' },
        { res: '謊', zy: 'ㄏㄨㄤˇ', rad: '言', word: '說謊', clue: '嘴巴沒有說實話欺騙別人', tip: '「言」＋「荒」＝「謊」（說謊）' }
      ]
    },
    '氏': {
      stem: '氏', displayStem: '氏',
      subtitle: '注意三個字的差異：「紙、低」在左邊，「底」則是上面屋簷包著裏面（末筆還多一點）！',
      tasks: [
        { res: '紙', zy: 'ㄓˇ', rad: '糸', word: '白紙', clue: '書寫畫圖與做紙飛機的薄頁', tip: '「糸」＋「氏」＝「紙」（白紙、紙張）' },
        { res: '底', zy: 'ㄉㄧˇ', rad: '广', word: '海底', clue: '物體或大海最下端深處', tip: '「广」外包 ＋「氏」＝「底」（海底、底下）' },
        { res: '低', zy: 'ㄉㄧ', rad: '亻', word: '高低', clue: '位置靠近地面、高度不高', tip: '「亻」＋「氏」＝「低」（高低、低頭）' }
      ]
    },
    '迷': {
      stem: '迷', displayStem: '迷',
      subtitle: '以「迷」為核心，用言語或聲音表達不同意思！',
      tasks: [
        { res: '謎', zy: 'ㄇㄧˊ', rad: '言', word: '謎語', clue: '需要動腦筋猜出答案的小問題', tip: '「言」＋「迷」＝「謎」（謎語、字謎）' },
        { res: '咪', zy: 'ㄇㄧ', rad: '口', word: '小貓咪', clue: '可愛的小貓咪喵喵叫聲', tip: '「口」＋「迷」＝「咪」（小貓咪、笑咪咪）' }
      ]
    },
    '昔': {
      stem: '昔', displayStem: '昔',
      subtitle: '右半部都是「昔」！選對左部首就能拼出惜、借、錯、醋四個字！',
      tasks: [
        { res: '借', zy: 'ㄐㄧㄝˋ', rad: '亻', word: '借書', clue: '請別人暫時出借東西來使用', tip: '「亻」＋「昔」＝「借」（借書）' },
        { res: '惜', zy: 'ㄒㄧˊ', rad: '忄', word: '愛惜', clue: '心裡捨不得而珍重保護事物', tip: '「忄」＋「昔」＝「惜」（愛惜、可惜）' },
        { res: '錯', zy: 'ㄘㄨㄛˋ', rad: '金', word: '錯誤', clue: '不正確、需要修正的地方', tip: '「金」＋「昔」＝「錯」（錯誤、不錯）' },
        { res: '醋', zy: 'ㄘㄨˋ', rad: '酉', word: '烏醋', clue: '酸酸開胃的廚房液體調味料', tip: '「酉」＋「昔」＝「醋」（烏醋、醋飯）' }
      ]
    },
    '可': {
      stem: '可', displayStem: '可',
      subtitle: '「可」字家族！「奇」的部首在上方，「河、何」在左邊，「歌」是兩個可加右邊欠！',
      tasks: [
        { res: '奇', zy: 'ㄑㄧˊ', rad: '大', word: '奇妙', clue: '非常神奇少見令人驚喜', tip: '「大」在上 ＋「可」在下 ＝「奇」（奇妙、奇怪）' },
        { res: '河', zy: 'ㄏㄜˊ', rad: '氵', word: '小河', clue: '在地面蜿蜒流動的水流通道', tip: '「氵」＋「可」＝「河」（小河、河水）' },
        { res: '何', zy: 'ㄏㄜˊ', rad: '亻', word: '如何', clue: '疑問代詞，詢問為什麼或怎麼樣', tip: '「亻」＋「可」＝「何」（如何、為何）' }
      ]
    },
    '倉': {
      stem: '倉', displayStem: '倉',
      subtitle: '「倉」在右或在下：「蒼」草字頭在上方，「搶、槍」部首在左邊！',
      tasks: [
        { res: '搶', zy: 'ㄑㄧㄤˇ', rad: '扌', word: '搶答', clue: '伸手趕在別人前面舉手回答', tip: '「扌」＋「倉」＝「搶」（搶答、搶先）' },
        { res: '槍', zy: 'ㄑㄧㄤ', rad: '木', word: '水槍', clue: '夏天玩水發射水柱的玩具', tip: '「木」＋「倉」＝「槍」（水槍）' },
        { res: '蒼', zy: 'ㄘㄤ', rad: '艹', word: '蒼翠', clue: '森林草木呈現深綠茂密之色', tip: '「艹」在上 ＋「倉」在下 ＝「蒼」（蒼翠、蒼蠅）' }
      ]
    },
    '永': {
      stem: '永', displayStem: '永',
      subtitle: '以「永」為核心，水裡的是「泳」，用語言吟詩的是「詠」！',
      tasks: [
        { res: '泳', zy: 'ㄩㄥˇ', rad: '氵', word: '游泳', clue: '在水池中划水前進的清涼運動', tip: '「氵」＋「永」＝「泳」（游泳）' },
        { res: '詠', zy: 'ㄩㄥˇ', rad: '言', word: '詠鵝', clue: '用優美的聲調朗誦詩歌', tip: '「言」＋「永」＝「詠」（詠鵝、歌詠）' }
      ]
    },
    '合': {
      stem: '合', displayStem: '合',
      subtitle: '「合」字大合體！「盒」的部首在下方，「答」的部首在上方，「給」在左邊！',
      tasks: [
        { res: '盒', zy: 'ㄏㄜˊ', rad: '皿', word: '餐盒', clue: '有蓋子可裝便當或禮物的小方器', tip: '「合」在上 ＋「皿」在下 ＝「盒」（餐盒、盒子）' },
        { res: '答', zy: 'ㄉㄚˊ', rad: '竹', word: '回答', clue: '解開題目說出正確的答案', tip: '「竹」在上 ＋「合」在下 ＝「答」（回答、答案）' },
        { res: '給', zy: 'ㄍㄟˇ', rad: '糸', word: '送給', clue: '把小禮物交付到對方手上', tip: '「糸」＋「合」＝「給」（送給、交給）' }
      ]
    },
    '尚': {
      stem: '尚', displayStem: '尚',
      subtitle: '核心部件「尚字頭」！在下方加上田、巾、土、手，立刻變出四個常用字！',
      tasks: [
        { res: '當', zy: 'ㄉㄤ', rad: '田', word: '當時', clue: '就在那個時候、理應當下', tip: '「尚」在上 ＋「田」在下 ＝「當」（當時、當天）' },
        { res: '常', zy: 'ㄔㄤˊ', rad: '巾', word: '平常', clue: '平時常常發生一點也不稀奇', tip: '「尚」在上 ＋「巾」在下 ＝「常」（平常、時常）' },
        { res: '堂', zy: 'ㄊㄤˊ', rad: '土', word: '禮堂', clue: '寬敞高大用來集會上課的廳堂', tip: '「尚」在上 ＋「土」在下 ＝「堂」（禮堂、課堂）' },
        { res: '掌', zy: 'ㄓㄤˇ', rad: '手', word: '鼓掌', clue: '雙手掌心相拍發出喝采聲音', tip: '「尚」在上 ＋「手」在下 ＝「掌」（鼓掌、手掌）' }
      ]
    },
    '僉': {
      stem: '僉', displayStem: '僉',
      subtitle: '右邊都是「僉」！依照字義加上正確左部首吧！',
      tasks: [
        { res: '檢', zy: 'ㄐㄧㄢˇ', rad: '木', word: '檢查', clue: '出門或交作業前再核對一遍', tip: '「木」＋「僉」＝「檢」（檢查）' },
        { res: '撿', zy: 'ㄐㄧㄢˇ', rad: '扌', word: '撿起', clue: '彎下身子拾起掉落地上的物品', tip: '「扌」＋「僉」＝「撿」（撿起）' },
        { res: '驗', zy: 'ㄧㄢˋ', rad: '馬', word: '實驗', clue: '動手驗證真假與測試科學道理', tip: '「馬」＋「僉」＝「驗」（實驗、考驗）' },
        { res: '臉', zy: 'ㄌㄧㄢˇ', rad: '月', word: '笑臉', clue: '頭前方眉毛眼睛所在的面龐', tip: '「月」＋「僉」＝「臉」（笑臉、臉蛋）' }
      ]
    },
    '留': {
      stem: '留', displayStem: '留',
      subtitle: '核心部件「留」加上水或木元素，各自會變成什麼詞呢？',
      tasks: [
        { res: '溜', zy: 'ㄌㄧㄡ', rad: '氵', word: '溜冰', clue: '光滑順暢地在冰面或滑梯滑行', tip: '「氵」＋「留」＝「溜」（溜冰、溜滑梯）' },
        { res: '榴', zy: 'ㄌㄧㄡˊ', rad: '木', word: '石榴', clue: '樹上結出紅寶石般多籽的果實', tip: '「木」＋「留」＝「榴」（石榴、榴槤）' }
      ]
    },
    '且': {
      stem: '且', displayStem: '且',
      subtitle: '「且」家族！注意「姐、組、阻」左邊的偏旁差一點點就不同囉！',
      tasks: [
        { res: '姐', zy: 'ㄐㄧㄝˇ', rad: '女', word: '表姐', clue: '親戚或家中比自己年長的女生', tip: '「女」＋「且」＝「姐」（表姐、姐姐）' },
        { res: '組', zy: 'ㄗㄨˇ', rad: '糸', word: '小組', clue: '分隊合作集合成的一組夥伴', tip: '「糸」＋「且」＝「組」（小組、組合）' },
        { res: '阻', zy: 'ㄗㄨˇ', rad: '阝', word: '阻擋', clue: '擋在前面攔住不讓通行', tip: '「阝」＋「且」＝「阻」（阻擋、阻止）' }
      ]
    },
    '喬': {
      stem: '喬', displayStem: '喬',
      subtitle: '核心都是「喬」，看看加上不同左部首怎麼分！',
      tasks: [
        { res: '橋', zy: 'ㄑㄧㄠˊ', rad: '木', word: '木橋', clue: '架設在河水上方便行人通過', tip: '「木」＋「喬」＝「橋」（木橋、橋樑）' },
        { res: '驕', zy: 'ㄐㄧㄠ', rad: '馬', word: '驕傲', clue: '很以好表現為榮或過於自滿', tip: '「馬」＋「喬」＝「驕」（驕傲）' },
        { res: '僑', zy: 'ㄑㄧㄠˊ', rad: '亻', word: '華僑', clue: '長居海外的華人朋友', tip: '「亻」＋「喬」＝「僑」（華僑）' }
      ]
    },
    '胡': {
      stem: '胡', displayStem: '胡',
      subtitle: '都有「胡」字部件，加上水、虫或米各自會是什麼字？',
      tasks: [
        { res: '湖', zy: 'ㄏㄨˊ', rad: '氵', word: '湖水', clue: '四面被陸地環抱的寬闊大水面', tip: '「氵」＋「胡」＝「湖」（湖水、湖泊）' },
        { res: '蝴', zy: 'ㄏㄨˊ', rad: '虫', word: '蝴蝶', clue: '拍動七彩美麗翅膀在花間飛舞', tip: '「虫」＋「胡」＝「蝴」（蝴蝶）' },
        { res: '糊', zy: 'ㄏㄨˊ', rad: '米', word: '漿糊', clue: '濃稠黏滑可以用來貼紙或變迷糊', tip: '「米」＋「胡」＝「糊」（漿糊、迷糊）' }
      ]
    },
    '般': {
      stem: '般', displayStem: '般',
      subtitle: '「般」字對照：「盤」的器皿在底下，「搬」的提手在左邊！',
      tasks: [
        { res: '盤', zy: 'ㄆㄢˊ', rad: '皿', word: '盤子', clue: '平底淺圓用來盛裝菜餚水果', tip: '「般」在上 ＋「皿」在下 ＝「盤」（盤子、圓盤）' },
        { res: '搬', zy: 'ㄅㄢ', rad: '扌', word: '搬家', clue: '動手把重物書箱移到別處去', tip: '「扌」＋「般」＝「搬」（搬家、搬運）' }
      ]
    },
    '邦': {
      stem: '邦', displayStem: '邦',
      subtitle: '「邦」字家族！「綁」是左邊加部首，「幫」則是在下面加上布巾！',
      tasks: [
        { res: '綁', zy: 'ㄅㄤˇ', rad: '糸', word: '綁鞋帶', clue: '用繩線繞緊打結固定好', tip: '「糸」＋「邦」＝「綁」（綁住、綁鞋帶）' },
        { res: '幫', zy: 'ㄅㄤ', rad: '巾', word: '幫忙', clue: '熱心伸手協助別人解決難題', tip: '「邦」之上勢 ＋「巾」在下 ＝「幫」（幫忙）' }
      ]
    },
    '差': {
      stem: '差', displayStem: '差',
      subtitle: '以「差（ㄔㄚ）」家族延伸，選出左邊對應的手部或石部動作！',
      tasks: [
        { res: '搓', zy: 'ㄘㄨㄛ', rad: '扌', word: '搓湯圓', clue: '用兩手掌來回揉滾圓圓湯圓', tip: '「扌」＋「差」＝「搓」（搓手、搓湯圓）' },
        { res: '磋', zy: 'ㄘㄨㄛ', rad: '石', word: '切磋', clue: '同學像打磨玉石般互相討論求進步', tip: '「石」＋「差」＝「磋」（切磋）' }
      ]
    },
    '反': {
      stem: '反', displayStem: '反',
      subtitle: '都有「反」部件！「返」包在「辶」裡面，其他字部首在左邊！',
      tasks: [
        { res: '飯', zy: 'ㄈㄢˋ', rad: '食', word: '白飯', clue: '香噴噴每天主食碗裡的米飯', tip: '「食」＋「反」＝「飯」（白飯、吃飯）' },
        { res: '板', zy: 'ㄅㄢˇ', rad: '木', word: '黑板', clue: '教室前方老師寫字的大木板', tip: '「木」＋「反」＝「板」（黑板、地板）' },
        { res: '返', zy: 'ㄈㄢˇ', rad: '辶', word: '往返', clue: '回頭走回原來出發的地方', tip: '「辶」外包 ＋「反」＝「返」（往返、返回）' }
      ]
    },
    '令': {
      stem: '令', displayStem: '令',
      subtitle: '部件「令」加上冰、金、頁、雨（正體構字），就能拼出寒冷、鈴鐺、帶領與零錢！',
      tasks: [
        { res: '冷', zy: 'ㄌㄥˇ', rad: '冫', word: '寒冷', clue: '天氣冰冰涼涼、溫度很低', tip: '「冫」＋「令」＝「冷」（寒冷、冷靜）' },
        { res: '鈴', zy: 'ㄌㄧㄥˊ', rad: '金', word: '鈴鐺', clue: '風吹過會發出清脆叮噹聲', tip: '「金」＋「令」＝「鈴」（鈴鐺、門鈴）' },
        { res: '領', zy: 'ㄌㄧㄥˇ', rad: '頁', word: '帶領', clue: '走在最前面引導大家前進', tip: '「令」在左 ＋「頁」在右 ＝「領」（帶領、領巾）' },
        { res: '零', zy: 'ㄌㄧㄥˊ', rad: '雨', word: '零錢', clue: '買東西找回來的銅板硬幣', tip: '「雨」在上 ＋「令」在下 ＝「零」（零錢、零下）' }
      ]
    },
    '果': {
      stem: '果', displayStem: '果',
      subtitle: '共同部件「果」：樹用木旁「棵」，小顆粒用頁旁「顆」，上課講話用言部「課」！',
      tasks: [
        { res: '棵', zy: 'ㄎㄜ', rad: '木', word: '一棵樹', clue: '植物樹木的計量單位', tip: '「木」＋「果」＝「棵」（一棵樹）' },
        { res: '課', zy: 'ㄎㄜˋ', rad: '言', word: '國語課', clue: '在學校學習的科目與課文', tip: '「言」＋「果」＝「課」（國語課、上課）' },
        { res: '顆', zy: 'ㄎㄜ', rad: '頁', word: '一顆星', clue: '圓形或小粒物體的量詞', tip: '「果」在左 ＋「頁」在右 ＝「顆」（一顆星、顆粒）' }
      ]
    },
    '馬': {
      stem: '馬', displayStem: '馬',
      subtitle: '核心「馬」字家族！加上女、口、石、虫，拼出媽媽、好嗎、密碼與螞蟻！',
      tasks: [
        { res: '媽', zy: 'ㄇㄚ', rad: '女', word: '媽媽', clue: '最溫柔照顧我們的母親', tip: '「女」＋「馬」＝「媽」（媽媽）' },
        { res: '嗎', zy: '˙ㄇㄚ', rad: '口', word: '好嗎', clue: '說話詢問時放在句尾的字', tip: '「口」＋「馬」＝「嗎」（好嗎、是嗎）' },
        { res: '螞', zy: 'ㄇㄚˇ', rad: '虫', word: '螞蟻', clue: '喜歡成群搬運食物的小昆蟲', tip: '「虫」＋「馬」＝「螞」（螞蟻）' },
        { res: '碼', zy: 'ㄇㄚˇ', rad: '石', word: '密碼', clue: '解鎖寶箱或門鎖的數字', tip: '「石」＋「馬」＝「碼」（密碼、號碼）' }
      ]
    },
    '召': {
      stem: '召', displayStem: '召',
      subtitle: '共同部件「召」：招手用手、照亮用火、超越用走！',
      tasks: [
        { res: '招', zy: 'ㄓㄠ', rad: '扌', word: '招呼', clue: '揮動雙手向朋友問好', tip: '「扌」＋「召」＝「招」（招呼、招手）' },
        { res: '照', zy: 'ㄓㄠˋ', rad: '灬', word: '照顧', clue: '像溫暖燈火一樣守護陪伴', tip: '「昭（日召）」在上 ＋「灬」在下 ＝「照」' },
        { res: '超', zy: 'ㄔㄠ', rad: '走', word: '超越', clue: '跑得更快跨過原本的目標', tip: '「走」外包 ＋「召」＝「超」（超越、超級）' }
      ]
    },
    '少': {
      stem: '少', displayStem: '少',
      subtitle: '核心「少」家族！時間是「秒」，吵鬧是「吵」，用手抄寫是「抄」！',
      tasks: [
        { res: '秒', zy: 'ㄇㄧㄠˇ', rad: '禾', word: '分秒', clue: '時鐘走一格非常短暫的時間', tip: '「禾」＋「少」＝「秒」（分秒、秒針）' },
        { res: '抄', zy: 'ㄔㄠ', rad: '扌', word: '抄寫', clue: '動手照著書本或黑板寫下來', tip: '「扌」＋「少」＝「抄」（抄寫）' },
        { res: '吵', zy: 'ㄔㄠˇ', rad: '口', word: '吵鬧', clue: '張大嘴巴大聲喧鬧或爭執', tip: '「口」＋「少」＝「吵」（吵鬧、爭吵）' },
        { res: '炒', zy: 'ㄔㄠˇ', rad: '火', word: '炒飯', clue: '用大火在鍋子裡翻動煮熟', tip: '「火」＋「少」＝「炒」（炒飯、清炒）' }
      ]
    },
    '軍': {
      stem: '軍', displayStem: '軍',
      subtitle: '都有部件「軍」：揮手用扌、運動用辶、光輝用光！',
      tasks: [
        { res: '揮', zy: 'ㄏㄨㄟ', rad: '扌', word: '揮手', clue: '舉起手臂左右擺動說再見', tip: '「扌」＋「軍」＝「揮」（揮手、指揮）' },
        { res: '運', zy: 'ㄩㄣˋ', rad: '辶', word: '運動', clue: '身體活動鍛鍊體力或運送', tip: '「辶」外包 ＋「軍」＝「運」（運動、幸運）' }
      ]
    },
    '夆': {
      stem: '夆', displayStem: '夆',
      subtitle: '共同聲旁「夆」：山峰用山、蜜蜂用虫、縫補用糸、鋒利鋼鐵用金！',
      tasks: [
        { res: '峰', zy: 'ㄈㄥ', rad: '山', word: '山峰', clue: '高山高聳尖尖的頂端', tip: '「山」＋「夆」＝「峰」（山峰、高峰）' },
        { res: '蜂', zy: 'ㄈㄥ', rad: '虫', word: '蜜蜂', clue: '會在花叢間採蜜的小昆蟲', tip: '「虫」＋「夆」＝「蜂」（蜜蜂、蜂窩）' },
        { res: '縫', zy: 'ㄈㄥˊ', rad: '糸', word: '縫補', clue: '用針線把破掉的衣服補起來', tip: '「糸」＋「夆」＝「縫」（縫補、裂縫）' },
        { res: '鋒', zy: 'ㄈㄥ', rad: '金', word: '衝鋒', clue: '金屬刀劍最尖銳的前端', tip: '「金」＋「夆」＝「鋒」（衝鋒、筆鋒）' }
      ]
    },
    '侖': {
      stem: '侖', displayStem: '侖',
      subtitle: '同聲旁「侖」家族！言部討「論」、車部車「輪」、人部「倫」理、水部「淪」陷！',
      tasks: [
        { res: '論', zy: 'ㄌㄨㄣˋ', rad: '言', word: '討論', clue: '大家互相發言交換好意見', tip: '「言」＋「侖」＝「論」（討論、結論）' },
        { res: '輪', zy: 'ㄌㄨㄣˊ', rad: '車', word: '車輪', clue: '裝在車子底下滾動的圓輪', tip: '「車」＋「侖」＝「輪」（車輪、輪流）' },
        { res: '倫', zy: 'ㄌㄨㄣˊ', rad: '亻', word: '倫理', clue: '人與人相處的親情規範', tip: '「亻」＋「侖」＝「倫」（倫理、天倫）' },
        { res: '淪', zy: 'ㄌㄨㄣˊ', rad: '氵', word: '沉淪', clue: '水勢向下淹沒沉入水底', tip: '「氵」＋「侖」＝「淪」（沉淪、淪陷）' }
      ]
    },
    '曼': {
      stem: '曼', displayStem: '曼',
      subtitle: '「曼」字家族：慢慢走用忄（不急躁）、海水漫開用氵、藤蔓植物用艹！',
      tasks: [
        { res: '慢', zy: 'ㄇㄢˋ', rad: '忄', word: '慢慢', clue: '心情悠閒不著急、速度徐緩', tip: '「忄」＋「曼」＝「慢」（慢慢、緩慢）' },
        { res: '漫', zy: 'ㄇㄢˋ', rad: '氵', word: '浪漫', clue: '水流四散開來或豐富想像', tip: '「氵」＋「曼」＝「漫」（漫畫、浪漫）' },
        { res: '蔓', zy: 'ㄇㄢˋ', rad: '艹', word: '蔓延', clue: '植物長長的藤枝一直伸展', tip: '「艹」在上 ＋「曼」在下 ＝「蔓」（蔓延、藤蔓）' }
      ]
    },
    '艮': {
      stem: '艮', displayStem: '艮',
      subtitle: '核心部件「艮」：樹根用木、跟隨用足、很好用彳、怨恨用忄！',
      tasks: [
        { res: '根', zy: 'ㄍㄣ', rad: '木', word: '樹根', clue: '樹木埋在泥土裡吸水的根部', tip: '「木」＋「艮」＝「根」（樹根、根本）' },
        { res: '跟', zy: 'ㄍㄣ', rad: '足', word: '跟著', clue: '邁開腳步走在別人後面', tip: '「足」＋「艮」＝「跟」（跟著、腳跟）' },
        { res: '很', zy: 'ㄏㄣˇ', rad: '彳', word: '很快', clue: '表示程度非常高、十分', tip: '「彳」＋「艮」＝「很」（很好、很快）' },
        { res: '恨', zy: 'ㄏㄣˋ', rad: '忄', word: '怨恨', clue: '心裡覺得生氣不甘心', tip: '「忄」＋「艮」＝「恨」（怨恨、悔恨）' }
      ]
    },
    '末': {
      stem: '末', displayStem: '末',
      subtitle: '核心部件「末」：泡沫有水、塗抹用手、茉莉花有草字頭！',
      tasks: [
        { res: '沫', zy: 'ㄇㄛˋ', rad: '氵', word: '泡沫', clue: '水面聚集起來的白白細小水泡', tip: '「氵」＋「末」＝「沫」（泡沫、唾沫）' },
        { res: '抹', zy: 'ㄇㄛˇ', rad: '扌', word: '塗抹', clue: '用手或布擦拭、抹上果醬', tip: '「扌」＋「末」＝「抹」（塗抹、抹布）' },
        { res: '茉', zy: 'ㄇㄛˋ', rad: '艹', word: '茉莉', clue: '夏天開著白色清香小花的植物', tip: '「艹」在上 ＋「末」在下 ＝「茉」（茉莉花）' }
      ]
    },
    '牙': {
      stem: '牙', displayStem: '牙',
      subtitle: '「牙」家族：發芽用艹、驚訝用言、感嘆發聲用口！',
      tasks: [
        { res: '芽', zy: 'ㄧㄚˊ', rad: '艹', word: '發芽', clue: '種子喝了水長出嫩綠小葉苗', tip: '「艹」在上 ＋「牙」在下 ＝「芽」（發芽、嫩芽）' },
        { res: '訝', zy: 'ㄧㄚˋ', rad: '言', word: '驚訝', clue: '看到出乎意料的事忍不住讚嘆', tip: '「言」＋「牙」＝「訝」（驚訝）' },
        { res: '呀', zy: '˙ㄧㄚ', rad: '口', word: '哎呀', clue: '開口表達驚喜或親切語氣', tip: '「口」＋「牙」＝「呀」（哎呀）' }
      ]
    },
    '官': {
      stem: '官', displayStem: '官',
      subtitle: '核心「官」字家族！圖書館用食（飠）、竹管用竹、木棺用木！',
      tasks: [
        { res: '館', zy: 'ㄍㄨㄢˇ', rad: '食', word: '圖書館', clue: '收藏豐富好書供大家借閱的大樓', tip: '「食」＋「官」＝「館」（圖書館、博物館）' },
        { res: '管', zy: 'ㄍㄨㄢˇ', rad: '竹', word: '吸管', clue: '中空的竹子管或管理照顧', tip: '「竹」在上 ＋「官」在下 ＝「管」（吸管、管理）' }
      ]
    },
    '占': {
      stem: '占', displayStem: '占',
      subtitle: '核心部件「占」：沾水用氵、站立用立、貼紙用貝、火點黑用灬！',
      tasks: [
        { res: '沾', zy: 'ㄓㄢ', rad: '氵', word: '沾水', clue: '稍微碰到水漬或沾上顏料', tip: '「氵」＋「占」＝「沾」（沾水、沾濕）' },
        { res: '貼', zy: 'ㄊㄧㄝ', rad: '貝', word: '貼紙', clue: '黏在筆記本上可愛的小貼紙', tip: '「貝」＋「占」＝「貼」（貼紙、體貼）' },
        { res: '點', zy: 'ㄉㄧㄢˇ', rad: '灬', word: '點頭', clue: '黑黑的小圓點或點亮燈光', tip: '「黑（含灬）」＋「占」＝「點」（點頭、點心）' }
      ]
    },
    '甫': {
      stem: '甫', displayStem: '甫',
      subtitle: '核心部件「甫」：逮捕用手、縫補用衣（衤）、鋪路用金！',
      tasks: [
        { res: '捕', zy: 'ㄅㄨˇ', rad: '扌', word: '捕捉', clue: '伸出雙手抓捕逃跑的小魚昆蟲', tip: '「扌」＋「甫」＝「捕」（捕捉、捕魚）' },
        { res: '補', zy: 'ㄅㄨˇ', rad: '衤', word: '補習', clue: '把破衣服或漏掉的功課補齊', tip: '「衤」＋「甫」＝「補」（補破、修補）' },
        { res: '鋪', zy: 'ㄆㄨ', rad: '金', word: '鋪路', clue: '把地毯或石磚整齊鋪平在路上', tip: '「金」＋「甫」＝「鋪」（鋪路、店鋪）' }
      ]
    },
    '票': {
      stem: '票', displayStem: '票',
      subtitle: '「票」字家族：漂在水上用氵、飄在風裡用風、木頭路標用木！',
      tasks: [
        { res: '漂', zy: 'ㄆㄧㄠˋ', rad: '氵', word: '漂亮', clue: '順著水流移動或模樣乾淨好看', tip: '「氵」＋「票」＝「漂」（漂亮、漂流）' },
        { res: '飄', zy: 'ㄆㄧㄠ', rad: '風', word: '飄揚', clue: '樹葉或國旗隨風在空中輕輕飛舞', tip: '「票」在左 ＋「風」在右 ＝「飄」（飄揚、飄浮）' },
        { res: '標', zy: 'ㄅㄧㄠ', rad: '木', word: '目標', clue: '樹立清楚的牌子當成前進記號', tip: '「木」＋「票」＝「標」（目標、招牌）' }
      ]
    },
    '加': {
      stem: '加', displayStem: '加',
      subtitle: '「加」在上方加上木變成書「架」、加上馬變成「駕」駛、加上貝變成祝「賀」！',
      tasks: [
        { res: '架', zy: 'ㄐㄧㄚˋ', rad: '木', word: '書架', clue: '木頭搭起用來放置課本的架子', tip: '「加」在上 ＋「木」在下 ＝「架」（書架、架子）' },
        { res: '駕', zy: 'ㄐㄧㄚˋ', rad: '馬', word: '駕駛', clue: '駕馭馬匹或開著車子往前行駛', tip: '「加」在上 ＋「馬」在下 ＝「駕」（駕駛、駕車）' },
        { res: '賀', zy: 'ㄏㄜˋ', rad: '貝', word: '祝賀', clue: '開心地送上祝福慶賀喜事', tip: '「加」在上 ＋「貝」在下 ＝「賀」（祝賀、道賀）' },
        { res: '茄', zy: 'ㄑㄧㄝˊ', rad: '艹', word: '茄子', clue: '紫色長條形的營養蔬菜', tip: '「艹」在上 ＋「加」在下 ＝「茄」（茄子、番茄）' }
      ]
    },
    '旁': {
      stem: '旁', displayStem: '旁',
      subtitle: '都有部件「旁」：傍晚有人在旁、翅膀是身體月部、木頭排行榜是木部！',
      tasks: [
        { res: '傍', zy: 'ㄅㄤˋ', rad: '亻', word: '傍晚', clue: '天快黑、靠近夜晚的黃昏時間', tip: '「亻」＋「旁」＝「傍」（傍晚）' },
        { res: '膀', zy: 'ㄅㄤˇ', rad: '月', word: '翅膀', clue: '小鳥用來拍動飛翔或人的肩膀', tip: '「月」＋「旁」＝「膀」（翅膀、肩膀）' },
        { res: '榜', zy: 'ㄅㄤˇ', rad: '木', word: '榜樣', clue: '貼在木牌上讓人學習的好模範', tip: '「木」＋「旁」＝「榜」（榜樣、排行榜）' },
        { res: '磅', zy: 'ㄅㄤˋ', rad: '石', word: '磅秤', clue: '測量東西重量的秤重工具', tip: '「石」＋「旁」＝「磅」（磅秤）' }
      ]
    },
    '周': {
      stem: '周', displayStem: '周',
      subtitle: '「周」字家族：四周道路是週、言語協調是調、絲綢柔軟是綢、木鳥雕琢是雕！',
      tasks: [
        { res: '週', zy: 'ㄓㄡ', rad: '辶', word: '週年', clue: '星期輪流一圈或一年一度', tip: '「辶」外包 ＋「周」＝「週」（週年、週末）' },
        { res: '調', zy: 'ㄊㄧㄠˊ', rad: '言', word: '調整', clue: '用言語溝通調和讓事情更順暢', tip: '「言」＋「周」＝「調」（調整、調皮）' },
        { res: '綢', zy: 'ㄔㄡˊ', rad: '糸', word: '絲綢', clue: '細滑亮麗的高級絲線布料', tip: '「糸」＋「周」＝「綢」（絲綢）' }
      ]
    },
    '曾': {
      stem: '曾', displayStem: '曾',
      subtitle: '「曾」家族：堆高增加用土「增」、送禮物給朋友用貝「贈」、山層樓房用尸！',
      tasks: [
        { res: '增', zy: 'ㄗㄥ', rad: '土', word: '增加', clue: '數量比原本變得更多更大', tip: '「土」＋「曾」＝「增」（增加、增強）' },
        { res: '贈', zy: 'ㄗㄥˋ', rad: '貝', word: '贈送', clue: '把珍貴寶貝當禮物送給好朋友', tip: '「貝」＋「曾」＝「贈」（贈送、回贈）' },
        { res: '層', zy: 'ㄘㄥˊ', rad: '尸', word: '高層', clue: '樓房一樓一樓重疊起來的階級', tip: '「尸」外包 ＋「曾」＝「層」（高層、層次）' },
        { res: '僧', zy: 'ㄙㄥ', rad: '亻', word: '高僧', clue: '在寺廟裡潛心修行的出家人', tip: '「亻」＋「曾」＝「僧」（高僧、唐三藏）' }
      ]
    },
    '韋': {
      stem: '韋', displayStem: '韋',
      subtitle: '正體「韋」字家族：包圍用囗、違背用辶、人物偉大用亻、緯度絲線用糸！',
      tasks: [
        { res: '圍', zy: 'ㄨㄟˊ', rad: '囗', word: '包圍', clue: '從四面八方圈起來保護住', tip: '「囗」外包 ＋「韋」＝「圍」（包圍、周圍）' },
        { res: '違', zy: 'ㄨㄟˊ', rad: '辶', word: '違反', clue: '走偏道路沒有遵守規定約定', tip: '「辶」外包 ＋「韋」＝「違」（違反、違規）' },
        { res: '偉', zy: 'ㄨㄟˇ', rad: '亻', word: '偉大', clue: '人物非常崇高令人敬佩了不起', tip: '「亻」＋「韋」＝「偉」（偉大、雄偉）' },
        { res: '緯', zy: 'ㄨㄟˇ', rad: '糸', word: '緯度', clue: '地圖上橫向標記地球位置的線', tip: '「糸」＋「韋」＝「緯」（緯度、經緯線）' }
      ]
    },
    '區': {
      stem: '區', displayStem: '區',
      subtitle: '「區」家族大合體：馬奔馳驅趕用馬、身體用身、山嶺險峻用山！',
      tasks: [
        { res: '驅', zy: 'ㄑㄩ', rad: '馬', word: '驅趕', clue: '騎馬或加快速度把阻礙趕走', tip: '「馬」＋「區」＝「驅」（驅趕、先驅）' },
        { res: '歐', zy: 'ㄡ', rad: '欠', word: '歐洲', clue: '世界七大洲之一，歌詠相傳', tip: '「區」在左 ＋「欠」在右 ＝「歐」（歐洲、北歐）' },
        { res: '軀', zy: 'ㄑㄩ', rad: '身', word: '身軀', clue: '人或動物整個結實的身體', tip: '「身」＋「區」＝「軀」（身軀）' }
      ]
    },
    '專': {
      stem: '專', displayStem: '專',
      subtitle: '核心「專」家族：傳遞用亻、旋轉用車、磚塊用石、團圓用囗！',
      tasks: [
        { res: '傳', zy: 'ㄔㄨㄢˊ', rad: '亻', word: '傳說', clue: '人與人之間一直流傳的故事', tip: '「亻」＋「專」＝「傳」（傳說、傳遞）' },
        { res: '轉', zy: 'ㄓㄨㄢˇ', rad: '車', word: '轉彎', clue: '車輪改變方向或繞著圈轉動', tip: '「車」＋「專」＝「轉」（轉彎、旋轉）' },
        { res: '磚', zy: 'ㄓㄨㄢ', rad: '石', word: '磚塊', clue: '蓋紅磚屋牆壁用的堅硬土石塊', tip: '「石」＋「專」＝「磚」（磚塊、紅磚）' },
        { res: '團', zy: 'ㄊㄨㄢˊ', rad: '囗', word: '團結', clue: '大家圍在同一個圈圈裡合作無間', tip: '「囗」外包 ＋「專」＝「團」（團結、團圓）' }
      ]
    },
    '單': {
      stem: '單', displayStem: '單',
      subtitle: '「單」家族：用弓彈出是「彈」、夏日蟬鳴是「蟬」、作戰拿武器是「戰」！',
      tasks: [
        { res: '彈', zy: 'ㄊㄢˊ', rad: '弓', word: '彈琴', clue: '像弓弦一樣撥動琴弦發出樂聲', tip: '「弓」＋「單」＝「彈」（彈琴、彈性）' },
        { res: '蟬', zy: 'ㄔㄢˊ', rad: '虫', word: '知了蟬', clue: '夏天在樹幹上一直叫的小昆蟲', tip: '「虫」＋「單」＝「蟬」（夏蟬、蟬鳴）' },
        { res: '戰', zy: 'ㄓㄢˋ', rad: '戈', word: '挑戰', clue: '拿兵器鼓起勇氣迎接難關對決', tip: '「單」在左 ＋「戈」在右 ＝「戰」（挑戰、戰士）' }
      ]
    },
    '重': {
      stem: '重', displayStem: '重',
      subtitle: '核心「重」家族：用力移動是「動」、心裡明白是「懂」、金屬大鐘是「鐘」！',
      tasks: [
        { res: '動', zy: 'ㄉㄨㄥˋ', rad: '力', word: '運動', clue: '花力氣活動身體或開始行動', tip: '「重」在左 ＋「力」在右 ＝「動」（運動、動物）' },
        { res: '懂', zy: 'ㄉㄨㄥˇ', rad: '忄', word: '懂得', clue: '心裡面完全明白理解了道理', tip: '「忄」＋「重」＝「懂」（懂得、看懂）' },
        { res: '鐘', zy: 'ㄓㄨㄥ', rad: '金', word: '時鐘', clue: '用金屬做成報時敲響的大鐘', tip: '「金」＋「重」＝「鐘」（時鐘、鐘樓）' }
      ]
    },
    '責': {
      stem: '責', displayStem: '責',
      subtitle: '正體「責」家族：累積用禾、成績絲線用糸、欠債用亻、水漬用氵！',
      tasks: [
        { res: '積', zy: 'ㄐㄧ', rad: '禾', word: '累積', clue: '一點一滴像收成禾苗一樣慢慢存起來', tip: '「禾」＋「責」＝「積」（累積、積極）' },
        { res: '績', zy: 'ㄐㄧ', rad: '糸', word: '成績', clue: '努力練習織就出來的漂亮成果', tip: '「糸」＋「責」＝「績」（成績、功績）' },
        { res: '漬', zy: 'ㄗˋ', rad: '氵', word: '水漬', clue: '水灑出來留下的痕跡或醃漬水果', tip: '「氵」＋「責」＝「漬」（水漬、污漬）' }
      ]
    },
    '賣': {
      stem: '賣', displayStem: '賣',
      subtitle: '核心「賣」家族（正體字！）：閱讀用言「讀」、繼續用糸「續」！',
      tasks: [
        { res: '讀', zy: 'ㄉㄨˊ', rad: '言', word: '閱讀', clue: '看著書本把優美的句子朗誦理解出來', tip: '「言」＋「賣」＝「讀」（閱讀、朗讀）' },
        { res: '續', zy: 'ㄒㄩˋ', rad: '糸', word: '繼續', clue: '像長長絲線相連一樣不停接下去', tip: '「糸」＋「賣」＝「續」（繼續、連續）' }
      ]
    },
    '監': {
      stem: '監', displayStem: '監',
      subtitle: '正體「監」家族：藍色植物用艹、竹籃用竹、看風景覽用見、大船艦用舟！',
      tasks: [
        { res: '藍', zy: 'ㄌㄢˊ', rad: '艹', word: '藍色', clue: '原本來自天然染料草的晴空色彩', tip: '「艹」在上 ＋「監」在下 ＝「藍」（藍色、藍天）' },
        { res: '籃', zy: 'ㄌㄢˊ', rad: '竹', word: '籃球', clue: '用竹條編成可以投球或提菜的籃子', tip: '「竹」在上 ＋「監」在下 ＝「籃」（籃球、菜籃）' },
        { res: '覽', zy: 'ㄌㄢˇ', rad: '見', word: '展覽', clue: '用眼睛廣看各地美好作品與風景', tip: '「監」在上 ＋「見」在下 ＝「覽」（展覽、瀏覽）' },
        { res: '艦', zy: 'ㄐㄧㄢˋ', rad: '舟', word: '船艦', clue: '在大海航行巡邏的巨大船隻', tip: '「舟」＋「監」＝「艦」（船艦、戰艦）' }
      ]
    },
    '辟': {
      stem: '辟', displayStem: '辟',
      subtitle: '核心「辟」字家族：躲避走開用辶、牆壁用土、手臂是身體用月！',
      tasks: [
        { res: '避', zy: 'ㄅㄧˋ', rad: '辶', word: '避免', clue: '走開閃開危險或不好的事', tip: '「辶」外包 ＋「辟」＝「避」（避免、逃避）' },
        { res: '壁', zy: 'ㄅㄧˋ', rad: '土', word: '牆壁', clue: '泥土磚瓦建起來保護房間的厚牆', tip: '「辟」在上 ＋「土」在下 ＝「壁」（牆壁、山壁）' },
        { res: '臂', zy: 'ㄅㄧˋ', rad: '月', word: '手臂', clue: '肩膀以下可以拿東西的手肢部分', tip: '「辟」在上 ＋「月」在下 ＝「臂」（手臂、雙臂）' }
      ]
    },
    '堯': {
      stem: '堯', displayStem: '堯',
      subtitle: '「堯」字家族：燃燒用火、澆水用氵、天剛亮日出是「曉」、纏繞用糸！',
      tasks: [
        { res: '燒', zy: 'ㄕㄠ', rad: '火', word: '燃燒', clue: '火苗旺盛燒起來加熱食物或暖和', tip: '「火」＋「堯」＝「燒」（燃燒、發燒）' },
        { res: '澆', zy: 'ㄐㄧㄠ', rad: '氵', word: '澆花', clue: '提著水壺替公園小花淋水灌溉', tip: '「氵」＋「堯」＝「澆」（澆花、澆水）' },
        { res: '曉', zy: 'ㄒㄧㄠˇ', rad: '日', word: '知曉', clue: '太陽升起天亮了、完全明白知道', tip: '「日」＋「堯」＝「曉」（知曉、春曉）' },
        { res: '繞', zy: 'ㄖㄠˋ', rad: '糸', word: '圍繞', clue: '用線或走動沿著圈圈盤旋環繞', tip: '「糸」＋「堯」＝「繞」（圍繞、環繞）' }
      ]
    },
    '唐': {
      stem: '唐', displayStem: '唐',
      subtitle: '「唐」字加上米部甜甜的變成「糖」、加上土變成水「塘」！',
      tasks: [
        { res: '糖', zy: 'ㄊㄤˊ', rad: '米', word: '糖果', clue: '用蔗糖或麥芽米汁做成的甜點心', tip: '「米」＋「唐」＝「糖」（糖果、砂糖）' },
        { res: '塘', zy: 'ㄊㄤˊ', rad: '土', word: '池塘', clue: '泥土圍起來蓄滿水讓小鴨荷花住的水池', tip: '「土」＋「唐」＝「塘」（池塘、魚塘）' }
      ]
    },
    '岡': {
      stem: '岡', displayStem: '岡',
      subtitle: '正體「岡」字家族：剛強用刂、鋼鐵用金、綱領用糸！',
      tasks: [
        { res: '剛', zy: 'ㄍㄤ', rad: '刂', word: '剛才', clue: '剛剛不久前才發生，或刀刃堅硬剛強', tip: '「岡」在左 ＋「刂」在右 ＝「剛」（剛才、剛強）' },
        { res: '鋼', zy: 'ㄍㄤ', rad: '金', word: '鋼琴', clue: '堅固亮麗的金屬鋼鐵或鋼琴樂器', tip: '「金」＋「岡」＝「鋼」（鋼琴、鋼鐵）' },
        { res: '綱', zy: 'ㄍㄤ', rad: '糸', word: '大綱', clue: '原本指大網總繩，現指文章重點要領', tip: '「糸」＋「岡」＝「綱」（大綱、綱領）' }
      ]
    },
    '共': {
      stem: '共', displayStem: '共',
      subtitle: '都有「共」部件：大洪水用氵、烘焙暖火用火、提供給大家用亻！',
      tasks: [
        { res: '洪', zy: 'ㄏㄨㄥˊ', rad: '氵', word: '洪水', clue: '下大雨後河水猛烈暴漲', tip: '「氵」＋「共」＝「洪」（洪水、防洪）' },
        { res: '烘', zy: 'ㄏㄨㄥ', rad: '火', word: '烘焙', clue: '放進烤箱用溫火把麵包烤香', tip: '「火」＋「共」＝「烘」（烘焙、烘乾）' },
        { res: '供', zy: 'ㄍㄨㄥ', rad: '亻', word: '提供', clue: '把好東西拿出來分享或協助對方', tip: '「亻」＋「共」＝「供」（提供、供應）' }
      ]
    },
    '正': {
      stem: '正', displayStem: '正',
      subtitle: '核心「正」家族：整理用攵、證明說話真實用言、生病症狀用疒！',
      tasks: [
        { res: '整', zy: 'ㄓㄥˇ', rad: '攵', word: '整理', clue: '把桌面書包收拾得乾乾淨淨整齊', tip: '「敕（束攵）」＋「正」＝「整」（整理、整齊）' },
        { res: '證', zy: 'ㄓㄥˋ', rad: '言', word: '證明', clue: '正正當當說出證據表明真實', tip: '「言」＋「登（從正演變）」／「正」雙重提示：以言語提出依據＝「證」' },
        { res: '政', zy: 'ㄓㄥˋ', rad: '攵', word: '政府', clue: '公平公正管理大家公共事務', tip: '「正」在左 ＋「攵」在右 ＝「政」（政府、行政）' }
      ]
    },
    '成': {
      stem: '成', displayStem: '成',
      subtitle: '核心「成」家族：城堡城牆用土、誠實說話用言、容器盛裝用皿！',
      tasks: [
        { res: '城', zy: 'ㄔㄥˊ', rad: '土', word: '城堡', clue: '泥土磚石建造的堅固都市城牆', tip: '「土」＋「成」＝「城」（城堡、城市）' },
        { res: '誠', zy: 'ㄔㄥˊ', rad: '言', word: '誠實', clue: '說話實實在在、守信用不欺騙人', tip: '「言」＋「成」＝「誠」（誠實、誠懇）' },
        { res: '盛', zy: 'ㄕㄥˋ', rad: '皿', word: '豐盛', clue: '盛滿餐碗盤子的豐盛好菜或繁盛花開', tip: '「成」在上 ＋「皿」在下 ＝「盛」（豐盛、盛飯）' }
      ]
    },
    '生': {
      stem: '生', displayStem: '生',
      subtitle: '都有部件「生」：天空太陽星光用日、姓名家族用女、性格心情用忄！',
      tasks: [
        { res: '星', zy: 'ㄒㄧㄥ', rad: '日', word: '星星', clue: '夜空中一閃一閃發亮的小光點', tip: '「日」在上 ＋「生」在下 ＝「星」（星星、星空）' },
        { res: '姓', zy: 'ㄒㄧㄥˋ', rad: '女', word: '姓名', clue: '代表每個家庭代代相傳的姓氏', tip: '「女」＋「生」＝「姓」（姓名、姓氏）' },
        { res: '性', zy: 'ㄒㄧㄥˋ', rad: '忄', word: '性格', clue: '一個人天生與心中的個性特徵', tip: '「忄」＋「生」＝「性」（性格、耐心性情）' }
      ]
    },
    '元': {
      stem: '元', displayStem: '元',
      subtitle: '「元」家族：玩玩具用玉（王旁）、全部完成用宀屋頂、庭院用阝、花園用囗！',
      tasks: [
        { res: '玩', zy: 'ㄨㄢˊ', rad: '王', word: '玩具', clue: '拿著心愛小玩具開心地遊戲玩耍', tip: '「王（玉）」＋「元」＝「玩」（玩具、好玩）' },
        { res: '完', zy: 'ㄨㄢˊ', rad: '宀', word: '完成', clue: '功課寫完了、整件事情做完好', tip: '「宀」在上 ＋「元」在下 ＝「完」（完成、完全）' },
        { res: '園', zy: 'ㄩㄢˊ', rad: '囗', word: '花園', clue: '圍起來種花養動物的美麗樂園', tip: '「囗」外包 ＋「袁（含元）」＝「園」（花園、動物樂園）' }
      ]
    },
    '見': {
      stem: '見', displayStem: '見',
      subtitle: '「見」在右邊變成字：注意看是視、現在是現、規矩規畫是規、硯台是硯！',
      tasks: [
        { res: '視', zy: 'ㄕˋ', rad: '礻', word: '電視', clue: '專心看著畫面、珍惜重視', tip: '「礻」＋「見」＝「視」（電視、重視）' },
        { res: '現', zy: 'ㄒㄧㄢˋ', rad: '王', word: '現在', clue: '眼前此刻出現、發現好點子', tip: '「王」＋「見」＝「現」（現在、發現）' },
        { res: '規', zy: 'ㄍㄨㄟ', rad: '見', word: '規則', clue: '大家共同遵守的法則秩序', tip: '「夫」在左 ＋「見」在右 ＝「規」（規則、規畫）' },
        { res: '硯', zy: 'ㄧㄢˋ', rad: '石', word: '硯台', clue: '寫書法時用來磨墨的平整石盤', tip: '「石」＋「見」＝「硯」（硯台）' }
      ]
    },
    '登': {
      stem: '登', displayStem: '登',
      subtitle: '核心「登」家族：電燈用火、香甜柳橙用木、睜大眼睛瞪用目！',
      tasks: [
        { res: '燈', zy: 'ㄉㄥ', rad: '火', word: '燈籠', clue: '夜晚發出溫暖光亮照明的燈火', tip: '「火」＋「登」＝「燈」（燈籠、電燈）' },
        { res: '橙', zy: 'ㄔㄥˊ', rad: '木', word: '柳橙', clue: '果樹上結出橘黃多汁甜甜水果', tip: '「木」＋「登」＝「橙」（柳橙、橙色）' },
        { res: '瞪', zy: 'ㄉㄥˋ', rad: '目', word: '瞪眼', clue: '把眼睛睜得圓圓大大的直看', tip: '「目」＋「登」＝「瞪」（瞪眼）' }
      ]
    },
    '番': {
      stem: '番', displayStem: '番',
      subtitle: '「番」字家族：用手播種「播」、用羽飛動「翻」、大水藩籬或草部「蕃」！',
      tasks: [
        { res: '播', zy: 'ㄅㄛˋ', rad: '扌', word: '廣播', clue: '用手把種子撒進土裡或傳播聲音', tip: '「扌」＋「番」＝「播」（廣播、播種）' },
        { res: '翻', zy: 'ㄈㄢ', rad: '羽', word: '翻山越嶺', clue: '像鳥拍動羽毛一樣翻過去翻書頁', tip: '「番」＋「羽」＝「翻」（翻書、翻山越嶺）' }
      ]
    },
    '者': {
      stem: '者', displayStem: '者',
      subtitle: '核心「者」字家族！豬肉動物用犭、煮飯熱湯下面用灬火、夏天酷暑用日、寫著名作家用艹！',
      tasks: [
        { res: '豬', zy: 'ㄓㄨ', rad: '犭', word: '小豬', clue: '粉紅色愛哼哼叫的可愛農場動物', tip: '「犭」＋「者」＝「豬」（小豬、野豬）' },
        { res: '煮', zy: 'ㄓㄨˇ', rad: '灬', word: '煮飯', clue: '把水加熱滾沸來烹煮好食物', tip: '「者」在上 ＋「灬」在下 ＝「煮」（煮飯、水煮）' },
        { res: '暑', zy: 'ㄕㄨˇ', rad: '日', word: '暑假', clue: '炎熱太陽照射的夏日放假時光', tip: '「日」＋「者」＝「暑」（暑假、避暑）' },
        { res: '著', zy: 'ㄓㄨˋ', rad: '艹', word: '著名', clue: '非常有名氣、寫出一本大作品', tip: '「艹」在上 ＋「者」在下 ＝「著」（著名、作者）' }
      ]
    },
    '秀': {
      stem: '秀', displayStem: '秀',
      subtitle: '核心「秀」字家族：穿透清晰用辶、言語誘導用言、金鐵生鏽用金、彩色刺繡用糸！',
      tasks: [
        { res: '透', zy: 'ㄊㄡˋ', rad: '辶', word: '透明', clue: '光線順利穿過去、看得很清楚', tip: '「辶」外包 ＋「秀」＝「透」（透明、透亮）' },
        { res: '誘', zy: 'ㄧㄡˋ', rad: '言', word: '誘人', clue: '用好聽的話或香氣吸引人家', tip: '「言」＋「秀」＝「誘」（誘人、誘導）' },
        { res: '鏽', zy: 'ㄒㄧㄡˋ', rad: '金', word: '生鏽', clue: '鐵器金屬淋到雨水變黃褐色', tip: '「金」＋「秀」＝「鏽」（生鏽、鐵鏽）' },
        { res: '繡', zy: 'ㄒㄧㄡˋ', rad: '糸', word: '刺繡', clue: '用五顏六色絲線在布上縫出美麗花朵', tip: '「糸」＋「秀」＝「繡」（刺繡）' }
      ]
    },
    '暴': {
      stem: '暴', displayStem: '暴',
      subtitle: '「暴」字家族：水勢強大飛瀉是「瀑」、爆炸用火是「爆」、曬太陽曝光是「曝」！',
      tasks: [
        { res: '瀑', zy: 'ㄆㄨˋ', rad: '氵', word: '瀑布', clue: '溪水從高山懸崖嘩啦啦直衝下來', tip: '「氵」＋「暴」＝「瀑」（瀑布）' },
        { res: '爆', zy: 'ㄅㄠˋ', rad: '火', word: '爆米花', clue: '玉米粒遇高熱轟的一聲澎開來', tip: '「火」＋「暴」＝「爆」（爆米花、爆發）' },
        { res: '曝', zy: 'ㄆㄨˋ', rad: '日', word: '曝曬', clue: '把物品放在強烈太陽光下曬乾', tip: '「日」＋「暴」＝「曝」（曝曬、曝光）' }
      ]
    }
  };

  // Canonical lesson circle lineups guaranteeing 100% clean, rich, non-duplicated families per lesson
  const GRADE_LESSON_FAMILIES = {
    'g2:7': ['同', '青', '主', '巴', '尚'],
    'g2:8': ['分', '皮', '才', '合', '氏'],
    'g2:9': ['京', '台', '半', '谷', '可'],
    'g2:10': ['平', '寺', '是', '迷', '反'],
    'g2:11': ['亥', '兆', '申', '荒', '且'],
    'g2:12': ['古', '工', '皮', '永', '胡'],
    'g4:7': ['青', '包', '各', '昔', '白'],
    'g4:8': ['京', '良', '喿', '丁', '喬'],
    'g4:9': ['莫', '方', '是', '胡', '古'],
    'g4:10': ['肖', '榮字頭', '交', '扁', '差'],
    'g4:11': ['丁', '干', '白', '僉', '且'],
    'g4:12': ['采', '每', '般', '邦', '留']
  };

  const GRADE_META = {
    g2: { prefix: '2', lessonTitle: (ln) => `二上 第${ln}課` },
    g4: { prefix: '4', lessonTitle: (ln) => `四上 第${ln}課` }
  };

  function splitWord(word, ch) {
    const idx = String(word || '').indexOf(ch);
    if (idx < 0) return { before: '', after: '', word };
    return {
      before: word.slice(0, idx),
      after: word.slice(idx + ch.length),
      word
    };
  }

  function buildSamePageCircle(gradeKey, ln, famKey, priorityRank) {
    const fam = FAM[famKey];
    if (!fam || !Array.isArray(fam.tasks) || fam.tasks.length < 2) return null;

    const meta = GRADE_META[gradeKey];
    const lesson = meta.lessonTitle(ln);
    const circleId = `fc_${gradeKey}_l${ln}_${fam.stem === '榮字頭' ? 'rongtop' : fam.stem}`;

    const tasks = fam.tasks.map((t, idx) => {
      const sp = splitWord(t.word, t.res);
      return {
        id: `${circleId}_${idx + 1}`,
        gemId: GEMS_CYCLE_PUBLIC[(ln + idx) % GEMS_CYCLE_PUBLIC.length],
        lesson,
        lessonNum: ln,
        prompt: `${t.clue}（${sp.before}____${sp.after}）`,
        spokenQuestion: '想一想，這個核心部件加上哪一個部首元素可以完成右邊的詞語呢？',
        answerRadical: t.rad,
        resultChar: t.res,
        resultZhuyin: t.zy,
        resultWord: t.word,
        before: sp.before,
        after: sp.after,
        clue: t.clue,
        spokenAnswer: `答對了！${t.tip}！`,
        tip: t.tip
      };
    });

    // Build runes covering every unique answerRadical in this family (3..6 runes cleanly)
    const uniqueRads = Array.from(new Set(tasks.map((t) => t.answerRadical)));
    const fallbackPool = ['氵', '木', '扌', '口', '言', '忄', '艹', '皿'].filter((r) => !uniqueRads.includes(r));
    while (uniqueRads.length < 4 && fallbackPool.length > 0) {
      uniqueRads.push(fallbackPool.shift());
    }
    const runes = uniqueRads.map(getRuneObj);

    return {
      id: circleId,
      lessonNum: ln,
      stem: fam.stem,
      displayStem: fam.displayStem || fam.stem,
      stemVisualType: fam.stemVisualType || null,
      title: `核心【${fam.displayStem || fam.stem}】・${lesson}`,
      subtitle: fam.subtitle,
      samePageGroup: true,
      priorityGroup: priorityRank < 2,
      priorityRank,
      runes,
      tasks
    };
  }

  function buildSamePageCircleForBook(bookPrefix, ln, famKey, priorityRank, matchedChars) {
    const fam = FAM[famKey];
    if (!fam || !Array.isArray(fam.tasks) || fam.tasks.length < 2) return null;

    const safePrefix = bookPrefix ? `${bookPrefix} ` : '';
    const lesson = `${safePrefix}第${ln}課`;
    const circleId = `fc_${bookPrefix || 'std'}_l${ln}_${fam.stem === '榮字頭' ? 'rongtop' : fam.stem}`;
    const stemDisplay = fam.displayStem || fam.stem;
    const matchTag = Array.isArray(matchedChars) && matchedChars.length > 0
      ? `本課生字：${matchedChars.join('、')}`
      : '延伸暖身練習';

    const tasks = fam.tasks.map((t, idx) => {
      const sp = splitWord(t.word, t.res);
      return {
        id: `${circleId}_${idx + 1}`,
        gemId: GEMS_CYCLE_PUBLIC[(ln + idx) % GEMS_CYCLE_PUBLIC.length],
        lesson,
        lessonNum: ln,
        prompt: `${t.clue}（${sp.before}____${sp.after}）`,
        spokenQuestion: '想一想，這個核心部件加上哪一個部首元素可以完成右邊的詞語呢？',
        answerRadical: t.rad,
        resultChar: t.res,
        resultZhuyin: t.zy,
        resultWord: t.word,
        before: sp.before,
        after: sp.after,
        clue: t.clue,
        spokenAnswer: `答對了！${t.tip}！`,
        tip: t.tip
      };
    });

    const uniqueRads = Array.from(new Set(tasks.map((t) => t.answerRadical)));
    const fallbackPool = ['氵', '木', '扌', '口', '言', '忄', '艹', '皿'].filter((r) => !uniqueRads.includes(r));
    while (uniqueRads.length < 4 && fallbackPool.length > 0) {
      uniqueRads.push(fallbackPool.shift());
    }
    const runes = uniqueRads.map(getRuneObj);

    return {
      id: circleId,
      lessonNum: ln,
      stem: fam.stem,
      displayStem: stemDisplay,
      stemVisualType: fam.stemVisualType || null,
      title: `核心【${stemDisplay}】・${matchTag}`,
      subtitle: fam.subtitle,
      matchedChars: matchedChars || [],
      samePageGroup: true,
      priorityGroup: priorityRank < 2,
      priorityRank,
      runes,
      tasks
    };
  }

  // Build 100% lesson-vocabulary-matched Fusion circles for ANY textbook / semester / grade
  window.buildLessonMatchedFusionCircles = function buildLessonMatchedFusionCircles(book) {
    if (!book || !Array.isArray(book.lessons)) return [];
    const bookPrefix = book.shortPrefix || book.shortName || '';
    const famEntries = Object.entries(FAM);
    const warmupPool = ['青', '包', '分', '巴', '馬', '工', '皮', '可'];
    const result = [];

    book.lessons.forEach((les) => {
      const ln = Number(les.num);
      const lesChars = (les.characters || [])
        .filter((c) => c && !c.isZhuyin && c.char)
        .map((c) => String(c.char).trim());

      const matched = [];
      famEntries.forEach(([famKey, fam]) => {
        const resSet = new Set((fam.tasks || []).map((t) => t.res));
        const hits = lesChars.filter((ch) => resSet.has(ch) || ch === fam.stem);
        const uniqueHits = Array.from(new Set(hits));
        if (uniqueHits.length > 0) {
          matched.push({ famKey, hits: uniqueHits });
        }
      });

      matched.sort((a, b) => b.hits.length - a.hits.length);
      const picked = matched.slice(0, 4);

      if (picked.length > 0) {
        picked.forEach((entry, idx) => {
          const circle = buildSamePageCircleForBook(bookPrefix, ln, entry.famKey, idx, entry.hits);
          if (circle) result.push(circle);
        });
      } else {
        const fallbackKey = warmupPool[ln % warmupPool.length];
        const circle = buildSamePageCircleForBook(bookPrefix, ln, fallbackKey, 0, []);
        if (circle) result.push(circle);
      }
    });

    return result;
  };

  const GEMS_CYCLE_PUBLIC = ['ruby', 'emerald', 'sapphire', 'amethyst', 'topaz', 'aquamarine', 'citrine', 'opal', 'pearl', 'diamond', 'peridot', 'garnet'];

  const data = window.ALCHEMY_DATA;
  if (!data) return;

  ['g2', 'g4'].forEach((gradeKey) => {
    if (!data[gradeKey]) return;
    const builtCircles = [];
    [7, 8, 9, 10, 11, 12].forEach((ln) => {
      const famKeys = GRADE_LESSON_FAMILIES[`${gradeKey}:${ln}`] || [];
      const seenStems = new Set();
      famKeys.forEach((key, idx) => {
        if (seenStems.has(key)) return;
        seenStems.add(key);
        const circle = buildSamePageCircle(gradeKey, ln, key, idx);
        if (circle) builtCircles.push(circle);
      });
    });
    data[gradeKey].fusion = builtCircles;
  });
})();
