window.VocabStudy = (() => {
  const CURATED_CHAR_ENTRIES = {
    // ================= 翰林二上 第7課《不一樣的美食》(18字全) =================
    '樣': {
      extraWords: ['樣子', '各種各樣', '一樣'],
      wordMeaning: '【不一樣】彼此不相同、各有各的特色與風味。',
      idiom: '各式各樣',
      idiomZhuyin: 'ㄍㄜˋ ㄕˋ ㄍㄜˋ ㄧㄤˋ',
      idiomMeaning: '種類非常多，形狀、款式與樣子都很豐富。'
    },
    '食': {
      extraWords: ['食物', '零食', '主食'],
      wordMeaning: '【美食】味道鮮美、令人喜愛的可口食物。',
      idiom: '豐衣足食',
      idiomZhuyin: 'ㄈㄥ ㄧ ㄗㄨˊ ㄕˊ',
      idiomMeaning: '穿得暖和、吃得飽足，形容生活富足無憂無慮。'
    },
    '郊': {
      extraWords: ['郊區', '近郊', '郊遊'],
      wordMeaning: '【郊外】城市四周靠近大自然、風景開闊的地方。',
      idiom: '荒郊野外',
      idiomZhuyin: 'ㄏㄨㄤ ㄐㄧㄠ ㄧㄝˇ ㄨㄞˋ',
      idiomMeaning: '離城市很遠、人煙稀少的野外自然空曠地帶。'
    },
    '活': {
      extraWords: ['生活', '活潑', '快活'],
      wordMeaning: '【活動】大家一起參與的遊戲、運動或戶外聚會安排。',
      idiom: '活蹦亂跳',
      idiomZhuyin: 'ㄏㄨㄛˊ ㄅㄥˋ ㄌㄨㄢˋ ㄊㄧㄠˋ',
      idiomMeaning: '形容精力充沛、生氣勃勃地又蹦又跳的樣子。'
    },
    '奇': {
      extraWords: ['奇妙', '奇怪', '驚奇'],
      wordMeaning: '【好奇】對沒見過或不了解的事物感到新奇、很想知道。',
      idiom: '稀奇古怪',
      idiomZhuyin: 'ㄒㄧ ㄑㄧˊ ㄍㄨˇ ㄍㄨㄞˋ',
      idiomMeaning: '形容事物非常少見、特別又出人意料。'
    },
    '筒': {
      extraWords: ['竹筒飯', '筆筒', '電筒'],
      wordMeaning: '【竹筒】把粗竹子截成一段段、中間空心可裝食物或水的圓筒。',
      idiom: '竹筒倒豆子',
      idiomZhuyin: 'ㄓㄨˊ ㄊㄨㄥˇ ㄉㄠˋ ㄉㄡˋ ˙ㄗ',
      idiomMeaning: '比喻把心裡的話毫無保留、乾脆爽快地一口氣說出來。'
    },
    '香': {
      extraWords: ['香氣', '香甜', '清香'],
      wordMeaning: '【香味】花朵或食物散發出來、聞起來令人舒服的好氣味。',
      idiom: '鳥語花香',
      idiomZhuyin: 'ㄋㄧㄠˇ ㄩˇ ㄏㄨㄚ ㄒㄧㄤ',
      idiomMeaning: '小鳥鳴叫、花朵飄香，形容春天景色非常生動優美。'
    },
    '味': {
      extraWords: ['味道', '美味', '氣味'],
      wordMeaning: '【香味】聞起來芬芳迷人的氣味；「味」也指舌頭嚐到的滋味。',
      idiom: '津津有味',
      idiomZhuyin: 'ㄐㄧㄣ ㄐㄧㄣ ㄧㄡˇ ㄨㄟˋ',
      idiomMeaning: '形容吃東西很香甜，或看書、聽故事非常入迷有趣。'
    },
    '便': {
      extraWords: ['方便', '便利', '便當'],
      wordMeaning: '【便當盒】用來裝盛一餐飯菜、方便帶出門享用的餐盒。',
      idiom: '便宜行事',
      idiomZhuyin: 'ㄅㄧㄢˋ ㄧˊ ㄒㄧㄥˊ ㄕˋ',
      idiomMeaning: '依照現場實際情況靈活處理，不死板照著舊規定走。'
    },
    '當': {
      extraWords: ['當作', '當然', '便當'],
      wordMeaning: '【便當盒】裝著飯菜、方便隨身帶著去郊外或學校吃的餐盒。',
      idiom: '理所當然',
      idiomZhuyin: 'ㄌㄧˇ ㄙㄨㄛˇ ㄉㄤ ㄖㄢˊ',
      idiomMeaning: '依照道理本來就應該這樣，十分自然合理。'
    },
    '盒': {
      extraWords: ['盒子', '禮盒', '鉛筆盒'],
      wordMeaning: '【便當盒】有底有蓋、用來盛裝飯菜或物品的盒裝容器。',
      idiom: '買櫝還珠',
      idiomZhuyin: 'ㄇㄞˇ ㄉㄨˊ ㄏㄨㄢˊ ㄓㄨ',
      idiomNote: '「盒」較少直接入四字成語，延伸字義相近的「櫝（木盒）」成語：',
      idiomMeaning: '買下精緻的木盒卻把裡面的珍珠還給賣家，比喻只看重外表而忽略真正珍貴的事物。'
    },
    '客': {
      extraWords: ['客人', '作客', '客家菜'],
      wordMeaning: '【客家人】台灣重要族群之一，以勤勞節儉與美味傳統料理聞名。',
      idiom: '賓客盈門',
      idiomZhuyin: 'ㄅㄧㄣ ㄎㄜˋ ㄧㄥˊ ㄇㄣˊ',
      idiomMeaning: '來拜訪的客人非常多、擠滿家門，形容十分熱鬧受歡迎。'
    },
    '清': {
      extraWords: ['清楚', '清新', '清潔'],
      wordMeaning: '【清明節】每年四月初的傳統節日，大家會掃墓祭祖、吃潤餅和踏青。',
      idiom: '山清水秀',
      idiomZhuyin: 'ㄕㄢ ㄑㄧㄥ ㄕㄨㄟˇ ㄒㄧㄡˋ',
      idiomMeaning: '山色青翠明朗、水流清澈秀麗，形容大自然風景極為優美。'
    },
    '節': {
      extraWords: ['節日', '季節', '節約'],
      wordMeaning: '【清明節】春天緬懷祖先與感受大地春意的重要傳統節日。',
      idiom: '節衣縮食',
      idiomZhuyin: 'ㄐㄧㄝˊ ㄧ ㄙㄨㄛ ㄕˊ',
      idiomMeaning: '省吃儉用、珍惜衣服與食物資源，不隨便浪費。'
    },
    '保': {
      extraWords: ['保護', '保管', '保持'],
      wordMeaning: '【保命】保護自己的生命安全，不讓自己陷入危險。',
      idiom: '保家衛國',
      idiomZhuyin: 'ㄅㄠˇ ㄐㄧㄚ ㄨㄟˋ ㄍㄨㄛˊ',
      idiomMeaning: '勇敢保護家園和國家的安全，讓大家安心生活。'
    },
    '平': {
      extraWords: ['和平', '平常', '平坦'],
      wordMeaning: '【平安】沒有危險、沒有災難，平平穩穩又安心的狀態。',
      idiom: '風平浪靜',
      idiomZhuyin: 'ㄈㄥ ㄆㄧㄥˊ ㄌㄤˋ ㄐㄧㄥˋ',
      idiomMeaning: '沒有風也沒有浪，水面很平靜；也比喻事情順利沒有波折。'
    },
    '安': {
      extraWords: ['安心', '平安', '安靜'],
      wordMeaning: '【安全】沒有危險、受到妥善保護的放心狀態。',
      idiom: '安居樂業',
      idiomZhuyin: 'ㄢ ㄐㄩ ㄌㄜˋ ㄧㄝˋ',
      idiomMeaning: '安定地居住生活、快樂地工作學習，過著幸福平穩的日子。'
    },
    '南': {
      extraWords: ['南邊', '南部', '指南針'],
      wordMeaning: '【南方】太陽在中午時偏向的方向，也是指南針所指的南邊。',
      idiom: '走南闖北',
      idiomZhuyin: 'ㄗㄡˇ ㄋㄢˊ ㄔㄨㄤˇ ㄅㄟˇ',
      idiomMeaning: '走遍南方與北方各地，形容四處遊歷、見多識廣。'
    },

    // ================= 翰林二上 第8課《美食分享日》(18字全) =================
    '介': {
      extraWords: ['自我介紹', '簡介', '介意'],
      wordMeaning: '【介紹】把人或事物的特色講解清楚，讓別人認識了解。',
      idiom: '煞有介事',
      idiomZhuyin: 'ㄕㄚˋ ㄧㄡˇ ㄐㄧㄝˋ ㄕˋ',
      idiomMeaning: '好像真有這回事一樣，形容裝作很認真的樣子。'
    },
    '圓': {
      extraWords: ['圓圈', '湯圓', '圓滿'],
      wordMeaning: '【圓形】像皮球或硬幣一樣沒有尖角的圓弧形狀。',
      idiom: '花好月圓',
      idiomZhuyin: 'ㄏㄨㄚ ㄏㄠˇ ㄩㄝˋ ㄩㄢˊ',
      idiomMeaning: '花開得美麗、月亮又大又圓，比喻生活幸福美好圓滿。'
    },
    '形': {
      extraWords: ['形狀', '正方形', '圖形'],
      wordMeaning: '【圓形】物體呈現出來的圓圓外貌與形狀。',
      idiom: '形影不離',
      idiomZhuyin: 'ㄒㄧㄥˊ ㄧㄥˇ ㄅㄨˋ ㄌㄧˊ',
      idiomMeaning: '像身體和影子一樣緊緊跟著，形容好朋友關係非常親密。'
    },
    '白': {
      extraWords: ['雪白', '白天', '明白'],
      wordMeaning: '【白紙】潔白乾淨、還沒寫上字或畫畫的紙張。',
      idiom: '真相大白',
      idiomZhuyin: 'ㄓㄣ ㄒㄧㄤˋ ㄉㄚˋ ㄅㄞˊ',
      idiomMeaning: '事情真正的經過和原因全部弄清楚、完全明朗了。'
    },
    '紙': {
      extraWords: ['紙張', '色紙', '報紙'],
      wordMeaning: '【白紙】白色的紙張，可以用來畫圖、寫字或摺紙。',
      idiom: '紙上談兵',
      idiomZhuyin: 'ㄓˇ ㄕㄤˋ ㄊㄢˊ ㄅㄧㄥ',
      idiomMeaning: '只在紙上空談理論卻不會實際行動，比喻沒有實戰經驗。'
    },
    '米': {
      extraWords: ['白米', '糯米', '米粉'],
      wordMeaning: '【米線】用大米磨漿製成的細長麵條，口感滑嫩彈牙。',
      idiom: '魚米之鄉',
      idiomZhuyin: 'ㄩˊ ㄇㄧˇ ㄓ ㄒㄧㄤ',
      idiomMeaning: '盛產魚蝦與稻米的地方，形容物產非常富饒的地區。'
    },
    '變': {
      extraWords: ['變身', '改變', '百變'],
      wordMeaning: '【變化】事物的樣子、大小或性質跟原來變得不一樣了。',
      idiom: '千變萬化',
      idiomZhuyin: 'ㄑㄧㄢ ㄅㄧㄢˋ ㄨㄢˋ ㄏㄨㄚˋ',
      idiomMeaning: '形容變化非常多端豐富，讓人看不完也猜不到。'
    },
    '軟': {
      extraWords: ['柔軟', '鬆軟', '軟綿綿'],
      wordMeaning: '【軟糖】口感柔軟、咬起來 QQ 甜甜的糖果點心。',
      idiom: '心慈手軟',
      idiomZhuyin: 'ㄒㄧㄣ ㄘˊ ㄕㄡˇ ㄖㄨㄢˇ',
      idiomMeaning: '內心仁慈善良，不忍心嚴厲對待別人。'
    },
    '搶': {
      extraWords: ['搶先', '爭搶', '搶答'],
      wordMeaning: '【搶救】趕緊把握寶貴時間去救援或協助。',
      idiom: '',
      idiomZhuyin: '',
      idiomMeaning: ''
    },
    '材': {
      extraWords: ['材料', '木材', '身材'],
      wordMeaning: '【食材】用來煮菜或做點心的各種食物原料。',
      idiom: '因材施教',
      idiomZhuyin: 'ㄧㄣ ㄘㄞˊ ㄕ ㄐㄧㄠˋ',
      idiomMeaning: '依照每個人不同的資質、興趣與能力，用最適合的方法教導。'
    },
    '蝦': {
      extraWords: ['小蝦', '鮮蝦', '蝦仁'],
      wordMeaning: '【蝦子】生活在水裡、長著長長觸鬚與節殼的水產食物。',
      idiom: '蝦兵蟹將',
      idiomZhuyin: 'ㄒㄧㄚ ㄅㄧㄥ ㄒㄧㄝˋ ㄐㄧㄤˋ',
      idiomMeaning: '神話裡龍王手下由蝦和螃蟹組成的兵將，常在童話故事出現。'
    },
    '線': {
      extraWords: ['棉線', '直線', '路線'],
      wordMeaning: '【米線】米做的細長條狀食物；「線」也指細細長長的絲或線條。',
      idiom: '穿針引線',
      idiomZhuyin: 'ㄔㄨㄢ ㄓㄣ ㄧㄣˇ ㄒㄧㄢˋ',
      idiomMeaning: '把線穿過針孔，比喻在中間幫忙牽線聯絡、促成好事。'
    },
    '各': {
      extraWords: ['各自', '各位', '各地'],
      wordMeaning: '【各種】很多不同種類、不一樣的東西。',
      idiom: '各有所長',
      idiomZhuyin: 'ㄍㄜˋ ㄧㄡˇ ㄙㄨㄛˇ ㄔㄤˊ',
      idiomMeaning: '每個人或每樣事物都有自己特別優秀、擅長的地方。'
    },
    '種': {
      extraWords: ['種子', '種類', '種花'],
      wordMeaning: '【各種】好多不同的類別或項目。',
      idiom: '種瓜得瓜',
      idiomZhuyin: 'ㄓㄨㄥˋ ㄍㄨㄚ ㄉㄜˊ ㄍㄨㄚ',
      idiomMeaning: '種下什麼就收穫什麼，比喻付出什麼樣的努力就有什麼樣的成果。'
    },
    '菜': {
      extraWords: ['蔬菜', '白菜', '菜園'],
      wordMeaning: '【青菜】綠油油、富含維生素與纖維的健康蔬菜。',
      idiom: '小菜一碟',
      idiomZhuyin: 'ㄒㄧㄠˇ ㄘㄞˋ ㄧˋ ㄉㄧㄝˊ',
      idiomMeaning: '就像端上一小盤簡單的小菜一樣，比喻非常容易完成的小事。'
    },
    '接': {
      extraWords: ['迎接', '接力', '接著'],
      wordMeaning: '【連接】把原本分開的東西一個接一個串聯起來。',
      idiom: '再接再厲',
      idiomZhuyin: 'ㄗㄞˋ ㄐㄧㄝ ㄗㄞˋ ㄌㄧˋ',
      idiomMeaning: '一次又一次繼續努力不放棄，越做越好。'
    },
    '聽': {
      extraWords: ['聽見', '好聽', '聽話'],
      wordMeaning: '【聽力】耳朵接收聲音並聽清楚內容的能力。',
      idiom: '道聽塗說',
      idiomZhuyin: 'ㄉㄠˋ ㄊㄧㄥ ㄊㄨˊ ㄕㄨㄛ',
      idiomMeaning: '把路上聽來、沒有經過查證的話隨便傳播出去。'
    },
    '更': {
      extraWords: ['更好', '更多', '更換'],
      wordMeaning: '【更加】程度變得比原來更深、更進步或更多。',
      idiom: '自力更生',
      idiomZhuyin: 'ㄗˋ ㄌㄧˋ ㄍㄥ ㄕㄥ',
      idiomMeaning: '不依賴別人，靠自己的力量去解決問題並成長茁壯。'
    }
  };

  const CURATED_WORD_MEANINGS = {
    '不一樣': '彼此之間各不相同，擁有自己特別的地方。',
    '美食': '味道鮮美、令人喜愛的可口食物。',
    '郊外': '城市四周靠近大自然、空氣清新開闊的地方。',
    '活動': '大家一起參與的遊戲、運動或團體安排。',
    '好奇': '對新鮮未知的事物很感興趣、想一探究竟。',
    '竹筒': '用空心竹節做成的圓筒形容器，常用來炊煮竹筒飯。',
    '香味': '花草或美味料理散發出的宜人香氣。',
    '便當盒': '用來盛裝一餐飯菜、方便外出攜帶享用的餐盒。',
    '客家人': '台灣重要族群之一，以勤奮好客與特色客家料理著稱。',
    '清明節': '每年春季掃墓祭祖、踏青吃潤餅的傳統重要節日。',
    '保命': '保護生命安全、不受傷害。',
    '平安': '沒有危險與意外，安穩舒心的狀態。',
    '安全': '受到保護、沒有任何危險威脅。',
    '南方': '方位的一種，與北方相對的方向。',
    '介紹': '向大家說明人、事、物的特點，讓彼此互相認識。',
    '圓形': '四周圓潤沒有稜角、像球或圓盤一樣的形狀。',
    '白紙': '潔白乾淨、可以用來寫字或畫圖的紙。',
    '米線': '用稻米做成、潔白細長的滑順麵條。',
    '變化': '事物從一種樣子轉變成另一種樣子。',
    '軟糖': '軟軟 QQ、香甜可口的糖果。',
    '搶救': '趕緊把握時間救援，避免發生損失或危險。',
    '食材': '用來烹調料理的各種食物原料。',
    '蝦子': '生活在水裡、身體一節一節的常見海鮮食物。',
    '各種': '許許多多不同的種類。',
    '青菜': '綠色葉菜類蔬菜，能幫助身體補充營養。',
    '連接': '把兩樣分開的事物串接在一起。',
    '聽力': '耳朵聆聽聲音與分辨內容的能力。',
    '更加': '比原本再多一點、程度更進一層。',
    '米黃': '像淡小米一樣柔和溫暖的淺黃色。',
    '洗澡': '用水和肥皂清洗身體，保持乾淨衛生。',
    '蘿蔔': '白白或紅紅、營養豐富的根莖類蔬菜。',
    '米粒': '一顆顆飽滿的白米飯或稻穀。',
    '海苔': '香香脆脆、常常包在壽司外面的海藻食品。',
    '雞蛋': '母雞生下的蛋，富含蛋白質，可以煎、炒、蒸、煮。',
    '蔬菜': '可以吃的新鮮植物與青菜總稱，多吃有益健康。',
    '嘴巴': '用來吃東西、說話和微笑的器官。',
    '數學': '研究數字加減乘除與圖形規律的學科。',
    '問題': '需要動腦思考或解決的疑惑與題目。',
    '奇怪': '和平常不太一樣，令人覺得特別或納悶。',
    '大門': '建築物正前方供人進出的主要入口。',
    '電扇': '插電後葉片會轉動吹出涼風的電器。',
    '身體': '人或動物的整個軀幹、手腳與器官。',
    '時候': '某個時間點或一段時間。',
    '烏雲密布': '天上布滿厚厚黑黑的雲朵，看起來快要下雨了。',
    '傾盆大雨': '雨像從臉盆倒下來一樣又大又急。',
    '彩虹': '雨後放晴時天空中出現的七彩弧形光帶。',
    '老師': '教導學生知識與道理的師長。',
    '希望': '心裡盼望美好事情發生的願望。',
    '開始': '從起點出發、著手進行某件事。',
    '緊張': '心情覺得著急、緊繃、有點擔心。',
    '因為': '用來說明事情發生的原因。',
    '知道': '明白了解某件事實或道理。',
    '學習': '透過練習與請教來得到新知識或技能。',
    '國王': '一個國家的最高領袖君主。',
    '喜歡': '對人事物感到滿意、喜愛與開心。',
    '方法': '達成目標或解決問題的步驟與辦法。',
    '分享': '把好東西或快樂的事情拿出來和大家一起享用。',
    '沙灘': '海邊或河邊鋪滿細沙的平坦地帶。',
    '海邊': '陸地與大海交界的海岸地方。',
    '螃蟹': '橫著走路、有一對大螯的甲殼類動物。',
    '夕陽': '傍晚快天黑前在西邊落下的太陽。',
    '美麗': '好看、漂亮，讓人心情愉快的樣子。',
    '晚飯': '傍晚或晚上吃的一餐飯。',
    '散步': '輕鬆悠閒地慢慢走路逛一逛。',
    '眼睛': '人或動物用來看見世界的視覺器官。',
    '未來': '還沒有到來、即將發生的以後時間。',
    '美味': '味道非常可口、讓人吃得很開心的食物滋味。',
    '感恩': '心裡記得別人的幫忙並充滿感謝之情。'
  };

  // Rich bank of classic Taiwanese elementary idioms indexed by every Hanzi char
  const ELEMENTARY_IDIOM_BANK = [
    { idiom: '一帆風順', zhuyin: 'ㄧˋ ㄈㄢˊ ㄈㄥ ㄕㄨㄣˋ', meaning: '船掛著帆順風前進，比喻一路平安順利、沒有阻礙。' },
    { idiom: '一目瞭然', zhuyin: 'ㄧˋ ㄇㄨˋ ㄌㄧㄠˇ ㄖㄢˊ', meaning: '看一眼就完全清楚明白。' },
    { idiom: '一絲不苟', zhuyin: 'ㄧˋ ㄙ ㄅㄨˋ ㄍㄡˇ', meaning: '做事非常細心認真，連最微小的細節都不馬虎。' },
    { idiom: '一心一意', zhuyin: 'ㄧˋ ㄒㄧㄣ ㄧˋ ㄧˋ', meaning: '專心一致，心裡沒有雜念地做好一件事。' },
    { idiom: '一舉兩得', zhuyin: 'ㄧˋ ㄐㄩˇ ㄌㄧㄤˇ ㄉㄜˊ', meaning: '做一件事情同時獲得兩種好處。' },
    { idiom: '一視同仁', zhuyin: 'ㄧˋ ㄕˋ ㄊㄨㄥˊ ㄖㄣˊ', meaning: '公平對待每一個人，不偏心也沒有差別待遇。' },
    { idiom: '三心二意', zhuyin: 'ㄙㄢ ㄒㄧㄣ ㄦˋ ㄧˋ', meaning: '心意不堅定、拿不定主意，不能專心。' },
    { idiom: '千變萬化', zhuyin: 'ㄑㄧㄢ ㄅㄧㄢˋ ㄨㄢˋ ㄏㄨㄚˋ', meaning: '變化極多、豐富奇妙。' },
    { idiom: '千軍萬馬', zhuyin: 'ㄑㄧㄢ ㄐㄩㄣ ㄨㄢˋ ㄇㄚˇ', meaning: '形容聲勢浩大、非常壯觀。' },
    { idiom: '大公無私', zhuyin: 'ㄉㄚˋ ㄍㄨㄥ ㄨˊ ㄙ', meaning: '完全替大家著想、公平公正，沒有私心。' },
    { idiom: '大吃一驚', zhuyin: 'ㄉㄚˋ ㄔ ㄧˋ ㄐㄧㄥ', meaning: '遇到意料之外的事，感到非常驚訝。' },
    { idiom: '大顯身手', zhuyin: 'ㄉㄚˋ ㄒㄧㄢˇ ㄕㄣ ㄕㄡˇ', meaning: '充分展現自己高強的本領與才華。' },
    { idiom: '山明水秀', zhuyin: 'ㄕㄢ ㄇㄧㄥˊ ㄕㄨㄟˇ ㄒㄧㄡˋ', meaning: '山水風景清朗秀麗，非常漂亮。' },
    { idiom: '不可思議', zhuyin: 'ㄅㄨˋ ㄎㄜˇ ㄙ ㄧˋ', meaning: '奇妙得讓人難以想像或解釋。' },
    { idiom: '不慌不忙', zhuyin: 'ㄅㄨˋ ㄏㄨㄤ ㄅㄨˋ ㄇㄤˊ', meaning: '態度冷靜沉著，一點也不慌張急躁。' },
    { idiom: '不知所措', zhuyin: 'ㄅㄨˋ ㄓ ㄙㄨㄛˇ ㄘㄨㄛˋ', meaning: '臨時遇到事情不知道該怎麼辦才好。' },
    { idiom: '心花怒放', zhuyin: 'ㄒㄧㄣ ㄏㄨㄚ ㄋㄨˋ ㄈㄤˋ', meaning: '心裡高興得像花朵盛開一樣，形容非常開心。' },
    { idiom: '心領神會', zhuyin: 'ㄒㄧㄣ ㄌㄧㄥˇ ㄕㄣˊ ㄏㄨㄟˋ', meaning: '不用多說，心裡就能體會理解對方的意思。' },
    { idiom: '手舞足蹈', zhuyin: 'ㄕㄡˇ ㄨˇ ㄗㄨˊ ㄉㄠˋ', meaning: '雙手揮舞、雙腳跳躍，形容開心到極點的樣子。' },
    { idiom: '手足情深', zhuyin: 'ㄕㄡˇ ㄗㄨˊ ㄑㄧㄥˊ ㄕㄣ', meaning: '兄弟姊妹之間的感情就像手和腳一樣深厚親密。' },
    { idiom: '天真無邪', zhuyin: 'ㄊㄧㄢ ㄓㄣ ㄨˊ ㄒㄧㄝˊ', meaning: '個性純真善良、率直可愛，沒有壞心眼。' },
    { idiom: '天涯海角', zhuyin: 'ㄊㄧㄢ ㄧㄚˊ ㄏㄞˇ ㄐㄧㄠˇ', meaning: '形容極其遙遠、到處都找得到的地方。' },
    { idiom: '井底之蛙', zhuyin: 'ㄐㄧㄥˇ ㄉㄧˇ ㄓ ㄨㄚ', meaning: '住在井底的小青蛙只能看到一小片天空，比喻見識狹小的人。' },
    { idiom: '五光十色', zhuyin: 'ㄨˇ ㄍㄨㄤ ㄕˊ ㄙㄜˋ', meaning: '色彩繽紛多樣、閃亮奪目。' },
    { idiom: '五顏六色', zhuyin: 'ㄨˇ ㄧㄢˊ ㄌㄧㄡˋ ㄙㄜˋ', meaning: '形容各種各樣豐富的顏色，非常好看。' },
    { idiom: '水落石出', zhuyin: 'ㄕㄨㄟˇ ㄌㄨㄛˋ ㄕˊ ㄔㄨ', meaning: '水位下降後水底石頭就露出來，比喻事情真相終於查明。' },
    { idiom: '水滴石穿', zhuyin: 'ㄕㄨㄟˇ ㄉㄧ ㄕˊ ㄔㄨㄢ', meaning: '一滴滴水久了也能把石頭滴穿，比喻只要持之以恆就會成功。' },
    { idiom: '打草驚蛇', zhuyin: 'ㄉㄚˇ ㄘㄠˇ ㄐㄧㄥ ㄕㄜˊ', meaning: '做事不小心反而驚動對方，讓對方提前有了防備。' },
    { idiom: '半途而廢', zhuyin: 'ㄅㄢˋ ㄊㄨˊ ㄦˊ ㄈㄟˋ', meaning: '事情做到一半就放棄，沒能堅持到底。' },
    { idiom: '全力以赴', zhuyin: 'ㄑㄩㄢˊ ㄌㄧˋ ㄧˇ ㄈㄨˋ', meaning: '把全部的精神和力氣都投入其中，認真做好。' },
    { idiom: '同心協力', zhuyin: 'ㄊㄨㄥˊ ㄒㄧㄣ ㄒㄧㄝˊ ㄌㄧˋ', meaning: '大家心意一致、一起出力合作完成任務。' },
    { idiom: '各抒己見', zhuyin: 'ㄍㄜˋ ㄕㄨ ㄐㄧˇ ㄐㄧㄢˋ', meaning: '每個人自由說出自己的想法與意見。' },
    { idiom: '自言自語', zhuyin: 'ㄗˋ ㄧㄢˊ ㄗˋ ㄩˇ', meaning: '自己一個人小聲對自己說話。' },
    { idiom: '自強不息', zhuyin: 'ㄗˋ ㄑㄧㄤˊ ㄅㄨˋ ㄒㄧ', meaning: '自己不斷努力上進、永不停止。' },
    { idiom: '自得其樂', zhuyin: 'ㄗˋ ㄉㄜˊ ㄑㄧˊ ㄌㄜˋ', meaning: '自己從中體會到滿滿的快樂與滿足。' },
    { idiom: '名副其實', zhuyin: 'ㄇㄧㄥˊ ㄈㄨˋ ㄑㄧˊ ㄕˊ', meaning: '外在的名聲和實際的表現完全相符。' },
    { idiom: '名聞遐邇', zhuyin: 'ㄇㄧㄥˊ ㄨㄣˊ ㄒㄧㄚˊ ㄦˇ', meaning: '名氣很大，無論遠方或近處的人都知道。' },
    { idiom: '守株待兔', zhuyin: 'ㄕㄡˇ ㄓㄨ ㄉㄞˋ ㄊㄨˋ', meaning: '死守在樹旁等待兔子自己撞上來，比喻只想靠運氣而不努力。' },
    { idiom: '如魚得水', zhuyin: 'ㄖㄨˊ ㄩˊ ㄉㄜˊ ㄕㄨㄟˇ', meaning: '像魚兒回到水裡一樣自在快活，比喻遇到合適的環境或夥伴。' },
    { idiom: '百發百中', zhuyin: 'ㄅㄞˇ ㄈㄚ ㄅㄞˇ ㄓㄨㄥˋ', meaning: '射一百次就命中一百次，比喻本領高強、精準無誤。' },
    { idiom: '百花齊放', zhuyin: 'ㄅㄞˇ ㄏㄨㄚ ㄑㄧˊ ㄈㄤˋ', meaning: '各種花朵同時盛開，比喻事物多元繁榮。' },
    { idiom: '自由自在', zhuyin: 'ㄗˋ ㄧㄡˊ ㄗˋ ㄗㄞˋ', meaning: '不受拘束、十分輕鬆快活。' },
    { idiom: '成千上萬', zhuyin: 'ㄔㄥˊ ㄑㄧㄢ ㄕㄤˋ ㄨㄢˋ', meaning: '形容數量非常多，數也數不清。' },
    { idiom: '有口皆碑', zhuyin: 'ㄧㄡˇ ㄎㄡˇ ㄐㄧㄝ ㄅㄟ', meaning: '大家嘴巴上都稱讚說好，形容深受好評。' },
    { idiom: '有志竟成', zhuyin: 'ㄧㄡˇ ㄓˋ ㄐㄧㄥˋ ㄔㄥˊ', meaning: '只要有堅定的志向與決心，事情終究會成功。' },
    { idiom: '竹報平安', zhuyin: 'ㄓㄨˊ ㄅㄠˋ ㄆㄧㄥˊ ㄢ', meaning: '家人寄來報平安的信件。' },
    { idiom: '防微杜漸', zhuyin: 'ㄈㄤˊ ㄨㄟ ㄉㄨˋ ㄐㄧㄢˋ', meaning: '在問題剛冒出小苗頭時就先防範處理，避免演變成大災禍。' },
    { idiom: '見多識廣', zhuyin: 'ㄐㄧㄢˋ ㄉㄨㄛ ㄕˋ ㄍㄨㄤˇ', meaning: '看過的事情多、知識經驗非常豐富。' },
    { idiom: '見義勇為', zhuyin: 'ㄐㄧㄢˋ ㄧˋ ㄩㄥˇ ㄨㄟˊ', meaning: '看到合乎正義、需要幫忙的事情，就勇敢伸出援手。' },
    { idiom: '快馬加鞭', zhuyin: 'ㄎㄨㄞˋ ㄇㄚˇ ㄐㄧㄚ ㄅㄧㄢ', meaning: '本來就已經很快了再更努力加速前進。' },
    { idiom: '助人為樂', zhuyin: 'ㄓㄨˋ ㄖㄣˊ ㄨㄟˊ ㄌㄜˋ', meaning: '把幫助別人當成一件非常快樂的事。' },
    { idiom: '夜深人靜', zhuyin: 'ㄧㄝˋ ㄕㄣ ㄖㄣˊ ㄐㄧㄥˋ', meaning: '深夜裡大家都睡著了，四周一片安靜。' },
    { idiom: '明察秋毫', zhuyin: 'ㄇㄧㄥˊ ㄔㄚˊ ㄑㄧㄡ ㄏㄠˊ', meaning: '視力和觀察力極強，連極細微的地方都能清楚看見。' },
    { idiom: '東張西望', zhuyin: 'ㄉㄨㄥ ㄓㄤ ㄒㄧ ㄨㄤˋ', meaning: '往左邊看看、往右邊看看，形容四處張望的樣子。' },
    { idiom: '畫蛇添足', zhuyin: 'ㄏㄨㄚˋ ㄕㄜˊ ㄊㄧㄢ ㄗㄨˊ', meaning: '多此一舉，做了多餘的事反而把原本的好作品弄壞了。' },
    { idiom: '畫龍點睛', zhuyin: 'ㄏㄨㄚˋ ㄌㄨㄥˊ ㄉㄧㄢˇ ㄐㄧㄥ', meaning: '在關鍵的地方加上重要一筆，讓整體瞬間充滿靈魂與光彩。' },
    { idiom: '雨過天晴', zhuyin: 'ㄩˇ ㄍㄨㄛˋ ㄊㄧㄢ ㄑㄧㄥˊ', meaning: '大雨過後天空放晴，比喻困難過去、好運來臨。' },
    { idiom: '風和日麗', zhuyin: 'ㄈㄥ ㄏㄜˊ ㄖˋ ㄌㄧˋ', meaning: '微風溫暖、陽光和煦，形容天氣晴朗舒服。' },
    { idiom: '風調雨順', zhuyin: 'ㄈㄥ ㄊㄧㄠˊ ㄩˇ ㄕㄨㄣˋ', meaning: '風雨適時充足，農作物豐收、大家生活安樂。' },
    { idiom: '津津樂道', zhuyin: 'ㄐㄧㄣ ㄐㄧㄣ ㄌㄜˋ ㄉㄠˋ', meaning: '非常有興趣、興致勃勃地一再談論某件好事。' },
    { idiom: '雪中送炭', zhuyin: 'ㄒㄩㄝˇ ㄓㄨㄥ ㄙㄨㄥˋ ㄊㄢˋ', meaning: '在下大雪的天氣送上木炭，比喻在別人最困難的時候及時幫忙。' },
    { idiom: '春暖花開', zhuyin: 'ㄔㄨㄣ ㄋㄨㄢˇ ㄏㄨㄚ ㄎㄞ', meaning: '春天天氣變暖和、百花盛開的舒服時節。' },
    { idiom: '亭亭玉立', zhuyin: 'ㄊㄧㄥˊ ㄊㄧㄥˊ ㄩˋ ㄌㄧˋ', meaning: '形容花木或人姿態端莊修長、秀麗動人。' },
    { idiom: '急中生智', zhuyin: 'ㄐㄧˊ ㄓㄨㄥ ㄕㄥ ㄓˋ', meaning: '在緊急關頭突然想出聰明的好辦法。' },
    { idiom: '海闊天空', zhuyin: 'ㄏㄞˇ ㄎㄨㄛˋ ㄊㄧㄢ ㄎㄨㄥ', meaning: '像大海和天空一樣寬廣開闊，形容心胸開朗沒有拘束。' },
    { idiom: '高瞻遠矚', zhuyin: 'ㄍㄠ ㄓㄢ ㄩㄢˇ ㄓㄨˇ', meaning: '站得高、看得遠，形容眼光遠大有見識。' },
    { idiom: '真才實學', zhuyin: 'ㄓㄣ ㄘㄞˊ ㄕˊ ㄒㄩㄝˊ', meaning: '實實在在、扎實豐富的真本領與真學問。' },
    { idiom: '破涕為笑', zhuyin: 'ㄆㄛˋ ㄊㄧˋ ㄨㄟˊ ㄒㄧㄠˋ', meaning: '停止哭泣、立刻露出開心的笑容。' },
    { idiom: '神采奕奕', zhuyin: 'ㄕㄣˊ ㄘㄞˇ ㄧˋ ㄧˋ', meaning: '形容人精神飽滿、神情煥發充滿朝氣。' },
    { idiom: '笑逐顏開', zhuyin: 'ㄒㄧㄠˋ ㄓㄨˊ ㄧㄢˊ ㄎㄞ', meaning: '開心得整張臉都笑開了。' },
    { idiom: '專心致志', zhuyin: 'ㄓㄨㄢ ㄒㄧㄣ ㄓˋ ㄓˋ', meaning: '把全部心思和注意力集中在同一件事上。' },
    { idiom: '張燈結綵', zhuyin: 'ㄓㄤ ㄉㄥ ㄐㄧㄝˊ ㄘㄞˇ', meaning: '掛起花燈和彩色綢帶，形容過節或喜慶非常熱鬧。' },
    { idiom: '異口同聲', zhuyin: 'ㄧˋ ㄎㄡˇ ㄊㄨㄥˊ ㄕㄥ', meaning: '不同的人同時說出完全一樣的話，意見一致。' },
    { idiom: '眼明手快', zhuyin: 'ㄧㄢˇ ㄇㄧㄥˊ ㄕㄡˇ ㄎㄨㄞˋ', meaning: '眼睛看得分明、動作又俐落迅速。' },
    { idiom: '胸有成竹', zhuyin: 'ㄒㄩㄥ ㄧㄡˇ ㄔㄥˊ ㄓㄨˊ', meaning: '畫竹子前心裡早已想好竹子的樣子，比喻做事之前早就有充分準備。' },
    { idiom: '能歌善舞', zhuyin: 'ㄋㄥˊ ㄍㄜ ㄕㄢˋ ㄨˇ', meaning: '又會唱歌、又擅長跳舞，多才多藝。' },
    { idiom: '飲水思源', zhuyin: 'ㄧㄣˇ ㄕㄨㄟˇ ㄙ ㄩㄢˊ', meaning: '喝水的時候記得水源從哪裡來，比喻懂得感恩回報。' },
    { idiom: '腳踏實地', zhuyin: 'ㄐㄧㄠˇ ㄊㄚˋ ㄕˊ ㄉㄧˋ', meaning: '一步一步穩紮穩打地做事，不投機取巧。' },
    { idiom: '朝氣蓬勃', zhuyin: 'ㄓㄠ ㄑㄧˋ ㄆㄥˊ ㄅㄛˊ', meaning: '像清晨的太陽一樣充滿活力與希望。' },
    { idiom: '喜出望外', zhuyin: 'ㄒㄧˇ ㄔㄨ ㄨㄤˋ ㄨㄞˋ', meaning: '遇到超出預期的大好事，開心到出乎意料。' },
    { idiom: '晴空萬里', zhuyin: 'ㄑㄧㄥˊ ㄎㄨㄥ ㄨㄢˋ ㄌㄧˇ', meaning: '天空萬里無雲、陽光普照的晴朗好天氣。' },
    { idiom: '渾然天成', zhuyin: 'ㄏㄨㄣˊ ㄖㄢˊ ㄊㄧㄢ ㄔㄥˊ', meaning: '自然完美得就像天生如此，沒有人工雕琢的痕跡。' },
    { idiom: '順水推舟', zhuyin: 'ㄕㄨㄣˋ ㄕㄨㄟˇ ㄊㄨㄟ ㄓㄡ', meaning: '順著水流推船，比喻順應情勢把事情自然辦好。' },
    { idiom: '微不足道', zhuyin: 'ㄨㄟ ㄅㄨˋ ㄗㄨˊ ㄉㄠˋ', meaning: '非常微小，不值得一提。' },
    { idiom: '精益求精', zhuyin: 'ㄐㄧㄥ ㄧˋ ㄑㄧㄡˊ ㄐㄧㄥ', meaning: '已經很優秀了，還要追求更加完美出色。' },
    { idiom: '聚精會神', zhuyin: 'ㄐㄩˋ ㄐㄧㄥ ㄏㄨㄟˋ ㄕㄣˊ', meaning: '把精神完全集中起來，專注地觀察或思考。' },
    { idiom: '聞雞起舞', zhuyin: 'ㄨㄣˊ ㄐㄧ ㄑㄧˇ ㄨˇ', meaning: '半夜聽到公雞啼叫就起來練武讀書，比喻奮發圖強、非常勤勉。' },
    { idiom: '熱火朝天', zhuyin: 'ㄖㄜˋ ㄏㄨㄛˇ 朝 ㄊㄧㄢ', meaning: '形容大家情緒高昂、氣氛非常熱烈繁忙。' },
    { idiom: '熱淚盈眶', zhuyin: 'ㄖㄜˋ ㄌㄟˋ ㄧㄥˊ ㄎㄨㄤˋ', meaning: '感動或高興得眼眶裡充滿了熱淚。' },
    { idiom: '實事求是', zhuyin: 'ㄕˊ ㄕˋ ㄑㄧㄡˊ ㄕˋ', meaning: '講究根據事實去追求正確的答案，不誇張也不敷衍。' },
    { idiom: '潔白無瑕', zhuyin: 'ㄐㄧㄝˊ ㄅㄞˊ ㄨˊ ㄒㄧㄚˊ', meaning: '潔淨雪白，沒有一點污點瑕疵。' },
    { idiom: '學習進步', zhuyin: 'ㄒㄩㄝˊ ㄒㄧˊ ㄐㄧㄣˋ ㄅㄨˋ', meaning: '透過用功讀書與練習，一天比一天更加優秀。' },
    { idiom: '學以致用', zhuyin: 'ㄒㄩㄝˊ ㄧˇ ㄓˋ ㄩㄥˋ', meaning: '把學到的知識運用在日常生活解決問題上。' },
    { idiom: '興高采烈', zhuyin: 'ㄒㄧㄥˋ ㄍㄠ ㄘㄞˇ ㄌㄧㄝˋ', meaning: '興致極高、神采飛揚、心情非常開心激動。' },
    { idiom: '舉一反三', zhuyin: 'ㄐㄩˇ ㄧ ㄈㄢˇ ㄙㄢ', meaning: '舉出一個例子，就能自己類推理解更多相關的道理。' },
    { idiom: '應有盡有', zhuyin: 'ㄧㄥ ㄧㄡˇ ㄐㄧㄣˋ ㄧㄡˇ', meaning: '應該有的東西通通都有，十分齊全豐富。' },
    { idiom: '禮尚往來', zhuyin: 'ㄌㄧˇ ㄕㄤˋ ㄨㄤˇ ㄌㄞˊ', meaning: '人與人之間互相尊重並以禮貌彼此回應。' },
    { idiom: '藏龍臥虎', zhuyin: 'ㄘㄤˊ ㄌㄨㄥˊ ㄨㄛˋ ㄏㄨˇ', meaning: '形容一個地方暗藏著許多還沒顯露才華的優秀人才。' },
    { idiom: '翻山越嶺', zhuyin: 'ㄈㄢ ㄕㄢ ㄩㄝˋ ㄌㄧㄥˇ', meaning: '翻過一座又一座高山與山嶺，形容路途遙遠艱辛。' },
    { idiom: '難能可貴', zhuyin: 'ㄋㄢˊ ㄋㄥˊ ㄎㄜˇ ㄍㄨㄟˋ', meaning: '很不容易做到，所以非常值得珍視與讚賞。' },
    { idiom: '鶴立雞群', zhuyin: 'ㄏㄜˋ ㄌㄧˋ ㄐㄧ ㄑㄩㄣˊ', meaning: '像白鶴站在雞群中一樣高挑出眾，比喻才能出類拔萃。' },
    { idiom: '驚天動地', zhuyin: 'ㄐㄧㄥ ㄊㄧㄢ ㄉㄨㄥˋ ㄉㄧˋ', meaning: '形容聲音極大或舉動極為震撼人心。' },
    { idiom: '喜氣洋洋', zhuyin: 'ㄒㄧˇ ㄑㄧˋ ㄧㄤˊ ㄧㄤˊ', meaning: '充滿歡喜快樂的氣氛。' },
    { idiom: '名列前茅', zhuyin: 'ㄇㄧㄥˊ ㄌㄧㄝˋ ㄑㄧㄢˊ ㄇㄠˊ', meaning: '成績或表現十分優異，排在最前面幾名。' },
    { idiom: '一塵不染', zhuyin: 'ㄧˋ ㄔㄣˊ ㄅㄨˋ ㄖㄢˇ', meaning: '非常乾淨整潔，一點灰塵也沒有。' },
    { idiom: '十全十美', zhuyin: 'ㄕˊ ㄑㄩㄢˊ ㄕˊ ㄇㄟˇ', meaning: '各個方面都非常圓滿完美，沒有缺點。' },
    { idiom: '九牛一毛', zhuyin: 'ㄐㄧㄡˇ ㄋㄧㄡˊ ㄧˋ ㄇㄠˊ', meaning: '就像九頭牛身上的其中一根毛，比喻在龐大數量中極其微小的一小部分。' },
    { idiom: '八面玲瓏', zhuyin: 'ㄅㄚ ㄇㄧㄢˋ ㄌㄧㄥˊ ㄌㄨㄥˊ', meaning: '為人處事圓融體貼，各方面都照顧周到。' },
    { idiom: '七手八腳', zhuyin: 'ㄑㄧ ㄕㄡˇ ㄅㄚ ㄐㄧㄠˇ', meaning: '形容好幾個人一起慌忙動手做事的熱鬧樣子。' },
    { idiom: '四海為家', zhuyin: 'ㄙˋ ㄏㄞˇ ㄨㄟˊ ㄐㄧㄚ', meaning: '走遍各地都能安心生活，把整個天下都當成家。' },
    { idiom: '表裡如一', zhuyin: 'ㄅㄧㄠˇ ㄌㄧˇ ㄖㄨˊ ㄧ', meaning: '外在表現和內心想法完全一致，為人真誠不虛偽。' },
    { idiom: '讀書破萬卷', zhuyin: 'ㄉㄨˊ ㄕㄨ ㄆㄛˋ ㄨㄢˋ ㄐㄩㄢˋ', meaning: '博覽群書、讀過非常多書，學問十分淵博。' },
    { idiom: '水乳交融', zhuyin: 'ㄕㄨㄟˇ ㄖㄨˇ ㄐㄧㄠ ㄖㄨㄥˊ', meaning: '像水和牛奶融在一起分不開，比喻相處得極為融洽。' },
    { idiom: '口若懸河', zhuyin: 'ㄎㄡˇ ㄖㄨㄛˋ ㄒㄩㄢˊ ㄏㄜˊ', meaning: '說話流利滔滔不絕，就像從高處奔流而下的河水。' },
    { idiom: '耳目一新', zhuyin: 'ㄦˇ ㄇㄨˋ ㄧˋ ㄒㄧㄣ', meaning: '聽到的、看到的都讓人覺得特別新鮮愉快。' },
    { idiom: '門庭若市', zhuyin: 'ㄇㄣˊ ㄊㄧㄥˊ ㄖㄨㄛˋ ㄕˋ', meaning: '家門口前熱鬧得像市場一樣，形容來訪的客人非常多。' },
    { idiom: '力爭上游', zhuyin: 'ㄌㄧˋ ㄓㄥ ㄕㄤˋ ㄧㄡˊ', meaning: '比喻努力向上進取，不甘心落後於別人。' },
    { idiom: '立竿見影', zhuyin: 'ㄌㄧˋ ㄍㄢ ㄐㄧㄢˋ ㄧㄥˇ', meaning: '竹竿一立起來立刻看見影子，比喻做事馬上看到效果。' },
    { idiom: '刻不容緩', zhuyin: 'ㄎㄜˋ ㄅㄨˋ ㄖㄨㄥˊ ㄏㄨㄢˇ', meaning: '時間非常緊迫，一分一秒都不能拖延。' },
    { idiom: '問心無愧', zhuyin: 'ㄨㄣˋ ㄒㄧㄣ ㄨˊ ㄎㄨㄟˋ', meaning: '對得起自己的良心，坦坦蕩蕩毫無愧疚。' },
    { idiom: '馬到成功', zhuyin: 'ㄇㄚˇ ㄉㄠˋ ㄔㄥˊ ㄍㄨㄥ', meaning: '戰馬一到戰場就取得勝利，祝賀做事一開始就立刻成功。' },
    { idiom: '實至名歸', zhuyin: 'ㄕˊ ㄓˋ ㄇㄧㄥˊ ㄍㄨㄟ', meaning: '有真本事、立下真正功勞後，自然獲得大家的讚賞和榮譽。' },
    { idiom: '山窮水盡', zhuyin: 'ㄕㄢ ㄑㄩㄥˊ ㄕㄨㄟˇ ㄐㄧㄣˋ', meaning: '走到山和水都盡頭的地方，比喻陷入無路可走的絕境。' },
    { idiom: '心曠神怡', zhuyin: 'ㄒㄧㄣ ㄎㄨㄤˋ ㄕㄣˊ ㄧˊ', meaning: '心境開闊、精神舒暢愉快。' },
    { idiom: '不可多得', zhuyin: 'ㄅㄨˋ ㄎㄜˇ ㄉㄨㄛ ㄉㄜˊ', meaning: '十分稀有珍貴，很難輕易找到。' },
    { idiom: '和顏悅色', zhuyin: 'ㄏㄜˊ ㄧㄢˊ ㄩㄝˋ ㄙㄜˋ', meaning: '臉上帶著溫和友善、微笑親切的神情。' },
    { idiom: '和氣生財', zhuyin: 'ㄏㄜˊ ㄑㄧˋ ㄕㄥ ㄘㄞˊ', meaning: '對人和氣親切，合作順利自然容易帶來好運和收穫。' },
    { idiom: '多才多藝', zhuyin: 'ㄉㄨㄛ ㄘㄞˊ ㄉㄨㄛ ㄧˋ', meaning: '具備許多種才華與技能，樣樣精通。' },
    { idiom: '大開眼界', zhuyin: 'ㄉㄚˋ ㄎㄞ ㄧㄢˇ ㄐㄧㄝˋ', meaning: '看到平常很少見到的事物，大大增加了眼力與見識。' },
    { idiom: '金玉滿堂', zhuyin: 'ㄐㄧㄣ ㄩˋ ㄇㄢˇ ㄊㄤˊ', meaning: '形容屋內珍寶財富非常豐富，也祝賀福氣滿滿。' },
    { idiom: '滿載而歸', zhuyin: 'ㄇㄢˇ ㄗㄞˋ ㄦˊ ㄍㄨㄟ', meaning: '車船裝得滿滿地回來，比喻收穫非常豐富滿意。' },
    { idiom: '空前絕後', zhuyin: 'ㄎㄨㄥ ㄑㄧㄢˊ ㄐㄩㄝˊ ㄏㄡˋ', meaning: '以前從沒有過，以後也很難再出現，形容特別出色難得。' },
    { idiom: '通情達理', zhuyin: 'ㄊㄨㄥ ㄑㄧㄥˊ ㄉㄚˊ ㄌㄧˇ', meaning: '說話做事很講道理，又懂得體諒別人的心情。' },
    { idiom: '細水長流', zhuyin: 'ㄒㄧˋ ㄕㄨㄟˇ ㄔㄤˊ ㄌㄧㄡˊ', meaning: '像細細的流水一樣源源不斷，比喻有節制、長久持續地努力或節省。' },
    { idiom: '淡泊明志', zhuyin: 'ㄉㄢˋ ㄅㄛˊ ㄇㄧㄥˊ ㄓˋ', meaning: '不追求名利享受，專心培養高尚純潔的志向。' },
    { idiom: '熱血沸騰', zhuyin: 'ㄖㄜˋ ㄒㄩㄝˋ ㄈㄟˋ ㄊㄥˊ', meaning: '內心非常激動振奮、充滿幹勁與正義感。' },
    { idiom: '浴火重生', zhuyin: 'ㄩˋ ㄏㄨㄛˇ ㄔㄨㄥˊ ㄕㄥ', meaning: '經歷烈火考驗後重新獲得生命，比喻克服困難後變得更堅強。' },
    { idiom: '蒸蒸日上', zhuyin: 'ㄓㄥ ㄓㄥ ㄖˋ ㄕㄤˋ', meaning: '形容事業或學業一天比一天更加進步興旺。' },
    { idiom: '名正言順', zhuyin: 'ㄇㄧㄥˊ ㄓㄥˋ ㄧㄢˊ ㄕㄨㄣˋ', meaning: '理由正當合理，做起事來坦坦蕩蕩。' },
    { idiom: '念念不忘', zhuyin: 'ㄋㄧㄢˋ ㄋㄧㄢˋ ㄅㄨˋ ㄨㄤˋ', meaning: '心裡一直記掛著，時刻都忘不了。' },
    { idiom: '身強體壯', zhuyin: 'ㄕㄣ ㄑㄧㄤˊ ㄊㄧˇ ㄓㄨㄤˋ', meaning: '身體非常強壯健康、充滿活力。' },
    { idiom: '只爭朝夕', zhuyin: 'ㄓˇ ㄓㄥ ㄓㄠ ㄒㄧ', meaning: '珍惜每一個早晨和傍晚，抓緊時間用心努力。' },
    { idiom: '隻字片語', zhuyin: 'ㄓ ㄗˋ ㄆㄧㄢˋ ㄩˇ', meaning: '零零碎碎、簡短的幾個字句。' },
    { idiom: '顛倒是非', zhuyin: 'ㄉㄧㄢ ㄉㄠˇ ㄕˋ ㄈㄟ', meaning: '把對的事情說成錯的，把錯的說成對的，故意混淆是非。' },
    { idiom: '對牛彈琴', zhuyin: 'ㄉㄨㄟˋ ㄋㄧㄡˊ ㄊㄢˊ ㄑㄧㄣˊ', meaning: '對著聽不懂的人講深奧的道理，白費力氣。' },
    { idiom: '高高在上', zhuyin: 'ㄍㄠ ㄍㄠ ㄗㄞˋ ㄕㄤˋ', meaning: '形容位置很高，或態度驕傲不肯靠近大家。' },
    { idiom: '老馬識途', zhuyin: 'ㄌㄠˇ ㄇㄚˇ ㄕˊ ㄊㄨˊ', meaning: '老馬認識回家的路，比喻經驗豐富的前輩能帶領大家找對方向。' },
    { idiom: '師出有名', zhuyin: 'ㄕ ㄔㄨ ㄧㄡˇ ㄇㄧㄥˊ', meaning: '做事有正當充分的理由，不是無緣無故行動。' },
    { idiom: '新陳代謝', zhuyin: 'ㄒㄧㄣ ㄔㄣˊ ㄉㄞˋ ㄒㄧㄝˋ', meaning: '舊的事物逐漸過去，新的、更有活力的事物不斷誕生接替。' },
    { idiom: '始終如一', zhuyin: 'ㄕˇ ㄓㄨㄥ ㄖㄨˊ ㄧ', meaning: '從開始到最後態度始終保持一致，非常堅持可靠。' },
    { idiom: '緊緊相依', zhuyin: 'ㄐㄧㄣˇ ㄐㄧㄣˇ ㄒㄧㄤ ㄧ', meaning: '彼此靠得很近、互相扶持不分離。' },
    { idiom: '知恩圖報', zhuyin: 'ㄓ ㄣ ㄊㄨˊ ㄅㄠˋ', meaning: '記得別人的恩情，並想辦法回報感謝。' },
    { idiom: '道高一尺', zhuyin: 'ㄉㄠˋ ㄍㄠ ㄧˋ ㄔˇ', meaning: '正氣與修養只要提升一分，邪氣就不敢輕易靠近。' },
    { idiom: '消聲匿跡', zhuyin: 'ㄒㄧㄠ ㄕㄥ ㄋㄧˋ ㄐㄧ', meaning: '不再發出聲音也不再露面，形容完全隱藏不見了。' },
    { idiom: '失而復得', zhuyin: 'ㄕ ㄦˊ ㄈㄨˋ ㄉㄜˊ', meaning: '遺失不見的珍貴東西後來又重新找回來了。' },
    { idiom: '掛一漏萬', zhuyin: 'ㄍㄨㄚˋ ㄧ ㄌㄡˋ ㄨㄢˋ', meaning: '只舉出一兩個例子，遺漏的還有很多，常作自謙用語。' },
    { idiom: '國泰民安', zhuyin: 'ㄍㄨㄛˊ ㄊㄞˋ ㄇㄧㄣˊ ㄢ', meaning: '國家太平興盛，人民安居樂業、幸福生活。' },
    { idiom: '皆大歡喜', zhuyin: 'ㄐㄧㄝ ㄉㄚˊ ㄏㄨㄢ ㄒㄧˇ', meaning: '每一位的願望都得到滿足，大家都開心滿意。' },
    { idiom: '穿針引線', zhuyin: 'ㄔㄨㄢ ㄓㄣ ㄧㄣˇ ㄒㄧㄢˋ', meaning: '從中幫忙聯絡促成美好的合作。' },
    { idiom: '點石成金', zhuyin: 'ㄉㄧㄢˇ ㄕˊ ㄔㄥˊ ㄐㄧㄣ', meaning: '傳說用手指一碰石頭就變成黃金，比喻把普通的作品修改得極為精彩。' },
    { idiom: '改過自新', zhuyin: 'ㄍㄞˇ ㄍㄨㄛˋ ㄗˋ ㄒㄧㄣ', meaning: '改正以前的錯誤，重新做一個更好的人。' },
    { idiom: '領異標新', zhuyin: 'ㄌㄧㄥˇ ㄧˋ ㄅㄧㄠ ㄒㄧㄣ', meaning: '提出特別有創意、與眾不同的好想法。' },
    { idiom: '越戰越勇', zhuyin: 'ㄩㄝˋ ㄓㄢˋ ㄩㄝˋ ㄩㄥˇ', meaning: '經歷越多次考驗，反而變得更勇敢堅強。' },
    { idiom: '設身處地', zhuyin: 'ㄕㄜˋ ㄕㄣ ㄔㄨˇ ㄉㄧˋ', meaning: '站在別人的立場替對方著想體諒。' },
    { idiom: '千方百計', zhuyin: 'ㄑㄧㄢ ㄈㄤ ㄅㄞˇ ㄐㄧˋ', meaning: '想盡各種不同的辦法與策略。' },
    { idiom: '發憤圖強', zhuyin: 'ㄈㄚ ㄈㄣˋ ㄊㄨˊ ㄑㄧㄤˊ', meaning: '下定決心振作起來，努力讓自己變得更強更好。' },
    { idiom: '取法乎上', zhuyin: 'ㄑㄩˇ ㄈㄚˇ ㄏㄨ ㄕㄤˋ', meaning: '訂立高標準作為學習榜樣，才會有最好的表現。' },
    { idiom: '不分彼此', zhuyin: 'ㄅㄨˋ ㄈㄣ ㄅㄧˇ ㄘˇ', meaning: '大家感情親近得像一家人，不分你的我的。' },
    { idiom: '享受當下', zhuyin: 'ㄒㄧㄤˇ ㄕㄡˋ ㄉㄤ ㄒㄧㄚˋ', meaning: '用心感受並珍惜眼前的美好時光。' },
    { idiom: '聞風而動', zhuyin: 'ㄨㄣˊ ㄈㄥ ㄦˊ ㄉㄨㄥˋ', meaning: '一聽到消息就立刻迅速採取行動。' },
    { idiom: '有聲有色', zhuyin: 'ㄧㄡˇ ㄕㄥ ㄧㄡˇ ㄙㄜˋ', meaning: '形容故事講得或事情辦得生動又精彩。' },
    { idiom: '兩小無猜', zhuyin: 'ㄌㄧㄤˇ ㄒㄧㄠˇ ㄨˊ ㄘㄞ', meaning: '年幼的好朋友之間天真純潔、毫無猜忌地一起玩耍。' },
    { idiom: '井底之蛙', zhuyin: 'ㄐㄧㄥˇ ㄉㄧˇ ㄓ ㄨㄚ', meaning: '比喻見識狹窄、眼界不夠開闊。' },
    { idiom: '不辭而別', zhuyin: 'ㄅㄨˋ ㄘˊ ㄦˊ ㄅㄧㄝˊ', meaning: '沒有跟大家道別就悄悄離開了。' },
    { idiom: '近朱者赤', zhuyin: 'ㄐㄧㄣˋ ㄓㄨ ㄓㄜˇ ㄔˋ', meaning: '靠近好朋友或好環境，自己也會跟著變優秀。' },
    { idiom: '瓜田李下', zhuyin: 'ㄍㄨㄚ ㄊㄧㄢˊ ㄌㄧˇ ㄒㄧㄚˋ', meaning: '比喻容易引起誤會的場合，做事要懂得避嫌小心。' },
    { idiom: '光陰似箭', zhuyin: 'ㄍㄨㄤ ㄧㄣ ㄙˋ ㄐㄧㄢˋ', meaning: '時間像射出去的箭一樣飛快流逝。' },
    { idiom: '印證於心', zhuyin: 'ㄧㄣˋ ㄓㄥˋ ㄩˊ ㄒㄧㄣ', meaning: '把學到的知識放在心裡仔細驗證體會。' },
    { idiom: '海納百川', zhuyin: 'ㄏㄞˇ ㄋㄚˋ ㄅㄞˇ ㄔㄨㄢ', meaning: '大海能容納所有河流的水，比喻心胸寬廣、懂得接納不同意見。' },
    { idiom: '無邊無際', zhuyin: 'ㄨˊ ㄅㄧㄢ ㄨˊ ㄐㄧˋ', meaning: '非常廣闊，一眼望過去看不到盡頭。' },
    { idiom: '進退兩難', zhuyin: 'ㄐㄧㄣˋ ㄊㄨㄟˋ ㄌㄧㄤˇ ㄋㄢˊ', meaning: '前進也不容易、退後也不方便，處在難以決定的情況。' },
    { idiom: '遠走高飛', zhuyin: 'ㄩㄢˇ ㄗㄡˇ ㄍㄠ ㄈㄟ', meaning: '飛到很遠很高的寬廣天空，追尋自由與新生活。' },
    { idiom: '愛屋及烏', zhuyin: 'ㄞˋ ㄨ ㄐㄧˊ ㄨ', meaning: '因為喜愛一個人，連帶喜愛與他相關的一切。' },
    { idiom: '引人注目', zhuyin: 'ㄧㄣˇ ㄖㄣˊ ㄓㄨˋ ㄇㄨˋ', meaning: '非常顯眼特別，吸引大家都看過來。' },
    { idiom: '朝朝暮暮', zhuyin: 'ㄓㄠ ㄓㄠ ㄇㄨˋ ㄇㄨˋ', meaning: '從早晨到傍晚，指每一天每一個時刻。' },
    { idiom: '留連忘返', zhuyin: 'ㄌㄧㄡˊ ㄌㄧㄢˊ ㄨㄤˋ ㄈㄢˇ', meaning: '風景或活動太美好有趣，讓人玩到捨不得回家。' },
    { idiom: '花枝招展', zhuyin: 'ㄏㄨㄚ ㄓ ㄓㄠ ㄓㄢˇ', meaning: '形容花朵或人打扮得漂亮鮮豔、充滿朝氣。' },
    { idiom: '明月當空', zhuyin: 'ㄇㄧㄥˊ ㄩㄝˋ ㄉㄤ ㄎㄨㄥ', meaning: '皎潔明亮的月亮高高掛在夜空中。' },
    { idiom: '春風化雨', zhuyin: 'ㄔㄨㄣ ㄈㄥ ㄏㄨㄚˋ ㄩˇ', meaning: '像春天的微風與細雨滋潤萬物，比喻老師悉心教導學生。' },
    { idiom: '雲散風輕', zhuyin: 'ㄩㄣˊ ㄙㄢˋ ㄈㄥ ㄑㄧㄥ', meaning: '烏雲消散、微風輕拂，心情也隨之開朗輕鬆。' },
    { idiom: '竹馬之交', zhuyin: 'ㄓㄨˊ ㄇㄚˇ ㄓ ㄐㄧㄠ', meaning: '從小一起玩耍長大的好朋友。' },
    { idiom: '青出於藍', zhuyin: 'ㄑㄧㄥ ㄔㄨ ㄩˊ ㄌㄢˊ', meaning: '學生經過努力學習後，成就超越了原本的老師。' },
    { idiom: '頭頭是道', zhuyin: 'ㄊㄡˊ ㄊㄡˊ ㄕˋ ㄉㄠˋ', meaning: '說話或說明事情條理非常清楚，讓人聽得明白有道理。' },
    { idiom: '細水長流', zhuyin: 'ㄒㄧˋ ㄕㄨㄟˇ ㄔㄤˊ ㄌㄧㄡˊ', meaning: '有計畫地慢慢積累與堅持，長長久久不間斷。' },
    { idiom: '旁徵博引', zhuyin: 'ㄆㄤˊ ㄓㄥ ㄅㄛˊ ㄧㄣˇ', meaning: '寫作或說話時引用許多豐富有趣的例子來說明。' },
    { idiom: '一顆紅心', zhuyin: 'ㄧˋ ㄎㄜ ㄏㄨㄥˊ ㄒㄧㄣ', meaning: '充滿善良與熱誠的真心。' },
    { idiom: '聚沙成塔', zhuyin: 'ㄐㄩˋ ㄕㄚ ㄔㄥˊ ㄊㄚˇ', meaning: '一粒一粒細沙累積久了也能堆成高塔，比喻每天累積小努力就能成功。' },
    { idiom: '成功在望', zhuyin: 'ㄔㄥˊ ㄍㄨㄥ ㄗㄞˋ ㄨㄤˋ', meaning: '距離達成目標只差最後一步，很快就能成功了。' },
    { idiom: '眼見為憑', zhuyin: 'ㄧㄢˇ ㄐㄧㄢˋ ㄨㄟˊ ㄆㄧㄥˊ', meaning: '親眼看見才是真實可靠的證據。' },
    { idiom: '心心相印', zhuyin: 'ㄒㄧㄣ ㄒㄧㄣ ㄒㄧㄤ ㄧㄣˋ', meaning: '彼此不用多說，心意與默契完全相通。' },
    { idiom: '未雨綢繆', zhuyin: 'ㄨㄟˋ ㄩˇ ㄔㄡˊ ㄇㄡˊ', meaning: '事情還沒發生前就先做好準備與預防。' },
    { idiom: '以身作則', zhuyin: 'ㄧˇ ㄕㄣ ㄗㄨㄛˋ ㄗㄜˊ', meaning: '用自己的實際好行為作榜樣，帶動大家學習。' },
    { idiom: '不進則退', zhuyin: 'ㄅㄨˋ ㄐㄧㄣˋ ㄗㄜˊ ㄊㄨㄟˋ', meaning: '學習或做事不往前進步，就會往後退步，提醒要持續努力。' },
    { idiom: '欲速則不達', zhuyin: 'ㄩˋ ㄙㄨˋ ㄗㄜˊ ㄅㄨˋ ㄉㄚˊ', meaning: '做事情太急著求快、反而容易出錯或達不到目標。' },
    { idiom: '窮則思變', zhuyin: 'ㄑㄩㄥˊ ㄗㄜˊ ㄙ ㄅㄧㄢˋ', meaning: '遇到困難走不下去時，就要動腦想辦法改變方法、突破難關。' },
    { idiom: '不平則鳴', zhuyin: 'ㄅㄨˋ ㄆㄧㄥˊ ㄗㄜˊ ㄇㄧㄥˊ', meaning: '遇到不公平的事情時，就會勇敢發聲申訴、追求公道。' },
    { idiom: '聞過則喜', zhuyin: 'ㄨㄣˊ ㄍㄨㄛˋ ㄗㄜˊ ㄒㄧˇ', meaning: '聽到別人指出自己的缺點或過錯時感到高興，虛心改進。' },
    { idiom: '繩之以法', zhuyin: 'ㄕㄥˊ ㄓ ㄧˇ ㄈㄚˇ', meaning: '依照國家的法律來約束、處罰做壞事的人。' },
    { idiom: '繩鋸木斷', zhuyin: 'ㄕㄥˊ ㄐㄩˋ ㄇㄨˋ ㄉㄨㄢˋ', meaning: '用細繩不停摩擦也能把堅硬的木頭鋸斷，比喻只要持之以恆就會成功。' },
    { idiom: '赤繩繫足', zhuyin: 'ㄔˋ ㄕㄥˊ ㄒㄧˋ ㄗㄨˊ', meaning: '傳說月下老人用紅繩牽起美好緣分，也常用在古典故事裡。' },
    { idiom: '結繩記事', zhuyin: 'ㄐㄧㄝˊ ㄕㄥˊ ㄐㄧˋ ㄕˋ', meaning: '古代還沒有發明文字前，人們在繩子上打結來記錄重要事情。' },
    { idiom: '兄弟姐妹', zhuyin: 'ㄒㄩㄥ ㄉㄧˋ ㄐㄧㄝˇ ㄇㄟˋ', meaning: '同一個家庭裡互相照顧、一起長大的手足親人。' }
  ];

  const moedictCache = new Map();
  let idiomIndexCache = null;
  let moeExternalIndex = null;
  let moeExternalPromise = null;

  const INAPPROPRIATE_LOW_GRADE_IDIOMS = new Set([
    '兩頭做大', '不安於室', '敗化傷風', '得錢賣放', '買上告下', '燈紅酒綠',
    '主情造意', '堆花燒酒', '不服燒埋', '做我不著', '偷偷伴伴', '伴食中書',
    '白色人種', '押解罪犯', '蘇三起解'
  ]);
  let oreWordMeaningsCache = null;
  let oreWordMeaningsPromise = null;

  function loadLocalOreWordMeanings() {
    if (oreWordMeaningsCache) return Promise.resolve(oreWordMeaningsCache);
    if (oreWordMeaningsPromise) return oreWordMeaningsPromise;
    if (typeof fetch !== 'function') return Promise.resolve({});
    oreWordMeaningsPromise = fetch('./data/ore-word-meanings.json?v=124')
      .then((r) => (r.ok ? r.json() : {}))
      .then((json) => {
        oreWordMeaningsCache = (json && typeof json === 'object') ? json : {};
        if (uiState && uiState.isOpen) {
          renderModalContent();
        }
        return oreWordMeaningsCache;
      })
      .catch(() => ({}));
    return oreWordMeaningsPromise;
  }

  function lookupLocalWordMeaning(word) {
    const k = String(word || '').trim();
    if (!k) return '';
    if (CURATED_WORD_MEANINGS[k]) return CURATED_WORD_MEANINGS[k];
    if (oreWordMeaningsCache && oreWordMeaningsCache[k]) return oreWordMeaningsCache[k];
    if (typeof window.lookupOptionMeaning === 'function') {
      const hit = window.lookupOptionMeaning(k);
      if (hit && hit.meaning) return hit.meaning;
    }
    if (window.MoeIdiomDict && typeof window.MoeIdiomDict.getEntry === 'function') {
      const mEntry = window.MoeIdiomDict.getEntry(k);
      if (mEntry && (mEntry.u || mEntry.d)) return mEntry.u || mEntry.d;
    }
    return '';
  }

  function lookupLocalIdiomInfo(idiomText) {
    const k = String(idiomText || '').trim();
    if (!k) return null;
    if (window.MoeIdiomDict && typeof window.MoeIdiomDict.getEntry === 'function') {
      const mEntry = window.MoeIdiomDict.getEntry(k);
      if (mEntry && (mEntry.u || mEntry.d)) {
        return { meaning: mEntry.u || mEntry.d, zhuyin: mEntry.z || '' };
      }
    }
    if (typeof window.lookupOptionMeaning === 'function') {
      const hit = window.lookupOptionMeaning(k);
      if (hit && hit.meaning) return { meaning: hit.meaning, zhuyin: hit.zhuyin || '' };
    }
    if (oreWordMeaningsCache && oreWordMeaningsCache[k]) {
      return { meaning: oreWordMeaningsCache[k], zhuyin: '' };
    }
    return null;
  }

  function loadMoeExternalIndex() {
    loadLocalOreWordMeanings();
    if (window.MoeIdiomDict && typeof window.MoeIdiomDict.loadMain === 'function') {
      window.MoeIdiomDict.loadMain().catch(() => {});
    }
    if (moeExternalIndex) return Promise.resolve(moeExternalIndex);
    if (moeExternalPromise) return moeExternalPromise;
    if (typeof fetch !== 'function') return Promise.resolve(null);
    moeExternalPromise = fetch('./data/moe-idiom-index.json?v=72')
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (json && (json.idioms || json.words)) {
          moeExternalIndex = json;
          idiomIndexCache = null;
          if (uiState && uiState.isOpen) {
            renderModalContent();
          }
        }
        return moeExternalIndex;
      })
      .catch(() => null);
    return moeExternalPromise;
  }

  const UNSAFE_RELATED_RE = /(妓院|青樓|賣淫|嫖妓|嫖客|性交|生殖器|子宮頸炎|淫亂|春宮|情色|性侵|強姦|猥褻|偷期暗會|紅粉青樓|宿娼|狎妓)/;

  function buildIdiomIndex() {
    if (idiomIndexCache) return idiomIndexCache;
    const map = new Map();
    const pushItem = (ch, item) => {
      if (!ch || !item || !item.idiom) return;
      if (UNSAFE_RELATED_RE.test(item.idiom) || UNSAFE_RELATED_RE.test(item.meaning || '')) return;
      if (!map.has(ch)) map.set(ch, []);
      const list = map.get(ch);
      if (!list.some((x) => x.idiom === item.idiom)) {
        list.push(item);
      }
    };

    // Index ELEMENTARY_IDIOM_BANK first (highest-quality zhuyin + kid-friendly meanings)
    ELEMENTARY_IDIOM_BANK.forEach((it) => {
      if (!it || !it.idiom) return;
      Array.from(it.idiom).forEach((c) => {
        if (/[\u4E00-\u9FFF]/.test(c)) pushItem(c, it);
      });
    });

    // Index existing IDIOM_DATA (if loaded)
    if (window.IDIOM_DATA && typeof window.IDIOM_DATA === 'object') {
      Object.values(window.IDIOM_DATA).forEach((arr) => {
        if (!Array.isArray(arr)) return;
        arr.forEach((it) => {
          if (!it || !it.idiom || it.idiom === '爭先搶後') return;
          const obj = {
            idiom: it.idiom,
            zhuyin: it.zhuyin || '',
            meaning: it.meaning || it.origin || ''
          };
          if (it.char) pushItem(it.char, obj);
          Array.from(it.idiom).forEach((c) => {
            if (/[\u4E00-\u9FFF]/.test(c)) pushItem(c, obj);
          });
        });
      });
    }

    // Index downloaded Taiwan MOE external idiom bank (fills up to 3 idioms per char)
    if (moeExternalIndex && moeExternalIndex.idioms && typeof moeExternalIndex.idioms === 'object') {
      Object.entries(moeExternalIndex.idioms).forEach(([ch, arr]) => {
        if (!Array.isArray(arr)) return;
        arr.forEach((idiomText) => {
          if (!idiomText || idiomText === '爭先搶後') return;
          pushItem(ch, { idiom: idiomText, zhuyin: '', meaning: '' });
        });
      });
    }

    idiomIndexCache = map;
    return map;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderRichText(text, targetChar, useRuby) {
    const raw = String(text || '');
    if (!raw) return '';
    if (useRuby && window.ZhuyinRuby && typeof window.ZhuyinRuby.renderHtml === 'function') {
      return window.ZhuyinRuby.renderHtml(raw, {
        highlightChar: targetChar || '',
        skipInlineZhuyin: true
      });
    }
    if (!targetChar) return escapeHtml(raw);
    const parts = raw.split(targetChar);
    return parts.map((p) => escapeHtml(p)).join(`<span class="vocab-red-hl">${escapeHtml(targetChar)}</span>`);
  }

  function cleanMoedictDef(defStr) {
    return String(defStr || '')
      .replace(/\s+/g, ' ')
      .replace(/（[^）]*見「[^」]+」[^）]*）/g, '')
      .trim();
  }

  async function fetchMoedictMeaning(term) {
    const key = String(term || '').trim();
    if (!key) return null;
    if (moedictCache.has(key)) return moedictCache.get(key);
    try {
      const storageKey = `hf_moe_def_v57_${key}`;
      const cached = sessionStorage.getItem(storageKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        moedictCache.set(key, parsed);
        return parsed;
      }
    } catch (_) {}

    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return null;
    }

    try {
      const url = `https://www.moedict.tw/uni/${encodeURIComponent(key)}`;
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) return null;
      const data = await res.json();
      const hets = Array.isArray(data && data.heteronyms) ? data.heteronyms : [];
      const defs = hets[0] && Array.isArray(hets[0].definitions) ? hets[0].definitions : [];
      if (defs.length === 0) return null;
      const best = defs.find((d) => d && d.def && !/^同「/.test(d.def)) || defs[0];
      const cleanedDef = cleanMoedictDef(best.def || '');
      // Google Play Families Policy guard: filter adult-only supplemental dictionary definitions
      const UNSAFE_FAMILY_RE = /(妓院|青樓|賣淫|嫖妓|嫖客|性交|生殖器|子宮頸炎|淫亂|春宮|情色|性侵|強姦|猥褻|偷期暗會|紅粉青樓|宿娼|狎妓)/;
      if (UNSAFE_FAMILY_RE.test(key) || UNSAFE_FAMILY_RE.test(cleanedDef)) {
        return null;
      }
      const out = {
        def: cleanedDef,
        bopomofo: (hets[0] && hets[0].bopomofo) || ''
      };
      moedictCache.set(key, out);
      try {
        sessionStorage.setItem(`hf_moe_def_v57_${key}`, JSON.stringify(out));
      } catch (_) {}
      return out;
    } catch (_) {
      return null;
    }
  }

  function resolveCharDetail(charObj, gradeMeta) {
    const ch = String((charObj && charObj.char) || '');
    const word = String((charObj && charObj.word) || '').trim();
    const curated = CURATED_CHAR_ENTRIES[ch] || null;
    const isZy = Boolean(charObj && charObj.isZhuyin);

    if (isZy) {
      return {
        char: ch,
        zhuyin: ch,
        radical: '注音符號',
        strokes: charObj.strokes || 1,
        word: word || ch,
        extraWords: [],
        wordMeaning: CURATED_WORD_MEANINGS[word] || `練習發音「${ch}」，對應生活常見詞語「${word || ch}」。`,
        idiom: word ? `ㄅㄆㄇ拼讀：${word}` : 'ㄅㄆㄇ基礎發音練習',
        idiomZhuyin: '',
        idiomNote: '（注音單元著重聲韻拚讀與生活詞彙連結）',
        idiomMeaning: `聽到「${ch}」的讀音時，可以聯想生活中的詞語「${word || ch}」，幫助記憶發音喔！`,
        needsAsyncWordLookup: false
      };
    }

    let wordMeaning = curated ? curated.wordMeaning : '';
    let needsAsyncWordLookup = false;
    const localMean = !wordMeaning && word ? lookupLocalWordMeaning(word) : '';
    if (!wordMeaning && word) {
      if (localMean) {
        wordMeaning = `【${word}】${localMean}`;
      } else {
        wordMeaning = `「${ch}」組成的常見詞語「${word}」（正比對國語辭典釋義…）。`;
        needsAsyncWordLookup = true;
      }
    }

    const extraWords = curated && Array.isArray(curated.extraWords) ? curated.extraWords : [];
    const idxMap = buildIdiomIndex();
    const gNum = gradeMeta ? Number(gradeMeta.gradeNum) : 2;
    const isSafeForGrade = (phrase) => {
      if (!phrase || INAPPROPRIATE_LOW_GRADE_IDIOMS.has(phrase)) return false;
      if (gNum <= 2 && moeExternalIndex && moeExternalIndex.idioms && Array.isArray(moeExternalIndex.idioms[ch])) {
        const isFromExtOnly = moeExternalIndex.idioms[ch].includes(phrase)
          && !ELEMENTARY_IDIOM_BANK.some((e) => e.idiom === phrase);
        if (isFromExtOnly && !(window.MoeIdiomDict && typeof window.MoeIdiomDict.getEntry === 'function' && window.MoeIdiomDict.getEntry(phrase))) {
          return false;
        }
      }
      return true;
    };

    const idioms = [];
    const pushUniqueIdiom = (item) => {
      if (!item || !item.idiom || item.idiom === '爭先搶後' || !isSafeForGrade(item.idiom)) return;
      if (!idioms.some((x) => x.idiom === item.idiom) && idioms.length < 3) {
        const localInfo = !item.meaning ? lookupLocalIdiomInfo(item.idiom) : null;
        idioms.push({
          idiom: item.idiom,
          zhuyin: item.zhuyin || (localInfo && localInfo.zhuyin) || '',
          meaning: item.meaning || (localInfo && localInfo.meaning) || ''
        });
      }
    };

    if (curated && curated.idiom) {
      pushUniqueIdiom({
        idiom: curated.idiom,
        zhuyin: curated.idiomZhuyin || '',
        meaning: curated.idiomMeaning || ''
      });
    }
    const hits = idxMap.get(ch);
    if (Array.isArray(hits)) {
      hits.forEach((h) => pushUniqueIdiom(h));
    }

    const moeExtWords = (moeExternalIndex && moeExternalIndex.words && Array.isArray(moeExternalIndex.words[ch]))
      ? moeExternalIndex.words[ch].slice(0, 3)
      : [];
    const extWords = idioms.length === 0
      ? (moeExtWords.length > 0 ? moeExtWords : (extraWords.length > 0 ? extraWords.slice(0, 3) : (word && word !== ch ? [word] : [])))
      : [];

    const firstIdiom = idioms[0] || null;
    const idiom = firstIdiom ? firstIdiom.idiom : '';
    const idiomZhuyin = firstIdiom ? firstIdiom.zhuyin : '';
    const idiomMeaning = firstIdiom ? firstIdiom.meaning : '';
    const idiomNote = curated ? (curated.idiomNote || '') : '';
    if (!idiom && word) needsAsyncWordLookup = true;

    return {
      char: ch,
      zhuyin: charObj.zhuyin || (window.ZhuyinRuby ? window.ZhuyinRuby.getZhuyin(ch) : '') || '—',
      radical: charObj.radical || '—',
      strokes: charObj.strokes || '?',
      word: word || ch,
      extraWords,
      wordMeaning,
      idiom,
      idiomZhuyin,
      idiomNote,
      idiomMeaning,
      idioms,
      extWords,
      needsAsyncWordLookup,
      gradeNum: gradeMeta ? Number(gradeMeta.gradeNum) : 2
    };
  }

  // Modal UI state
  const uiState = {
    isOpen: false,
    lesson: null,
    lessons: [],
    grade: null,
    masteredSet: new Set(),
    masteredByLesson: {},
    lessonFilter: 'all', // 'all' | lessonId
    filter: 'all', // 'all' | 'unmastered' | 'mastered'
    useRuby: true,
    activeChar: '',
    renderToken: 0,
    bound: false
  };

  function getRefs() {
    return {
      modal: document.getElementById('modal-lesson-vocab'),
      title: document.getElementById('vocab-modal-title'),
      progress: document.getElementById('vocab-modal-progress'),
      btnClose: document.getElementById('btn-vocab-close'),
      btnRuby: document.getElementById('btn-vocab-ruby-toggle'),
      filterTabs: document.getElementById('vocab-filter-tabs'),
      charStrip: document.getElementById('vocab-char-strip'),
      cardList: document.getElementById('vocab-card-list')
    };
  }

  function syncRubyButton() {
    const refs = getRefs();
    if (!refs.btnRuby) return;
    refs.btnRuby.textContent = uiState.useRuby ? 'ㄅㄆㄇ 注音輔助：開' : 'ㄅㄆㄇ 注音輔助：關';
    refs.btnRuby.setAttribute('aria-pressed', uiState.useRuby ? 'true' : 'false');
    refs.btnRuby.classList.toggle('off', !uiState.useRuby);
  }

  function speakStudyCard(detail) {
    if (!window.FarmSound) return;
    window.FarmSound.unlockVoice();
    const parts = [
      `生字 ${detail.char}，注音 ${detail.zhuyin}，部首 ${detail.radical}。`,
      `造詞 ${detail.word}，${detail.wordMeaning.replace(/【[^】]+】/g, '')}`
    ];
    if (Array.isArray(detail.idioms) && detail.idioms.length > 0) {
      const spokenList = detail.idioms.slice(0, 3).map((it) => `${it.idiom}${it.meaning ? `，意思是：${it.meaning}` : ''}`);
      parts.push(`相關成語：${spokenList.join('；')}`);
    } else if (Array.isArray(detail.extWords) && detail.extWords.length > 0) {
      parts.push(`延伸造詞：${detail.extWords.join('、')}`);
    }
    window.FarmSound.speak(parts.join(' '), null, { userInitiated: true });
  }

  function formatLessonRangeTitle(lessonList, prefix) {
    if (!Array.isArray(lessonList) || lessonList.length === 0) return '';
    if (lessonList.length === 1) {
      const l = lessonList[0];
      return `📖 ${prefix}第 ${l.num} 課〈${l.title}〉生字詳解`;
    }
    const nums = lessonList.map((l) => Number(l.num)).sort((a, b) => a - b);
    let contiguous = true;
    for (let i = 1; i < nums.length; i += 1) {
      if (nums[i] !== nums[i - 1] + 1) { contiguous = false; break; }
    }
    const label = contiguous
      ? `第 ${nums[0]}～${nums[nums.length - 1]} 課`
      : `第 ${nums.join('、')} 課`;
    return `📖 ${prefix}${label} 生字詳解（共 ${lessonList.length} 課）`;
  }

  function isCharMasteredForItem(cObj) {
    if (!cObj || !cObj.char) return false;
    const lid = cObj._lessonId;
    if (lid && uiState.masteredByLesson && Array.isArray(uiState.masteredByLesson[lid])) {
      return uiState.masteredByLesson[lid].includes(cObj.char);
    }
    return uiState.masteredSet.has(cObj.char);
  }

  function renderModalContent() {
    const refs = getRefs();
    const lessonList = (Array.isArray(uiState.lessons) && uiState.lessons.length > 0)
      ? uiState.lessons
      : (uiState.lesson ? [uiState.lesson] : []);
    if (!refs.modal || lessonList.length === 0) return;

    const allChars = [];
    lessonList.forEach((les) => {
      (Array.isArray(les.characters) ? les.characters : []).forEach((cObj) => {
        allChars.push({
          ...cObj,
          _lessonId: les.id,
          _lessonNum: les.num,
          _lessonTitle: les.title
        });
      });
    });

    const filteredByLesson = (uiState.lessonFilter !== 'all' && lessonList.length > 1)
      ? allChars.filter((c) => c._lessonId === uiState.lessonFilter)
      : allChars;

    const total = filteredByLesson.length;
    const masteredCnt = filteredByLesson.filter((c) => isCharMasteredForItem(c)).length;
    const unmasteredCnt = Math.max(0, total - masteredCnt);

    if (refs.title) {
      const prefix = uiState.grade && uiState.grade.shortPrefix ? `${uiState.grade.shortPrefix}・` : '';
      refs.title.textContent = formatLessonRangeTitle(lessonList, prefix);
    }
    if (refs.progress) {
      refs.progress.textContent = `✅ 已熟練 ${masteredCnt} / ${total} 字`;
      refs.progress.classList.toggle('all-done', total > 0 && masteredCnt >= total);
    }

    syncRubyButton();

    // Multi-lesson filter bar (when 2+ lessons selected)
    let lessonBar = document.getElementById('vocab-lesson-tabs');
    if (lessonList.length > 1 && refs.filterTabs && refs.filterTabs.parentNode) {
      if (!lessonBar) {
        lessonBar = document.createElement('div');
        lessonBar.id = 'vocab-lesson-tabs';
        lessonBar.className = 'vocab-lesson-tabs';
        refs.filterTabs.parentNode.insertBefore(lessonBar, refs.filterTabs);
      }
      lessonBar.classList.remove('hidden');
      lessonBar.innerHTML = '';
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = `vocab-lesson-tab ${uiState.lessonFilter === 'all' ? 'active' : ''}`.trim();
      allBtn.textContent = `全部 (${lessonList.length}課・${allChars.length}字)`;
      allBtn.addEventListener('click', () => {
        if (window.FarmSound) window.FarmSound.strokeOk();
        uiState.lessonFilter = 'all';
        renderModalContent();
      });
      lessonBar.appendChild(allBtn);
      lessonList.forEach((les) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `vocab-lesson-tab ${uiState.lessonFilter === les.id ? 'active' : ''}`.trim();
        b.textContent = `第 ${les.num} 課 (${(les.characters || []).length})`;
        b.addEventListener('click', () => {
          if (window.FarmSound) window.FarmSound.strokeOk();
          uiState.lessonFilter = les.id;
          renderModalContent();
        });
        lessonBar.appendChild(b);
      });
    } else if (lessonBar) {
      lessonBar.classList.add('hidden');
      lessonBar.innerHTML = '';
    }

    if (refs.filterTabs) {
      refs.filterTabs.querySelectorAll('.vocab-filter-tab').forEach((btn) => {
        const f = btn.dataset.vocabFilter;
        btn.classList.toggle('active', f === uiState.filter);
        if (f === 'all') btn.textContent = `全部 (${total})`;
        else if (f === 'unmastered') btn.textContent = `未熟練 (${unmasteredCnt})`;
        else if (f === 'mastered') btn.textContent = `已熟練 (${masteredCnt})`;
      });
    }

    const chars = filteredByLesson;

    // Quick-jump character chips
    if (refs.charStrip) {
      refs.charStrip.innerHTML = '';
      chars.forEach((cObj, idx) => {
        const isDone = isCharMasteredForItem(cObj);
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `vocab-jump-chip ${isDone ? 'mastered' : 'unmastered'} ${uiState.activeChar === cObj.char ? 'active' : ''}`.trim();
        chip.textContent = `${cObj.char} ${isDone ? '✓' : ''}`.trim();
        chip.title = `第${cObj._lessonNum}課 ${cObj.char}（${cObj.word || ''}）`;
        chip.addEventListener('click', () => {
          if (window.FarmSound) window.FarmSound.strokeOk();
          uiState.activeChar = cObj.char;
          if (uiState.filter !== 'all') {
            uiState.filter = 'all';
            renderModalContent();
          }
          const cardEl = document.getElementById(`vocab-card-${idx}`);
          if (cardEl) {
            cardEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
            cardEl.classList.remove('pulse-focus');
            void cardEl.offsetWidth;
            cardEl.classList.add('pulse-focus');
          }
          if (refs.charStrip) {
            refs.charStrip.querySelectorAll('.vocab-jump-chip').forEach((b, bIdx) => {
              b.classList.toggle('active', bIdx === idx);
            });
          }
        });
        refs.charStrip.appendChild(chip);
      });
    }

    if (!refs.cardList) return;
    refs.cardList.innerHTML = '';
    uiState.renderToken += 1;
    const token = uiState.renderToken;

    const visibleItems = chars
      .map((cObj, idx) => ({ cObj, idx, isDone: isCharMasteredForItem(cObj) }))
      .filter((item) => {
        if (uiState.filter === 'unmastered') return !item.isDone;
        if (uiState.filter === 'mastered') return item.isDone;
        return true;
      });

    if (visibleItems.length === 0) {
      const emptyBox = document.createElement('div');
      emptyBox.className = 'vocab-empty-state';
      emptyBox.textContent = uiState.filter === 'unmastered'
        ? '🎉 太棒了！本課所有生字都已經全部熟練完成囉！'
        : '目前還沒有已熟練的生字，快去動物樂園寫筆順或挑戰聽考吧！';
      refs.cardList.appendChild(emptyBox);
      return;
    }

    visibleItems.forEach(({ cObj, idx, isDone }) => {
      const detail = resolveCharDetail(cObj, uiState.grade);
      const card = document.createElement('article');
      card.id = `vocab-card-${idx}`;
      card.className = `vocab-study-card ${isDone ? 'is-mastered' : 'is-unmastered'} ${uiState.activeChar === detail.char ? 'pulse-focus' : ''}`.trim();

      const extraPillsHtml = detail.extraWords.length > 0
        ? `<div class="vocab-extra-words">${detail.extraWords.map((w) => `<span class="vocab-extra-chip">${renderRichText(w, detail.char, uiState.useRuby)}</span>`).join('')}</div>`
        : '';

      const idiomNoteHtml = detail.idiomNote
        ? `<div class="vocab-idiom-note">${renderRichText(detail.idiomNote, detail.char, uiState.useRuby)}</div>`
        : '';

      let idiomSectionHtml = '';
      if (Array.isArray(detail.idioms) && detail.idioms.length > 0) {
        const rowsHtml = detail.idioms.map((it, iIdx) => `
          <div class="vocab-idiom-entry" data-idiom-idx="${iIdx}">
            <div class="vocab-idiom-headline">
              <span>${renderRichText(it.idiom, detail.char, uiState.useRuby)}</span>
              <span class="vocab-idiom-zy" data-role="idiom-zy-${iIdx}">${it.zhuyin ? `（${escapeHtml(it.zhuyin)}）` : ''}</span>
            </div>
            <p class="vocab-meaning-text" data-role="idiom-meaning-${iIdx}">${it.meaning ? renderRichText(it.meaning, detail.char, uiState.useRuby) : '（查詢教育部《國語辭典》釋義中…）'}</p>
          </div>
        `).join('');
        idiomSectionHtml = `
          <div class="vocab-section idiom-section">
            <div class="vocab-section-title">🌟 【${escapeHtml(detail.char)}】相關成語</div>
            ${idiomNoteHtml}
            <div class="vocab-idiom-list">${rowsHtml}</div>
          </div>`;
      } else if (Array.isArray(detail.extWords) && detail.extWords.length > 0) {
        const extChips = detail.extWords.map((w) => `<span class="vocab-extra-chip">${renderRichText(w, detail.char, uiState.useRuby)}</span>`).join('');
        idiomSectionHtml = `
          <div class="vocab-section idiom-section">
            <div class="vocab-section-title">💡 【${escapeHtml(detail.char)}】延伸造詞</div>
            <div class="vocab-extra-words">${extChips}</div>
          </div>`;
      }

      const lessonMetaPill = (lessonList.length > 1 && cObj._lessonNum)
        ? `<span class="vocab-meta-pill lesson-pill">第 ${escapeHtml(String(cObj._lessonNum))} 課</span>`
        : '';

      card.innerHTML = `
        <div class="vocab-card-left">
          <div class="vocab-char-tile" aria-label="生字 ${escapeHtml(detail.char)}">
            <span class="vocab-hero-char">${escapeHtml(detail.char)}</span>
          </div>
          <div class="vocab-status-pill ${isDone ? 'done' : 'todo'}">${isDone ? '✅ 已熟練' : '📝 待練習'}</div>
          <button type="button" class="vocab-speak-card-btn" title="唸出這個生字與造詞">🔊 唸給我聽</button>
        </div>
        <div class="vocab-card-right">
          <div class="vocab-meta-pills">
            ${lessonMetaPill}
            <span class="vocab-meta-pill zy-pill">注音：<strong>${escapeHtml(detail.zhuyin)}</strong></span>
            <span class="vocab-meta-pill rad-pill">部首：<strong>${escapeHtml(detail.radical)}</strong></span>
            <span class="vocab-meta-pill stroke-pill">${escapeHtml(String(detail.strokes))} 畫</span>
          </div>

          <div class="vocab-section word-section">
            <div class="vocab-section-title">📝 生字造詞與意思</div>
            <div class="vocab-word-headline">${renderRichText(detail.word, detail.char, uiState.useRuby)}</div>
            ${extraPillsHtml}
            <p class="vocab-meaning-text" data-role="word-meaning">${renderRichText(detail.wordMeaning, detail.char, uiState.useRuby)}</p>
          </div>
          ${idiomSectionHtml}
        </div>
      `;

      const speakBtn = card.querySelector('.vocab-speak-card-btn');
      if (speakBtn) {
        speakBtn.addEventListener('click', () => speakStudyCard(detail));
      }

      refs.cardList.appendChild(card);

      // Check local definitions first, fallback to Moedict API, and clear loading text cleanly on miss
      if (detail.needsAsyncWordLookup && detail.word && detail.word !== detail.char) {
        const localHit = lookupLocalWordMeaning(detail.word);
        const meaningEl = card.querySelector('[data-role="word-meaning"]');
        if (localHit && meaningEl) {
          const newText = `【${detail.word}】${localHit}`;
          detail.wordMeaning = newText;
          meaningEl.innerHTML = renderRichText(newText, detail.char, uiState.useRuby);
        } else {
          fetchMoedictMeaning(detail.word).then((moeRes) => {
            if (token !== uiState.renderToken) return;
            const mNode = card.querySelector('[data-role="word-meaning"]');
            if (!mNode) return;
            if (moeRes && moeRes.def) {
              const newText = `【${detail.word}】${moeRes.def}`;
              detail.wordMeaning = newText;
              mNode.innerHTML = renderRichText(newText, detail.char, uiState.useRuby);
            } else {
              const fallbackText = `「${detail.char}」組成的常見生活詞語「${detail.word}」。`;
              detail.wordMeaning = fallbackText;
              mNode.innerHTML = renderRichText(fallbackText, detail.char, uiState.useRuby);
            }
          });
        }
      }
      if (Array.isArray(detail.idioms)) {
        detail.idioms.forEach((it, iIdx) => {
          if (it.meaning) return;
          const mEl = card.querySelector(`[data-role="idiom-meaning-${iIdx}"]`);
          const zEl = card.querySelector(`[data-role="idiom-zy-${iIdx}"]`);
          const localInfo = lookupLocalIdiomInfo(it.idiom);
          if (localInfo && localInfo.meaning) {
            it.meaning = localInfo.meaning;
            if (mEl) mEl.innerHTML = renderRichText(localInfo.meaning, detail.char, uiState.useRuby);
            if (zEl && localInfo.zhuyin && !it.zhuyin) {
              it.zhuyin = localInfo.zhuyin;
              zEl.textContent = `（${localInfo.zhuyin}）`;
            }
            return;
          }
          fetchMoedictMeaning(it.idiom).then((moeRes) => {
            if (token !== uiState.renderToken) return;
            if (moeRes && moeRes.def) {
              it.meaning = moeRes.def;
              if (mEl) mEl.innerHTML = renderRichText(moeRes.def, detail.char, uiState.useRuby);
              if (zEl && moeRes.bopomofo && !it.zhuyin) {
                it.zhuyin = moeRes.bopomofo;
                zEl.textContent = `（${moeRes.bopomofo}）`;
              }
            } else if (mEl) {
              mEl.textContent = `與「${detail.char}」相關的常用詞語「${it.idiom}」。`;
            }
          });
        });
      }
    });
  }

  function bindModalEvents() {
    if (uiState.bound) return;
    uiState.bound = true;
    const refs = getRefs();
    if (refs.btnClose) {
      refs.btnClose.addEventListener('click', () => {
        if (window.FarmSound) window.FarmSound.strokeOk();
        close();
      });
    }
    if (refs.modal) {
      refs.modal.addEventListener('click', (e) => {
        if (e.target === refs.modal) close();
      });
    }
    if (refs.btnRuby) {
      refs.btnRuby.addEventListener('click', () => {
        if (window.FarmSound) window.FarmSound.strokeOk();
        uiState.useRuby = !uiState.useRuby;
        renderModalContent();
      });
    }
    if (refs.filterTabs) {
      refs.filterTabs.querySelectorAll('.vocab-filter-tab').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (window.FarmSound) window.FarmSound.strokeOk();
          uiState.filter = btn.dataset.vocabFilter || 'all';
          renderModalContent();
        });
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && uiState.isOpen) {
        close();
      }
    });
  }

  function open({ lesson, lessons, grade, masteredChars = [], masteredByLesson = {} } = {}) {
    bindModalEvents();
    loadMoeExternalIndex();
    const refs = getRefs();
    const list = (Array.isArray(lessons) && lessons.length > 0)
      ? lessons
      : (lesson ? [lesson] : []);
    if (!refs.modal || list.length === 0) return;
    uiState.lesson = list[0];
    uiState.lessons = list;
    uiState.grade = grade || null;
    uiState.masteredSet = new Set(Array.isArray(masteredChars) ? masteredChars : []);
    uiState.masteredByLesson = masteredByLesson || {};
    uiState.lessonFilter = 'all';
    uiState.filter = 'all';
    uiState.activeChar = '';
    const gNum = grade && grade.gradeNum ? Number(grade.gradeNum) : 2;
    uiState.useRuby = gNum <= 2;
    uiState.isOpen = true;
    refs.modal.classList.remove('hidden');
    renderModalContent();
  }

  function close() {
    const refs = getRefs();
    uiState.isOpen = false;
    if (window.FarmSound && typeof window.FarmSound.stopSpeak === 'function') {
      window.FarmSound.stopSpeak();
    }
    if (refs.modal) refs.modal.classList.add('hidden');
  }

  return {
    open,
    close,
    resolveCharDetail
  };
})();
