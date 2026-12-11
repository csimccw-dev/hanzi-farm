(() => {
  const data = window.ALCHEMY_DATA;
  if (!data || !data.g2 || !data.g4) return;

  const LESSON_LABELS = {
    g2: { 7: '二上 第7課', 8: '二上 第8課', 9: '二上 第9課', 10: '二上 第10課', 11: '二上 第11課', 12: '二上 第12課' },
    g4: { 7: '四上 第7課', 8: '四上 第8課', 9: '四上 第9課', 10: '四上 第10課', 11: '四上 第11課', 12: '四上 第12課' }
  };
  const GEMS_CYCLE = ['ruby', 'emerald', 'sapphire', 'amethyst', 'topaz', 'aquamarine', 'citrine', 'opal', 'pearl', 'diamond', 'peridot', 'garnet'];

  // ================= 1. COMPLETE MULTI-READING POLYPHONE BANK =================
  // Every polyphone puts ALL its different pronunciations and example words on ONE single quiz page.
  const POLY_BANK = {
    '和': {
      title: '比一比字音：「和」有多個讀音（同頁挑戰）',
      subtitle: '「和」字念法大不同：溫和（ㄏㄜˊ）、我和你（ㄏㄢˋ）、攪和（ㄏㄨㄛˋ）、附和（ㄏㄜˋ），全部擺在同一頁選出正確讀音！',
      readings: [
        { zy: 'ㄏㄜˊ', note: '祥和、融洽、和睦', words: ['和氣生財', '和平'] },
        { zy: 'ㄏㄢˋ', note: '連接詞（與、跟）', words: ['我和你'] },
        { zy: 'ㄏㄨㄛˋ', note: '攪拌混合', words: ['攪和'] },
        { zy: 'ㄏㄜˋ', note: '跟著呼應、唱和', words: ['附和', '唱和'] }
      ]
    },
    '樂': {
      title: '比一比字音：「樂」有兩個讀音（6 詞同頁挑戰）',
      subtitle: '跟音樂、奏樂有關時念「ㄩㄝˋ」；代表開心、愉悅時念「ㄌㄜˋ」。一起在同一頁比一比！',
      readings: [
        { zy: 'ㄩㄝˋ', note: '聲音、演奏', words: ['樂器', '音樂', '樂隊'] },
        { zy: 'ㄌㄜˋ', note: '開心、愉悅', words: ['快樂', '歡樂', '樂觀'] }
      ]
    },
    '好': {
      readings: [
        { zy: 'ㄏㄠˋ', note: '喜愛、追求', words: ['好學', '好勝', '嗜好'] },
        { zy: 'ㄏㄠˇ', note: '美善、久長', words: ['東西好吃', '好看', '好久'] }
      ]
    },
    '差': {
      title: '比一比字音：「差」有多個讀音（同頁挑戰）',
      subtitle: '「差」可念 ㄔㄚ（差別）、ㄔㄚˋ（差不多）、ㄔㄞ（出差）或 ㄘ（參差），一起在同頁分辨！',
      readings: [
        { zy: 'ㄔㄚ', note: '差距、不相同', words: ['相差', '差別'] },
        { zy: 'ㄔㄚˋ', note: '快接近、不夠好', words: ['差不多', '差一點'] },
        { zy: 'ㄔㄞ', note: '派遣工作', words: ['出差'] },
        { zy: 'ㄘ', note: '長短不齊', words: ['參差'] }
      ]
    },
    '得': {
      readings: [
        { zy: 'ㄉㄜˊ', note: '獲得、取得', words: ['得到', '得意'] },
        { zy: 'ㄉㄟˇ', note: '必須、應該', words: ['總得去', '非得'] },
        { zy: '˙ㄉㄜ', note: '用在動詞後', words: ['跑得快', '寫得好'] }
      ]
    },
    '著': {
      readings: [
        { zy: 'ㄓㄠˊ', note: '心急、入睡、接觸', words: ['著急', '睡著'] },
        { zy: 'ㄓㄨㄛˊ', note: '穿戴、落實', words: ['穿著', '著陸'] },
        { zy: '˙ㄓㄜ', note: '表示動作持續', words: ['笑著', '寫著'] }
      ]
    },
    '薄': {
      readings: [
        { zy: 'ㄅㄠˊ', note: '口語厚度小', words: ['薄餅', '皮很薄'] },
        { zy: 'ㄅㄛˊ', note: '微弱、不厚重', words: ['單薄', '厚薄'] },
        { zy: 'ㄅㄛˋ', note: '植物名稱', words: ['薄荷'] }
      ]
    },
    '塞': {
      readings: [
        { zy: 'ㄙㄞ', note: '填入、堵住物', words: ['塞進', '塞子'] },
        { zy: 'ㄙㄜˋ', note: '不通暢', words: ['阻塞', '閉塞'] },
        { zy: 'ㄙㄞˋ', note: '邊界關卡', words: ['邊塞'] }
      ]
    },
    '奇': { readings: [{ zy: 'ㄑㄧˊ', note: '特別、罕見', words: ['奇妙', '奇怪', '奇異'] }, { zy: 'ㄐㄧ', note: '單數、零餘', words: ['奇數'] }] },
    '分': { readings: [{ zy: 'ㄈㄣ', note: '切開、共用', words: ['分享', '分開', '分別'] }, { zy: 'ㄈㄣˋ', note: '所占含量或身分', words: ['水分', '本分', '養分'] }] },
    '種': { readings: [{ zy: 'ㄓㄨㄥˇ', note: '類別、種子', words: ['種類', '種子', '各種'] }, { zy: 'ㄓㄨㄥˋ', note: '栽種動作', words: ['種菜', '種樹', '種花'] }] },
    '數': { readings: [{ zy: 'ㄕㄨˋ', note: '數目、學科', words: ['數學', '數字', '分數'] }, { zy: 'ㄕㄨˇ', note: '點算動作', words: ['數一數', '倒數計時'] }] },
    '答': { readings: [{ zy: 'ㄉㄚˊ', note: '回應、解答', words: ['答案', '回答', '搶答'] }, { zy: 'ㄉㄚ', note: '應承、理會', words: ['答應', '答理'] }] },
    '扇': { readings: [{ zy: 'ㄕㄢˋ', note: '物品、量詞', words: ['扇子', '一扇門', '電風扇'] }, { zy: 'ㄕㄢ', note: '搖動生風動作', words: ['扇風', '扇動'] }] },
    '曲': { readings: [{ zy: 'ㄑㄩ', note: '不筆直', words: ['彎曲', '曲折', '曲項'] }, { zy: 'ㄑㄩˇ', note: '音樂歌調', words: ['歌曲', '樂曲', '組曲'] }] },
    '倒': { readings: [{ zy: 'ㄉㄠˋ', note: '上下顛倒、傾注', words: ['倒影', '倒水', '倒茶'] }, { zy: 'ㄉㄠˇ', note: '傾塌、仆倒', words: ['跌倒', '打倒', '病倒'] }] },
    '校': { readings: [{ zy: 'ㄒㄧㄠˋ', note: '學堂機構', words: ['學校', '校園', '校長'] }, { zy: 'ㄐㄧㄠˋ', note: '核對、比較', words: ['校對', '校正'] }] },
    '沖': { readings: [{ zy: 'ㄔㄨㄥ', note: '用水流灌注', words: ['沖洗', '沖泡', '沖茶'] }, { zy: 'ㄔㄨㄥˋ', note: '猛烈、幹勁', words: ['沖勁', '沖著'] }] },
    '胖': { readings: [{ zy: 'ㄆㄤˋ', note: '身體豐滿', words: ['發胖', '胖嘟嘟'] }, { zy: 'ㄆㄢˊ', note: '安泰舒暢', words: ['心廣體胖'] }] },
    '見': { readings: [{ zy: 'ㄐㄧㄢˋ', note: '看見、會面', words: ['看見', '再見', '遇見'] }, { zy: 'ㄒㄧㄢˋ', note: '顯露出現', words: ['風吹草低見牛羊', '圖窮匕見'] }] },
    '搶': { readings: [{ zy: 'ㄑㄧㄤˇ', note: '奪取、爭先', words: ['搶先', '搶答', '搶救'] }, { zy: 'ㄑㄧㄤ', note: '碰撞地面', words: ['呼天搶地'] }] },
    '哪': { readings: [{ zy: 'ㄋㄚˇ', note: '疑問詞', words: ['哪裡', '哪邊', '哪個'] }, { zy: 'ㄋㄨㄛˊ', note: '神話人物專名', words: ['哪吒'] }] },
    '苔': { readings: [{ zy: 'ㄊㄞˊ', note: '植物名', words: ['海苔', '青苔'] }, { zy: 'ㄊㄞ', note: '舌面表層物', words: ['舌苔'] }] },
    '讀': { readings: [{ zy: 'ㄉㄨˊ', note: '看書、念書', words: ['讀書', '朗讀', '閱讀'] }, { zy: 'ㄉㄡˋ', note: '古書語句停頓處', words: ['句讀'] }] },
    '肚': { readings: [{ zy: 'ㄉㄨˋ', note: '腹部', words: ['肚皮', '肚子', '肚臍'] }, { zy: 'ㄉㄨˇ', note: '食用的動物胃袋', words: ['豬肚', '牛肚'] }] },
    '濟': { readings: [{ zy: 'ㄐㄧˋ', note: '幫助、渡過難關', words: ['救濟', '經濟', '同舟共濟'] }, { zy: 'ㄐㄧˇ', note: '眾盛的樣子', words: ['人才濟濟'] }] },
    '佛': { readings: [{ zy: 'ㄈㄛˊ', note: '宗教、佛像', words: ['佛教', '佛像'] }, { zy: 'ㄈㄨˊ', note: '好像、相似', words: ['彷彿'] }] },
    '旋': { readings: [{ zy: 'ㄒㄩㄢˊ', note: '轉動、盤繞', words: ['旋轉', '旋律', '凱旋'] }, { zy: 'ㄒㄩㄢˋ', note: '打轉的風', words: ['旋風'] }] },
    '扁': { readings: [{ zy: 'ㄅㄧㄢˇ', note: '平薄不圓', words: ['扁平', '壓扁', '扁擔'] }, { zy: 'ㄆㄧㄢ', note: '小巧的船', words: ['一葉扁舟'] }] },
    '背': { readings: [{ zy: 'ㄅㄟˋ', note: '身體後方、背誦', words: ['背後', '背詩', '背景'] }, { zy: 'ㄅㄟ', note: '用肩背扛負', words: ['背書包', '背起'] }] },
    '降': { readings: [{ zy: 'ㄐㄧㄤˋ', note: '落下、減少', words: ['下降', '降雨', '降落'] }, { zy: 'ㄒㄧㄤˊ', note: '屈服歸順', words: ['投降', '降伏'] }] },
    '切': { readings: [{ zy: 'ㄑㄧㄝ', note: '用刀分割', words: ['切菜', '切片', '切開'] }, { zy: 'ㄑㄧㄝˋ', note: '貼近、急切', words: ['親切', '一切', '切記'] }] },
    '溜': { readings: [{ zy: 'ㄌㄧㄡ', note: '滑行、偷偷走', words: ['溜冰', '溜滑梯', '溜走'] }, { zy: 'ㄌㄧㄡˋ', note: '快速跑掉、水柱', words: ['一溜煙', '大溜'] }] },
    '烙': { readings: [{ zy: 'ㄌㄠˋ', note: '煎烤、燙印', words: ['烙餅', '烙印'] }, { zy: 'ㄌㄨㄛˋ', note: '古代酷刑名', words: ['炮烙'] }] },
    '頸': { readings: [{ zy: 'ㄐㄧㄥˇ', note: '脖子書面語', words: ['長頸鹿', '頸部', '後頸'] }, { zy: 'ㄍㄥˇ', note: '口語脖子部位（「脖頸兒／脖頸子」限讀）', words: ['脖頸兒', '脖頸子'] }] },
    '哩': { readings: [{ zy: 'ㄌㄧˇ', note: '外來詞或英制單位', words: ['咖哩', '英哩'] }, { zy: '˙ㄌㄧ', note: '語氣助詞', words: ['早得很哩', '好著哩'] }] },
    '華': { readings: [{ zy: 'ㄏㄨㄚˊ', note: '美麗、光彩、中華', words: ['華麗', '繁華', '中華'] }, { zy: 'ㄏㄨㄚˋ', note: '山名專稱', words: ['華山'] }] },
    '匙': { readings: [{ zy: '˙ㄕ', note: '開門工具口語音', words: ['鑰匙', '金鑰匙'] }, { zy: 'ㄔˊ', note: '舀湯工具', words: ['湯匙', '茶匙'] }] },
    '長': { readings: [{ zy: 'ㄔㄤˊ', note: '距離久遠、優點', words: ['很長', '長頸鹿', '專長'] }, { zy: 'ㄓㄤˇ', note: '生長、領導者', words: ['長大', '成長', '校長'] }] },
    '間': { readings: [{ zy: 'ㄐㄧㄢ', note: '空隙裡、時間', words: ['房間', '中間', '時間'] }, { zy: 'ㄐㄧㄢˋ', note: '隔開、相隔', words: ['間隔', '黑白相間'] }] },
    '省': { readings: [{ zy: 'ㄕㄥˇ', note: '節約、略去', words: ['節省', '省錢', '省略'] }, { zy: 'ㄒㄧㄥˇ', note: '思考己過、探望', words: ['反省', '省親'] }] },
    '轉': { readings: [{ zy: 'ㄓㄨㄢˇ', note: '改變方向、繞軸轉動', words: ['轉彎', '轉頭', '旋轉'] }, { zy: 'ㄓㄨㄢˋ', note: '繞圈打轉', words: ['打轉', '轉圈圈'] }] },
    '調': { readings: [{ zy: 'ㄊㄧㄠˊ', note: '調和、整頓', words: ['調味', '烹調', '調整'] }, { zy: 'ㄉㄧㄠˋ', note: '樂調、移動職務', words: ['音調', '聲調', '調動'] }] },
    '覺': { readings: [{ zy: 'ㄐㄩㄝˊ', note: '感受、察覺', words: ['覺得', '感覺', '發覺'] }, { zy: 'ㄐㄧㄠˋ', note: '睡眠休息', words: ['睡覺', '睡午覺'] }] },
    '重': { readings: [{ zy: 'ㄓㄨㄥˋ', note: '分量大、不輕率', words: ['重要', '重量', '體重'] }, { zy: 'ㄔㄨㄥˊ', note: '再一次、疊加', words: ['重複', '重新'] }] },
    '當': { readings: [{ zy: 'ㄉㄤ', note: '正值、理應', words: ['當時', '當場', '應當'] }, { zy: 'ㄉㄤˋ', note: '合適、受騙', words: ['上當', '恰當', '當作'] }] },
    '處': { readings: [{ zy: 'ㄔㄨˋ', note: '地方、處所', words: ['到處', '高處', '好處'] }, { zy: 'ㄔㄨˇ', note: '辦理、共居', words: ['處理', '相處'] }] },
    '興': { readings: [{ zy: 'ㄒㄧㄥ', note: '建造、振作', words: ['興建', '振興', '復興'] }, { zy: 'ㄒㄧㄥˋ', note: '愉悅、意願', words: ['高興', '興趣'] }] },
    '載': { readings: [{ zy: 'ㄗㄞˋ', note: '裝運、記錄、登載', words: ['載客', '記載', '登載'] }, { zy: 'ㄗㄞˇ', note: '年份計算', words: ['一年半載', '千載難逢'] }] },
    '鮮': { readings: [{ zy: 'ㄒㄧㄢ', note: '才剛出現、味美', words: ['新鮮', '海鮮', '鮮豔'] }, { zy: 'ㄒㄧㄢˇ', note: '少有、稀罕', words: ['鮮少', '屢見不鮮'] }] },
    '供': { readings: [{ zy: 'ㄍㄨㄥ', note: '供給、拿出來', words: ['提供', '供應'] }, { zy: 'ㄍㄨㄥˋ', note: '祭祀獻物', words: ['供奉', '供品'] }] },
    '假': { readings: [{ zy: 'ㄐㄧㄚˇ', note: '不真實、假設', words: ['真假', '假如', '假山'] }, { zy: 'ㄐㄧㄚˋ', note: '休假放假', words: ['放假', '假日', '請假'] }] },
    '傳': { readings: [{ zy: 'ㄔㄨㄢˊ', note: '遞送、流傳', words: ['傳說', '傳統', '傳遞'] }, { zy: 'ㄓㄨㄢˋ', note: '記載事蹟的書', words: ['傳記', '自傳'] }] },
    '盛': { readings: [{ zy: 'ㄕㄥˋ', note: '茂密、豐富', words: ['盛開', '豐盛', '繁盛'] }, { zy: 'ㄔㄥˊ', note: '把東西裝進容器', words: ['盛飯', '盛湯'] }] },
    '彈': { readings: [{ zy: 'ㄊㄢˊ', note: '撥動琴弦、彈跳', words: ['彈琴', '彈奏', '彈跳'] }, { zy: 'ㄉㄢˋ', note: '發射的球狀物', words: ['子彈', '炸彈'] }] },
    '難': { readings: [{ zy: 'ㄋㄢˊ', note: '不容易做到', words: ['困難', '難題', '難過'] }, { zy: 'ㄋㄢˋ', note: '災禍、遇險', words: ['災難', '避難'] }] },
    '相': { readings: [{ zy: 'ㄒㄧㄤ', note: '彼此之間', words: ['互相', '相信', '相同'] }, { zy: 'ㄒㄧㄤˋ', note: '外觀樣貌', words: ['相片', '相貌'] }] },
    '空': { readings: [{ zy: 'ㄎㄨㄥ', note: '天空、裡面沒東西', words: ['天空', '空氣', '空中'] }, { zy: 'ㄎㄨㄥˋ', note: '有空餘時間或空處', words: ['空閒', '空地', '空隙'] }] },
    '行': { readings: [{ zy: 'ㄒㄧㄥˊ', note: '走路、動作', words: ['行走', '人行道', '旅行'] }, { zy: 'ㄏㄤˊ', note: '成排、商號', words: ['銀行', '一行字', '同行'] }] },
    '散': { readings: [{ zy: 'ㄙㄢˋ', note: '分散、漫步', words: ['散步', '散發', '解散'] }, { zy: 'ㄙㄢˇ', note: '鬆開、沒有約束', words: ['散文', '鬆散'] }] },
    '應': { readings: [{ zy: 'ㄧㄥ', note: '該當、理應', words: ['應該', '應當'] }, { zy: 'ㄧㄥˋ', note: '回應、接應', words: ['答應', '回應', '應對'] }] },
    '結': { readings: [{ zy: 'ㄐㄧㄝˊ', note: '束起、植物結果實', words: ['結束', '打結', '結實纍纍'] }, { zy: 'ㄐㄧㄝ', note: '堅固、強健', words: ['很結實', '結結實實'] }] },
    '挑': { readings: [{ zy: 'ㄊㄧㄠ', note: '選取、用肩擔', words: ['挑選', '挑水'] }, { zy: 'ㄊㄧㄠˇ', note: '挑戰、逗引', words: ['挑戰', '挑燈'] }] },
    '露': { readings: [{ zy: 'ㄌㄨˋ', note: '水珠、顯現', words: ['露水', '透露', '露營'] }, { zy: 'ㄌㄡˋ', note: '口語顯現出來', words: ['露臉', '露餡'] }] },
    '禁': { readings: [{ zy: 'ㄐㄧㄣ', note: '承受得住、忍不住', words: ['不禁', '禁得起'] }, { zy: 'ㄐㄧㄣˋ', note: '不允許、阻止', words: ['禁止', '嚴禁'] }] },
    '冠': { readings: [{ zy: 'ㄍㄨㄢˋ', note: '超越眾人排第一', words: ['冠軍', '奪冠'] }, { zy: 'ㄍㄨㄢ', note: '戴在頭上的帽子', words: ['衣冠', '皇冠'] }] },
    '奔': { readings: [{ zy: 'ㄅㄣ', note: '快速跑動', words: ['奔跑', '狂奔'] }, { zy: 'ㄅㄣˋ', note: '直朝目標去', words: ['投奔', '直奔'] }] },
    '磨': { readings: [{ zy: 'ㄇㄛˊ', note: '摩擦、考驗鍛鍊', words: ['磨練', '琢磨', '磨刀'] }, { zy: 'ㄇㄛˋ', note: '把穀物碾碎的器具', words: ['石磨', '推磨'] }] },
    '看': { readings: [{ zy: 'ㄎㄢˋ', note: '視覺觀看', words: ['看見', '看書', '好看'] }, { zy: 'ㄎㄢ', note: '守望照顧', words: ['看守', '看門'] }] },
    '稱': { readings: [{ zy: 'ㄔㄥ', note: '叫作、讚美', words: ['稱讚', '名稱', '稱呼'] }, { zy: 'ㄔㄥˋ', note: '符合、平衡對稱', words: ['對稱', '稱心如意'] }] },
    '教': { readings: [{ zy: 'ㄐㄧㄠˋ', note: '指導、場所、教育', words: ['教室', '教育', '教師'] }, { zy: 'ㄐㄧㄠ', note: '親自動口傳授', words: ['教書', '教寫字'] }] },
    '少': { readings: [{ zy: 'ㄕㄠˇ', note: '數量稀少', words: ['多少', '很少', '減少'] }, { zy: 'ㄕㄠˋ', note: '年紀輕的', words: ['少年', '少女'] }] },
    '都': { readings: [{ zy: 'ㄉㄡ', note: '全部都一樣', words: ['全部都', '都有', '都是'] }, { zy: 'ㄉㄨ', note: '大城市、中心城', words: ['首都', '都市'] }] },
    '還': { readings: [{ zy: 'ㄏㄞˊ', note: '仍然、依舊', words: ['還有', '還是', '還沒'] }, { zy: 'ㄏㄨㄢˊ', note: '交回原主', words: ['歸還', '還書'] }] },
    '乾': { readings: [{ zy: 'ㄍㄢ', note: '沒有水分、潔淨', words: ['餅乾', '乾淨', '乾燥'] }, { zy: 'ㄑㄧㄢˊ', note: '天地八卦名', words: ['乾坤'] }] },
    '吐': { readings: [{ zy: 'ㄊㄨˇ', note: '從嘴放出氣或話', words: ['吐氣', '談吐', '吐露'] }, { zy: 'ㄊㄨˋ', note: '生病將胃裡東西湧出', words: ['嘔吐', '上吐下瀉'] }] },
    '喝': { readings: [{ zy: 'ㄏㄜ', note: '把液體吸入口中', words: ['喝水', '喝湯', '喝茶'] }, { zy: 'ㄏㄜˋ', note: '大聲叫喊', words: ['喝采', '大喝一聲'] }] },
    '泡': { readings: [{ zy: 'ㄆㄠˋ', note: '氣球、液體起沫或浸水', words: ['氣泡', '泡茶', '發泡'] }, { zy: 'ㄆㄠ', note: '鼓起鬆軟處（限用口語詞）', words: ['豆腐泡', '鬆泡泡'] }] },
    '漂': { readings: [{ zy: 'ㄆㄧㄠˋ', note: '好看亮麗', words: ['漂亮', '真漂亮'] }, { zy: 'ㄆㄧㄠ', note: '浮在水或空中移動', words: ['漂流', '漂浮'] }] },
    '量': { readings: [{ zy: 'ㄌㄧㄤˊ', note: '測量動作', words: ['測量', '量身高'] }, { zy: 'ㄌㄧㄤˋ', note: '重量或容量', words: ['重量', '力量', '數量'] }] },
    '沒': { readings: [{ zy: 'ㄇㄟˊ', note: '無、沒有', words: ['沒有', '沒關係'] }, { zy: 'ㄇㄛˋ', note: '沉入水底', words: ['沉沒', '淹沒'] }] },
    '藏': { readings: [{ zy: 'ㄘㄤˊ', note: '躲起來或保存', words: ['躲藏', '收藏', '捉迷藏'] }, { zy: 'ㄗㄤˋ', note: '存放寶物處', words: ['寶藏', '藏書閣'] }] },
    '片': { readings: [{ zy: 'ㄆㄧㄢˋ', note: '薄平物品或電影', words: ['一片片', '葉片', '相片'] }, { zy: 'ㄆㄧㄢ', note: '少見口語輕短說法', words: ['相片兒', '唱片兒'] }] }
  };

  // Words from legacy bank that aren't true polyphones (targetChar missing or identical reading)
  const FORCE_SINGLE_CHARS = new Set(['閒', '向', '只', '發', '沖', '片']);

  // Priority ordering per grade/lesson for front-of-lesson spotlighting
  const POTION_PRIORITY = {
    'g2:7': ['好', '和', '當／清'],
    'g2:8': ['樂'],
    'g4:10': ['樂']
  };

  const ORE_PRIORITY = {
    'g2:7': ['筒／洞', '當／常', '客／容'],
    'g4:10': ['決／絕']
  };

  // ================= 2. CURATED HOMOPHONE / LOOK-ALIKE PAIR BANK =================
  const ORE_PAIR_DEFS = [
    {
      key: '決／絕',
      priorityGrades: ['g4:10'],
      sharedPart: '夬 vs 糸（ㄐㄩㄝˊ 同音辨析）',
      title: '比一比字形：「決」vs「絕」（6 詞同頁挑戰）',
      subtitle: '「決」有水部（氵），代表下定主意與解決問題；「絕」有糸部，代表斷絕、一定與完全。把這 6 個詞語一起在同頁分清楚！',
      pairMeta: [
        { char: '決', zhuyin: 'ㄐㄩㄝˊ', radical: '水部（氵）', desc: '定下主意、決定、解決' },
        { char: '絕', zhuyin: 'ㄐㄩㄝˊ', radical: '糸部（糸）', desc: '完全、必定、斷絕拒絕' }
      ],
      groups: [
        { char: '決', words: ['決心', '決定', '解決'], hint: '水流動貫通、打定主意要用「水部（氵）」的「決」' },
        { char: '絕', words: ['絕對', '絕不', '拒絕'], hint: '把絲線剪斷、必定不移要用「糸部（糸）」的「絕」' }
      ]
    },
    {
      key: '再／在',
      sharedPart: 'ㄗㄞˋ 同音字形辨析',
      title: '比一比字形：「再」vs「在」（6 詞同頁挑戰）',
      subtitle: '「再」表示第二次重複或以後；「在」有土部，表示現在、所在位置。一起分清楚！',
      pairMeta: [
        { char: '再', zhuyin: 'ㄗㄞˋ', radical: '冂部（重複）', desc: '再一次、再見、再三' },
        { char: '在', zhuyin: 'ㄗㄞˋ', radical: '土部（位置）', desc: '現在、在哪裡、存在' }
      ],
      groups: [
        { char: '再', words: ['再見', '再來', '再次'], hint: '表示重複一次、繼續發生，寫「再」' },
        { char: '在', words: ['現在', '存在', '在家'], hint: '表示時間當下或地點位置，寫土部「在」' }
      ]
    },
    {
      key: '須／需',
      sharedPart: 'ㄒㄩ 同音字形辨析',
      title: '比一比字形：「須」vs「需」（6 詞同頁挑戰）',
      subtitle: '「須」表示一定得這樣做（必須）；「需」上面有雨字頭，表示缺少並想要（需要）。',
      pairMeta: [
        { char: '須', zhuyin: 'ㄒㄩ', radical: '頁部', desc: '一定要、必須、鬍鬚' },
        { char: '需', zhuyin: 'ㄒㄩ', radical: '雨部', desc: '需要、需求、軍需' }
      ],
      groups: [
        { char: '須', words: ['必須', '無須', '須知'], hint: '一定要遵照辦理的「必須、須知」用頁部「須」' },
        { char: '需', words: ['需要', '需求', '必需品'], hint: '有需求、缺少想要用雨字頭「需」' }
      ]
    },
    {
      key: '做／作',
      sharedPart: 'ㄗㄨㄛˋ 同音字形辨析',
      title: '比一比字形：「做」vs「作」（6 詞同頁挑戰）',
      subtitle: '動手製作物品、做事寫「做」；文字創作、功課、合作寫「作」。一起選對字！',
      pairMeta: [
        { char: '做', zhuyin: 'ㄗㄨㄛˋ', radical: '人部＋故', desc: '做事、做菜、做卡片' },
        { char: '作', zhuyin: 'ㄗㄨㄛˋ', radical: '人部＋乍', desc: '作業、寫作、合作' }
      ],
      groups: [
        { char: '做', words: ['做事', '做菜', '做夢'], hint: '實際動手打造、從事行動多用「做」' },
        { char: '作', words: ['作業', '寫作', '合作'], hint: '寫文章、做功課、夥伴共同分工多用「作」' }
      ]
    },
    {
      key: '帶／戴',
      sharedPart: 'ㄉㄞˋ 同音字形辨析',
      title: '比一比字形：「帶」vs「戴」（6 詞同頁挑戰）',
      subtitle: '手拿攜出或長條物寫巾部「帶」；穿在頭臉身上或尊敬寫戈部「戴」。',
      pairMeta: [
        { char: '帶', zhuyin: 'ㄉㄞˋ', radical: '巾部', desc: '攜帶、帶領、皮帶' },
        { char: '戴', zhuyin: 'ㄉㄞˋ', radical: '戈部', desc: '戴帽子、戴眼鏡、愛戴' }
      ],
      groups: [
        { char: '帶', words: ['帶領', '攜帶', '絲帶'], hint: '引導別人或隨身拿物品是巾部「帶」' },
        { char: '戴', words: ['戴帽子', '戴眼鏡', '愛戴'], hint: '把東西配戴在頭臉上是戈部「戴」' }
      ]
    },
    {
      key: '已／己／以',
      sharedPart: 'ㄧˇ／ㄐㄧˇ 形音相近字（6 詞同頁挑戰）',
      title: '比一比字形：「已」vs「己」vs「以」',
      subtitle: '半封口是「已」經（ㄧˇ）；全開口是自「己」（ㄐㄧˇ）；左豎右人點是可「以」（ㄧˇ）。一起挑戰這 6 個詞！',
      pairMeta: [
        { char: '已', zhuyin: 'ㄧˇ', radical: '半封口', desc: '已經、不已' },
        { char: '己', zhuyin: 'ㄐㄧˇ', radical: '全開口', desc: '自己、知己' },
        { char: '以', zhuyin: 'ㄧˇ', radical: '人部', desc: '可以、以後、所以' }
      ],
      groups: [
        { char: '已', words: ['已經', '不得已'], hint: '半封口表示已經完成或停止，寫「已」' },
        { char: '己', words: ['自己', '知己'], hint: '完全張開不封口表示本身，寫「己」' },
        { char: '以', words: ['可以', '以後'], hint: '能做到、時間界線寫人部的「以」' }
      ]
    },
    {
      key: '辨／辯／瓣',
      sharedPart: '辡（辛＋中間不同部件）',
      title: '比一比字形：「辨」vs「辯」vs「瓣」',
      subtitle: '中間點撇刀用眼分別是「辨」；中間有言說話講理是「辯」；中間有瓜是花「瓣」！',
      pairMeta: [
        { char: '辨', zhuyin: 'ㄅㄧㄢˋ', radical: '中為刀點', desc: '分辨、辨認' },
        { char: '辯', zhuyin: 'ㄅㄧㄢˋ', radical: '中為言字', desc: '辯論、爭辯' },
        { char: '瓣', zhuyin: 'ㄅㄢˋ', radical: '中為瓜字', desc: '花瓣、蒜瓣' }
      ],
      groups: [
        { char: '辨', words: ['分辨', '辨別'], hint: '用眼光細看區別，中間是點撇刀「辨」' },
        { char: '辯', words: ['辯論', '爭辯'], hint: '用嘴巴說道理爭論，中間是言「辯」' },
        { char: '瓣', words: ['花瓣', '果瓣'], hint: '植物花朵一瓣一瓣，中間是瓜「瓣」' }
      ]
    },
    {
      key: '燥／躁／噪',
      sharedPart: '喿（相同的右聲旁・ㄗㄠˋ）',
      title: '比一比字形：「燥」vs「躁」vs「噪」',
      subtitle: '都是「喿」聲旁！缺水被火烤是「燥」；急得跺腳是「躁」；很多口吵鬧是「噪」！',
      pairMeta: [
        { char: '燥', zhuyin: 'ㄗㄠˋ', radical: '火部', desc: '乾燥、枯燥' },
        { char: '躁', zhuyin: 'ㄗㄠˋ', radical: '足部', desc: '急躁、暴躁' },
        { char: '噪', zhuyin: 'ㄗㄠˋ', radical: '口部', desc: '噪音、喧噪' }
      ],
      groups: [
        { char: '燥', words: ['乾燥', '枯燥'], hint: '像被火烘烤缺少水分，左邊是火部「燥」' },
        { char: '躁', words: ['急躁', '暴躁'], hint: '心裡著急得不停跺腳，左邊是足部「躁」' },
        { char: '噪', words: ['噪音', '聒噪'], hint: '聲音雜亂很吵鬧，左邊是口部「噪」' }
      ]
    },
    {
      key: '密／蜜',
      sharedPart: '宓（相同的上部・ㄇㄧˋ）',
      title: '比一比字形：「密」vs「蜜」（6 詞同頁挑戰）',
      subtitle: '底下是山的是緊密、秘密的「密」；底下是虫的是蜜蜂釀造、甜甜蜜蜜的「蜜」！',
      pairMeta: [
        { char: '密', zhuyin: 'ㄇㄧˋ', radical: '宀＋山', desc: '秘密、親密、密碼' },
        { char: '蜜', zhuyin: 'ㄇㄧˋ', radical: '宀＋虫', desc: '蜂蜜、蜜蜂、甜蜜' }
      ],
      groups: [
        { char: '密', words: ['秘密', '密碼', '緊密'], hint: '沒有空隙、不讓人知道，下面是山「密」' },
        { char: '蜜', words: ['蜂蜜', '蜜蜂', '甜蜜'], hint: '小昆蟲採花釀出來的甜汁，下面是虫「蜜」' }
      ]
    },
    {
      key: '藍／籃',
      sharedPart: '監（相同的下部・ㄌㄢˊ）',
      title: '比一比字形：「藍」vs「籃」（6 詞同頁挑戰）',
      subtitle: '草字頭「藍」代表植物染料與藍色；竹字頭「籃」代表竹子編成的籃子與籃球框！',
      pairMeta: [
        { char: '藍', zhuyin: 'ㄌㄢˊ', radical: '艸部（植物色彩）', desc: '藍天、藍色、藍莓' },
        { char: '籃', zhuyin: 'ㄌㄢˊ', radical: '竹部（編織器具）', desc: '籃球、菜籃、花籃' }
      ],
      groups: [
        { char: '藍', words: ['藍天', '藍色', '藍莓'], hint: '顏色與植物染料上面是草字頭「藍」' },
        { char: '籃', words: ['籃球', '菜籃', '花籃'], hint: '竹編容器與投籃框上面是竹字頭「籃」' }
      ]
    },
    {
      key: '提／題',
      sharedPart: '是（相同的部分・ㄊㄧˊ）',
      title: '比一比字形：「提」vs「題」（6 詞同頁挑戰）',
      subtitle: '用手拎起與叫醒別人寫手部「提」；考試題目與額頭主題寫頁部「題」！',
      pairMeta: [
        { char: '提', zhuyin: 'ㄊㄧˊ', radical: '手部（扌）', desc: '提醒、提水、提前' },
        { char: '題', zhuyin: 'ㄊㄧˊ', radical: '頁部', desc: '題目、問題、主題' }
      ],
      groups: [
        { char: '提', words: ['提醒', '提水', '提高'], hint: '伸手舉起或口頭叮嚀是手部「提」' },
        { char: '題', words: ['題目', '問題', '標題'], hint: '考卷作業或文章名稱是頁部「題」' }
      ]
    },
    {
      key: '檢／撿',
      sharedPart: '僉（相同的右聲旁・ㄐㄧㄢˇ）',
      title: '比一比字形：「檢」vs「撿」（6 詞同頁挑戰）',
      subtitle: '察看核對正誤用木字旁「檢」；彎腰用手把東西拿起來用手字旁「撿」！',
      pairMeta: [
        { char: '檢', zhuyin: 'ㄐㄧㄢˇ', radical: '木部', desc: '檢查、檢驗、安檢' },
        { char: '撿', zhuyin: 'ㄐㄧㄢˇ', radical: '手部（扌）', desc: '撿起、撿到、撿石頭' }
      ],
      groups: [
        { char: '檢', words: ['檢查', '檢驗', '健檢'], hint: '仔細核對查看用木字旁「檢」' },
        { char: '撿', words: ['撿起', '撿到', '撿書'], hint: '動手從地上拾起物品用手字旁「撿」' }
      ]
    },
    {
      key: '竿／杆',
      sharedPart: '干（相同的聲旁・ㄍㄢ）',
      title: '比一比字形：「竿」vs「杆」（6 詞同頁挑戰）',
      subtitle: '細長竹子做成的長竿用竹部「竿」；木頭立成的柱桿用木部「杆」！',
      pairMeta: [
        { char: '竿', zhuyin: 'ㄍㄢ', radical: '竹部', desc: '竹竿、釣魚竿、筆竿' },
        { char: '杆', zhuyin: 'ㄍㄢ', radical: '木部', desc: '欄杆、旗杆、電線杆' }
      ],
      groups: [
        { char: '竿', words: ['竹竿', '釣竿', '百尺竿頭'], hint: '竹製細長物品用竹字頭「竿」' },
        { char: '杆', words: ['欄杆', '旗杆', '桅杆'], hint: '木頭立柱或護欄用木字旁「杆」' }
      ]
    },
    {
      key: '忘／望',
      sharedPart: '亡（相同的聲旁・ㄨㄤˋ）',
      title: '比一比字形：「忘」vs「望」（6 詞同頁挑戰）',
      subtitle: '心裡失去記憶寫心底「忘」；抬頭看月遠眺期待寫「望」！',
      pairMeta: [
        { char: '忘', zhuyin: 'ㄨㄤˋ', radical: '心部', desc: '忘記、難忘、健忘' },
        { char: '望', zhuyin: 'ㄨㄤˋ', radical: '月部', desc: '希望、看望、願望' }
      ],
      groups: [
        { char: '忘', words: ['忘記', '難忘', '忘本'], hint: '跟心裡記憶相關，下面是心「忘」' },
        { char: '望', words: ['希望', '願望', '眺望'], hint: '向遠處看或心願期待，寫「望」' }
      ]
    },
    {
      key: '暮／幕／慕',
      sharedPart: '莫（相同的上部・ㄇㄨˋ）',
      title: '比一比字形：「暮」vs「幕」vs「慕」',
      subtitle: '太陽下山是「暮」；布簾螢幕是「幕」；心裡羨慕敬仰是「慕」！',
      pairMeta: [
        { char: '暮', zhuyin: 'ㄇㄨˋ', radical: '日部（黃昏）', desc: '日暮、暮色' },
        { char: '幕', zhuyin: 'ㄇㄨˋ', radical: '巾部（布幕）', desc: '螢幕、開幕' },
        { char: '慕', zhuyin: 'ㄇㄨˋ', radical: '心部（仰慕）', desc: '羨慕、敬慕' }
      ],
      groups: [
        { char: '暮', words: ['日暮', '暮色'], hint: '日落傍晚跟太陽有關，底下是日「暮」' },
        { char: '幕', words: ['螢幕', '開幕'], hint: '舞台布簾或電腦螢幕，底下是巾「幕」' },
        { char: '慕', words: ['羨慕', '愛慕'], hint: '心裡喜歡敬仰，底下是心「慕」' }
      ]
    },
    {
      key: '座／坐',
      sharedPart: '坐（相同的核心・ㄗㄨㄛˋ）',
      title: '比一比字形：「座」vs「坐」（6 詞同頁挑戰）',
      subtitle: '建築物、座位有屋頂寫广部「座」；動作「坐下」兩人在土上不用屋頂！',
      pairMeta: [
        { char: '座', zhuyin: 'ㄗㄨㄛˋ', radical: '广部（名詞）', desc: '座位、一座山、星座' },
        { char: '坐', zhuyin: 'ㄗㄨㄛˋ', radical: '土部（動詞）', desc: '坐下、請坐、乘坐' }
      ],
      groups: [
        { char: '座', words: ['座位', '一座山', '星座'], hint: '位置名稱或高大建築量詞，加广部「座」' },
        { char: '坐', words: ['坐下', '請坐', '坐車'], hint: '身體往下坐在椅子或車上，不加广寫「坐」' }
      ]
    },
    {
      key: '像／象',
      sharedPart: '象（相同的核心・ㄒㄧㄤˋ）',
      title: '比一比字形：「像」vs「象」（6 詞同頁挑戰）',
      subtitle: '表示相似「好像、塑像」有單人旁「像」；動物大象、自然現象寫「象」！',
      pairMeta: [
        { char: '像', zhuyin: 'ㄒㄧㄤˋ', radical: '人部（亻）', desc: '好像、肖像、偶像' },
        { char: '象', zhuyin: 'ㄒㄧㄤˋ', radical: '豕部', desc: '大象、現象、氣象' }
      ],
      groups: [
        { char: '像', words: ['好像', '塑像', '偶像'], hint: '跟人的樣子相似或畫像，用單人旁「像」' },
        { char: '象', words: ['大象', '氣象', '印象'], hint: '動物大象與風景現象不加人字旁，寫「象」' }
      ]
    },
    {
      key: '即／既',
      sharedPart: '艮偏旁形近辨析',
      title: '比一比字形：「即」vs「既」（6 詞同頁挑戰）',
      subtitle: '右邊單耳旁 卩 念「即（ㄐㄧˊ）」，代表馬上立刻；右邊像无念「既（ㄐㄧˋ）」，代表既然已經！',
      pairMeta: [
        { char: '即', zhuyin: 'ㄐㄧˊ', radical: '卩部（立即）', desc: '即將、立刻、即使' },
        { char: '既', zhuyin: 'ㄐㄧˋ', radical: '无部（既然）', desc: '既然、既定、既往' }
      ],
      groups: [
        { char: '即', words: ['即將', '立即', '即使'], hint: '右邊是單耳旁 卩 念 ㄐㄧˊ，寫「即」' },
        { char: '既', words: ['既然', '既定', '既往'], hint: '右邊是无字念 ㄐㄧˋ，寫「既」' }
      ]
    },
    {
      key: '清／青／輕',
      sharedPart: 'ㄑㄧㄥ 同音與「青」部件辨析',
      title: '比一比字形：「清」vs「青」vs「輕」',
      subtitle: '水流清澈用「清」；綠色草木用「青」；重量很小用車旁「輕」。一起分清楚！',
      pairMeta: [
        { char: '清', zhuyin: 'ㄑㄧㄥ', radical: '水部（氵）', desc: '清水、清澈、清潔' },
        { char: '青', zhuyin: 'ㄑㄧㄥ', radical: '青部', desc: '青草、青山' },
        { char: '輕', zhuyin: 'ㄑㄧㄥ', radical: '車部', desc: '輕重、輕鬆' }
      ],
      groups: [
        { char: '清', words: ['清水', '清潔'], hint: '水很乾淨透明，用三點水「清」' },
        { char: '青', words: ['青草', '青年'], hint: '代表綠色或年輕，寫沒有偏旁的「青」' },
        { char: '輕', words: ['輕鬆', '輕輕的'], hint: '重量不大、不費力，用車字旁「輕」' }
      ]
    },
    {
      key: '公／工／功',
      sharedPart: 'ㄍㄨㄥ 同音與「工」部件辨析',
      title: '比一比字形：「公」vs「工」vs「功」',
      subtitle: '大家共有是「公」；製作勞動是「工」；花力氣完成是力部「功」。',
      pairMeta: [
        { char: '公', zhuyin: 'ㄍㄨㄥ', radical: '八部', desc: '公園、公平' },
        { char: '工', zhuyin: 'ㄍㄨㄥ', radical: '工部', desc: '工作、工人' },
        { char: '功', zhuyin: 'ㄍㄨㄥ', radical: '力部', desc: '功課、成功' }
      ],
      groups: [
        { char: '公', words: ['公園', '公平'], hint: '大家共用的地方與公正不私，寫「公」' },
        { char: '工', words: ['工作', '工人'], hint: '做工勞動的職位與動作，寫「工」' },
        { char: '功', words: ['功課', '成功'], hint: '努力花力氣做成的成績，加力寫「功」' }
      ]
    },
    {
      key: '圓／園',
      sharedPart: '囗（全包圍字形辨析・ㄩㄢˊ）',
      title: '比一比字形：「圓」vs「園」（6 詞同頁挑戰）',
      subtitle: '框裡是「員」指形狀圓滾滾（圓）；框裡是「袁」指種花養動物的地方（園）！',
      pairMeta: [
        { char: '圓', zhuyin: 'ㄩㄢˊ', radical: '囗＋員', desc: '圓形、湯圓、團圓' },
        { char: '園', zhuyin: 'ㄩㄢˊ', radical: '囗＋袁', desc: '花園、公園、動物園' }
      ],
      groups: [
        { char: '圓', words: ['圓形', '湯圓', '團圓'], hint: '形容圓滾滾或全家相聚，裡面是員「圓」' },
        { char: '園', words: ['花園', '公園', '果園'], hint: '種植物花草或遊玩園地，裡面是袁「園」' }
      ]
    },
    {
      key: '由／油／游',
      sharedPart: '由（聲旁家族・ㄧㄡˊ）',
      title: '比一比字形：「由」vs「油」vs「游」',
      subtitle: '「自由」寫不帶水的「由」；液體「奶油、加油」寫水旁「油」；在水裡「游泳」寫「游」。',
      pairMeta: [
        { char: '由', zhuyin: 'ㄧㄡˊ', radical: '田部', desc: '自由、理由' },
        { char: '油', zhuyin: 'ㄧㄡˊ', radical: '水部（氵）', desc: '奶油、加油' },
        { char: '游', zhuyin: 'ㄧㄡˊ', radical: '水部＋攴', desc: '游泳、遊戲' }
      ],
      groups: [
        { char: '由', words: ['自由', '理由'], hint: '原因與不受約束寫「由」' },
        { char: '油', words: ['奶油', '加油'], hint: '油脂液體寫三點水加由「油」' },
        { char: '游', words: ['游泳', '遊戲'], hint: '水中游動或玩樂寫「游」' }
      ]
    },
    {
      key: '進／近',
      sharedPart: '辶（辵部形近字・ㄐㄧㄣˋ）',
      title: '比一比字形：「進」vs「近」（6 詞同頁挑戰）',
      subtitle: '裡面是小鳥「隹」代表往前走得遠「進步」；裡面是「斤」代表距離不遠「附近」！',
      pairMeta: [
        { char: '進', zhuyin: 'ㄐㄧㄣˋ', radical: '辶＋隹', desc: '進步、前進、進入' },
        { char: '近', zhuyin: 'ㄐㄧㄣˋ', radical: '辶＋斤', desc: '附近、最近、近視' }
      ],
      groups: [
        { char: '進', words: ['進步', '前進', '進入'], hint: '往裡面走或表現更好，裡面是隹「進」' },
        { char: '近', words: ['附近', '最近', '接近'], hint: '距離或時間相隔很短，裡面是斤「近」' }
      ]
    },
    {
      key: '比／筆',
      sharedPart: '比（相關部件・ㄅㄧˇ）',
      title: '比一比字形：「比」vs「筆」（6 詞同頁挑戰）',
      subtitle: '兩個人站並排是「比賽、比較」；上面加上竹字頭才是寫字用的「鉛筆、毛筆」！',
      pairMeta: [
        { char: '比', zhuyin: 'ㄅㄧˇ', radical: '比部', desc: '比賽、比較、比一比' },
        { char: '筆', zhuyin: 'ㄅㄧˇ', radical: '竹部（竹＋毛）', desc: '鉛筆、毛筆、彩色筆' }
      ],
      groups: [
        { char: '比', words: ['比賽', '比較', '評比'], hint: '兩人並排分高下或對照，寫「比」' },
        { char: '筆', words: ['鉛筆', '毛筆', '筆記'], hint: '古人用竹管做筆桿寫字，上面有竹字頭「筆」' }
      ]
    },
    {
      key: '密／秘',
      skipAuto: true
    }
  ];

  // Supplemental words for universal auto-conversion when an existing item only has 1 word
  const EXTRA_CHAR_WORDS = {
    '代': ['代表', '古代'], '袋': ['口袋', '書袋'],
    '課': ['國語課', '功課'], '客': ['客人', '請客'], '刻': ['立刻', '時刻'],
    '紙': ['白紙', '紙張'], '指': ['手指', '指示'], '只': ['只要', '只是'],
    '實': ['誠實', '果實'], '時': ['時間', '小時'], '食': ['食物', '美食'],
    '成': ['成功', '完成'], '城': ['城市', '城堡'], '誠': ['誠實', '真誠'],
    '直': ['筆直', '一直'], '植': ['植物', '種植'], '值': ['價值', '值日生'],
    '同': ['相同', '同學'], '童': ['童話', '兒童'], '銅': ['銅板', '銅鐘'],
    '事': ['事情', '故事'], '市': ['市場', '城市'], '式': ['方式', '算式'],
    '記': ['日記', '記住'], '計': ['計算', '設計'], '紀': ['年紀', '紀念'],
    '聲': ['聲音', '叫聲'], '生': ['生活', '出生'], '升': ['上升', '升旗'],
    '星': ['星星', '星球'], '新': ['新年', '清新'], '興': ['高興', '興趣'],
    '光': ['陽光', '光亮'], '廣': ['廣場', '寬廣'], '逛': ['逛街', '閒逛'],
    '意': ['心意', '意思'], '義': ['正義', '意義'], '藝': ['才藝', '藝術'],
    '常': ['平常', '時常'], '長': ['長短', '成長'], '場': ['操場', '廣場'],
    '友': ['朋友', '友愛'], '有': ['沒有', '擁有'], '右': ['右邊', '左右'],
    '立': ['立正', '站立'], '力': ['力氣', '努力'], '利': ['勝利', '鋒利'],
    '心': ['用心', '開心'], '辛': ['辛苦', '辛勞'],
    '步': ['腳步', '散步'], '布': ['布料', '公布'], '部': ['部分', '全部'],
    '反': ['相反', '反覆'], '返': ['返回', '往返'], '飯': ['白飯', '吃飯'],
    '材': ['食材', '木材'], '才': ['天才', '剛才'], '財': ['財寶', '發財'],
    '評': ['評審', '評價'], '平': ['和平', '平安'], '坪': ['草坪', '坪數'], '瓶': ['花瓶', '水瓶'],
    '幅': ['一幅畫', '畫幅'], '福': ['幸福', '祝福'], '服': ['衣服', '服務'],
    '荒': ['荒涼', '開荒'], '慌': ['慌張', '心慌'], '謊': ['說謊', '謊言'],
    '建': ['建築', '建造'], '健': ['健康', '強健'], '鍵': ['按鍵', '關鍵'],
    '測': ['觀測', '測量'], '側': ['側面', '左側'],
    '堅': ['堅固', '堅強'], '艱': ['艱難', '艱辛'],
    '歷': ['經歷', '歷史'], '厲': ['厲害', '嚴厲'], '勵': ['鼓勵', '激勵'],
    '竟': ['竟然', '究竟'], '鏡': ['鏡子', '眼鏡'], '境': ['環境', '祕境'],
    '向': ['方向', '向上', '向天歌'],
    '採': ['採收', '採花'], '彩': ['彩虹', '色彩'],
    '附': ['附近', '附加'], '付': ['付款', '付出'], '負': ['負責', '勝負'],
    '克': ['克服', '公克'], '催': ['催促', '催眠'], '摧': ['摧毀', '摧折'],
    '竿': ['竹竿', '釣竿'], '杆': ['欄杆', '旗杆'],
    '薄': ['薄餅', '單薄'], '博': ['博士', '廣博'], '搏': ['搏鬥', '拼搏'],
    '烙': ['烙餅', '烙印'], '絡': ['聯絡', '脈絡'], '落': ['降落', '落葉'],
    '咖': ['咖哩', '咖啡'], '加': ['加法', '加油'],
    '哩': ['咖哩', '英哩'], '里': ['鄰里', '故里'], '理': ['整理', '道理'],
    '甩': ['甩餅', '甩手'], '用': ['使用', '有用'],
    '頸': ['長頸鹿', '頸部'], '勁': ['使勁', '衝勁'], '景': ['風景', '景色'],
    '臨': ['居高臨下', '光臨'], '林': ['森林', '樹林'], '淋': ['淋雨', '淋濕'],
    '樓': ['大樓', '樓梯'], '摟': ['摟抱', '摟住'],
    '濟': ['經濟', '救濟'], '旋': ['旋律', '旋轉'], '懸': ['懸掛', '懸崖'],
    '離': ['離開', '距離'], '梨': ['水梨', '梨子'], '龐': ['臉龐', '龐大'], '旁': ['旁邊', '身旁'],
    '搓': ['搓手', '搓湯圓'], '磋': ['切磋', '磋商'],
    '尚': ['和尚', '高尚'], '賞': ['欣賞', '獎賞'],
    '劃': ['規劃', '計畫'], '畫': ['畫圖', '圖畫'], '划': ['划船', '划龍舟'],
    '己': ['自己', '知己'], '已': ['已經', '不得已'], '以': ['以後', '可以'],
    '猜': ['猜謎', '猜想'], '請': ['請問', '請客'], '清': ['清水', '清潔'],
    '字': ['國字', '寫字'], '仔': ['仔細', '牛仔'],
    '謎': ['謎語', '字謎'], '迷': ['迷路', '著迷'], '給': ['送給', '交給'],
    '搖': ['搖頭', '搖動'], '遙': ['遙遠', '遙控'], '謠': ['童謠', '民謠'],
    '奇': ['奇特', '好奇'], '分': ['分數', '分享'], '種': ['種子', '種類'],
    '數': ['數學', '數字'], '答': ['回答', '答案'], '扇': ['扇子', '電扇'],
    '曲': ['歌曲', '彎曲'], '倒': ['倒水', '摔倒'], '校': ['學校', '校園'],
    '沖': ['沖水', '沖泡'], '胖': ['胖嘟嘟', '微胖'], '見': ['看見', '再見'],
    '節': ['節日', '春節'], '搶': ['搶答', '搶先'], '哪': ['哪裡', '哪些'],
    '苔': ['海苔', '青苔'], '讀': ['閱讀', '讀書'], '閒': ['清閒', '空間'],
    '肚': ['肚子', '肚皮'], '帶': ['帶路', '領帶'], '輕': ['輕輕', '年輕'],
    '圓': ['圓形', '湯圓'], '園': ['花園', '樂園'], '粒': ['米粒', '顆粒'],
    '蛋': ['雞蛋', '蛋糕'], '淡': ['淡水', '清淡'], '但': ['但是', '不但'],
    '快': ['快樂', '快速'], '筷': ['筷子', '竹筷'], '忘': ['忘記', '難忘'],
    '旺': ['興旺', '旺盛'], '撥': ['撥動', '點撥'], '波': ['波浪', '水波'],
    '坡': ['山坡', '下坡'], '師': ['老師', '醫師'], '獅': ['獅子', '舞獅'],
    '詩': ['唐詩', '詩人'], '異': ['奇異', '特異'], '對': ['對錯', '面對'],
    '隊': ['排隊', '隊伍'], '黃': ['黃色', '金黃'], '皇': ['皇帝', '皇后'],
    '名': ['名字', '姓名'], '明': ['明天', '光明'], '蒸': ['蒸氣', '清蒸'],
    '爭': ['競爭', '爭取'], '佛': ['彷彿', '佛像'], '扁': ['扁平', '扁豆'],
    '背': ['背包', '背書'], '降': ['降落', '下降'], '切': ['親切', '切菜'],
    '溜': ['溜冰', '溜滑梯'], '華': ['中華', '華麗'], '匙': ['湯匙', '鑰匙'],
    '間': ['房間', '時間'], '鑰': ['鑰匙', '鎖鑰'], '未': ['未來', '尚未'],
    '味': ['味道', '美味'], '鬱': ['鬱悶', '蔥鬱'], '遇': ['遇見', '遭遇'],
    '郁': ['濃郁', '馥郁'], '震': ['地震', '震動'], '鎮': ['城鎮', '小鎮'],
    '訊': ['訊息', '音訊'], '迅': ['迅速', '迅捷'], '訓': ['訓練', '特訓'],
    '堤': ['河堤', '堤防'], '題': ['題目', '問題'], '示': ['表示', '指示'],
    '勢': ['姿勢', '手勢'], '幻': ['幻想', '夢幻'], '換': ['交換', '更換'],
    '遍': ['普遍', '走遍'], '辨': ['分辨', '辨別'], '錶': ['手錶', '鐘錶'],
    '表': ['表現', '代表'], '遲': ['遲到', '延遲'], '池': ['池塘', '水池'],
    '既': ['既然', '既往'], '刺': ['刺繡', '魚刺'], '次': ['每次', '次序'],
    '盜': ['強盜', '盜賊'], '道': ['道路', '知道'], '沾': ['沾水', '沾光'],
    '占': ['占領', '占用'], '印': ['腳印', '列印'], '蔭': ['樹蔭', '綠蔭'],
    '醬': ['果醬', '醬油'], '議': ['建議', '會議'], '麵': ['麵包', '麵條'],
    '面': ['表面', '上面'], '壽': ['長壽', '壽司'], '授': ['教授', '傳授'],
    '醋': ['烏醋', '白醋'], '促': ['急促', '促進'], '阻': ['阻擋', '阻止'],
    '組': ['小組', '組合'], '尼': ['尼龍', '印尼'], '泥': ['泥土', '水泥'],
    '器': ['樂器', '電器'], '棄': ['放棄', '丟棄'], '京': ['北京', '南京'],
    '精': ['精神', '精彩'], '晴': ['晴天', '晴朗'], '情': ['心情', '感情'],
    '吉': ['吉祥', '吉利'], '級': ['年級', '高級'], '橋': ['木橋', '大橋'],
    '瞧': ['瞧見', '瞧一瞧'], '泰': ['國泰', '安泰'], '態': ['態度', '狀態'],
    '廟': ['寺廟', '廟宇'], '妙': ['奇妙', '美妙'], '埃': ['塵埃', '埃及'],
    '哀': ['哀傷', '悲哀'], '羅': ['羅列', '網羅'], '蘿': ['蘿蔔', '胡蘿蔔'],
    '窪': ['低窪', '水窪'], '挖': ['挖掘', '開挖'], '防': ['預防', '防備'],
    '房': ['房間', '房屋'], '潮': ['潮汐', '漲潮'], '嘲': ['嘲笑', '自嘲'],
    '瞬': ['瞬間', '一瞬間'], '順': ['順利', '順暢'], '驗': ['實驗', '體驗'],
    '燕': ['燕子', '海燕'], '牙': ['牙齒', '門牙'], '芽': ['發芽', '嫩芽'],
    '芝': ['芝麻', '靈芝'], '枝': ['樹枝', '枝葉'], '邁': ['豪邁', '年邁'],
    '賣': ['買賣', '拍賣'], '困': ['困難', '困住'], '睏': ['犯睏', '睏倦'],
    '榮': ['光榮', '榮譽'], '容': ['容易', '笑容'], '富': ['豐富', '財富'],
    '掉': ['掉落', '忘掉'], '釣': ['釣魚', '釣竿'], '深': ['深淺', '深海'],
    '伸': ['伸展', '伸手'], '鎖': ['門鎖', '上鎖'], '索': ['思索', '探索'],
    '汁': ['果汁', '湯汁'], '織': ['編織', '織布'], '迫': ['迫切', '強迫'],
    '破': ['打破', '破壞'], '盒': ['餐盒', '盒子'], '合': ['合作', '集合'],
    '妖': ['妖怪', '妖精'], '腰': ['彎腰', '腰帶'], '盯': ['盯著看', '緊盯'],
    '釘': ['鐵釘', '圖釘'], '蘑': ['蘑菇', '香菇'], '魔': ['魔法', '魔術'],
    '菇': ['香菇', '蘑菇'], '孤': ['孤單', '孤獨'], '綁': ['綁住', '綁鞋帶'],
    '榜': ['榜樣', '排行榜'], '盤': ['盤子', '鍵盤'], '磐': ['磐石', '安如磐石'],
    '青': ['青草', '青蛙'], '元': ['單元', '元旦'], '塊': ['一塊餅', '方塊'],
    '望': ['希望', '盼望'], '彌': ['彌補', '沙彌'], '易': ['容易', '交易'],
    '鳴': ['鳥鳴', '共鳴'], '位': ['座位', '位置'], '振': ['振作', '振動'],
    '提': ['提醒', '提高'], '喚': ['呼喚', '叫喚'], '變': ['改變', '變化'],
    '持': ['堅持', '維持'], '到': ['到達', '遲到'], '瞻': ['高瞻遠矚', '觀瞻'],
    '映': ['倒映', '反映'], '將': ['將來', '將軍'], '受': ['接受', '感受'],
    '趣': ['有趣', '興趣'], '祖': ['祖先', '祖國'], '霓': ['霓虹燈', '虹霓'],
    '氣': ['空氣', '天氣'], '經': ['經過', '已經'], '擎': ['引擎', '點擊'],
    '及': ['及時', '及格'], '僑': ['華僑', '僑胞'], '太': ['太陽', '太空'],
    '挨': ['挨近', '挨餓'], '螺': ['海螺', '螺絲'], '蛙': ['青蛙', '樹蛙'],
    '妨': ['妨礙', '何妨'], '朝': ['朝陽', '朝代'], '厭': ['討厭', '厭煩'],
    '崖': ['山崖', '懸崖'], '之': ['之後', '之間'], '脈': ['山脈', '脈絡'],
    '融': ['融合', '融化'], '副': ['副手', '一副'], '調': ['調整', '音調'],
    '身': ['身體', '全身'], '所': ['所以', '場所'], '知': ['知道', '知識'],
    '魄': ['氣魄', '魂魄'], '河': ['小河', '河水'], '邀': ['邀請', '邀約'],
    '丁': ['園丁', '布丁'], '磨': ['磨練', '磨刀'], '姑': ['姑姑', '姑娘'],
    '減': ['減少', '加減'], '喊': ['喊叫', '呼喊'], '識': ['認識', '知識'],
    '嘴': ['嘴巴', '嘴角'], '哥': ['哥哥', '表哥'], '百': ['一百', '百姓'],
    '趕': ['趕緊', '趕路'], '突': ['突然', '突破'], '口': ['入口', '門口'], '老': ['老師', '老人'], '目': ['題目', '目光'], '然': ['突然', '自然'], '念': ['思念', '念書'], '掌': ['手掌', '拍掌'], '首': ['首領', '首都'], '脖': ['脖子', '脖頸']
  };

  const SAFE_COMPOUND_WORDS = new Set([
    '現在', '存在', '標的', '酒吧', '吧檯', '呢絨', '和聲', '好玩', '好吃', '好看',
    '好久', '好學', '好勝', '很好', '很快', '正好', '剛好', '直尺', '直接', '一直',
    '正直', '真正', '真心', '真實', '推翻', '推進', '推廣', '推理', '猜一猜', '想一想', '看一看'
  ]);

  function isCleanCompoundWord(w, ch) {
    const clean = String(w || '').replace(/[？?_\s「」『』()（）]/g, '').trim();
    if (!clean || clean.length < 2 || clean.length > 4) return false;
    if (ch && !clean.includes(ch)) return false;
    if (!/^[\u4e00-\u9fff]+$/.test(clean)) return false;
    if (SAFE_COMPOUND_WORDS.has(clean)) return true;
    // Reject obvious particle/adverb fragment slices like 的猜, 字的, 推反, 謎給, 直搖
    if (/^[的了嗎呢吧呀啊哦喔直很太就才都卻並而被把給指是用]$/.test(clean[0])) return false;
    if (/^(用於|表示|代表|用來|可用|屬於|像|有|把|在|從|向|為)/.test(clean)) return false;
    if (/^[的了嗎呢吧呀啊哦喔給]$/.test(clean[clean.length - 1])) return false;
    if (clean === '推反') return false;
    return true;
  }

  function buildPairKey(chars) {
    return Array.from(new Set(chars.filter(Boolean))).sort().join('|');
  }

  const PAIR_DEF_BY_CHARS = new Map();
  const PAIR_DEF_LIST = [];
  ORE_PAIR_DEFS.forEach((def) => {
    if (def.skipAuto || !def.groups) return;
    const chars = def.groups.map((g) => g.char);
    const pKey = buildPairKey(chars);
    PAIR_DEF_BY_CHARS.set(pKey, def);
    PAIR_DEF_LIST.push({ chars, def, pKey });
  });

  function findOrePairDef(chA, chB) {
    const exact = PAIR_DEF_BY_CHARS.get(buildPairKey([chA, chB]));
    if (exact) return exact;
    // Also match 3-char group defs containing both chA and chB
    const superset = PAIR_DEF_LIST.find((entry) => entry.chars.includes(chA) && entry.chars.includes(chB));
    return superset ? superset.def : null;
  }

  function splitWordAroundChar(word, answer) {
    const idx = String(word || '').indexOf(answer);
    if (idx < 0) return null;
    return {
      before: word.slice(0, idx),
      after: word.slice(idx + answer.length),
      word,
      answer
    };
  }

  function buildOreFromDef(def, gradeKey, ln, isPriority) {
    const choices = def.groups.map((g) => g.char);
    const items = [];
    const summaryGroups = [];
    def.groups.forEach((g) => {
      const meta = (def.pairMeta || []).find((m) => m.char === g.char);
      const zyLabel = meta ? `・${meta.zhuyin}` : '';
      const radLabel = meta ? meta.radical.replace(/（.*）/, '') : '';
      summaryGroups.push({
        label: `${g.char}（${radLabel}${zyLabel}）`,
        words: g.words.slice()
      });
      g.words.forEach((w) => {
        const sp = splitWordAroundChar(w, g.char);
        if (!sp) return;
        items.push({
          ...sp,
          hint: `${g.hint}（${w}）！`
        });
      });
    });

    return {
      id: `cmp_o_${gradeKey}_l${ln}_${def.key.replace(/[^a-zA-Z0-9\u4e00-\u9fff]/g, '_')}`,
      lesson: LESSON_LABELS[gradeKey][ln],
      lessonNum: ln,
      priorityGroup: Boolean(isPriority),
      compareMode: 'form',
      compareKey: def.key,
      title: def.title,
      subtitle: def.subtitle,
      spokenKey: 'alchemy/compare-form-q.mp3',
      spokenPrompt: `${def.title.replace(/（.*?）/g, '')}，請把畫面上的造詞都選對國字吧！`,
      sharedPart: def.sharedPart,
      pairMeta: def.pairMeta,
      choices,
      items,
      summaryGroups
    };
  }

  // Extract a clean 2..3 char word containing `ch` from a curated/quoted word first
  function extractCleanWord(item, ch) {
    const answerZy = String(item.answerZhuyin || '').trim();
    const bonusTargetZy = item.bonus && item.bonus.targetZhuyin ? String(item.bonus.targetZhuyin).trim() : '';
    const bonusWord = item.bonus && item.bonus.answerWord ? String(item.bonus.answerWord).trim() : '';
    if (bonusWord && (!bonusTargetZy || bonusTargetZy === answerZy) && isCleanCompoundWord(bonusWord, ch)) {
      return bonusWord;
    }

    if (item.w1 && isCleanCompoundWord(String(item.w1).trim(), ch)) return String(item.w1).trim();
    if (item.w2 && isCleanCompoundWord(String(item.w2).trim(), ch)) return String(item.w2).trim();

    const sp1 = String(item.spokenAnswer1 || '');
    const m = sp1.match(/「([^」]{2,6})」/);
    if (m && isCleanCompoundWord(m[1], ch)) return m[1];

    const swRaw = String(item.spokenWord || '').trim();
    const sw = swRaw.includes('的') ? swRaw.split('的')[0].trim() : swRaw.replace(/^.*的/, '').trim();
    if (isCleanCompoundWord(sw, ch)) return sw;

    if (EXTRA_CHAR_WORDS[ch] && EXTRA_CHAR_WORDS[ch][0]) return EXTRA_CHAR_WORDS[ch][0];

    const b = String(item.sentenceBefore || '');
    const a = String(item.sentenceAfter || '');
    const tailMatch = b.match(/([\u4e00-\u9fff]{1,2})$/);
    const headMatch = a.match(/^([\u4e00-\u9fff]{1,2})/);
    if (tailMatch && tailMatch[1].length >= 1) {
      const candidate = tailMatch[1].slice(-1) + ch;
      if (isCleanCompoundWord(candidate, ch)) return candidate;
    }
    if (headMatch && headMatch[1].length >= 1) {
      const candidate = ch + headMatch[1].slice(0, 1);
      if (isCleanCompoundWord(candidate, ch)) return candidate;
    }
    return `${ch}詞`;
  }

  function extractCharWordsForOre(ch, existingItem, isPrimary) {
    const words = [];
    const seen = new Set();
    const pushW = (w) => {
      const clean = String(w || '').replace(/[？?_\s「」『』()（）]/g, '').trim();
      if (!isCleanCompoundWord(clean, ch) || seen.has(clean)) return;
      seen.add(clean);
      words.push(clean);
    };

    // 1. Prioritize curated, MOE-accurate words first so sentence fragments like 的猜/字的 never appear
    (EXTRA_CHAR_WORDS[ch] || []).forEach(pushW);

    // 2. Supplement only with explicit clean words (spokenWord / radicalQuiz.answerWord / quoted words), NEVER raw prevC+ch slices
    if (isPrimary && existingItem) {
      const sw = String(existingItem.spokenWord || '');
      const swClean = sw.includes('的') ? sw.split('的')[0] : sw;
      pushW(swClean);
      if (existingItem.knowledge) {
        String(existingItem.knowledge).split(/[、，。；：「」『』（）\s]+/).forEach(pushW);
      }
    } else if (!isPrimary && existingItem && existingItem.radicalQuiz) {
      pushW(existingItem.radicalQuiz.answerWord);
    }

    return words.slice(0, 2);
  }

  function convertPotionsForGrade(gradeKey) {
    const list = data[gradeKey].potions || [];
    const preservedCompare = list.filter((p) => p && p.compareMode === 'pronunciation');
    const legacyList = list.filter((p) => p && !p.compareMode);

    const out = [];
    const priorityOrder = POTION_PRIORITY;

    [7, 8, 9, 10, 11, 12].forEach((ln) => {
      const lessonPreserved = preservedCompare.filter((p) => Number(p.lessonNum) === ln);
      const coveredChars = new Set();
      lessonPreserved.forEach((p) => {
        String(p.char || '').split(/[／/]/).forEach((c) => {
          const t = c.trim();
          if (t) coveredChars.add(t);
        });
      });

      const lessonLegacy = legacyList.filter((p) => Number(p.lessonNum) === ln);
      const polyItems = [];
      const singleEntries = [];
      const seenChars = new Set();

      lessonLegacy.forEach((item) => {
        const ch = String(item.char || '').trim();
        if (!ch || seenChars.has(ch) || coveredChars.has(ch)) return;
        seenChars.add(ch);

        const poly = !FORCE_SINGLE_CHARS.has(ch) ? POLY_BANK[ch] : null;
        if (poly && Array.isArray(poly.readings) && poly.readings.length >= 2) {
          const allWordsValid = poly.readings.every((r) => r.words.length >= 1 && r.words.every((w) => w.includes(ch)));
          if (allWordsValid) {
            const choices = poly.readings.map((r) => r.zy);
            const cmpItems = [];
            const summaryGroups = [];
            poly.readings.forEach((r) => {
              summaryGroups.push({ label: `${ch} ${r.zy}`, words: r.words.slice() });
              r.words.forEach((w) => {
                cmpItems.push({
                  word: w,
                  targetChar: ch,
                  answer: r.zy,
                  hint: `「${w}」的「${ch}」代表「${r.note}」，念 ${r.zy}！`
                });
              });
            });
            polyItems.push({
              id: `cmp_p_${gradeKey}_l${ln}_${ch}`,
              lesson: LESSON_LABELS[gradeKey][ln],
              lessonNum: ln,
              priorityGroup: true,
              compareMode: 'pronunciation',
              char: ch,
              title: poly.title || `比一比字音：「${ch}」有多個讀音（${cmpItems.length} 詞同頁挑戰）`,
              subtitle: poly.subtitle || `${poly.readings.map((r) => `${r.zy}（${r.note}）`).join('；')}。把這 ${cmpItems.length} 個詞語在同一頁選對讀音！`,
              spokenKey: 'alchemy/compare-pron-q.mp3',
              spokenPrompt: `比一比字音大挑戰！「${ch}」有好幾種讀音，請把畫面上的詞語一起選出正確注音！`,
              choices,
              items: cmpItems,
              summaryGroups
            });
            return;
          }
        }

        // Single-reading生字 -> group 4 words on one same-page challenge!
        const word = extractCleanWord(item, ch);
        const answerZy = String(item.answerZhuyin || '').trim();
        const wrongOpt = (item.options || []).find((o) => o && o.zhuyin && o.zhuyin !== answerZy);
        const wrongZy = wrongOpt ? wrongOpt.zhuyin : `${answerZy}`;
        if (word.includes(ch) && answerZy && wrongZy && answerZy !== wrongZy) {
          singleEntries.push({
            word,
            targetChar: ch,
            choices: [answerZy, wrongZy],
            answer: answerZy,
            hint: `「${word}」的「${ch}」念 ${answerZy}（${item.tip || `${ch} 的正確讀音是 ${answerZy}`}）`
          });
        }
      });

      // Assemble prioritized polyphones + preserved items (like 好, 當／清)
      const combinedPriority = [...lessonPreserved, ...polyItems];
      const prioChars = priorityOrder[`${gradeKey}:${ln}`] || [];
      combinedPriority.sort((a, b) => {
        const ia = prioChars.indexOf(a.char);
        const ib = prioChars.indexOf(b.char);
        const ra = ia >= 0 ? ia : 999;
        const rb = ib >= 0 ? ib : 999;
        return ra - rb;
      });
      combinedPriority.forEach((p) => { p.priorityGroup = true; });
      out.push(...combinedPriority);

      // Chunk single-reading entries into balanced groups of 4 (never leave a 1-item tail)
      if (singleEntries.length > 0) {
        const chunks = [];
        for (let i = 0; i < singleEntries.length; i += 4) {
          chunks.push(singleEntries.slice(i, i + 4));
        }
        if (chunks.length >= 2 && chunks[chunks.length - 1].length === 1) {
          const orphan = chunks.pop()[0];
          chunks[chunks.length - 1].push(orphan);
        }
        chunks.forEach((chunk, idx) => {
          const charList = chunk.map((c) => c.targetChar).join('、');
          out.push({
            id: `cmp_p_${gradeKey}_l${ln}_batch_${idx + 1}`,
            lesson: LESSON_LABELS[gradeKey][ln],
            lessonNum: ln,
            priorityGroup: false,
            compareMode: 'pronunciation',
            char: charList,
            title: `課本生字注音同頁特訓（${chunk.map((c) => `「${c.targetChar}」`).join('')}）`,
            subtitle: `一起把這 ${chunk.length} 個生字的詞語擺在同一頁，仔細分辨正確的注音聲調與韻母！`,
            spokenKey: '',
            ttsOnly: true,
            spokenPrompt: '課本生字注音大挑戰！請替畫面上每個詞語，選出正確的注音吧！',
            items: chunk,
            summaryGroups: [
              {
                label: `${LESSON_LABELS[gradeKey][ln]} 重點複習（第 ${idx + 1} 組）`,
                words: chunk.map((c) => `${c.word}（${c.answer}）`)
              }
            ]
          });
        });
      }
    });

    data[gradeKey].potions = out;
  }

  function convertOresForGrade(gradeKey) {
    const list = data[gradeKey].ores || [];
    const preservedCompare = list.filter((o) => o && o.compareMode === 'form');
    const legacyList = list.filter((o) => o && !o.compareMode);
    const out = [];

    [7, 8, 9, 10, 11, 12].forEach((ln) => {
      const lessonPreserved = preservedCompare.filter((o) => Number(o.lessonNum) === ln);
      const usedPairKeys = new Set();
      lessonPreserved.forEach((o) => {
        if (Array.isArray(o.choices)) usedPairKeys.add(buildPairKey(o.choices));
      });

      const lessonLegacy = legacyList.filter((o) => Number(o.lessonNum) === ln);
      const generated = [];

      lessonLegacy.forEach((item) => {
        const chA = String(item.answerChar || '').trim();
        let chB = item.radicalQuiz && item.radicalQuiz.answerChar ? String(item.radicalQuiz.answerChar).trim() : '';
        if (!chB || chB === chA) {
          chB = (item.options || []).find((c) => c && c !== chA) || '';
        }
        if (!chA || !chB || chA === chB) return;

        // Skip pairs already covered by preserved v28 compare sets (筒/洞, 當/常, 客/容)
        const pairKey2 = buildPairKey([chA, chB]);
        if (usedPairKeys.has(pairKey2)) return;

        // Check curated ORE_PAIR_BANK
        const curated = findOrePairDef(chA, chB);
        if (curated) {
          if (usedPairKeys.has(buildPairKey(curated.groups.map((g) => g.char)))) return;
          usedPairKeys.add(buildPairKey(curated.groups.map((g) => g.char)));
          usedPairKeys.add(pairKey2);
          const isPrio = Array.isArray(curated.priorityGrades) && curated.priorityGrades.includes(`${gradeKey}:${ln}`);
          generated.push(buildOreFromDef(curated, gradeKey, ln, isPrio));
          return;
        }

        // Universal same-page pair builder for all remaining legacy ores
        usedPairKeys.add(pairKey2);
        const wordsA = extractCharWordsForOre(chA, item, true);
        const wordsB = extractCharWordsForOre(chB, item, false);
        const pairItems = [];
        const radB = item.radicalQuiz && item.radicalQuiz.answerRadical ? item.radicalQuiz.answerRadical : '辨析字';
        const radAHint = item.knowledge ? String(item.knowledge).split('；')[0] : `正確本字「${chA}」`;

        wordsA.forEach((w) => {
          const sp = splitWordAroundChar(w, chA);
          if (sp) pairItems.push({ ...sp, hint: `${radAHint}（${w}）！` });
        });
        wordsB.forEach((w) => {
          const sp = splitWordAroundChar(w, chB);
          if (sp) pairItems.push({ ...sp, hint: `「${w}」是 ${radB} 的「${chB}」！` });
        });

        // Guarantee valid same-page compare item with >=2 distinct answers
        if (pairItems.length >= 2 && new Set(pairItems.map((it) => it.answer)).size >= 2) {
          const descA = wordsA.join('、');
          const descB = wordsB.join('、');
          const zyA = item.zhuyin || (window.ZhuyinRuby && window.ZhuyinRuby.getZhuyin(chA)) || '';
          const zyB = (window.ZhuyinRuby && window.ZhuyinRuby.getZhuyin(chB)) || item.zhuyin || '';
          generated.push({
            id: `cmp_o_${gradeKey}_l${ln}_${chA}_${chB}`,
            lesson: LESSON_LABELS[gradeKey][ln],
            lessonNum: ln,
            priorityGroup: false,
            compareMode: 'form',
            compareKey: `${chA}／${chB}`,
            title: `比一比字形：「${chA}」vs「${chB}」（${pairItems.length} 詞同頁挑戰）`,
            subtitle: item.knowledge || `把讀音相近的「${chA}」和「${chB}」擺在同一頁，比較它們的部首與造詞差異！`,
            spokenKey: 'alchemy/compare-form-q.mp3',
            spokenPrompt: `比一比字形大挑戰！請幫畫面上的「${chA}」與「${chB}」造詞全部選對國字！`,
            zhuyinTag: `🔍 同音／形近對照：${zyA}`,
            pairMeta: [
              { char: chA, zhuyin: zyA, radical: '目標本字', desc: descA },
              { char: chB, zhuyin: zyB, radical: radB, desc: descB }
            ],
            choices: [chA, chB],
            items: pairItems,
            summaryGroups: [
              { label: `${chA}（${zyA}）`, words: wordsA },
              { label: `${chB}（${zyB ? `${zyB}・` : ''}${radB}）`, words: wordsB }
            ]
          });
        }
      });

      const lessonOres = [...lessonPreserved, ...generated];
      const prioOrder = ORE_PRIORITY[`${gradeKey}:${ln}`] || [];
      lessonOres.sort((a, b) => {
        const ka = a.compareKey || (Array.isArray(a.choices) ? a.choices.join('／') : '');
        const kb = b.compareKey || (Array.isArray(b.choices) ? b.choices.join('／') : '');
        const ia = prioOrder.indexOf(ka);
        const ib = prioOrder.indexOf(kb);
        const ra = ia >= 0 ? ia : (a.priorityGroup ? 50 : 999);
        const rb = ib >= 0 ? ib : (b.priorityGroup ? 50 : 999);
        return ra - rb;
      });
      out.push(...lessonOres);
    });

    data[gradeKey].ores = out;
  }

  convertPotionsForGrade('g2');
  convertPotionsForGrade('g4');
  convertOresForGrade('g2');
  convertOresForGrade('g4');
})();
