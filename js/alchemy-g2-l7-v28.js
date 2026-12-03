(() => {
  // ================= 1. SPATIAL LAYOUT CLASSIFIER FOR FUSION COMPONENTS =================
  const RL_CHARS = new Set([
    '切', '划', '印', '形', '刺', '刻', '既', '郁', '師', '效',
    '朗', '彩', '頂', '項', '新', '對', '歌', '數', '頭', '頸',
    '鴿', '翻', '離', '鵝', '歡', '題', '匙'
  ]);

  const TB_CHARS = new Set([
    '安', '百', '享', '京', '奇', '尚', '芝', '芭', '芳', '客',
    '容', '突', '苔', '苦', '苹', '南', '隻', '竟', '異', '富',
    '景', '最', '等', '筒', '答', '菇', '菜', '華', '歲', '節',
    '罩', '義', '蒼', '蒸', '審', '篇', '蔔', '蔬', '震', '舉',
    '薄', '羅', '蘑', '蘿', '壽', '首', '黃', '嵐'
  ]);

  const BT_CHARS = new Set([
    '分', '各', '吉', '名', '字', '忘', '念', '背', '案', '桌',
    '泰', '帶', '盒', '蛋', '袋', '掌', '然', '盜', '勢', '幕',
    '榮', '緊', '慕', '熱', '盤', '醬', '變', '當', '常', '鬱',
    '表', '哥', '想', '思'
  ]);

  const WRAP_OUT_CHARS = new Set([
    '困', '圓', '開', '閒', '尼', '底', '房', '扁', '扇', '廟',
    '迅', '迫', '逃', '通', '逛', '遍', '趕', '遛', '遲', '邁',
    '國', '園', '店', '座', '廳'
  ]);

  const WRAP_IN_CHARS = new Set(['問', '龐', '聞', '悶']);

  const TOP_RADICALS = new Set(['艹', '竹', '宀', '穴', '雨', '罒', '亠']);
  const RIGHT_RADICALS = new Set(['刂', '卩', '彡', '攵', '欠', '頁', '鳥', '隹', '斤', '寸']);
  const BOTTOM_RADICALS = new Set(['心', '皿', '灬']);
  const OUT_RADICALS = new Set(['囗', '辶', '走', '广', '戶', '尸']);

  window.getFusionLayout = function getFusionLayout(resultChar, stem, answerRadical) {
    const rad = String(answerRadical || '').trim();
    if (RL_CHARS.has(resultChar) || (!TB_CHARS.has(resultChar) && RIGHT_RADICALS.has(rad))) {
      return { layout: 'rl', label: '左右結構・聲旁在左 ＋ 部首在右', radPlaceholder: '＋右部首' };
    }
    if (TB_CHARS.has(resultChar) || TOP_RADICALS.has(rad)) {
      return { layout: 'tb', label: '上下結構・部首在上 ＋ 聲旁在下', radPlaceholder: '＋上部首' };
    }
    if (BT_CHARS.has(resultChar) || BOTTOM_RADICALS.has(rad)) {
      return { layout: 'bt', label: '上下結構・聲旁在上 ＋ 部首在下', radPlaceholder: '＋下部首' };
    }
    if (WRAP_OUT_CHARS.has(resultChar) || OUT_RADICALS.has(rad)) {
      return { layout: 'wrap-out', label: '包圍結構・部首在外框包住聲旁', radPlaceholder: '＋外框部首' };
    }
    if (WRAP_IN_CHARS.has(resultChar)) {
      return { layout: 'wrap-in', label: '包圍結構・聲旁在外框 ＋ 部首在內', radPlaceholder: '＋內部首' };
    }
    return { layout: 'lr', label: '左右結構・部首在左 ＋ 聲旁在右', radPlaceholder: '＋左部首' };
  };

  // ================= 2. GRADE 2 LESSON 7 WORKBOOK SAME-PAGE QUIZZES & IDIOMS =================
  const data = window.ALCHEMY_DATA;
  if (!data || !data.g2) return;

  // Replace single-word '好' question in G2 Lesson 7 with the unified 6-word same-page quiz
  data.g2.potions = (data.g2.potions || []).filter((p) => !(Number(p.lessonNum) === 7 && p.char === '好'));

  const g2L7ComparePotions = [
    {
      id: 'g2_l7_cmp_p_hao',
      lesson: '二上 第7課',
      lessonNum: 7,
      priorityGroup: true,
      compareMode: 'pronunciation',
      char: '好',
      title: '比一比字音：「好」有兩個讀音（6 詞同頁挑戰）',
      subtitle: '「ㄏㄠˋ」代表喜愛、追求；「ㄏㄠˇ」代表棒、美、長久。幫這 6 個詞語選出正確的「好」字讀音！',
      spokenKey: 'alchemy/compare-pron-q.mp3',
      spokenPrompt: '比一比字音大挑戰！好有兩個讀音，請仔細分辨下面六個詞語的正確注音吧！',
      choices: ['ㄏㄠˋ', 'ㄏㄠˇ'],
      items: [
        { word: '好學', targetChar: '好', answer: 'ㄏㄠˋ', hint: '喜歡學習、愛讀書，念 ㄏㄠˋ（好學）！' },
        { word: '好勝', targetChar: '好', answer: 'ㄏㄠˋ', hint: '事事想贏、愛爭強好勝，念 ㄏㄠˋ（好勝）！' },
        { word: '嗜好', targetChar: '好', answer: 'ㄏㄠˋ', hint: '特別喜愛的興趣習慣，念 ㄏㄠˋ（嗜好）！' },
        { word: '好吃', targetChar: '好', answer: 'ㄏㄠˇ', hint: '食物很美味可口，念 ㄏㄠˇ（好吃）！' },
        { word: '好看', targetChar: '好', answer: 'ㄏㄠˇ', hint: '外表漂亮或節目精彩，念 ㄏㄠˇ（好看）！' },
        { word: '好久', targetChar: '好', answer: 'ㄏㄠˇ', hint: '時間經過很久很久，念 ㄏㄠˇ（好久）！' }
      ],
      summaryGroups: [
        { label: '好 ㄏㄠˋ', words: ['好學', '好勝', '嗜好'] },
        { label: '好 ㄏㄠˇ', words: ['好吃', '好看', '好久'] }
      ]
    },
    {
      id: 'g2_l7_cmp_p_tricky',
      lesson: '二上 第7課',
      lessonNum: 7,
      priorityGroup: true,
      compareMode: 'pronunciation',
      char: '當／清',
      title: '常寫錯的注音：「當」然 ＆ 「清」潔',
      subtitle: '注意舌根鼻音韻母「ㄤ」和「ㄧㄥ」，不要拼成 ㄉㄢ 或 ㄑㄧㄣ 喔！一起在同頁選出正確讀音！',
      spokenKey: 'alchemy/compare-pron-q.mp3',
      spokenPrompt: '常寫錯的注音挑戰！請小心分辨當然和清潔的正確注音吧！',
      items: [
        { word: '當然', targetChar: '當', choices: ['ㄉㄤ', 'ㄉㄢ'], answer: 'ㄉㄤ', hint: '「當」然的韻母是 ㄤ，念 ㄉㄤ（○），不是 ㄉㄢ（×）喔！' },
        { word: '清潔', targetChar: '清', choices: ['ㄑㄧㄥ', 'ㄑㄧㄣ'], answer: 'ㄑㄧㄥ', hint: '「清」潔的韻母是 ㄧㄥ，念 ㄑㄧㄥ（○），不是 ㄑㄧㄣ（×）喔！' }
      ],
      summaryGroups: [
        { label: '1. 當 ㄉㄤ（○）', words: ['當然（不要寫成 ㄉㄢ）'] },
        { label: '2. 清 ㄑㄧㄥ（○）', words: ['清潔（不要寫成 ㄑㄧㄣ）'] }
      ]
    }
  ];

  data.g2.potions = [...g2L7ComparePotions, ...data.g2.potions];

  // Add 3 same-page 6-word form comparison groups to G2 Lesson 7 Ores
  const g2L7CompareOres = [
    {
      id: 'g2_l7_cmp_o_tong_dong',
      lesson: '二上 第7課',
      lessonNum: 7,
      priorityGroup: true,
      compareMode: 'form',
      title: '比一比字形：「筒」vs「洞」（6 詞同頁挑戰）',
      subtitle: '這兩個字都有相同的部件「同」！竹字頭的「筒」多指圓管器具；水部的「洞」多指凹陷孔穴。',
      spokenKey: 'alchemy/compare-form-q.mp3',
      spokenPrompt: '比一比字形大挑戰！筒和洞都有同字部件，請幫畫面上的六個造詞選出正確的國字吧！',
      sharedPart: '同',
      pairMeta: [
        { char: '筒', zhuyin: 'ㄊㄨㄥˇ', radical: '竹部（上下）', desc: '竹子或圓管狀的物品' },
        { char: '洞', zhuyin: 'ㄉㄨㄥˋ', radical: '水部（左右）', desc: '貫穿或凹陷的孔洞' }
      ],
      choices: ['筒', '洞'],
      items: [
        { before: '針', after: '', word: '針筒', answer: '筒', hint: '醫療打針或滴藥的圓管器具是竹部的「筒」（針筒）！' },
        { before: '筆', after: '', word: '筆筒', answer: '筒', hint: '裝放鉛筆的圓筒容器是竹部的「筒」（筆筒）！' },
        { before: '郵', after: '', word: '郵筒', answer: '筒', hint: '路邊讓人投寄信件的圓桶箱子是竹部的「筒」（郵筒）！' },
        { before: '山', after: '', word: '山洞', answer: '洞', hint: '山壁裡挖出或天然形成的洞穴是水部的「洞」（山洞）！' },
        { before: '破', after: '', word: '破洞', answer: '洞', hint: '衣服或牆壁破開的孔洞是水部的「洞」（破洞）！' },
        { before: '坑', after: '', word: '坑洞', answer: '洞', hint: '地面凹下去的坑穴是水部的「洞」（坑洞）！' }
      ],
      summaryGroups: [
        { label: '筒（竹＋同・ㄊㄨㄥˇ）', words: ['針筒', '筆筒', '郵筒'] },
        { label: '洞（氵＋同・ㄉㄨㄥˋ）', words: ['山洞', '破洞', '坑洞'] }
      ]
    },
    {
      id: 'g2_l7_cmp_o_dang_chang',
      lesson: '二上 第7課',
      lessonNum: 7,
      priorityGroup: true,
      compareMode: 'form',
      title: '比一比字形：「當」vs「常」（6 詞同頁挑戰）',
      subtitle: '這兩個字上面都是「尚字頭」！下面是「田」的念「當（ㄉㄤ）」；下面是「巾」的念「常（ㄔㄤˊ）」。',
      spokenKey: 'alchemy/compare-form-q.mp3',
      spokenPrompt: '比一比字形大挑戰！當和常上面很像喔，請幫畫面上的六個造詞選出正確的國字吧！',
      sharedPart: '尚字頭（⺌冖口）',
      pairMeta: [
        { char: '當', zhuyin: 'ㄉㄤ', radical: '田部（下面有田）', desc: '正值某時刻、應當' },
        { char: '常', zhuyin: 'ㄔㄤˊ', radical: '巾部（下面有巾）', desc: '經常、平時、普遍' }
      ],
      choices: ['當', '常'],
      items: [
        { before: '', after: '天', word: '當天', answer: '當', hint: '就在那一天，要用「當」天（下面有田）！' },
        { before: '每', after: '', word: '每當', answer: '當', hint: '每一次到了那個時候，要用每「當」！' },
        { before: '', after: '時', word: '當時', answer: '當', hint: '正值那個時候，要用「當」時！' },
        { before: '平', after: '', word: '平常', answer: '常', hint: '一般日常的時候，要用平「常」（下面有巾）！' },
        { before: '', after: '見', word: '常見', answer: '常', hint: '經常看得到、不稀奇，要用「常」見！' },
        { before: '時', after: '', word: '時常', answer: '常', hint: '常常、經常發生，要用時「常」！' }
      ],
      summaryGroups: [
        { label: '當（尚頭＋田・ㄉㄤ）', words: ['當天', '每當', '當時'] },
        { label: '常（尚頭＋巾・ㄔㄤˊ）', words: ['平常', '常見', '時常'] }
      ]
    },
    {
      id: 'g2_l7_cmp_o_ke_rong',
      lesson: '二上 第7課',
      lessonNum: 7,
      priorityGroup: true,
      compareMode: 'form',
      title: '比一比字形：「客」vs「容」（6 詞同頁挑戰）',
      subtitle: '兩個字都是屋頂「宀」字頭！屋頂下是「各」的念「客（ㄎㄜˋ）」；屋頂下是「谷」的念「容（ㄖㄨㄥˊ）」。',
      spokenKey: 'alchemy/compare-form-q.mp3',
      spokenPrompt: '比一比字形大挑戰！客和容都是宀部首，請幫畫面上的六個造詞選出正確的國字吧！',
      sharedPart: '宀（屋頂部首）',
      pairMeta: [
        { char: '客', zhuyin: 'ㄎㄜˋ', radical: '宀＋各', desc: '來訪的客人、做客' },
        { char: '容', zhuyin: 'ㄖㄨㄥˊ', radical: '宀＋谷', desc: '寬大容納、簡單容易' }
      ],
      choices: ['客', '容'],
      items: [
        { before: '', after: '人', word: '客人', answer: '客', hint: '到家裡拜訪的朋友是「客」人（屋頂下是各）！' },
        { before: '', after: '氣', word: '客氣', answer: '客', hint: '禮貌謙讓不隨便就是「客」氣！' },
        { before: '請', after: '', word: '請客', answer: '客', hint: '邀請大家吃飯聚會是請「客」！' },
        { before: '', after: '易', word: '容易', answer: '容', hint: '簡單好做不困難是「容」易（屋頂下是谷）！' },
        { before: '包', after: '', word: '包容', answer: '容', hint: '像寬大山谷一樣接納別人是包「容」！' },
        { before: '美', after: '', word: '美容', answer: '容', hint: '讓面容或毛髮漂漂亮亮是美「容」！' }
      ],
      summaryGroups: [
        { label: '客（宀＋各・ㄎㄜˋ）', words: ['客人', '客氣', '請客'] },
        { label: '容（宀＋谷・ㄖㄨㄥˊ）', words: ['容易', '包容', '美容'] }
      ]
    }
  ];

  data.g2.ores = [...g2L7CompareOres, ...(data.g2.ores || [])];

  // Add textbook Lesson 7 fusion circle 核心【同】 showing 竹 (TOP) vs 氵 (LEFT)
  const existingTong = (data.g2.fusion || []).some((c) => c.stem === '同');
  if (!existingTong) {
    data.g2.fusion = [
      {
        id: 'c_g2_l7_tong',
        stem: '同',
        stemSound: 'ㄊㄨㄥˊ',
        runes: [
          { radical: '竹', name: '竹元素', icon: '🎋', color: '#10B981' },
          { radical: '氵', name: '水元素', icon: '💧', color: '#3B82F6' },
          { radical: '木', name: '木元素', icon: '🪵', color: '#B45309' },
          { radical: '口', name: '口元素', icon: '👄', color: '#EC4899' }
        ],
        tasks: [
          {
            id: 'f_g2_l7_tong',
            lesson: '二上 第7課',
            lessonNum: 7,
            prompt: '把「同」放在下面、上面加上「____」部首，就會變成裝筆或郵件的圓「____」！',
            answerRadical: '竹',
            resultChar: '筒',
            resultZhuyin: 'ㄊㄨㄥˇ',
            resultWord: '筆筒・郵筒',
            tip: '竹子在上 ＋ 同在下 ＝ 筒（上下結構：針筒、筆筒、郵筒）！',
            spokenQuestion: '想一想，在同的上面加上哪一個部首，可以組合成裝筆用的筆筒呢？',
            spokenAnswer: '太棒了！竹在上面、同在下面，就融合成竹部的筒！例如針筒、筆筒、郵筒！'
          },
          {
            id: 'f_g2_l7_dong',
            lesson: '二上 第7課',
            lessonNum: 7,
            prompt: '把「同」放在右邊、左邊加上「____」部首，就會變成山壁裡凹進去的山「____」！',
            answerRadical: '氵',
            resultChar: '洞',
            resultZhuyin: 'ㄉㄨㄥˋ',
            resultWord: '山洞・破洞',
            tip: '氵在左 ＋ 同在右 ＝ 洞（左右結構：山洞、破洞、坑洞）！',
            spokenQuestion: '想一想，在同的左邊加上哪一個水部首，可以變成山壁裡的山洞呢？',
            spokenAnswer: '答對了！三點水在左邊、同在右邊，就融合成洞！例如山洞、破洞、坑洞！'
          }
        ]
      },
      ...(data.g2.fusion || [])
    ];
  }

  // Add workbook idioms 出奇制勝 and 節外生枝 to Grade 2 Lesson 7 idioms (生龍活虎 is already present as i2-l7-8)
  if (window.IDIOM_DATA && Array.isArray(window.IDIOM_DATA.g2)) {
    const existingIdioms = new Set(window.IDIOM_DATA.g2.map((it) => `${it.lessonNum}:${it.idiom}`));
    const extraG2L7Idioms = [
      {
        id: 'g2_l7_chuqi',
        lesson: '二上 第7課',
        lessonNum: 7,
        char: '奇',
        idiom: '出奇制勝',
        zhuyin: 'ㄔㄨ ㄑㄧˊ ㄓˋ ㄕㄥˋ',
        question: '比喻用奇特、創新的方法去應對問題並獲得勝利，是指哪一個課本成語？',
        spokenQuestion: '比喻用奇特、創新的方法來獲得勝利或成效，請問是指哪一個成語呢？',
        options: ['出奇制勝', '千篇一律', '按部就班', '照本宣科'],
        origin: '出自《孫子兵法・勢篇》「以正合，以奇勝」，意思是用對手想不到的聰明妙計就能取得勝利！課本例句：他用出奇制勝的方法，成功解決了難題。',
        meaning: '比喻用奇特、創新的方法來取得勝利或良好成效。',
        spokenAnswer: '答對了！是出奇制勝，遇見困難動動腦用創新好方法，就能出奇制勝解決難題！'
      },
      {
        id: 'g2_l7_jiewai',
        lesson: '二上 第7課',
        lessonNum: 7,
        char: '節',
        idiom: '節外生枝',
        zhuyin: 'ㄐㄧㄝˊ ㄨㄞˋ ㄕㄥ ㄓ',
        question: '本來只是一件簡單的小事，卻意外又長出新的麻煩或問題，是指哪一個課本成語？',
        spokenQuestion: '比喻原本順利的事情卻又另外生出新的枝節或麻煩，請問是指哪一個成語呢？',
        options: ['節外生枝', '一帆風順', '水到渠成', '事半功倍'],
        origin: '源自宋代語錄，就像竹子在竹節之外又突然多冒出橫枝一樣！課本例句：原本只是一件小事，沒想到會節外生枝，越鬧越大。',
        meaning: '比喻事情在進行中又另外生出事端或麻煩。',
        spokenAnswer: '答對了！是節外生枝，比喻意外多出額外麻煩！把事情一步步處理好就不容易節外生枝喔！'
      }
    ];
    extraG2L7Idioms.forEach((it) => {
      if (!existingIdioms.has(`${it.lessonNum}:${it.idiom}`)) {
        window.IDIOM_DATA.g2.unshift(it);
      }
    });
  }
})();
