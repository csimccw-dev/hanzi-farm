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
    lion: ['meadow', 'ground', 'paddock'],
    cow: ['meadow', 'paddock', 'ground'],
    pig: ['paddock', 'meadow', 'ground'],
    chick: ['paddock', 'meadow', 'ground'],
    alpaca: ['meadow', 'paddock', 'ground'],
    hedgehog: ['meadow', 'ground', 'paddock'],
    koala: ['perch', 'meadow', 'ground'],
    otter: ['water', 'meadow', 'ground'],
    dolphin: ['water', 'ground'],
    crab: ['water', 'meadow', 'ground'],
    swan: ['water', 'meadow', 'ground'],
    reindeer: ['meadow', 'ground', 'paddock'],
    shiba: ['ground', 'meadow', 'paddock']
  };

  // All 6 grades x 12 tiles verified against iso-mural-g1..g6.jpg (excluding roofs, stairs, canopies, clouds, walls)
  const TILE_HABITATS = {
    '1_10': {
      0: [ // L1 Red Barn & Fenced Yard
        { type: 'paddock', label: '穀倉柵欄', poly: [[6, 62], [37, 45], [47, 58], [8, 84]] },
        { type: 'meadow', label: '牧場草坪', poly: [[12, 68], [58, 49], [61, 76], [24, 95], [8, 93]] },
        { type: 'water', label: '農莊小鴨池', poly: [[55, 72], [94, 62], [94, 95], [48, 95]] }
      ],
      1: [ // L2 Windmill & Daisy Meadow
        { type: 'meadow', label: '風車雛菊坡', poly: [[44, 52], [94, 58], [94, 94], [52, 94]] },
        { type: 'ground', label: '農莊泥土路', poly: [[8, 40], [32, 43], [92, 66], [90, 76], [12, 54]] },
        { type: 'water', label: '鴨鴨溪畔池', poly: [[8, 60], [60, 60], [56, 84], [8, 86]] }
      ],
      2: [ // L3 Bamboo Tea Pavilion
        { type: 'meadow', label: '竹亭翠綠坡', poly: [[8, 38], [56, 40], [63, 62], [12, 62]] },
        { type: 'meadow', label: '花田草地', poly: [[8, 64], [56, 72], [54, 94], [8, 94]] },
        { type: 'ground', label: '竹林石階道', poly: [[8, 53], [44, 66], [92, 53], [92, 64], [48, 77], [8, 66]] },
        { type: 'water', label: '卵石竹溪', poly: [[56, 84], [94, 67], [94, 95], [54, 95]] }
      ],
      3: [ // L4 Wooden Bridge & Creek
        { type: 'water', label: '木橋晶澈溪', poly: [[38, 48], [62, 47], [94, 62], [94, 95], [10, 95], [12, 74]] },
        { type: 'meadow', label: '橋畔花草地', poly: [[8, 55], [39, 57], [41, 72], [8, 74]] },
        { type: 'ground', label: '過橋石步道', poly: [[8, 52], [43, 43], [45, 52], [8, 61]] }
      ],
      4: [ // L5 Golden Hay Paddock
        { type: 'paddock', label: '乾草捲圍欄', poly: [[24, 53], [62, 43], [93, 62], [85, 83], [32, 72]] },
        { type: 'water', label: '彎道金田溪', poly: [[8, 65], [40, 69], [85, 84], [91, 95], [8, 95]] },
        { type: 'meadow', label: '草棚青草坡', poly: [[8, 42], [38, 38], [40, 52], [8, 56]] }
      ],
      5: [ // L6 Thatched Bakery Cottage
        { type: 'ground', label: '麵包農舍前庭', poly: [[12, 70], [56, 66], [94, 68], [94, 95], [12, 95]] },
        { type: 'meadow', label: '西側樹蔭草坪', poly: [[8, 36], [31, 36], [23, 67], [8, 67]] }
      ],
      6: [ // L7 Cozy Coop & Rabbit Garden
        { type: 'paddock', label: '木柵兔兔園', poly: [[16, 64], [38, 56], [56, 74], [34, 93], [15, 78]] },
        { type: 'water', label: '花邊小鴨池', poly: [[64, 74], [91, 72], [91, 94], [58, 94]] },
        { type: 'meadow', label: '農莊雛菊坪', poly: [[52, 48], [93, 46], [93, 70], [54, 68]] }
      ],
      7: [ // L8 Apple Orchard Glade
        { type: 'meadow', label: '蘋果園陽光地', poly: [[12, 54], [64, 54], [91, 72], [89, 94], [10, 94]] }
      ],
      8: [ // L9 Scarecrow & Irrigation Brook
        { type: 'water', label: '玉米田灌溉溪', poly: [[66, 36], [93, 25], [85, 62], [36, 95], [18, 93], [52, 58]] },
        { type: 'meadow', label: '稻草人南草坪', poly: [[55, 70], [93, 62], [93, 88], [56, 89]] },
        { type: 'paddock', label: '過橋柵欄庭', poly: [[8, 53], [43, 60], [34, 77], [8, 71]] }
      ],
      9: [ // L10 Hobbit Burrows & Rose Arch
        { type: 'ground', label: '玫瑰門石板廣場', poly: [[34, 56], [62, 54], [93, 84], [56, 95], [28, 84]] },
        { type: 'meadow', label: '土丘花草坪', poly: [[8, 60], [41, 60], [51, 84], [8, 86]] },
        { type: 'water', label: '西側湧泉小池', poly: [[8, 22], [33, 25], [25, 45], [8, 45]] }
      ]
    },
    1: {
      0: [ // L1 Red Barn & Farmyard
        { type: 'paddock', label: '穀倉柵欄', poly: [[6, 65], [31, 62], [14, 94], [6, 94]] },
        { type: 'meadow', label: '牧場青草坡', poly: [[48, 53], [94, 53], [94, 77], [60, 86], [46, 68]] },
        { type: 'ground', label: '穀倉泥土道', poly: [[46, 54], [58, 54], [52, 94], [32, 94], [48, 74]] },
        { type: 'water', label: '東南角小溪', poly: [[72, 82], [95, 82], [95, 96], [68, 96]] }
      ],
      1: [ // L2 Windmill Hill & Creek Pond
        { type: 'meadow', label: '風車雛菊草坡', poly: [[48, 72], [94, 69], [94, 95], [46, 95]] },
        { type: 'meadow', label: '西側青草地', poly: [[8, 52], [44, 52], [44, 67], [8, 70]] },
        { type: 'ground', label: '風車小土路', poly: [[10, 62], [94, 62], [94, 71], [10, 70]] },
        { type: 'water', label: '風車下鴨池', poly: [[6, 78], [46, 72], [44, 94], [6, 95]] }
      ],
      2: [ // L3 Bamboo Tea Pavilion & Brook
        { type: 'meadow', label: '竹亭青草坪', poly: [[10, 50], [92, 50], [92, 62], [10, 62]] },
        { type: 'meadow', label: '花田南草地', poly: [[8, 76], [58, 77], [56, 95], [8, 95]] },
        { type: 'ground', label: '竹林小土路', poly: [[10, 64], [94, 56], [94, 66], [10, 74]] },
        { type: 'water', label: '竹園清泉池', poly: [[64, 83], [95, 76], [95, 96], [60, 96]] }
      ],
      3: [ // L4 Wooden Bridge & Creek
        { type: 'meadow', label: '橋畔花草地', poly: [[8, 50], [44, 48], [60, 93], [8, 94]] },
        { type: 'water', label: '木橋晶澈溪', poly: [[56, 48], [94, 50], [94, 94], [72, 94], [60, 66]] }
      ],
      4: [ // L5 Golden Hay Paddock & Bridge
        { type: 'paddock', label: '乾草捲圍欄', poly: [[6, 50], [44, 56], [56, 68], [10, 76]] },
        { type: 'meadow', label: '圍欄南草坪', poly: [[20, 75], [64, 75], [68, 95], [14, 95]] },
        { type: 'water', label: '田邊清涼溪', poly: [[80, 14], [95, 14], [95, 60], [74, 95], [64, 95], [76, 66]] }
      ],
      5: [ // L6 Thatched Bakery Cottage
        { type: 'ground', label: '農舍石板庭', poly: [[14, 68], [58, 64], [94, 70], [94, 94], [18, 94]] },
        { type: 'meadow', label: '庭前小草坪', poly: [[46, 84], [84, 84], [92, 95], [48, 96]] },
        { type: 'water', label: '西側溪畔角', poly: [[6, 18], [16, 18], [14, 60], [6, 60]] }
      ],
      6: [ // L7 Cozy Coop & Rabbit Garden
        { type: 'paddock', label: '木柵兔兔圍欄', poly: [[12, 49], [44, 42], [58, 56], [24, 72], [8, 64]] },
        { type: 'ground', label: '農莊泥土大道', poly: [[10, 64], [94, 52], [94, 65], [10, 77]] },
        { type: 'water', label: '花邊小鴨池', poly: [[52, 78], [92, 74], [92, 95], [50, 95]] },
        { type: 'meadow', label: '圍欄南草地', poly: [[8, 82], [44, 74], [48, 95], [8, 95]] }
      ],
      7: [ // L8 Apple Orchard Glade
        { type: 'meadow', label: '蘋果園陽光草地', poly: [[10, 44], [52, 48], [92, 62], [92, 94], [10, 94]] },
        { type: 'ground', label: '果園南泥土路', poly: [[10, 62], [92, 70], [92, 80], [10, 72]] }
      ],
      8: [ // L9 Scarecrow & Irrigation Brook
        { type: 'water', label: '玉米田灌溉溪', poly: [[72, 14], [94, 14], [94, 52], [62, 95], [18, 95], [52, 62]] },
        { type: 'meadow', label: '稻草人東草坪', poly: [[56, 60], [92, 66], [92, 84], [62, 84]] }
      ],
      9: [ // L10 Hobbit Burrows Meadow
        { type: 'meadow', label: '矮人丘青草地', poly: [[8, 66], [42, 66], [92, 80], [92, 95], [8, 95]] },
        { type: 'ground', label: '石板小圓路', poly: [[36, 64], [48, 64], [74, 95], [54, 95]] }
      ],
      10: [ // L11 Rose Archway & Village Brook
        { type: 'meadow', label: '花門陽光草坪', poly: [[18, 64], [58, 64], [88, 68], [88, 94], [18, 94]] },
        { type: 'ground', label: '玫瑰門石板道', poly: [[58, 58], [76, 58], [84, 94], [68, 94]] },
        { type: 'water', label: '花門西清溪', poly: [[8, 16], [34, 16], [34, 34], [8, 36]] },
        { type: 'water', label: '花門東清溪', poly: [[64, 6], [94, 6], [94, 20], [64, 22]] }
      ],
      11: [ // L12 Brick Belfry Bell Plaza
        { type: 'ground', label: '鐘樓陽光石廣場', poly: [[20, 62], [72, 56], [94, 68], [82, 95], [16, 95]] },
        { type: 'meadow', label: '鐘樓綠草坪', poly: [[8, 52], [32, 52], [28, 84], [8, 88]] }
      ]
    },
    2: {
      0: [ // L1 Conch Lighthouse Bay
        { type: 'water', label: '燈塔湛藍灣', poly: [[8, 54], [92, 56], [92, 94], [8, 94]] },
        { type: 'ground', label: '燈塔岩石岸邊', poly: [[24, 54], [52, 54], [56, 62], [22, 62]] }
      ],
      1: [ // L2 Rainbow Bridge & Bay
        { type: 'water', label: '彩虹橋下海域', poly: [[8, 58], [60, 56], [52, 94], [8, 94]] },
        { type: 'meadow', label: '貝殼細沙灘', poly: [[52, 68], [94, 54], [94, 94], [48, 94]] }
      ],
      2: [ // L3 Palm Beach & Tidepool
        { type: 'meadow', label: '椰影金沙灘', poly: [[12, 38], [82, 42], [94, 68], [62, 80], [10, 72]] },
        { type: 'water', label: '海濱清淺水池', poly: [[14, 80], [54, 76], [62, 94], [14, 94]] }
      ],
      3: [ // L4 Coral Tidepool Cove
        { type: 'meadow', label: '岩岸細沙坡', poly: [[16, 58], [76, 56], [92, 70], [42, 74], [14, 68]] },
        { type: 'water', label: '珊瑚礁淺海', poly: [[14, 70], [94, 62], [94, 94], [14, 94]] }
      ],
      4: [ // L5 Hut Cove & Lagoon
        { type: 'water', label: '熱帶水晶海灣', poly: [[10, 24], [54, 36], [84, 68], [76, 94], [10, 94]] },
        { type: 'meadow', label: '海灣細沙岸', poly: [[70, 42], [94, 40], [94, 92], [72, 92]] }
      ],
      5: [ // L6 Seaside Market Square
        { type: 'ground', label: '海岸市集石廣場', poly: [[36, 44], [94, 44], [94, 88], [38, 90]] },
        { type: 'water', label: '市集西側海灣', poly: [[8, 48], [32, 50], [34, 86], [8, 90]] }
      ],
      6: [ // L7 Pastel Coastal Storefronts, Square & Lilypond
        { type: 'ground', label: '海港粉彩街廣場', poly: [[8, 54], [94, 54], [94, 95], [10, 95]] },
        { type: 'meadow', label: '廣場南綠草坪', poly: [[10, 76], [34, 76], [36, 92], [10, 92]] },
        { type: 'water', label: '街角睡蓮噴泉池', poly: [[55, 58], [79, 58], [79, 76], [55, 76]] }
      ],
      7: [ // L8 Waterfront Cafe Pier
        { type: 'ground', label: '海濱木棧咖啡道', poly: [[8, 48], [32, 48], [34, 70], [8, 72]] },
        { type: 'water', label: '咖啡灣蔚藍海', poly: [[18, 62], [94, 46], [94, 95], [14, 95]] }
      ],
      8: [ // L9 Shell Fountain Mosaic Plaza
        { type: 'ground', label: '貝殼拼磚南廣場', poly: [[10, 80], [94, 80], [94, 95], [10, 95]] },
        { type: 'ground', label: '貝殼拼磚西廣場', poly: [[10, 58], [38, 58], [38, 94], [10, 94]] },
        { type: 'water', label: '貝殼噴泉水池', poly: [[50, 60], [66, 60], [66, 71], [50, 71]] }
      ],
      9: [ // L10 Sailboat Harbor Basin
        { type: 'water', label: '帆船湛藍港灣', poly: [[12, 56], [94, 56], [94, 94], [12, 94]] },
        { type: 'ground', label: '北側防波石堤道', poly: [[8, 12], [32, 12], [22, 30], [8, 32]] }
      ],
      10: [ // L11 Palm Pier & Sandy Cove
        { type: 'water', label: '椰林浪花海灣', poly: [[8, 52], [44, 52], [44, 94], [8, 94]] },
        { type: 'meadow', label: '椰影陽光沙灘', poly: [[52, 46], [88, 46], [92, 70], [56, 70]] }
      ],
      11: [ // L12 Crescent Moon Gazebo Bay
        { type: 'water', label: '新月涼亭晶海', poly: [[38, 54], [94, 50], [94, 95], [26, 95]] },
        { type: 'meadow', label: '新月金沙灣岸', poly: [[12, 50], [38, 52], [28, 94], [10, 94]] }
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
      0: [ // L1 Observatory Terrace & Onsen
        { type: 'ground', label: '觀星太陽圓盤台', poly: [[10, 48], [62, 48], [64, 72], [8, 74]] },
        { type: 'meadow', label: '雪丘前步道', poly: [[8, 74], [52, 74], [48, 95], [8, 95]] },
        { type: 'water', label: '星丘暖湯池', poly: [[58, 72], [84, 72], [84, 90], [56, 90]] }
      ],
      1: [ // L2 Snow Timber Lodge
        { type: 'ground', label: '雪屋石板小徑', poly: [[8, 58], [86, 52], [88, 68], [8, 74]] },
        { type: 'meadow', label: '雪屋前雪地', poly: [[10, 72], [88, 66], [92, 95], [10, 95]] }
      ],
      2: [ // L3 Steaming Snow Hot Spring
        { type: 'water', label: '雪山露天溫泉', poly: [[26, 52], [72, 50], [74, 68], [24, 68]] },
        { type: 'ground', label: '溫泉石板木道', poly: [[10, 70], [88, 70], [90, 95], [10, 95]] }
      ],
      3: [ // L4 Ice Gazebo & Glowing Ice Pool
        { type: 'water', label: '星辰冰晶池', poly: [[34, 56], [70, 56], [72, 74], [32, 74]] },
        { type: 'meadow', label: '冰林西雪道', poly: [[8, 62], [35, 62], [35, 94], [8, 94]] },
        { type: 'ground', label: '冰池石板廣場', poly: [[14, 76], [90, 74], [92, 95], [14, 95]] }
      ],
      4: [ // L5 Alpine Cabin & Curved Sled Track
        { type: 'meadow', label: '木屋前雪坪', poly: [[8, 56], [62, 56], [66, 95], [8, 95]] },
        { type: 'ground', label: '雪橇彎道空地', poly: [[66, 64], [92, 64], [92, 95], [64, 95]] }
      ],
      5: [ // L6 Frozen Winding Creek & Cottage
        { type: 'water', label: '冰藍冬溪', poly: [[36, 52], [56, 52], [90, 95], [64, 95]] },
        { type: 'meadow', label: '雪岸平坡', poly: [[8, 52], [38, 52], [58, 95], [8, 95]] }
      ],
      6: [ // L7 Ice Crystal Shrine & Snow Lake
        { type: 'ground', label: '冰殿石板彎道', poly: [[14, 48], [46, 48], [52, 74], [12, 74]] },
        { type: 'meadow', label: '冰殿東雪丘', poly: [[52, 54], [92, 52], [92, 74], [52, 74]] },
        { type: 'water', label: '天鵝冬湖', poly: [[20, 82], [92, 80], [94, 96], [16, 96]] }
      ],
      7: [ // L8 Ski Cabin & Boardwalk Pier
        { type: 'meadow', label: '雪松木屋坡', poly: [[10, 56], [88, 54], [90, 78], [10, 80]] },
        { type: 'water', label: '棧橋冰湖灣', poly: [[8, 82], [42, 82], [48, 96], [8, 96]] }
      ],
      8: [ // L9 Snow Clock Tower Square
        { type: 'ground', label: '雪鎮鐘樓廣場', poly: [[10, 78], [76, 76], [82, 95], [8, 95]] },
        { type: 'meadow', label: '鐘樓東雪巷', poly: [[52, 56], [66, 56], [66, 76], [50, 76]] }
      ],
      9: [ // L10 Campfire Snow Clearing & Brook
        { type: 'meadow', label: '雪地營區平地', poly: [[10, 58], [58, 56], [62, 94], [10, 94]] },
        { type: 'water', label: '營地旁冬溪', poly: [[56, 46], [82, 42], [94, 95], [64, 95]] }
      ],
      10: [ // L11 Warm Hearth Cabin Square
        { type: 'ground', label: '暖屋前金磚廣場', poly: [[26, 66], [90, 62], [92, 95], [26, 95]] }
      ],
      11: [ // L12 Lantern Archway Square
        { type: 'ground', label: '提燈牌樓廣場', poly: [[12, 62], [88, 60], [92, 95], [10, 95]] }
      ]
    },
    5: {
      0: [ // L1 Rainbow Bridge & Winding Sky Stream
        { type: 'water', label: '虹橋天際溪', poly: [[34, 42], [58, 42], [72, 95], [40, 95]] },
        { type: 'meadow', label: '虹橋西花坡', poly: [[8, 44], [34, 44], [38, 94], [8, 94]] }
      ],
      1: [ // L2 Sky Windmill Terrace & Stream
        { type: 'ground', label: '風車前石板廣場', poly: [[28, 58], [88, 56], [90, 86], [24, 86]] },
        { type: 'water', label: '風車西側溪流', poly: [[8, 58], [26, 58], [28, 95], [8, 95]] }
      ],
      2: [ // L3 Hot Air Balloon Timber Deck
        { type: 'ground', label: '氣球木棧觀景台', poly: [[16, 68], [86, 64], [88, 86], [14, 86]] },
        { type: 'meadow', label: '氣球西花坡', poly: [[8, 48], [26, 48], [24, 66], [8, 66]] }
      ],
      3: [ // L4 Sakura Pergola & Flagstone Meadow
        { type: 'meadow', label: '櫻花拱門花坡', poly: [[10, 48], [88, 48], [90, 86], [10, 86]] }
      ],
      4: [ // L5 Sky Waterfall Lagoon
        { type: 'water', label: '飛瀑翡翠湖', poly: [[10, 44], [80, 44], [76, 88], [10, 88]] },
        { type: 'meadow', label: '瀑畔雛菊花岸', poly: [[68, 42], [92, 42], [92, 90], [72, 90]] }
      ],
      5: [ // L6 Sky Glass Conservatory
        { type: 'ground', label: '玻璃溫室花園道', poly: [[10, 62], [82, 60], [84, 94], [10, 94]] }
      ],
      6: [ // L7 Sky Blue-Roof Cottage
        { type: 'ground', label: '藍瓦小屋石徑', poly: [[10, 64], [88, 62], [90, 94], [10, 94]] }
      ],
      7: [ // L8 Cloud White Marble Rotunda
        { type: 'ground', label: '白玉涼亭石廣場', poly: [[12, 56], [88, 54], [90, 92], [12, 92]] }
      ],
      8: [ // L9 Sky Clock Tower Flower Square
        { type: 'ground', label: '鐘塔花圃石廣場', poly: [[22, 60], [78, 60], [78, 88], [22, 88]] }
      ],
      9: [ // L10 Swan Boat Sky Lake
        { type: 'water', label: '天鵝浮舟碧湖', poly: [[20, 56], [88, 56], [90, 95], [18, 95]] },
        { type: 'ground', label: '湖畔石階小徑', poly: [[6, 30], [22, 30], [20, 88], [6, 88]] }
      ],
      10: [ // L11 Sky Vine Gazebo Patio
        { type: 'ground', label: '雲庭石階前廣場', poly: [[30, 72], [86, 70], [88, 95], [26, 95]] },
        { type: 'meadow', label: '涼亭綠意草台', poly: [[44, 58], [88, 56], [88, 70], [42, 70]] }
      ],
      11: [ // L12 Golden Dome Courtyard
        { type: 'ground', label: '黃金圓頂石廣場', poly: [[10, 60], [90, 58], [92, 95], [10, 95]] }
      ]
    },
    6: {
      0: [ // L1 Star Observatory Courtyard
        { type: 'ground', label: '星象台前石階徑', poly: [[8, 62], [44, 62], [44, 94], [8, 94]] },
        { type: 'meadow', label: '天文台翠綠草坪', poly: [[44, 58], [90, 56], [92, 94], [44, 94]] }
      ],
      1: [ // L2 Grand Academy Colonnade
        { type: 'ground', label: '學院正門大前庭', poly: [[8, 62], [90, 60], [92, 94], [8, 94]] }
      ],
      2: [ // L3 Star Clock Plaza
        { type: 'ground', label: '星鐘石板大廣場', poly: [[12, 62], [90, 60], [92, 94], [10, 94]] }
      ],
      3: [ // L4 Wisteria Hanging Gardens
        { type: 'meadow', label: '紫藤花露台草坪', poly: [[10, 58], [88, 56], [92, 94], [10, 94]] }
      ],
      4: [ // L5 Grand Canal Waterfall
        { type: 'water', label: '星辰瀑布碧運河', poly: [[8, 46], [52, 46], [48, 84], [8, 84]] },
        { type: 'ground', label: '運河金石散步道', poly: [[76, 68], [94, 54], [94, 95], [52, 95]] }
      ],
      5: [ // L6 Planetarium Forecourt
        { type: 'meadow', label: '星穹神殿前草庭', poly: [[18, 54], [88, 54], [88, 78], [18, 78]] },
        { type: 'ground', label: '迴廊南端散步道', poly: [[12, 76], [88, 76], [90, 95], [12, 95]] }
      ],
      6: [ // L7 Golden Astrolabe Plaza
        { type: 'meadow', label: '渾天儀花壇草坪', poly: [[12, 58], [88, 56], [90, 94], [12, 94]] }
      ],
      7: [ // L8 Guild Bookshop Street
        { type: 'ground', label: '學院書坊石板街', poly: [[16, 70], [92, 64], [94, 95], [14, 95]] }
      ],
      8: [ // L9 Prism Glass Arcade
        { type: 'ground', label: '虹光玻璃廊前庭', poly: [[10, 64], [90, 64], [92, 95], [10, 95]] }
      ],
      9: [ // L10 Crystal Starlight Fountain Plaza
        { type: 'water', label: '水晶星輝噴泉池', poly: [[38, 60], [72, 60], [72, 68], [38, 68]] },
        { type: 'ground', label: '噴泉星磚大廣場', poly: [[10, 80], [90, 78], [92, 95], [10, 95]] }
      ],
      10: [ // L11 Telescope Observatory Balcony
        { type: 'ground', label: '觀星圓台花磚庭', poly: [[12, 62], [86, 62], [86, 95], [10, 95]] }
      ],
      11: [ // L12 Star Triumphal Arch Plaza
        { type: 'ground', label: '凱旋門星芒大道', poly: [[44, 62], [86, 62], [72, 95], [20, 95]] }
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

  function mapTileIdxForLayout(gradeNum, tileIdx, totalLessons) {
    const g = Math.min(6, Math.max(1, Number(gradeNum) || 4));
    const idx = Math.max(0, Number(tileIdx) || 0);
    const n = Number(totalLessons) || 12;
    if (g === 1 && n === 10) {
      return { mapKey: '1_10', idx: Math.min(9, idx) };
    }
    if (n <= 9) {
      const i = Math.min(8, idx);
      const r = Math.floor(i / 3);
      const c = i % 3;
      return { mapKey: g, idx: r * 4 + c };
    }
    return { mapKey: g, idx: Math.min(11, idx) };
  }

  function getZonesForTile(gradeNum, tileIdx, totalLessons = 12) {
    const { mapKey, idx } = mapTileIdxForLayout(gradeNum, tileIdx, totalLessons);
    const gMap = TILE_HABITATS[mapKey] || TILE_HABITATS[3];
    const zones = (gMap && gMap[idx]) || [{ type: 'ground', label: '安全空地', poly: [[20, 68], [80, 68], [82, 92], [18, 92]] }];
    return zones;
  }

  function getZonesForAnimal(gradeNum, tileIdx, animalId, totalLessons = 12) {
    const zones = getZonesForTile(gradeNum, tileIdx, totalLessons);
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

  function getSpawnPoint(gradeNum, tileIdx, animalId, slotIndex = 0, totalLessons = 12) {
    const { matchingZones } = getZonesForAnimal(gradeNum, tileIdx, animalId, totalLessons);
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
