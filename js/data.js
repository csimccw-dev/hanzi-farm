window.FARM_DATA = {
  defaultLessonId: 'l7',
  lessons: [
    {
      id: 'l7',
      num: 7,
      title: '美味的一堂課',
      worldName: '陽光農場',
      worldIcon: '🏡',
      bgImage: 'farm-bg.png',
      signPositions: {
        rabbit: { x: 20, y: 49 },
        duck: { x: 60, y: 63 },
        sheep: { x: 83, y: 40 }
      },
      zoneSlots: {
        rabbit: [
          { x: 12, y: 65 },
          { x: 24, y: 61 },
          { x: 34, y: 67 },
          { x: 18, y: 74 },
          { x: 30, y: 76 },
          { x: 9, y: 72 }
        ],
        duck: [
          { x: 56, y: 74 },
          { x: 70, y: 80 },
          { x: 55, y: 90 },
          { x: 42, y: 81 },
          { x: 75, y: 89 },
          { x: 65, y: 92 }
        ],
        sheep: [
          { x: 72, y: 53 },
          { x: 84, y: 51 },
          { x: 92, y: 57 },
          { x: 78, y: 61 },
          { x: 89, y: 64 },
          { x: 67, y: 58 }
        ]
      },
      animals: [
        {
          id: 'rabbit',
          name: '小白兔',
          zoneName: '兔兔草地',
          emoji: '🐰',
          favFoodId: 'carrot',
          happyText: '卡滋卡滋！最喜歡吃紅蘿蔔了！',
          poseLabels: { standing: '站著', walking: '散步中', sleeping: '睡覺中' }
        },
        {
          id: 'duck',
          name: '小鴨鴨',
          zoneName: '鴨鴨水池',
          emoji: '🦆',
          favFoodId: 'corn',
          happyText: '呱呱呱！水池裡吃玉米最棒了！',
          poseLabels: { standing: '游水中', walking: '戲水中', sleeping: '浮水打盹' }
        },
        {
          id: 'sheep',
          name: '小綿羊',
          zoneName: '綿羊草坡',
          emoji: '🐑',
          favFoodId: 'grass',
          happyText: '咩～嫩嫩的牧草最棒了！',
          poseLabels: { standing: '站著', walking: '散步中', sleeping: '睡覺中' }
        }
      ],
      feeds: [
        { id: 'carrot', name: '紅蘿蔔', emoji: '🥕', desc: '小白兔的最愛' },
        { id: 'corn', name: '黃金玉米', emoji: '🌽', desc: '小鴨鴨的最愛' },
        { id: 'grass', name: '嫩牧草', emoji: '🌿', desc: '小綿羊的最愛' },
        { id: 'apple', name: '甜蘋果', emoji: '🍎', desc: '大家都愛吃' },
        { id: 'clover', name: '幸運草', emoji: '🍀', desc: '大家都愛吃' }
      ],
      characters: [
        { char: '薄', word: '薄紙', strokes: 17, radical: '艸部', radicalOptions: ['艸部', '示部', '辵部', '一部'], zhuyin: 'ㄅㄛˊ', zhuyinOptions: ['ㄅㄛˊ', 'ㄆㄛ', 'ㄅㄛ', 'ㄅㄛˇ'] },
        { char: '烙', word: '炮烙', strokes: 10, radical: '火部', radicalOptions: ['火部', '刀部', '彳部', '邑部'], zhuyin: 'ㄌㄨㄛˋ', zhuyinOptions: ['ㄌㄨㄛˋ', 'ㄋㄨㄛ', 'ㄌㄨㄛ', 'ㄌㄨㄛˊ'] },
        { char: '沾', word: '沾潤', strokes: 8, radical: '水部', radicalOptions: ['水部', '工部', '示部', '艸部'], zhuyin: 'ㄓㄢ', zhuyinOptions: ['ㄓㄢ', 'ㄗㄢ', 'ㄓㄢˊ', 'ㄓㄢˇ'] },
        { char: '咖', word: '咖哩', strokes: 8, radical: '口部', radicalOptions: ['口部', '水部', '示部', '艸部'], zhuyin: 'ㄎㄚ', zhuyinOptions: ['ㄎㄚ', 'ㄍㄚ', 'ㄎㄚˊ', 'ㄎㄚˇ'] },
        { char: '哩', word: '咖哩', strokes: 10, radical: '口部', radicalOptions: ['口部', '土部', '心部', '玉部'], zhuyin: 'ㄌㄧˇ', zhuyinOptions: ['ㄌㄧˇ', 'ㄋㄧ', 'ㄌㄧ', 'ㄌㄧˊ'] },
        { char: '印', word: '印度', strokes: 6, radical: '卩部', radicalOptions: ['卩部', '山部', '木部', '石部'], zhuyin: 'ㄧㄣˋ', zhuyinOptions: ['ㄧㄣˋ', 'ㄧㄥ', 'ㄧㄣ', 'ㄧㄣˊ'] },
        { char: '甩', word: '甩餅', strokes: 5, radical: '用部', radicalOptions: ['用部', '一部', '弓部', '走部'], zhuyin: 'ㄕㄨㄞˇ', zhuyinOptions: ['ㄕㄨㄞˇ', 'ㄙㄨㄞ', 'ㄕㄨㄞ', 'ㄕㄨㄞˊ'] },
        { char: '材', word: '食材', strokes: 7, radical: '木部', radicalOptions: ['木部', '邑部', '女部', '手部'], zhuyin: 'ㄘㄞˊ', zhuyinOptions: ['ㄘㄞˊ', 'ㄔㄞ', 'ㄘㄞ', 'ㄘㄞˇ'] },
        { char: '醬', word: '醬料', strokes: 18, radical: '酉部', radicalOptions: ['酉部', '彳部', '邑部', '女部'], zhuyin: 'ㄐㄧㄤˋ', zhuyinOptions: ['ㄐㄧㄤˋ', 'ㄑㄧㄤ', 'ㄐㄧㄤ', 'ㄐㄧㄤˊ'] },
        { char: '義', word: '義大利', strokes: 13, radical: '羊部', radicalOptions: ['羊部', '宀部', '穴部', '口部'], zhuyin: 'ㄧˋ', zhuyinOptions: ['ㄧˋ', 'ㄧ', 'ㄧˊ', 'ㄧˇ'] },
        { char: '麵', word: '麵條', strokes: 20, radical: '麥部', radicalOptions: ['麥部', '子部', '日部', '目部'], zhuyin: 'ㄇㄧㄢˋ', zhuyinOptions: ['ㄇㄧㄢˋ', 'ㄇㄧㄤ', 'ㄇㄧㄢ', 'ㄇㄧㄢˊ'] },
        { char: '郁', word: '濃郁', strokes: 9, radical: '邑部', radicalOptions: ['邑部', '白部', '魚部', '工部'], zhuyin: 'ㄩˋ', zhuyinOptions: ['ㄩˋ', 'ㄩ', 'ㄩˊ', 'ㄩˇ'] },
        { char: '壽', word: '壽司', strokes: 14, radical: '士部', radicalOptions: ['士部', '立部', '衣部', '門部'], zhuyin: 'ㄕㄡˋ', zhuyinOptions: ['ㄕㄡˋ', 'ㄙㄡ', 'ㄕㄡ', 'ㄕㄡˊ'] },
        { char: '醋', word: '白醋', strokes: 15, radical: '酉部', radicalOptions: ['酉部', '土部', '心部', '玉部'], zhuyin: 'ㄘㄨˋ', zhuyinOptions: ['ㄘㄨˋ', 'ㄔㄨ', 'ㄘㄨ', 'ㄘㄨˊ'] },
        { char: '未', word: '未知', strokes: 5, radical: '木部', radicalOptions: ['木部', '目部', '糸部', '足部'], zhuyin: 'ㄨㄟˋ', zhuyinOptions: ['ㄨㄟˋ', 'ㄨㄟ', 'ㄨㄟˊ', 'ㄨㄟˇ'] }
      ]
    },
    {
      id: 'l8',
      num: 8,
      title: '建築界的長頸鹿',
      worldName: '珊瑚水族箱',
      worldIcon: '🐠',
      bgImage: 'world-l8.png',
      signPositions: {
        clownfish: { x: 21, y: 40 },
        turtle: { x: 51, y: 36 },
        octopus: { x: 80, y: 52 }
      },
      zoneSlots: {
        clownfish: [
          { x: 14, y: 56 },
          { x: 26, y: 63 },
          { x: 16, y: 74 },
          { x: 29, y: 78 },
          { x: 10, y: 66 },
          { x: 22, y: 83 }
        ],
        turtle: [
          { x: 46, y: 52 },
          { x: 59, y: 60 },
          { x: 48, y: 70 },
          { x: 58, y: 77 },
          { x: 40, y: 62 },
          { x: 52, y: 84 }
        ],
        octopus: [
          { x: 75, y: 71 },
          { x: 87, y: 74 },
          { x: 76, y: 86 },
          { x: 88, y: 88 },
          { x: 69, y: 80 },
          { x: 82, y: 65 }
        ]
      },
      animals: [
        {
          id: 'clownfish',
          name: '小丑魚',
          zoneName: '海葵珊瑚區',
          emoji: '🐠',
          favFoodId: 'shrimp',
          happyText: '咕嚕咕嚕！小蝦米好好吃喔！',
          poseLabels: { standing: '游水中', walking: '吐泡泡', sleeping: '珊瑚小睡' }
        },
        {
          id: 'turtle',
          name: '小海龜',
          zoneName: '海草漫游區',
          emoji: '🐢',
          favFoodId: 'kelp',
          happyText: '游啊游～海帶葉真美味！',
          poseLabels: { standing: '悠游中', walking: '划水前進', sleeping: '浮水打盹' }
        },
        {
          id: 'octopus',
          name: '小章魚',
          zoneName: '礁岩沙底區',
          emoji: '🐙',
          favFoodId: 'shell',
          happyText: '哇！香脆的小貝殼最棒了！',
          poseLabels: { standing: '招手中', walking: '滑步中', sleeping: '趴石睡覺' }
        }
      ],
      feeds: [
        { id: 'shrimp', name: '小蝦米', emoji: '🦐', desc: '小丑魚的最愛' },
        { id: 'kelp', name: '海帶葉', emoji: '🥬', desc: '小海龜的最愛' },
        { id: 'shell', name: '小貝殼', emoji: '🦪', desc: '小章魚的最愛' },
        { id: 'algae', name: '海藻球', emoji: '🟢', desc: '大家都愛吃' },
        { id: 'starfood', name: '星星飼料', emoji: '⭐', desc: '大家都愛吃' }
      ],
      characters: [
        { char: '臨', word: '居高臨下', strokes: 17, radical: '臣部', radicalOptions: ['臣部', '犬部', '立部', '衣部'], zhuyin: 'ㄌㄧㄣˊ', zhuyinOptions: ['ㄌㄧㄣˊ', 'ㄋㄧㄣ', 'ㄌㄧㄣ', 'ㄌㄧㄣˇ'] },
        { char: '樓', word: '大樓', strokes: 15, radical: '木部', radicalOptions: ['木部', '食部', '小部', '皿部'], zhuyin: 'ㄌㄡˊ', zhuyinOptions: ['ㄌㄡˊ', 'ㄋㄡ', 'ㄌㄡ', 'ㄌㄡˇ'] },
        { char: '頸', word: '長頸鹿', strokes: 16, radical: '頁部', radicalOptions: ['頁部', '心部', '玉部', '竹部'], zhuyin: 'ㄐㄧㄥˇ', zhuyinOptions: ['ㄐㄧㄥˇ', 'ㄑㄧㄥ', 'ㄐㄧㄥ', 'ㄐㄧㄥˊ'] },
        { char: '代', word: '代表', strokes: 5, radical: '人部', radicalOptions: ['人部', '糸部', '足部', '食部'], zhuyin: 'ㄉㄞˋ', zhuyinOptions: ['ㄉㄞˋ', 'ㄊㄞ', 'ㄉㄞ', 'ㄉㄞˊ'] },
        { char: '濟', word: '經濟', strokes: 17, radical: '水部', radicalOptions: ['水部', '走部', '土部', '心部'], zhuyin: 'ㄐㄧˋ', zhuyinOptions: ['ㄐㄧˋ', 'ㄑㄧ', 'ㄐㄧ', 'ㄐㄧˊ'] },
        { char: '阻', word: '阻斷', strokes: 8, radical: '阜部', radicalOptions: ['阜部', '艸部', '辵部', '一部'], zhuyin: 'ㄗㄨˇ', zhuyinOptions: ['ㄗㄨˇ', 'ㄓㄨ', 'ㄗㄨ', 'ㄗㄨˊ'] },
        { char: '尼', word: '尼姑', strokes: 5, radical: '尸部', radicalOptions: ['尸部', '虫部', '金部', '刀部'], zhuyin: 'ㄋㄧˊ', zhuyinOptions: ['ㄋㄧˊ', 'ㄌㄧ', 'ㄋㄧ', 'ㄋㄧˇ'] },
        { char: '器', word: '兵器', strokes: 16, radical: '口部', radicalOptions: ['口部', '走部', '土部', '心部'], zhuyin: 'ㄑㄧˋ', zhuyinOptions: ['ㄑㄧˋ', 'ㄐㄧ', 'ㄑㄧ', 'ㄑㄧˊ'] },
        { char: '震', word: '地震', strokes: 15, radical: '雨部', radicalOptions: ['雨部', '石部', '肉部', '車部'], zhuyin: 'ㄓㄣˋ', zhuyinOptions: ['ㄓㄣˋ', 'ㄗㄣ', 'ㄓㄣ', 'ㄓㄣˊ'] },
        { char: '京', word: '京城', strokes: 8, radical: '亠部', radicalOptions: ['亠部', '十部', '月部', '馬部'], zhuyin: 'ㄐㄧㄥ', zhuyinOptions: ['ㄐㄧㄥ', 'ㄑㄧㄥ', 'ㄐㄧㄥˊ', 'ㄐㄧㄥˇ'] },
        { char: '晴', word: '晴朗', strokes: 12, radical: '日部', radicalOptions: ['日部', '水部', '示部', '艸部'], zhuyin: 'ㄑㄧㄥˊ', zhuyinOptions: ['ㄑㄧㄥˊ', 'ㄐㄧㄥ', 'ㄑㄧㄥ', 'ㄑㄧㄥˇ'] },
        { char: '塔', word: '寶塔', strokes: 13, radical: '土部', radicalOptions: ['土部', '走部', '心部', '玉部'], zhuyin: 'ㄊㄚˇ', zhuyinOptions: ['ㄊㄚˇ', 'ㄉㄚ', 'ㄊㄚ', 'ㄊㄚˊ'] },
        { char: '訊', word: '通訊', strokes: 10, radical: '言部', radicalOptions: ['言部', '手部', '田部', '米部'], zhuyin: 'ㄒㄩㄣˋ', zhuyinOptions: ['ㄒㄩㄣˋ', 'ㄒㄩㄥ', 'ㄒㄩㄣ', 'ㄒㄩㄣˊ'] },
        { char: '吉', word: '吉隆坡', strokes: 6, radical: '口部', radicalOptions: ['口部', '土部', '心部', '玉部'], zhuyin: 'ㄐㄧˊ', zhuyinOptions: ['ㄐㄧˊ', 'ㄑㄧ', 'ㄐㄧ', 'ㄐㄧˇ'] },
        { char: '橋', word: '連通橋', strokes: 16, radical: '木部', radicalOptions: ['木部', '犬部', '立部', '衣部'], zhuyin: 'ㄑㄧㄠˊ', zhuyinOptions: ['ㄑㄧㄠˊ', 'ㄐㄧㄠ', 'ㄑㄧㄠ', 'ㄑㄧㄠˇ'] }
      ]
    },
    {
      id: 'l9',
      num: 9,
      title: '請到我的家鄉來',
      worldName: '非洲大草原',
      worldIcon: '🦁',
      bgImage: 'world-l9.png',
      signPositions: {
        giraffe: { x: 21, y: 42 },
        elephant: { x: 54, y: 58 },
        lion: { x: 82, y: 43 }
      },
      zoneSlots: {
        giraffe: [
          { x: 14, y: 60 },
          { x: 27, y: 58 },
          { x: 20, y: 73 },
          { x: 10, y: 72 },
          { x: 31, y: 72 },
          { x: 23, y: 64 }
        ],
        elephant: [
          { x: 48, y: 74 },
          { x: 61, y: 79 },
          { x: 52, y: 88 },
          { x: 40, y: 80 },
          { x: 65, y: 87 },
          { x: 55, y: 72 }
        ],
        lion: [
          { x: 75, y: 56 },
          { x: 88, y: 58 },
          { x: 81, y: 71 },
          { x: 72, y: 68 },
          { x: 90, y: 72 },
          { x: 83, y: 53 }
        ]
      },
      animals: [
        {
          id: 'giraffe',
          name: '長頸鹿',
          zoneName: '金合歡樹區',
          emoji: '🦒',
          favFoodId: 'leaf',
          happyText: '嚼嚼～高高的鮮嫩樹葉最甜了！',
          poseLabels: { standing: '站著', walking: '散步中', sleeping: '休息打盹' }
        },
        {
          id: 'elephant',
          name: '小大象',
          zoneName: '草原水窪區',
          emoji: '🐘',
          favFoodId: 'melon',
          happyText: '噗噗～冰涼甜西瓜超好吃！',
          poseLabels: { standing: '噴水玩', walking: '踏步中', sleeping: '趴地睡覺' }
        },
        {
          id: 'lion',
          name: '小獅子',
          zoneName: '陽光岩石區',
          emoji: '🦁',
          favFoodId: 'meat',
          happyText: '吼嗚～香噴噴烤肉排力量滿滿！',
          poseLabels: { standing: '威風站', walking: '巡邏中', sleeping: '曬太陽睡' }
        }
      ],
      feeds: [
        { id: 'leaf', name: '嫩樹葉', emoji: '🍃', desc: '長頸鹿的最愛' },
        { id: 'melon', name: '甜西瓜', emoji: '🍉', desc: '小大象的最愛' },
        { id: 'meat', name: '香肉排', emoji: '🍖', desc: '小獅子的最愛' },
        { id: 'banana', name: '黃香蕉', emoji: '🍌', desc: '大家都愛吃' },
        { id: 'nutbar', name: '堅果餅', emoji: '🥜', desc: '大家都愛吃' }
      ],
      characters: [
        { char: '佛', word: '佛口蛇心', strokes: 7, radical: '人部', radicalOptions: ['人部', '口部', '广部', '犬部'], zhuyin: 'ㄈㄛˊ', zhuyinOptions: ['ㄈㄛˊ', 'ㄏㄛ', 'ㄈㄛ', 'ㄈㄛˇ'] },
        { char: '泰', word: '泰國', strokes: 10, radical: '水部', radicalOptions: ['水部', '示部', '艸部', '辵部'], zhuyin: 'ㄊㄞˋ', zhuyinOptions: ['ㄊㄞˋ', 'ㄉㄞ', 'ㄊㄞ', 'ㄊㄞˊ'] },
        { char: '廟', word: '宗廟', strokes: 15, radical: '广部', radicalOptions: ['广部', '木部', '石部', '肉部'], zhuyin: 'ㄇㄧㄠˋ', zhuyinOptions: ['ㄇㄧㄠˋ', 'ㄇㄧㄠ', 'ㄇㄧㄠˊ', 'ㄇㄧㄠˇ'] },
        { char: '華', word: '華麗', strokes: 12, radical: '艸部', radicalOptions: ['艸部', '巾部', '火部', '禾部'], zhuyin: 'ㄏㄨㄚˊ', zhuyinOptions: ['ㄏㄨㄚˊ', 'ㄈㄨㄚ', 'ㄏㄨㄚ', 'ㄏㄨㄚˇ'] },
        { char: '尚', word: '和尚', strokes: 8, radical: '小部', radicalOptions: ['小部', '禾部', '虫部', '金部'], zhuyin: 'ㄕㄤˋ', zhuyinOptions: ['ㄕㄤˋ', 'ㄙㄤ', 'ㄕㄤ', 'ㄕㄤˊ'] },
        { char: '逛', word: '逛街', strokes: 11, radical: '辵部', radicalOptions: ['辵部', '火部', '禾部', '虫部'], zhuyin: 'ㄍㄨㄤˋ', zhuyinOptions: ['ㄍㄨㄤˋ', 'ㄎㄨㄤ', 'ㄍㄨㄤ', 'ㄍㄨㄤˊ'] },
        { char: '埃', word: '埃及', strokes: 10, radical: '土部', radicalOptions: ['土部', '示部', '艸部', '辵部'], zhuyin: 'ㄞ', zhuyinOptions: ['ㄞ', 'ㄞˊ', 'ㄞˇ', 'ㄞˋ'] },
        { char: '羅', word: '尼羅河', strokes: 19, radical: '网部', radicalOptions: ['网部', '足部', '食部', '小部'], zhuyin: 'ㄌㄨㄛˊ', zhuyinOptions: ['ㄌㄨㄛˊ', 'ㄋㄨㄛ', 'ㄌㄨㄛ', 'ㄌㄨㄛˇ'] },
        { char: '勢', word: '地勢', strokes: 13, radical: '力部', radicalOptions: ['力部', '彳部', '邑部', '女部'], zhuyin: 'ㄕˋ', zhuyinOptions: ['ㄕˋ', 'ㄙ', 'ㄕ', 'ㄕˊ'] },
        { char: '窪', word: '低窪', strokes: 14, radical: '穴部', radicalOptions: ['穴部', '口部', '广部', '犬部'], zhuyin: 'ㄨㄚ', zhuyinOptions: ['ㄨㄚ', 'ㄨㄚˊ', 'ㄨㄚˇ', 'ㄨㄚˋ'] },
        { char: '堤', word: '築堤', strokes: 12, radical: '土部', radicalOptions: ['土部', '女部', '手部', '田部'], zhuyin: 'ㄊㄧˊ', zhuyinOptions: ['ㄊㄧˊ', 'ㄉㄧ', 'ㄊㄧ', 'ㄊㄧˇ'] },
        { char: '防', word: '防潮', strokes: 7, radical: '阜部', radicalOptions: ['阜部', '肉部', '車部', '鳥部'], zhuyin: 'ㄈㄤˊ', zhuyinOptions: ['ㄈㄤˊ', 'ㄏㄤ', 'ㄈㄤ', 'ㄈㄤˇ'] },
        { char: '潮', word: '防潮', strokes: 15, radical: '水部', radicalOptions: ['水部', '頁部', '大部', '白部'], zhuyin: 'ㄔㄠˊ', zhuyinOptions: ['ㄔㄠˊ', 'ㄘㄠ', 'ㄔㄠ', 'ㄔㄠˇ'] },
        { char: '鬱', word: '鬱金香', strokes: 29, radical: '鬯部', radicalOptions: ['鬯部', '肉部', '車部', '鳥部'], zhuyin: 'ㄩˋ', zhuyinOptions: ['ㄩˋ', 'ㄩ', 'ㄩˊ', 'ㄩˇ'] },
        { char: '划', word: '划船', strokes: 6, radical: '刀部', radicalOptions: ['刀部', '火部', '禾部', '虫部'], zhuyin: 'ㄏㄨㄚˊ', zhuyinOptions: ['ㄏㄨㄚˊ', 'ㄈㄨㄚ', 'ㄏㄨㄚ', 'ㄏㄨㄚˇ'] }
      ]
    },
    {
      id: 'l10',
      num: 10,
      title: '奇幻旋律',
      worldName: '精靈森林',
      worldIcon: '🌲',
      bgImage: 'world-l10.png',
      signPositions: {
        fox: { x: 20, y: 49 },
        squirrel: { x: 52, y: 44 },
        owl: { x: 81, y: 32 }
      },
      zoneSlots: {
        fox: [
          { x: 13, y: 67 },
          { x: 26, y: 63 },
          { x: 19, y: 78 },
          { x: 32, y: 76 },
          { x: 9, y: 75 },
          { x: 23, y: 84 }
        ],
        squirrel: [
          { x: 46, y: 60 },
          { x: 58, y: 64 },
          { x: 51, y: 76 },
          { x: 42, y: 74 },
          { x: 61, y: 78 },
          { x: 53, y: 54 }
        ],
        owl: [
          { x: 75, y: 46 },
          { x: 87, y: 45 },
          { x: 81, y: 59 },
          { x: 71, y: 57 },
          { x: 91, y: 56 },
          { x: 82, y: 40 }
        ]
      },
      animals: [
        {
          id: 'fox',
          name: '小狐狸',
          zoneName: '蘑菇草地',
          emoji: '🦊',
          favFoodId: 'berry',
          happyText: '嘻嘻～酸甜小草莓真棒！',
          poseLabels: { standing: '站著', walking: '散步中', sleeping: '捲尾睡覺' }
        },
        {
          id: 'squirrel',
          name: '小松鼠',
          zoneName: '橡樹樹洞',
          emoji: '🐿️',
          favFoodId: 'acorn',
          happyText: '喀滋喀滋！香香橡果最愛了！',
          poseLabels: { standing: '捧果站', walking: '跳躍中', sleeping: '窩著睡覺' }
        },
        {
          id: 'owl',
          name: '貓頭鷹',
          zoneName: '森林枝頭',
          emoji: '🦉',
          favFoodId: 'blueberry',
          happyText: '咕咕～藍莓果實眼睛亮晶晶！',
          poseLabels: { standing: '站枝頭', walking: '展翅飛', sleeping: '閉眼打盹' }
        }
      ],
      feeds: [
        { id: 'berry', name: '小草莓', emoji: '🍓', desc: '小狐狸的最愛' },
        { id: 'acorn', name: '香橡果', emoji: '🌰', desc: '小松鼠的最愛' },
        { id: 'blueberry', name: '藍莓果', emoji: '🫐', desc: '貓頭鷹的最愛' },
        { id: 'honey', name: '蜂蜜罐', emoji: '🍯', desc: '大家都愛吃' },
        { id: 'cookie', name: '鬆餅乾', emoji: '🍪', desc: '大家都愛吃' }
      ],
      characters: [
        { char: '幻', word: '奇幻', strokes: 4, radical: '幺部', radicalOptions: ['幺部', '阜部', '子部', '日部'], zhuyin: 'ㄏㄨㄢˋ', zhuyinOptions: ['ㄏㄨㄢˋ', 'ㄈㄨㄢ', 'ㄏㄨㄢ', 'ㄏㄨㄢˊ'] },
        { char: '旋', word: '旋律', strokes: 11, radical: '方部', radicalOptions: ['方部', '火部', '禾部', '虫部'], zhuyin: 'ㄒㄩㄢˊ', zhuyinOptions: ['ㄒㄩㄢˊ', 'ㄒㄩㄤ', 'ㄒㄩㄢ', 'ㄒㄩㄢˇ'] },
        { char: '扁', word: '扁平', strokes: 9, radical: '戶部', radicalOptions: ['戶部', '宀部', '穴部', '口部'], zhuyin: 'ㄅㄧㄢˇ', zhuyinOptions: ['ㄅㄧㄢˇ', 'ㄆㄧㄢ', 'ㄅㄧㄢ', 'ㄅㄧㄢˊ'] },
        { char: '瞬', word: '一瞬間', strokes: 17, radical: '目部', radicalOptions: ['目部', '土部', '心部', '玉部'], zhuyin: 'ㄕㄨㄣˋ', zhuyinOptions: ['ㄕㄨㄣˋ', 'ㄙㄨㄣ', 'ㄕㄨㄣ', 'ㄕㄨㄣˊ'] },
        { char: '驗', word: '體驗', strokes: 23, radical: '馬部', radicalOptions: ['馬部', '竹部', '言部', '雨部'], zhuyin: 'ㄧㄢˋ', zhuyinOptions: ['ㄧㄢˋ', 'ㄧㄤ', 'ㄧㄢ', 'ㄧㄢˊ'] },
        { char: '牙', word: '牙膏', strokes: 4, radical: '牙部', radicalOptions: ['牙部', '人部', '巾部', '火部'], zhuyin: 'ㄧㄚˊ', zhuyinOptions: ['ㄧㄚˊ', 'ㄧㄚ', 'ㄧㄚˇ', 'ㄧㄚˋ'] },
        { char: '芝', word: '芝麻', strokes: 8, radical: '艸部', radicalOptions: ['艸部', '彳部', '邑部', '女部'], zhuyin: 'ㄓ', zhuyinOptions: ['ㄓ', 'ㄗ', 'ㄓˊ', 'ㄓˇ'] },
        { char: '盜', word: '大盜', strokes: 12, radical: '皿部', radicalOptions: ['皿部', '日部', '目部', '糸部'], zhuyin: 'ㄉㄠˋ', zhuyinOptions: ['ㄉㄠˋ', 'ㄊㄠ', 'ㄉㄠ', 'ㄉㄠˊ'] },
        { char: '邁', word: '邁開', strokes: 17, radical: '辵部', radicalOptions: ['辵部', '鳥部', '宀部', '穴部'], zhuyin: 'ㄇㄞˋ', zhuyinOptions: ['ㄇㄞˋ', 'ㄇㄞ', 'ㄇㄞˊ', 'ㄇㄞˇ'] },
        { char: '困', word: '困難', strokes: 7, radical: '囗部', radicalOptions: ['囗部', '宀部', '穴部', '口部'], zhuyin: 'ㄎㄨㄣˋ', zhuyinOptions: ['ㄎㄨㄣˋ', 'ㄍㄨㄣ', 'ㄎㄨㄣ', 'ㄎㄨㄣˊ'] },
        { char: '龐', word: '臉龐', strokes: 19, radical: '广部', radicalOptions: ['广部', '巾部', '火部', '禾部'], zhuyin: 'ㄆㄤˊ', zhuyinOptions: ['ㄆㄤˊ', 'ㄅㄤ', 'ㄆㄤ', 'ㄆㄤˇ'] },
        { char: '搓', word: '搓球', strokes: 13, radical: '手部', radicalOptions: ['手部', '广部', '犬部', '立部'], zhuyin: 'ㄘㄨㄛ', zhuyinOptions: ['ㄘㄨㄛ', 'ㄔㄨㄛ', 'ㄘㄨㄛˊ', 'ㄘㄨㄛˇ'] },
        { char: '榮', word: '榮華富貴', strokes: 14, radical: '木部', radicalOptions: ['木部', '目部', '糸部', '足部'], zhuyin: 'ㄖㄨㄥˊ', zhuyinOptions: ['ㄖㄨㄥˊ', 'ㄖㄨㄣ', 'ㄖㄨㄥ', 'ㄖㄨㄥˇ'] },
        { char: '富', word: '榮華富貴', strokes: 12, radical: '宀部', radicalOptions: ['宀部', '邑部', '女部', '手部'], zhuyin: 'ㄈㄨˋ', zhuyinOptions: ['ㄈㄨˋ', 'ㄏㄨ', 'ㄈㄨ', 'ㄈㄨˊ'] },
        { char: '遍', word: '遍地', strokes: 13, radical: '辵部', radicalOptions: ['辵部', '子部', '日部', '目部'], zhuyin: 'ㄅㄧㄢˋ', zhuyinOptions: ['ㄅㄧㄢˋ', 'ㄆㄧㄢ', 'ㄅㄧㄢ', 'ㄅㄧㄢˊ'] }
      ]
    },
    {
      id: 'l11',
      num: 11,
      title: '兔子先生等等我',
      worldName: '冰雪極地',
      worldIcon: '❄️',
      bgImage: 'world-l11.png',
      signPositions: {
        penguin: { x: 21, y: 46 },
        polarbear: { x: 51, y: 41 },
        seal: { x: 80, y: 58 }
      },
      zoneSlots: {
        penguin: [
          { x: 13, y: 63 },
          { x: 26, y: 61 },
          { x: 20, y: 76 },
          { x: 32, y: 74 },
          { x: 10, y: 74 },
          { x: 24, y: 83 }
        ],
        polarbear: [
          { x: 44, y: 57 },
          { x: 57, y: 56 },
          { x: 51, y: 69 },
          { x: 40, y: 67 },
          { x: 61, y: 68 },
          { x: 49, y: 52 }
        ],
        seal: [
          { x: 74, y: 74 },
          { x: 86, y: 77 },
          { x: 78, y: 88 },
          { x: 68, y: 82 },
          { x: 89, y: 88 },
          { x: 81, y: 69 }
        ]
      },
      animals: [
        {
          id: 'penguin',
          name: '小企鵝',
          zoneName: '冰山滑梯',
          emoji: '🐧',
          favFoodId: 'fish',
          happyText: '啪嗒啪嗒！鮮魚干最美味了！',
          poseLabels: { standing: '站著', walking: '搖擺走', sleeping: '趴著打盹' }
        },
        {
          id: 'polarbear',
          name: '北極熊',
          zoneName: '雪地冰原',
          emoji: '🐻‍❄️',
          favFoodId: 'salmon',
          happyText: '吼～鮮嫩鮭魚吃得飽飽的！',
          poseLabels: { standing: '站著', walking: '踏雪中', sleeping: '趴雪睡覺' }
        },
        {
          id: 'seal',
          name: '小海豹',
          zoneName: '浮冰海面',
          emoji: '🦭',
          favFoodId: 'squid',
          happyText: '拍拍手！Ｑ彈小花枝真讚！',
          poseLabels: { standing: '探頭看', walking: '游水中', sleeping: '浮冰小睡' }
        }
      ],
      feeds: [
        { id: 'fish', name: '鮮魚干', emoji: '🐟', desc: '小企鵝的最愛' },
        { id: 'salmon', name: '鮮鮭魚', emoji: '🍣', desc: '北極熊的最愛' },
        { id: 'squid', name: '小花枝', emoji: '🦑', desc: '小海豹的最愛' },
        { id: 'icefruit', name: '冰晶果', emoji: '🧊', desc: '大家都愛吃' },
        { id: 'krill', name: '南極蝦', emoji: '🦐', desc: '大家都愛吃' }
      ],
      characters: [
        { char: '背', word: '背心', strokes: 9, radical: '肉部', radicalOptions: ['肉部', '大部', '白部', '魚部'], zhuyin: 'ㄅㄟˋ', zhuyinOptions: ['ㄅㄟˋ', 'ㄆㄟ', 'ㄅㄟ', 'ㄅㄟˊ'] },
        { char: '錶', word: '懷錶', strokes: 16, radical: '金部', radicalOptions: ['金部', '貝部', '頁部', '大部'], zhuyin: 'ㄅㄧㄠˇ', zhuyinOptions: ['ㄅㄧㄠˇ', 'ㄆㄧㄠ', 'ㄅㄧㄠ', 'ㄅㄧㄠˊ'] },
        { char: '掉', word: '掉落', strokes: 11, radical: '手部', radicalOptions: ['手部', '立部', '衣部', '門部'], zhuyin: 'ㄉㄧㄠˋ', zhuyinOptions: ['ㄉㄧㄠˋ', 'ㄊㄧㄠ', 'ㄉㄧㄠ', 'ㄉㄧㄠˊ'] },
        { char: '深', word: '深井', strokes: 11, radical: '水部', radicalOptions: ['水部', '禾部', '虫部', '金部'], zhuyin: 'ㄕㄣ', zhuyinOptions: ['ㄕㄣ', 'ㄙㄣ', 'ㄕㄣˊ', 'ㄕㄣˇ'] },
        { char: '鎖', word: '上鎖', strokes: 18, radical: '金部', radicalOptions: ['金部', '犬部', '立部', '衣部'], zhuyin: 'ㄙㄨㄛˇ', zhuyinOptions: ['ㄙㄨㄛˇ', 'ㄕㄨㄛ', 'ㄙㄨㄛ', 'ㄙㄨㄛˊ'] },
        { char: '鑰', word: '鑰匙', strokes: 25, radical: '金部', radicalOptions: ['金部', '禾部', '虫部', '刀部'], zhuyin: 'ㄧㄠˋ', zhuyinOptions: ['ㄧㄠˋ', 'ㄧㄠ', 'ㄧㄠˊ', 'ㄧㄠˇ'] },
        { char: '匙', word: '鑰匙', strokes: 11, radical: '匕部', radicalOptions: ['匕部', '人部', '巾部', '火部'], zhuyin: 'ㄔˊ', zhuyinOptions: ['ㄔˊ', 'ㄘ', 'ㄔ', 'ㄔˇ'] },
        { char: '汁', word: '果汁', strokes: 5, radical: '水部', radicalOptions: ['水部', '車部', '鳥部', '宀部'], zhuyin: 'ㄓ', zhuyinOptions: ['ㄓ', 'ㄗ', 'ㄓˊ', 'ㄓˇ'] },
        { char: '示', word: '標示', strokes: 5, radical: '示部', radicalOptions: ['示部', '門部', '力部', '攵部'], zhuyin: 'ㄕˋ', zhuyinOptions: ['ㄕˋ', 'ㄙ', 'ㄕ', 'ㄕˊ'] },
        { char: '迫', word: '迫不及待', strokes: 9, radical: '辵部', radicalOptions: ['辵部', '土部', '心部', '玉部'], zhuyin: 'ㄆㄛˋ', zhuyinOptions: ['ㄆㄛˋ', 'ㄅㄛ', 'ㄆㄛ', 'ㄆㄛˊ'] },
        { char: '袋', word: '口袋', strokes: 11, radical: '衣部', radicalOptions: ['衣部', '十部', '月部', '馬部'], zhuyin: 'ㄉㄞˋ', zhuyinOptions: ['ㄉㄞˋ', 'ㄊㄞ', 'ㄉㄞ', 'ㄉㄞˊ'] },
        { char: '哭', word: '哭訴', strokes: 10, radical: '口部', radicalOptions: ['口部', '小部', '皿部', '人部'], zhuyin: 'ㄎㄨ', zhuyinOptions: ['ㄎㄨ', 'ㄍㄨ', 'ㄎㄨˊ', 'ㄎㄨˇ'] },
        { char: '盒', word: '盒子', strokes: 11, radical: '皿部', radicalOptions: ['皿部', '衣部', '門部', '力部'], zhuyin: 'ㄏㄜˊ', zhuyinOptions: ['ㄏㄜˊ', 'ㄈㄜ', 'ㄏㄜ', 'ㄏㄜˇ'] },
        { char: '扇', word: '扇子', strokes: 10, radical: '戶部', radicalOptions: ['戶部', '皿部', '人部', '巾部'], zhuyin: 'ㄕㄢˋ', zhuyinOptions: ['ㄕㄢˋ', 'ㄙㄢ', 'ㄕㄢ', 'ㄕㄢˊ'] },
        { char: '遲', word: '遲到', strokes: 16, radical: '辵部', radicalOptions: ['辵部', '月部', '馬部', '山部'], zhuyin: 'ㄔˊ', zhuyinOptions: ['ㄔˊ', 'ㄘ', 'ㄔ', 'ㄔˇ'] }
      ]
    },
    {
      id: 'l12',
      num: 12,
      title: '老鞋匠和小精靈',
      worldName: '竹林溫泉',
      worldIcon: '🎋',
      bgImage: 'world-l12.png',
      signPositions: {
        panda: { x: 21, y: 44 },
        monkey: { x: 54, y: 58 },
        deer: { x: 82, y: 44 }
      },
      zoneSlots: {
        panda: [
          { x: 14, y: 61 },
          { x: 27, y: 60 },
          { x: 20, y: 74 },
          { x: 10, y: 73 },
          { x: 31, y: 74 },
          { x: 22, y: 82 }
        ],
        monkey: [
          { x: 47, y: 75 },
          { x: 60, y: 78 },
          { x: 53, y: 88 },
          { x: 41, y: 83 },
          { x: 64, y: 87 },
          { x: 53, y: 72 }
        ],
        deer: [
          { x: 75, y: 59 },
          { x: 88, y: 58 },
          { x: 81, y: 73 },
          { x: 72, y: 71 },
          { x: 90, y: 74 },
          { x: 83, y: 53 }
        ]
      },
      animals: [
        {
          id: 'panda',
          name: '小熊貓',
          zoneName: '翠綠竹林',
          emoji: '🐼',
          favFoodId: 'bamboo',
          happyText: '卡滋～新鮮嫩竹葉最香了！',
          poseLabels: { standing: '坐著', walking: '散步中', sleeping: '滾地睡覺' }
        },
        {
          id: 'monkey',
          name: '小猴子',
          zoneName: '溫泉石池',
          emoji: '🐒',
          favFoodId: 'banana2',
          happyText: '吱吱！泡溫泉吃香蕉超幸福！',
          poseLabels: { standing: '泡湯中', walking: '嬉戲中', sleeping: '泡湯打盹' }
        },
        {
          id: 'deer',
          name: '小梅花鹿',
          zoneName: '楓葉草坡',
          emoji: '🦌',
          favFoodId: 'ricecake',
          happyText: '嚼嚼～香甜小鹿仙貝好好吃！',
          poseLabels: { standing: '站著', walking: '奔跑中', sleeping: '草地小睡' }
        }
      ],
      feeds: [
        { id: 'bamboo', name: '嫩竹葉', emoji: '🎋', desc: '小熊貓的最愛' },
        { id: 'banana2', name: '熟香蕉', emoji: '🍌', desc: '小猴子的最愛' },
        { id: 'ricecake', name: '鹿仙貝', emoji: '🍘', desc: '小梅花鹿的最愛' },
        { id: 'peach', name: '水蜜桃', emoji: '🍑', desc: '大家都愛吃' },
        { id: 'dango', name: '花見糰子', emoji: '🍡', desc: '大家都愛吃' }
      ],
      characters: [
        { char: '妻', word: '妻子', strokes: 8, radical: '女部', radicalOptions: ['女部', '弓部', '走部', '土部'], zhuyin: 'ㄑㄧ', zhuyinOptions: ['ㄑㄧ', 'ㄐㄧ', 'ㄑㄧˊ', 'ㄑㄧˇ'] },
        { char: '耐', word: '耐心', strokes: 9, radical: '而部', radicalOptions: ['而部', '子部', '日部', '目部'], zhuyin: 'ㄋㄞˋ', zhuyinOptions: ['ㄋㄞˋ', 'ㄌㄞ', 'ㄋㄞ', 'ㄋㄞˊ'] },
        { char: '革', word: '皮革', strokes: 9, radical: '革部', radicalOptions: ['革部', '木部', '石部', '肉部'], zhuyin: 'ㄍㄜˊ', zhuyinOptions: ['ㄍㄜˊ', 'ㄎㄜ', 'ㄍㄜ', 'ㄍㄜˇ'] },
        { char: '賣', word: '賣貨', strokes: 15, radical: '貝部', radicalOptions: ['貝部', '頁部', '大部', '白部'], zhuyin: 'ㄇㄞˋ', zhuyinOptions: ['ㄇㄞˋ', 'ㄇㄞ', 'ㄇㄞˊ', 'ㄇㄞˇ'] },
        { char: '倍', word: '雙倍', strokes: 10, radical: '人部', radicalOptions: ['人部', '金部', '刀部', '彳部'], zhuyin: 'ㄅㄟˋ', zhuyinOptions: ['ㄅㄟˋ', 'ㄆㄟ', 'ㄅㄟ', 'ㄅㄟˊ'] },
        { char: '謎', word: '謎團', strokes: 17, radical: '言部', radicalOptions: ['言部', '肉部', '車部', '鳥部'], zhuyin: 'ㄇㄧˊ', zhuyinOptions: ['ㄇㄧˊ', 'ㄇㄧ', 'ㄇㄧˇ', 'ㄇㄧˋ'] },
        { char: '鐘', word: '鐘聲', strokes: 20, radical: '金部', radicalOptions: ['金部', '彳部', '邑部', '女部'], zhuyin: 'ㄓㄨㄥ', zhuyinOptions: ['ㄓㄨㄥ', 'ㄗㄨㄥ', 'ㄓㄨㄥˊ', 'ㄓㄨㄥˇ'] },
        { char: '敲', word: '敲門', strokes: 14, radical: '攴部', radicalOptions: ['攴部', '火部', '禾部', '虫部'], zhuyin: 'ㄑㄧㄠ', zhuyinOptions: ['ㄑㄧㄠ', 'ㄐㄧㄠ', 'ㄑㄧㄠˊ', 'ㄑㄧㄠˇ'] },
        { char: '靈', word: '小精靈', strokes: 24, radical: '雨部', radicalOptions: ['雨部', '弓部', '走部', '土部'], zhuyin: 'ㄌㄧㄥˊ', zhuyinOptions: ['ㄌㄧㄥˊ', 'ㄋㄧㄥ', 'ㄌㄧㄥ', 'ㄌㄧㄥˇ'] },
        { char: '鎚', word: '鐵鎚', strokes: 18, radical: '金部', radicalOptions: ['金部', '食部', '小部', '皿部'], zhuyin: 'ㄔㄨㄟˊ', zhuyinOptions: ['ㄔㄨㄟˊ', 'ㄘㄨㄟ', 'ㄔㄨㄟ', 'ㄔㄨㄟˇ'] },
        { char: '嘖', word: '嘖嘖稱奇', strokes: 14, radical: '口部', radicalOptions: ['口部', '衣部', '門部', '力部'], zhuyin: 'ㄗㄜˊ', zhuyinOptions: ['ㄗㄜˊ', 'ㄓㄜ', 'ㄗㄜ', 'ㄗㄜˇ'] },
        { char: '足', word: '手舞足蹈', strokes: 7, radical: '足部', radicalOptions: ['足部', '門部', '力部', '攵部'], zhuyin: 'ㄗㄨˊ', zhuyinOptions: ['ㄗㄨˊ', 'ㄓㄨ', 'ㄗㄨ', 'ㄗㄨˇ'] },
        { char: '蹈', word: '手舞足蹈', strokes: 17, radical: '足部', radicalOptions: ['足部', '日部', '目部', '糸部'], zhuyin: 'ㄉㄠˋ', zhuyinOptions: ['ㄉㄠˋ', 'ㄊㄠ', 'ㄉㄠ', 'ㄉㄠˊ'] },
        { char: '蹦', word: '連蹦帶跳', strokes: 18, radical: '足部', radicalOptions: ['足部', '田部', '米部', '貝部'], zhuyin: 'ㄅㄥˋ', zhuyinOptions: ['ㄅㄥˋ', 'ㄆㄥ', 'ㄅㄥ', 'ㄅㄥˊ'] },
        { char: '內', word: '內心', strokes: 4, radical: '入部', radicalOptions: ['入部', '小部', '皿部', '人部'], zhuyin: 'ㄋㄟˋ', zhuyinOptions: ['ㄋㄟˋ', 'ㄌㄟ', 'ㄋㄟ', 'ㄋㄟˊ'] }
      ]
    }
  ]
};
