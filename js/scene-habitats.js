// v92 Per-Tile Pixel-Verified Walkable & Habitat Zones for All 72 Isometric Diorama Tiles
// Coordinates are percentages (0..100) within each lesson tile, anchored at the animal's feet.
window.SceneHabitats = (() => {
  const SPECIES_PREFS = {
    duck: ['water', 'meadow', 'ground'],
    clownfish: ['water', 'ground'],
    turtle: ['water', 'ground'],
    octopus: ['water', 'ground'],
    seal: ['water', 'ground', 'meadow'],
    penguin: ['water', 'ground', 'meadow'],
    sheep: ['meadow', 'paddock', 'ground'],
    rabbit: ['paddock', 'meadow', 'ground'],
    owl: ['perch', 'meadow', 'ground'],
    fox: ['meadow', 'ground', 'paddock'],
    squirrel: ['meadow', 'ground', 'paddock'],
    monkey: ['meadow', 'ground', 'paddock'],
    deer: ['meadow', 'ground', 'paddock'],
    panda: ['meadow', 'ground', 'paddock'],
    polarbear: ['meadow', 'ground', 'paddock'],
    giraffe: ['meadow', 'ground', 'paddock'],
    elephant: ['meadow', 'ground', 'paddock'],
    lion: ['meadow', 'ground', 'paddock']
  };

  // All 6 grades x 12 tiles verified against iso-mural-g1..g6.jpg (excluding roofs, stairs, canopies, clouds, walls)
  const TILE_HABITATS = {
    1: {
      0: [ // L1 Red Barn & Fenced Hay Yard
        { type: 'paddock', label: '穀倉柵欄', poly: [[8, 86], [29, 73], [56, 87], [33, 96], [10, 93]] },
        { type: 'paddock', label: '穀倉東院', poly: [[61, 75], [84, 59], [95, 67], [77, 85], [62, 81]] },
        { type: 'meadow', label: '牧場草坪', poly: [[44, 91], [82, 83], [96, 94], [64, 97]] }
      ],
      1: [ // L2 Windmill Hill
        { type: 'paddock', label: '牧場西圍欄', poly: [[4, 72], [25, 62], [32, 80], [14, 92], [4, 88]] },
        { type: 'meadow', label: '風車青草坡', poly: [[36, 85], [56, 77], [94, 83], [94, 96], [42, 96]] }
      ],
      2: [ // L3 Daisy Meadow
        { type: 'meadow', label: '雛菊大草原', poly: [[8, 48], [44, 38], [93, 60], [92, 94], [12, 94]] },
        { type: 'ground', label: '花田小徑', poly: [[26, 72], [56, 54], [78, 70], [42, 88]] }
      ],
      3: [ // L4 Creek & Wooden Bridge
        { type: 'water', label: '小溪下游', poly: [[52, 70], [86, 51], [96, 74], [74, 95], [50, 86]] },
        { type: 'water', label: '上游溪畔', poly: [[10, 14], [52, 12], [40, 35], [10, 36]] },
        { type: 'meadow', label: '溪畔綠地', poly: [[8, 63], [36, 54], [65, 92], [28, 96], [8, 88]] },
        { type: 'ground', label: '木橋步道', poly: [[27, 54], [46, 44], [72, 50], [52, 61]] }
      ],
      4: [ // L5 Hay Meadow & Brook
        { type: 'paddock', label: '乾草捲圍欄', poly: [[10, 46], [62, 24], [94, 49], [54, 79], [10, 72]] },
        { type: 'water', label: '田邊清溪', poly: [[14, 93], [75, 68], [94, 75], [38, 97]] }
      ],
      5: [ // L6 Thatched Cottage
        { type: 'ground', label: '農舍石板庭', poly: [[44, 84], [78, 66], [95, 81], [72, 96], [42, 95]] },
        { type: 'meadow', label: '花圃草地', poly: [[8, 70], [32, 83], [37, 95], [8, 94]] }
      ],
      6: [ // L7 Wooden Coop Pen
        { type: 'paddock', label: '木柵小院', poly: [[28, 56], [58, 43], [89, 63], [58, 83], [26, 68]] },
        { type: 'meadow', label: '圍欄外草地', poly: [[10, 77], [42, 85], [92, 83], [92, 96], [12, 96]] }
      ],
      7: [ // L8 Apple Orchard
        { type: 'meadow', label: '蘋果園草坪', poly: [[10, 67], [44, 56], [93, 68], [92, 94], [10, 92]] }
      ],
      8: [ // L9 Cornfield & Stream
        { type: 'water', label: '農田灌溉河', poly: [[8, 53], [73, 12], [89, 18], [16, 65]] },
        { type: 'meadow', label: '稻草人草坪', poly: [[68, 48], [94, 42], [94, 88], [68, 92]] }
      ],
      9: [ // L10 Hobbit Burrows Meadow
        { type: 'meadow', label: '土丘青草坡', poly: [[10, 81], [54, 73], [94, 77], [94, 95], [10, 95]] }
      ],
      10: [ // L11 Rose Archway Avenue
        { type: 'ground', label: '花門石子路', poly: [[24, 64], [54, 54], [90, 89], [52, 96]] },
        { type: 'meadow', label: '門旁嫩草地', poly: [[8, 58], [26, 69], [36, 94], [8, 94]] }
      ],
      11: [ // L12 Brick Belfry Plaza
        { type: 'ground', label: '鐘樓石廣場', poly: [[18, 84], [48, 78], [94, 84], [76, 97], [18, 95]] },
        { type: 'meadow', label: '鐘樓綠草坪', poly: [[8, 50], [34, 44], [42, 74], [8, 82]] }
      ]
    },
    2: {
      0: [ // L1 Lighthouse & Sea
        { type: 'water', label: '燈塔湛藍灣', poly: [[8, 22], [42, 24], [37, 88], [92, 87], [92, 96], [8, 95]] },
        { type: 'ground', label: '燈塔岩石岸', poly: [[40, 68], [82, 68], [82, 80], [42, 80]] }
      ],
      1: [ // L2 Rainbow Bridge & Bay
        { type: 'water', label: '彩虹橋海域', poly: [[8, 18], [76, 14], [55, 57], [8, 59]] },
        { type: 'water', label: '橋下淺海灣', poly: [[8, 78], [32, 74], [52, 94], [8, 95]] },
        { type: 'meadow', label: '貝殼細沙灘', poly: [[66, 54], [95, 36], [95, 92], [58, 94]] }
      ],
      2: [ // L3 Sunny Beach Umbrellas
        { type: 'meadow', label: '晴空金沙灘', poly: [[10, 32], [64, 28], [84, 72], [46, 94], [10, 94]] }
      ],
      3: [ // L4 Coral Tidepool
        { type: 'water', label: '珊瑚礁潟湖', poly: [[22, 38], [86, 30], [92, 72], [44, 83], [16, 64]] },
        { type: 'meadow', label: '岩岸草叢坡', poly: [[8, 48], [20, 46], [22, 72], [8, 74]] }
      ],
      4: [ // L5 Shallow Coral Sea
        { type: 'water', label: '熱帶淺海灘', poly: [[10, 20], [84, 18], [56, 75], [10, 84]] },
        { type: 'meadow', label: '海岸沙岸帶', poly: [[36, 75], [94, 52], [94, 93], [24, 94]] }
      ],
      5: [ // L6 Seaside Market Square
        { type: 'ground', label: '海岸市集廣場', poly: [[22, 48], [75, 46], [92, 88], [28, 93]] },
        { type: 'meadow', label: '西側白沙邊', poly: [[8, 60], [22, 50], [16, 86], [8, 86]] }
      ],
      6: [ // L7 Coastal Terracotta Houses (dry lanes only; no roofs)
        { type: 'ground', label: '海濱石街坡', poly: [[6, 73], [33, 79], [44, 95], [8, 95]] },
        { type: 'ground', label: '鎮東石步道', poly: [[73, 83], [95, 70], [95, 94], [65, 95]] },
        { type: 'ground', label: '廣場北巷道', poly: [[6, 24], [36, 24], [27, 45], [6, 46]] }
      ],
      7: [ // L8 Waterfront Cafe & Bay
        { type: 'water', label: '海岸蔚藍灣', poly: [[60, 40], [95, 38], [95, 95], [44, 93], [56, 75]] },
        { type: 'ground', label: '海景沙岸步道', poly: [[14, 76], [38, 68], [46, 86], [16, 90]] }
      ],
      8: [ // L9 Shell Fountain Plaza
        { type: 'ground', label: '貝殼噴泉廣場', poly: [[16, 26], [84, 24], [92, 72], [24, 79]] }
      ],
      9: [ // L10 Sailboat Harbor
        { type: 'water', label: '帆船外海灣', poly: [[8, 62], [34, 66], [46, 94], [8, 95]] },
        { type: 'water', label: '東側避風港', poly: [[56, 38], [92, 42], [92, 74], [64, 68]] },
        { type: 'ground', label: '港邊防波道', poly: [[14, 14], [74, 12], [86, 28], [12, 30]] }
      ],
      10: [ // L11 Palm Cove Beach
        { type: 'water', label: '椰林浪花灣', poly: [[8, 68], [36, 75], [82, 75], [94, 95], [8, 95]] },
        { type: 'meadow', label: '椰影細沙灣', poly: [[36, 72], [88, 56], [88, 78], [44, 84]] },
        { type: 'ground', label: '海濱石堤路', poly: [[14, 24], [58, 28], [72, 42], [24, 42]] }
      ],
      11: [ // L12 Crescent Gazebo Pier
        { type: 'water', label: '新月亭外海', poly: [[8, 50], [46, 54], [93, 81], [93, 96], [8, 96]] },
        { type: 'ground', label: '新月石棧道', poly: [[16, 18], [64, 38], [58, 56], [14, 34]] }
      ]
    },
    3: {
      0: [ // L1 Treehouse Village (strictly ground/creek below spiral stairs & canopies!)
        { type: 'meadow', label: '樹屋林間草地', poly: [[16, 74], [56, 68], [62, 81], [18, 86]] },
        { type: 'ground', label: '樹屋石板庭', poly: [[28, 71], [55, 69], [61, 79], [31, 82]] },
        { type: 'water', label: '森林晶澈溪流', poly: [[42, 95], [58, 86], [75, 72], [89, 59], [95, 67], [79, 82], [60, 95], [46, 97]] },
        { type: 'perch', label: '巨樹根木平台', poly: [[18, 70], [46, 70], [49, 80], [18, 83]] }
      ],
      1: [ // L2 Twin Bridges & Waterfall Pools
        { type: 'water', label: '瀑布翡翠潭', poly: [[20, 72], [58, 68], [64, 94], [18, 94]] },
        { type: 'water', label: '東側湧泉池', poly: [[71, 65], [94, 62], [94, 88], [69, 91]] },
        { type: 'ground', label: '瀑布岸石徑', poly: [[60, 46], [90, 49], [90, 59], [57, 57]] },
        { type: 'meadow', label: '西岸青苔台', poly: [[8, 44], [27, 44], [25, 61], [8, 61]] }
      ],
      2: [ // L3 Bamboo Hot Springs
        { type: 'water', label: '竹林上湯池', poly: [[28, 32], [54, 30], [56, 52], [26, 52]] },
        { type: 'water', label: '竹林下湯池', poly: [[60, 60], [84, 60], [84, 82], [58, 82]] },
        { type: 'ground', label: '竹林石階道', poly: [[12, 48], [55, 79], [74, 93], [24, 93], [8, 71]] }
      ],
      3: [ // L4 Mushroom Market Square
        { type: 'ground', label: '蘑菇市集石庭', poly: [[26, 66], [74, 64], [90, 90], [18, 92]] },
        { type: 'meadow', label: '市集西草坡', poly: [[8, 77], [27, 73], [31, 94], [8, 94]] }
      ],
      4: [ // L5 Lantern Bridges & Creek
        { type: 'water', label: '螢光林間溪', poly: [[40, 56], [62, 54], [88, 93], [65, 95]] },
        { type: 'water', label: '上游溪流', poly: [[32, 14], [56, 18], [46, 36], [30, 32]] },
        { type: 'meadow', label: '西側青苔徑', poly: [[10, 56], [38, 56], [47, 93], [10, 94]] },
        { type: 'ground', label: '東岸石板路', poly: [[65, 48], [91, 48], [93, 81], [69, 77]] }
      ],
      5: [ // L6 Lotus Pond & Boathouse
        { type: 'water', label: '睡蓮碧波潭', poly: [[16, 18], [56, 20], [64, 93], [14, 93]] },
        { type: 'ground', label: '船屋石岸路', poly: [[69, 48], [94, 50], [93, 87], [67, 83]] }
      ],
      6: [ // L7 Watermill Bakery Patio
        { type: 'ground', label: '水車烘焙庭院', poly: [[34, 72], [72, 74], [84, 93], [47, 95], [28, 80]] },
        { type: 'water', label: '水車晶藍溪', poly: [[8, 70], [31, 73], [56, 95], [8, 95]] }
      ],
      7: [ // L8 Tree Library Courtyard
        { type: 'ground', label: '樹洞圖書館前庭', poly: [[12, 70], [56, 68], [90, 77], [86, 94], [12, 93]] },
        { type: 'meadow', label: '閱讀亭林地', poly: [[24, 74], [74, 74], [82, 92], [20, 92]] }
      ],
      8: [ // L9 Herb Conservatory Garden
        { type: 'paddock', label: '香草花圃畦', poly: [[12, 60], [56, 62], [64, 93], [10, 93]] },
        { type: 'meadow', label: '溫室噴泉草庭', poly: [[56, 48], [80, 50], [92, 83], [67, 87]] },
        { type: 'water', label: '溫室東側小溪', poly: [[70, 14], [94, 18], [94, 56], [77, 48]] }
      ],
      9: [ // L10 Twin Falls & View Deck
        { type: 'water', label: '雙瀑深潭', poly: [[28, 58], [64, 58], [74, 94], [24, 94]] },
        { type: 'ground', label: '木棧觀景台', poly: [[68, 58], [90, 58], [89, 71], [67, 71]] },
        { type: 'meadow', label: '西岸花坡路', poly: [[8, 56], [25, 58], [23, 91], [8, 91]] }
      ],
      10: [ // L11 Wishing Well Square
        { type: 'ground', label: '許願井圓廣場', poly: [[16, 46], [60, 44], [62, 77], [18, 75]] },
        { type: 'meadow', label: '村莊南草坡', poly: [[12, 75], [60, 79], [90, 86], [87, 96], [12, 95]] }
      ],
      11: [ // L12 Emerald Crystal Sanctuary
        { type: 'ground', label: '翠晶符文石壇', poly: [[20, 66], [76, 66], [84, 84], [18, 84]] },
        { type: 'water', label: '聖域前蓮池', poly: [[46, 67], [66, 67], [66, 78], [46, 78]] },
        { type: 'water', label: '西側湧泉池', poly: [[16, 52], [30, 52], [30, 65], [16, 65]] }
      ]
    },
    4: {
      0: [ // L1 Star Observatory Terrace
        { type: 'ground', label: '觀星魔法石台', poly: [[20, 44], [52, 42], [60, 60], [26, 60]] },
        { type: 'meadow', label: '雪丘前步道', poly: [[10, 78], [84, 74], [90, 95], [12, 95]] }
      ],
      1: [ // L2 Snow Timber Lodge
        { type: 'meadow', label: '雪屋前空地', poly: [[14, 80], [72, 82], [90, 86], [78, 96], [24, 95]] }
      ],
      2: [ // L3 Steaming Snow Hot Spring
        { type: 'water', label: '雪山露天溫泉', poly: [[30, 30], [82, 26], [82, 60], [34, 60]] },
        { type: 'meadow', label: '溫泉木道雪地', poly: [[12, 64], [86, 66], [90, 94], [12, 94]] }
      ],
      3: [ // L4 Starlight Ice Fountain
        { type: 'ground', label: '冰泉石板廣場', poly: [[14, 72], [84, 70], [88, 92], [16, 92]] },
        { type: 'water', label: '星辰冰噴泉', poly: [[42, 48], [62, 48], [62, 62], [42, 62]] }
      ],
      4: [ // L5 Alpine Ski Lift Deck
        { type: 'meadow', label: '雪橇廣場雪地', poly: [[52, 56], [90, 52], [92, 90], [50, 90]] }
      ],
      5: [ // L6 Frozen Creek & Cottage
        { type: 'water', label: '冰藍溪流', poly: [[14, 18], [40, 18], [29, 80], [8, 78]] },
        { type: 'ground', label: '小屋石板路', poly: [[24, 75], [76, 73], [84, 94], [20, 94]] }
      ],
      6: [ // L7 Ice Swan & Castle Plaza
        { type: 'meadow', label: '冰雕城堡雪庭', poly: [[20, 50], [84, 50], [88, 89], [18, 89]] }
      ],
      7: [ // L8 Powder Ski Slope
        { type: 'meadow', label: '雪松滑雪坡', poly: [[46, 18], [88, 22], [90, 93], [38, 93]] }
      ],
      8: [ // L9 Snow Clock Tower & Brook
        { type: 'water', label: '鐘樓冬溪', poly: [[60, 54], [90, 50], [92, 95], [64, 95]] },
        { type: 'ground', label: '鐘樓石前庭', poly: [[34, 74], [56, 74], [58, 93], [32, 93]] }
      ],
      9: [ // L10 Campfire Snow Clearing
        { type: 'meadow', label: '營火雪地營區', poly: [[18, 70], [84, 70], [88, 94], [16, 94]] }
      ],
      10: [ // L11 Warm Hearth Bakery
        { type: 'ground', label: '暖爐麵包坊庭', poly: [[48, 76], [90, 68], [92, 95], [40, 95]] }
      ],
      11: [ // L12 Lantern Archway Square
        { type: 'ground', label: '提燈牌樓廣場', poly: [[18, 70], [84, 68], [90, 95], [14, 95]] }
      ]
    },
    5: {
      0: [ // L1 Rainbow Bridge Sky Brook
        { type: 'water', label: '虹橋天際溪', poly: [[16, 64], [58, 64], [66, 94], [12, 94]] },
        { type: 'meadow', label: '虹橋花坡', poly: [[8, 38], [36, 42], [40, 72], [10, 70]] }
      ],
      1: [ // L2 Sky Windmill Terrace
        { type: 'ground', label: '雲端風車道', poly: [[10, 60], [46, 58], [58, 86], [14, 90]] },
        { type: 'meadow', label: '風車青草台', poly: [[14, 64], [46, 62], [56, 86], [14, 86]] }
      ],
      2: [ // L3 Hot Air Balloon Pier (wooden pier only, NEVER empty clouds!)
        { type: 'ground', label: '氣球木棧碼頭', poly: [[12, 88], [58, 54], [66, 62], [22, 94]] }
      ],
      3: [ // L4 Cloud Flower Stepping Stones (solid path only!)
        { type: 'meadow', label: '雲花石階步道', poly: [[24, 54], [58, 40], [80, 52], [58, 78], [26, 78]] }
      ],
      4: [ // L5 Sky Waterfall Lagoon
        { type: 'water', label: '飛瀑翡翠湖', poly: [[40, 68], [90, 68], [92, 94], [42, 94]] },
        { type: 'ground', label: '雲階花園平台', poly: [[10, 38], [35, 38], [40, 70], [10, 68]] }
      ],
      5: [ // L6 Sky Conservatory Island
        { type: 'meadow', label: '雲端花草庭', poly: [[44, 65], [90, 56], [92, 93], [40, 93]] },
        { type: 'water', label: '溫室西湖岸', poly: [[8, 70], [36, 70], [34, 95], [8, 95]] }
      ],
      6: [ // L7 Sky Post Cottage
        { type: 'ground', label: '郵局石板庭', poly: [[38, 76], [84, 74], [88, 90], [34, 92]] },
        { type: 'water', label: '雲溪河畔', poly: [[8, 70], [42, 70], [38, 94], [8, 94]] }
      ],
      7: [ // L8 Cloud Rotunda Marble Walk (solid bridge & terrace only, not clouds!)
        { type: 'ground', label: '雲頂白玉橋道', poly: [[16, 76], [56, 78], [64, 92], [18, 92]] }
      ],
      8: [ // L9 Sky Clock Tower Garden
        { type: 'ground', label: '鐘塔花圃廣場', poly: [[24, 56], [88, 54], [92, 93], [16, 93]] }
      ],
      9: [ // L10 Swan Boat Sky Lake
        { type: 'water', label: '天鵝浮舟碧湖', poly: [[22, 44], [88, 44], [90, 92], [44, 92]] },
        { type: 'ground', label: '湖畔木碼頭', poly: [[16, 76], [46, 76], [44, 90], [16, 89]] }
      ],
      10: [ // L11 Sky Gazebo Garden
        { type: 'meadow', label: '雲庭涼亭花台', poly: [[34, 65], [90, 64], [92, 94], [24, 94]] },
        { type: 'water', label: '飛橋運河', poly: [[8, 48], [50, 48], [52, 67], [8, 67]] }
      ],
      11: [ // L12 Golden Temple Courtyard
        { type: 'ground', label: '黃金神殿廣場', poly: [[42, 72], [88, 70], [90, 94], [38, 94]] }
      ]
    },
    6: {
      0: [ // L1 Star Observatory Courtyard
        { type: 'ground', label: '星象台前石階庭', poly: [[22, 82], [84, 80], [88, 96], [18, 96]] }
      ],
      1: [ // L2 Grand Library Colonnade (only bottom walkway below building!)
        { type: 'ground', label: '大圖書館廊前', poly: [[14, 88], [84, 88], [88, 97], [12, 97]] }
      ],
      2: [ // L3 Star Clock Plaza
        { type: 'ground', label: '星鐘大廣場', poly: [[24, 66], [82, 66], [88, 92], [18, 92]] }
      ],
      3: [ // L4 Wisteria Hanging Gardens
        { type: 'meadow', label: '紫藤花露台', poly: [[20, 50], [84, 48], [88, 87], [24, 89]] }
      ],
      4: [ // L5 Grand Canal Waterfall
        { type: 'water', label: '星辰雙瀑運河', poly: [[12, 40], [64, 40], [62, 93], [8, 93]] },
        { type: 'ground', label: '運河拱橋石道', poly: [[18, 20], [74, 45], [65, 55], [12, 30]] }
      ],
      5: [ // L6 Planetarium Forecourt
        { type: 'ground', label: '星穹神殿前庭', poly: [[28, 78], [86, 78], [90, 95], [24, 95]] }
      ],
      6: [ // L7 Golden Astrolabe Plaza
        { type: 'ground', label: '黃金星盤廣場', poly: [[18, 38], [86, 38], [92, 87], [14, 89]] }
      ],
      7: [ // L8 Guild Shops Street
        { type: 'ground', label: '魔法商街石板路', poly: [[42, 78], [92, 62], [94, 88], [56, 96], [34, 86]] }
      ],
      8: [ // L9 Prism Arcade
        { type: 'ground', label: '虹光迴廊地坪', poly: [[14, 58], [80, 60], [88, 93], [12, 93]] }
      ],
      9: [ // L10 Rainbow Fountain Plaza
        { type: 'ground', label: '虹彩噴泉廣場', poly: [[14, 52], [86, 50], [90, 93], [12, 93]] },
        { type: 'water', label: '星輝噴泉池', poly: [[42, 54], [64, 54], [64, 72], [42, 72]] }
      ],
      10: [ // L11 Telescope Amphitheater
        { type: 'ground', label: '觀星露天圓場', poly: [[36, 56], [68, 56], [70, 78], [34, 78]] }
      ],
      11: [ // L12 Star Triumphal Arch
        { type: 'ground', label: '凱旋門星辰大道', poly: [[16, 74], [88, 74], [92, 95], [12, 95]] }
      ]
    }
  };

  function pointInPoly(x, y, poly) {
    if (!Array.isArray(poly) || poly.length < 3) return false;
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
      const xi = poly[i][0];
      const yi = poly[i][1];
      const xj = poly[j][0];
      const yj = poly[j][1];
      const onEdgeDenom = (yj - yi);
      if (Math.abs(onEdgeDenom) > 1e-6) {
        const intersect = ((yi > y) !== (yj > y))
          && (x <= ((xj - xi) * (y - yi)) / onEdgeDenom + xi);
        if (intersect) inside = !inside;
      }
    }
    return inside;
  }

  function polyCentroid(poly) {
    if (!Array.isArray(poly) || poly.length === 0) return { x: 50, y: 74 };
    let sx = 0;
    let sy = 0;
    for (let i = 0; i < poly.length; i += 1) {
      sx += poly[i][0];
      sy += poly[i][1];
    }
    const cx = sx / poly.length;
    const cy = sy / poly.length;
    if (pointInPoly(cx, cy, poly)) return { x: cx, y: cy };
    // Average adjacent vertex midpoints in case polygon is mildly concave
    for (let i = 0; i < poly.length; i += 1) {
      const nx = (poly[i][0] + cx) * 0.5;
      const ny = (poly[i][1] + cy) * 0.5;
      if (pointInPoly(nx, ny, poly)) return { x: nx, y: ny };
    }
    return { x: poly[0][0], y: poly[0][1] };
  }

  function polyBounds(poly) {
    let minX = 100;
    let maxX = 0;
    let minY = 100;
    let maxY = 0;
    for (let i = 0; i < poly.length; i += 1) {
      if (poly[i][0] < minX) minX = poly[i][0];
      if (poly[i][0] > maxX) maxX = poly[i][0];
      if (poly[i][1] < minY) minY = poly[i][1];
      if (poly[i][1] > maxY) maxY = poly[i][1];
    }
    return { minX, maxX, minY, maxY };
  }

  function segmentInsidePoly(x1, y1, x2, y2, poly, steps = 8) {
    if (!pointInPoly(x2, y2, poly)) return false;
    const n = Math.max(2, steps | 0);
    for (let s = 1; s <= n; s += 1) {
      const t = s / n;
      const px = x1 + (x2 - x1) * t;
      const py = y1 + (y2 - y1) * t;
      if (!pointInPoly(px, py, poly)) return false;
    }
    return true;
  }

  function samplePointInPoly(poly) {
    const b = polyBounds(poly);
    for (let i = 0; i < 24; i += 1) {
      const rx = b.minX + Math.random() * (b.maxX - b.minX);
      const ry = b.minY + Math.random() * (b.maxY - b.minY);
      if (pointInPoly(rx, ry, poly)) return { x: rx, y: ry };
    }
    return polyCentroid(poly);
  }

  function getZonesForTile(gradeNum, tileIdx) {
    const g = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    const idx = Math.min(11, Math.max(0, Number(tileIdx) || 0));
    const gMap = TILE_HABITATS[g] || TILE_HABITATS[3];
    const zones = (gMap && gMap[idx]) || [{ type: 'ground', label: '安全空地', poly: [[20, 68], [80, 68], [82, 92], [18, 92]] }];
    return zones;
  }

  function getZonesForAnimal(gradeNum, tileIdx, animalId) {
    const zones = getZonesForTile(gradeNum, tileIdx);
    const prefs = SPECIES_PREFS[animalId] || ['meadow', 'ground', 'paddock', 'water', 'perch'];
    const matchingZones = [];
    for (let p = 0; p < prefs.length; p += 1) {
      const prefType = prefs[p];
      for (let z = 0; z < zones.length; z += 1) {
        if (zones[z].type === prefType) {
          matchingZones.push(zones[z]);
        }
      }
      if (matchingZones.length > 0) break;
    }
    if (matchingZones.length === 0) {
      // Fallback: pick first non-water zone if possible, else zones[0]
      const land = zones.filter((z) => z.type !== 'water');
      return { primaryZone: land[0] || zones[0], matchingZones: land.length ? land : [zones[0]] };
    }
    return { primaryZone: matchingZones[0], matchingZones };
  }

  function getSpawnPoint(gradeNum, tileIdx, animalId, slotIndex = 0) {
    const { matchingZones } = getZonesForAnimal(gradeNum, tileIdx, animalId);
    const zone = matchingZones[Math.abs(Number(slotIndex) || 0) % matchingZones.length];
    const poly = zone.poly;
    const center = polyCentroid(poly);
    const b = polyBounds(poly);
    const w = Math.max(4, b.maxX - b.minX);
    const h = Math.max(4, b.maxY - b.minY);
    const sIdx = Math.abs(Number(slotIndex) || 0);
    if (sIdx === 0) {
      return { x: Number(center.x.toFixed(2)), y: Number(center.y.toFixed(2)), zone };
    }
    // Deterministic golden-angle spiral from centroid inward so multiple adopted pets spread evenly inside poly
    const angle = sIdx * 2.39996323;
    const scales = [0.22, 0.34, 0.14, 0.42];
    for (let k = 0; k < scales.length; k += 1) {
      const rad = scales[k];
      const cx = center.x + Math.cos(angle) * w * rad;
      const cy = center.y + Math.sin(angle) * h * rad;
      if (pointInPoly(cx, cy, poly)) {
        return { x: Number(cx.toFixed(2)), y: Number(cy.toFixed(2)), zone };
      }
    }
    return { x: Number(center.x.toFixed(2)), y: Number(center.y.toFixed(2)), zone };
  }

  return {
    SPECIES_PREFS,
    TILE_HABITATS,
    pointInPoly,
    polyCentroid,
    segmentInsidePoly,
    samplePointInPoly,
    getZonesForTile,
    getZonesForAnimal,
    getSpawnPoint
  };
})();
