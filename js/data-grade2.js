(() => {
  const baseLessons = (window.FARM_DATA && window.FARM_DATA.lessons) || [];

  function cloneWorld(idx) {
    const src = baseLessons[idx] || baseLessons[0];
    return {
      worldName: src.worldName,
      worldIcon: src.worldIcon,
      bgImage: src.bgImage,
      signPositions: src.signPositions,
      zoneSlots: src.zoneSlots,
      animals: src.animals,
      feeds: src.feeds
    };
  }

  const grade2Lessons = [
    {
      id: 'g2-l7',
      num: 7,
      title: '不一樣的美食',
      ...cloneWorld(0),
      characters: [
        { char: '樣', word: '不一樣', strokes: 15, radical: '木部', radicalOptions: ['木部', '魚部', '工部', '水部'], zhuyin: 'ㄧㄤˋ', zhuyinOptions: ['ㄧㄤˋ', 'ㄧㄢ', 'ㄧㄤ', 'ㄧㄤˊ'] },
        { char: '食', word: '美食', strokes: 9, radical: '食部', radicalOptions: ['食部', '弓部', '走部', '土部'], zhuyin: 'ㄕˊ', zhuyinOptions: ['ㄕˊ', 'ㄙ', 'ㄕ', 'ㄕˇ'] },
        { char: '郊', word: '郊外', strokes: 9, radical: '邑部', radicalOptions: ['邑部', '食部', '小部', '皿部'], zhuyin: 'ㄐㄧㄠ', zhuyinOptions: ['ㄐㄧㄠ', 'ㄑㄧㄠ', 'ㄐㄧㄠˊ', 'ㄐㄧㄠˇ'] },
        { char: '活', word: '活動', strokes: 9, radical: '水部', radicalOptions: ['水部', '巾部', '火部', '禾部'], zhuyin: 'ㄏㄨㄛˊ', zhuyinOptions: ['ㄏㄨㄛˊ', 'ㄈㄨㄛ', 'ㄏㄨㄛ', 'ㄏㄨㄛˇ'] },
        { char: '奇', word: '好奇', strokes: 8, radical: '大部', radicalOptions: ['大部', '白部', '魚部', '工部'], zhuyin: 'ㄑㄧˊ', zhuyinOptions: ['ㄑㄧˊ', 'ㄐㄧ', 'ㄑㄧ', 'ㄑㄧˇ'] },
        { char: '筒', word: '竹筒', strokes: 12, radical: '竹部', radicalOptions: ['竹部', '貝部', '頁部', '大部'], zhuyin: 'ㄊㄨㄥˇ', zhuyinOptions: ['ㄊㄨㄥˇ', 'ㄉㄨㄥ', 'ㄊㄨㄥ', 'ㄊㄨㄥˊ'] },
        { char: '香', word: '香味', strokes: 9, radical: '香部', radicalOptions: ['香部', '示部', '艸部', '辵部'], zhuyin: 'ㄒㄧㄤ', zhuyinOptions: ['ㄒㄧㄤ', 'ㄒㄧㄢ', 'ㄒㄧㄤˊ', 'ㄒㄧㄤˇ'] },
        { char: '味', word: '香味', strokes: 8, radical: '口部', radicalOptions: ['口部', '十部', '月部', '馬部'], zhuyin: 'ㄨㄟˋ', zhuyinOptions: ['ㄨㄟˋ', 'ㄨㄟ', 'ㄨㄟˊ', 'ㄨㄟˇ'] },
        { char: '便', word: '便當盒', strokes: 9, radical: '人部', radicalOptions: ['人部', '彳部', '邑部', '女部'], zhuyin: 'ㄅㄧㄢˋ', zhuyinOptions: ['ㄅㄧㄢˋ', 'ㄆㄧㄢ', 'ㄅㄧㄢ', 'ㄅㄧㄢˊ'] },
        { char: '當', word: '便當盒', strokes: 13, radical: '田部', radicalOptions: ['田部', '手部', '米部', '貝部'], zhuyin: 'ㄉㄤ', zhuyinOptions: ['ㄉㄤ', 'ㄊㄤ', 'ㄉㄤˊ', 'ㄉㄤˇ'] },
        { char: '盒', word: '便當盒', strokes: 11, radical: '皿部', radicalOptions: ['皿部', '衣部', '門部', '力部'], zhuyin: 'ㄏㄜˊ', zhuyinOptions: ['ㄏㄜˊ', 'ㄈㄜ', 'ㄏㄜ', 'ㄏㄜˇ'] },
        { char: '客', word: '客家人', strokes: 9, radical: '宀部', radicalOptions: ['宀部', '辵部', '一部', '弓部'], zhuyin: 'ㄎㄜˋ', zhuyinOptions: ['ㄎㄜˋ', 'ㄍㄜ', 'ㄎㄜ', 'ㄎㄜˊ'] },
        { char: '清', word: '清明節', strokes: 11, radical: '水部', radicalOptions: ['水部', '田部', '米部', '貝部'], zhuyin: 'ㄑㄧㄥ', zhuyinOptions: ['ㄑㄧㄥ', 'ㄐㄧㄥ', 'ㄑㄧㄥˊ', 'ㄑㄧㄥˇ'] },
        { char: '節', word: '清明節', strokes: 13, radical: '竹部', radicalOptions: ['竹部', '阜部', '子部', '日部'], zhuyin: 'ㄐㄧㄝˊ', zhuyinOptions: ['ㄐㄧㄝˊ', 'ㄑㄧㄝ', 'ㄐㄧㄝ', 'ㄐㄧㄝˇ'] },
        { char: '保', word: '保命', strokes: 9, radical: '人部', radicalOptions: ['人部', '走部', '土部', '心部'], zhuyin: 'ㄅㄠˇ', zhuyinOptions: ['ㄅㄠˇ', 'ㄆㄠ', 'ㄅㄠ', 'ㄅㄠˊ'] },
        { char: '平', word: '平安', strokes: 5, radical: '干部', radicalOptions: ['干部', '田部', '米部', '貝部'], zhuyin: 'ㄆㄧㄥˊ', zhuyinOptions: ['ㄆㄧㄥˊ', 'ㄅㄧㄥ', 'ㄆㄧㄥ', 'ㄆㄧㄥˇ'] },
        { char: '安', word: '安全', strokes: 6, radical: '宀部', radicalOptions: ['宀部', '阜部', '子部', '日部'], zhuyin: 'ㄢ', zhuyinOptions: ['ㄢ', 'ㄤ', 'ㄢˊ', 'ㄢˇ'] },
        { char: '南', word: '南方', strokes: 9, radical: '十部', radicalOptions: ['十部', '頁部', '大部', '白部'], zhuyin: 'ㄋㄢˊ', zhuyinOptions: ['ㄋㄢˊ', 'ㄌㄢ', 'ㄋㄢ', 'ㄋㄢˇ'] }
      ]
    },
    {
      id: 'g2-l8',
      num: 8,
      title: '美食分享日',
      ...cloneWorld(1),
      characters: [
        { char: '介', word: '介紹', strokes: 4, radical: '人部', radicalOptions: ['人部', '車部', '鳥部', '宀部'], zhuyin: 'ㄐㄧㄝˋ', zhuyinOptions: ['ㄐㄧㄝˋ', 'ㄑㄧㄝ', 'ㄐㄧㄝ', 'ㄐㄧㄝˊ'] },
        { char: '圓', word: '圓形', strokes: 13, radical: '囗部', radicalOptions: ['囗部', '足部', '食部', '小部'], zhuyin: 'ㄩㄢˊ', zhuyinOptions: ['ㄩㄢˊ', 'ㄩㄤ', 'ㄩㄢ', 'ㄩㄢˇ'] },
        { char: '形', word: '圓形', strokes: 7, radical: '彡部', radicalOptions: ['彡部', '力部', '攵部', '阜部'], zhuyin: 'ㄒㄧㄥˊ', zhuyinOptions: ['ㄒㄧㄥˊ', 'ㄒㄧㄣ', 'ㄒㄧㄥ', 'ㄒㄧㄥˇ'] },
        { char: '白', word: '白紙', strokes: 5, radical: '白部', radicalOptions: ['白部', '足部', '食部', '小部'], zhuyin: 'ㄅㄞˊ', zhuyinOptions: ['ㄅㄞˊ', 'ㄆㄞ', 'ㄅㄞ', 'ㄅㄞˇ'] },
        { char: '紙', word: '白紙', strokes: 10, radical: '糸部', radicalOptions: ['糸部', '禾部', '虫部', '金部'], zhuyin: 'ㄓˇ', zhuyinOptions: ['ㄓˇ', 'ㄗ', 'ㄓ', 'ㄓˊ'] },
        { char: '米', word: '米線', strokes: 6, radical: '米部', radicalOptions: ['米部', '子部', '日部', '目部'], zhuyin: 'ㄇㄧˇ', zhuyinOptions: ['ㄇㄧˇ', 'ㄇㄧ', 'ㄇㄧˊ', 'ㄇㄧˋ'] },
        { char: '變', word: '變化', strokes: 23, radical: '言部', radicalOptions: ['言部', '辵部', '一部', '弓部'], zhuyin: 'ㄅㄧㄢˋ', zhuyinOptions: ['ㄅㄧㄢˋ', 'ㄆㄧㄢ', 'ㄅㄧㄢ', 'ㄅㄧㄢˊ'] },
        { char: '軟', word: '軟糖', strokes: 11, radical: '車部', radicalOptions: ['車部', '口部', '广部', '犬部'], zhuyin: 'ㄖㄨㄢˇ', zhuyinOptions: ['ㄖㄨㄢˇ', 'ㄖㄨㄤ', 'ㄖㄨㄢ', 'ㄖㄨㄢˊ'] },
        { char: '搶', word: '搶救', strokes: 13, radical: '手部', radicalOptions: ['手部', '雨部', '十部', '月部'], zhuyin: 'ㄑㄧㄤˇ', zhuyinOptions: ['ㄑㄧㄤˇ', 'ㄐㄧㄤ', 'ㄑㄧㄤ', 'ㄑㄧㄤˊ'] },
        { char: '材', word: '食材', strokes: 7, radical: '木部', radicalOptions: ['木部', '邑部', '女部', '手部'], zhuyin: 'ㄘㄞˊ', zhuyinOptions: ['ㄘㄞˊ', 'ㄔㄞ', 'ㄘㄞ', 'ㄘㄞˇ'] },
        { char: '蝦', word: '蝦子', strokes: 15, radical: '虫部', radicalOptions: ['虫部', '山部', '木部', '石部'], zhuyin: 'ㄒㄧㄚ', zhuyinOptions: ['ㄒㄧㄚ', 'ㄒㄧㄚˊ', 'ㄒㄧㄚˇ', 'ㄒㄧㄚˋ'] },
        { char: '線', word: '米線', strokes: 15, radical: '糸部', radicalOptions: ['糸部', '手部', '田部', '米部'], zhuyin: 'ㄒㄧㄢˋ', zhuyinOptions: ['ㄒㄧㄢˋ', 'ㄒㄧㄤ', 'ㄒㄧㄢ', 'ㄒㄧㄢˊ'] },
        { char: '各', word: '各種', strokes: 6, radical: '口部', radicalOptions: ['口部', '力部', '攵部', '阜部'], zhuyin: 'ㄍㄜˋ', zhuyinOptions: ['ㄍㄜˋ', 'ㄎㄜ', 'ㄍㄜ', 'ㄍㄜˊ'] },
        { char: '種', word: '各種', strokes: 14, radical: '禾部', radicalOptions: ['禾部', '玉部', '竹部', '言部'], zhuyin: 'ㄓㄨㄥˇ', zhuyinOptions: ['ㄓㄨㄥˇ', 'ㄗㄨㄥ', 'ㄓㄨㄥ', 'ㄓㄨㄥˊ'] },
        { char: '菜', word: '青菜', strokes: 12, radical: '艸部', radicalOptions: ['艸部', '人部', '巾部', '火部'], zhuyin: 'ㄘㄞˋ', zhuyinOptions: ['ㄘㄞˋ', 'ㄔㄞ', 'ㄘㄞ', 'ㄘㄞˊ'] },
        { char: '接', word: '連接', strokes: 11, radical: '手部', radicalOptions: ['手部', '目部', '糸部', '足部'], zhuyin: 'ㄐㄧㄝ', zhuyinOptions: ['ㄐㄧㄝ', 'ㄑㄧㄝ', 'ㄐㄧㄝˊ', 'ㄐㄧㄝˇ'] },
        { char: '聽', word: '聽力', strokes: 22, radical: '耳部', radicalOptions: ['耳部', '攵部', '阜部', '子部'], zhuyin: 'ㄊㄧㄥ', zhuyinOptions: ['ㄊㄧㄥ', 'ㄉㄧㄥ', 'ㄊㄧㄥˊ', 'ㄊㄧㄥˇ'] },
        { char: '更', word: '更加', strokes: 7, radical: '曰部', radicalOptions: ['曰部', '子部', '日部', '目部'], zhuyin: 'ㄍㄥˋ', zhuyinOptions: ['ㄍㄥˋ', 'ㄎㄥ', 'ㄍㄥ', 'ㄍㄥˊ'] }
      ]
    },
    {
      id: 'g2-l9',
      num: 9,
      title: '好味道',
      ...cloneWorld(2),
      characters: [
        { char: '黃', word: '米黃', strokes: 12, radical: '黃部', radicalOptions: ['黃部', '白部', '魚部', '工部'], zhuyin: 'ㄏㄨㄤˊ', zhuyinOptions: ['ㄏㄨㄤˊ', 'ㄈㄨㄤ', 'ㄏㄨㄤ', 'ㄏㄨㄤˇ'] },
        { char: '沖', word: '怒氣沖天', strokes: 7, radical: '水部', radicalOptions: ['水部', '工部', '示部', '艸部'], zhuyin: 'ㄔㄨㄥ', zhuyinOptions: ['ㄔㄨㄥ', 'ㄘㄨㄥ', 'ㄔㄨㄥˊ', 'ㄔㄨㄥˇ'] },
        { char: '澡', word: '洗澡', strokes: 16, radical: '水部', radicalOptions: ['水部', '衣部', '門部', '力部'], zhuyin: 'ㄗㄠˇ', zhuyinOptions: ['ㄗㄠˇ', 'ㄓㄠ', 'ㄗㄠ', 'ㄗㄠˊ'] },
        { char: '蘿', word: '蘿蔔', strokes: 23, radical: '艸部', radicalOptions: ['艸部', '貝部', '頁部', '大部'], zhuyin: 'ㄌㄨㄛˊ', zhuyinOptions: ['ㄌㄨㄛˊ', 'ㄋㄨㄛ', 'ㄌㄨㄛ', 'ㄌㄨㄛˇ'] },
        { char: '蔔', word: '蘿蔔', strokes: 15, radical: '艸部', radicalOptions: ['艸部', '門部', '力部', '攵部'], zhuyin: 'ㄅㄛˊ', zhuyinOptions: ['ㄅㄛˊ', 'ㄆㄛ', 'ㄅㄛ', 'ㄅㄛˇ'] },
        { char: '哪', word: '哪裡', strokes: 10, radical: '口部', radicalOptions: ['口部', '車部', '鳥部', '宀部'], zhuyin: 'ㄋㄚˇ', zhuyinOptions: ['ㄋㄚˇ', 'ㄌㄚ', 'ㄋㄚ', 'ㄋㄚˊ'] },
        { char: '粒', word: '米粒', strokes: 11, radical: '米部', radicalOptions: ['米部', '衣部', '門部', '力部'], zhuyin: 'ㄌㄧˋ', zhuyinOptions: ['ㄌㄧˋ', 'ㄋㄧ', 'ㄌㄧ', 'ㄌㄧˊ'] },
        { char: '熱', word: '熱天', strokes: 15, radical: '火部', radicalOptions: ['火部', '禾部', '虫部', '金部'], zhuyin: 'ㄖㄜˋ', zhuyinOptions: ['ㄖㄜˋ', 'ㄖㄜ', 'ㄖㄜˊ', 'ㄖㄜˇ'] },
        { char: '浴', word: '浴室', strokes: 10, radical: '水部', radicalOptions: ['水部', '十部', '月部', '馬部'], zhuyin: 'ㄩˋ', zhuyinOptions: ['ㄩˋ', 'ㄩ', 'ㄩˊ', 'ㄩˇ'] },
        { char: '蒸', word: '蒸飯', strokes: 14, radical: '艸部', radicalOptions: ['艸部', '木部', '石部', '肉部'], zhuyin: 'ㄓㄥ', zhuyinOptions: ['ㄓㄥ', 'ㄗㄥ', 'ㄓㄥˊ', 'ㄓㄥˇ'] },
        { char: '胖', word: '肥胖', strokes: 9, radical: '肉部', radicalOptions: ['肉部', '力部', '攵部', '阜部'], zhuyin: 'ㄆㄤˋ', zhuyinOptions: ['ㄆㄤˋ', 'ㄅㄤ', 'ㄆㄤ', 'ㄆㄤˊ'] },
        { char: '名', word: '點名', strokes: 6, radical: '口部', radicalOptions: ['口部', '頁部', '大部', '白部'], zhuyin: 'ㄇㄧㄥˊ', zhuyinOptions: ['ㄇㄧㄥˊ', 'ㄇㄧㄣ', 'ㄇㄧㄥ', 'ㄇㄧㄥˇ'] },
        { char: '苔', word: '海苔', strokes: 9, radical: '艸部', radicalOptions: ['艸部', '弓部', '走部', '土部'], zhuyin: 'ㄊㄞˊ', zhuyinOptions: ['ㄊㄞˊ', 'ㄉㄞ', 'ㄊㄞ', 'ㄊㄞˇ'] },
        { char: '蛋', word: '雞蛋', strokes: 11, radical: '虫部', radicalOptions: ['虫部', '广部', '犬部', '立部'], zhuyin: 'ㄉㄢˋ', zhuyinOptions: ['ㄉㄢˋ', 'ㄊㄢ', 'ㄉㄢ', 'ㄉㄢˊ'] },
        { char: '蔬', word: '蔬菜', strokes: 15, radical: '艸部', radicalOptions: ['艸部', '广部', '犬部', '立部'], zhuyin: 'ㄕㄨ', zhuyinOptions: ['ㄕㄨ', 'ㄙㄨ', 'ㄕㄨˊ', 'ㄕㄨˇ'] },
        { char: '通', word: '通暢', strokes: 11, radical: '辵部', radicalOptions: ['辵部', '金部', '刀部', '彳部'], zhuyin: 'ㄊㄨㄥ', zhuyinOptions: ['ㄊㄨㄥ', 'ㄉㄨㄥ', 'ㄊㄨㄥˊ', 'ㄊㄨㄥˇ'] },
        { char: '細', word: '細心', strokes: 11, radical: '糸部', radicalOptions: ['糸部', '米部', '貝部', '頁部'], zhuyin: 'ㄒㄧˋ', zhuyinOptions: ['ㄒㄧˋ', 'ㄒㄧ', 'ㄒㄧˊ', 'ㄒㄧˇ'] },
        { char: '淡', word: '清淡', strokes: 11, radical: '水部', radicalOptions: ['水部', '口部', '广部', '犬部'], zhuyin: 'ㄉㄢˋ', zhuyinOptions: ['ㄉㄢˋ', 'ㄊㄢ', 'ㄉㄢ', 'ㄉㄢˊ'] }
      ]
    },
    {
      id: 'g2-l10',
      num: 10,
      title: '加加減減',
      ...cloneWorld(3),
      characters: [
        { char: '減', word: '減少', strokes: 12, radical: '水部', radicalOptions: ['水部', '女部', '手部', '田部'], zhuyin: 'ㄐㄧㄢˇ', zhuyinOptions: ['ㄐㄧㄢˇ', 'ㄑㄧㄢ', 'ㄐㄧㄢ', 'ㄐㄧㄢˊ'] },
        { char: '表', word: '表弟', strokes: 8, radical: '衣部', radicalOptions: ['衣部', '食部', '小部', '皿部'], zhuyin: 'ㄅㄧㄠˇ', zhuyinOptions: ['ㄅㄧㄠˇ', 'ㄆㄧㄠ', 'ㄅㄧㄠ', 'ㄅㄧㄠˊ'] },
        { char: '讀', word: '讀書', strokes: 22, radical: '言部', radicalOptions: ['言部', '木部', '石部', '肉部'], zhuyin: 'ㄉㄨˊ', zhuyinOptions: ['ㄉㄨˊ', 'ㄊㄨ', 'ㄉㄨ', 'ㄉㄨˇ'] },
        { char: '認', word: '認識', strokes: 14, radical: '言部', radicalOptions: ['言部', '水部', '示部', '艸部'], zhuyin: 'ㄖㄣˋ', zhuyinOptions: ['ㄖㄣˋ', 'ㄖㄥ', 'ㄖㄣ', 'ㄖㄣˊ'] },
        { char: '識', word: '認識', strokes: 19, radical: '言部', radicalOptions: ['言部', '門部', '力部', '攵部'], zhuyin: 'ㄕˋ', zhuyinOptions: ['ㄕˋ', 'ㄙ', 'ㄕ', 'ㄕˊ'] },
        { char: '謎', word: '字謎', strokes: 17, radical: '言部', radicalOptions: ['言部', '肉部', '車部', '鳥部'], zhuyin: 'ㄇㄧˊ', zhuyinOptions: ['ㄇㄧˊ', 'ㄇㄧ', 'ㄇㄧˇ', 'ㄇㄧˋ'] },
        { char: '答', word: '回答', strokes: 12, radical: '竹部', radicalOptions: ['竹部', '車部', '鳥部', '宀部'], zhuyin: 'ㄉㄚˊ', zhuyinOptions: ['ㄉㄚˊ', 'ㄊㄚ', 'ㄉㄚ', 'ㄉㄚˇ'] },
        { char: '搖', word: '搖動', strokes: 13, radical: '手部', radicalOptions: ['手部', '口部', '广部', '犬部'], zhuyin: 'ㄧㄠˊ', zhuyinOptions: ['ㄧㄠˊ', 'ㄧㄠ', 'ㄧㄠˇ', 'ㄧㄠˋ'] },
        { char: '百', word: '百科全書', strokes: 6, radical: '白部', radicalOptions: ['白部', '宀部', '穴部', '口部'], zhuyin: 'ㄅㄞˇ', zhuyinOptions: ['ㄅㄞˇ', 'ㄆㄞ', 'ㄅㄞ', 'ㄅㄞˊ'] },
        { char: '嘴', word: '嘴巴', strokes: 16, radical: '口部', radicalOptions: ['口部', '日部', '目部', '糸部'], zhuyin: 'ㄗㄨㄟˇ', zhuyinOptions: ['ㄗㄨㄟˇ', 'ㄓㄨㄟ', 'ㄗㄨㄟ', 'ㄗㄨㄟˊ'] },
        { char: '哥', word: '表哥', strokes: 10, radical: '口部', radicalOptions: ['口部', '攵部', '阜部', '子部'], zhuyin: 'ㄍㄜ', zhuyinOptions: ['ㄍㄜ', 'ㄎㄜ', 'ㄍㄜˊ', 'ㄍㄜˇ'] },
        { char: '數', word: '數學', strokes: 15, radical: '攴部', radicalOptions: ['攴部', '足部', '食部', '小部'], zhuyin: 'ㄕㄨˋ', zhuyinOptions: ['ㄕㄨˋ', 'ㄙㄨ', 'ㄕㄨ', 'ㄕㄨˊ'] },
        { char: '題', word: '問題', strokes: 18, radical: '頁部', radicalOptions: ['頁部', '皿部', '人部', '巾部'], zhuyin: 'ㄊㄧˊ', zhuyinOptions: ['ㄊㄧˊ', 'ㄉㄧ', 'ㄊㄧ', 'ㄊㄧˇ'] },
        { char: '趕', word: '趕緊', strokes: 14, radical: '走部', radicalOptions: ['走部', '糸部', '足部', '食部'], zhuyin: 'ㄍㄢˇ', zhuyinOptions: ['ㄍㄢˇ', 'ㄎㄢ', 'ㄍㄢ', 'ㄍㄢˊ'] },
        { char: '突', word: '突然', strokes: 9, radical: '穴部', radicalOptions: ['穴部', '心部', '玉部', '竹部'], zhuyin: 'ㄊㄨˊ', zhuyinOptions: ['ㄊㄨˊ', 'ㄉㄨ', 'ㄊㄨ', 'ㄊㄨˇ'] },
        { char: '異', word: '異口同聲', strokes: 11, radical: '田部', radicalOptions: ['田部', '子部', '日部', '目部'], zhuyin: 'ㄧˋ', zhuyinOptions: ['ㄧˋ', 'ㄧ', 'ㄧˊ', 'ㄧˇ'] },
        { char: '口', word: '異口同聲', strokes: 3, radical: '口部', radicalOptions: ['口部', '邑部', '女部', '手部'], zhuyin: 'ㄎㄡˇ', zhuyinOptions: ['ㄎㄡˇ', 'ㄍㄡ', 'ㄎㄡ', 'ㄎㄡˊ'] },
        { char: '對', word: '對錯不分', strokes: 14, radical: '寸部', radicalOptions: ['寸部', '水部', '示部', '艸部'], zhuyin: 'ㄉㄨㄟˋ', zhuyinOptions: ['ㄉㄨㄟˋ', 'ㄊㄨㄟ', 'ㄉㄨㄟ', 'ㄉㄨㄟˊ'] }
      ]
    },
    {
      id: 'g2-l11',
      num: 11,
      title: '奇怪的門',
      ...cloneWorld(4),
      characters: [
        { char: '怪', word: '奇怪', strokes: 8, radical: '心部', radicalOptions: ['心部', '阜部', '子部', '日部'], zhuyin: 'ㄍㄨㄞˋ', zhuyinOptions: ['ㄍㄨㄞˋ', 'ㄎㄨㄞ', 'ㄍㄨㄞ', 'ㄍㄨㄞˊ'] },
        { char: '門', word: '大門', strokes: 8, radical: '門部', radicalOptions: ['門部', '子部', '日部', '目部'], zhuyin: 'ㄇㄣˊ', zhuyinOptions: ['ㄇㄣˊ', 'ㄇㄥ', 'ㄇㄣ', 'ㄇㄣˇ'] },
        { char: '扇', word: '電扇', strokes: 10, radical: '戶部', radicalOptions: ['戶部', '皿部', '人部', '巾部'], zhuyin: 'ㄕㄢˋ', zhuyinOptions: ['ㄕㄢˋ', 'ㄙㄢ', 'ㄕㄢ', 'ㄕㄢˊ'] },
        { char: '立', word: '立刻', strokes: 5, radical: '立部', radicalOptions: ['立部', '虫部', '金部', '刀部'], zhuyin: 'ㄌㄧˋ', zhuyinOptions: ['ㄌㄧˋ', 'ㄋㄧ', 'ㄌㄧ', 'ㄌㄧˊ'] },
        { char: '刻', word: '立刻', strokes: 8, radical: '刀部', radicalOptions: ['刀部', '月部', '馬部', '山部'], zhuyin: 'ㄎㄜˋ', zhuyinOptions: ['ㄎㄜˋ', 'ㄍㄜ', 'ㄎㄜ', 'ㄎㄜˊ'] },
        { char: '閒', word: '多管閒事', strokes: 12, radical: '門部', radicalOptions: ['門部', '辵部', '一部', '弓部'], zhuyin: 'ㄒㄧㄢˊ', zhuyinOptions: ['ㄒㄧㄢˊ', 'ㄒㄧㄤ', 'ㄒㄧㄢ', 'ㄒㄧㄢˇ'] },
        { char: '馬', word: '馬車', strokes: 10, radical: '馬部', radicalOptions: ['馬部', '弓部', '走部', '土部'], zhuyin: 'ㄇㄚˇ', zhuyinOptions: ['ㄇㄚˇ', 'ㄇㄚ', 'ㄇㄚˊ', 'ㄇㄚˋ'] },
        { char: '闖', word: '闖禍', strokes: 18, radical: '門部', radicalOptions: ['門部', '目部', '糸部', '足部'], zhuyin: 'ㄔㄨㄤˇ', zhuyinOptions: ['ㄔㄨㄤˇ', 'ㄘㄨㄤ', 'ㄔㄨㄤ', 'ㄔㄨㄤˊ'] },
        { char: '耳', word: '耳朵', strokes: 6, radical: '耳部', radicalOptions: ['耳部', '弓部', '走部', '土部'], zhuyin: 'ㄦˇ', zhuyinOptions: ['ㄦˇ', 'ㄦ', 'ㄦˊ', 'ㄦˋ'] },
        { char: '主', word: '主播', strokes: 5, radical: '丶部', radicalOptions: ['丶部', '衣部', '門部', '力部'], zhuyin: 'ㄓㄨˇ', zhuyinOptions: ['ㄓㄨˇ', 'ㄗㄨ', 'ㄓㄨ', 'ㄓㄨˊ'] },
        { char: '播', word: '主播', strokes: 15, radical: '手部', radicalOptions: ['手部', '刀部', '彳部', '邑部'], zhuyin: 'ㄅㄛˋ', zhuyinOptions: ['ㄅㄛˋ', 'ㄆㄛ', 'ㄅㄛ', 'ㄅㄛˊ'] },
        { char: '報', word: '播報', strokes: 12, radical: '土部', radicalOptions: ['土部', '言部', '雨部', '十部'], zhuyin: 'ㄅㄠˋ', zhuyinOptions: ['ㄅㄠˋ', 'ㄆㄠ', 'ㄅㄠ', 'ㄅㄠˊ'] },
        { char: '力', word: '用力', strokes: 2, radical: '力部', radicalOptions: ['力部', '人部', '巾部', '火部'], zhuyin: 'ㄌㄧˋ', zhuyinOptions: ['ㄌㄧˋ', 'ㄋㄧ', 'ㄌㄧ', 'ㄌㄧˊ'] },
        { char: '竟', word: '竟然', strokes: 11, radical: '音部', radicalOptions: ['音部', '十部', '月部', '馬部'], zhuyin: 'ㄐㄧㄥˋ', zhuyinOptions: ['ㄐㄧㄥˋ', 'ㄑㄧㄥ', 'ㄐㄧㄥ', 'ㄐㄧㄥˊ'] },
        { char: '巴', word: '嘴巴', strokes: 4, radical: '己部', radicalOptions: ['己部', '田部', '米部', '貝部'], zhuyin: 'ㄅㄚ', zhuyinOptions: ['ㄅㄚ', 'ㄆㄚ', 'ㄅㄚˊ', 'ㄅㄚˇ'] },
        { char: '東', word: '問東問西', strokes: 8, radical: '木部', radicalOptions: ['木部', '雨部', '十部', '月部'], zhuyin: 'ㄉㄨㄥ', zhuyinOptions: ['ㄉㄨㄥ', 'ㄊㄨㄥ', 'ㄉㄨㄥˊ', 'ㄉㄨㄥˇ'] },
        { char: '西', word: '問東問西', strokes: 6, radical: '襾部', radicalOptions: ['襾部', '田部', '米部', '貝部'], zhuyin: 'ㄒㄧ', zhuyinOptions: ['ㄒㄧ', 'ㄒㄧˊ', 'ㄒㄧˇ', 'ㄒㄧˋ'] },
        { char: '底', word: '到底', strokes: 8, radical: '广部', radicalOptions: ['广部', '目部', '糸部', '足部'], zhuyin: 'ㄉㄧˇ', zhuyinOptions: ['ㄉㄧˇ', 'ㄊㄧ', 'ㄉㄧ', 'ㄉㄧˊ'] }
      ]
    },
    {
      id: 'g2-l12',
      num: 12,
      title: '詠鵝',
      ...cloneWorld(5),
      characters: [
        { char: '念', word: '念舊', strokes: 8, radical: '心部', radicalOptions: ['心部', '辵部', '一部', '弓部'], zhuyin: 'ㄋㄧㄢˋ', zhuyinOptions: ['ㄋㄧㄢˋ', 'ㄌㄧㄢ', 'ㄋㄧㄢ', 'ㄋㄧㄢˊ'] },
        { char: '曲', word: '曲路', strokes: 6, radical: '曰部', radicalOptions: ['曰部', '馬部', '山部', '木部'], zhuyin: 'ㄑㄩ', zhuyinOptions: ['ㄑㄩ', 'ㄐㄩ', 'ㄑㄩˊ', 'ㄑㄩˇ'] },
        { char: '項', word: '項鍊', strokes: 12, radical: '頁部', radicalOptions: ['頁部', '玉部', '竹部', '言部'], zhuyin: 'ㄒㄧㄤˋ', zhuyinOptions: ['ㄒㄧㄤˋ', 'ㄒㄧㄢ', 'ㄒㄧㄤ', 'ㄒㄧㄤˊ'] },
        { char: '浮', word: '漂浮', strokes: 10, radical: '水部', radicalOptions: ['水部', '立部', '衣部', '門部'], zhuyin: 'ㄈㄨˊ', zhuyinOptions: ['ㄈㄨˊ', 'ㄏㄨ', 'ㄈㄨ', 'ㄈㄨˇ'] },
        { char: '掌', word: '手掌', strokes: 12, radical: '手部', radicalOptions: ['手部', '宀部', '穴部', '口部'], zhuyin: 'ㄓㄤˇ', zhuyinOptions: ['ㄓㄤˇ', 'ㄗㄤ', 'ㄓㄤ', 'ㄓㄤˊ'] },
        { char: '撥', word: '撥動', strokes: 15, radical: '手部', radicalOptions: ['手部', '立部', '衣部', '門部'], zhuyin: 'ㄅㄛ', zhuyinOptions: ['ㄅㄛ', 'ㄆㄛ', 'ㄅㄛˊ', 'ㄅㄛˇ'] },
        { char: '波', word: '波浪', strokes: 8, radical: '水部', radicalOptions: ['水部', '小部', '皿部', '人部'], zhuyin: 'ㄅㄛ', zhuyinOptions: ['ㄅㄛ', 'ㄆㄛ', 'ㄅㄛˊ', 'ㄅㄛˇ'] },
        { char: '詩', word: '詩人', strokes: 13, radical: '言部', radicalOptions: ['言部', '衣部', '門部', '力部'], zhuyin: 'ㄕ', zhuyinOptions: ['ㄕ', 'ㄙ', 'ㄕˊ', 'ㄕˇ'] },
        { char: '作', word: '作文', strokes: 7, radical: '人部', radicalOptions: ['人部', '土部', '心部', '玉部'], zhuyin: 'ㄗㄨㄛˋ', zhuyinOptions: ['ㄗㄨㄛˋ', 'ㄓㄨㄛ', 'ㄗㄨㄛ', 'ㄗㄨㄛˊ'] },
        { char: '首', word: '頓首', strokes: 9, radical: '首部', radicalOptions: ['首部', '足部', '食部', '小部'], zhuyin: 'ㄕㄡˇ', zhuyinOptions: ['ㄕㄡˇ', 'ㄙㄡ', 'ㄕㄡ', 'ㄕㄡˊ'] },
        { char: '指', word: '手指', strokes: 9, radical: '手部', radicalOptions: ['手部', '虫部', '金部', '刀部'], zhuyin: 'ㄓˇ', zhuyinOptions: ['ㄓˇ', 'ㄗ', 'ㄓ', 'ㄓˊ'] },
        { char: '伸', word: '伸長', strokes: 7, radical: '人部', radicalOptions: ['人部', '立部', '衣部', '門部'], zhuyin: 'ㄕㄣ', zhuyinOptions: ['ㄕㄣ', 'ㄙㄣ', 'ㄕㄣˊ', 'ㄕㄣˇ'] },
        { char: '脖', word: '脖子', strokes: 11, radical: '肉部', radicalOptions: ['肉部', '犬部', '立部', '衣部'], zhuyin: 'ㄅㄛˊ', zhuyinOptions: ['ㄅㄛˊ', 'ㄆㄛ', 'ㄅㄛ', 'ㄅㄛˇ'] },
        { char: '身', word: '身體', strokes: 7, radical: '身部', radicalOptions: ['身部', '广部', '犬部', '立部'], zhuyin: 'ㄕㄣ', zhuyinOptions: ['ㄕㄣ', 'ㄙㄣ', 'ㄕㄣˊ', 'ㄕㄣˇ'] },
        { char: '體', word: '身體', strokes: 23, radical: '骨部', radicalOptions: ['骨部', '弓部', '走部', '土部'], zhuyin: 'ㄊㄧˇ', zhuyinOptions: ['ㄊㄧˇ', 'ㄉㄧ', 'ㄊㄧ', 'ㄊㄧˊ'] },
        { char: '隻', word: '一隻雞', strokes: 10, radical: '隹部', radicalOptions: ['隹部', '工部', '水部', '示部'], zhuyin: 'ㄓ', zhuyinOptions: ['ㄓ', 'ㄗ', 'ㄓˊ', 'ㄓˇ'] },
        { char: '倒', word: '倒立', strokes: 10, radical: '人部', radicalOptions: ['人部', '广部', '犬部', '立部'], zhuyin: 'ㄉㄠˋ', zhuyinOptions: ['ㄉㄠˋ', 'ㄊㄠ', 'ㄉㄠ', 'ㄉㄠˊ'] },
        { char: '肚', word: '肚皮', strokes: 7, radical: '肉部', radicalOptions: ['肉部', '魚部', '工部', '水部'], zhuyin: 'ㄉㄨˋ', zhuyinOptions: ['ㄉㄨˋ', 'ㄊㄨ', 'ㄉㄨ', 'ㄉㄨˊ'] }
      ]
    }
  ];

  window.FARM_DATA.grades = {
    g2: {
      id: 'g2',
      name: '二年級國語',
      shortName: '二年級',
      publisher: '翰林二上',
      badge: '翰林版・二上 第 7～12 課',
      defaultLessonId: 'g2-l7',
      previewAnimals: ['rabbit', 'duck', 'panda'],
      lessons: grade2Lessons
    },
    g4: {
      id: 'g4',
      name: '四年級國語',
      shortName: '四年級',
      publisher: '康軒四上',
      badge: '康軒版・四上 第 7～12 課',
      defaultLessonId: window.FARM_DATA.defaultLessonId || 'l7',
      previewAnimals: ['giraffe', 'fox', 'penguin'],
      lessons: baseLessons
    }
  };

  window.FARM_DATA.getGrade = (gradeId) => window.FARM_DATA.grades[gradeId] || window.FARM_DATA.grades.g4;
  window.FARM_DATA.getAllLessons = () => [...grade2Lessons, ...baseLessons];
})();
