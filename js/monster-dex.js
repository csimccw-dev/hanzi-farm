window.MonsterDex = (() => {
  const ELEMENTS = {
    fire:    { id: 'fire',    label: '火炎', emoji: '🔥', color: '#EF4444' },
    water:   { id: 'water',   label: '碧水', emoji: '💧', color: '#3B82F6' },
    grass:   { id: 'grass',   label: '翠草', emoji: '🌿', color: '#22C55E' },
    thunder: { id: 'thunder', label: '雷電', emoji: '⚡', color: '#EAB308' },
    ice:     { id: 'ice',     label: '冰霜', emoji: '❄️', color: '#38BDF8' },
    rock:    { id: 'rock',    label: '岩土', emoji: '🪨', color: '#D97706' },
    wind:    { id: 'wind',    label: '疾風', emoji: '🌪️', color: '#10B981' },
    light:   { id: 'light',   label: '聖光', emoji: '☀️', color: '#F59E0B' },
    dark:    { id: 'dark',    label: '幽暗', emoji: '🌙', color: '#7C3AED' },
    star:    { id: 'star',    label: '星界', emoji: '✨', color: '#EC4899' }
  };

  const RARITIES = {
    N:   { id: 'N',   label: '普通', color: '#64748B', bg: '#F1F5F9' },
    R:   { id: 'R',   label: '稀有', color: '#2563EB', bg: '#DBEAFE' },
    SR:  { id: 'SR',  label: '史詩', color: '#9333EA', bg: '#F3E8FF' },
    SSR: { id: 'SSR', label: '傳說', color: '#D97706', bg: '#FEF3C7' }
  };

  // 100 distinct illustrated chibi RPG monsters matching images/monsters/dex/m001.png..m100.png
  const CATALOG_SPECS = [
    // 🔥 Fire (001-010)
    { name: '紅鎧焰劍士', element: 'fire', speciesLabel: '烈焰騎士', rarity: 'R' },
    { name: '熔岩火冠泥', element: 'fire', speciesLabel: '熔岩泥怪', rarity: 'N' },
    { name: '爆炎小霸王龍', element: 'fire', speciesLabel: '火龍幼獸', rarity: 'R' },
    { name: '辣椒惡魔仔', element: 'fire', speciesLabel: '辛辣小妖', rarity: 'N' },
    { name: '熾羽火貓頭鷹', element: 'fire', speciesLabel: '火羽猛禽', rarity: 'R' },
    { name: '火山熔岩蟹', element: 'fire', speciesLabel: '熔甲巨蟹', rarity: 'N' },
    { name: '燃燒火炬樹人', element: 'fire', speciesLabel: '烈火樹精', rarity: 'SR' },
    { name: '紅寶焰鍬形蟲', element: 'fire', speciesLabel: '熾熱甲蟲', rarity: 'R' },
    { name: '黑曜熔岩牛', element: 'fire', speciesLabel: '炎角狂牛', rarity: 'SR' },
    { name: '赤焰龍王', element: 'fire', speciesLabel: '遠古火龍王', rarity: 'SSR' },

    // 💧 Water (011-020)
    { name: '泡泡章魚弟', element: 'water', speciesLabel: '深海軟足', rarity: 'N' },
    { name: '珊瑚海龜獸', element: 'water', speciesLabel: '珊瑚龜靈', rarity: 'N' },
    { name: '水母法師靈', element: 'water', speciesLabel: '水系魔法師', rarity: 'R' },
    { name: '微笑珍珠貝', element: 'water', speciesLabel: '珍珠貝靈', rarity: 'N' },
    { name: '海星忍者星', element: 'water', speciesLabel: '海星忍者', rarity: 'R' },
    { name: '噴水胖鯨寶', element: 'water', speciesLabel: '海洋鯨豚', rarity: 'R' },
    { name: '深海電鰻龍', element: 'water', speciesLabel: '海蛇蛟龍', rarity: 'SR' },
    { name: '螺殼寄居騎士', element: 'water', speciesLabel: '海螺鎧甲蟹', rarity: 'SR' },
    { name: '晶透藍海馬', element: 'water', speciesLabel: '水晶海馬', rarity: 'R' },
    { name: '深海海妖皇', element: 'water', speciesLabel: '滄溟章魚王', rarity: 'SSR' },

    // 🌿 Grass (021-030)
    { name: '紅傘毒菇仔', element: 'grass', speciesLabel: '蘑菇史萊姆', rarity: 'N' },
    { name: '橡實盔松鼠', element: 'grass', speciesLabel: '森林勇者', rarity: 'N' },
    { name: '大口豬籠草', element: 'grass', speciesLabel: '食蟲花怪', rarity: 'N' },
    { name: '拳擊仙人掌', element: 'grass', speciesLabel: '沙丘格鬥家', rarity: 'R' },
    { name: '苔蘚小刺蝟', element: 'grass', speciesLabel: '翠苔刺蝟', rarity: 'N' },
    { name: '蒲公英毛球', element: 'grass', speciesLabel: '花絮精靈', rarity: 'R' },
    { name: '向日葵花仙', element: 'grass', speciesLabel: '陽光花仙子', rarity: 'R' },
    { name: '翡翠武士兜蟲', element: 'grass', speciesLabel: '森之武士', rarity: 'SR' },
    { name: '竹筍小忍者', element: 'grass', speciesLabel: '竹林忍者', rarity: 'SR' },
    { name: '櫻翼蝶后', element: 'grass', speciesLabel: '百花女王', rarity: 'SSR' },

    // ⚡ Thunder (031-040)
    { name: '蒼空閃電龍', element: 'thunder', speciesLabel: '閃電飛龍', rarity: 'R' },
    { name: '電池耳雷兔', element: 'thunder', speciesLabel: '蓄電小兔', rarity: 'N' },
    { name: '電流小壁虎', element: 'thunder', speciesLabel: '閃電爬蟲', rarity: 'N' },
    { name: '齒輪發條機', element: 'thunder', speciesLabel: '發條機器人', rarity: 'R' },
    { name: '磁鐵幽靈怪', element: 'thunder', speciesLabel: '電磁靈體', rarity: 'R' },
    { name: '雙尾雷電狐', element: 'thunder', speciesLabel: '疾電妖狐', rarity: 'SR' },
    { name: '霓虹電鰩魚', element: 'thunder', speciesLabel: '電光鬼蝠鰩', rarity: 'R' },
    { name: '雷雲捲角羊', element: 'thunder', speciesLabel: '雲雷綿羊', rarity: 'N' },
    { name: '金鐘電精靈', element: 'thunder', speciesLabel: '古鐘器靈', rarity: 'SR' },
    { name: '狂雷巨熊皇', element: 'thunder', speciesLabel: '雷霆戰熊王', rarity: 'SSR' },

    // ❄️ Ice (041-050)
    { name: '圍巾雪人法師', element: 'ice', speciesLabel: '雪球法師', rarity: 'N' },
    { name: '冰冠企鵝王', element: 'ice', speciesLabel: '寒冰企鵝', rarity: 'R' },
    { name: '冰晶尾雪狐', element: 'ice', speciesLabel: '霜雪靈狐', rarity: 'R' },
    { name: '冰甲小北極熊', element: 'ice', speciesLabel: '冰晶戰熊', rarity: 'R' },
    { name: '白牙幼海象', element: 'ice', speciesLabel: '極地海象', rarity: 'N' },
    { name: '尖刺雪球海膽', element: 'ice', speciesLabel: '冰棘刺球', rarity: 'N' },
    { name: '極光角獨角鯨', element: 'ice', speciesLabel: '極光海鯨', rarity: 'SR' },
    { name: '冰斧雪怪仔', element: 'ice', speciesLabel: '雪山戰士', rarity: 'R' },
    { name: '霜紋寒冰蛾', element: 'ice', speciesLabel: '雪花天蛾', rarity: 'SR' },
    { name: '極冰水晶龍', element: 'ice', speciesLabel: '冰河巨龍', rarity: 'SSR' },

    // 🪨 Rock (051-060)
    { name: '晶石苔岩巨人', element: 'rock', speciesLabel: '苔岩魔像', rarity: 'R' },
    { name: '鑽石鱗穿山甲', element: 'rock', speciesLabel: '晶鱗獸', rarity: 'R' },
    { name: '紫晶黑曜蠍', element: 'rock', speciesLabel: '岩蠍魔獸', rarity: 'R' },
    { name: '紫晶殼蝸牛', element: 'rock', speciesLabel: '礦石蝸牛', rarity: 'N' },
    { name: '陶土小兵衛', element: 'rock', speciesLabel: '陶俑戰士', rarity: 'N' },
    { name: '琥珀金甲蟲', element: 'rock', speciesLabel: '琥珀聖甲蟲', rarity: 'N' },
    { name: '貪吃寶箱怪', element: 'rock', speciesLabel: '擬態寶箱', rarity: 'SR' },
    { name: '金沙漏精靈', element: 'rock', speciesLabel: '砂時元素靈', rarity: 'SR' },
    { name: '浮空符文石碑', element: 'rock', speciesLabel: '古代遺蹟石', rarity: 'R' },
    { name: '雙頭鑽石龍', element: 'rock', speciesLabel: '雙首晶龍皇', rarity: 'SSR' },

    // 🌪️ Wind (061-070)
    { name: '飛翼白綿羊', element: 'wind', speciesLabel: '雲朵飛羊', rarity: 'N' },
    { name: '摺紙翼妖精', element: 'wind', speciesLabel: '紙翼精靈', rarity: 'R' },
    { name: '風車尾藍雀', element: 'wind', speciesLabel: '林間鳴雀', rarity: 'N' },
    { name: '旋風小陀螺', element: 'wind', speciesLabel: '龍捲氣旋靈', rarity: 'R' },
    { name: '翠羽青風蛇', element: 'wind', speciesLabel: '風翼飛蛇', rarity: 'R' },
    { name: '葉傘種子精', element: 'wind', speciesLabel: '乘風果實', rarity: 'N' },
    { name: '白翼小飛馬', element: 'wind', speciesLabel: '天馬幼駒', rarity: 'SR' },
    { name: '迅劍老鷹俠', element: 'wind', speciesLabel: '蒼鷹劍士', rarity: 'SR' },
    { name: '彩虹天空鸚鵡', element: 'wind', speciesLabel: '彩羽神鳥', rarity: 'R' },
    { name: '青龍御風神', element: 'wind', speciesLabel: '東方青龍', rarity: 'SSR' },

    // ☀️ Light (071-080)
    { name: '草莓蛋糕泥', element: 'light', speciesLabel: '甜點史萊姆', rarity: 'N' },
    { name: '糖霜飛天甜甜龍', element: 'light', speciesLabel: '烘焙飛龍', rarity: 'R' },
    { name: '焦糖布丁王', element: 'light', speciesLabel: '布丁國王', rarity: 'N' },
    { name: '薑餅餅乾騎士', element: 'light', speciesLabel: '餅乾勇者', rarity: 'R' },
    { name: '甜筒冰淇淋怪', element: 'light', speciesLabel: '冰品雪怪', rarity: 'N' },
    { name: '馬卡龍小天使', element: 'light', speciesLabel: '甜蜜天使', rarity: 'R' },
    { name: '珍珠奶茶精靈', element: 'light', speciesLabel: '茶飲小精靈', rarity: 'R' },
    { name: '輝煌金獅鷲', element: 'light', speciesLabel: '黃金獅鷲', rarity: 'SR' },
    { name: '晨曦聖獨角獸', element: 'light', speciesLabel: '聖光獨角獸', rarity: 'SR' },
    { name: '九尾金陽狐', element: 'light', speciesLabel: '九尾太陽狐', rarity: 'SSR' },

    // 🌙 Dark (081-090)
    { name: '紫帽星杖法師', element: 'dark', speciesLabel: '暗夜魔法師', rarity: 'R' },
    { name: '頑皮南瓜小魔', element: 'dark', speciesLabel: '南瓜惡魔', rarity: 'N' },
    { name: '魔女黑貓咪', element: 'dark', speciesLabel: '黑貓巫女', rarity: 'R' },
    { name: '紅披風小蝙蝠', element: 'dark', speciesLabel: '吸血蝙蝠', rarity: 'N' },
    { name: '繃帶木乃伊犬', element: 'dark', speciesLabel: '幽境小犬', rarity: 'N' },
    { name: '提燈幽靈怪', element: 'dark', speciesLabel: '提燈小鬼', rarity: 'R' },
    { name: '吐絲紫蜘蛛', element: 'dark', speciesLabel: '夜影織網蛛', rarity: 'N' },
    { name: '搖滾骷髏吉他手', element: 'dark', speciesLabel: '骷髏樂手', rarity: 'SR' },
    { name: '露齒墨紫泥怪', element: 'dark', speciesLabel: '暗影史萊姆', rarity: 'R' },
    { name: '弦月夜渡鴉', element: 'dark', speciesLabel: '月光暗鴉皇', rarity: 'SSR' },

    // ✨ Star (091-100)
    { name: '土星環水母', element: 'star', speciesLabel: '行星水母', rarity: 'N' },
    { name: '流星尾星狐', element: 'star', speciesLabel: '星焰靈狐', rarity: 'R' },
    { name: '月神星象兔', element: 'star', speciesLabel: '月兔先知', rarity: 'SR' },
    { name: '星座小麒麟', element: 'star', speciesLabel: '星輝瑞獸', rarity: 'SR' },
    { name: '太空衣香菇仔', element: 'star', speciesLabel: '星際菇菇', rarity: 'N' },
    { name: '黑洞魔法黑貓', element: 'star', speciesLabel: '重力星貓', rarity: 'R' },
    { name: '彗星飛魚仔', element: 'star', speciesLabel: '星辰飛魚', rarity: 'N' },
    { name: '銀河星雲貓頭鷹', element: 'star', speciesLabel: '星雲智者', rarity: 'R' },
    { name: '彩虹不死聖鳥', element: 'star', speciesLabel: '七彩鳳凰', rarity: 'SR' },
    { name: '星穹銀河神龍', element: 'star', speciesLabel: '銀河星龍皇', rarity: 'SSR' }
  ];

  const MONSTERS = CATALOG_SPECS.map((spec, idx) => {
    const id = `m${String(idx + 1).padStart(3, '0')}`;
    const elem = ELEMENTS[spec.element] || ELEMENTS.fire;
    const rarityObj = RARITIES[spec.rarity] || RARITIES.N;
    return {
      id,
      num: idx + 1,
      name: spec.name,
      element: elem.id,
      elemLabel: elem.label,
      elemEmoji: elem.emoji,
      species: id,
      speciesLabel: spec.speciesLabel,
      rarity: rarityObj.id,
      rarityLabel: rarityObj.label,
      imgSrc: `./images/monsters/dex/${id}.png?v=60`
    };
  });

  const MONSTER_MAP = {};
  MONSTERS.forEach((m) => {
    MONSTER_MAP[m.id] = m;
  });

  function getById(id) {
    return MONSTER_MAP[id] || MONSTERS[0];
  }

  function getTotalCount() {
    return MONSTERS.length;
  }

  function pickRandom({ isBoss = false, excludeId = null, collectedMap = {} } = {}) {
    let pool = MONSTERS.filter((m) => m.id !== excludeId);
    if (pool.length === 0) pool = MONSTERS;

    const weighted = [];
    pool.forEach((m) => {
      const owned = Boolean(collectedMap && collectedMap[m.id] && collectedMap[m.id].count > 0);
      let weight = owned ? 1 : 2;
      if (isBoss) {
        if (m.rarity === 'SSR') weight *= 4;
        else if (m.rarity === 'SR') weight *= 2;
      }
      for (let i = 0; i < weight; i += 1) {
        weighted.push(m);
      }
    });
    return weighted[Math.floor(Math.random() * weighted.length)] || pool[0];
  }

  function renderSvg(id, opts = {}) {
    const m = getById(id);
    const size = Number(opts.size) || 120;
    const loadingAttr = opts.eager ? 'eager' : 'lazy';
    const safeName = String(m.name || '').replace(/"/g, '&quot;');
    return `<img class="monster-dex-img" src="${m.imgSrc}" alt="${safeName}" width="${size}" height="${size}" loading="${loadingAttr}" draggable="false">`;
  }

  return {
    ELEMENTS,
    RARITIES,
    MONSTERS,
    getById,
    getTotalCount,
    pickRandom,
    renderSvg
  };
})();
