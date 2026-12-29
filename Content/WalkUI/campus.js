// The local UI uses the campus translations, panels, pointer input and travel atlas.
// The 3D viewport, collision, time and weather are owned by Unreal.
(() => {
  "use strict";

  const campusAssets = {
    "ui-f-aerial": "assets/ui-f-aerial.d6b0a12286.webp",
    "ui-map-day": "assets/ui-map-day.4a4ff204fb.webp",
    "ui-map-dusk": "assets/ui-map-dusk.cb9ea62b68.webp",
    "ui-map-morning": "assets/ui-map-morning.7661d1832f.webp",
    "ui-map-night": "assets/ui-map-night.903e0c2f65.webp",
    "ui-t-arcade": "assets/ui-t-arcade.8b1316bd59.webp",
    "ui-t-avenue": "assets/ui-t-avenue.1b9f500dc1.webp",
    "ui-t-backstage": "assets/ui-t-backstage.b20af3ee19.webp",
    "ui-t-bath": "assets/ui-t-bath.cad2b4fe31.webp",
    "ui-t-broadcast": "assets/ui-t-broadcast.58ee23c14e.webp",
    "ui-t-bus": "assets/ui-t-bus.dd94f2c358.webp",
    "ui-t-classroom": "assets/ui-t-classroom.128ef9ba6b.webp",
    "ui-t-classroom1": "assets/ui-t-classroom1.cf15d14d0b.webp",
    "ui-t-classroom3": "assets/ui-t-classroom3.2c9ec36232.webp",
    "ui-t-club": "assets/ui-t-club.f0e32cfe46.webp",
    "ui-t-clubEarly": "assets/ui-t-clubEarly.0c95fc709b.webp",
    "ui-t-clubEntry": "assets/ui-t-clubEntry.7f23f3ec05.webp",
    "ui-t-clubroom": "assets/ui-t-clubroom.5c1498dd67.webp",
    "ui-t-control": "assets/ui-t-control.69a446719e.webp",
    "ui-t-council": "assets/ui-t-council.37426710c8.webp",
    "ui-t-councilHall": "assets/ui-t-councilHall.a6893eab09.webp",
    "ui-t-court": "assets/ui-t-court.6345c6264b.webp",
    "ui-t-dining": "assets/ui-t-dining.879370f721.webp",
    "ui-t-dome": "assets/ui-t-dome.60fcd6f140.webp",
    "ui-t-dorm": "assets/ui-t-dorm.aa360b2edb.webp",
    "ui-t-dorm_ceras": "assets/ui-t-dorm_ceras.5e7cc4cee7.webp",
    "ui-t-dorm_ginko": "assets/ui-t-dorm_ginko.ec5e2497dc.webp",
    "ui-t-dorm_hime": "assets/ui-t-dorm_hime.e99da7ab27.webp",
    "ui-t-dorm_izumi": "assets/ui-t-dorm_izumi.baa59593c3.webp",
    "ui-t-dorm_kaho": "assets/ui-t-dorm_kaho.d27c743f55.webp",
    "ui-t-dorm_kosuzu": "assets/ui-t-dorm_kosuzu.7a47057888.webp",
    "ui-t-dorm_kozue": "assets/ui-t-dorm_kozue.bff52c1056.webp",
    "ui-t-dorm_megumi": "assets/ui-t-dorm_megumi.3539e59fb9.webp",
    "ui-t-dorm_rurino": "assets/ui-t-dorm_rurino.2894cd7dbc.webp",
    "ui-t-dorm_sayaka": "assets/ui-t-dorm_sayaka.6c84788288.webp",
    "ui-t-dorm_tsuzuri": "assets/ui-t-dorm_tsuzuri.ef1f37d2bf.webp",
    "ui-t-dormEntrance": "assets/ui-t-dormEntrance.46bef0b023.webp",
    "ui-t-dormEntry": "assets/ui-t-dormEntry.3818a9c10e.webp",
    "ui-t-dormGate": "assets/ui-t-dormGate.a91a4ac1a3.webp",
    "ui-t-dormHall": "assets/ui-t-dormHall.5da41f1885.webp",
    "ui-t-exhibit": "assets/ui-t-exhibit.afc6741d4b.webp",
    "ui-t-food": "assets/ui-t-food.e2070dfee5.webp",
    "ui-t-fountain": "assets/ui-t-fountain.47cf700373.webp",
    "ui-t-foyer": "assets/ui-t-foyer.5f21d3bb94.webp",
    "ui-t-gallery": "assets/ui-t-gallery.1ec62832c9.webp",
    "ui-t-garden": "assets/ui-t-garden.5a5b79ca11.webp",
    "ui-t-gate": "assets/ui-t-gate.9086e03454.webp",
    "ui-t-gym": "assets/ui-t-gym.dbcfe272c8.webp",
    "ui-t-hall": "assets/ui-t-hall.ba9d95dbb7.webp",
    "ui-t-hall2": "assets/ui-t-hall2.fdd0d7e10e.webp",
    "ui-t-halls": "assets/ui-t-halls.4840dfdabf.webp",
    "ui-t-hallway": "assets/ui-t-hallway.3b8fbed5d5.webp",
    "ui-t-hill": "assets/ui-t-hill.aecdd31c74.webp",
    "ui-t-infirmary": "assets/ui-t-infirmary.02b35b1859.webp",
    "ui-t-kitchen": "assets/ui-t-kitchen.a5cb5ea457.webp",
    "ui-t-lake": "assets/ui-t-lake.3693ee5992.webp",
    "ui-t-lawn": "assets/ui-t-lawn.a99976904d.webp",
    "ui-t-library": "assets/ui-t-library.77ddae7606.webp",
    "ui-t-live": "assets/ui-t-live.473a265a75.webp",
    "ui-t-lounge": "assets/ui-t-lounge.5c63aa83dd.webp",
    "ui-t-market": "assets/ui-t-market.09906c2fc4.webp",
    "ui-t-music": "assets/ui-t-music.79abd613f5.webp",
    "ui-t-musicStage": "assets/ui-t-musicStage.00de36eb15.webp",
    "ui-t-parking": "assets/ui-t-parking.b596e85994.webp",
    "ui-t-pavilion": "assets/ui-t-pavilion.9eabd238bb.webp",
    "ui-t-pergola": "assets/ui-t-pergola.eb9a9d97e0.webp",
    "ui-t-pier": "assets/ui-t-pier.d8dbb292b4.webp",
    "ui-t-porch": "assets/ui-t-porch.830a67deae.webp",
    "ui-t-practice": "assets/ui-t-practice.cf2ba6ce1e.webp",
    "ui-t-recital": "assets/ui-t-recital.b91d941adc.webp",
    "ui-t-schoolHall": "assets/ui-t-schoolHall.5ad376a2c5.webp",
    "ui-t-shed": "assets/ui-t-shed.3c3dfbf4d9.webp",
    "ui-t-shore": "assets/ui-t-shore.f961672c1b.webp",
    "ui-t-slope": "assets/ui-t-slope.335cffe2ca.webp",
    "ui-t-sports": "assets/ui-t-sports.55c11c0e99.webp",
    "ui-t-square": "assets/ui-t-square.62380ef2cb.webp",
    "ui-t-stage": "assets/ui-t-stage.cf71d1f065.webp",
    "ui-t-storehouse": "assets/ui-t-storehouse.d3225650e3.webp",
    "ui-t-teahouse": "assets/ui-t-teahouse.e0a9725286.webp",
    "ui-t-terrace": "assets/ui-t-terrace.52fd1a92c1.webp",
    "ui-t-track": "assets/ui-t-track.4ba54c866b.webp",
    "ui-t-trail": "assets/ui-t-trail.eb85167d3e.webp",
    "ui-t-wing": "assets/ui-t-wing.3a16721eaa.webp",
    "ui-t-yae": "assets/ui-t-yae.06a10827bc.webp",
    "ui-t-yaeStage": "assets/ui-t-yaeStage.20dbf42bbe.webp",
  };
  const stops = {
    "~campus/main": ["campus", "main", -3.0, 38.0, "莲之空女学院", 242],
    dormEntry: ["campus", "dormEntry", -346.395, 237.06832999999997, "正入口", 242],
    track: ["campus", "track", -147.0, 18.0, "操场直道", 242],
    clubEntry: ["campus", "clubEntry", -166.0, 92.0, "部室棟 · 楼门", 242],
    pergola: ["campus", "pergola", -10.005, -18.99, "屋顶 · 藤架与花坛", 242],
    pier: ["campus", "pier", -184.22, -93.7, "蓮ノ湖 · 栈桥", 242],
    shore: ["campus", "shore", -193.0, -86.0, "蓮ノ湖 · 南岸", 242],
    lawn: ["campus", "lawn", -15.0, -43.6, "校舍后草坪", 242],
    shed: ["campus", "shed", 26.0, -44.0, "校舍后方 · 物置", 242],
    teahouse: ["campus", "teahouse", -236.2, -33.6, "日本庭园", 242],
    recital: ["campus", "recital", -103.6, 75.51, "音乐堂门廊", 242],
    arcade: ["campus", "arcade", -111.0, 25.99, "体育馆架空层", 242],
    gallery: ["campus", "gallery", -24.474, -20.803, "校舍连廊", 242],
    terrace: ["campus", "terrace", -58.9, 8.9, "食堂露台", 242],
    porch: ["campus", "porch", 1.24, -8.3, "校舍正入口", 242],
    garden: ["campus", "garden", -2.075, -21.785, "屋顶花园", 242],
    avenue: ["campus", "avenue", -3.0, 38.0, "樱花道", 242],
    court: ["campus", "court", -34.4, 28.5, "中庭", 242],
    square: ["campus", "square", -13.0, 2.0, "校舍前广场", 242],
    food: ["campus", "food", -52.0, 15.0, "食堂", 242],
    hall: ["campus", "hall", -108.3, 90.45, "音乐堂", 242],
    gym: ["campus", "gym", -90.5, 34.5, "体育馆", 242],
    stage: ["campus", "stage", -58.5, 106.6, "野外舞台", 242],
    market: ["campus", "market", -61.6, 73.0, "摊位主街", 242],
    club: ["campus", "club", -162.0, 72.0, "部室棟", 242],
    bus: ["campus", "bus", -19.0, 81.3, "正门公交站", 242],
    trail: ["campus", "trail", -303.52296, 252.18252, "寮 · 门前坡道", 242],
    dormGate: ["campus", "dormGate", -319.56947, 261.5834, "寮 · 正门前", 242],
    hill: ["campus", "hill", -157.86464, 172.89373, "上山路 · 山下", 242],
    slope: ["campus", "slope", -51.07342, 187.35214, "上山路 · 坡道", 242],
    fountain: ["campus", "fountain", -337.20355, 257.49961, "寮前庭 · 喷泉", 242],
    parking: ["campus", "parking", 52.0, 30.0, "停车场", 242],
    hall2: ["campus", "hall2", 133.0, 31.0, "第二音乐堂", 242],
    live: ["campus", "live", -160.5, 21.2, "操场主舞台", 242],
    backstage: ["campus", "backstage", -199.2, 30.1, "舞台后台", 242],
    "~room_school/main": ["room_school", "main", 24.71927, -21.00413, "校舍", 242],
    lobby1f: ["room_school", "lobby1f", -0.01753, -28.375, "一楼大厅", 242],
    foyer: ["room_school", "foyer", -0.025, -18.225, "鞋柜门厅", 242],
    schoolHall: ["room_school", "schoolHall", 28.875059999999998, -23.309720000000002, "一楼走廊", 242],
    stair1f: ["room_school", "stair1f", 28.75582, -26.156950000000002, "校舍 · 楼梯", 242],
    hall2f: ["room_school", "hall2f", 28.875059999999998, -23.309720000000002, "二楼走廊", 242],
    exhibit: ["room_school", "exhibit", 17.53487, -16.19534, "学园偶像部展示室", 242],
    lobby2f: ["room_school", "lobby2f", -0.01753, -32.225, "校舍 · 二楼大厅", 242],
    stair2f: ["room_school", "stair2f", 28.75582, -26.156950000000002, "校舍 · 楼梯", 242],
    hall3f: ["room_school", "hall3f", 28.875059999999998, -23.309720000000002, "三楼走廊", 242],
    classroom1: ["room_school", "classroom1", 24.71927, -21.00413, "一年级教室", 242],
    lobby3f: ["room_school", "lobby3f", -0.01753, -28.375, "校舍 · 三楼大厅", 242],
    stair3f: ["room_school", "stair3f", 28.75582, -26.156950000000002, "校舍 · 楼梯", 242],
    hall4f: ["room_school", "hall4f", 28.875059999999998, -23.309720000000002, "四楼走廊", 242],
    classroom: ["room_school", "classroom", 24.71927, -21.00413, "二年级教室", 242],
    lobby4f: ["room_school", "lobby4f", 0.68247, -28.475, "校舍 · 四楼大厅", 242],
    stair4f: ["room_school", "stair4f", 28.81187, -26.173029999999997, "天台温室", 242],
    classroom3: ["room_school", "classroom3", 24.71927, -21.00413, "三年级教室", 242],
    infirmary: ["room_school", "infirmary", 14.04187, -23.59754, "保健室", 242],
    libraryHall: ["room_school", "libraryHall", -14.50938, -28.54447, "校舍 · 图书馆门前", 242],
    councilHall: ["room_school", "councilHall", -14.50164, -28.515479999999997, "学生会室门前", 242],
    library: ["room_school", "library", -22.45053, -25.49165, "图书馆", 242],
    council: ["room_school", "council", -13.642639999999998, -24.71855, "学生会室", 242],
    control: ["room_school", "control", -5.16602, -22.8219, "主控间", 242],
    broadcast: ["room_school", "broadcast", -6.757079999999999, -22.81091, "配信录音间", 242],
    "~room_club/main": ["room_club", "main", 3.7939999999999996, 3.095, "部室棟", 242],
    hallway: ["room_club", "hallway", 0.925, 0.325, "二楼走廊", 242],
    clubroom: ["room_club", "clubroom", 3.7939999999999996, 3.095, "部室", 242],
    club1f: ["room_club", "club1f", -0.625, -4.675, "一楼门厅", 242],
    storehouse: ["room_club", "storehouse", -0.575, 5.935, "大仓库与圣堂", 242],
    "~room_clubearly/main": ["room_clubearly", "main", 1.725, 3.925, "部室棟 · 部室（103、104 期）", 242],
    clubEarly: ["room_clubearly", "clubEarly", 1.725, 3.925, "旧部室", 242],
    "~room_practice/main": ["room_practice", "main", -2.675, -2.075, "练习室", 242],
    practice: ["room_practice", "practice", -2.675, -2.075, "练习室", 242],
    "~room_recital/main": ["room_recital", "main", 0.025, 24.975, "音乐堂 · 大厅", 242],
    music: ["room_recital", "music", 0.025, 24.975, "大厅", 242],
    musicStage: ["room_recital", "musicStage", 0.0, 0.3, "舞台", 242],
    wing: ["room_recital", "wing", -9.525, -1.125, "舞台侧台", 242],
    "~room_hall2/main": ["room_hall2", "main", 0.0, 25.0, "第二音乐堂 · 八重咲观众席", 242],
    yae: ["room_hall2", "yae", 0.0, 25.0, "八重咲观众席", 242],
    yaeStage: ["room_hall2", "yaeStage", 0.0, -2.7, "八重咲舞台", 242],
    yaeFoyer: ["room_hall2", "yaeFoyer", 0.025, 47.475, "门厅", 242],
    "~room_gym/main": ["room_gym", "main", -6.025, 11.975, "体育馆 · 篮球场", 242],
    sports: ["room_gym", "sports", -6.025, 11.975, "篮球场", 242],
    "~room_dining/main": ["room_dining", "main", 0.025, -5.575, "食堂 · 用餐区与露台", 242],
    dining: ["room_dining", "dining", 0.025, -5.575, "用餐区与露台", 242],
    "~room_dorm1f/main": ["room_dorm1f", "main", 1.375, 15.675, "寮 · 一楼", 242],
    lounge: ["room_dorm1f", "lounge", 1.375, 15.675, "一楼谈话室", 242],
    dormEntrance: ["room_dorm1f", "dormEntrance", 1.05281, 24.91166, "玄关", 242],
    kitchen: ["room_dorm1f", "kitchen", -7.098540000000001, 13.029639999999999, "调理室", 242],
    bath: ["room_dorm1f", "bath", -8.25108, -8.38439, "大浴场", 242],
    dormStair: ["room_dorm1f", "dormStair", 3.7808100000000002, -14.146880000000001, "一楼楼梯", 242],
    "~room_dorm2f/main": ["room_dorm2f", "main", 0.025, 11.625, "寮 · 二楼", 242],
    dormHall: ["room_dorm2f", "corridor", 0.025, 11.625, "二楼走廊", 242],
    "dorm:kaho": ["room_dorm2f", "kaho", -2.35, 5.9611, "日野下花帆", 242],
    "dorm:sayaka": ["room_dorm2f", "sayaka", 2.35, -5.9603, "村野さやか", 242],
    "dorm:rurino": ["room_dorm2f", "rurino", 2.35, 6.489, "大沢瑠璃乃", 242],
    "dorm:kozue": ["room_dorm2f", "kozue", 2.35, 3.1787, "乙宗梢", 242],
    "dorm:tsuzuri": ["room_dorm2f", "tsuzuri", 2.35, -9.269400000000001, "夕霧綴理", 242],
    "dorm:megumi": ["room_dorm2f", "megumi", 2.35, -2.6502, "藤島慈", 242],
    "dorm:ginko": ["room_dorm2f", "ginko", -2.35, -3.1795999999999998, "百生吟子", 242],
    "dorm:kosuzu": ["room_dorm2f", "kosuzu", -2.35, -6.489199999999999, "徒町小鈴", 242],
    "dorm:hime": ["room_dorm2f", "hime", -2.35, -9.798200000000001, "安養寺姫芽", 242],
    "dorm:ceras": ["room_dorm2f", "ceras", -2.35, 12.5808, "セラス 柳田 リリエンフェルト", 242],
    "dorm:izumi": ["room_dorm2f", "izumi", -2.35, 9.2713, "桂城泉", 242],
    "~room_dorm2f/kaho_door": ["room_dorm2f", "kaho_door", -2.125, 6.3461, "日野下花帆 · 玄关", 242],
    "~room_dorm2f/sayaka_door": ["room_dorm2f", "sayaka_door", 2.125, -6.3453, "村野さやか · 玄关", 242],
    "~room_dorm2f/rurino_door": ["room_dorm2f", "rurino_door", 2.125, 6.104, "大沢瑠璃乃 · 玄关", 242],
    "~room_dorm2f/kozue_door": ["room_dorm2f", "kozue_door", 2.125, 2.7937, "乙宗梢 · 玄关", 242],
    "~room_dorm2f/tsuzuri_door": ["room_dorm2f", "tsuzuri_door", 2.125, -9.6544, "夕霧綴理 · 玄关", 242],
    "~room_dorm2f/megumi_door": [
      "room_dorm2f",
      "megumi_door",
      2.175,
      -3.0351999999999997,
      "藤島慈 · 玄关",
      242,
    ],
    "~room_dorm2f/ginko_door": ["room_dorm2f", "ginko_door", -2.125, -2.7946, "百生吟子 · 玄关", 242],
    "~room_dorm2f/kosuzu_door": ["room_dorm2f", "kosuzu_door", -2.125, -6.1042, "徒町小鈴 · 玄关", 242],
    "~room_dorm2f/hime_door": ["room_dorm2f", "hime_door", -2.125, -9.4132, "安養寺姫芽 · 玄关", 242],
    "~room_dorm2f/ceras_door": [
      "room_dorm2f",
      "ceras_door",
      -2.125,
      12.9658,
      "セラス 柳田 リリエンフェルト · 玄关",
      242,
    ],
    "~room_dorm2f/izumi_door": ["room_dorm2f", "izumi_door", -2.125, 9.6563, "桂城泉 · 玄关", 242],
    "@utatsu/main": ["utatsu", "main", -0.18, 7.13, "卯辰山", 242],
    "@utatsu/bench": ["utatsu", "bench", 2.465, 4.3, "长椅", 242],
    "@utatsu/path": ["utatsu", "path", -9.022, 7.63, "山径", 242],
    "@utatsu/overlook": ["utatsu", "overlook", 2.13, 3.248, "金泽市街", 242],
    "@kenrokuen/main": ["kenrokuen", "main", 2.826, 4.377, "兼六园", 150.46],
    "@kenrokuen/lantern": ["kenrokuen", "lantern", 1.82, 0.29, "兼六园", 150.46],
    "@kenrokuen/garden": ["kenrokuen", "garden", -5.86, 3.21, "兼六园", 150.46],
    "@kenrokuen/oldpine": ["kenrokuen", "oldpine", -9.32, 2.74, "兼六园", 150.46],
    "@kenrokuen/stream": ["kenrokuen", "stream", -31.162, 1.55, "兼六园", 150.46],
    "@station/main": ["station", "main", 0.0, 33.731, "金泽站", 303],
    "@station/gate": ["station", "gate", -0.24, 25.64, "金泽站", 303],
    "@station/post": ["station", "post", -2.864, 11.793, "金泽站", 303],
    "@station/dome": ["station", "dome", -2.04, -19.8, "金泽站", 303],
    "@station/foyer": ["station", "foyer", -6.98, -62.42, "金泽站", 303],
    "@station/entrance": ["station", "entrance", 1.68, -60.56, "金泽站", 303],
    "@higashi/main": ["higashi", "main", 0.547, 54.841, "东茶屋街", 103.31],
    "@higashi/willow": ["higashi", "willow", 1.266, 55.923, "东茶屋街", 103.31],
    "@higashi/shima": ["higashi", "shima", 2.1830000000000003, 16.192999999999998, "东茶屋街", 103.31],
    "@higashi/avenue": ["higashi", "avenue", -0.6459999999999999, 37.835, "东茶屋街", 103.31],
    "@higashi/cross": ["higashi", "cross", 0.10800000000000001, -26.147, "东茶屋街", 103.31],
    "@higashi/kaika": ["higashi", "kaika", -2.319, -5.9239999999999995, "东茶屋街", 103.31],
    "@higashi/reverse": ["higashi", "reverse", 1.3130000000000002, -48.097, "东茶屋街", 103.31],
    "@higashi/plaza": ["higashi", "plaza", -12.985999999999999, 55.458, "东茶屋街", 103.31],
    "@higashi/sweet": ["higashi", "sweet", 0.35100000000000003, 54.217, "东茶屋街", 103.31],
    "@higashi/fruit": ["higashi", "fruit", 2.209, 57.367, "东茶屋街", 103.31],
    "@higashi/soyu": ["higashi", "soyu", -29.698, 43.975, "东茶屋街", 103.31],
    "@higashi/lane": ["higashi", "lane", -24.956999999999997, 52.309, "东茶屋街", 103.31],
    "@higashi/craft": ["higashi", "craft", -29.244, 39.115, "东茶屋街", 103.31],
    "@higashi/tea": ["higashi", "tea", -29.119, 36.601, "东茶屋街", 103.31],
    "@higashi/tokonoma": ["higashi", "tokonoma", -29.023000000000003, 33.469, "东茶屋街", 103.31],
    "@omicho/main": ["omicho", "main", -2.425, 0.138, "近江町市场", 276.69],
    "@omicho/oden": ["omicho", "oden", 3.502, 1.485, "近江町市场", 276.69],
    "@omicho/pot": ["omicho", "pot", 5.285, 1.374, "近江町市场", 276.69],
    "@omicho/neko": ["omicho", "neko", 5.053999999999999, 2.2359999999999998, "近江町市场", 276.69],
    "@omicho/table": ["omicho", "table", 4.466, -0.7509999999999999, "近江町市场", 276.69],
    "@omicho/shop": ["omicho", "shop", 4.102, 0.11199999999999999, "近江町市场", 276.69],
    "@omicho/market": ["omicho", "market", -0.9840000000000001, 14.923, "近江町市场", 276.69],
    "@omicho/seafood": ["omicho", "seafood", 0.252, 10.985999999999999, "近江町市场", 276.69],
    "@omicho/ice": ["omicho", "ice", 0.715, 32.82, "近江町市场", 276.69],
    "@omicho/lattice": ["omicho", "lattice", 1.365, -8.934, "近江町市场", 276.69],
    "@omicho/return": ["omicho", "return", 11.53, 0.14, "近江町市场", 276.69],
    "@omicho/crossing": ["omicho", "crossing", 0.184, -49.935, "近江町市场", 276.69],
    "@omicho/naka": ["omicho", "naka", 27.42767, -70.77797, "近江町市场", 276.69],
    "@omicho/yamaka": ["omicho", "yamaka", 31.52179, -66.98939999999999, "近江町市场", 276.69],
    "@omicho/lane": ["omicho", "lane", 39.12119, -63.80849, "近江町市场", 276.69],
    "@omicho/shin": ["omicho", "shin", 57.91513, -77.17851, "近江町市场", 276.69],
    "@omicho/steps": ["omicho", "steps", 25.057, -98.22399999999999, "近江町市场", 276.69],
    "@omicho/gallery": ["omicho", "gallery", 55.22911, -80.55338, "近江町市场", 276.69],
    "@omicho/denbei": ["omicho", "denbei", 42.86854, -90.579, "近江町市场", 276.69],
    "@omicho/emza": ["omicho", "emza", 9.389, -142.756, "近江町市场", 276.69],
    "@omicho/maki": ["omicho", "maki", 42.53771, -61.01021, "近江町市场", 276.69],
    "@omicho/maki_grapes": ["omicho", "maki_grapes", 46.49142, -63.87666, "近江町市场", 276.69],
    "@omicho/maki_counter": ["omicho", "maki_counter", 45.57299, -61.98249, "近江町市场", 276.69],
    "@omicho/maki_fruit": ["omicho", "maki_fruit", 43.81357, -62.55814, "近江町市场", 276.69],
    "@omicho/maki_market": ["omicho", "maki_market", 37.204769999999996, -65.15478, "近江町市场", 276.69],
    "@omicho/hirai": ["omicho", "hirai", 17.238, -92.83, "近江町市场", 276.69],
    "@omicho/hirai_door": [
      "omicho",
      "hirai_door",
      23.261999999999997,
      -92.76799999999999,
      "近江町市场",
      276.69,
    ],
    "@omicho/hirai_bowl": ["omicho", "hirai_bowl", 16.362000000000002, -91.137, "近江町市场", 276.69],
    "@omicho/hirai_hall": ["omicho", "hirai_hall", 10.654000000000002, -93.76, "近江町市场", 276.69],
    "@omicho/hirai_display": ["omicho", "hirai_display", 21.236, -90.791, "近江町市场", 276.69],
    "@kazuemachi/main": ["kazuemachi", "main", -50.49100000000001, -1.4869999999999999, "主计町茶屋街", 218],
    "@kazuemachi/corner": ["kazuemachi", "corner", -50.675, -4.993, "主计町茶屋街", 218],
    "@kazuemachi/steps": ["kazuemachi", "steps", -38.037, -11.19, "主计町茶屋街", 218],
    "@kazuemachi/eaves": ["kazuemachi", "eaves", -41.532, -11.106, "主计町茶屋街", 218],
    "@kazuemachi/tea": ["kazuemachi", "tea", -28.2, 4.115, "主计町茶屋街", 218],
    "@kazuemachi/river": ["kazuemachi", "river", -76.954, 4.071000000000001, "主计町茶屋街", 218],
    "@kazuemachi/across": ["kazuemachi", "across", 44.655, 25.239, "主计町茶屋街", 218],
    "@kazuemachi/bridge": ["kazuemachi", "bridge", -106.81, 13.22, "主计町茶屋街", 218],
    "@gyokusen/main": ["gyokusen", "main", -19.925, -5.312, "玉泉院丸庭园", 242],
    "@gyokusen/bridge": ["gyokusen", "bridge", 2.717, -10.761, "玉泉院丸庭园", 242],
    "@gyokusen/pond": ["gyokusen", "pond", -11.138, 3.51, "玉泉院丸庭园", 242],
    "@gyokusen/maple": ["gyokusen", "maple", 2.145, -17.028, "玉泉院丸庭园", 242],
    "@gyokusen/cascade": ["gyokusen", "cascade", 14.37, -33.067, "玉泉院丸庭园", 242],
    "@gyokusen/parasol": ["gyokusen", "parasol", 12.657, 29.647, "玉泉院丸庭园", 242],
    "@gyokusen/teahouse": ["gyokusen", "teahouse", 4.629, 2.501, "玉泉院丸庭园", 242],
    "@gyokusen/terrace": ["gyokusen", "terrace", -17.678, 4.317, "玉泉院丸庭园", 242],
    "@ishikawa/main": ["ishikawa", "main", -1.584, 60.809, "金泽城 石川门", 242],
    "@ishikawa/photo": ["ishikawa", "photo", -1.923, 48.416000000000004, "金泽城 石川门", 242],
    "@ishikawa/tower": ["ishikawa", "tower", 0.836, 25.316, "金泽城 石川门", 242],
    "@ishikawa/entry": ["ishikawa", "entry", 1.2209999999999999, 14.19, "金泽城 石川门", 242],
    "@ishikawa/court": ["ishikawa", "court", -4.126, -10.815999999999999, "金泽城 石川门", 242],
    "@ishikawa/exit": ["ishikawa", "exit", 23.718000000000004, -9.967, "金泽城 石川门", 242],
    "@ishikawa/bridge": ["ishikawa", "bridge", 0.24600000000000002, 47.074, "金泽城 石川门", 242],
    "@oyama/main": ["oyama", "main", 0.414, 22.631999999999998, "尾山神社", 242],
    "@oyama/torii": ["oyama", "torii", 0.614, 44.271, "尾山神社", 242],
    "@oyama/glass": ["oyama", "glass", 0.011000000000000001, 22.593000000000004, "尾山神社", 242],
    "@oyama/arch": ["oyama", "arch", -1.423, 7.315, "尾山神社", 242],
    "@oyama/hall": ["oyama", "hall", 0.12300000000000001, -27.791, "尾山神社", 242],
    "@oyama/offering": ["oyama", "offering", -0.902, -40.338, "尾山神社", 242],
    "@oyama/fortune": ["oyama", "fortune", -18.320999999999998, -41.333, "尾山神社", 242],
    "@oyama/garden": ["oyama", "garden", 34.846, -51.872, "尾山神社", 242],
    "@library/main": ["library", "main", -6.412000000000001, 4.069, "石川县立图书馆", 242],
    "@library/ring": ["library", "ring", -4.831, 24.116999999999997, "石川县立图书馆", 242],
    "@library/compass": ["library", "compass", -4.9, -1.6, "石川县立图书馆", 242],
    "@library/stacks": ["library", "stacks", -6.122999999999999, -10.321, "石川县立图书馆", 242],
    "@library/deck": ["library", "deck", -13.442, 4.098, "石川县立图书馆", 242],
    "@meiji/main": ["meiji", "main", -1.5430000000000001, 30.189, "明治纪念之标", 242],
    "@meiji/monument": ["meiji", "monument", 0.129, 16.188, "明治纪念之标", 242],
    "@meiji/bronze": ["meiji", "bronze", 0.281, 10.182, "明治纪念之标", 242],
    "@meiji/lawn": ["meiji", "lawn", 7.018, 35.645, "明治纪念之标", 242],
    "@meiji/lateral": ["meiji", "lateral", 6.35, 16.18, "明治纪念之标", 242],
    "@meiji/discovery": ["meiji", "discovery", -16.113, 41.203, "明治纪念之标", 242],
    "@nagamachi/main": ["nagamachi", "main", -1.6580000000000001, 9.892000000000001, "长町武家屋敷迹", 242],
    "@nagamachi/bridge": ["nagamachi", "bridge", 3.445, 0.973, "长町武家屋敷迹", 242],
    "@nagamachi/south": ["nagamachi", "south", 1.651, 1.234, "长町武家屋敷迹", 242],
    "@nagamachi/winter": ["nagamachi", "winter", -4.737, -8.591000000000001, "长町武家屋敷迹", 242],
    "@nagamachi/corner": ["nagamachi", "corner", 12.215, 40.306, "长町武家屋敷迹", 242],
    "@nagamachi/gate": ["nagamachi", "gate", -0.31, 12.458, "长町武家屋敷迹", 242],
    "@nagamachi/alley": ["nagamachi", "alley", -13.564, -0.484, "长町武家屋敷迹", 242],
    "@nishi/main": ["nishi", "main", 1.422, 14.44, "西茶屋街", 242],
    "@nishi/museum": ["nishi", "museum", 1.381, -35.583, "西茶屋街", 242],
    "@nishi/hall": ["nishi", "hall", -6.19, -38.611, "西茶屋街", 242],
    "@nishi/target": ["nishi", "target", -11.522, -38.679, "西茶屋街", 242],
    "@nishi/shop": ["nishi", "shop", 1.212, 41.63399999999999, "西茶屋街", 242],
    "@nishi/matcha": ["nishi", "matcha", -11.452, 38.354, "西茶屋街", 242],
    "@nishi/street": ["nishi", "street", -0.44299999999999995, -26.261, "西茶屋街", 242],
    "@yuzen/main": ["yuzen", "main", -0.684, 2.541, "加贺友禅会馆", 242],
    "@yuzen/loom": ["yuzen", "loom", 0.29600000000000004, -4.85, "加贺友禅会馆", 242],
    "@yuzen/lotus": ["yuzen", "lotus", 0.14400000000000002, 0.545, "加贺友禅会馆", 242],
    "@yuzen/wash": ["yuzen", "wash", -0.22, 0.579, "加贺友禅会馆", 242],
    "@yuzen/shop": ["yuzen", "shop", 0.12, 1.923, "加贺友禅会馆", 242],
    "@fushin/main": ["fushin", "main", -0.6679999999999999, 1.742, "寺町屋 风心庵", 242],
    "@fushin/wall": ["fushin", "wall", 1.693, -0.696, "寺町屋 风心庵", 242],
    "@fushin/chimes": ["fushin", "chimes", -0.262, -0.9840000000000001, "寺町屋 风心庵", 242],
    "@fushin/entry": ["fushin", "entry", 0.321, 8.927999999999999, "寺町屋 风心庵", 242],
    "@fushin/rear": ["fushin", "rear", 0.0, -3.782, "寺町屋 风心庵", 242],
    "@chaya/main": ["chaya", "main", 0.8640000000000001, 2.738, "金泽茶屋", 242],
    "@chaya/table": ["chaya", "table", -0.434, -1.4609999999999999, "金泽茶屋", 242],
    "@chaya/iris": ["chaya", "iris", -0.667, -4.531000000000001, "金泽茶屋", 242],
    "@chaya/banquet": ["chaya", "banquet", -4.618, -0.894, "金泽茶屋", 242],
    "@hakuro/main": ["hakuro", "main", -0.767, 2.582, "和栗白露", 242],
    "@hakuro/silk": ["hakuro", "silk", 1.854, 1.114, "和栗白露", 242],
    "@hakuro/shoji": ["hakuro", "shoji", -1.117, -1.652, "和栗白露", 242],
    "@hakuro/rear": ["hakuro", "rear", -0.263, -3.738, "和栗白露", 242],
    "@ritsuka/main": ["ritsuka", "main", -0.28600000000000003, 3.767, "冰菓子 Ritsuka", 242],
    "@ritsuka/ice": ["ritsuka", "ice", -0.956, -1.6569999999999998, "冰菓子 Ritsuka", 242],
    "@ritsuka/door": ["ritsuka", "door", 0.095, 8.214, "冰菓子 Ritsuka", 242],
    "@ritsuka/sweets": ["ritsuka", "sweets", -0.76, -0.345, "冰菓子 Ritsuka", 242],
    "@ritsuka/vase": ["ritsuka", "vase", 0.713, -2.804, "冰菓子 Ritsuka", 242],
    "@koya/main": ["koya", "main", -0.773, -0.075, "香屋", 242],
    "@koya/door": ["koya", "door", -1.97, 10.047, "香屋", 242],
    "@koya/bags": ["koya", "bags", 1.042, -1.581, "香屋", 242],
    "@koya/incense": ["koya", "incense", -1.091, -1.58, "香屋", 242],
    "@koya/shop": ["koya", "shop", -2.459, 5.407, "香屋", 242],
    "@katani/main": ["katani", "main", -0.655, 0.096, "金箔工房 Katani", 242],
    "@katani/gold": ["katani", "gold", 1.4980000000000002, -0.052000000000000005, "金箔工房 Katani", 242],
    "@katani/mirror": ["katani", "mirror", 1.1640000000000001, -1.357, "金箔工房 Katani", 242],
    "@katani/shop": ["katani", "shop", -0.951, 5.971, "金箔工房 Katani", 242],
    "@katani/gate": ["katani", "gate", 1.5659999999999998, 11.616, "金箔工房 Katani", 242],
    "@akaneya/main": ["akaneya", "main", -0.8370000000000001, 5.865, "茜屋", 242],
    "@akaneya/door": ["akaneya", "door", -0.166, 10.627, "茜屋", 242],
    "@akaneya/dye": ["akaneya", "dye", -0.7809999999999999, 2.654, "茜屋", 242],
    "@akaneya/tote": ["akaneya", "tote", -0.06, -3.588, "茜屋", 242],
    "@akaneya/room": ["akaneya", "room", 1.071, -2.234, "茜屋", 242],
    "@toan/main": ["toan", "main", -1.954, 2.286, "to-an", 242],
    "@toan/wheel": ["toan", "wheel", -0.05, -1.5859999999999999, "to-an", 242],
    "@toan/gallery": ["toan", "gallery", 1.136, 0.513, "to-an", 242],
    "@toan/flowers": ["toan", "flowers", -0.28, -0.382, "to-an", 242],
    "@toan/door": ["toan", "door", -1.236, 8.216000000000001, "to-an", 242],
    "@kurumi/main": ["kurumi", "main", -0.873, 0.784, "金泽 Kurumi", 242],
    "@kurumi/knot": ["kurumi", "knot", -0.066, -1.043, "金泽 Kurumi", 242],
    "@kurumi/ornaments": ["kurumi", "ornaments", 0.991, 3.628, "金泽 Kurumi", 242],
    "@kurumi/gate": ["kurumi", "gate", -2.9410000000000003, 8.312000000000001, "金泽 Kurumi", 242],
    "@yaoyorozu/main": ["yaoyorozu", "main", 0.629, 4.803, "八百萬本铺", 242],
    "@yaoyorozu/front": ["yaoyorozu", "front", -1.41, 13.458, "八百萬本铺", 242],
    "@yaoyorozu/wares": ["yaoyorozu", "wares", 2.614, -2.7110000000000003, "八百萬本铺", 242],
    "@yaoyorozu/gifts": ["yaoyorozu", "gifts", 0.07200000000000001, 2.805, "八百萬本铺", 242],
    "@yaoyorozu/room": ["yaoyorozu", "room", 0.35100000000000003, 0.612, "八百萬本铺", 242],
    "@yaoyorozu/daruma": ["yaoyorozu", "daruma", 0.774, -0.506, "八百萬本铺", 242],
    "@hirai/main": ["hirai", "main", -0.12, 3.8930000000000002, "海鲜丼家 平井", 242],
    "@hirai/door": ["hirai", "door", -0.182, 9.917, "海鲜丼家 平井", 242],
    "@hirai/bowl": ["hirai", "bowl", -1.8130000000000002, 3.017, "海鲜丼家 平井", 242],
    "@hirai/hall": ["hirai", "hall", 0.81, -2.6910000000000003, "海鲜丼家 平井", 242],
    "@hirai/display": ["hirai", "display", -2.1590000000000003, 7.891, "海鲜丼家 平井", 242],
    "@maki/main": ["maki", "main", -1.768, 6.2170000000000005, "牧果实店", 242],
    "@maki/grapes": ["maki", "grapes", -0.151, 1.609, "牧果实店", 242],
    "@maki/counter": ["maki", "counter", 0.17300000000000001, 3.6889999999999996, "牧果实店", 242],
    "@maki/fruit": ["maki", "fruit", -1.601, 4.218, "牧果实店", 242],
    "@maki/market": ["maki", "market", -8.512, 5.848, "牧果实店", 242],
    "@ootsuka/main": ["ootsuka", "main", 0.21899999999999997, 3.763, "西餐厅 Otsuka", 242],
    "@ootsuka/rice": ["ootsuka", "rice", -1.232, 1.1179999999999999, "西餐厅 Otsuka", 242],
    "@ootsuka/street": ["ootsuka", "street", 1.0270000000000001, 8.942, "西餐厅 Otsuka", 242],
    "@ootsuka/left": ["ootsuka", "left", 0.84, -3.576, "西餐厅 Otsuka", 242],
    "@ootsuka/portrait": ["ootsuka", "portrait", -0.595, 1.474, "西餐厅 Otsuka", 242],
    "@kanazawaya/main": ["kanazawaya", "main", 0.866, 1.6269999999999998, "金泽屋咖啡店", 242],
    "@kanazawaya/window": ["kanazawaya", "window", -0.47, -3.7489999999999997, "金泽屋咖啡店", 242],
    "@kanazawaya/latte": ["kanazawaya", "latte", 0.344, 2.186, "金泽屋咖啡店", 242],
    "@kanazawaya/handbrew": ["kanazawaya", "handbrew", -1.371, 2.084, "金泽屋咖啡店", 242],
    "@kanazawaya/rear": ["kanazawaya", "rear", 0.731, -3.427, "金泽屋咖啡店", 242],
    "@ukeian/main": ["ukeian", "main", -0.225, 7.204, "金泽乌鸡庵", 242],
    "@ukeian/soft": ["ukeian", "soft", 0.7240000000000001, 1.537, "金泽乌鸡庵", 242],
    "@ukeian/cakes": ["ukeian", "cakes", 0.423, 1.827, "金泽乌鸡庵", 242],
    "@ukeian/counter": ["ukeian", "counter", 0.374, -0.738, "金泽乌鸡庵", 242],
    "@ukeian/case": ["ukeian", "case", -1.341, 5.481, "金泽乌鸡庵", 242],
    "@murakami/main": ["murakami", "main", -0.85224, 1.50386, "和菓子村上", 242],
    "@murakami/tea": ["murakami", "tea", -0.8290000000000001, 0.132, "和菓子村上", 242],
    "@murakami/case": ["murakami", "case", 1.5419999999999998, 3.503, "和菓子村上", 242],
    "@murakami/salon": ["murakami", "salon", 0.071, -4.4910000000000005, "和菓子村上", 242],
    "@murakami/door": ["murakami", "door", -1.212, 9.641, "和菓子村上", 242],
    "@hachiban/main": ["hachiban", "main", 0.737, 4.827, "八番拉面", 242],
    "@hachiban/corn": ["hachiban", "corn", 0.871, 1.262, "八番拉面", 242],
    "@hachiban/bar": ["hachiban", "bar", -0.925, 2.459, "八番拉面", 242],
    "@hachiban/menu": ["hachiban", "menu", 0.782, -4.763, "八番拉面", 242],
    "@hachiban/front": ["hachiban", "front", 0.42200000000000004, -4.5169999999999995, "八番拉面", 242],
    "@oshizushi/main": ["oshizushi", "main", -0.856, 2.4930000000000003, "金泽寿司", 242],
    "@oshizushi/press": ["oshizushi", "press", 0.34600000000000003, -0.19, "金泽寿司", 242],
    "@oshizushi/bar": ["oshizushi", "bar", -2.311, 1.31, "金泽寿司", 242],
    "@oshizushi/counter": ["oshizushi", "counter", 1.466, -2.8339999999999996, "金泽寿司", 242],
    "@yanagi/main": ["yanagi", "main", 1.264, 2.291, "茶房 柳庵", 242],
    "@yanagi/willow": ["yanagi", "willow", 1.916, -3.467, "茶房 柳庵", 242],
    "@yanagi/sweets": ["yanagi", "sweets", -1.751, -1.6980000000000002, "茶房 柳庵", 242],
    "@yanagi/windows": ["yanagi", "windows", -3.17, -3.957, "茶房 柳庵", 242],
    "@yanagi/tea": ["yanagi", "tea", 1.605, 2.622, "茶房 柳庵", 242],
    "@teraoka/main": ["teraoka", "main", 0.07, 3.8139999999999996, "牛重 寺冈", 242],
    "@teraoka/door": ["teraoka", "door", -0.653, 9.288, "牛重 寺冈", 242],
    "@teraoka/steak": ["teraoka", "steak", 0.469, 0.079, "牛重 寺冈", 242],
    "@teraoka/table": ["teraoka", "table", 0.733, 1.271, "牛重 寺冈", 242],
    "@teraoka/bar": ["teraoka", "bar", 0.5720000000000001, -3.733, "牛重 寺冈", 242],
    "@masuho/main": ["masuho", "main", -10.84, 50.06, "增穗浦海岸", 242],
    "@masuho/terrace": ["masuho", "terrace", -9.572000000000001, 89.675, "增穗浦海岸", 242],
    "@masuho/coast": ["masuho", "coast", -10.913, 90.33, "增穗浦海岸", 242],
    "@masuho/west": ["masuho", "west", -16.04, 80.48899999999999, "增穗浦海岸", 242],
    "@masuho/hands": ["masuho", "hands", -9.726, 32.62, "增穗浦海岸", 242],
    "@masuho/along": ["masuho", "along", -10.802999999999999, 58.534, "增穗浦海岸", 242],
    "@masuho/northern": ["masuho", "northern", -11.95, -273.0, "增穗浦海岸", 242],
    "@masuho/southern": ["masuho", "southern", -8.647, 170.0, "增穗浦海岸", 242],
    "@masuho/bridge": ["masuho", "bridge", -4.162, 92.0, "增穗浦海岸", 242],
    "@masuho/hill": ["masuho", "hill", -12.675999999999998, -31.5, "增穗浦海岸", 242],
    "@masuho/surf": ["masuho", "surf", -57.997, -31.5, "增穗浦海岸", 242],
    "@masuho/shore": ["masuho", "shore", -70.1, -31.5, "增穗浦海岸", 242],
    "@masuho/steps": ["masuho", "steps", 6.553, 92.0, "增穗浦海岸", 242],
    "@masuho/front": ["masuho", "front", 68.67855, 81.68327000000001, "增穗浦海岸", 242],
    "@masuho/station": ["masuho", "station", 69.1899, 76.41895000000001, "增穗浦海岸", 242],
    "@masuho/hall": ["masuho", "hall", 58.52006, 66.63792000000001, "增穗浦海岸", 242],
    "@masuho/diner": ["masuho", "diner", 54.43108, 73.99056999999999, "增穗浦海岸", 242],
    "@masuho/order": ["masuho", "order", 49.544309999999996, 71.90528, "增穗浦海岸", 242],
    "@masuho/taste": ["masuho", "taste", 47.46902, 71.88636000000001, "增穗浦海岸", 242],
    "@masuho/cream": ["masuho", "cream", 47.39845999999999, 71.66279, "增穗浦海岸", 242],
    "@masuho/shrimp": ["masuho", "shrimp", 47.268029999999996, 71.91427, "增穗浦海岸", 242],
    "@masuho/lunch": ["masuho", "lunch", 51.7613, 74.07713, "增穗浦海岸", 242],
    "@masuho/market": ["masuho", "market", 56.7064, 66.25328, "增穗浦海岸", 242],
    "@masuho/shells": ["masuho", "shells", 56.12702, 68.48872999999999, "增穗浦海岸", 242],
    "@masuho/glass": ["masuho", "glass", 55.95093, 68.43611, "增穗浦海岸", 242],
    "@masuho/craft": ["masuho", "craft", 43.900479999999995, 63.10667, "增穗浦海岸", 242],
    "@masuho/exhibit": ["masuho", "exhibit", 40.599560000000004, 65.4876, "增穗浦海岸", 242],
    "@masuho/gallery": ["masuho", "gallery", 36.94547, 67.1128, "增穗浦海岸", 242],
    "@masuho/collection": ["masuho", "collection", 39.87793, 68.32231, "增穗浦海岸", 242],
    "@masuho/souvenirs": ["masuho", "souvenirs", 48.87357, 62.97349, "增穗浦海岸", 242],
    "@masuho/shellbeach": ["masuho", "shellbeach", -70.558, -30.913, "增穗浦海岸", 242],
    "@masuho/ridge": ["masuho", "ridge", -6.005, 91.238, "增穗浦海岸", 242],
    "@masuho/lookout": ["masuho", "lookout", -2.6189999999999998, -32.25, "增穗浦海岸", 242],
    "@masuho/runway": ["masuho", "runway", -15.610999999999999, -19.917, "增穗浦海岸", 242],
    "@masuho/perch": ["masuho", "perch", -10.593, 69.319, "增穗浦海岸", 242],
    "@aquarium/main": ["aquarium", "main", 30.11, 52.619, "能登岛水族馆", 242],
    "@aquarium/whale": ["aquarium", "whale", 27.223000000000003, 52.013999999999996, "能登岛水族馆", 242],
    "@aquarium/porthole": ["aquarium", "porthole", 19.365, 30.754, "能登岛水族馆", 242],
    "@aquarium/balcony": ["aquarium", "balcony", 17.75, 39.0, "能登岛水族馆", 242],
    "@aquarium/blue": ["aquarium", "blue", 30.0, 26.919, "能登岛水族馆", 242],
    "@aquarium/arcade": ["aquarium", "arcade", 30.0, 21.712, "能登岛水族馆", 242],
    "@aquarium/gallery": ["aquarium", "gallery", 12.379000000000001, 13.706, "能登岛水族馆", 242],
    "@aquarium/tai": ["aquarium", "tai", -5.551, 10.417, "能登岛水族馆", 242],
    "@aquarium/reef": ["aquarium", "reef", 4.8580000000000005, 13.0, "能登岛水族馆", 242],
    "@aquarium/jelly": ["aquarium", "jelly", -15.777000000000001, -1.632, "能登岛水族馆", 242],
    "@aquarium/touch": ["aquarium", "touch", 7.36, -4.13, "能登岛水族馆", 242],
    "@aquarium/tidal": ["aquarium", "tidal", 7.1370000000000005, -5.321000000000001, "能登岛水族馆", 242],
    "@aquarium/tunnel": ["aquarium", "tunnel", -8.0, -33.229, "能登岛水族馆", 242],
    "@aquarium/dolphins": ["aquarium", "dolphins", -8.34, -41.13, "能登岛水族馆", 242],
    "@aquarium/canopy": ["aquarium", "canopy", 16.0, -20.163, "能登岛水族馆", 242],
    "@aquarium/terrace": ["aquarium", "terrace", 24.730999999999998, -55.27, "能登岛水族馆", 242],
    "@aquarium/scope": ["aquarium", "scope", 28.063000000000002, -61.833, "能登岛水族馆", 242],
    "@aquarium/bay": ["aquarium", "bay", 29.393, -63.667, "能登岛水族馆", 242],
    "@aquarium/tea": ["aquarium", "tea", 33.577, -56.61, "能登岛水族馆", 242],
    "@aquarium/seal": ["aquarium", "seal", 18.769000000000002, -29.124000000000002, "能登岛水族馆", 242],
    "@aquarium/cars": ["aquarium", "cars", 34.096, 14.83, "能登岛水族馆", 242],
    "@aquarium/arena": ["aquarium", "arena", 85.34100000000001, -42.986999999999995, "能登岛水族馆", 242],
    "@ohno/main": ["ohno", "main", 5.349, 12.036, "大野港", 242],
    "@ohno/tower": ["ohno", "tower", -59.276, 11.623, "大野港", 242],
    "@ohno/bridge": ["ohno", "bridge", 1.8840000000000001, 11.811, "大野港", 242],
    "@ohno/east": ["ohno", "east", 25.648000000000003, 11.864, "大野港", 242],
    "@ohno/seaward": ["ohno", "seaward", -5.426, 0.8340000000000001, "大野港", 242],
    "@ohno/footpath": ["ohno", "footpath", 210.69299999999998, 12.265999999999998, "大野港", 242],
    "@ohno/walkback": ["ohno", "walkback", 205.547, -4.99, "大野港", 242],
    "@ohno/port": ["ohno", "port", 203.83599999999998, -33.768, "大野港", 242],
    "@ohno/corner": ["ohno", "corner", 195.31099999999998, -22.671, "大野港", 242],
    "@ohno/slope": ["ohno", "slope", 124.37200000000001, 44.827, "大野港", 242],
    "@ohno/quay": ["ohno", "quay", 35.117, 71.23899999999999, "大野港", 242],
    "@ohno/boat": ["ohno", "boat", 35.098, 120.887, "大野港", 242],
    "@ohno/lane": ["ohno", "lane", 77.343, 113.493, "大野港", 242],
    "@ohno/backstreet": ["ohno", "backstreet", 86.29299999999999, 163.439, "大野港", 242],
    "@ohno/lighthouse": ["ohno", "lighthouse", -92.339, 76.878, "大野港", 242],
    "@karakuri/main": ["karakuri", "main", -8.953, -4.863, "大野机关纪念馆", 242],
    "@karakuri/crown": ["karakuri", "crown", 9.67, 2.866, "大野机关纪念馆", 242],
    "@karakuri/windows": ["karakuri", "windows", 7.182, -5.2410000000000005, "大野机关纪念馆", 242],
    "@karakuri/gear": ["karakuri", "gear", 0.0, 6.652, "大野机关纪念馆", 242],
    "@karakuri/puzzle": ["karakuri", "puzzle", -1.577, -7.449, "大野机关纪念馆", 242],
    "@karakuri/invention": ["karakuri", "invention", 0.812, 0.133, "大野机关纪念馆", 242],
    "@karakuri/sail": ["karakuri", "sail", 7.3660000000000005, -3.372, "大野机关纪念馆", 242],
    "@karakuri/corridor": [
      "karakuri",
      "corridor",
      20.653000000000002,
      12.030999999999999,
      "大野机关纪念馆",
      242,
    ],
    "@karakuri/gallery": ["karakuri", "gallery", -12.552, 11.850999999999999, "大野机关纪念馆", 242],
    "@karakuri/lobby": ["karakuri", "lobby", 18.69, 42.45, "大野机关纪念馆", 242],
    "@karakuri/workshop": ["karakuri", "workshop", 17.64, 57.496, "大野机关纪念馆", 242],
    "@karakuri/front": ["karakuri", "front", 26.018, 56.961000000000006, "大野机关纪念馆", 242],
    "@karakuri/roof": ["karakuri", "roof", -17.872, -21.346, "大野机关纪念馆", 242],
    "@karakuri/approach": ["karakuri", "approach", 35.417, 78.432, "大野机关纪念馆", 242],
    "@karakuri/harbour": ["karakuri", "harbour", 29.131, 10.949000000000002, "大野机关纪念馆", 242],
    "@moromi/main": ["moromi", "main", -1.307, 3.9339999999999997, "酱油之乡 醪藏", 242],
    "@moromi/meal": ["moromi", "meal", 1.348, 0.898, "酱油之乡 醪藏", 242],
    "@moromi/beam": ["moromi", "beam", 1.173, 2.427, "酱油之乡 醪藏", 242],
    "@moromi/lunch": ["moromi", "lunch", -0.37, -3.467, "酱油之乡 醪藏", 242],
    "@hamazuru/main": ["hamazuru", "main", 1.5759999999999998, 3.4160000000000004, "和仓温泉 滨鹤", 242],
    "@hamazuru/boat": ["hamazuru", "boat", -0.9109999999999999, -1.921, "和仓温泉 滨鹤", 242],
    "@hamazuru/sashimi": ["hamazuru", "sashimi", 2.5789999999999997, -1.401, "和仓温泉 滨鹤", 242],
    "@hamazuru/room": ["hamazuru", "room", -1.4380000000000002, -4.646, "和仓温泉 滨鹤", 242],
    "@hamazuru/stage": ["hamazuru", "stage", 1.517, 3.884, "和仓温泉 滨鹤", 242],
    "@yunokuni/main": ["yunokuni", "main", -1.3880000000000001, 13.671, "山代温泉 天祥", 242],
    "@yunokuni/lobby": ["yunokuni", "lobby", -3.237, -8.196, "山代温泉 天祥", 242],
    "@yunokuni/upstairs": ["yunokuni", "upstairs", -6.936, 5.808, "山代温泉 天祥", 242],
    "@yunokuni/room": ["yunokuni", "room", 0.0, -20.069000000000003, "山代温泉 天祥", 242],
    "@yunokuni/bath": ["yunokuni", "bath", -0.7170000000000001, -31.223000000000003, "山代温泉 天祥", 242],
    "@yunokuni/door": ["yunokuni", "door", 0.563, -16.656, "山代温泉 天祥", 242],
    "@saigawa/main": ["saigawa", "main", 5.046, 49.42, "犀川", 242],
    "@saigawa/bank": ["saigawa", "bank", -34.8, 51.65, "犀川", 242],
    "@saigawa/deck": ["saigawa", "deck", 28.65, 9.536, "犀川", 242],
    "@saigawa/gate": ["saigawa", "gate", 38.716, 6.289, "犀川", 242],
    "@saigawa/lamp": ["saigawa", "lamp", 7.952000000000001, 9.859, "犀川", 242],
    "@saigawa/bay": ["saigawa", "bay", 14.0, 9.066, "犀川", 242],
    "@saigawa/east": ["saigawa", "east", 18.54, 1.91, "犀川", 242],
    "@saigawa/shore": ["saigawa", "shore", 9.661, 40.824, "犀川", 242],
    "@saigawa/downstream": ["saigawa", "downstream", 28.311, -46.35, "犀川", 242],
    "@saigawa/west": ["saigawa", "west", -31.779, -15.3, "犀川", 242],
    "@saigawa/span": ["saigawa", "span", -37.854, 25.6, "犀川", 242],
    "@saigawa/stairs": ["saigawa", "stairs", 13.14, 22.7, "犀川", 242],
    "@saigawa/crest": ["saigawa", "crest", 25.33, 20.01, "犀川", 242],
    "@saigawa/sakura": ["saigawa", "sakura", -0.315, 211.51, "犀川", 242],
    "@saigawa/promenade": ["saigawa", "promenade", 4.632, 146.578, "犀川", 242],
    "@saigawa/phone": ["saigawa", "phone", 5.197, 150.41, "犀川", 242],
    "@saigawa/willow": ["saigawa", "willow", -31.864, 45.84, "犀川", 242],
    "@saigawa/arcade": ["saigawa", "arcade", 60.019, 6.541, "犀川", 242],
    "@saigawa/nomachi": ["saigawa", "nomachi", -53.43, -7.52, "犀川", 242],
    "@saigawa/cycle": ["saigawa", "cycle", 7.2139999999999995, 9.414, "犀川", 242],
    "@saigawa/upstream": ["saigawa", "upstream", -13.32, 10.62, "犀川", 242],
    "@saigawa/meadow": ["saigawa", "meadow", -12.25, 177.084, "犀川", 242],
    "@saigawa/episode": ["saigawa", "episode", -19.262999999999998, 266.941, "犀川", 242],
    "@saigawa/show": ["saigawa", "show", -22.061999999999998, 277.414, "犀川", 242],
    "@saigawa/weir": ["saigawa", "weir", -21.941999999999997, 272.91700000000003, "犀川", 242],
    "@saigawa/fork": ["saigawa", "fork", -22.171, 274.633, "犀川", 242],
    "@saigawa/terrace": ["saigawa", "terrace", -11.318, 271.882, "犀川", 242],
    "@tedori/main": ["tedori", "main", -32.0, -43.0, "手取游乐园", 242],
    "@tedori/ticket": ["tedori", "ticket", -28.910999999999998, -45.91, "手取游乐园", 242],
    "@tedori/midway": ["tedori", "midway", -35.224000000000004, -23.621, "手取游乐园", 242],
    "@tedori/wheel": ["tedori", "wheel", 9.615, -60.336000000000006, "手取游乐园", 242],
    "@tedori/twin": ["tedori", "twin", -24.0, -64.0, "手取游乐园", 242],
    "@tedori/mini": ["tedori", "mini", -27.829, -51.138999999999996, "手取游乐园", 242],
    "@tedori/dragon": ["tedori", "dragon", -52.881, -63.809, "手取游乐园", 242],
    "@tedori/skyjet": ["tedori", "skyjet", -46.111999999999995, -33.948, "手取游乐园", 242],
    "@tedori/frog": ["tedori", "frog", -55.731, -33.0, "手取游乐园", 242],
    "@tedori/mystery": ["tedori", "mystery", -56.614, 3.5, "手取游乐园", 242],
    "@tedori/illusion": ["tedori", "illusion", -56.795, -14.020999999999999, "手取游乐园", 242],
    "@tedori/tilted": ["tedori", "tilted", -69.997, -9.552, "手取游乐园", 242],
    "@tedori/swing": ["tedori", "swing", -49.126999999999995, -2.545, "手取游乐园", 242],
    "@tedori/heli": ["tedori", "heli", -57.0, -39.0, "手取游乐园", 242],
    "@tedori/horse": ["tedori", "horse", -6.994, -42.198, "手取游乐园", 242],
    "@tedori/kart": ["tedori", "kart", 25.346, -62.426, "手取游乐园", 242],
    "@tedori/camel": ["tedori", "camel", 20.187, -41.266999999999996, "手取游乐园", 242],
    "@tedori/pond": ["tedori", "pond", -43.626999999999995, -82.361, "手取游乐园", 242],
    "@tedori/hockey": ["tedori", "hockey", -31.468000000000004, 5.353, "手取游乐园", 242],
    "@tedori/games": ["tedori", "games", -27.441, 16.283, "手取游乐园", 242],
    "@tedori/food": ["tedori", "food", -11.673, 3.983, "手取游乐园", 242],
    "@tedori/fish": ["tedori", "fish", 0.7490000000000001, -6.138, "手取游乐园", 242],
    "@tedori/gate": ["tedori", "gate", -53.881, 12.319, "手取游乐园", 242],
    "@tatemachi/main": ["tatemachi", "main", -1.964, -236.581, "竪町商店街", 242],
    "@tatemachi/wing": ["tatemachi", "wing", -2.096, -251.237, "竪町商店街", 242],
    "@tatemachi/watch": ["tatemachi", "watch", 1.57, -250.753, "竪町商店街", 242],
    "@tatemachi/avenue": ["tatemachi", "avenue", 0.465, -256.491, "竪町商店街", 242],
    "@tatemachi/belsel": ["tatemachi", "belsel", -2.367, 6.4110000000000005, "竪町商店街", 242],
    "@tatemachi/south": ["tatemachi", "south", 0.578, 150.784, "竪町商店街", 242],
    "@tatemachi/shopping": ["tatemachi", "shopping", 0.8029999999999999, 29.721999999999998, "竪町商店街", 242],
    "@gamers/main": ["gamers", "main", 3.937, 7.771, "金泽 GAMERS", 242],
    "@gamers/shop": ["gamers", "shop", -3.927, 6.971, "金泽 GAMERS", 242],
    "@gamers/aisle": ["gamers", "aisle", -0.42100000000000004, -3.346, "金泽 GAMERS", 242],
    "@gamers/badges": ["gamers", "badges", -3.591, -0.562, "金泽 GAMERS", 242],
    "@gamers/counter": ["gamers", "counter", -1.3090000000000002, 2.875, "金泽 GAMERS", 242],
    "@gamers/capsules": ["gamers", "capsules", 5.74, 1.025, "金泽 GAMERS", 242],
    "@gamers/hall": ["gamers", "hall", -6.127000000000001, -6.94, "金泽 GAMERS", 242],
    "@apina/main": ["apina", "main", 0.025, 2.5140000000000002, "APINA 野野市", 242],
    "@apina/gate": ["apina", "gate", -1.46, 7.516, "APINA 野野市", 242],
    "@apina/hall": ["apina", "hall", 10.12, 7.22, "APINA 野野市", 242],
    "@apina/counter": ["apina", "counter", -10.280999999999999, 8.193999999999999, "APINA 野野市", 242],
    "@ice/main": ["ice", "main", 9.27, 7.22, "健民运动广场", 242],
    "@ice/boards": ["ice", "boards", 26.84, -6.52, "健民运动广场", 242],
    "@ice/rink": ["ice", "rink", 15.9, 0.32, "健民运动广场", 242],
    "@ice/shoes": ["ice", "shoes", 26.451, 5.4239999999999995, "健民运动广场", 242],
    "@ice/entry": ["ice", "entry", 30.95, 5.125, "健民运动广场", 242],
    "@nazoya/main": ["nazoya", "main", -0.034, 5.795, "谜屋咖啡店", 242],
    "@nazoya/door": ["nazoya", "door", -2.136, 14.942, "谜屋咖啡店", 242],
    "@nazoya/case": ["nazoya", "case", -2.8939999999999997, 3.845, "谜屋咖啡店", 242],
    "@nazoya/counter": ["nazoya", "counter", -0.871, -3.484, "谜屋咖啡店", 242],
    "@nazoya/jar": ["nazoya", "jar", 3.5460000000000003, -4.743, "谜屋咖啡店", 242],
    "@nazoya/study": ["nazoya", "study", -2.457, 5.591, "谜屋咖啡店", 242],
    "@myoryuji/main": ["myoryuji", "main", -1.636, 25.531, "妙立寺", 242],
    "@myoryuji/gate": ["myoryuji", "gate", 0.248, 39.271, "妙立寺", 242],
    "@myoryuji/courtyard": ["myoryuji", "courtyard", -1.51, 22.628, "妙立寺", 242],
    "@myoryuji/ema": ["myoryuji", "ema", -4.692, 16.535999999999998, "妙立寺", 242],
    "@myoryuji/door": ["myoryuji", "door", -0.36, 17.46, "妙立寺", 242],
    "@myoryuji/hatch": ["myoryuji", "hatch", -2.343, 5.4270000000000005, "妙立寺", 242],
    "@myoryuji/stairs": ["myoryuji", "stairs", 3.427, 4.4830000000000005, "妙立寺", 242],
    "@myoryuji/hall": ["myoryuji", "hall", -0.364, 6.8020000000000005, "妙立寺", 242],
    "@myoryuji/upper": ["myoryuji", "upper", 3.2510000000000003, -2.8710000000000004, "妙立寺", 242],
    "@myoryuji/altar": ["myoryuji", "altar", -2.6319999999999997, -0.565, "妙立寺", 242],
    "@myoryuji/shoji": ["myoryuji", "shoji", 5.73, -3.838, "妙立寺", 242],
    gate: ["campus", "main", -2.6, 65.0, "正门", 242],
    "@utatsu/rail": ["utatsu", "main", -2.254, 1.452, "市区远景", 242],
    "@utatsu/lights": ["utatsu", "main", -6.92, 0.76, "栏杆边", 242],
    "!campus/O6": ["campus", "", -348.2, 232.9, "正入口", 242],
    "!campus/O7": ["campus", "", -166.5, 97.9, "部室棟 · 楼门", 242],
    "!campus/O2a": ["campus", "a", -107.2, 73.0, "音乐堂门廊", 242],
    "!campus/O2b": ["campus", "b", -100.1, 78.1, "音乐堂门廊", 242],
    "!campus/O2c": ["campus", "c", -103.6, 75.6, "音乐堂门廊", 242],
    "!campus/O3_1": ["campus", "_1", 183.8, 11.6, "第二音乐堂", 242],
    "!campus/O3_2": ["campus", "_2", 183.3, 13.6, "第二音乐堂", 242],
    "!campus/O3_3": ["campus", "_3", 182.8, 15.7, "第二音乐堂", 242],
    "!campus/O3_4": ["campus", "_4", 182.2, 17.7, "第二音乐堂", 242],
    "!campus/O3_5": ["campus", "_5", 181.7, 19.8, "第二音乐堂", 242],
    "!campus/O3_6": ["campus", "_6", 181.1, 21.9, "第二音乐堂", 242],
    "!campus/O3_7": ["campus", "_7", 180.6, 23.9, "第二音乐堂", 242],
    "!campus/O3_8": ["campus", "_8", 180.0, 26.0, "第二音乐堂", 242],
    "!campus/O3_9": ["campus", "_9", 179.5, 28.0, "第二音乐堂", 242],
    "!campus/O3_10": ["campus", "_10", 178.9, 30.1, "第二音乐堂", 242],
    "!campus/O3_11": ["campus", "_11", 178.4, 32.1, "第二音乐堂", 242],
    "!campus/O3_12": ["campus", "_12", 177.8, 34.2, "第二音乐堂", 242],
    "!campus/O3_13": ["campus", "_13", 177.3, 36.2, "第二音乐堂", 242],
    "!campus/O3_14": ["campus", "_14", 176.7, 38.3, "第二音乐堂", 242],
    "!campus/O3_15": ["campus", "_15", 176.2, 40.4, "第二音乐堂", 242],
    "!campus/O3_16": ["campus", "_16", 175.6, 42.4, "第二音乐堂", 242],
    "!campus/O3_17": ["campus", "_17", 175.1, 44.5, "第二音乐堂", 242],
    "!campus/O3_18": ["campus", "_18", 174.5, 46.5, "第二音乐堂", 242],
    "!campus/O4": ["campus", "", -59.0, 4.5, "食堂", 242],
    "!campus/O4b": ["campus", "b", -71.1, -3.2, "食堂", 242],
    "!campus/O4c": ["campus", "c", -57.3, -11.7, "食堂", 242],
    "!campus/O5a": ["campus", "a", -111.9, 25.7, "体育馆", 242],
    "!campus/O5b": ["campus", "b", -110.6, 25.3, "体育馆", 242],
    "!campus/O1a": ["campus", "a", -1.5, -15.3, "校舍正入口", 242],
    "!campus/O1b": ["campus", "b", 1.5, -15.3, "校舍正入口", 242],
    "!campus/O9": ["campus", "", -24.5, -20.8, "校舍连廊", 242],
    "!campus/O8": ["campus", "", 28.54, -22.11, "屋顶花园", 242],
    "!room_school/O1a": ["room_school", "a", -1.525, -18.725, "鞋柜门厅", 242],
    "!room_school/O1b": ["room_school", "b", 1.525, -18.725, "鞋柜门厅", 242],
    "!room_school/O9": ["room_school", "", -19.28806, -26.28466, "校舍 · 图书馆门前", 242],
    "!room_school/O8": ["room_school", "", 29.3396, -25.04875, "天台温室", 242],
    "!room_club/O7": ["room_club", "", -0.625, -4.075, "一楼门厅", 242],
    "!room_recital/O2a": ["room_recital", "a", -9.475, 41.175, "大厅", 242],
    "!room_recital/O2b": ["room_recital", "b", 9.475, 41.175, "大厅", 242],
    "!room_recital/O2c": ["room_recital", "c", 0.025, 41.175, "大厅", 242],
    "!room_hall2/O3_1": ["room_hall2", "_1", -19.175, 47.375, "门厅", 242],
    "!room_hall2/O3_2": ["room_hall2", "_2", -17.025, 47.375, "门厅", 242],
    "!room_hall2/O3_3": ["room_hall2", "_3", -14.875, 47.375, "门厅", 242],
    "!room_hall2/O3_4": ["room_hall2", "_4", -12.775, 47.375, "门厅", 242],
    "!room_hall2/O3_5": ["room_hall2", "_5", -10.625, 47.375, "门厅", 242],
    "!room_hall2/O3_6": ["room_hall2", "_6", -8.525, 47.375, "门厅", 242],
    "!room_hall2/O3_7": ["room_hall2", "_7", -6.375, 47.375, "门厅", 242],
    "!room_hall2/O3_8": ["room_hall2", "_8", -4.275, 47.375, "门厅", 242],
    "!room_hall2/O3_9": ["room_hall2", "_9", -2.125, 47.375, "门厅", 242],
    "!room_hall2/O3_10": ["room_hall2", "_10", 0.025, 47.375, "门厅", 242],
    "!room_hall2/O3_11": ["room_hall2", "_11", 2.125, 47.375, "门厅", 242],
    "!room_hall2/O3_12": ["room_hall2", "_12", 4.275, 47.375, "门厅", 242],
    "!room_hall2/O3_13": ["room_hall2", "_13", 6.375, 47.375, "门厅", 242],
    "!room_hall2/O3_14": ["room_hall2", "_14", 8.525, 47.375, "门厅", 242],
    "!room_hall2/O3_15": ["room_hall2", "_15", 10.625, 47.375, "门厅", 242],
    "!room_hall2/O3_16": ["room_hall2", "_16", 12.775, 47.375, "门厅", 242],
    "!room_hall2/O3_17": ["room_hall2", "_17", 14.875, 47.375, "门厅", 242],
    "!room_hall2/O3_18": ["room_hall2", "_18", 17.025, 47.375, "门厅", 242],
    "!room_gym/O5a": ["room_gym", "a", -7.425, 15.475, "篮球场", 242],
    "!room_gym/O5b": ["room_gym", "b", -4.825, 15.475, "篮球场", 242],
    "!room_dining/O4": ["room_dining", "", 9.075, -2.775, "用餐区与露台", 242],
    "!room_dining/O4b": ["room_dining", "b", 2.025, 3.575, "用餐区与露台", 242],
    "!room_dining/O4c": ["room_dining", "c", -0.575, -5.325, "用餐区与露台", 242],
    "!room_dorm1f/O6": ["room_dorm1f", "", 1.07953, 24.26221, "玄关", 242],
  };
  const {
    destinations: tripStops,
    createAtlas: makeTripPanel,
    tripImage,
  } = (() => {
    // Localised names follow the campus language order (zh, tw, ja, en).
    // A named shot reuses a walkable pose from its binary. Only local overrides
    // carry a pose [x, z, yaw, pitch, foot height]. The weather stays live.
    const destinations = {
      station: {
        name: [
          ["金泽站", "鼓门与迎宾穹顶"],
          ["金澤站", "鼓門與迎賓穹頂"],
          ["金沢駅", "鼓門ともてなしドーム"],
          ["Kanazawa Station", "Tsuzumi Gate"],
        ],
        views: {
          gate: { name: ["鼓门", "鼓門", "鼓門", "Gate"] },
          dome: { name: ["穹顶", "穹頂", "ドーム", "Dome"] },
          foyer: { name: ["夜间站前", "夜間站前", "駅前広場", "Station plaza"] },
        },
      },
      kenrokuen: {
        name: [
          ["兼六园", "霞之池与徽轸灯笼"],
          ["兼六園", "霞之池與徽軫燈籠"],
          ["兼六園", "霞ヶ池と徽軫灯籠"],
          ["Kenrokuen", "Kasumigaike Pond"],
        ],
        views: {
          lantern: { name: ["徽轸灯笼", "徽軫燈籠", "徽軫灯籠", "Kotoji lantern"] },
          garden: { name: ["石桥", "石橋", "石橋", "Stone bridge"] },
          oldpine: { name: ["唐崎松", "唐崎松", "唐崎松", "Karasaki pine"] },
          stream: { name: ["曲水", "曲水", "曲水", "Stream"] },
        },
      },
      omicho: {
        name: [
          ["近江町市场", "一服横丁与鲜鱼摊"],
          ["近江町市場", "一服橫丁與鮮魚攤"],
          ["近江町市場", "いっぷく横丁と鮮魚店"],
          ["Omicho Market", "Oden and seafood"],
        ],
        views: {
          market: { name: ["市场拱廊", "市場拱廊", "市場通り", "Arcade"], cover: true },
          oden: { name: ["关东煮 一福屋", "關東煮 一福屋", "おでん いっぷくや", "Ippukuya"] },
          pot: { name: ["热锅", "熱鍋", "おでん鍋", "Oden pot"], fov: 33 },
          seafood: { name: ["鲜鱼摊", "鮮魚攤", "鮮魚店", "Fish counter"] },
          neko: { name: ["招财猫", "招財貓", "招き猫", "Lucky cat"] },
          emza: { name: ["市场入口", "市場入口", "エムザ口", "M'za entrance"] },
          naka: { name: ["中通街", "中通街", "中通り", "Naka-dori"] },
          yamaka: { name: ["Yamaka 水产", "Yamaka 水產", "ヤマカ水産", "Yamaka seafood"] },
          steps: { name: ["通往二楼", "通往二樓", "二階への階段", "Stairs to the second floor"] },
          gallery: { name: ["二楼食街", "二樓食街", "二階の飲食店街", "Restaurant floor"] },
          denbei: { name: ["近江屋传兵卫", "近江屋傳兵衛", "近江屋伝兵衛", "Omiya Denbei"] },
        },
      },
      kazuemachi: {
        name: [
          ["主计町茶屋街", "浅野川与暗坂"],
          ["主計町茶屋街", "淺野川與暗坂"],
          ["主計町茶屋街", "浅野川と暗がり坂"],
          ["Kazuemachi", "Asano River and old lanes"],
        ],
        views: {
          river: { name: ["浅野川畔", "淺野川畔", "浅野川沿い", "Riverside"], cover: true },
          steps: { name: ["暗坂", "暗坂", "暗がり坂", "Kuragari-zaka"] },
          bridge: { name: ["桥上", "橋上", "橋の上", "Bridge"] },
          eaves: { name: ["屋檐下", "屋簷下", "軒下", "Under the eaves"], fov: 63 },
        },
      },
      higashi: {
        name: [
          ["东茶屋街", "二番丁与宗友茶室"],
          ["東茶屋街", "二番丁與宗友茶室"],
          ["ひがし茶屋街", "二番丁と宗友"],
          ["Higashi Chaya", "Soyu tea room"],
        ],
        views: {
          avenue: { name: ["二番丁", "二番丁", "二番丁", "Nibancho"] },
          sweet: { name: ["菓铺 Kazu", "菓舖 Kazu", "菓舗 Kazu", "Kazu Nakashima"] },
          fruit: { name: ["水果大福", "水果大福", "フルーツ大福", "Fruit daifuku"], fov: 39 },
          soyu: { name: ["宗友", "宗友", "宗友", "Soyu"] },
          tea: {
            name: ["茶具", "茶具", "お茶道具", "Tea utensils"],
            fov: 49,
            pose: [-29.119, 36.601, 0.139, -0.96, 0.208],
          },
          tokonoma: { name: ["茶室", "茶室", "茶室", "Tea room"] },
        },
      },
      utatsu: {
        name: [
          ["卯辰山", "见晴台俯瞰金泽"],
          ["卯辰山", "見晴臺俯瞰金澤"],
          ["卯辰山", "見晴らし台からの眺め"],
          ["Mt. Utatsu", "Kanazawa lookout"],
        ],
        views: {
          rail: {
            name: ["市区远景", "市區遠景", "街並み", "City panorama"],
            fov: 33,
            pose: [-2.254, 1.452, -0.073, -0.094, -0.00033],
          },
          bench: {
            name: ["长椅", "長椅", "ベンチ", "Benches"],
            fov: 43,
            pose: [2.465, 4.3, 0.554, -0.132, 0.0129],
          },
          path: {
            name: ["林间小径", "林間小徑", "木立の小径", "Woodland path"],
            fov: 50,
            pose: [-9.022, 7.63, -0.813, -0.093, -0.04563],
          },
          lights: {
            name: ["栏杆边", "欄杆邊", "柵のそば", "At the rail"],
            fov: 30,
            pose: [-6.92, 0.76, -0.34, -0.146, -0.02822],
          },
        },
      },
      library: {
        name: [
          ["石川县立图书馆", "圆形书架与空中回廊"],
          ["石川縣立圖書館", "圓形書架與空中迴廊"],
          ["石川県立図書館", "ブックコロシアム"],
          ["Ishikawa Library", "Book Coliseum"],
        ],
        views: {
          compass: { name: ["圆形大厅", "圓形大廳", "円形の広場", "Central hall"] },
          stacks: { name: ["书架间", "書架間", "書架", "Stacks"] },
          deck: { name: ["空中连桥", "空中連橋", "空中ブリッジ", "Footbridge"] },
          ring: { name: ["四楼回廊", "四樓迴廊", "4階回廊", "Level four"] },
        },
      },
      aquarium: {
        name: [
          ["能登岛水族馆", "蓝色世界与水下隧道"],
          ["能登島水族館", "藍色世界與水下隧道"],
          ["のとじま水族館", "青の世界と海底トンネル"],
          ["Notojima Aquarium", "Blue World and tunnel"],
        ],
        views: {
          whale: { name: ["鲸鲨水槽", "鯨鯊水槽", "ジンベエザメ", "Whale shark"], cover: true },
          porthole: { name: ["圆形观察窗", "圓形觀察窗", "丸窓", "Porthole"] },
          gallery: { name: ["回廊", "迴廊", "回廊", "Gallery"] },
          jelly: { name: ["水母馆", "水母館", "クラゲ", "Jellyfish"] },
          touch: { name: ["触摸池", "觸摸池", "ふれあい水槽", "Touch tank"] },
          tidal: { name: ["潮池", "潮池", "磯の生き物", "Tide pool"] },
          tunnel: { name: ["海底隧道", "海底隧道", "海底トンネル", "Tunnel"] },
          scope: { name: ["望远镜", "望遠鏡", "望遠鏡", "Binoculars"] },
          arena: { name: ["海豚池", "海豚池", "イルカプール", "Dolphin pool"] },
          seal: { name: ["海豹池", "海豹池", "アザラシ", "Seals"] },
        },
      },
      ice: {
        name: [
          ["健民运动广场", "室内滑冰场"],
          ["健民運動廣場", "室內滑冰場"],
          ["健民スポレクプラザ", "アイスリンク"],
          ["Kenmin Sports Plaza", "Indoor ice rink"],
        ],
        views: {
          rink: { name: ["冰面中央", "冰面中央", "リンク中央", "Centre ice"] },
          shoes: { name: ["租鞋处", "租鞋處", "貸靴", "Skate hire"] },
          boards: { name: ["场边长椅", "場邊長椅", "リンクサイド", "Rinkside"] },
        },
      },
      yuzen: {
        name: [
          ["加贺友禅会馆", "和服与手绘染色"],
          ["加賀友禪會館", "和服與手繪染色"],
          ["加賀友禅会館", "着物と手描き友禅"],
          ["Kaga Yuzen Hall", "Kimono painting"],
        ],
        views: {
          loom: { name: ["和服展廊", "和服展廊", "着物の展示", "Kimono"] },
          lotus: { name: ["手绘花样", "手繪花樣", "手描きの花", "Flower motif"], fov: 34 },
          wash: { name: ["染色体验", "染色體驗", "染め体験", "Dyeing tables"] },
          shop: { name: ["工艺展厅", "工藝展廳", "展示室", "Gallery"] },
        },
      },
      gamers: {
        name: [
          ["金泽 GAMERS", "徽章与扭蛋"],
          ["金澤 GAMERS", "徽章與扭蛋"],
          ["金沢ゲーマーズ", "缶バッジとカプセルトイ"],
          ["Gamers Kanazawa", "Badges and capsules"],
        ],
        views: {
          shop: { name: ["店内", "店內", "店内", "Store"] },
          badges: { name: ["徽章墙", "徽章牆", "缶バッジ", "Badge wall"] },
          capsules: { name: ["扭蛋机", "扭蛋機", "カプセルトイ", "Capsule machines"] },
        },
      },
      ootsuka: {
        name: [
          ["西餐厅 Otsuka", "金泽蛋包饭"],
          ["西餐廳 Otsuka", "金澤蛋包飯"],
          ["グリルオーツカ", "ハントンライス"],
          ["Grill Otsuka", "Hanton rice"],
        ],
        views: {
          rice: { name: ["蛋包饭", "蛋包飯", "ハントンライス", "Hanton rice"], fov: 25 },
          street: { name: ["门口", "門口", "店先", "Storefront"] },
        },
      },
      hirai: {
        name: [
          ["海鲜丼家 平井", "近江町市场馆店"],
          ["海鮮丼家 平井", "近江町市場館店"],
          ["海鮮丼家ひら井", "近江町いちば館店"],
          ["Kaisendon Hirai", "Omicho Ichibakan"],
        ],
        views: {
          door: { name: ["店门", "店門", "入口", "Entrance"] },
          bowl: { name: ["金枪鱼丼", "鮪魚丼", "まぐろ丼", "Tuna bowl"], fov: 24 },
          display: { name: ["样品柜", "樣品櫃", "食品見本", "Display"] },
          hall: { name: ["从店里看出去", "從店裡看出去", "店内から入口へ", "Inside the restaurant"] },
        },
      },
      maki: {
        name: [
          ["牧果实店", "近江町的时令水果"],
          ["牧果實店", "近江町的時令水果"],
          ["牧果実店", "近江町の旬の果物"],
          ["Maki Fruit Shop", "Seasonal fruit"],
        ],
        views: {
          grapes: { name: ["水果杯", "水果杯", "カットフルーツ", "Fruit cups"], fov: 33 },
          counter: { name: ["水果柜台", "水果櫃檯", "果実の売り場", "Fruit counter"] },
          fruit: { name: ["时令果篮", "時令果籃", "季節の果物", "Seasonal fruit"] },
          market: { name: ["市场走廊", "市場走廊", "市場の通路", "Market lane"] },
        },
      },
      nishi: {
        name: [
          ["西茶屋街", "忍者武器馆与甘纳豆"],
          ["西茶屋街", "忍者武器館與甘納豆"],
          ["にし茶屋街", "忍者武器と甘納豆"],
          ["Nishi Chaya", "Ninja museum and sweets"],
        ],
        views: {
          museum: { name: ["忍者武器博物馆", "忍者武器博物館", "忍者武器ミュージアム", "Ninja museum"] },
          hall: { name: ["展示厅", "展示廳", "展示室", "Exhibits"] },
          target: { name: ["手里剑靶场", "手裏劍靶場", "手裏剣体験", "Throwing range"] },
          shop: { name: ["甘纳豆川村", "甘納豆川村", "甘納豆かわむら", "Kawamura"] },
          matcha: { name: ["抹茶冰淇淋", "抹茶冰淇淋", "抹茶アイス", "Matcha ice cream"], fov: 24 },
          street: { name: ["茶屋街", "茶屋街", "茶屋街", "Street"] },
        },
      },
      ritsuka: {
        name: [
          ["冰菓子 Ritsuka", "茶屋里的刨冰"],
          ["冰菓子 Ritsuka", "茶屋裡的刨冰"],
          ["氷菓子りつか", "茶屋でかき氷"],
          ["Ritsuka", "Shaved ice"],
        ],
        views: {
          door: { name: ["门帘", "門簾", "のれん", "Entrance"] },
          ice: { name: ["刨冰", "刨冰", "かき氷", "Shaved ice"], fov: 28, cover: true },
          sweets: { name: ["茶座", "茶座", "テーブル席", "Table"] },
        },
      },
      chaya: {
        name: [
          ["金泽茶屋", "料理旅馆的宴席"],
          ["金澤茶屋", "料理旅館的宴席"],
          ["金沢茶屋", "料理旅館の宴席"],
          ["Kanazawa Chaya", "Ryokan banquet"],
        ],
        views: {
          table: { name: ["会席料理", "會席料理", "会席料理", "Kaiseki"], fov: 33 },
          iris: { name: ["花鸟屏风", "花鳥屏風", "花の絵", "Flower panel"], fov: 64 },
          banquet: { name: ["大宴会厅", "大宴會廳", "大広間", "Banquet"] },
        },
      },
      koya: {
        name: [
          ["香屋", "香道与香袋"],
          ["香屋", "香道與香袋"],
          ["香屋", "香道と匂い袋"],
          ["Koya", "Incense sachets"],
        ],
        views: {
          door: { name: ["町屋入口", "町屋入口", "町家の入口", "Entrance"] },
          bags: { name: ["香袋", "香袋", "匂い袋", "Sachets"], fov: 31, cover: true },
          incense: { name: ["闻香席", "聞香席", "聞香", "Incense"], fov: 29 },
        },
      },
      katani: {
        name: [
          ["金箔工房 Katani", "贴箔与手镜"],
          ["金箔工房 Katani", "貼箔與手鏡"],
          ["かなざわカタニ", "金箔貼りと手鏡"],
          ["Katani", "Gold leaf"],
        ],
        views: {
          gate: { name: ["工房入口", "工房入口", "入口", "Entrance"] },
          mirror: { name: ["手镜", "手鏡", "手鏡", "Hand mirror"], fov: 34, cover: true },
          gold: { name: ["金箔工台", "金箔工檯", "箔貼りの机", "Gilding table"], fov: 33 },
        },
      },
      gyokusen: {
        name: [
          ["玉泉院丸庭园", "金泽城的池泉与石垣"],
          ["玉泉院丸庭園", "金澤城的池泉與石垣"],
          ["玉泉院丸庭園", "金沢城の池と石垣"],
          ["Gyokusen-inmaru", "Castle garden"],
        ],
        views: {
          pond: { name: ["池畔", "池畔", "池のほとり", "Pond"] },
          cascade: { name: ["瀑布", "瀑布", "滝", "Waterfall"] },
          teahouse: { name: ["玉泉庵", "玉泉庵", "玉泉庵", "Tea house"] },
          terrace: { name: ["眺望台", "眺望臺", "眺望台", "Overlook"] },
        },
      },
      ishikawa: {
        name: [
          ["金泽城 石川门", "石川桥与白壁橹"],
          ["金澤城 石川門", "石川橋與白壁櫓"],
          ["金沢城 石川門", "石川橋と白壁の櫓"],
          ["Ishikawa Gate", "Castle bridge and towers"],
        ],
        views: {
          tower: { name: ["隅橹", "隅櫓", "隅櫓", "Tower"] },
          court: { name: ["枡形", "枡形", "枡形", "Gate court"] },
          photo: { name: ["石川桥", "石川橋", "石川橋", "Bridge"] },
          exit: { name: ["二之门", "二之門", "二の門", "Inner gate"] },
        },
      },
      oyama: {
        name: [
          ["尾山神社", "神门的彩色玻璃"],
          ["尾山神社", "神門的彩色玻璃"],
          ["尾山神社", "神門のギヤマン"],
          ["Oyama Shrine", "Stained glass gate"],
        ],
        views: {
          torii: { name: ["鸟居", "鳥居", "鳥居", "Torii"] },
          glass: { name: ["彩色玻璃", "彩色玻璃", "ギヤマン", "Stained glass"] },
          hall: { name: ["拜殿", "拜殿", "拝殿", "Main hall"] },
          fortune: { name: ["签柜", "籤櫃", "おみくじ", "Fortunes"] },
          garden: { name: ["神苑", "神苑", "神苑", "Garden"] },
        },
      },
      meiji: {
        name: [
          ["明治纪念之标", "兼六园的铜像与草坪"],
          ["明治紀念之標", "兼六園的銅像與草坪"],
          ["明治紀念之標", "兼六園の銅像と芝生"],
          ["Meiji Monument", "Kenrokuen lawn"],
        ],
        views: {
          monument: { name: ["纪念碑", "紀念碑", "記念碑", "Monument"] },
          lawn: { name: ["草坪", "草坪", "芝生", "Lawn"] },
          lateral: { name: ["石阶侧面", "石階側面", "石段脇", "Stone steps"] },
        },
      },
      yaoyorozu: {
        name: [
          ["八百萬本铺", "金扇屏风与九谷烧"],
          ["八百萬本舖", "金扇屏風與九谷燒"],
          ["八百萬本舗", "金の屏風と九谷焼"],
          ["Yaoyorozu Honpo", "Local crafts"],
        ],
        views: {
          front: { name: ["店门", "店門", "店先", "Storefront"] },
          wares: { name: ["九谷烧", "九谷燒", "九谷焼", "Kutani ware"] },
          room: { name: ["金扇屏风", "金扇屏風", "金の屏風", "Gold screen"] },
          daruma: { name: ["达摩", "達摩", "だるま", "Daruma"] },
        },
      },
      fushin: {
        name: [
          ["寺町屋 风心庵", "风铃堂"],
          ["寺町屋 風心庵", "風鈴堂"],
          ["てらまちや 風心庵", "風鈴堂"],
          ["Fushin-an", "Wind chimes"],
        ],
        views: {
          chimes: { name: ["梁下风铃", "樑下風鈴", "梁の風鈴", "Chimes"], fov: 38 },
          entry: { name: ["门口", "門口", "入口", "Doorway"] },
          wall: { name: ["风铃墙", "風鈴牆", "風鈴の壁", "Chime wall"], cover: true },
        },
      },
      nagamachi: {
        name: [
          ["长町武家屋敷迹", "土墙与大野庄用水"],
          ["長町武家屋敷跡", "土牆與大野庄用水"],
          ["長町武家屋敷跡", "土塀と大野庄用水"],
          ["Nagamachi", "Samurai district"],
        ],
        views: {
          bridge: { name: ["水渠边", "水渠邊", "用水沿い", "Canal"] },
          winter: { name: ["土墙小路", "土牆小路", "土塀の道", "Clay walls"] },
          gate: { name: ["屋敷门", "屋敷門", "屋敷門", "Gate"] },
        },
      },
      tatemachi: {
        name: [
          ["竪町商店街", "钟表店与步行街"],
          ["豎町商店街", "鐘錶店與步行街"],
          ["竪町ストリート", "時計店と商店街"],
          ["Tatemachi", "Clock shop and avenue"],
        ],
        views: {
          wing: { name: ["WING 表店", "WING 錶店", "WING", "WING"] },
          watch: { name: ["大钟", "大鐘", "大時計", "Clock"] },
          belsel: { name: ["贝尔塞尔", "貝爾塞爾", "ベルセル", "Belsel"] },
          shopping: { name: ["商店街", "商店街", "商店街", "Shopping street"] },
        },
      },
      apina: {
        name: [
          ["APINA 野野市", "棒球练习场 四号打席"],
          ["APINA 野野市", "棒球練習場 四號打席"],
          ["アピナ野々市", "バッティングスタジアム"],
          ["Apina Nonoichi", "Batting cage 4"],
        ],
        views: {
          gate: { name: ["打席入口", "打席入口", "打席の入口", "Cage entrance"] },
          hall: { name: ["走廊", "走廊", "通路", "Corridor"] },
          counter: { name: ["柜台", "櫃檯", "カウンター", "Counter"] },
        },
      },
      yunokuni: {
        name: [
          ["山代温泉 天祥", "日式套房与露天浴池"],
          ["山代溫泉 天祥", "日式套房與露天浴池"],
          ["ゆのくに天祥", "山代温泉の露天風呂"],
          ["Yunokuni Tensyo", "Yamashiro Onsen"],
        ],
        views: {
          lobby: { name: ["大堂", "大堂", "ロビー", "Lobby"] },
          upstairs: { name: ["二楼", "二樓", "二階", "Upper floor"] },
          room: { name: ["和室", "和室", "和室", "Tatami suite"] },
          bath: { name: ["露天浴池", "露天浴池", "露天風呂", "Open-air bath"], fov: 51 },
        },
      },
      teraoka: {
        name: [
          ["牛重 寺冈", "能登牛排饭"],
          ["牛重 寺岡", "能登牛排飯"],
          ["うし重てらおか", "能登牛のステーキ重"],
          ["Teraoka", "Noto beef steak"],
        ],
        views: {
          door: { name: ["门帘", "門簾", "のれん", "Entrance"] },
          steak: { name: ["能登牛排", "能登牛排", "能登牛", "Steak"], fov: 25 },
        },
      },
      hakuro: {
        name: [
          ["和栗白露", "栗丝甜点与障子窗"],
          ["和栗白露", "栗絲甜點與障子窗"],
          ["和栗白露", "和栗のモンブラン"],
          ["Waguri Hakuro", "Chestnut Mont Blanc"],
        ],
        views: {
          silk: { name: ["栗丝甜点", "栗絲甜點", "モンブラン", "Mont Blanc"], fov: 17, cover: true },
          shoji: { name: ["和室", "和室", "和室", "Tea room"] },
        },
      },
      kurumi: {
        name: [
          ["金泽 Kurumi", "水引饰品工房"],
          ["金澤 Kurumi", "水引飾品工房"],
          ["金澤くるみ", "水引アクセサリー工房"],
          ["Kanazawa Kurumi", "Mizuhiki knots"],
        ],
        views: {
          knot: { name: ["梅结", "梅結", "梅結び", "Plum knots"], fov: 26 },
          ornaments: { name: ["成品架", "成品架", "飾り棚", "Ornaments"] },
          gate: { name: ["町屋入口", "町屋入口", "町家の入口", "Entrance"] },
        },
      },
      toan: {
        name: [
          ["to-an", "九谷烧陶艺体验"],
          ["to-an", "九谷燒陶藝體驗"],
          ["to-an", "九谷焼ろくろ体験"],
          ["to-an", "Kutani pottery"],
        ],
        views: {
          gallery: { name: ["九谷烧展柜", "九谷燒展櫃", "九谷焼の棚", "Pottery shelf"], cover: true },
          wheel: { name: ["拉坯机", "拉坯機", "ろくろ", "Potter's wheel"], fov: 32 },
          flowers: { name: ["花顶", "花頂", "花の天井", "Flowers"] },
        },
      },
      ohno: {
        name: [
          ["大野港", "酱油街与大野大桥"],
          ["大野港", "醬油街與大野大橋"],
          ["大野港", "醤油の町と大野大橋"],
          ["Ono Port", "Bridge and soy sauce town"],
        ],
        views: {
          lane: { name: ["酱油街", "醬油街", "醤油の町", "Old town"] },
          east: { name: ["桥上", "橋上", "橋の上", "Bridge"] },
          boat: { name: ["系泊渔船", "繫泊漁船", "漁船", "Fishing boats"] },
          tower: { name: ["灯塔", "燈塔", "灯台", "Lighthouse"] },
        },
      },
      karakuri: {
        name: [
          ["大野机关纪念馆", "齿轮与木构回廊"],
          ["大野機關紀念館", "齒輪與木構迴廊"],
          ["大野からくり記念館", "歯車と木の回廊"],
          ["Karakuri Museum", "Mechanical wonders"],
        ],
        views: {
          front: { name: ["入口", "入口", "入口", "Entrance"] },
          roof: { name: ["木构外墙", "木構外牆", "木の外壁", "Timber facade"] },
          gear: { name: ["齿轮与钟摆", "齒輪與鐘擺", "歯車と振り子", "Gears and pendulum"] },
          invention: { name: ["发明展台", "發明展臺", "発明品", "Inventions"] },
          windows: { name: ["回廊", "迴廊", "回廊", "Gallery"] },
        },
      },
      moromi: {
        name: [
          ["酱油之乡 醪藏", "乌冬与奶油红豆汤"],
          ["醬油之鄉 醪藏", "烏龍麵與奶油紅豆湯"],
          ["もろみ蔵", "うどんとクリームぜんざい"],
          ["Moromigura", "Udon and zenzai"],
        ],
        views: {
          beam: { name: ["酱油仓", "醬油倉", "醤油蔵", "Storehouse"] },
          meal: { name: ["乌冬与红豆汤", "烏龍麵與紅豆湯", "うどんとぜんざい", "Udon and zenzai"], fov: 26 },
          lunch: { name: ["酱油柜", "醬油櫃", "醤油の棚", "Soy sauce shelf"] },
        },
      },
      oshizushi: {
        name: [
          ["金泽寿司", "押寿司体验厨房"],
          ["金澤壽司", "押壽司體驗廚房"],
          ["金澤寿し", "押寿し体験厨房"],
          ["Kanazawa Sushi", "Pressed sushi kitchen"],
        ],
        views: {
          counter: { name: ["体验教室", "體驗教室", "体験教室", "Kitchen"] },
          press: { name: ["木制寿司模", "木製壽司模", "木の押し型", "Sushi mould"], fov: 25 },
        },
      },
      yanagi: {
        name: [
          ["茶房 柳庵", "窗边的金箔蜜豆"],
          ["茶房 柳庵", "窗邊的金箔蜜豆"],
          ["茶房やなぎ庵", "金箔あんみつ"],
          ["Yanagi-an", "Gold leaf anmitsu"],
        ],
        views: {
          sweets: { name: ["金箔蜜豆", "金箔蜜豆", "金箔あんみつ", "Anmitsu"], fov: 26 },
          windows: { name: ["窗边座", "窗邊座", "窓際の席", "By the window"] },
        },
      },
      akaneya: {
        name: [
          ["茜屋", "加贺友禅工房"],
          ["茜屋", "加賀友禪工房"],
          ["茜や", "加賀友禅工房"],
          ["Akaneya", "Yuzen dyeing studio"],
        ],
        views: {
          door: { name: ["茜色门帘", "茜色門簾", "茜色ののれん", "Curtain"] },
          dye: { name: ["染样", "染樣", "染め見本", "Dye samples"] },
          tote: { name: ["手提袋", "手提袋", "トートバッグ", "Totes"], fov: 43, cover: true },
        },
      },
      murakami: {
        name: [
          ["和菓子村上", "长町店的团子与茶"],
          ["和菓子村上", "長町店的糰子與茶"],
          ["和菓子村上", "長町店の団子とお茶"],
          ["Murakami", "Dango in Nagamachi"],
        ],
        views: {
          case: { name: ["和菓子柜台", "和菓子櫃檯", "和菓子の棚", "Sweets case"] },
          tea: { name: ["抹茶与团子", "抹茶與糰子", "抹茶と団子", "Tea and dango"], fov: 37, cover: true },
          door: { name: ["店门", "店門", "店先", "Entrance"] },
        },
      },
      hamazuru: {
        name: [
          ["和仓温泉 滨鹤", "宴会厅与海鲜船盛"],
          ["和倉溫泉 濱鶴", "宴會廳與海鮮船盛"],
          ["和倉温泉 はまづる", "宴会場と舟盛り"],
          ["Hamazuru", "Wakura Onsen"],
        ],
        views: {
          boat: { name: ["海鲜船盛", "海鮮船盛", "舟盛り", "Boat platter"], fov: 40, cover: true },
          sashimi: { name: ["刺身", "刺身", "お刺身", "Sashimi"] },
          room: { name: ["和室宴席", "和室宴席", "宴席", "Banquet"] },
        },
      },
      masuho: {
        name: [
          ["增穗浦海岸", "长椅与富来海街道"],
          ["增穗浦海岸", "長椅與富來海街道"],
          ["増穂浦海岸", "長いベンチととぎ海街道"],
          ["Masuhogaura", "Long bench and Togi"],
        ],
        views: {
          ridge: { name: ["眺望长椅", "眺望長椅", "ベンチ全景", "Long bench"], cover: true },
          perch: { name: ["纪念石碑", "紀念石碑", "記念の石碑", "Stone marker"] },
          hands: {
            name: ["手印砖", "手印磚", "手形プレート", "Handprint tiles"],
            fov: 21,
            pose: [-9.726, 32.62, -1.5707963267948966, -0.356, 0],
          },
          west: { name: ["海上落日", "海上落日", "日本海の夕日", "Sunset view"] },
          shore: { name: ["浪花", "浪花", "波打ち際", "Breaking waves"] },
          shellbeach: {
            name: ["樱贝", "櫻貝", "さくら貝", "Pink shells"],
            fov: 36,
            pose: [-70.558, -30.913, 0.512, -1.035, -14.008392793248529],
          },
          front: { name: ["道之驿", "道之驛", "道の駅", "Roadside station"] },
          market: { name: ["特产卖场", "特產賣場", "特産品売場", "Local produce"] },
          diner: { name: ["食堂", "食堂", "お食事処", "Dining room"] },
          taste: {
            name: ["炸虾堡与冰淇淋", "炸蝦堡與冰淇淋", "えびバーガーとソフト", "Shrimp burger and soft serve"],
            fov: 30,
          },
          shells: { name: ["樱贝瓶", "櫻貝瓶", "さくら貝の小瓶", "Shell bottles"], fov: 36 },
          gallery: { name: ["贝壳资料馆", "貝殼資料館", "貝の展示室", "Shell collection"] },
        },
      },
      nazoya: {
        name: [
          ["谜屋咖啡店", "金泽杜之里店"],
          ["謎屋咖啡店", "金澤杜之里店"],
          ["謎屋珈琲店", "金沢杜の里店"],
          ["Nazoya Coffee", "Morinosato puzzle café"],
        ],
        views: {
          door: { name: ["店门", "店門", "店先", "Entrance"] },
          jar: { name: ["咖啡豆柜", "咖啡豆櫃", "コーヒー豆", "Coffee jars"] },
          study: { name: ["推理小说架", "推理小說架", "ミステリー文庫", "Mystery books"] },
        },
      },
      hachiban: {
        name: [
          ["八番拉面", "站西本町店"],
          ["八番拉麵", "站西本町店"],
          ["８番らーめん", "駅西本町店"],
          ["Hachiban Ramen", "Ekinishihonmachi"],
        ],
        views: {
          corn: {
            name: ["拉面和煎饺", "拉麵和煎餃", "らーめんと餃子", "Ramen and gyoza"],
            fov: 21,
            cover: true,
          },
          menu: { name: ["吧台", "吧檯", "カウンター", "Counter"] },
          front: { name: ["临窗座", "臨窗座", "窓の席", "Window seats"] },
        },
      },
      saigawa: {
        name: [
          ["犀川", "犀川大桥与犀星之路"],
          ["犀川", "犀川大橋與犀星之路"],
          ["犀川", "犀川大橋と犀星のみち"],
          ["Sai River", "Saigawa Bridge"],
        ],
        views: {
          show: { name: ["河岸岔路", "河岸岔路", "河川敷の分かれ道", "Fork by the river"], cover: true },
          episode: { name: ["沿河步道", "沿河步道", "川沿いの道", "Riverside walk"] },
          gate: { name: ["大桥入口", "大橋入口", "大橋の入口", "Bridge entrance"] },
          west: { name: ["西岸", "西岸", "西岸", "West bank"] },
          sakura: { name: ["樱花并木", "櫻花並木", "桜並木", "Cherry walk"] },
          promenade: { name: ["犀星之路", "犀星之路", "犀星のみち", "Saisei path"] },
          phone: { name: ["电话亭", "電話亭", "電話ボックス", "Phone booth"] },
          weir: { name: ["浅堰", "淺堰", "堰", "Weir"] },
          deck: { name: ["桥上路灯", "橋上路燈", "橋の街灯", "Bridge lights"] },
          willow: { name: ["垂柳", "垂柳", "しだれ柳", "Willow"] },
          bank: { name: ["桥畔黄昏", "橋畔黃昏", "夕暮れの橋", "Dusk by the bridge"] },
          cycle: { name: ["自行车", "腳踏車", "自転車", "Bicycle"] },
        },
      },
      myoryuji: {
        name: [
          ["妙立寺", "暗井与朱红阶梯"],
          ["妙立寺", "暗井與朱紅階梯"],
          ["妙立寺", "忍者寺の井戸と階段"],
          ["Myoryuji", "Ninja temple"],
        ],
        views: {
          gate: { name: ["山门", "山門", "山門", "Gate"] },
          ema: { name: ["绘马架", "繪馬架", "絵馬", "Wish plaques"] },
          hall: { name: ["本堂", "本堂", "本堂", "Main hall"] },
          hatch: { name: ["暗井", "暗井", "隠し井戸", "Hidden well"] },
          stairs: { name: ["朱红阶梯", "朱紅階梯", "赤い階段", "Red stairs"] },
          upper: { name: ["楼上和室", "樓上和室", "二階の和室", "Upper room"] },
        },
      },
      tedori: {
        name: [
          ["手取游乐园", "摩天轮与神秘小屋"],
          ["手取遊樂園", "摩天輪與神祕小屋"],
          ["手取フィッシュランド", "観覧車と不思議な家"],
          ["Tedori Fish Land", "Ferris wheel and Mystery Zone"],
        ],
        views: {
          twin: { name: ["双龙船", "雙龍船", "ツインドラゴン", "Twin Dragon"] },
          mystery: { name: ["神秘小屋", "神祕小屋", "不思議な家", "Mystery Zone"] },
          tilted: { name: ["倾斜房间", "傾斜房間", "傾いた部屋", "Tilted room"] },
          dragon: { name: ["飞龙过山车", "飛龍雲霄飛車", "ドラゴンコースター", "Dragon coaster"] },
          frog: { name: ["跳跳蛙", "跳跳蛙", "フロッグジャンピング", "Frog jump"] },
          wheel: { name: ["摩天轮", "摩天輪", "観覧車", "Ferris wheel"] },
          horse: { name: ["旋转木马", "旋轉木馬", "メリーゴーランド", "Carousel"] },
          hockey: { name: ["气垫球", "氣墊球", "ホッケー", "Air hockey"] },
        },
      },
      kanazawaya: {
        name: [
          ["金泽屋咖啡店", "本店的手冲咖啡"],
          ["金澤屋咖啡店", "本店的手沖咖啡"],
          ["金澤屋珈琲店", "本店のハンドドリップ"],
          ["Kanazawaya", "Hand-drip coffee"],
        ],
        views: {
          latte: { name: ["拿铁与点心", "拿鐵與點心", "ラテとお菓子", "Latte and cake"], fov: 29 },
          handbrew: { name: ["手冲台", "手沖檯", "ドリップ台", "Coffee bar"] },
          window: { name: ["窗边", "窗邊", "窓際", "Window"] },
        },
      },
      ukeian: {
        name: [
          ["金泽乌鸡庵", "东山店的金箔冰淇淋"],
          ["金澤烏雞庵", "東山店的金箔冰淇淋"],
          ["金澤烏鶏庵", "東山店の金箔ソフト"],
          ["Ukeian", "Gold leaf soft serve"],
        ],
        views: {
          soft: { name: ["金箔冰淇淋", "金箔冰淇淋", "金箔ソフト", "Gold leaf soft serve"], fov: 25 },
          cakes: { name: ["蜂蜜蛋糕", "蜂蜜蛋糕", "かすていら", "Castella"] },
          case: { name: ["样品柜", "樣品櫃", "見本", "Display"] },
        },
      },
    };

    // First featured visit on each Kanazawa / Noto trip. Keep itinerary order.
    const chapters = {
      103: {
        station: "26",
        yuzen: "26",
        gamers: "26",
        kenrokuen: "27",
        ootsuka: "27",
        omicho: "27",
        hirai: "28",
        maki: "28",
        nishi: "28",
        kazuemachi: "28",
        ritsuka: "28",
        utatsu: "29",
        chaya: "29",
        koya: "31",
        katani: "32",
        higashi: "33",
      },
      104: {
        gyokusen: "34",
        gamers: "34",
        ishikawa: "35",
        oyama: "35",
        kenrokuen: "35",
        yaoyorozu: "36",
        meiji: "36",
        fushin: "36",
        nagamachi: "36",
        tatemachi: "36",
        ice: "37",
        library: "37",
        apina: "37",
        yunokuni: "37–39",
        teraoka: "40",
        hakuro: "40",
        kurumi: "41",
        toan: "41",
        ohno: "42",
        karakuri: "42",
        moromi: "42",
        oshizushi: "43",
        yanagi: "43",
        akaneya: "44",
        murakami: "44",
        yuzen: "44",
      },
      105: {
        aquarium: "36–38",
        gamers: "36",
        hamazuru: "39",
        masuho: "40",
        nazoya: "41",
        hachiban: "41",
        saigawa: "42",
        myoryuji: "42",
        tedori: "42–43",
        kanazawaya: "43",
        ukeian: "43",
        oyama: "43",
      },
    };

    const covers = new Set(["station", "kenrokuen", "higashi", "kazuemachi", "omicho", "utatsu"]);
    const featured = ["utatsu", "ice", "omicho", "yunokuni", "higashi", "tatemachi", "akaneya"];
    const normal = (s) =>
      s
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\s·・ー'’_-]+/gu, "");
    const glyph = (path, n = 18) =>
      '<svg width="' +
      n +
      '" height="' +
      n +
      '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
      path +
      "</svg>";
    const camera = glyph(
      '<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3.6"/>',
    );
    const goBack = glyph('<path d="m14.5 5-7 7 7 7"/>', 21);
    const school = glyph('<path d="m2 8 10-5 10 5-10 5L2 8Zm4 3v6c4 3 8 3 12 0v-6m4-3v8"/>', 17);
    const searchIcon = glyph('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>', 16);
    const cross = glyph('<path d="m5 5 14 14M5 19 19 5"/>', 22);
    const pin =
      '<svg width="23" height="26" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 23C8.6 19 3.5 13.4 3.5 9a8.5 8.5 0 1 1 17 0c0 4.4-5.1 10-8.5 14Z" fill="#4dbb97"/><circle cx="12" cy="9" r="3.3" fill="white"/></svg>';
    const words = [
      [
        "全部",
        "活动记录",
        "搜地点或店名",
        "清空搜索",
        "没找到这个地点",
        "拍照机位",
        "返回地点",
        "关闭",
        "返回校园",
        "处",
        "个机位",
        "默认位置",
        "正在这里",
        "期",
      ],
      [
        "全部",
        "活動記錄",
        "搜尋地點或店名",
        "清除搜尋",
        "找不到這個地點",
        "拍照機位",
        "返回地點",
        "關閉",
        "返回校園",
        "處",
        "個機位",
        "預設位置",
        "正在這裡",
        "期",
      ],
      [
        "すべて",
        "活動記録",
        "地名・店名で検索",
        "検索をクリア",
        "場所が見つかりません",
        "撮影スポット",
        "場所一覧",
        "閉じる",
        "学園に戻る",
        "か所",
        "か所",
        "出発地点",
        "現在地",
        "期",
      ],
      [
        "All",
        "Story",
        "Search places",
        "Clear search",
        "No places found",
        "Photo spots",
        "Back to places",
        "Close",
        "Back to campus",
        " places",
        " views",
        "Start here",
        "You are here",
        "",
      ],
    ];
    function tripImage(id, view) {
      const file =
        view && !destinations[id].views[view].cover
          ? "album/" + id + "-" + view
          : id === "utatsu"
            ? "card"
            : covers.has(id)
              ? id
              : "album/" + id;
      return "assets/kanazawa/" + file + ".webp";
    }

    function element(tag, cls, content) {
      const n = document.createElement(tag);
      n.className = cls;
      if (content != null) n.textContent = content;
      if (tag === "button") n.type = "button";
      return n;
    }
    function named(node, s) {
      node.setAttribute("aria-label", s);
      node.title = s;
    }
    const all = Object.keys(destinations);
    const index = new Map(
      all.map((id) => {
        const d = destinations[id];
        const words = [id, ...d.name.flat(), ...Object.values(d.views).flatMap((v) => v.name)];
        return [id, normal(words.join(" "))];
      }),
    );

    function createAtlas({ panel, trigger, language, caption, visit, preview, prime }) {
      const css = document.createElement("style");
      css.textContent = styles;
      document.head.append(css);
      panel.innerHTML =
        '<header><span class="ka-pin">' +
        pin +
        '</span><button type="button" class="ka-back">' +
        goBack +
        "</button>" +
        '<h2></h2><span class="ka-count" aria-live="polite"></span>' +
        '<label class="ka-find">' +
        searchIcon +
        '<input type="search" autocomplete="off" spellcheck="false" maxlength="56"></label>' +
        '<button type="button" class="ka-close close-trips">' +
        cross +
        "</button></header>" +
        '<nav><div class="ka-chips"></div><span class="ka-hint"></span>' +
        '<button type="button" class="ka-home back-campus">' +
        school +
        '<span class="ka-hometext"></span></button></nav>' +
        '<div class="ka-grid"></div>';
      const find = (s) => panel.querySelector(s);
      const back = find(".ka-back"),
        close = find(".ka-close"),
        home = find(".ka-home"),
        input = find("input"),
        grid = find(".ka-grid"),
        chips = find(".ka-chips");
      let selected = "all",
        detail = null,
        current = null,
        scroll = 0;
      if (prime) {
        trigger.addEventListener("pointerenter", prime);
        trigger.addEventListener("focus", prime);
      }
      function hide() {
        preview?.(null);
        if (!panel.hidden && !detail) scroll = grid.scrollTop;
        panel.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        input.blur();
        detail = null;
      }
      function shut() {
        hide();
        trigger.focus({ preventScroll: true });
      }
      function homeward() {
        hide();
        visit("campus");
      }
      function open(active) {
        if (!panel.hidden) return;
        prime?.();
        current = active;
        panel.hidden = false;
        trigger.setAttribute("aria-expanded", "true");
        const t = words[language()];
        input.placeholder = t[2];
        input.setAttribute("aria-label", t[2]);
        named(back, t[6]);
        named(close, t[7]);
        named(home, t[8]);
        find(".ka-hometext").textContent = t[8];
        home.hidden = !current;
        find("nav").setAttribute("aria-label", caption());
        panel.setAttribute("aria-label", caption());
        chips.replaceChildren();
        for (const [id, label] of [
          ["all", t[0]],
          ...Object.keys(chapters).map((x) => [x, x + t[13]]),
          ["story", t[1]],
        ]) {
          const chip = element("button", "ka-chip", label);
          chip.dataset.chapter = id;
          chip.onclick = () => {
            selected = id;
            input.value = "";
            render();
          };
          chips.append(chip);
        }
        render(scroll);
      }
      function gallery(id) {
        preview?.(id);
        scroll = grid.scrollTop;
        detail = id;
        render();
        back.focus({ preventScroll: true });
      }
      function overview() {
        const was = detail;
        detail = null;
        render(scroll);
        find('[data-photos="' + was + '"]')?.focus({ preventScroll: true });
      }
      function card(id, key, ep, lang, t) {
        const place = destinations[id],
          shot = key ? place.views[key] : null;
        const [name, note] = place.name[lang],
          title = shot ? shot.name[lang] : detail ? t[11] : name;
        const node = element("div", "ka-card"),
          button = element("button", "stop"),
          img = document.createElement("img");
        button.dataset.walk = id;
        if (key) button.dataset.pose = key;
        img.alt = "";
        img.width = 512;
        img.height = 288;
        img.decoding = "async";
        img.loading = "lazy";
        img.draggable = false;
        img.src = tripImage(id, key);
        const here = !detail && id === current;
        button.setAttribute("aria-current", String(here));
        button.append(img, element("b", "", title));
        if (!detail) button.append(element("small", "", here ? t[12] : note));
        if (ep) button.append(element("span", "ka-number", "#" + ep));
        button.title = detail ? title : name + " · " + note;
        if (preview) {
          button.onpointerenter = button.onfocus = () => preview(id);
          button.onpointerleave = button.onblur = () => preview(null);
        }
        button.onclick = () => {
          hide();
          visit(id, key);
        };
        node.append(button);
        const count = Object.keys(place.views).length;
        if (!detail && count) {
          const more = element("button", "ka-photos");
          more.dataset.photos = id;
          more.innerHTML = camera + count;
          named(more, name + " · " + t[5] + " (" + count + ")");
          more.onclick = () => gallery(id);
          node.append(more);
        }
        return node;
      }
      function render(at = 0) {
        const lang = language(),
          t = words[lang],
          group = chapters[selected],
          q = normal(input.value);
        const items = document.createDocumentFragment();
        for (const chip of chips.children)
          chip.setAttribute("aria-pressed", String(chip.dataset.chapter === selected));
        panel.toggleAttribute("data-gallery", !!detail);
        chips.hidden = !!detail;
        find(".ka-find").hidden = !!detail;
        find(".ka-pin").hidden = !!detail;
        find(".ka-hint").hidden = back.hidden = !detail;
        find("h2").textContent = detail ? destinations[detail].name[lang][0] : caption();
        let n = 0;
        if (detail) {
          const keys = Object.keys(destinations[detail].views);
          find(".ka-hint").textContent = t[5] + " · " + destinations[detail].name[lang][1];
          for (const key of keys) items.append(card(detail, key, null, lang, t));
          items.append(card(detail, "", null, lang, t));
          n = keys.length;
        } else {
          const list = group ? Object.keys(group) : selected === "story" ? featured : all;
          for (const id of list) {
            if (q && !index.get(id).includes(q)) continue;
            items.append(card(id, "", group?.[id], lang, t));
            n++;
          }
        }
        if (!n) {
          const empty = element("div", "ka-empty", t[4]),
            reset = element("button", "", t[3]);
          reset.onclick = () => {
            input.value = "";
            render();
            input.focus();
          };
          empty.append(reset);
          items.append(empty);
        }
        find(".ka-count").textContent = n + (detail ? t[10] : t[9]);
        grid.replaceChildren(items);
        grid.scrollTop = at;
      }
      close.onclick = shut;
      back.onclick = overview;
      home.onclick = homeward;
      input.oninput = () => render();
      document.addEventListener(
        "pointerdown",
        (e) => {
          if (!panel.hidden && !panel.contains(e.target) && !trigger.contains(e.target)) hide();
        },
        true,
      );
      window.addEventListener(
        "keydown",
        (e) => {
          if (panel.hidden) return;
          if (e.code === "Escape" && !e.isComposing) {
            e.stopImmediatePropagation();
            e.preventDefault();
            if (detail) overview();
            else if (input.value) {
              input.value = "";
              render();
            } else shut();
          } else if (e.target === input) {
            e.stopImmediatePropagation();
            if (e.code === "Enter" && !e.isComposing && grid.querySelectorAll(".stop").length === 1)
              grid.querySelector(".stop").click();
          }
        },
        true,
      );
      // Keep map gestures and selection shortcuts out of a typed search.
      panel.addEventListener("wheel", (e) => e.stopPropagation(), { passive: true });
      input.addEventListener("keyup", (e) => e.stopPropagation());
      return { open, hide };
    }

    const styles = `
#kanazawa-picker:not([hidden]){
 display:flex;flex-flow:column;position:absolute;z-index:9;pointer-events:auto;
 left:var(--edge);bottom:calc(var(--edge) + 94px);box-sizing:border-box;
 width:min(736px,64vw);height:min(660px,calc(100% - var(--edge) - 176px));
 color:var(--ink);background:var(--paper);border-radius:24px;box-shadow:var(--shadow);
 padding:18px 7px 13px 17px;text-shadow:none;overflow:hidden;overscroll-behavior:contain
}
#kanazawa-picker [hidden]{display:none!important}
#kanazawa-picker button{font:inherit;line-height:1.22;color:var(--ink);text-align:left;box-sizing:border-box}
#kanazawa-picker button:focus-visible{outline:2px solid #f38ab0;outline-offset:1px}
#kanazawa-picker :is(header,nav,.ka-find,.ka-close,.ka-photos,.ka-back,.ka-home,.ka-chips){display:flex;align-items:center}
#kanazawa-picker header{gap:8px;padding:0 11px 0 3px;min-height:34px}
#kanazawa-picker header h2{font-size:22px;line-height:1.3;margin:0;font-weight:800;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#kanazawa-picker .ka-count{color:var(--ink2);font-size:13px;font-weight:700;white-space:nowrap}
#kanazawa-picker .ka-find{margin-left:auto;padding:0 11px;gap:7px;height:34px;background:var(--paper2);border-radius:17px;color:var(--ink2);border:1px solid transparent}
#kanazawa-picker .ka-find:focus-within{border-color:#f17da8}
#kanazawa-picker .ka-find input{background:transparent;outline:0!important;font:inherit;font-size:14px;width:155px;min-width:0;border:0;box-shadow:none;color:var(--ink);padding:0;margin:0;user-select:text}
#kanazawa-picker .ka-find input::placeholder{color:var(--ink2);opacity:.87}
#kanazawa-picker .ka-back,#kanazawa-picker .ka-close{width:35px;height:35px;flex-shrink:0;justify-content:center;border-radius:50%}
#kanazawa-picker .ka-close{margin-left:3px}
#kanazawa-picker .ka-find[hidden]+.ka-close{margin-left:auto}
#kanazawa-picker .ka-close:hover,#kanazawa-picker .ka-back:hover{color:var(--pick);background:var(--petal,#ffedf3)}
#kanazawa-picker .ka-back{background:var(--paper2);margin-left:1px}
#kanazawa-picker nav{gap:7px;flex-shrink:0;margin:12px 11px 8px 3px;justify-content:space-between}
#kanazawa-picker .ka-chips{gap:6px;min-width:0;overflow-x:auto;scrollbar-width:none}
#kanazawa-picker .ka-chip,#kanazawa-picker .ka-home{
 border-radius:22px;background:var(--paper2);color:var(--ink2);font-size:14px;font-weight:700;
 padding:8px 15px;white-space:nowrap;justify-content:center;gap:5px;transition:background .14s,color .14s
}
#kanazawa-picker .ka-chip[aria-pressed=true]{color:#fff;background:#278268}
#kanazawa-picker .ka-home{color:var(--pick);background:var(--petal,#fff0f5);flex-shrink:0}
#kanazawa-picker .ka-chip:is(:hover,:focus-visible){box-shadow:inset 0 0 0 2px #52be9b}
#kanazawa-picker .ka-home:hover{box-shadow:inset 0 0 0 2px #ef8cad}
#kanazawa-picker .ka-hint{font-size:14px;color:var(--ink2);padding-left:2px;line-height:1.32}
#kanazawa-picker .ka-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 10px;
 min-height:0;overflow-y:auto;align-content:start;overscroll-behavior:contain;scrollbar-gutter:stable;
 scrollbar-width:thin;scrollbar-color:var(--line) transparent;padding:3px 6px 5px 0;touch-action:pan-y}
#kanazawa-picker .ka-card{position:relative;min-width:0}
#kanazawa-picker .stop{display:block;width:100%;text-align:left;padding:1px;border-radius:16px}
#kanazawa-picker .stop img{display:block;aspect-ratio:16/9;width:100%;height:auto;border-radius:16px;object-fit:cover;box-sizing:border-box;border:3px solid transparent;margin-bottom:4px;transition:border-color .13s}
#kanazawa-picker .stop b,#kanazawa-picker .stop small{display:block;margin-inline:5px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
#kanazawa-picker .stop b{font-size:16px;line-height:1.41;font-weight:700}
#kanazawa-picker .stop small{font-size:12px;color:var(--ink2);line-height:1.48}
#kanazawa-picker .stop:is(:hover,:focus-visible,[aria-current=true]){color:var(--pick)}
#kanazawa-picker .stop:is(:hover,:focus-visible,[aria-current=true]) img{border-color:#f17da8}
#kanazawa-picker .ka-photos{position:absolute;right:9px;top:9px;min-width:40px;height:29px;gap:5px;padding:0 8px;justify-content:center;
 border-radius:18px;font-size:13px;font-weight:800;background:#fffefaed;color:#205945;box-shadow:0 1px 5px #17362630}
#kanazawa-picker .ka-photos:is(:hover,:focus-visible){background:#fff0f5;color:#a52a62;box-shadow:0 0 0 2px #f17da8}
#kanazawa-picker .ka-number{position:absolute;top:11px;left:10px;padding:3px 6px;border-radius:6px;background:#173832b5;color:#fff;pointer-events:none;font-size:12px;font-weight:700}
#kanazawa-picker .ka-empty{grid-column:1/-1;text-align:center;font-size:15px;color:var(--ink2);margin:27px auto}
#kanazawa-picker .ka-empty button{display:block;margin:14px auto;color:var(--pick);font-size:14px;font-weight:700}
#kanazawa-picker[data-gallery] .ka-grid{row-gap:8px}
#kanazawa-trip[aria-expanded=true] svg{transform:rotate(-90deg)}
#kanazawa-trip span{min-width:0}
#kanazawa-trip small{max-width:178px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
@media(max-width:1050px){
 #kanazawa-picker:not([hidden]){width:min(634px,65vw);padding:13px 5px 10px 12px}
 #kanazawa-picker .ka-chip,#kanazawa-picker .ka-home{font-size:13px;padding:7px 10px}
 #kanazawa-picker .ka-chips{gap:4px}
 #kanazawa-picker .ka-grid{gap:10px 5px}
 #kanazawa-picker .ka-find input{width:118px}
 #kanazawa-picker .stop b{font-size:14px}
 #kanazawa-picker .stop small{font-size:11px}
}
@media(max-width:760px),(max-height:550px){
 #kanazawa-picker:not([hidden]){width:min(632px,calc(100% - var(--edge)*2));height:auto;max-height:calc(100% - var(--edge) - 92px);top:calc(var(--edge) + 53px);bottom:10px;padding:10px 3px 7px 10px;border-radius:18px}
 #kanazawa-picker header{min-height:30px;gap:5px;padding-right:6px}
 #kanazawa-picker header h2{font-size:17px}
 #kanazawa-picker .ka-find{height:29px;gap:4px;padding:0 9px}
 #kanazawa-picker .ka-find input{width:92px;font-size:12px}
 #kanazawa-picker .ka-close,#kanazawa-picker .ka-back{width:29px;height:29px}
 #kanazawa-picker .ka-chip,#kanazawa-picker .ka-home{font-size:12px;padding:7px 10px}
 #kanazawa-picker nav{margin:6px 8px 4px 3px}
 #kanazawa-picker .ka-photos{height:26px;top:7px;right:7px;gap:4px;padding:0 7px;font-size:12px}
 #kanazawa-picker .ka-photos svg{width:16px}
 #kanazawa-picker .ka-count{font-size:11px}
 #kanazawa-picker .stop b{font-size:13px}
 #kanazawa-picker .stop small{font-size:11px}
 #kanazawa-picker .stop img{border-radius:12px;margin-bottom:1px}
 #kanazawa-picker .ka-number{left:7px;top:8px;font-size:10px}
 #kanazawa-trip small{max-width:135px}
}
@media(max-width:540px){
 #kanazawa-picker .ka-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
 #kanazawa-picker .ka-chip,#kanazawa-picker .ka-home{padding:7px 9px}
 #kanazawa-picker .ka-find input{width:78px}
 #kanazawa-picker .ka-count{display:none}
 #kanazawa-picker .ka-hint{font-size:12px}
 #kanazawa-picker .ka-home .ka-hometext{display:none}
 #kanazawa-picker .ka-chip{font-size:11px}
}
@media(max-height:410px) and (min-width:721px){
 #kanazawa-picker:not([hidden]){top:calc(var(--edge) + 33px);bottom:5px;max-height:none}
 #kanazawa-picker nav{margin-block:4px 0}
}
`;

    return { destinations, createAtlas, tripImage };
  })();
  const campusWeather = (() => {
    const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
    const mix = (x, y, a) => x + (y - x) * a;
    const seasons = ["spring", "summer", "autumn", "winter"];
    const skies = ["auto", "sun", "cloud", "mist", "rain", "snow"];
    const storeKey = "hasu.weather.v1";
    const load = () => {
      try {
        return JSON.parse(localStorage.getItem(storeKey)) || {};
      } catch {
        return {};
      }
    };
    const saved = load();
    const prefs = {
      season: seasons.includes(saved.season) ? saved.season : "spring",
      sky: skies.includes(saved.sky) ? saved.sky : "auto",
      strength: Number.isFinite(saved.strength) ? clamp(saved.strength, 0.2, 1) : 0.8,
      cycle: saved.cycle === true,
    };
    const patterns = [
      ["sun", "cloud", "rain", "sun", "mist", "sun"],
      ["sun", "rain", "cloud", "sun", "rain", "sun"],
      ["sun", "mist", "sun", "cloud", "rain", "sun"],
      ["snow", "cloud", "snow", "sun", "mist", "snow"],
    ];
    const climateData = {
      sun: [0, 0, 0, 0],
      cloud: [0.72, 0.08, 0, 0],
      mist: [0.64, 0.96, 0, 0],
      rain: [0.96, 0.28, 1, 0],
      snow: [0.877, 0.247, 0, 1],
    };
    const uni = (x) => ({ value: x }),
      vec = () => new Float32Array(4);
    const greenery = vec(),
      air = vec(),
      ground = vec();
    const uniforms = { wxSeason: uni(greenery), wxAir: uni(air), wxLand: uni(ground) };
    let elapsed = 0,
      age = 0,
      period = 0,
      loss = null,
      repaint = () => {},
      updateUI = () => {},
      last = 0,
      viewState = () => ({});
    const nowSeason = () => seasons.indexOf(prefs.season);
    const actual = () =>
      prefs.sky === "auto" ? patterns[nowSeason()][Math.floor(period / 110) % 6] : prefs.sky;
    const defoliate = () => loss ?? [0, 0, Math.min(0.86, 0.12 + age / 133), 1][nowSeason()];
    function persist() {
      try {
        localStorage.setItem(storeKey, JSON.stringify(prefs));
      } catch {}
    }
    function choose(k, v) {
      if (k === "season" && seasons.includes(v)) {
        prefs.season = v;
        age = 0;
        period = 0;
        loss = null;
      } else if (k === "sky" && skies.includes(v)) {
        prefs.sky = v;
        period = 0;
      } else if (k === "cycle") prefs.cycle = !!v;
      else if (k === "strength") prefs.strength = clamp(Number(v), 0.2, 1);
      else if (k === "loss") loss = v == null ? null : clamp(Number(v));
      else return;
      persist();
      updateUI();
      repaint();
    }
    let second = -1;
    function advance(dt, instant = false) {
      const before = actual();
      elapsed += dt;
      age += dt;
      period += dt;
      if (prefs.cycle && age >= 180) {
        const steps = Math.floor(age / 180);
        age %= 180;
        period = age;
        loss = null;
        prefs.season = seasons[(nowSeason() + steps) % 4];
        persist();
      }
      const target = actual(),
        s = nowSeason(),
        amount = prefs.strength;
      const step = instant ? 1 : 1 - Math.exp(-dt * 1.34);
      for (let i = 0; i < 4; i++) {
        const b = climateData[target][i] * (i < 2 ? 0.55 + amount * 0.54 : amount);
        air[i] = mix(air[i], b, step);
        greenery[i] = mix(greenery[i], +(i === s), step);
        if (Math.abs(b - air[i]) < 0.0005) air[i] = b;
        if (Math.abs(+(s === i) - greenery[i]) < 0.0005) greenery[i] = +(s === i);
      }
      // Snow can settle, melt in rain and leave the ground wet after the sky clears.
      const winter = s === 3;
      const pack = target === "snow" ? 1 : winter ? (target === "rain" ? 0.11 : 0.42) : 0;
      const melting = ground[0] > pack;
      const rate = melting ? (target === "rain" ? 0.21 : winter ? 0.024 : 0.17) : 0.102 * (0.2 + amount);
      ground[0] = mix(ground[0], pack, instant ? (winter ? 0.46 : 0) : 1 - Math.exp(-dt * rate));
      if (ground[0] < 0.002 && pack === 0) ground[0] = 0;
      ground[1] = mix(
        ground[1],
        Math.max(air[2], melting ? ground[0] * 0.49 : 0),
        instant ? 0.52 : 1 - Math.exp(-dt * (air[2] > 0.01 ? 0.79 : 0.125)),
      );
      ground[2] = mix(ground[2], defoliate(), step);
      ground[3] = elapsed % 86400;
      if (before !== target || Math.floor(elapsed) !== second) {
        second = Math.floor(elapsed);
        updateUI();
      }
    }
    advance(0, true);
    function tick(t) {
      const dt = last ? clamp((t - last) * 0.001, 0, 0.5) : 0;
      last = t;
      advance(dt);
      return (
        air[2] + air[3] > 0.001 ||
        greenery[2] > 0.001 ||
        greenery[0] > 0.001 ||
        ground[1] > 0.001 ||
        Math.abs(ground[2] - defoliate()) > 0.001 ||
        greenery[nowSeason()] < 0.999 ||
        Math.abs(air[0] - climateData[actual()][0] * (0.55 + prefs.strength * 0.54)) > 0.001 ||
        ground[0] > 0.001 ||
        prefs.cycle
      );
    }
    const state = () => ({
      ...prefs,
      weather: actual(),
      age: +age.toFixed(1),
      leavesLost: +ground[2].toFixed(2),
      snowCover: +ground[0].toFixed(3),
      wetness: +ground[1].toFixed(2),
      ...viewState(),
    });
    function initUI({ invalidate, reader, language }) {
      repaint = invalidate;
      viewState = reader;
      makePanel(language);
      window.render_game_to_text = () => JSON.stringify(state());
      window.advanceTime = (ms) => {
        if (!Number.isFinite(ms) || ms <= 0) return;
        advance(ms * 0.001);
        last = performance.now();
        repaint();
      };
    }

    const marks = {
      spring:
        '<g fill="#f18ba7" stroke="#f18ba7" stroke-width="1">' +
        [0, 72, 144, 216, 288]
          .map((d) => '<path transform="rotate(' + d + ' 16 16)" d="M16 16Q5 7 13 3L16 6L19 3Q27 7 16 16"/>')
          .join("") +
        '</g><circle cx="16" cy="16" r="3" fill="#ffed98" stroke="none"/>',
      summer:
        '<path fill="#60b890" stroke="#60b890" d="M26 4C24 10 31 24 16 26C3 29 1 13 13 10Q23 8 26 4Z"/><path stroke="white" d="M6 27L20 14M12 21L12 16M13 20L19 20"/>',
      autumn:
        '<path fill="#ed9251" stroke="#ed9251" d="M16 27L6 24L10 21L2 14L10 15L8 7L14 11L16 2L19 12L25 7L22 16L30 14L22 22L26 24Z"/><path d="M16 30V14M16 22L10 18M16 22L22 18"/>',
      winter:
        '<g stroke="#70afe0">' +
        [0, 60, 120, 180, 240, 300]
          .map((d) => '<path transform="rotate(' + d + ' 16 16)" d="M16 16V3M12 6L16 10L20 6"/>')
          .join("") +
        "</g>",
      auto: '<path d="M26 11A11 11 0 0 0 6 12M5 5V12H12M6 21A11 11 0 0 0 26 20M27 27V20H20"/>',
      sun: '<circle cx="16" cy="16" r="6" fill="#ffbd54" stroke="#f5a635"/><path d="M16 2V5M16 27V30M2 16H5M27 16H30M6 6L8 8M24 24L26 26M6 26L8 24M24 8L26 6" stroke="#f5a635"/>',
      cloud:
        '<path fill="#96b7cc" stroke="#96b7cc" d="M8 24C0 24 0 13 8 13C8 3 24 3 24 13C32 13 32 24 24 24Z"/>',
      mist: '<path d="M4 9H19M23 9H28M8 16H28M4 23H10M14 23H24" stroke="#8ca8ac" stroke-width="3"/>',
      rain: '<path fill="#739dbc" stroke="#739dbc" d="M8 18C1 18 1 10 9 10C10 1 23 1 24 10C31 10 31 18 24 18Z"/><path d="M10 22L7 27M17 22L14 29M24 22L21 27" stroke="#6cadda"/>',
    };
    marks.snow = marks.winter;
    function icon(name) {
      return (
        '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        marks[name] +
        "</svg>"
      );
    }
    const titles = {
      zh: [
        "四季与天气",
        "春",
        "夏",
        "秋",
        "冬",
        "随季节",
        "晴天",
        "多云",
        "薄雾",
        "下雨",
        "下雪",
        "强度",
        "落叶",
        "四季轮换",
        "每季 3 分钟",
        "积雪",
        "跟随",
        "天气",
      ],
      tw: [
        "四季與天氣",
        "春",
        "夏",
        "秋",
        "冬",
        "隨季節",
        "晴天",
        "多雲",
        "薄霧",
        "下雨",
        "下雪",
        "強度",
        "落葉",
        "四季輪換",
        "每季 3 分鐘",
        "積雪",
        "跟隨",
        "天氣",
      ],
      ja: [
        "季節と天気",
        "春",
        "夏",
        "秋",
        "冬",
        "おまかせ",
        "晴れ",
        "曇り",
        "霧",
        "雨",
        "雪",
        "強さ",
        "落葉",
        "季節の移ろい",
        "各季節 3 分",
        "積雪",
        "自動",
        "天気",
      ],
      en: [
        "Seasons & weather",
        "Spring",
        "Summer",
        "Autumn",
        "Winter",
        "Auto",
        "Sun",
        "Clouds",
        "Mist",
        "Rain",
        "Snow",
        "Intensity",
        "Leaf fall",
        "Cycle seasons",
        "3 min each",
        "Snow cover",
        "Auto",
        "Weather",
      ],
    };
    function makePanel(language) {
      const dock = document.createElement("div");
      dock.id = "hasu-seasons";
      const safe = document.querySelector("#safe");
      safe.append(dock);
      dock.innerHTML = `<style>
 @font-face{font-family:"Weather Round CN";src:url("data:font/woff2;base64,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") format("woff2");font-weight:200 900;font-display:swap}
 @font-face{font-family:"Weather Round TW";src:url("data:font/woff2;base64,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") format("woff2");font-weight:200 900;font-display:swap}
 @font-face{font-family:"Weather Round JP";src:url("data:font/woff2;base64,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") format("woff2");font-weight:200 900;font-display:swap}
 #hasu-seasons[data-language=zh]{font-family:"Weather Round CN",var(--font)}
 #hasu-seasons[data-language=tw]{font-family:"Weather Round TW",var(--font)}
 #hasu-seasons[data-language=ja]{font-family:"Weather Round JP",var(--font)}
 #hasu-seasons button,#hasu-seasons output{font-family:inherit}
 .full #hasu-seasons,.hide #hasu-seasons,.pop #hasu-seasons,#hasu-seasons [hidden]{display:none}
 #hasu-seasons{--map-bottom:calc(var(--edge) + 124px * var(--u) + 14px + var(--ic));position:absolute;left:calc(var(--edge) + (124px * var(--u) - var(--ic)) / 2);top:var(--map-bottom);pointer-events:none;z-index:6}
 #hasu-seasons button,#hasu-seasons section{pointer-events:auto}
 #hasu-seasons .tool{display:grid;place-items:center}
 #hasu-seasons .tool svg{width:92%;height:92%;filter:drop-shadow(1px 0 white) drop-shadow(-1px 0 white) drop-shadow(0 2px white) drop-shadow(0 -2px white) drop-shadow(0 2px 3px #28413769)}
 #hasu-seasons .tool em{top:50%;left:calc(100% + 5px);right:auto;transform:translate(0,-50%);line-height:1.5}
 #hasu-seasons .tool[aria-expanded=true] em{opacity:0}
 #wxPanel{position:absolute;left:calc(var(--ic) + 10px);top:calc(-1 * var(--ic) - 5px);width:min(335px,100vw - var(--edge) * 2 - var(--ic) - 12px - 36px);padding:17px 18px;overflow:auto;max-height:calc(var(--vh) - var(--edge)*2 - 124px*var(--u) - 14px);overscroll-behavior:contain;line-height:1.45;color-scheme:light;font-size:14px;touch-action:pan-y;cursor:default;box-sizing:border-box}
 #hud[data-mood=night] #wxPanel{color-scheme:dark}
 #wxPanel header,#wxPanel footer,#wxPanel label,#wxPanel .wxStat{display:flex;align-items:center;gap:8px}
 #wxPanel header{font-weight:800;font-size:19px;justify-content:space-between;margin:0 0 12px}
 #wxPanel header button{display:grid;place-items:center;color:#ea7a9d;background:var(--paper2);border-radius:50%;width:29px;height:29px;flex:none}
 #wxPanel .wxGrid button span{white-space:nowrap;line-height:1.47;letter-spacing:0}
 #wxPanel .wxGrid svg{flex:none}
 #wxPanel .wxGrid{display:grid;gap:6px;grid-template-columns:repeat(4,minmax(0,1fr));margin:0 0 10px}
 #wxPanel .wxSkies{grid-template-columns:repeat(3,minmax(0,1fr))}
 #wxPanel .wxGrid button{border-radius:13px;background:var(--paper2);color:var(--ink);font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:7px 1px;border:2px solid transparent;font-weight:700;transition:background .22s,border-color .22s}
 #wxPanel .wxGrid button:hover{border-color:var(--line)}
 #wxPanel .wxGrid button[aria-pressed=true]{background:var(--petal,#fff0f5);border-color:#ef8eae;color:var(--pick)}
 #wxPanel .wxGrid svg{width:28px;height:28px}
 #wxPanel .wxSkies button{flex-direction:row;gap:5px;font-size:13px;padding:9px 1px}
 #wxPanel .wxSkies svg{width:19px;height:19px}
 #wxPanel label{margin:9px 0;font-size:13px;color:var(--ink2);font-weight:600}
 #wxPanel input[type=range]{flex:auto;min-width:32px;width:0;accent-color:#e8799a;cursor:pointer;touch-action:none}
 #wxPanel output{min-width:38px;text-align:right;font-variant-numeric:tabular-nums;color:var(--ink)}
 #wxPanel footer{margin-top:12px;border-top:1px solid var(--line);padding-top:3px;justify-content:space-between}
 #wxPanel input[type=checkbox]{accent-color:#e5799a;width:18px;height:18px;cursor:pointer}
 #wxPanel small,#wxPanel .wxStat{font-size:12px;color:var(--ink2)}
 #wxPanel .wxStat{justify-content:space-between;margin-bottom:6px}
 #wxPanel .wxStat b{font-weight:700;color:var(--ink)}
 #wxPanel #wxFollow{border-radius:10px;padding:3px 6px;font-size:11px;color:var(--pick);background:var(--petal,#fff0f5)}
 @media(max-height:660px){#wxPanel{top:calc(var(--edge) - var(--map-bottom));max-height:calc(var(--vh) - 2 * var(--edge))}}
 @media(max-width:490px){
  #hasu-seasons .tool[aria-expanded=true]{visibility:hidden}
  #wxPanel{position:fixed;inset:50% auto auto 50%;transform:translate(-50%,-50%);width:min(92vw,330px);max-height:88vh;padding:14px}
 }
 @media(max-width:335px){#wxPanel .wxSkies button{flex-direction:column;gap:2px;padding:5px 0}#wxPanel .wxGrid button{font-size:12px}#wxPanel header{font-size:17px}}
 </style>
 <button type="button" class="tool" id="wxButton" aria-controls="wxPanel" aria-expanded="false"><span style="display:contents"></span><em class="st"></em></button>
 <section id="wxPanel" class="paper" hidden>
 <header><span></span><button id="wxClose" type="button" aria-label="Close"><svg width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M4 4L14 14 M4 14L14 4"/></svg></button></header>
 <div class="wxGrid wxSeasons"></div><div class="wxStat"><b></b><span></span></div><div class="wxGrid wxSkies"></div>
 <label><span></span><input type="range" id="wxStrength" min="20" max="100" step="1"><output></output></label>
 <label><span></span><input type="range" id="wxLoss" min="0" max="100" step="1"><output></output><button id="wxFollow"></button></label>
 <footer><label><input type="checkbox" id="wxCycle"><span></span></label><small></small></footer>
 </section>`;
      const get = (s) => dock.querySelector(s),
        panel = get("section"),
        button = get("#wxButton");
      const buttons = new Map();
      for (const [group, items, selector] of [
        ["season", seasons, ".wxSeasons"],
        ["sky", skies, ".wxSkies"],
      ]) {
        for (const item of items) {
          const b = document.createElement("button");
          b.type = "button";
          b.dataset.wx = item;
          b.innerHTML = icon(item) + "<span></span>";
          b.onclick = () => choose(group, item);
          get(selector).append(b);
          buttons.set(item, b);
        }
      }
      let lang = null,
        stamp = "";
      updateUI = () => {
        const l = language(),
          t = titles[l] || titles.zh;
        if (l !== lang) {
          lang = l;
          dock.dataset.language = l;
          dock.lang = { zh: "zh-Hans", tw: "zh-Hant", ja: "ja", en: "en" }[l] || "zh-Hans";
          get("#wxClose").setAttribute(
            "aria-label",
            { zh: "关闭", tw: "關閉", ja: "閉じる", en: "Close" }[l] || "Close",
          );
          get("header span").textContent = t[0];
          button.querySelector("em").textContent = t[0] + "　B";
          button.setAttribute("aria-label", t[0]);
          panel.setAttribute("aria-label", t[0]);
          let i = 1;
          for (const b of buttons.values()) b.lastChild.textContent = t[i++];
          get("#wxStrength").previousSibling.textContent = t[11];
          get("#wxLoss").previousSibling.textContent = t[12];
          get("footer span").textContent = t[13];
          get("footer small").textContent = t[14];
          get("#wxFollow").textContent = t[16];
        }
        if (stamp !== prefs.season) {
          get("#wxButton span").innerHTML = icon(prefs.season);
          stamp = prefs.season;
        }
        if (panel.hidden) return;
        for (const [name, b] of buttons)
          b.setAttribute("aria-pressed", String(name === prefs.season || name === prefs.sky));
        const pct = (x) => Math.round(100 * x) + "%";
        get(".wxStat b").textContent = t[17] + " · " + t[5 + skies.indexOf(actual())];
        get(".wxStat span").textContent = ground[0] > 0.01 ? t[15] + " " + pct(ground[0]) : "";
        const intensity = get("#wxStrength"),
          drop = get("#wxLoss");
        intensity.value = Math.round(prefs.strength * 100);
        intensity.nextSibling.textContent = pct(prefs.strength);
        intensity.parentElement.hidden = actual() === "sun";
        drop.value = Math.round(defoliate() * 100);
        drop.nextSibling.textContent = pct(defoliate());
        drop.parentElement.hidden = nowSeason() < 2;
        get("#wxFollow").hidden = loss === null;
        get("#wxCycle").checked = prefs.cycle;
      };
      function open(value) {
        if (value) document.querySelector("#note[aria-expanded=true]")?.click();
        panel.hidden = !value;
        button.setAttribute("aria-expanded", String(value));
        if (!value && dock.contains(document.activeElement)) document.activeElement.blur();
        if (value) updateUI();
      }
      button.onclick = () => open(panel.hidden);
      get("#wxClose").onclick = () => open(false);
      get("#wxStrength").oninput = (e) => choose("strength", +e.target.value / 100);
      get("#wxLoss").oninput = (e) => choose("loss", +e.target.value / 100);
      get("#wxFollow").onclick = (e) => {
        e.preventDefault();
        choose("loss", null);
      };
      get("#wxCycle").onchange = (e) => choose("cycle", e.target.checked);
      for (const ev of ["pointerdown", "pointerup", "click", "wheel"])
        dock.addEventListener(ev, (e) => e.stopPropagation());
      document.addEventListener(
        "pointerdown",
        (e) => {
          if (!e.composedPath().includes(dock)) open(false);
        },
        true,
      );
      window.addEventListener(
        "keydown",
        (e) => {
          if (e.code === "Escape" && !panel.hidden) {
            e.stopImmediatePropagation();
            e.preventDefault();
            open(false);
            return;
          }
          if (
            e.code === "KeyB" &&
            !e.repeat &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.altKey &&
            button.getClientRects().length
          ) {
            e.stopImmediatePropagation();
            e.preventDefault();
            open(panel.hidden);
            return;
          }
          if (!panel.hidden && /^(KeyT|KeyP|KeyF|KeyH|KeyC|KeyG)$/.test(e.code)) open(false);
          if (e.composedPath().includes(dock) && /^(Arrow|Space|Enter|Home|End)/.test(e.code))
            e.stopPropagation();
        },
        true,
      );
      updateUI();
    }

    // Colour operations are performed before the outdoor renderers' tone mapping.

    return { initUI, choose, tick, state, advance, uniforms };
  })();

  const campusSounds = (() => {
    const acoustics = {
      station: {
        sounds: {
          tree: [
            [6.6, 6, 12],
            [-6.6, 6, 12],
            [6.6, 7, 30],
            [-6.6, 6, 30],
            [53, 3, -20],
          ],
          transit: [
            [17, 0.69, 28],
            [-17, 0.69, 9],
            [28, 1, -25],
            [-38, 1, -60],
            [0, 0.7, 55],
          ],
          shop: [
            [0.1, 1.7, -63],
            [11, 1.8, -17],
          ],
          stream: [[0, 0.54, 40]],
          wild: 0.283,
        },
        roofs: [
          [0, 0, 24.22, 10.17, 0],
          [0, -9.2488, 29.46182, 8.1, 0],
          [0, -16.86834, 31.16987, 8.1, 0],
          [0, -24.48787, 33.03423, 8.1, 0],
          [0, -32.1074, 35.2721, 8.1, 0],
          [0, -39.72694, 38.18553, 8.1, 0],
          [0, -47.34647, 42.19711, 8.1, 0],
          [0, -54.96601, 47.96612, 8.1, 0],
          [0, -62.58555, 56.79287, 8.1, 0],
          [0, -70.20508, 73.33059, 8.1, 0],
          [-13.45, 0, 7.895, 70.0, 0],
          [13.45, 0, 7.895, 70.0, 0],
        ],
      },
      kenrokuen: {
        sounds: {
          shore: [
            [0.2, 0.12, -3],
            [-1.8, 0.12, 4.6],
            [-13, 0.1, -3.5],
            [-27.4, 0.1, -2.5],
            [-34, 0.1, 1.2],
            [-21, 0.1, 7.1],
          ],
          stream: [
            [-3.55, 0.12, 7.13],
            [-33, 0.2, 3.58],
            [-47, 0.14, -8.7],
          ],
          tree: [
            [6, 5, -2],
            [3, 4, 12],
            [-6, 6, 6],
            [-17, 5, 0.2],
            [-33, 5, 0.2],
            [-26, 4, 13],
            [-37, 3, 7],
          ],
          wild: 1.02,
        },
      },
      omicho: {
        wood: [
          [47.53199, -65.11314, 7.276, 7.029, -0.606],
          [13.345, -92.95, 8.804, 12.417, 1.5708],
        ],
        sounds: {
          shop: [
            [7, 1.63, 1.9],
            [4, 2, -3],
            [-4.27, 1.6, 10.05],
            [2.39, 1.7, 18.23],
            [-3, 1.8, -18.54],
            [4, 1.47, -27],
            [-1, 1.44, -41],
            [3.81, 1.51, -60.12],
            [-1.466, 1.51, -74.117],
            [10.423, 1.51, -82.116],
            [1.833, 1.51, -92.36],
            [7.482, 1.51, -109.96],
            [9.634, 1.51, -133.85],
            [24.842, 1.51, -97.902],
            [29.27925, 1.51, -71.76268],
            [34.90453, 1.51, -65.02725],
            [53.83584, 1.51, -54.79043],
            [48.36621, 1.51, -76.81585],
            [39.92525, 1.51, -90.23281],
            [61.96459, 1.51, -72.52667],
            [32.04546, 6.008, -93.80269],
            [41.03166, 6.008, -87.57542],
            [49.90031, 6.008, -81.42961],
            [40.74017, 1.6, -62.33495],
            [46.49371, 1.6, -58.34786],
            [48.10157, 1.0, -65.93508],
            [22.191, 6.332, -88.95],
            [22.191, 6.332, -95.95],
            [12.345, 5.732, -92.95],
          ],
          transit: [
            [2.0, 1.0, 39.0],
            [10.1, 1.0, -151.0],
          ],
          tree: [
            [-12.0, 3.0, 39.0],
            [1.4, 3.0, -149.1],
          ],
          wild: 0.024,
        },
        roofs: [
          [10.37, 0, 14.67, 6.553, 0],
          [0, -7.915, 6.54, 88.53, 0],
          [-13.176, 13.478, 20.34, 5.718, 0],
          [17.51, -78.27, 5.92, 5.91, 0],
          [26.06, -95.445, 2.654, 3.107, 0],
          [0.0, -52.685, 1.944, 7.458, 1.5708],
          [0.625, -55.78, 6.26269, 7.458, 1.33401],
          [1.8, -69.66, 23.54078, 7.458, 1.52212],
          [3.45, -90.675, 20.50803, 7.458, 1.45816],
          [7.215, -124.28, 48.99049, 7.458, 1.45966],
          [-9.245, -58.655, 21.93174, 5.944, -0.02715],
          [8.94, -56.64, 16.69839, 5.944, -0.22128],
          [18.645, -54.8, 4.97, 5.944, -0.05454],
          [-8.855, -80.76, 23.34722, 6.214, 0.01696],
          [9.93, -79.61, 16.32906, 6.214, -0.17497],
          [37.31858, -64.54302, 49.134, 6.534, -0.606],
          [14.02396, -100.4, 19.88192, 6.466, -0.0],
          [45.24759, -85.32788, 53.85723, 6.466, -0.606],
          [45.03177, -72.33768, 22.534, 5.334, 0.9648],
          [61.49476, -60.91089, 28.184, 5.254, 0.9648],
          [51.78278, -88.01382, 12.794, 6.134, 0.9648],
          [22.77, -93.11, 7.756, 20.7, 0],
          [26.763, -84.34, 5.46, 3.03, 0],
          [44.8054, -87.03953, 47.38, 5.47, -0.606],
          [58.30842, -68.76054, 4.18, 9.637, -0.606],
          [26.06, -89.706, 2.878, 8.928, 3.14159],
          [51.64267, -70.33573, 2.878, 8.928, -2.1768],
          [47.53199, -65.11314, 7.276, 7.029, -0.606],
          [13.345, -92.95, 8.804, 12.417, 1.5708],
        ],
        interiors: [
          [-20.82, -0.17, -83.78, 20.8, 7.844, -51.9],
          [-1.47, -0.17, -147.74, 14.15, 7.812, -80.57],
          [15.73, -0.17, -81.39, 57.72, 6.421, -48.29],
          [7.04, -0.17, -103.68, 67.92, 4.397, -66.19],
          [49.28, -0.17, -76.41, 71.41, 4.388, -48.47],
          [7.01, 4.439, -103.78, 66.12, 8.391, -63.12],
          [24.67, -0.18, -96.89, 27.49, 8.408, -85.17],
          [47.14, -0.18, -74.22, 56.67, 8.408, -66.45],
        ],
        shopOrigins: { maki: [47.53199, 0.0, -65.11314, -0.606], hirai: [13.345, 4.732, -92.95, 1.5708] },
      },
      kazuemachi: {
        wood: [[44.716, 27.555, 3.22, 40.91, -0.0756]],
        sounds: {
          tree: [
            [-88, 4, 6.41],
            [-75, 4, 6.41],
            [-62, 4, 6.41],
            [-49, 4, 6.41],
            [-36, 4, 6.41],
            [-23, 4, 6.41],
            [-10, 4, 6.41],
            [3, 4, 6.41],
            [16, 4, 6.41],
            [29, 4, 6.41],
            [-38.1, 4, -13.59],
            [-39.5, 8, -31.5],
            [-6, 3, 2],
            [-54, 3, -17.2],
          ],
          stream: [
            [-114, -2.15, 8.714],
            [-102, -2.15, 8.714],
            [-90, -2.15, 8.714],
            [-78, -2.15, 8.714],
            [-66, -2.15, 8.714],
            [-54, -2.15, 8.714],
            [-42, -2.15, 8.714],
            [-30, -2.15, 8.714],
            [-18, -2.15, 8.714],
            [-6, -2.15, 8.714],
            [6, -2.15, 8.714],
            [18, -2.15, 8.714],
            [30, -2.15, 8.714],
            [42, -2.15, 8.714],
            [54, -2.15, 8.714],
            [66, -2.15, 8.714],
            [49, -1.471, 27.1],
            [-106, -1.31, 32],
          ],
          shore: [
            [-127, -2.06, 18.0],
            [-113, -2.06, 18.0],
            [-99, -2.06, 18.0],
            [-85, -2.06, 18.0],
            [-71, -2.06, 18.0],
            [-57, -2.06, 18.0],
            [-43, -2.06, 18.0],
            [-29, -2.06, 18.0],
            [-15, -2.06, 18.0],
            [-1, -2.06, 18.0],
            [13, -2.06, 18.0],
            [27, -2.06, 18.0],
            [41, -2.06, 18.0],
            [55, -2.06, 18.0],
            [69, -2.06, 18.0],
          ],
          wild: 0.714,
          transit: [
            [-115, 1, -33],
            [-106, 1, 8],
            [-96, 1, 35],
          ],
          shop: [
            [-51.512, 1, -12.81],
            [-83.01, 1, 2],
            [-0.889, 1, 2.337],
          ],
        },
        roofs: [
          [-52.585, -15.74, 5.874, 9.935, 0],
          [-99.2285, -4.50271, 8.206, 12.31058, 0],
          [-92.0425, -4.4427, 6.356, 12.43059, 0],
          [-85.772, -4.39035, 6.375, 12.53531, 0],
          [-80.4515, -4.34592, 4.456, 12.62416, 0],
          [-75.254, -4.30252, 6.129, 12.71096, 0],
          [-68.9255, -4.24968, 6.718, 12.81664, 0],
          [-62.562, -3.98454, 6.199, 12.49891, 0],
          [-57.9685, -3.94619, 3.178, 12.57563, 0],
          [-54.262, -3.91524, 4.425, 12.63752, 0],
          [-47.105, -3.68548, 5.329, 12.41705, 0],
          [-42.5895, -3.64777, 3.892, 12.49246, 0],
          [-37.1975, -3.60275, 7.082, 12.5825, 0],
          [-31.081, -3.55168, 5.341, 12.68465, 0],
          [-26.5795, -3.28309, 3.852, 12.29782, 0],
          [-22.0815, -3.24553, 5.334, 12.37294, 0],
          [-15.7015, -3.19226, 4.058, 12.47948, 0],
          [-11.0695, -3.15358, 5.396, 12.55684, 0],
          [-4.23, -3.09647, 8.473, 12.67106, 0],
          [2.2955, -3.04198, 4.768, 12.78003, 0],
          [6.6255, -3.00583, 4.082, 12.85235, 0],
          [15.7, -1.26156, 6.495, 9.66689, 0],
          [-99.863, -17.44742, 5.474, 11.96285, 0],
          [-94.389, -18.68598, 5.474, 14.43996, 0],
          [-88.915, -18.66502, 5.474, 14.39804, 0],
          [-83.441, -17.35288, 5.474, 11.77377, 0],
          [-77.967, -17.46014, 5.474, 11.98828, 0],
          [-72.493, -17.7723, 5.474, 12.61259, 0],
          [-67.019, -17.84843, 5.474, 12.76486, 0],
          [-61.545, -17.3417, 5.474, 11.75141, 0],
          [-33.51733, -17.93415, 6.12933, 12.93629, 0],
          [-27.388, -18.69417, 6.12933, 14.45633, 0],
          [-21.25867, -18.66642, 6.12933, 14.40085, 0],
        ],
      },
      higashi: {
        wood: [[-29.945, 35.163, 4.317, 4.238, 0]],
        sounds: {
          tree: [
            [-1.42, 4.65, 49.044],
            [3.487, 6, -88.64],
            [-18.47, 4.916, 55.1],
            [-29.286, 3.157, 28.226],
            [-38.49, 6.16, 44.153],
          ],
          shop: [
            [4.26, 1.32, 41.484],
            [-4.473, 1.74, 16.461],
            [-2.161, 1.921, 61.003],
            [-29.549, 1.261, 39.962],
            [4.53, 1.61, -8.95],
            [-5.4, 2.07, -47.19],
          ],
          wild: 0.514,
        },
        roofs: [
          [-2.861, 46.3275, 0.881, 12.572, 0],
          [-2.861, 36.964, 0.881, 6.153, 0],
          [-2.861, 30.452, 0.881, 6.869, 0],
          [-2.861, 23.317, 0.881, 7.399, 0],
          [-2.861, 15.9435, 0.881, 7.346, 0],
          [-2.861, 8.019, 0.881, 8.501, 0],
          [-2.861, 0.8035, 0.881, 5.928, 0],
          [-2.861, -6.8775, 0.881, 9.432, 0],
          [-2.861, -18.1415, 0.881, 13.094, 0],
          [-2.861, -30.849, 0.881, 5.117, 0],
          [-2.861, -37.372, 0.881, 7.927, 0],
          [-2.861, -45.679, 0.881, 8.685, 0],
          [-2.861, -53.3215, 0.881, 6.598, 0],
          [-2.861, -59.4525, 0.881, 5.662, 0],
          [-2.861, -64.184, 0.881, 3.799, 0],
          [-2.861, -68.932, 0.881, 5.695, 0],
          [-2.861, -74.8475, 0.881, 6.134, 0],
          [2.861, 40.779, 0.881, 9.047, 0],
          [2.861, 32.5915, 0.881, 7.326, 0],
          [2.861, 25.37, 0.881, 7.115, 0],
          [2.861, 17.8165, 0.881, 7.99, 0],
          [2.861, 9.9625, 0.881, 7.716, 0],
          [2.861, 2.298, 0.881, 7.611, 0],
          [2.861, -7.7245, 0.881, 12.432, 0],
          [2.861, -16.6675, 0.881, 5.452, 0],
          [2.861, -22.179, 0.881, 5.569, 0],
          [2.861, -35.0085, 0.881, 13.978, 0],
          [2.861, -47.6585, 0.881, 11.32, 0],
          [2.861, -56.6755, 0.881, 6.712, 0],
          [2.861, -63.4365, 0.881, 6.808, 0],
          [2.861, -71.4005, 0.881, 9.118, 0],
          [2.861, -77.5135, 0.881, 3.106, 0],
          [-29.945, 35.695, 5.231, 11.24, 0],
          [0.812, 58.912, 7.728, 1.626, 0],
        ],
      },
      utatsu: {},
      library: {
        wood: [[0, 0, 75.5, 65.7, 0]],
        sounds: { wild: 0 },
        roofs: [[0, 0, 75.5, 65.7, 0]],
        interiors: [[-37.75, -0.14, -32.85, 37.75, 18.55, 32.85]],
      },
      aquarium: {
        sounds: { wild: 0.047 },
        roofs: [
          [30, 39, 30.39, 30.39, 0],
          [5.5, 1.5, 31, 39, 0],
          [-17.5, -6.5, 15.012, 23, 0],
          [-8, -43, 23.99, 22.19, 0],
          [34.22, -46.62, 11.28, 11.58, 0],
          [30, 19.805, 3.6, 7.61, 0],
          [30, 14.2, 3.6, 3.6, 0],
          [24.6, 14.2, 3.6, 7.2, 1.5708],
          [-8, -25, 3.6, 14, 0],
          [16, -29, 3.6, 22, 0],
          [-8, -54.93, 3.6, 1.86, 0],
          [-8, -57.66, 3.6, 3.6, 0],
          [1.9, -57.66, 3.6, 16.2, 1.5708],
          [47.86, -54.866, 3.6, 11.72, 1.5708],
          [55.52, -54.866, 3.6, 3.6, 0],
          [55.52, -48.538, 3.6, 9.056, 0],
          [55.52, -42.21, 3.6, 3.6, 0],
          [64.877, -42.21, 3.6, 15.114, 1.5708],
        ],
        interiors: [
          [14.805, -0.59, 23.805, 45.195, 7.32, 54.195],
          [-10.0, -0.536, -18.0, 21.0, 5.216, 21.0],
          [-25.006, -0.263, -18.0, -9.994, 5.211, 5.0],
          [-19.995, -0.527, -54.095, 3.995, 5.84, -31.905],
        ],
      },
      ice: {
        sounds: {
          shop: [
            [31, 1.4, -3],
            [25, 1.1, 7],
          ],
          wild: 0,
        },
        roofs: [[3, 0, 62, 27, 0]],
        interiors: [[-28.0, -0.14, -13.5, 34.0, 7.37, 13.5]],
      },
      yuzen: {
        wood: [[0, 0, 13.65, 15.857, 0]],
        sounds: { shop: [[0, 1.21, 7.6156]], wild: 0.041 },
        roofs: [[0, 0, 13.65, 15.857, 0]],
        interiors: [[-6.825, -0.128, -7.9285, 6.825, 3.283, 7.9285]],
      },
      gamers: {
        sounds: { shop: [[0, 2.11, 0.941]], wild: 0 },
        roofs: [[-1.053, 0, 41.183, 19.44, 0]],
        interiors: [[-21.6445, -0.14, -9.72, 19.5385, 3.533, 9.72]],
      },
      ootsuka: {
        wood: [[0, 0, 6.775, 11.28, 0]],
        sounds: {
          shop: [[0, 1.21, 5.40949]],
          wild: 0.041,
          tree: [[10, 3, 7.9265]],
          transit: [[24.154, 1, 7.7235]],
        },
        roofs: [
          [0, 0, 6.775, 11.28, 0],
          [0, 5.8905, 6.725, 0.684, 0],
        ],
        interiors: [[-3.3875, -0.128, -5.64, 3.3875, 2.808, 5.64]],
      },
      hirai: {
        wood: [[0, 0, 8.804, 12.417, 0]],
        sounds: {
          shop: [
            [-4, 1.6, 8.846],
            [3, 1.6, 8.846],
            [0, 1, -1],
          ],
          wild: 0.018,
        },
        roofs: [
          [0, 0, 8.804, 12.417, 0],
          [0, 8.846, 25, 5.332, 0],
        ],
        interiors: [
          [-4.402, -0.128, -6.2085, 4.402, 3.068, 6.2085],
          [-12.5, -0.14, 6.18, 12.5, 4.032, 11.512],
        ],
      },
      maki: {
        wood: [[0, 0, 7.276, 7.029, 0]],
        sounds: {
          shop: [
            [-4, 1.6, 6.152],
            [3, 1.6, 6.152],
            [0, 1, -1],
          ],
          wild: 0.018,
        },
        roofs: [
          [0, 0, 7.276, 7.029, 0],
          [0, 6.152, 25, 5.332, 0],
        ],
        interiors: [
          [-3.638, -0.128, -3.5145, 3.638, 3.385, 3.5145],
          [-12.5, -0.14, 3.486, 12.5, 5.621, 8.818],
        ],
      },
      nishi: {
        wood: [
          [-10.0605, -38.568, 14.197, 7.746, 0],
          [-9.261, 40.472, 12.598, 6.583, 0],
        ],
        sounds: {
          wild: 0.221,
          shop: [
            [-5, 1.4, 40.13],
            [-5, 1, -38.43],
          ],
          transit: [[0, 0, -61]],
        },
        roofs: [
          [-2.676, -45.3875, 0.819, 5.893, 0],
          [-2.676, -31.4165, 0.819, 6.557, 0],
          [-2.676, -25.5585, 0.819, 5.159, 0],
          [-2.676, -18.769, 0.819, 8.42, 0],
          [-2.676, -6.548, 0.819, 9.072, 0],
          [-2.676, 0.878, 0.819, 5.78, 0],
          [-2.676, 7.629, 0.819, 7.722, 0],
          [-2.676, 14.1565, 0.819, 5.333, 0],
          [-2.676, 20.6315, 0.819, 7.617, 0],
          [-2.676, 27.0195, 0.819, 5.159, 0],
          [-2.676, 33.3845, 0.819, 7.571, 0],
          [2.676, -39.1575, 0.819, 6.887, 0],
          [2.676, -31.411, 0.819, 8.606, 0],
          [2.676, -22.125, 0.819, 9.966, 0],
          [2.676, -14.167, 0.819, 5.95, 0],
          [2.676, -8.339, 0.819, 5.706, 0],
          [2.676, -2.962, 0.819, 5.048, 0],
          [2.676, 1.724, 0.819, 4.324, 0],
          [2.676, 6.5685, 0.819, 5.365, 0],
          [2.676, 12.4275, 0.819, 6.353, 0],
          [2.676, 19.2555, 0.819, 7.303, 0],
          [2.676, 25.374, 0.819, 4.934, 0],
          [2.676, 33.296, 0.819, 10.91, 0],
          [2.676, 42.7415, 0.819, 7.981, 0],
          [-10.0605, -38.568, 14.197, 7.746, 0],
          [-2.709, -38.568, 0.742, 7.746, 0],
          [-9.261, 40.472, 12.598, 6.583, 0],
          [-2.709, 40.472, 0.742, 6.583, 0],
        ],
        interiors: [
          [-17.159, -0.14, -42.441, -2.962, 2.957, -34.695],
          [-15.56, -0.14, 37.1805, -2.962, 2.957, 43.7635],
        ],
      },
      ritsuka: {
        wood: [[0, 0, 6.901, 10.381, 0]],
        sounds: {
          shop: [[0, 1.21, 4.97617]],
          wild: 0.041,
          tree: [[10, 3, 7.546]],
          transit: [[24.104, 1, 7.274]],
        },
        roofs: [
          [0, 0, 6.901, 10.381, 0],
          [0, 5.441, 6.851, 0.684, 0],
        ],
        interiors: [[-3.4505, -0.128, -5.1905, 3.4505, 2.943, 5.1905]],
      },
      chaya: {
        wood: [[0, 0, 12.111, 11.984, 0]],
        sounds: { shop: [[0, 1.21, 5.74881]], wild: 0.041 },
        roofs: [[0, 0, 12.111, 11.984, 0]],
        interiors: [[-6.0555, -0.128, -5.992, 6.0555, 3.199, 5.992]],
      },
      koya: {
        wood: [[0, 0, 7.89, 12.297, 0]],
        sounds: {
          shop: [[0, 1.21, 5.89968]],
          wild: 0.113,
          tree: [[10, 3, 8.6465]],
          transit: [[23.132, 1, 8.232]],
        },
        roofs: [
          [0, 0, 7.89, 12.297, 0],
          [0, 6.399, 7.84, 0.684, 0],
        ],
        interiors: [[-3.945, -0.128, -6.1485, 3.945, 2.94, 6.1485]],
      },
      katani: {
        wood: [[0, 0, 9.061, 13.789, 0]],
        sounds: {
          shop: [[0, 1.21, 6.61882]],
          wild: 0.113,
          tree: [[10, 3, 9.777]],
          transit: [[25.161, 1, 8.978]],
        },
        roofs: [
          [0, 0, 9.061, 13.789, 0],
          [0, 7.145, 9.011, 0.684, 0],
        ],
        interiors: [[-4.5305, -0.128, -6.8945, 4.5305, 3.168, 6.8945]],
      },
      gyokusen: {
        sounds: {
          wild: 0.258,
          tree: [
            [16, 2, -9],
            [3, 1, -33],
            [-6, 2, 19],
          ],
          water: [[16, 1, -32]],
        },
        roofs: [[-21.676, -6.021, 3.73, 20.626, 0]],
      },
      ishikawa: {
        sounds: {
          wild: 0.187,
          tree: [
            [-8, 3, 28],
            [8, 4, 18],
          ],
        },
        roofs: [
          [0, 0, 6.881, 5.341, 0],
          [11.642, -13.61, 7.282, 11.64, 0],
        ],
      },
      oyama: {
        sounds: {
          wild: 0.241,
          tree: [
            [-7, 2, -11],
            [17, 3, -23],
            [33, 1, -54],
          ],
        },
        roofs: [
          [0, 0, 12.941, 8.36, 0],
          [0.0, -47.0, 24.22, 6.93, 0],
          [8.12, -14.74, 6.311, 4.832, 0],
        ],
      },
      meiji: {
        sounds: {
          wild: 0.234,
          tree: [
            [-3, 4, 2],
            [16, 3, -3],
          ],
        },
      },
      yaoyorozu: {
        wood: [[0, 0, 9.68, 13.04, 0]],
        sounds: { wild: 0.023, shop: [[0, 1.51, 2.066]], tree: [[10, 3, 11.436]], transit: [[36, 1, 8.632]] },
        roofs: [
          [0, 0, 9.68, 13.04, 0],
          [0, 6.799, 9.68, 0.684, 0],
        ],
        interiors: [[-4.84, -0.14, -6.52, 4.84, 5.926, 6.52]],
      },
      fushin: {
        wood: [[0, 0, 6.683, 9.933, 0]],
        sounds: {
          shop: [[0, 1.21, 4.76023]],
          wild: 0.041,
          tree: [[10, 3, 7.591]],
          transit: [[22.773, 1, 7.05]],
        },
        roofs: [
          [0, 0, 6.683, 9.933, 0],
          [0, 5.217, 6.633, 0.684, 0],
        ],
        interiors: [[-3.3415, -0.128, -4.9665, 3.3415, 3.058, 4.9665]],
      },
      nagamachi: {
        sounds: {
          wild: 0.331,
          tree: [
            [6, 2, -7],
            [-3, 2, 12],
          ],
          water: [
            [1, -1, 0],
            [10, -1, 20],
          ],
        },
      },
      tatemachi: {
        sounds: { wild: 0.07 },
        roofs: [
          [-4.04776, -262.5, 1.942, 6.982, 0],
          [-4.06357, -254.5, 1.942, 8.982, 0],
          [-4.01426, -246.5, 1.942, 6.982, 0],
          [-4.02068, -239.0, 1.942, 7.982, 0],
          [-4.10878, -232.0, 1.942, 5.982, 0],
          [-4.13817, -226.5, 1.942, 4.982, 0],
          [-4.07078, -216.0, 1.942, 15.982, 0],
          [-4.14119, -200.5, 1.942, 14.982, 0],
          [-4.10643, -189.3, 1.942, 7.382, 0],
          [-4.02382, -181.85, 1.942, 7.482, 0],
          [-4.13063, -175.2, 1.942, 5.782, 0],
          [-4.14146, -161.45, 1.942, 8.882, 0],
          [-4.03276, -154.5, 1.942, 4.982, 0],
          [-4.12237, -150.15, 1.942, 3.682, 0],
          [-4.00196, -145.0, 1.942, 6.582, 0],
          [-4.02902, -138.85, 1.942, 5.682, 0],
          [-4.06639, -133.2, 1.942, 5.582, 0],
          [-4.13704, -125.85, 1.942, 9.082, 0],
          [-4.03371, -118.75, 1.942, 5.082, 0],
          [-4.01217, -113.4, 1.942, 5.582, 0],
          [-4.11044, -107.5, 1.942, 6.182, 0],
          [-4.10171, -95.6, 1.942, 5.382, 0],
          [-4.10293, -89.6, 1.942, 6.582, 0],
          [-4.00734, -83.5, 1.942, 5.582, 0],
          [-4.10468, -75.09, 1.942, 11.202, 0],
          [-4.06176, -63.45, 1.942, 12.042, 0],
          [-4.07515, -50.846, 1.942, 13.13, 0],
          [-4.00239, -41.436, 1.942, 5.654, 0],
          [-4.02445, -35.5, 1.942, 6.182, 0],
          [-4.13404, -28.85, 1.942, 7.082, 0],
          [-4.05833, -17.365, 1.942, 5.812, 0],
          [-4.05571, -12.115, 1.942, 4.652, 0],
          [-4.10766, -7.35, 1.942, 4.842, 0],
          [-4.1183, -2.675, 1.942, 4.472, 0],
          [-4.1117, 2.6015, 1.942, 6.045, 0],
          [-4.07743, 8.6315, 1.942, 5.979, 0],
          [-4.11114, 15.375, 1.942, 7.472, 0],
          [-4.02454, 23.29, 1.942, 8.322, 0],
          [-4.12929, 31.0905, 1.942, 7.243, 0],
          [-4.00545, 37.7795, 1.942, 6.099, 0],
          [-4.11397, 49.3005, 1.942, 7.861, 0],
          [-4.13698, 56.3255, 1.942, 6.153, 0],
          [-4.07428, 63.8155, 1.942, 8.791, 0],
          [-4.0148, 71.93, 1.942, 7.402, 0],
          [-4.00557, 79.425, 1.942, 7.552, 0],
          [-4.06359, 86.262, 1.942, 6.086, 0],
          [-4.01032, 99.36, 1.942, 5.182, 0],
          [-4.13191, 105.9335, 1.942, 7.929, 0],
          [-4.06851, 112.6635, 1.942, 5.495, 0],
          [-4.06152, 120.998, 1.942, 11.138, 0],
          [-4.02117, 130.738, 1.942, 8.306, 0],
          [-4.01095, 139.589, 1.942, 9.36, 0],
          [-4.11087, 152.007, 1.942, 6.492, 0],
          [-4.06096, 157.8475, 1.942, 5.153, 0],
          [-4.05393, 162.6465, 1.942, 4.409, 0],
          [4.07726, -263.34, 1.942, 5.302, 0],
          [4.1192, -256.4995, 1.942, 8.343, 0],
          [4.08401, -247.351, 1.942, 9.918, 0],
          [4.04868, -240.6655, 1.942, 3.417, 0],
          [4.03051, -234.657, 1.942, 8.564, 0],
          [4.09452, -226.973, 1.942, 6.768, 0],
          [4.0683, -220.2335, 1.942, 6.675, 0],
          [4.08083, -213.599, 1.942, 6.558, 0],
          [4.12056, -204.208, 1.942, 12.188, 0],
          [4.097, -193.3155, 1.942, 9.561, 0],
          [4.00442, -183.8145, 1.942, 9.405, 0],
          [4.11719, -175.7015, 1.942, 6.785, 0],
          [4.05867, -159.35, 1.942, 13.082, 0],
          [4.08678, -147.7, 1.942, 10.182, 0],
          [4.12152, -138.25, 1.942, 8.682, 0],
          [4.02851, -129.45, 1.942, 8.882, 0],
          [4.10225, -122.15, 1.942, 5.682, 0],
          [4.0102, -117.285, 1.942, 4.012, 0],
          [4.01673, -112.285, 1.942, 5.952, 0],
          [4.0733, -106.85, 1.942, 4.882, 0],
          [4.07665, -94.55, 1.942, 7.482, 0],
          [4.09915, -86.85, 1.942, 7.882, 0],
          [4.13091, -80.0, 1.942, 5.782, 0],
          [4.00911, -73.2, 1.942, 7.782, 0],
          [4.07916, -66.595, 1.942, 5.392, 0],
          [4.12676, -56.131, 1.942, 4.844, 0],
          [4.13316, -50.4, 1.942, 6.582, 0],
          [4.09692, -43.08, 1.942, 8.022, 0],
          [4.05208, -33.6, 1.942, 10.902, 0],
          [4.05204, -25.32, 1.942, 5.622, 0],
          [4.11441, -18.7, 1.942, 7.582, 0],
          [4.00702, -11.1, 1.942, 7.582, 0],
          [4.05513, -4.35, 1.942, 5.882, 0],
          [4.14116, 11.25, 1.942, 25.282, 0],
          [4.08863, 27.355, 1.942, 6.892, 0],
          [4.0047, 35.805, 1.942, 9.972, 0],
          [4.10745, 48.1005, 1.942, 5.503, 0],
          [4.08475, 53.5805, 1.942, 5.421, 0],
          [4.14115, 61.1, 1.942, 9.582, 0],
          [4.07647, 69.825, 1.942, 7.832, 0],
          [4.12193, 76.935, 1.942, 6.352, 0],
          [4.09477, 84.87, 1.942, 9.482, 0],
          [4.03103, 101.0915, 1.942, 8.733, 0],
          [4.05837, 109.937, 1.942, 8.922, 0],
          [4.09385, 120.6115, 1.942, 12.391, 0],
          [4.11657, 133.386, 1.942, 13.122, 0],
          [4.07007, 144.91, 1.942, 9.89, 0],
          [4.12706, 153.417, 1.942, 7.088, 0],
          [4.11531, 160.7775, 1.942, 7.597, 0],
        ],
        interiors: [
          [-14.87, 0.09, -266, -4.721, 3.691, 165],
          [4.721, 0.09, -266, 14.88, 3.691, 165],
          [4.333, 3.115, -252.319, 5.5, 4.584, -242.383],
        ],
      },
      apina: {
        sounds: {
          wild: 0.034,
          transit: [
            [-15.53, 1, -12.721],
            [10, 1, -25],
          ],
          shop: [[-12, 1, 9.19]],
        },
        roofs: [
          [0, 8.51, 29, 9.176, 0],
          [0, 1.884, 28.8, 4.45, 0],
        ],
        interiors: [
          [-14.5, -0.14, 3.922, 14.5, 4.291, 13.098],
          [-14.4, -0.14, -0.341, 14.4, 3.89, 4.109],
        ],
      },
      yunokuni: {
        wood: [
          [0, -17.098, 4.214, 5.148, 0],
          [0, -24.668, 12.476, 10.67, 0],
        ],
        sounds: { wild: 0.08, tree: [[0, 1, -37]], shop: [[-5, 1.42, -9.46]] },
        roofs: [
          [0, 0, 20.53, 29.35, 0],
          [0, -17.098, 4.214, 5.148, 0],
          [0, -24.668, 12.476, 10.67, 0],
          [1.846, -32.956, 3.201, 4.294, 0],
        ],
        interiors: [
          [-10.265, -0.14, -14.675, 10.265, 12.38, 14.675],
          [-2.107, -0.14, -19.672, 2.107, 3.046, -14.524],
          [-6.238, -0.14, -30.003, 6.238, 3.111, -19.333],
        ],
      },
      teraoka: {
        wood: [[0, 0, 5.301, 11.11, 0]],
        sounds: {
          shop: [[0, 1.21, 5.32755]],
          wild: 0.041,
          tree: [[10, 3, 8.1515]],
          transit: [[24.17, 1, 7.6385]],
        },
        roofs: [
          [0, 0, 5.301, 11.11, 0],
          [0, 5.8055, 5.251, 0.684, 0],
        ],
        interiors: [[-2.6505, -0.128, -5.555, 2.6505, 2.873, 5.555]],
      },
      hakuro: {
        wood: [[0, 0, 7.663, 9.167, 0]],
        sounds: { shop: [[0, 1.21, 4.39102]], wild: 0.113, tree: [[0, 3, -6.575]] },
        roofs: [[0, 0, 7.663, 9.167, 0]],
        interiors: [[-3.8315, -0.128, -4.5835, 3.8315, 2.782, 4.5835]],
      },
      kurumi: {
        wood: [[0, 0, 7.308, 10.926, 0]],
        sounds: {
          shop: [[0, 1.21, 5.23886]],
          wild: 0.041,
          tree: [[10, 3, 7.506]],
          transit: [[21.743, 1, 7.5465]],
        },
        roofs: [
          [0, 0, 7.308, 10.926, 0],
          [0, 5.7135, 7.258, 0.684, 0],
        ],
        interiors: [[-3.654, -0.128, -5.463, 3.654, 2.998, 5.463]],
      },
      toan: {
        wood: [[0, 0, 8.116, 9.272, 0]],
        sounds: {
          shop: [[0, 1.21, 4.44163]],
          wild: 0.113,
          tree: [[10, 3, 7.5545]],
          transit: [[24.11, 1, 6.7195]],
        },
        roofs: [
          [0, 0, 8.116, 9.272, 0],
          [0, 4.8865, 8.066, 0.684, 0],
        ],
        interiors: [[-4.058, -0.128, -4.636, 4.058, 3.541, 4.636]],
      },
      ohno: { sounds: { wild: 0.073 }, roofs: [[166.0, 5.0, 26.59, 12.732, 0.345]] },
      karakuri: {
        wood: [
          [17.27, 38.37, 18.477, 12.401, 0],
          [14.819, 63.131, 9.291, 31.3, 0],
        ],
        sounds: { wild: 0.101 },
        roofs: [
          [0, -10.0, 19.22643, 1.081, 0],
          [0, -9.0, 23.36697, 1.081, 0],
          [0, -8.0, 26.21816, 1.081, 0],
          [0, -7.0, 28.30466, 1.081, 0],
          [0, -6.0, 29.8585, 1.081, 0],
          [0, -5.0, 31.00793, 1.081, 0],
          [0, -4.0, 31.83437, 1.081, 0],
          [0, -3.0, 32.39556, 1.081, 0],
          [0, -2.0, 32.73742, 1.081, 0],
          [0, -1.0, 32.90228, 1.081, 0],
          [0, 0.0, 32.94, 1.081, 0],
          [0, 1.0, 32.90228, 1.081, 0],
          [0, 2.0, 32.73742, 1.081, 0],
          [0, 3.0, 32.39556, 1.081, 0],
          [0, 4.0, 31.83437, 1.081, 0],
          [0, 5.0, 31.00793, 1.081, 0],
          [0, 6.0, 29.8585, 1.081, 0],
          [0, 7.0, 28.30466, 1.081, 0],
          [0, 8.0, 26.21816, 1.081, 0],
          [0, 9.0, 23.36697, 1.081, 0],
          [0, 10.0, 19.22643, 1.081, 0],
          [18.676, 0.0, 3.586, 3.586, 0],
          [19.306, 26.512, 3.586, 3.586, 0],
          [16.338, 0.0, 6.035, 3.415, 0.0],
          [19.5575, 5.1165, 11.74276, 3.415, -1.40019],
          [21.205, 16.8305, 14.64264, 3.415, -1.45521],
          [21.81, 24.1855, 2.90784, 3.415, -1.78022],
          [20.4775, 25.7275, 4.17882, 3.415, -2.55152],
          [19.306, 29.579, 7.493, 3.415, -1.5708],
          [-18.875, 0.0, 3.758, 3.758, 0],
          [12.262, 30.782, 3.758, 3.758, 0],
          [-16.4375, 0.0, 6.234, 3.587, 3.14159],
          [-18.8535, 2.0065, 5.37223, 3.587, -1.56008],
          [-18.253, 5.337, 4.24913, 3.587, -1.15854],
          [-16.1065, 8.621, 6.37842, 3.587, -0.89621],
          [-11.3365, 12.8315, 9.18735, 3.587, -0.61256],
          [-5.8765, 17.0045, 7.28937, 3.587, -0.70543],
          [-1.9435, 21.1385, 6.90807, 3.587, -0.92243],
          [0.6715, 24.5215, 4.36238, 3.587, -0.89486],
          [3.1625, 26.0335, 4.53585, 3.587, -0.21604],
          [6.774, 27.351, 5.91888, 3.587, -0.44285],
          [10.548, 29.555, 5.57484, 3.587, -0.6213],
          [12.262, 31.7645, 3.324, 3.587, -1.5708],
          [17.27, 38.34, 18.322, 12.601, 0],
          [19.285, 45.327, 5.582, 1.951, 0],
          [13.003, 64.167, 6.241, 30.817, 0],
          [17.258, 59.131, 5.686, 11.418, 0],
          [20.438, 51.214, 2.547, 8.561, 0],
        ],
        interiors: [
          [-16.279, -0.116, -10.991, 16.279, 8.948, 10.991],
          [7.865, -0.116, 31.841, 26.539, 3.899, 44.747],
          [9.88, -0.116, 48.922, 20.101, 3.998, 79.398],
          [14.0, -0.116, -1.671, 22.479, 3.041, 11.679],
          [17.386, -0.116, 11.442, 23.869, 3.041, 32.321],
          [-20.675, -0.116, -1.779, -8.377, 3.041, 17.276],
          [-11.284, -0.116, 11.917, 3.533, 3.041, 26.576],
          [-2.945, -0.116, 22.527, 14.159, 3.041, 32.915],
        ],
      },
      moromi: {
        wood: [[0, 0, 9.911, 12.473, 0]],
        sounds: { shop: [[0, 1.21, 5.98451]], wild: 0.041 },
        roofs: [[0, 0, 9.911, 12.473, 0]],
        interiors: [[-4.9555, -0.14, -6.2365, 4.9555, 6.37, 6.2365]],
      },
      oshizushi: {
        wood: [[0, 0, 9.131, 8.399, 0]],
        sounds: { shop: [[0, 1.21, 4.02084]], wild: 0.041 },
        roofs: [[0, 0, 9.131, 8.399, 0]],
        interiors: [[-4.5655, -0.128, -4.1995, 4.5655, 2.914, 4.1995]],
      },
      yanagi: {
        wood: [[0, 0, 8.964, 9.28, 0]],
        sounds: { shop: [[0, 1.21, 4.44549]], wild: 0.041, tree: [[0, 2, -7.8555]] },
        roofs: [[0, 0, 8.964, 9.28, 0]],
        interiors: [[-4.482, -0.128, -4.64, 4.482, 2.865, 4.64]],
      },
      akaneya: {
        wood: [[0, 0, 6.388, 14.469, 0]],
        sounds: {
          shop: [[0, 1.21, 6.94658]],
          wild: 0.113,
          tree: [[10, 3, 9.6165]],
          transit: [[22.692, 1, 9.318]],
        },
        roofs: [
          [0, 0, 6.388, 14.469, 0],
          [0, 7.485, 6.338, 0.684, 0],
        ],
        interiors: [[-3.194, -0.128, -7.2345, 3.194, 2.786, 7.2345]],
      },
      murakami: {
        wood: [[0, 0, 9.677, 11.518, 0]],
        sounds: {
          shop: [[0, 1.21, 5.5242]],
          wild: 0.041,
          tree: [[10, 3, 8.409]],
          transit: [[24.621, 1, 7.8425]],
        },
        roofs: [
          [0, 0, 9.677, 11.518, 0],
          [0, 6.0095, 9.627, 0.684, 0],
        ],
        interiors: [[-4.8385, -0.128, -5.759, 4.8385, 3.244, 5.759]],
      },
      hamazuru: {
        wood: [[0, 0, 11.097, 13.797, 0]],
        sounds: { shop: [[0, 1.21, 6.62268]], wild: 0.041 },
        roofs: [[0, 0, 11.097, 13.797, 0]],
        interiors: [[-5.5485, -0.128, -6.8985, 5.5485, 3.024, 6.8985]],
      },
      masuho: {
        wood: [
          [-3.61, -31.5, 16.81, 2.29, 0],
          [-3.61, 92.0, 16.81, 2.29, 0],
          [49.33722, 64.88258, 20.657, 20.999, 1.1878],
          [38.77118, 67.72709, 7.483, 7.92, 1.1878],
          [62.45365, 55.28379, 6.989, 10.911, 1.1878],
        ],
        sounds: {
          wild: 0.029,
          water: [
            [-60, -13.03, -270],
            [-60, -13.03, -241],
            [-60, -13.03, -212],
            [-60, -13.03, -183],
            [-60, -13.03, -154],
            [-60, -13.03, -125],
            [-60, -13.03, -96],
            [-60, -13.03, -67],
            [-60, -13.03, -38],
            [-60, -13.03, -9],
            [-60, -13.03, 20],
            [-60, -13.03, 49],
            [-60, -13.03, 78],
            [-60, -13.03, 107],
            [-60, -13.03, 136],
            [-60, -13.03, 165],
            [-21, -1, -284],
            [-21, -1, -251],
            [-21, -1, -218],
            [-21, -1, -185],
            [-21, -1, -152],
            [-21, -1, -119],
            [-21, -1, -86],
            [-21, -1, -53],
            [-21, -1, -20],
            [-21, -1, 13],
            [-21, -1, 46],
            [-21, -1, 79],
            [-21, -1, 112],
            [-21, -1, 145],
          ],
          tree: [
            [8, 1, -264],
            [8, 1, -213],
            [8, 1, -162],
            [8, 1, -111],
            [8, 1, -60],
            [8, 1, -9],
            [8, 1, 42],
            [8, 1, 93],
            [8, 1, 144],
          ],
        },
        roofs: [
          [49.33722, 64.88258, 21.076, 21.399, 1.1878],
          [38.77118, 67.72709, 7.902, 8.32, 1.1878],
          [62.45365, 55.28379, 7.408, 11.311, 1.1878],
          [61.69966, 68.00738, 10.603, 4.67, 1.1878],
          [57.567, 75.74941, 7.968, 2.79, 1.1878],
          [63.15617, 61.228, 4.086, 2.305, 1.1878],
        ],
        interiors: [
          [33.63788, -7.386, 62.7098, 38.06187, -1.653, 71.51808],
          [37.93787, -7.386, 53.88901, 42.48186, -1.653, 73.29888],
          [42.35786, -7.386, 51.31169, 46.90185, -1.653, 75.07967],
          [46.77785, -7.386, 52.67412, 51.32184, -1.653, 76.86047],
          [51.19784, -7.386, 54.45491, 55.74183, -1.653, 78.45447],
          [55.61783, -7.386, 49.93673, 60.16182, -1.653, 77.30372],
          [60.03782, -7.386, 50.50098, 64.58181, -1.653, 66.33316],
          [64.45781, -7.386, 52.28177, 68.8818, -1.653, 60.63185],
        ],
      },
      nazoya: {
        wood: [[0, 0, 9.684, 15.755, 0]],
        sounds: { shop: [[0, 1.21, 7.56644]], wild: 0.041, tree: [[10, 3, 13.13]], transit: [[25, 1, 9.961]] },
        roofs: [[0, 0, 9.684, 15.755, 0]],
        interiors: [[-4.842, -0.128, -7.8775, 4.842, 3.093, 7.8775]],
      },
      hachiban: {
        wood: [[0, 0, 10.817, 13.884, 0]],
        sounds: { shop: [[0, 1.21, 6.66461]], wild: 0.041 },
        roofs: [[0, 0, 10.817, 13.884, 0]],
        interiors: [[-5.4085, -0.128, -6.942, 5.4085, 3.138, 6.942]],
      },
      saigawa: {
        sounds: { wild: 0.07 },
        roofs: [
          [87.225, -13.08553, 57.24394, 4.013, 0.0573],
          [140.7615, -16.15632, 41.99191, 4.013, 0.0573],
          [87.225, 5.01847, 57.24394, 4.013, 0.0573],
          [140.7615, 1.94768, 41.99191, 4.013, 0.0573],
        ],
        lowRoofs: [
          [0, 0, 62.308, 21.669, 0, 2.84],
          [-15.577, -11.183, 13.52, 0.745, 0, 2.84],
          [-15.577, 11.183, 13.52, 0.745, 0, 2.84],
          [15.577, -11.183, 13.52, 0.745, 0, 2.84],
          [15.577, 11.183, 13.52, 0.745, 0, 2.84],
        ],
      },
      myoryuji: {
        wood: [
          [0, 10.105, 5.14, 6.576, 0],
          [0, 0, 16.911, 14.89, 0],
        ],
        sounds: {
          wild: 0.116,
          tree: [
            [-6.54, 4, 18.26],
            [8.69, 5, 13.88],
          ],
        },
        roofs: [
          [-10.21, 17.776, 6.54, 11.926, 0],
          [0.0, 8.719, 16.94, 6.93, 0],
          [0, 9.291, 5.814, 5.55, 0],
          [0, 0, 16.911, 14.89, 0],
        ],
        interiors: [[-8.4555, 0.493, -7.445, 8.4555, 7.139, 7.445]],
      },
      tedori: {
        sounds: {
          wild: 0.072,
          tree: [
            [-61, 2, -18],
            [16, 1, -41],
          ],
          water: [[-46, 1, -92]],
        },
        roofs: [
          [-51.315, -70, 4.784, 13.72, 0],
          [-16, -49, 10.465, 7.573, 0],
          [-20.357, -49, 1.619, 7.373, 0],
          [-69.961, -15, 9.114, 15.415, 0],
          [-64.694, -15, 1.681, 14.976, 0],
          [-69.961, 3.5, 9.114, 15.415, 0],
          [-64.694, 3.5, 1.681, 14.976, 0],
          [-20.872, -0.783, 33.416, 1.559, 0],
          [6.056, -35.714, 20.412, 1.559, 0],
          [-20.872, 11.673, 33.409, 23.343, 0],
          [6.056, -12.975, 20.409, 43.912, 0],
          [-42.366, -35.477, 23.694, 6.013, 0],
          [-42.348, -35.513, 23.629, 5.994, 0],
          [35.362, -42.364, 5.489, 23.816, 0],
          [24.089, -69.908, 16.921, 7.997, -0.12],
          [-57.699, -93.727, 2.838, 13.984, 0],
          [-33.347, -93.727, 2.838, 13.984, 0],
          [-38.821, 11.688, 2.27, 23.107, 0],
        ],
        interiors: [
          [-53.707, -0.14, -76.86, -48.923, 4.14, -63.14],
          [-21.1665, -0.14, -52.6865, -19.5475, 2.657, -45.3135],
          [-74.518, -0.14, -22.7075, -65.404, 4.323, -7.2925],
          [-74.518, -0.14, -4.2075, -65.404, 4.323, 11.2075],
          [-37.5765, -0.14, 0.0015, -4.1675, 3.416, 23.3445],
          [-4.1485, -0.14, -34.931, 16.2605, 3.416, 8.981],
          [-54.213, 3.92, -38.4835, -30.519, 7.27, -32.4705],
        ],
      },
      kanazawaya: {
        wood: [[0, 0, 8.412, 9.378, 0]],
        sounds: { shop: [[0, 1.21, 4.49272]], wild: 0.041 },
        roofs: [[0, 0, 8.412, 9.378, 0]],
        interiors: [[-4.206, -0.128, -4.689, 4.206, 3.108, 4.689]],
      },
      ukeian: {
        wood: [[0, 0, 6.479, 8.41, 0]],
        sounds: {
          shop: [[0, 1.21, 4.02615]],
          wild: 0.041,
          tree: [[10, 3, 6.492]],
          transit: [[28.635, 1, 6.2885]],
        },
        roofs: [
          [0, 0, 6.479, 8.41, 0],
          [0, 4.4555, 6.429, 0.684, 0],
        ],
        interiors: [[-3.2395, -0.128, -4.205, 3.2395, 3.071, 4.205]],
      },
    };
    function boxes(data, level = 0) {
      const gates = data.map(([x, z, w, h, a = 0, y]) => [x, z, w * 0.5, h * 0.5, Math.cos(a), Math.sin(a), y]);
      const bins = gates.length > 24 ? new Map() : null;
      if (bins)
        for (const gate of gates) {
          const [u, v, w, h, c, s] = gate;
          const dx = Math.abs(c * w) + Math.abs(s * h),
            dz = Math.abs(c * h) + Math.abs(s * w);
          for (let i = Math.floor((u - dx) / 4); i <= Math.floor((u + dx) / 4); i++)
            for (let j = Math.floor((v - dz) / 4); j <= Math.floor((v + dz) / 4); j++) {
              const key = i * 65536 + j;
              if (!bins.has(key)) bins.set(key, []);
              bins.get(key).push(gate);
            }
        }
      return (x, z, feet) => {
        const all = bins ? bins.get(Math.floor(x / 4) * 65536 + Math.floor(z / 4)) : gates;
        if (!all) return false;
        for (let i = 0; i < all.length; i++) {
          const g = all[i],
            dx = x - g[0],
            dz = z - g[1];
          if ((level < 0 && !(feet < g[6])) || (level > 0 && !(feet >= g[6]))) continue;
          if (Math.abs(g[4] * dx - g[5] * dz) < g[2] && Math.abs(g[5] * dx + g[4] * dz) < g[3]) return true;
        }
        return false;
      };
    }
    // Boundaries and heights follow the walk, in metres. Room tone and footsteps
    // share the same listener but not the same volume control.
    const ramp = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
    const tiled = new Set(["hirai", "maki", "yuzen", "teraoka", "murakami", "hachiban", "ootsuka"]);
    const teahouses = [
      [-32.435, -0.22, 30.4, -27.455, 2.74, 40.84],
      [-2.9, -0.22, 58.74, 4.56, 2.74, 74.8],
    ];

    function soundMap(id, meta, wood, covered) {
      const rooms = id === "higashi" ? teahouses : (meta.interiors ?? []);
      const shops = [];
      // The two market shops sit in a covered street, one above a different
      // stretch of the ground floor. Use their own rotated bounds, not the
      // broad light volumes which span several floors of the arcade.
      for (const [name, [x, y, z, a]] of Object.entries(meta.shopOrigins ?? {})) {
        const b = meta.wood?.find((b) => Math.hypot(b[0] - x, b[1] - z) < 0.01);
        if (b)
          shops.push([x, y, z, Math.cos(a), Math.sin(a), b[2] / 2, b[3] / 2, name === "hirai" ? 3.055 : 3.37]);
      }
      const arcade = id === "omicho";
      function roomAt(x, y, z) {
        let room = 0,
          hall = 0;
        if (arcade) {
          hall = covered(x, z, y - 1.47) ? 0.8 : 0;
          for (const [ox, oy, oz, c, s, w, d, h] of shops) {
            const u = x - ox,
              v = z - oz;
            const gap = Math.min(w - Math.abs(c * u - s * v), d - Math.abs(s * u + c * v), y - oy, oy + h - y);
            room = Math.max(room, ramp((gap + 0.37) / 1.53));
          }
          hall *= 1 - room * 0.93;
        } else {
          for (const [x0, y0, z0, x1, y1, z1] of rooms) {
            const gap = Math.min(x - x0, x1 - x, z - z0, z1 - z, y - y0, y1 - y);
            const weight = ramp((gap + 0.35) / 1.47);
            if (y1 - y0 > 4.07 || Math.min(x1 - x0, z1 - z0) > 15) hall = Math.max(hall, weight);
            else room = Math.max(room, weight);
          }
          if (id === "station" && covered(x, z, y - 1.47)) hall = 0.72;
          hall *= 1 - room;
        }
        return { room, hall };
      }
      function surface(x, z, y = 1.5) {
        if (id === "masuho" && x < -59.4) return 227;
        if (id === "kenrokuen") return Math.abs(z) > 0.77 ? 48 : 40;
        if (arcade) return roomAt(x, y, z).room > 0.35 ? 56 : 40;
        if (wood(x, z)) return tiled.has(id) ? 56 : 64;
        if (id === "masuho" && ((x > -57 && x < -45) || (x > 3.63 && x < 7.1))) return 48;
        return rooms.length && roomAt(x, y, z).room > 0.55 ? 56 : 40;
      }
      // The older riverside, coastal and garden exports use "water" anchors.
      const sound = { ...meta.sounds, surface, roomAt };
      if (sound.water && !sound.shore && !sound.stream)
        sound[id === "masuho" ? "shore" : "stream"] = sound.water;
      return sound;
    }

    // The signed trail distance shares the triangles used for foot placement.
    function lookoutSound(sample) {
      return {
        tree: [
          [-6, 4, 3],
          [7, 3, -5],
          [-9.1, 4, 9.4],
          [3.6, 3.8, 9.89],
        ],
        surface(x, z) {
          return sample(x, z, true) > 0 ? 40 : 48;
        },
      };
    }
    // Distances, sources and listener vectors are in the active Three.js world (metres).
    // One shared context. Buffers can be decoded during a map transfer without starting
    // a second copy. A far source fades out before another anchor takes over.
    const clamp = (x) => Math.max(0, Math.min(1, x));
    const busLevel = (id, n) =>
      clamp((Number(document.getElementById(id)?.value ?? localStorage[id] ?? n) || 0) / 100);
    // Early wall reflections and a soft diffuse tail. The two short, seeded
    // stereo impulses are created once per audio context. No microphone, extra
    // recording, or second context is needed to cross a doorway.
    function response(ctx, hall) {
      const rate = ctx.sampleRate,
        seconds = hall ? 0.96 : 0.33;
      const b = ctx.createBuffer(2, Math.ceil(rate * seconds), rate);
      let seed = hall ? 37823 : 8507;
      for (let ch = 0; ch < 2; ch++) {
        const samples = b.getChannelData(ch);
        const taps = hall ? [0.021, 0.036, 0.061, 0.082] : [0.006, 0.012, 0.019, 0.028];
        for (let i = 0; i < taps.length; i++) {
          const wall = taps[i] + ((ch + i) % 2 ? 0.0011 : 0);
          samples[Math.round(wall * rate)] = (i === 2 ? -1 : 1) * (0.56 - 0.084 * i);
        }
        let h = 0,
          sum = 0;
        const first = Math.floor(rate * taps[1]);
        for (let i = 0; i < samples.length; i++) {
          if (i >= first) {
            seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
            h += 0.38 * (seed / 2147483648 - 1 - h);
            samples[i] +=
              h * 0.155 * Math.sqrt(16000 / samples.length) * Math.exp((-7.1 * (i - first)) / samples.length);
          }
          sum += samples[i] * samples[i];
        }
        const norm = 1 / Math.sqrt(sum);
        for (let i = 0; i < samples.length; i++) samples[i] *= norm;
      }
      return b;
    }
    function makeSoundscape({ context, climate }) {
      let ctx,
        mix,
        lowpass,
        steps,
        live = false,
        started = false,
        foot = 0,
        next = 0,
        previous,
        table,
        points;
      const clips = new Map(),
        channels = new Map(),
        dir = {},
        up = {},
        eye = {};
      let local,
        space,
        place,
        foley = 40,
        moisture = 0;
      const impulses = [];
      function releaseSpace() {
        if (!space) return;
        for (const [filter, echo, returnGain] of space) {
          steps.disconnect(filter);
          local.disconnect(filter);
          filter.disconnect();
          echo.disconnect();
          returnGain.disconnect();
        }
        space = null;
      }
      function blendSpace(room, hall, pause) {
        if (pause || !table?.roomAt) {
          releaseSpace();
          return;
        }
        if (!space) {
          if (room + hall < 0.01 || !ctx.createConvolver) return;
          space = [0, 1].map((i) => {
            const filter = ctx.createBiquadFilter(),
              echo = ctx.createConvolver(),
              returnGain = ctx.createGain();
            echo.normalize = false;
            echo.buffer = impulses[i] ??= response(ctx, i);
            filter.type = "lowpass";
            filter.frequency.value = i ? 3750 : 5350;
            filter.Q.value = -1;
            returnGain.gain.value = 0;
            steps.connect(filter);
            local.connect(filter);
            filter.connect(echo).connect(returnGain).connect(ctx.destination);
            return [filter, echo, returnGain];
          });
        }
        glide(space[0][2].gain, 0.165 * room, 0.109);
        glide(space[1][2].gain, 0.205 * hall, 0.162);
      }
      function survey() {
        return {
          tree: [
            [-7.67, 2.95, 39.32],
            [-8, 2.96, 44.02],
            [7.64, 2.94, 46.07],
            [7.39, 2.95, 43.5],
            [7.45, 2.72, 34.58],
            [7.37, 2.95, 38.22],
            [16.75, 2.36, 36.83],
            [11.6, 3.32, 37.6],
            [8.2, 3.59, 46],
            [-14.51, 0.4, 45.16],
            [-25.47983, 2.92, 51],
            [12.21, 3.22, 43.91],
            [-17.16, -0.22, 49.11],
            [-23.08, 0.04, 50.83],
            [-26.6, -0.19, 52.97],
            [15.88, 3.18, 42.66],
            [-13.81, 0.03, 38.49],
            [-13.24, 2.67, 35.31],
            [-13.37, 0.4, 42.41],
            [1.8, 5.78, 70.7],
            [19.1, 3.54, 47.7],
            [-4.1, 5.76, 69.2],
            [-30, -0.75, 54],
          ],
          shore: [
            [-298.04373, -19.4, -133.48396],
            [-298, -19.4, -136],
            [-297.74927, -19.4, -138.89505],
            [-297.30029, -19.4, -142.09912],
            [-295.91254, -19.4, -149.11954],
            [-295.02625, -19.4, -152.77843],
            [-294.04666, -19.4, -156.43149],
            [-293, -19.4, -160],
            [-291.84256, -19.4, -163.53644],
            [-290.53644, -19.4, -167.12828],
            [-289.11661, -19.4, -170.74927],
            [-286.07581, -19.4, -177.97375],
            [-283.75693, -19.4, -183.2735],
            [-282.24271, -19.4, -186.70207],
            [-280.69095, -19.4, -190.04282],
            [-269.12827, -19.4, -215.07581],
            [-267.0625, -19.4, -220.5625],
            [-265.67804, -19.4, -224.12555],
            [-264.25711, -19.4, -227.50055],
            [-262.7735, -19.4, -230.59129],
            [-261.21155, -19.4, -233.32689],
            [-259.61499, -19.4, -235.80576],
            [-256.3125, -19.4, -240.125],
            [-254.5891, -19.4, -242.00037],
            [-252.80594, -19.4, -243.70955],
            [-249.03281, -19.4, -246.69624],
            [-245.06924, -19.4, -249.10222],
            [-243, -19.4, -250.0625],
            [-240.84912, -19.4, -250.8493],
            [-236.23251, -19.4, -251.86752],
            [-231.04501, -19.4, -252.06068],
            [-228.22614, -19.4, -251.83875],
            [-225.3125, -19.4, -251.4375],
            [-219.37592, -19.4, -250.20207],
            [-216.44041, -19.4, -249.42036],
            [-213.59512, -19.4, -248.56323],
            [-208.26714, -19.4, -246.59749],
            [-202.88083, -19.4, -244.12445],
            [-199.94716, -19.4, -242.63211],
            [-196.73651, -19.4, -240.93422],
            [-193.15324, -19.4, -238.98433],
            [-189.14267, -19.4, -236.68404],
            [-184.8187, -19.4, -234.11261],
            [-180.3125, -19.4, -231.375],
            [-157.28864, -19.4, -217.78717],
            [-153.56851, -19.4, -215.88629],
            [-149.9621, -19.4, -213.97084],
            [-143.16035, -19.4, -209.6414],
            [-140, -19.4, -207],
            [-137.00874, -19.4, -203.88338],
            [-134.17201, -19.4, -200.35277],
            [-131.48105, -19.4, -196.5656],
            [-128.92711, -19.4, -192.67931],
            [-117.90087, -19.4, -176.55977],
            [-114.26822, -19.4, -171.86589],
            [-111.24198, -19.4, -167.3586],
            [-108.92128, -19.4, -162.57143],
            [-107.98251, -19.4, -160.14285],
            [-107.20116, -19.4, -157.71428],
            [-106.18076, -19.4, -152.85715],
            [-105.97668, -19.4, -150.42857],
            [-106, -19.4, -148],
            [-106.57726, -19.4, -143.25948],
            [-107.9242, -19.4, -138.5656],
            [-108.97376, -19.4, -136.14868],
            [-110.3207, -19.4, -133.63849],
            [-114.05247, -19.4, -128.1312],
            [-116.46064, -19.4, -125.02915],
            [-119.17201, -19.4, -121.80758],
            [-122.13411, -19.4, -118.58018],
            [-125.29446, -19.4, -115.46064],
            [-128.60059, -19.4, -112.56268],
            [-132, -19.4, -110],
            [-135.60641, -19.4, -107.08921],
            [-139.50438, -19.4, -104.46268],
            [-143.59767, -19.4, -102.0863],
            [-147.79008, -19.4, -99.92595],
            [-151.98543, -19.4, -97.94753],
            [-158.07344, -19.4, -95.24638],
            [-161.87337, -19.4, -93.59958],
            [-165.5195, -19.4, -92.18919],
            [-169.06796, -19.4, -90.98537],
            [-172.5625, -19.4, -89.93125],
            [-176.04683, -19.4, -88.96999],
            [-185, -19.4, -87],
            [-188.78717, -19.4, -86.20262],
            [-192.68513, -19.4, -85.3965],
            [-196.6414, -19.4, -84.6035],
            [-200.6035, -19.4, -83.84548],
            [-204.51895, -19.4, -83.14432],
            [-208.33528, -19.4, -82.52187],
            [-212, -19.4, -82],
            [-215.54811, -19.4, -81.58018],
            [-219.0379, -19.4, -81.24344],
            [-222.45189, -19.4, -80.98105],
            [-228.98251, -19.4, -80.64432],
            [-232.06413, -19.4, -80.55247],
            [-236.39668, -19.4, -80.47904],
            [-241.47322, -19.4, -80.40616],
            [-243.8125, -19.4, -80.4375],
            [-246.10077, -19.4, -80.56068],
            [-250.76913, -19.4, -81.22249],
            [-255.82707, -19.4, -82.57799],
            [-261.0625, -19.4, -84.5],
            [-263.67804, -19.4, -85.64906],
            [-266.25711, -19.4, -86.9118],
            [-271.22104, -19.4, -90.1808],
            [-276.14886, -19.4, -94.60146],
            [-278.5625, -19.4, -97.04063],
            [-280.88431, -19.4, -99.57927],
            [-285.07745, -19.4, -104.79585],
            [-286.87262, -19.4, -107.41587],
            [-288.49982, -19.4, -110.10004],
            [-291.3125, -19.4, -114.4375],
            [-293.59457, -19.4, -118.81578],
            [-294.5585, -19.4, -120.95463],
            [-295.418, -19.4, -123.0071],
            [-296.84219, -19.4, -126.66381],
            [-297.76495, -19.4, -130.30302],
            [-156.08746, -19.4, -96.11691],
            [-161.10495, -19.4, -219.78717],
            [-118.88739, -19.4, -177.82799],
            [-269.82709, -19.4, -213.25711],
            [-122, -19.4, -182],
            [-270.53644, -19.4, -211.46356],
            [-165, -19.4, -222],
            [-272.75729, -19.4, -206.33109],
            [-169.11079, -19.4, -224.49271],
            [-123.08437, -19.4, -183.56305],
            [-217, -15.23, -37.4],
            [-223.2, -15.23, -35],
            [-229.89999, -15.23, -31.9],
            [-232.5, -15.23, -37],
            [-229.39999, -15.23, -42.3],
            [-220.5, -15.23, -43.3],
            [-215.39999, -15.23, -39.8],
            [-342.08334, -13.006, 243.87],
            [-341.29333, -15.136, 243.87],
            [-343.82208, -15.136, 246.02974],
            [-342.48727, -15.136, 241.92166],
          ],
          stream: [
            [-180.0717, -15.49, -49.96979],
            [-174.13586, -15.49, -49.95568],
            [-170.4812, -15.49, -49.88474],
            [-166.34886, -15.49, -49.62988],
            [-162.2648, -15.49, -48.75267],
            [-158.33078, -15.49, -47.5523],
            [-158.06273, -15.49, -45.90736],
            [-154.06577, -15.49, -45.84505],
            [-150.16011, -15.49, -44.37906],
            [-146.04504, -15.49, -43.3641],
            [-146.33893, -15.49, -41.92288],
            [-142.1169, -15.49, -41.95741],
            [-138.10031, -15.49, -41.96666],
            [-137.27467, -15.49, -41.84806],
            [-134.27759, -15.49, -44.64288],
            [-132.22313, -15.49, -45.96398],
            [-129.39658, -15.49, -45.91211],
            [-126.30554, -15.49, -49.26897],
            [-125.19971, -15.49, -49.85057],
            [-118.15093, -15.49, -47.13116],
            [-154.43633, -15.49, -46.03041],
            [-142.41508, -15.49, -42.54328],
            [-180.14806, -15.49, -50.46028],
            [-174.08224, -15.49, -50.93459],
            [-170.39444, -15.49, -50.3759],
            [-130.12939, -15.49, -47.21033],
            [-168.22699, -15.49, -50.05119],
            [-140.82452, -15.49, -42.01909],
            [-122.02517, -15.49, -50.28848],
            [-121.66644, -15.49, -50.13011],
            [-118.14045, -15.49, -45.82881],
            [-114.16934, -15.49, -44.45663],
            [-110.12569, -15.49, -42.08298],
            [-110.07325, -15.49, -41.45185],
            [-106.35741, -15.49, -39.84212],
            [-102.04215, -15.49, -39.22292],
            [-102.37999, -15.49, -37.76608],
            [-99.03419, -15.49, -37.99401],
            [-98.07983, -15.49, -39.72723],
            [-94.25103, -15.49, -40.69375],
            [-90.49161, -15.49, -41.90221],
            [-89.17969, -15.49, -41.86797],
            [-86.23029, -15.49, -43.90455],
            [-83.19867, -15.49, -45.92772],
            [-81.6227, -15.49, -45.87917],
            [-78.24335, -15.49, -49.82671],
            [-77.61714, -15.49, -49.74561],
            [-74.03651, -15.49, -53.73379],
            [-73.7339, -15.49, -53.98339],
            [-70.20302, -15.49, -57.07314],
            [-69.29072, -15.49, -57.76278],
            [-66.21033, -15.49, -60.31517],
            [-63.31283, -15.49, -61.88153],
            [-116.5901, -15.49, -46.03628],
            [-82.23522, -15.49, -46.67532],
            [-90.1303, -15.49, -42.07015],
            [-58.79176, -15.49, -61.89865],
            [-58.06433, -15.49, -63.70576],
            [-62.29919, -15.49, -62.27706],
            [-54.13961, -15.49, -64.94608],
            [-51.06083, -15.49, -65.9001],
            [-49, -15.49, -65.9125],
            [-45.29687, -15.49, -65.99561],
            [-42.28271, -15.49, -68.30384],
            [-38.22363, -15.49, -69.61075],
            [-37.11831, -15.49, -69.98741],
            [-32.91329, -15.49, -69.90839],
            [-30.25709, -15.49, -72.60689],
            [-27.41882, -15.49, -73.85044],
            [-24.86752, -15.49, -73.95396],
            [-22.15266, -15.49, -76.39005],
            [-19.77979, -15.49, -77.84351],
            [-17.52438, -15.49, -77.94906],
            [-14.20684, -15.49, -80.86349],
            [-11.5714, -15.49, -81.89453],
            [-9.92593, -15.49, -81.97967],
            [-6.35973, -15.49, -83.6078],
            [-2.21456, -15.49, -84.85814],
            [1.64789, -15.49, -85.79187],
            [-46.06908, -15.49, -67.26383],
            [-34.18103, -15.49, -71.07726],
            [-18.04074, -15.49, -78.84178],
            [-50.29762, -15.49, -66.14032],
            [-26.32957, -15.49, -74.28584],
            [-10.07505, -15.49, -82.41762],
            [2.41597, -15.49, -85.97664],
            [6.50798, -15.49, -85.92779],
            [9.72199, -15.49, -87.78039],
            [13.94192, -15.49, -88.96344],
            [17.40442, -15.49, -89.90585],
            [19.46154, -15.49, -89.96967],
            [23.2049, -15.49, -89.94738],
            [25.85746, -15.49, -92.32774],
            [29.72105, -15.49, -93.29745],
            [32.02908, -15.49, -93.89504],
            [34.07692, -15.49, -93.90298],
            [38.78704, -15.49, -93.9974],
            [41.91695, -15.49, -96.49998],
            [45.99487, -15.49, -97.01974],
            [46, -15.49, -97],
            [21.6327, -15.49, -91.10662],
            [37.94953, -15.49, -95.41153],
            [5.88048, -15.49, -86.76134],
            [17.79103, -15.49, -90.0051],
            [33.96578, -15.49, -94.33497],
            [-206.09665, -15.49, -41.3241],
            [-204.48383, -15.49, -41.95671],
            [-200.8447, -15.49, -41.92775],
            [-198.12679, -15.49, -44.6279],
            [-195.17, -15.49, -45.89426],
            [-193.85011, -15.49, -45.88552],
            [-190.00388, -15.49, -47.91483],
            [-186.31952, -15.49, -49.07097],
            [-182.53705, -15.49, -49.98461],
            [-202.21649, -15.49, -42.94956],
            [-194.04041, -15.49, -46.36019],
            [-182.13687, -15.49, -50.05415],
          ],
          transit: [
            [51, 1, 32],
            [-356, -14, 214],
          ],
          shop: [
            [-55, -6, 15],
            [-60, -7, 70],
          ],
        };
      }
      function localClip(key) {
        const data = atob(window.localClips[key]);
        const bytes = new Uint8Array(data.length);
        for (let i = 0; i < data.length; ++i) bytes[i] = data.charCodeAt(i);
        return Promise.resolve(bytes.buffer);
      }
      function init() {
        if (started) return;
        if (!window.AudioContext) return;
        ctx = context();
        started = true;
        mix = ctx.createGain();
        mix.gain.value = 0;
        lowpass = ctx.createBiquadFilter();
        lowpass.type = "lowpass";
        lowpass.Q.value = -0.42;
        lowpass.frequency.value = 15100;
        mix.connect(lowpass).connect(ctx.destination);
        steps = ctx.createGain();
        steps.connect(ctx.destination);
        local = ctx.createGain();
        local.gain.value = 0;
        local.connect(ctx.destination);
        for (const name of [
          "wind",
          "bushwarbler",
          "suzumushi",
          "semi",
          "stream",
          "shop",
          "transit",
          "shallows",
          "shower",
          "drips",
          "step0",
          "step1",
          "step2",
          "step3",
          "step4",
          "step5",
        ]) {
          localClip(name)
            .then((b) => ctx.decodeAudioData(b))
            .then((b) => clips.set(name, b))
            .catch((err) => console.warn("Field recording", name, err));
        }
      }
      function resume() {
        try {
          init();
          if (ctx?.state === "suspended") ctx.resume().catch(() => {});
          if (ctx) {
            steps.gain.value = 1;
            live = true;
          }
        } catch (e) {
          console.warn("Audio context", e);
        }
      }
      for (const event of ["pointerdown", "keydown", "touchstart"])
        window.addEventListener(
          event,
          () => {
            if (!live || ctx?.state !== "running") resume();
          },
          { capture: true, passive: true },
        );
      function quiet() {
        if (!ctx) return;
        mix.gain.cancelScheduledValues(ctx.currentTime);
        local.gain.cancelScheduledValues(ctx.currentTime);
        local.gain.value = 0;
        mix.gain.value = 0;
        steps.gain.value = 0;
        releaseSpace();
        live = false;
      }
      document.addEventListener("visibilitychange", () => {
        if (document.hidden) quiet();
        else if (started) resume();
      });
      window.addEventListener("pagehide", quiet);
      window.addEventListener("pageshow", () => {
        if (started && !document.hidden) resume();
      });
      function glide(param, x, k = 0.08) {
        if (Number.isFinite(x)) param.setTargetAtTime(x, ctx.currentTime, k);
      }
      function layer(key, name, height, pos, rate = 1) {
        const t = ctx.currentTime;
        let a = channels.get(key);
        if (height < 0.0009 || !clips.has(name)) {
          if (a && !a.sleep) {
            a.sleep = true;
            glide(a.volume.gain, 0, 0.101);
            a.timer = setTimeout(() => {
              if (a.sleep && channels.get(key) === a) {
                a.source.stop();
                a.source.disconnect();
                a.panner?.disconnect();
                a.volume.disconnect();
                channels.delete(key);
              }
            }, 950);
          }
          return;
        }
        if (!a) {
          const source = ctx.createBufferSource(),
            volume = ctx.createGain();
          source.buffer = clips.get(name);
          source.loop = true;
          volume.gain.value = 0;
          source.playbackRate.value = rate;
          let panner;
          if (pos) {
            panner = ctx.createPanner();
            panner.panningModel = "HRTF";
            panner.distanceModel = "inverse";
            panner.refDistance = 1;
            panner.rolloffFactor = 0;
            panner.positionX.value = pos[0];
            panner.positionY.value = pos[1];
            panner.positionZ.value = pos[2];
            source.connect(panner).connect(volume);
          } else source.connect(volume);
          const bus = key === "shop" && table?.roomAt ? local : mix;
          volume.connect(bus);
          source.start(
            t,
            (t * rate + source.buffer.duration * (0.1 + Math.random() * 0.75)) % source.buffer.duration,
          );
          channels.set(key, (a = { source, volume, panner, bus }));
        }
        if (key === "shop" && a.bus !== (table?.roomAt ? local : mix)) {
          a.volume.disconnect();
          a.bus = table?.roomAt ? local : mix;
          a.volume.connect(a.bus);
        }
        if (a.sleep) {
          clearTimeout(a.timer);
          a.sleep = false;
        }
        if (pos && a.panner) {
          glide(a.panner.positionX, pos[0], 0.04);
          glide(a.panner.positionY, pos[1], 0.04);
          glide(a.panner.positionZ, pos[2], 0.04);
        }
        glide(a.volume.gain, height, 0.145);
      }
      function distance(p) {
        return Math.hypot(eye.x - p[0], eye.y - p[1], eye.z - p[2]);
      }
      const anchors = {};
      function source(key, name, sites, height, range, rate) {
        if (!sites?.length || height < 0.001) {
          layer(key, name, 0);
          return;
        }
        let near = Infinity,
          spot;
        for (const p of sites) {
          let d = distance(p);
          if (d < near) {
            near = d;
            spot = p;
          }
        }
        let old = anchors[key];
        if (old && distance(old) < near * 1.16 + 0.92) spot = old;
        else anchors[key] = spot;
        const d = distance(spot);
        const fade = clamp((range - d) / (0.67 * range));
        layer(key, name, (height * fade * fade) / (1 + (d / (0.48 * range)) ** 2), spot, rate);
      }
      function step(snow, run, original, feet) {
        if (!live || document.hidden) return false;
        const name = snow ? "step" + ((foot++ * 5 + Math.floor(Math.random() * 2)) % 6) : null;
        const b = clips.get(name);
        if (!b) {
          if (!original) originalFoot(run, feet);
          return false;
        }
        const source = ctx.createBufferSource(),
          gain = ctx.createGain();
        gain.gain.value = busLevel("stepLevel", 46) * (0.53 + 0.18 * run);
        source.buffer = b;
        source.playbackRate.value = 0.91 + Math.random() * 0.13 + 0.08 * run;
        source.connect(gain).connect(steps);
        source.onended = () => {
          source.disconnect();
          gain.disconnect();
        };
        source.start();
        return true;
      }
      function readyStep(i) {
        const id = "tile" + i;
        if (clips.has(id)) return;
        clips.set(id, null);
        localClip(id)
          .then((b) => ctx.decodeAudioData(b))
          .then((b) => clips.set(id, b))
          .catch(() => clips.delete(id));
      }
      function ground(feet) {
        return table?.surface?.(feet?.x ?? eye.x, feet?.z ?? eye.z, feet ? feet.y + 1.5 : eye.y) ?? 40;
      }
      function originalFoot(run, feet) {
        const site = (foley = ground(feet));
        const i = site + (foot++ % 5),
          id = "tile" + i;
        if (!clips.has(id)) readyStep(i);
        const b = clips.get(id);
        if (!b) return;
        const a = ctx.createBufferSource(),
          g = ctx.createGain();
        g.gain.value = busLevel("stepLevel", 46) * (0.44 + 0.17 * run);
        a.buffer = b;
        a.playbackRate.value = 0.975 + 0.1 * run + Math.random() * 0.05;
        a.connect(g).connect(steps);
        a.onended = () => {
          a.disconnect();
          g.disconnect();
        };
        a.start();
        const drops = clips.get("drips");
        if (moisture > 0.09 && drops && site === 40 && g.gain.value) {
          // Small heel splash. Vary the portion of the local rain recording.
          const rush = ctx.createBufferSource(),
            gain = ctx.createGain(),
            t = ctx.currentTime + 0.012;
          rush.buffer = drops;
          rush.playbackRate.value = 1.16 + 0.19 * run;
          gain.gain.setValueAtTime(0, t);
          gain.gain.linearRampToValueAtTime(g.gain.value * 0.36 * moisture, t + 0.009);
          gain.gain.exponentialRampToValueAtTime(0.00001, t + 0.155);
          rush.connect(gain).connect(steps);
          rush.onended = () => {
            rush.disconnect();
            gain.disconnect();
          };
          rush.start(t, Math.random() * Math.max(0, drops.duration - 0.31), 0.237);
        }
      }
      function tick(view) {
        if (!ctx || !live || document.hidden || ctx.state !== "running") return;
        const { camera, world, indoor, room, away, dusk, night, dawn, roof, edge, pause } = view;
        let t = performance.now();
        const zone = indoor ? room : world.uuid;
        if (previous === zone && t < next) return;
        next = t + 60;
        if (previous !== zone) {
          for (const key of Object.keys(anchors)) delete anchors[key];
          previous = zone;
          releaseSpace();
          moisture = 0;
          for (const base of [40, 48, 56, 64, 227]) for (let i = 0; i < 5; i++) readyStep(base + i);
          if (!points) points = survey();
          table = indoor
            ? { surface: campusFloor }
            : away
              ? (world.userData.sounds ?? {
                  tree: [
                    [-6, 4, 3],
                    [7, 3, -5],
                  ],
                })
              : { ...points, surface: campusFloor };
          mix.gain.cancelScheduledValues(ctx.currentTime);
          mix.gain.value = 0;
          local.gain.cancelScheduledValues(ctx.currentTime);
          local.gain.value = 0;
          for (const [key, a] of channels) {
            a.volume.gain.cancelScheduledValues(ctx.currentTime);
            a.volume.gain.value = 0;
          }
        }
        const listener = ctx.listener;
        Object.assign(eye, camera.eye);
        Object.assign(dir, camera.forward);
        Object.assign(up, camera.up);
        for (const [key, v] of [
          ["position", eye],
          ["forward", dir],
          ["up", up],
        ]) {
          glide(listener[key + "X"], v.x, 0.023);
          glide(listener[key + "Y"], v.y, 0.023);
          glide(listener[key + "Z"], v.z, 0.023);
        }
        const { wxSeason: s, wxAir: a, wxLand: g } = climate.uniforms;
        const [spring, summer, fall, winter] = s.value,
          [, , rain, snow] = a.value,
          clock = g.value[3];
        const bright = 1 - night,
          open = (1 - rain * 0.91) * (1 - snow * 0.78);
        const breeze = 0.81 + 0.19 * Math.sin(clock * 0.53 + eye.z * 0.023) + 0.06 * Math.sin(clock * 1.46);
        const m = pause ? 0 : busLevel("natureLevel", 44);
        place = table?.roomAt?.(eye.x, eye.y, eye.z);
        const shop = place?.room ?? 0,
          hall = place?.hall ?? 0;
        const enclosure = clamp(shop + 0.52 * hall);
        moisture = away && !roof ? clamp(g.value[1]) * (1 - enclosure) : 0;
        foley = ground(view.body);
        blendSpace(shop, hall, pause);
        glide(local.gain, m * (1 - 0.09 * shop), m === 0 ? 0.013 : 0.16);
        glide(mix.gain, m * (indoor ? 0.32 : 1), m === 0 ? 0.013 : 0.16);
        const cutoff = roof ? 7800 : 16000;
        glide(lowpass.frequency, indoor ? 1560 : cutoff + (2080 - cutoff) * enclosure, 0.135);
        layer(
          "air",
          "wind",
          (0.23 + 0.21 * rain + 0.105 * snow) * breeze * (0.92 - 0.23 * night) * (1 - 0.69 * enclosure),
        );
        layer("rain", "shower", rain * (roof ? 0.52 : 1.04) * (1 - 0.67 * enclosure));
        layer("birds", "bushwarbler", indoor ? (0.19 + 0.28 * spring) * bright * open : 0);
        layer("insects", "suzumushi", indoor ? 0.17 * night * (summer + fall) : 0);
        layer("indoorRain", "drips", indoor ? rain * 0.8 : 0);
        source("gutter", "drips", edge ? [edge] : null, rain * 1.27 * (1 - 0.75 * enclosure), 10, 0.96);
        const grove = table.tree,
          volume = (table.wild ?? 1) * (1 - 0.8 * enclosure);
        source(
          "chiff",
          "bushwarbler",
          grove,
          (0.25 + 0.26 * dawn + 0.18 * spring - 0.12 * summer) * open * bright * (1 - 0.78 * winter) * volume,
          36,
          0.968,
        );
        source("cicada", "semi", grove, 0.435 * summer * open * bright * (1 - 0.6 * dusk) * volume, 29, 1);
        source(
          "cricket",
          "suzumushi",
          grove,
          0.27 * (summer + 0.82 * fall + 0.18 * spring) * open * (night + 0.38 * dusk) * volume,
          42,
          0.95,
        );
        source("bank", "shallows", table.shore, 0.86 - 0.21 * winter, 25, 1.016);
        source("brook", "stream", table.stream, 0.38 + 0.086 * rain, 21, 0.93);
        source("traffic", "transit", table.transit, (0.4 - 0.18 * night) * (1 - 0.72 * enclosure), 66, 1);
        source("shop", "shop", table.shop, 0.55 * bright * (1 - 0.28 * dusk), 17, 0.986);
      }
      return {
        tick,
        step,
        resume,
        info: () => ({
          state: ctx?.state,
          files: clips.size,
          channels: [...channels].filter(([k, v]) => !v.sleep).map(([k]) => k),
          level: mix?.gain.value,
          cutoff: lowpass?.frequency.value,
          surface: foley,
          moisture,
          room: place?.room ?? 0,
          hall: place?.hall ?? 0,
          returns: space?.map((v) => v[2].gain.value) ?? [],
        }),
      };
    }

    // Keep listener placement, room transitions and bus levels in the same frame
    // as the campus listener. Footsteps require physical travel, never a key repeat.
    function campusFloor() {
      const zone = kt?.key || dR();
      if (zone === "shore") return 227;
      if (["pier", "liveStage", "recital", "teahouse", "dormHall"].includes(zone)) return 64;
      if (["track", "lawn"].includes(zone)) return 48;
      return kt ? 56 : 40;
    }
    let context;
    const mix = makeSoundscape({ context: () => (context ??= new AudioContext()), climate: campusWeather });
    let walked = 0,
      record = null,
      world = null,
      insideRoof = null,
      lastUpdate = -1;
    function scene(id) {
      const data = acoustics[id] || {};
      const floor = boxes(data.wood || []);
      const cover = boxes(data.roofs || []),
        low = boxes(data.lowRoofs || [], -1);
      insideRoof = (x, z, y) => cover(x, z, y) || low(x, z, y);
      const sounds =
        id === "utatsu"
          ? lookoutSound((x, z) => (z < 5 || Math.abs(x) < 1 ? 1 : -1))
          : soundMap(id, data, floor, insideRoof);
      return { uuid: id, userData: { sounds } };
    }
    function tick(now) {
      if (now - lastUpdate < 39 || !context) return;
      lastUpdate = now;
      const map = kanazawa?.id || kt?.key || "campus";
      const away = !!kanazawa;
      if (!world || world.uuid !== map) {
        world = scene(map);
        record = null;
        walked = 0;
      }
      const indoors = !!kt,
        roof = indoors || insideRoof(_t.x, _t.z, _t.y);
      const yaw = spectator?.angle ?? pn,
        s = Math.sin(yaw),
        c = Math.cos(yaw),
        p = Math.sin(yi),
        q = Math.cos(yi);
      const camera = {
        eye: { x: _t.x, y: _t.y + eo(), z: _t.z },
        forward: { x: -s * q, y: p, z: -c * q },
        up: { x: s * p, y: q, z: c * p },
      };
      const pause = !!(underway || _n || je.canvasBlocked);
      mix.tick({
        camera,
        body: _t,
        world,
        indoor: indoors,
        room: map,
        away,
        dusk: +(za === "dusk"),
        night: +(za === "night"),
        dawn: +(za === "morning"),
        roof,
        pause,
      });
      const dist = record ? Math.hypot(_t.x - record.x, _t.z - record.z) : 0;
      record = { ..._t };
      if (pause || spectator || povCurrent || dist > 0.92) {
        walked = 0;
        return;
      }
      const run = Number(Ii.has("ShiftLeft") || Ii.has("ShiftRight") || Xn.sprinting);
      walked += dist;
      if (walked > 0.74 + 0.15 * run) {
        walked %= 0.74 + 0.15 * run;
        mix.step(!roof && campusWeather.uniforms.wxLand.value[0] > 0.289, run, false, _t);
      }
    }
    return { tick, info: mix.info };
  })();
  var lf = ["ja", "zh", "tw", "en"];
  var q0 = "hasunosora_lang";
  var or = {
    zh: { code: "zh", htmlLang: "zh-CN", native: "\u7B80\u4F53\u4E2D\u6587", shortBadge: "\u7B80" },
    tw: { code: "tw", htmlLang: "zh-Hant", native: "\u7E41\u9AD4\u4E2D\u6587", shortBadge: "\u7E41" },
    ja: { code: "ja", htmlLang: "ja", native: "\u65E5\u672C\u8A9E", shortBadge: "\u65E5" },
    en: { code: "en", htmlLang: "en", native: "English", shortBadge: "EN" },
  };
  var $r = (n) => {
    if (!n || typeof n != "string") return null;
    let t = n.trim().toLowerCase();
    return t.startsWith("ja") || t === "jp"
      ? "ja"
      : t.startsWith("en")
        ? "en"
        : t === "tw" || /^zh[-_](hant|tw|hk|mo)/.test(t)
          ? "tw"
          : t.startsWith("zh") || t === "cn"
            ? "zh"
            : null;
  };
  function Px(n = null) {
    if (typeof location < "u")
      try {
        let e = new URLSearchParams(location.search || ""),
          i = $r(e.get("lang"));
        if (i) return i;
        let o = (location.hash || "").replace(/^#/, "");
        if (o) {
          let s = new URLSearchParams(o.includes("=") ? o : ""),
            r = $r(s.get("lang") || (lf.includes(o) ? o : null));
          if (r) return r;
        }
      } catch {}
    try {
      let e = $r(localStorage.getItem(q0));
      if (e) return e;
    } catch {}
    let t = $r(n);
    if (t) return t;
    if (typeof navigator < "u" && y6(navigator))
      for (let e of [...(navigator.languages || []), navigator.language]) {
        if (!/^(ja|zh|en)([-_]|$)/i.test(e || "")) continue;
        let i = $r(e);
        if (i) return i;
      }
    return "ja";
  }
  function y6(n) {
    return (
      /Mobile|iPad|iPhone|Android/.test(n.userAgent) || (n.platform === "MacIntel" && n.maxTouchPoints > 1)
    );
  }
  var b6 = {
    kaho: {
      zh: { full: "\u65E5\u91CE\u4E0B\u82B1\u5E06", short: "\u65E5\u91CE\u4E0B\u82B1\u5E06" },
      tw: { full: "\u65E5\u91CE\u4E0B\u82B1\u5E06", short: "\u65E5\u91CE\u4E0B\u82B1\u5E06" },
      ja: { full: "\u65E5\u91CE\u4E0B\u82B1\u5E06", short: "\u65E5\u91CE\u4E0B\u82B1\u5E06" },
      en: { full: "Kaho Hinoshita", short: "Kaho" },
    },
    sayaka: {
      zh: { full: "\u6751\u91CE\u6C99\u8036\u9999", short: "\u6751\u91CE\u6C99\u8036\u9999" },
      tw: { full: "\u6751\u91CE\u6C99\u8036\u9999", short: "\u6751\u91CE\u6C99\u8036\u9999" },
      ja: { full: "\u6751\u91CE\u3055\u3084\u304B", short: "\u6751\u91CE\u3055\u3084\u304B" },
      en: { full: "Sayaka Murano", short: "Sayaka" },
    },
    rurino: {
      zh: { full: "\u5927\u6CFD\u7460\u7483\u4E43", short: "\u5927\u6CFD\u7460\u7483\u4E43" },
      tw: { full: "\u5927\u6FA4\u7460\u7483\u4E43", short: "\u5927\u6FA4\u7460\u7483\u4E43" },
      ja: { full: "\u5927\u6CA2\u7460\u7483\u4E43", short: "\u5927\u6CA2\u7460\u7483\u4E43" },
      en: { full: "Rurino Osawa", short: "Rurino" },
    },
    kozue: {
      zh: { full: "\u4E59\u5B97\u68A2", short: "\u4E59\u5B97\u68A2" },
      tw: { full: "\u4E59\u5B97\u68A2", short: "\u4E59\u5B97\u68A2" },
      ja: { full: "\u4E59\u5B97\u68A2", short: "\u4E59\u5B97\u68A2" },
      en: { full: "Kozue Otomune", short: "Kozue" },
    },
    tsuzuri: {
      zh: { full: "\u5915\u96FE\u7F00\u7406", short: "\u5915\u96FE\u7F00\u7406" },
      tw: { full: "\u5915\u9727\u7DB4\u7406", short: "\u5915\u9727\u7DB4\u7406" },
      ja: { full: "\u5915\u9727\u7DB4\u7406", short: "\u5915\u9727\u7DB4\u7406" },
      en: { full: "Tsuzuri Yugiri", short: "Tsuzuri" },
    },
    megumi: {
      zh: { full: "\u85E4\u5C9B\u6148", short: "\u85E4\u5C9B\u6148" },
      tw: { full: "\u85E4\u5CF6\u6148", short: "\u85E4\u5CF6\u6148" },
      ja: { full: "\u85E4\u5CF6\u6148", short: "\u85E4\u5CF6\u6148" },
      en: { full: "Megumi Fujishima", short: "Megumi" },
    },
    ginko: {
      zh: { full: "\u767E\u751F\u541F\u5B50", short: "\u767E\u751F\u541F\u5B50" },
      tw: { full: "\u767E\u751F\u541F\u5B50", short: "\u767E\u751F\u541F\u5B50" },
      ja: { full: "\u767E\u751F\u541F\u5B50", short: "\u767E\u751F\u541F\u5B50" },
      en: { full: "Ginko Momose", short: "Ginko" },
    },
    kosuzu: {
      zh: { full: "\u5F92\u753A\u5C0F\u94C3", short: "\u5F92\u753A\u5C0F\u94C3" },
      tw: { full: "\u5F92\u753A\u5C0F\u9234", short: "\u5F92\u753A\u5C0F\u9234" },
      ja: { full: "\u5F92\u753A\u5C0F\u9234", short: "\u5F92\u753A\u5C0F\u9234" },
      en: { full: "Kosuzu Kachimachi", short: "Kosuzu" },
    },
    hime: {
      zh: { full: "\u5B89\u517B\u5BFA\u59EC\u82BD", short: "\u5B89\u517B\u5BFA\u59EC\u82BD" },
      tw: { full: "\u5B89\u990A\u5BFA\u59EC\u82BD", short: "\u5B89\u990A\u5BFA\u59EC\u82BD" },
      ja: { full: "\u5B89\u990A\u5BFA\u59EB\u82BD", short: "\u5B89\u990A\u5BFA\u59EB\u82BD" },
      en: { full: "Hime Anyoji", short: "Hime" },
    },
    ceras: {
      zh: {
        full: "\u585E\u62C9\u65AF\xB7\u67F3\u7530\xB7\u8389\u8389\u6069\u8D39\u5C14\u7279",
        short: "\u585E\u62C9\u65AF",
      },
      tw: {
        full: "\u585E\u62C9\u65AF\xB7\u67F3\u7530\xB7\u8389\u8389\u6069\u8CBB\u723E\u7279",
        short: "\u585E\u62C9\u65AF",
      },
      ja: {
        full: "\u30BB\u30E9\u30B9 \u67F3\u7530 \u30EA\u30EA\u30A8\u30F3\u30D5\u30A7\u30EB\u30C8",
        short: "\u30BB\u30E9\u30B9",
      },
      en: { full: "Ceras Yanagida Lilienfeld", short: "Ceras" },
    },
    izumi: {
      zh: { full: "\u6842\u57CE\u6CC9", short: "\u6842\u57CE\u6CC9" },
      tw: { full: "\u6842\u57CE\u6CC9", short: "\u6842\u57CE\u6CC9" },
      ja: { full: "\u6842\u57CE\u6CC9", short: "\u6842\u57CE\u6CC9" },
      en: { full: "Izumi Katsuragi", short: "Izumi" },
    },
  };
  var Wl = {
    zh: {
      exhibit: "\u6821\u820D \xB7 \u5B66\u56ED\u5076\u50CF\u90E8\u5C55\u793A\u5BA4",
      infirmary: "\u6821\u820D \xB7 \u4FDD\u5065\u5BA4",
      classroom1: "\u6821\u820D \xB7 \u4E00\u5E74\u7EA7\u6559\u5BA4",
      classroom3: "\u6821\u820D \xB7 \u4E09\u5E74\u7EA7\u6559\u5BA4",
      gate: "\u6B63\u95E8",
      avenue: "\u6A31\u82B1\u9053",
      square: "\u6821\u820D\u524D\u5E7F\u573A",
      porch: "\u6821\u820D\u6B63\u5165\u53E3",
      garden: "\u5C4B\u9876\u82B1\u56ED",
      pergola: "\u5C4B\u9876 \xB7 \u85E4\u67B6\u4E0E\u82B1\u575B",
      court: "\u4E2D\u5EAD",
      market: "\u644A\u4F4D\u4E3B\u8857",
      food: "\u98DF\u5802",
      gallery: "\u6821\u820D\u8FDE\u5ECA",
      terrace: "\u98DF\u5802\u9732\u53F0",
      gym: "\u4F53\u80B2\u9986",
      arcade: "\u4F53\u80B2\u9986\u67B6\u7A7A\u5C42",
      hall: "\u97F3\u4E50\u5802",
      recital: "\u97F3\u4E50\u5802\u95E8\u5ECA",
      stage: "\u91CE\u5916\u821E\u53F0",
      club: "\u90E8\u5BA4\u68DF",
      trail: "\u5BEE \xB7 \u95E8\u524D\u5761\u9053",
      dormGate: "\u5BEE \xB7 \u6B63\u95E8\u524D",
      bus: "\u6B63\u95E8\u516C\u4EA4\u7AD9",
      hill: "\u4E0A\u5C71\u8DEF \xB7 \u5C71\u4E0B",
      slope: "\u4E0A\u5C71\u8DEF \xB7 \u5761\u9053",
      fountain: "\u5BEE\u524D\u5EAD \xB7 \u55B7\u6CC9",
      track: "\u64CD\u573A\u76F4\u9053",
      live: "\u64CD\u573A\u4E3B\u821E\u53F0",
      backstage: "\u821E\u53F0\u540E\u53F0",
      lawn: "\u6821\u820D\u540E\u8349\u576A",
      shed: "\u6821\u820D\u540E\u65B9 \xB7 \u7269\u7F6E",
      shore: "\u84EE\u30CE\u6E56 \xB7 \u5357\u5CB8",
      pier: "\u84EE\u30CE\u6E56 \xB7 \u6808\u6865",
      teahouse: "\u65E5\u672C\u5EAD\u56ED",
      parking: "\u505C\u8F66\u573A",
      hall2: "\u7B2C\u4E8C\u97F3\u4E50\u5802",
      music: "\u97F3\u4E50\u5802 \xB7 \u5927\u5385",
      musicStage: "\u97F3\u4E50\u5802 \xB7 \u821E\u53F0",
      yae: "\u7B2C\u4E8C\u97F3\u4E50\u5802 \xB7 \u516B\u91CD\u54B2\u89C2\u4F17\u5E2D",
      yaeStage: "\u7B2C\u4E8C\u97F3\u4E50\u5802 \xB7 \u516B\u91CD\u54B2\u821E\u53F0",
      dining: "\u98DF\u5802 \xB7 \u7528\u9910\u533A\u4E0E\u9732\u53F0",
      sports: "\u4F53\u80B2\u9986 \xB7 \u7BEE\u7403\u573A",
      foyer: "\u6821\u820D \xB7 \u978B\u67DC\u95E8\u5385",
      schoolHall: "\u6821\u820D \xB7 \u4E00\u697C\u8D70\u5ECA",
      classroom: "\u6821\u820D \xB7 \u4E8C\u5E74\u7EA7\u6559\u5BA4",
      councilHall: "\u6821\u820D \xB7 \u5B66\u751F\u4F1A\u5BA4\u95E8\u524D",
      council: "\u5B66\u751F\u4F1A\u5BA4",
      library: "\u6821\u820D \xB7 \u56FE\u4E66\u9986",
      control: "\u653E\u9001\u5BA4 \xB7 \u4E3B\u63A7\u95F4",
      broadcast: "\u653E\u9001\u5BA4 \xB7 \u914D\u4FE1\u5F55\u97F3\u95F4",
      wing: "\u97F3\u4E50\u5802 \xB7 \u821E\u53F0\u4FA7\u53F0",
      clubEntry: "\u90E8\u5BA4\u68DF \xB7 \u697C\u95E8",
      hallway: "\u4E8C\u697C\u8D70\u5ECA",
      storehouse: "\u90E8\u5BA4\u68DF \xB7 \u5927\u4ED3\u5E93\u4E0E\u5723\u5802\u533A",
      clubEarly: "\u90E8\u5BA4\uFF08103\u3001104 \u671F\uFF09",
      clubroom: "\u90E8\u5BA4\uFF08105 \u671F\uFF09",
      practice: "\u7EC3\u4E60\u5BA4",
      dormEntry: "\u6B63\u5165\u53E3",
      dormEntrance: "\u4E00\u697C \xB7 \u7384\u5173",
      lounge: "\u4E00\u697C \xB7 \u8C08\u8BDD\u5BA4",
      kitchen: "\u4E00\u697C \xB7 \u8C03\u7406\u5BA4",
      bath: "\u4E00\u697C \xB7 \u5927\u6D74\u573A",
      dormHall: "\u697C\u68AF\u4E0E\u4E8C\u697C\u8D70\u5ECA",
      dorm: "\u5BEE\u4E0E\u524D\u5EAD",
      lake: "\u6E56\u4E0E\u6808\u6865",
      pavilion: "\u65E5\u672C\u5EAD\u56ED\u4FEF\u77B0",
      halls: "\u97F3\u4E50\u5802\u4E0E\u82B1\u5E02",
      dome: "\u4F53\u80B2\u9986\u7A79\u9876",
    },
    tw: {
      exhibit: "\u6821\u820D \xB7 \u5B78\u5712\u5076\u50CF\u90E8\u5C55\u793A\u5BA4",
      infirmary: "\u6821\u820D \xB7 \u4FDD\u5065\u5BA4",
      classroom1: "\u6821\u820D \xB7 \u4E00\u5E74\u7D1A\u6559\u5BA4",
      classroom3: "\u6821\u820D \xB7 \u4E09\u5E74\u7D1A\u6559\u5BA4",
      gate: "\u6B63\u9580",
      avenue: "\u6AFB\u82B1\u9053",
      square: "\u6821\u820D\u524D\u5EE3\u5834",
      porch: "\u6821\u820D\u6B63\u9580\u53E3",
      garden: "\u5C4B\u9802\u82B1\u5712",
      pergola: "\u5C4B\u9802 \xB7 \u82B1\u68DA\u8207\u82B1\u58C7",
      court: "\u4E2D\u5EAD",
      market: "\u6524\u4F4D\u5927\u8857",
      food: "\u98DF\u5802",
      gallery: "\u6821\u820D\u9023\u901A\u8D70\u5ECA",
      terrace: "\u98DF\u5802\u9732\u53F0",
      gym: "\u9AD4\u80B2\u9928",
      arcade: "\u9AD4\u80B2\u9928\u6311\u9AD8\u5C64",
      hall: "\u97F3\u6A02\u5802",
      recital: "\u97F3\u6A02\u5802\u9580\u5ECA",
      stage: "\u6236\u5916\u821E\u53F0",
      club: "\u90E8\u5BA4\u68DF",
      trail: "\u5BEE \xB7 \u9580\u524D\u5761\u9053",
      dormGate: "\u5BEE \xB7 \u6B63\u9580\u524D",
      bus: "\u6B63\u9580\u516C\u8ECA\u7AD9",
      hill: "\u4E0A\u5C71\u8DEF \xB7 \u5C71\u4E0B",
      slope: "\u4E0A\u5C71\u8DEF \xB7 \u5761\u9053",
      fountain: "\u5BEE\u524D\u5EAD \xB7 \u5674\u6CC9",
      track: "\u64CD\u5834\u76F4\u7DDA\u8DD1\u9053",
      live: "\u64CD\u5834\u4E3B\u821E\u53F0",
      backstage: "\u821E\u53F0\u5F8C\u53F0",
      lawn: "\u6821\u820D\u5F8C\u8349\u576A",
      shed: "\u6821\u820D\u5F8C\u65B9 \xB7 \u7269\u7F6E",
      shore: "\u84EE\u30CE\u6E56 \xB7 \u5357\u5CB8",
      pier: "\u84EE\u30CE\u6E56 \xB7 \u68E7\u6A4B",
      teahouse: "\u65E5\u672C\u5EAD\u5712",
      parking: "\u505C\u8ECA\u5834",
      hall2: "\u7B2C\u4E8C\u97F3\u6A02\u5802",
      music: "\u97F3\u6A02\u5802 \xB7 \u5927\u5EF3",
      musicStage: "\u97F3\u6A02\u5802 \xB7 \u821E\u53F0",
      yae: "\u7B2C\u4E8C\u97F3\u6A02\u5802 \xB7 \u516B\u91CD\u54B2\u89C0\u773E\u5E2D",
      yaeStage: "\u7B2C\u4E8C\u97F3\u6A02\u5802 \xB7 \u516B\u91CD\u54B2\u821E\u53F0",
      dining: "\u98DF\u5802 \xB7 \u7528\u9910\u5340\u8207\u9732\u53F0",
      sports: "\u9AD4\u80B2\u9928 \xB7 \u7C43\u7403\u5834",
      foyer: "\u6821\u820D \xB7 \u978B\u6AC3\u9580\u5EF3",
      schoolHall: "\u6821\u820D \xB7 \u4E00\u6A13\u8D70\u5ECA",
      classroom: "\u6821\u820D \xB7 \u4E8C\u5E74\u7D1A\u6559\u5BA4",
      councilHall: "\u6821\u820D \xB7 \u5B78\u751F\u6703\u5BA4\u9580\u524D",
      council: "\u5B78\u751F\u6703\u5BA4",
      library: "\u6821\u820D \xB7 \u5716\u66F8\u9928",
      control: "\u653E\u9001\u5BA4 \xB7 \u4E3B\u63A7\u5BA4",
      broadcast: "\u653E\u9001\u5BA4 \xB7 \u76F4\u64AD\u9304\u97F3\u9593",
      wing: "\u97F3\u6A02\u5802 \xB7 \u821E\u53F0\u5074\u53F0",
      clubEntry: "\u90E8\u5BA4\u68DF \xB7 \u5927\u9580",
      hallway: "\u4E8C\u6A13\u8D70\u5ECA",
      storehouse: "\u90E8\u5BA4\u68DF \xB7 \u5927\u5009\u5EAB\u8207\u8056\u5802\u5340",
      clubEarly: "\u90E8\u5BA4\uFF08103\u3001104 \u671F\uFF09",
      clubroom: "\u90E8\u5BA4\uFF08105 \u671F\uFF09",
      practice: "\u7DF4\u7FD2\u5BA4",
      dormEntry: "\u6B63\u9580\u53E3",
      dormEntrance: "\u4E00\u6A13 \xB7 \u7384\u95DC",
      lounge: "\u4E00\u6A13 \xB7 \u8AC7\u8A71\u5BA4",
      kitchen: "\u4E00\u6A13 \xB7 \u8ABF\u7406\u5BA4",
      bath: "\u4E00\u6A13 \xB7 \u5927\u6D74\u5834",
      dormHall: "\u6A13\u68AF\u8207\u4E8C\u6A13\u8D70\u5ECA",
      dorm: "\u5BEE\u8207\u524D\u5EAD",
      lake: "\u6E56\u8207\u68E7\u6A4B",
      pavilion: "\u65E5\u672C\u5EAD\u5712\u4FEF\u77B0",
      halls: "\u97F3\u6A02\u5802\u8207\u82B1\u5E02",
      dome: "\u9AD4\u80B2\u9928\u7A79\u9802",
    },
    ja: {
      exhibit: "\u6821\u820E\u30FB\u30B9\u30AF\u30FC\u30EB\u30A2\u30A4\u30C9\u30EB\u90E8\u5C55\u793A\u5BA4",
      infirmary: "\u6821\u820E\u30FB\u4FDD\u5065\u5BA4",
      classroom1: "\u6821\u820E\u30FB1\u5E74\u751F\u6559\u5BA4",
      classroom3: "\u6821\u820E\u30FB3\u5E74\u751F\u6559\u5BA4",
      gate: "\u6B63\u9580",
      avenue: "\u685C\u4E26\u6728",
      square: "\u6821\u820E\u524D\u5E83\u5834",
      porch: "\u6821\u820E\u6B63\u9762\u7384\u95A2",
      garden: "\u5C4B\u4E0A\u5EAD\u5712",
      pergola: "\u5C4B\u4E0A\u30FB\u30D1\u30FC\u30B4\u30E9\u3068\u82B1\u58C7",
      court: "\u4E2D\u5EAD",
      market: "\u5C4B\u53F0\u306E\u30E1\u30A4\u30F3\u901A\u308A",
      food: "\u98DF\u5802",
      gallery: "\u6821\u820E\u6E21\u308A\u5ECA\u4E0B",
      terrace: "\u98DF\u5802\u30C6\u30E9\u30B9",
      gym: "\u4F53\u80B2\u9928",
      arcade: "\u4F53\u80B2\u9928\u30D4\u30ED\u30C6\u30A3",
      hall: "\u97F3\u697D\u5802",
      recital: "\u97F3\u697D\u5802\u30A8\u30F3\u30C8\u30E9\u30F3\u30B9",
      stage: "\u91CE\u5916\u30B9\u30C6\u30FC\u30B8",
      club: "\u90E8\u5BA4\u68DF",
      trail: "\u5BEE\u3078\u7D9A\u304F\u5742\u9053",
      dormGate: "\u5BEE\u30FB\u6B63\u9580\u524D",
      bus: "\u6B63\u9580\u30D0\u30B9\u505C",
      hill: "\u5742\u9053\u30FB\u3075\u3082\u3068",
      slope: "\u5742\u9053\u30FB\u4E2D\u8179",
      fountain: "\u5BEE\u524D\u5EAD\u30FB\u5674\u6C34",
      track: "\u30B0\u30E9\u30A6\u30F3\u30C9\u76F4\u7DDA\u30B3\u30FC\u30B9",
      live: "\u30B0\u30E9\u30A6\u30F3\u30C9\u30FB\u30E1\u30A4\u30F3\u30B9\u30C6\u30FC\u30B8",
      backstage: "\u30E1\u30A4\u30F3\u30B9\u30C6\u30FC\u30B8\u88CF",
      lawn: "\u6821\u820E\u88CF\u306E\u829D\u751F",
      shed: "\u6821\u820E\u88CF\u30FB\u7269\u7F6E",
      shore: "\u84EE\u30CE\u6E56\u30FB\u5357\u5CB8",
      pier: "\u84EE\u30CE\u6E56\u30FB\u685F\u6A4B",
      teahouse: "\u65E5\u672C\u5EAD\u5712",
      parking: "\u99D0\u8ECA\u5834",
      hall2: "\u7B2C\u4E8C\u97F3\u697D\u5802",
      music: "\u97F3\u697D\u5802\u30FB\u5BA2\u5E2D\u30DB\u30FC\u30EB",
      musicStage: "\u97F3\u697D\u5802\u30FB\u30B9\u30C6\u30FC\u30B8",
      yae: "\u7B2C\u4E8C\u97F3\u697D\u5802\u30FB\u516B\u91CD\u54B2\u5BA2\u5E2D",
      yaeStage: "\u7B2C\u4E8C\u97F3\u697D\u5802\u30FB\u516B\u91CD\u54B2\u30B9\u30C6\u30FC\u30B8",
      dining: "\u98DF\u5802\u30FB\u5BA2\u5E2D\u3068\u30C6\u30E9\u30B9",
      sports: "\u4F53\u80B2\u9928\u30FB\u30D0\u30B9\u30B1\u30C3\u30C8\u30B3\u30FC\u30C8",
      foyer: "\u6821\u820E\u30FB\u6607\u964D\u53E3",
      schoolHall: "\u6821\u820E\u30FB1\u968E\u5ECA\u4E0B",
      classroom: "\u6821\u820E\u30FB2\u5E74\u751F\u6559\u5BA4",
      councilHall: "\u6821\u820E\u30FB\u751F\u5F92\u4F1A\u5BA4\u524D\u5ECA\u4E0B",
      council: "\u751F\u5F92\u4F1A\u5BA4",
      library: "\u6821\u820E\u30FB\u56F3\u66F8\u5BA4",
      control: "\u653E\u9001\u5BA4\u30FB\u8ABF\u6574\u5BA4",
      broadcast: "\u653E\u9001\u5BA4\u30FB\u914D\u4FE1\u30B9\u30BF\u30B8\u30AA",
      wing: "\u97F3\u697D\u5802\u30FB\u30B9\u30C6\u30FC\u30B8\u8896",
      clubEntry: "\u90E8\u5BA4\u68DF\u30FB1\u968E\u30DB\u30FC\u30EB",
      hallway: "2\u968E\u5ECA\u4E0B",
      storehouse: "\u90E8\u5BA4\u68DF\u30FB\u5927\u5009\u5EAB\u3068\u8056\u5802\u30A8\u30EA\u30A2",
      clubEarly: "\u90E8\u5BA4\uFF08103\u30FB104\u671F\uFF09",
      clubroom: "\u90E8\u5BA4\uFF08105\u671F\uFF09",
      practice: "\u30EC\u30C3\u30B9\u30F3\u5BA4",
      dormEntry: "\u6B63\u9762\u7384\u95A2",
      dormEntrance: "1\u968E\u30FB\u7384\u95A2",
      lounge: "1\u968E\u30FB\u8AC7\u8A71\u5BA4",
      kitchen: "1\u968E\u30FB\u8ABF\u7406\u5BA4",
      bath: "1\u968E\u30FB\u5927\u6D74\u5834",
      dormHall: "\u968E\u6BB5\u30FB2\u968E\u5ECA\u4E0B",
      dorm: "\u5BEE\u3068\u524D\u5EAD",
      lake: "\u84EE\u30CE\u6E56\u3068\u685F\u6A4B",
      pavilion: "\u65E5\u672C\u5EAD\u5712\u30FB\u898B\u4E0B\u308D\u3057",
      halls: "\u97F3\u697D\u5802\u3068\u82B1\u98FE\u308A\u30FB\u5C4B\u53F0\u8857",
      dome: "\u4F53\u80B2\u9928\u30C9\u30FC\u30E0",
    },
    en: {
      exhibit: "School \xB7 Idol Club Exhibit",
      infirmary: "School \xB7 Nurse\u2019s Office",
      classroom1: "School \xB7 Year 1 Classroom",
      classroom3: "School \xB7 Year 3 Classroom",
      gate: "Main Gate",
      avenue: "Cherry Blossom Avenue",
      square: "Front Plaza",
      porch: "School Main Entrance",
      garden: "Rooftop Garden",
      pergola: "Rooftop \xB7 Pergola & Flowerbeds",
      court: "Courtyard",
      market: "Festival Stall Street",
      food: "Cafeteria",
      gallery: "Connecting Walkway",
      terrace: "Cafeteria Terrace",
      gym: "Gymnasium",
      arcade: "Gymnasium Pilotis",
      hall: "Music Hall",
      recital: "Music Hall Porch",
      stage: "Outdoor Stage",
      club: "Club Building",
      trail: "Dorm \xB7 Approach Road",
      dormGate: "Dorm \xB7 Front Gate",
      bus: "Main Gate Bus Stop",
      hill: "Hill Road \xB7 Foot",
      slope: "Hill Road \xB7 Slope",
      fountain: "Dorm Courtyard \xB7 Fountain",
      track: "Track Straightaway",
      live: "Field Main Stage",
      backstage: "Main Stage Backstage",
      lawn: "Back Lawn",
      shed: "Behind School \xB7 Storage Shed",
      shore: "Lake Hasu \xB7 South Shore",
      pier: "Lake Hasu \xB7 Pier",
      teahouse: "Japanese Garden",
      parking: "Parking Lot",
      hall2: "2nd Music Hall",
      music: "Music Hall \xB7 Auditorium",
      musicStage: "Music Hall \xB7 Stage",
      yae: "2nd Music Hall \xB7 Yaesaki Seating",
      yaeStage: "2nd Music Hall \xB7 Yaesaki Stage",
      dining: "Cafeteria \xB7 Dining & Terrace",
      sports: "Gymnasium \xB7 Basketball Court",
      foyer: "School \xB7 Shoe Locker Foyer",
      schoolHall: "School \xB7 1F Corridor",
      classroom: "School \xB7 Year 2 Classroom",
      councilHall: "School \xB7 Outside Student Council",
      council: "Student Council Room",
      library: "School \xB7 Library",
      control: "Broadcast \xB7 Control Room",
      broadcast: "Broadcast \xB7 Livestream Booth",
      wing: "Music Hall \xB7 Stage Wing",
      clubEntry: "Club Building \xB7 Entrance",
      hallway: "2F Hallway",
      storehouse: "Club Building \xB7 Storehouse & Sanctuary",
      clubEarly: "Clubroom (Terms 103\u2013104)",
      clubroom: "Clubroom (Term 105)",
      practice: "Practice Room",
      dormEntry: "Main Entrance",
      dormEntrance: "1F \xB7 Entrance Hall",
      lounge: "1F \xB7 Lounge",
      kitchen: "1F \xB7 Cooking Room",
      bath: "1F \xB7 Bathhouse",
      dormHall: "Stairs & 2F Corridor",
      dorm: "Dormitory & Courtyard",
      lake: "Lake Hasu & Pier",
      pavilion: "Japanese Garden View",
      halls: "Music Hall & Flower Market",
      dome: "Gymnasium Dome",
    },
  };
  var Ix = {
    zh: {
      hall1f: "\u6821\u820D \xB7 \u4E00\u697C\u8D70\u5ECA",
      lobby1f: "\u6821\u820D \xB7 \u4E00\u697C\u5927\u5385",
      stair1f: "\u6821\u820D \xB7 \u697C\u68AF",
      hall2f: "\u6821\u820D \xB7 \u4E8C\u697C\u8D70\u5ECA",
      lobby2f: "\u6821\u820D \xB7 \u4E8C\u697C\u5927\u5385",
      stair2f: "\u6821\u820D \xB7 \u697C\u68AF",
      hall3f: "\u6821\u820D \xB7 \u4E09\u697C\u8D70\u5ECA",
      lobby3f: "\u6821\u820D \xB7 \u4E09\u697C\u5927\u5385",
      stair3f: "\u6821\u820D \xB7 \u697C\u68AF",
      hall4f: "\u6821\u820D \xB7 \u56DB\u697C\u8D70\u5ECA",
      lobby4f: "\u6821\u820D \xB7 \u56DB\u697C\u5927\u5385",
      stair4f: "\u6821\u820D \xB7 \u5929\u53F0\u6E29\u5BA4",
      libraryHall: "\u6821\u820D \xB7 \u56FE\u4E66\u9986\u95E8\u524D",
      dormStair: "\u5BEE \xB7 \u697C\u68AF",
      club1f: "\u90E8\u5BA4\u68DF \xB7 \u4E00\u697C\u95E8\u5385",
      dorm1f: "\u5BEE \xB7 \u4E00\u697C",
      club2f: "\u90E8\u5BA4\u68DF",
      schoolBldg: "\u6821\u820D",
      dormEntrance: "\u5BEE \xB7 \u7384\u5173",
      lounge: "\u5BEE \xB7 \u4E00\u697C\u8C08\u8BDD\u5BA4",
      kitchen: "\u5BEE \xB7 \u8C03\u7406\u5BA4",
      bath: "\u5BEE \xB7 \u5927\u6D74\u573A",
      dormHall: "\u5BEE \xB7 \u4E8C\u697C\u8D70\u5ECA",
      hallway: "\u90E8\u5BA4\u68DF \xB7 \u4E8C\u697C\u8D70\u5ECA",
      clubEarly: "\u90E8\u5BA4\u68DF \xB7 \u90E8\u5BA4\uFF08103\u3001104 \u671F\uFF09",
      clubroom: "\u90E8\u5BA4\u68DF \xB7 \u90E8\u5BA4\uFF08105 \u671F\uFF09",
      yaeBackstage: "\u7B2C\u4E8C\u97F3\u4E50\u5802 \xB7 \u821E\u53F0\u540E\u53F0",
      yaeFoyer: "\u7B2C\u4E8C\u97F3\u4E50\u5802 \xB7 \u95E8\u5385",
    },
    tw: {
      hall1f: "\u6821\u820D \xB7 \u4E00\u6A13\u8D70\u5ECA",
      lobby1f: "\u6821\u820D \xB7 \u4E00\u6A13\u5927\u5EF3",
      stair1f: "\u6821\u820D \xB7 \u6A13\u68AF",
      hall2f: "\u6821\u820D \xB7 \u4E8C\u6A13\u8D70\u5ECA",
      lobby2f: "\u6821\u820D \xB7 \u4E8C\u6A13\u5927\u5EF3",
      stair2f: "\u6821\u820D \xB7 \u6A13\u68AF",
      hall3f: "\u6821\u820D \xB7 \u4E09\u6A13\u8D70\u5ECA",
      lobby3f: "\u6821\u820D \xB7 \u4E09\u6A13\u5927\u5EF3",
      stair3f: "\u6821\u820D \xB7 \u6A13\u68AF",
      hall4f: "\u6821\u820D \xB7 \u56DB\u6A13\u8D70\u5ECA",
      lobby4f: "\u6821\u820D \xB7 \u56DB\u6A13\u5927\u5EF3",
      stair4f: "\u6821\u820D \xB7 \u5929\u53F0\u6EAB\u5BA4",
      libraryHall: "\u6821\u820D \xB7 \u5716\u66F8\u9928\u9580\u524D",
      dormStair: "\u5BEE \xB7 \u6A13\u68AF",
      club1f: "\u90E8\u5BA4\u68DF \xB7 \u4E00\u6A13\u9580\u5EF3",
      dorm1f: "\u5BEE \xB7 \u4E00\u6A13",
      club2f: "\u90E8\u5BA4\u68DF",
      schoolBldg: "\u6821\u820D",
      dormEntrance: "\u5BEE \xB7 \u7384\u95DC",
      lounge: "\u5BEE \xB7 \u4E00\u6A13\u8AC7\u8A71\u5BA4",
      kitchen: "\u5BEE \xB7 \u8ABF\u7406\u5BA4",
      bath: "\u5BEE \xB7 \u5927\u6D74\u5834",
      dormHall: "\u5BEE \xB7 \u4E8C\u6A13\u8D70\u5ECA",
      hallway: "\u90E8\u5BA4\u68DF \xB7 \u4E8C\u6A13\u8D70\u5ECA",
      clubEarly: "\u90E8\u5BA4\u68DF \xB7 \u90E8\u5BA4\uFF08103\u3001104 \u671F\uFF09",
      clubroom: "\u90E8\u5BA4\u68DF \xB7 \u90E8\u5BA4\uFF08105 \u671F\uFF09",
      yaeBackstage: "\u7B2C\u4E8C\u97F3\u6A02\u5802 \xB7 \u821E\u53F0\u5F8C\u53F0",
      yaeFoyer: "\u7B2C\u4E8C\u97F3\u6A02\u5802 \xB7 \u9580\u5EF3",
    },
    ja: {
      hall1f: "\u6821\u820E\u30FB1\u968E\u5ECA\u4E0B",
      lobby1f: "\u6821\u820E\u30FB1\u968E\u30DB\u30FC\u30EB",
      stair1f: "\u6821\u820E\u30FB\u968E\u6BB5",
      hall2f: "\u6821\u820E\u30FB2\u968E\u5ECA\u4E0B",
      lobby2f: "\u6821\u820E\u30FB2\u968E\u30DB\u30FC\u30EB",
      stair2f: "\u6821\u820E\u30FB\u968E\u6BB5",
      hall3f: "\u6821\u820E\u30FB3\u968E\u5ECA\u4E0B",
      lobby3f: "\u6821\u820E\u30FB3\u968E\u30DB\u30FC\u30EB",
      stair3f: "\u6821\u820E\u30FB\u968E\u6BB5",
      hall4f: "\u6821\u820E\u30FB4\u968E\u5ECA\u4E0B",
      lobby4f: "\u6821\u820E\u30FB4\u968E\u30DB\u30FC\u30EB",
      stair4f: "\u6821\u820E\u30FB\u5C4B\u4E0A\u6E29\u5BA4",
      libraryHall: "\u6821\u820E\u30FB\u56F3\u66F8\u5BA4\u524D\u5ECA\u4E0B",
      dormStair: "\u5BEE\u30FB\u968E\u6BB5",
      club1f: "\u90E8\u5BA4\u68DF\u30FB1\u968E\u30DB\u30FC\u30EB",
      dorm1f: "\u5BEE\u30FB1\u968E",
      club2f: "\u90E8\u5BA4\u68DF",
      schoolBldg: "\u6821\u820E",
      dormEntrance: "\u5BEE\u30FB\u7384\u95A2",
      lounge: "\u5BEE\u30FB1\u968E\u8AC7\u8A71\u5BA4",
      kitchen: "\u5BEE\u30FB\u8ABF\u7406\u5BA4",
      bath: "\u5BEE\u30FB\u5927\u6D74\u5834",
      dormHall: "\u5BEE\u30FB2\u968E\u5ECA\u4E0B",
      hallway: "\u90E8\u5BA4\u68DF\u30FB2\u968E\u5ECA\u4E0B",
      clubEarly: "\u90E8\u5BA4\u68DF\u30FB\u90E8\u5BA4\uFF08103\u30FB104\u671F\uFF09",
      clubroom: "\u90E8\u5BA4\u68DF\u30FB\u90E8\u5BA4\uFF08105\u671F\uFF09",
      yaeBackstage: "\u7B2C\u4E8C\u97F3\u697D\u5802\u30FB\u30D0\u30C3\u30AF\u30B9\u30C6\u30FC\u30B8",
      yaeFoyer: "\u7B2C\u4E8C\u97F3\u697D\u5802\u30FB\u30ED\u30D3\u30FC",
    },
    en: {
      hall1f: "School \xB7 1F Corridor",
      lobby1f: "School \xB7 1F Hall",
      stair1f: "School \xB7 Stairs",
      hall2f: "School \xB7 2F Corridor",
      lobby2f: "School \xB7 2F Hall",
      stair2f: "School \xB7 Stairs",
      hall3f: "School \xB7 3F Corridor",
      lobby3f: "School \xB7 3F Hall",
      stair3f: "School \xB7 Stairs",
      hall4f: "School \xB7 4F Corridor",
      lobby4f: "School \xB7 4F Hall",
      stair4f: "School \xB7 Rooftop Greenhouse",
      libraryHall: "School \xB7 Outside the Library",
      dormStair: "Dormitory \xB7 Stairs",
      club1f: "Club Building \xB7 1F Lobby",
      dorm1f: "Dormitory \xB7 1F",
      club2f: "Club Building",
      schoolBldg: "School Building",
      dormEntrance: "Dormitory \xB7 Entrance",
      lounge: "Dormitory \xB7 1F Lounge",
      kitchen: "Dormitory \xB7 Cooking Room",
      bath: "Dormitory \xB7 Bathhouse",
      dormHall: "Dormitory \xB7 2F Corridor",
      hallway: "Club Building \xB7 2F Hallway",
      clubEarly: "Club Building \xB7 Clubroom (103\u2013104)",
      clubroom: "Club Building \xB7 Clubroom (105)",
      yaeBackstage: "2nd Music Hall \xB7 Backstage",
      yaeFoyer: "2nd Music Hall \xB7 Lobby",
    },
  };
  var Dx = {
    zh: {
      gate: "\u6B63\u95E8",
      avenue: "\u6A31\u82B1\u9053",
      school: "\u6821\u820D",
      court: "\u4E2D\u5EAD",
      food: "\u98DF\u5802",
      gym: "\u4F53\u80B2\u9986",
      field: "\u64CD\u573A",
      music: "\u97F3\u4E50\u5802",
      stage: "\u91CE\u5916\u821E\u53F0",
      club: "\u90E8\u5BA4\u68DF",
      hall2: "\u7B2C\u4E8C\u97F3\u4E50\u5802",
      lake: "\u84EE\u30CE\u6E56",
      garden: "\u65E5\u672C\u5EAD\u56ED",
      dorm: "\u5BEE",
    },
    tw: {
      gate: "\u6B63\u9580",
      avenue: "\u6AFB\u82B1\u9053",
      school: "\u6821\u820D",
      court: "\u4E2D\u5EAD",
      food: "\u98DF\u5802",
      gym: "\u9AD4\u80B2\u9928",
      field: "\u64CD\u5834",
      music: "\u97F3\u6A02\u5802",
      stage: "\u6236\u5916\u821E\u53F0",
      club: "\u90E8\u5BA4\u68DF",
      hall2: "\u7B2C\u4E8C\u97F3\u6A02\u5802",
      lake: "\u84EE\u30CE\u6E56",
      garden: "\u65E5\u672C\u5EAD\u5712",
      dorm: "\u5BEE",
    },
    ja: {
      gate: "\u6B63\u9580",
      avenue: "\u685C\u4E26\u6728",
      school: "\u6821\u820E",
      court: "\u4E2D\u5EAD",
      food: "\u98DF\u5802",
      gym: "\u4F53\u80B2\u9928",
      field: "\u30B0\u30E9\u30A6\u30F3\u30C9",
      music: "\u97F3\u697D\u5802",
      stage: "\u91CE\u5916\u30B9\u30C6\u30FC\u30B8",
      club: "\u90E8\u5BA4\u68DF",
      hall2: "\u7B2C\u4E8C\u97F3\u697D\u5802",
      lake: "\u84EE\u30CE\u6E56",
      garden: "\u65E5\u672C\u5EAD\u5712",
      dorm: "\u5BEE",
    },
    en: {
      gate: "Main Gate",
      avenue: "Cherry Avenue",
      school: "School",
      court: "Courtyard",
      food: "Cafeteria",
      gym: "Gymnasium",
      field: "Athletic Field",
      music: "Music Hall",
      stage: "Outdoor Stage",
      club: "Club Building",
      hall2: "2nd Music Hall",
      lake: "Lake Hasu",
      garden: "Japanese Garden",
      dorm: "Dormitory",
    },
  };
  var Nx = {
    zh: {
      out: "\u5BA4\u5916",
      in: "\u5BA4\u5185",
      f1: "\u4E00\u697C",
      f2: "\u4E8C\u697C",
      f3: "\u4E09\u697C",
      f4: "\u56DB\u697C",
      roof: "\u5C4B\u9876",
      room: "\u6210\u5458\u623F\u95F4",
      lone: "\u4F4D\u7F6E\u4E0D\u660E",
    },
    tw: {
      out: "\u5BA4\u5916",
      in: "\u5BA4\u5167",
      f1: "\u4E00\u6A13",
      f2: "\u4E8C\u6A13",
      f3: "\u4E09\u6A13",
      f4: "\u56DB\u6A13",
      roof: "\u5C4B\u9802",
      room: "\u6210\u54E1\u623F\u9593",
      lone: "\u4F4D\u7F6E\u4E0D\u660E",
    },
    ja: {
      out: "\u5C4B\u5916",
      in: "\u5C4B\u5185",
      f1: "1\u968E",
      f2: "2\u968E",
      f3: "3\u968E",
      f4: "4\u968E",
      roof: "\u5C4B\u4E0A",
      room: "\u30E1\u30F3\u30D0\u30FC\u306E\u90E8\u5C4B",
      lone: "\u5834\u6240\u306F\u4E0D\u660E",
    },
    en: {
      out: "Outdoors",
      in: "Indoors",
      f1: "1F",
      f2: "2F",
      f3: "3F",
      f4: "4F",
      roof: "Roof",
      room: "Members' rooms",
      lone: "Location unknown",
    },
  };
  var kx = {
    zh: {
      title: "\u6F2B\u6B65\u83B2",
      loadFailed: "\u6821\u56ED\u52A0\u8F7D\u5931\u8D25\uFF0C\u8BF7\u91CD\u65B0\u6253\u5F00",
      school: "\u84EE\u30CE\u7A7A\u5973\u5B66\u9662",
      tools: { travel: "\u4F20\u9001", camera: "\u76F8\u673A", time: "\u65F6\u6BB5", set: "\u8BBE\u7F6E" },
      mapAria: "\u6253\u5F00\u4F20\u9001\u5730\u56FE",
      close: "\u5173\u95ED",
      where: "\u60F3\u53BB\u54EA\u91CC\uFF1F",
      list: "\u6536\u8D77\u6216\u5C55\u5F00\u5730\u70B9\u5217\u8868",
      listHide: "\u9690\u85CF\u5730\u70B9\u5217\u8868",
      listShow: "\u663E\u793A\u5730\u70B9\u5217\u8868",
      reelHide: "\u6536\u8D77\u4FEF\u77B0\u5217\u8868",
      reelShow: "\u5C55\u5F00\u4FEF\u77B0\u5217\u8868",
      here: "\u73B0\u5728\u5728\u8FD9\u91CC",
      outside: "\u56DE\u5230\u5BA4\u5916",
      moods: { morning: "\u6E05\u6668", day: "\u767D\u663C", dusk: "\u5915\u7167", night: "\u591C\u665A" },
      sceneStates: ["\u5F00\u573A\u5E03\u666F", "\u95ED\u5408\u5E55\u5E03", "\u5C55\u5F00\u5E03\u666F"],
      views: "\u4FEF\u77B0",
      viewAll: "\u5168\u6821",
      viewHint: "\u62D6\u52A8\u65CB\u8F6C\uFF0C\u6EDA\u8F6E\u7F29\u653E",
      viewHintTouch: "\u62D6\u52A8\u65CB\u8F6C\uFF0C\u53CC\u6307\u7F29\u653E",
      shoot: "\u62CD\u4E00\u5F20",
      saved: "\u5DF2\u8BF7\u6C42\u4E0B\u8F7D",
      variantError: "\u6682\u65F6\u65E0\u6CD5\u5207\u6362\u5E03\u7F6E\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",
      photoError: "\u7167\u7247\u751F\u6210\u6216\u5BFC\u51FA\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
      lang: "\u8BED\u8A00",
      look: "\u89C6\u89D2",
      lookSpeed: "\u8F6C\u5934\u901F\u5EA6",
      eye: "\u89C6\u7EBF\u9AD8\u5EA6",
      eyes: ["\u4F4E", "\u6807\u51C6", "\u9AD8"],
      run: "\u5FEB\u8D70\u901F\u5EA6",
      runs: ["\u6162", "\u9002\u4E2D", "\u5FEB"],
      advised: "\u63A8\u8350",
      light: "\u4EAE\u5EA6",
      indoor: "\u5BA4\u5185\u5E03\u7F6E",
      festDay: "\u796D\u5178\u5F53\u5929",
      plainDay: "\u5E73\u65E5",
      invert: "\u4E0A\u4E0B\u53CD\u8F6C",
      input: "\u64CD\u4F5C\u65B9\u5F0F",
      inputs: { auto: "\u81EA\u52A8", touch: "\u89E6\u5C4F", desktop: "\u952E\u9F20" },
      fs: "\u5168\u5C4F",
      androidFsTip: "\u6253\u5F00\u8BBE\u7F6E \u2192 \u5F80\u4E0B\u6ED1 \u2192 \u5168\u5C4F",
      fsOff: "\u9000\u51FA\u5168\u5C4F",
      hide: "\u9690\u85CF\u754C\u9762",
      hidden: "\u70B9\u4E00\u4E0B\u753B\u9762\uFF0C\u754C\u9762\u5C31\u56DE\u6765",
      keysTitle: "\u64CD\u4F5C",
      drag: "\u62D6\u52A8",
      keys: {
        move: "\u884C\u8D70",
        look: "\u8F6C\u5934",
        run: "\u5FEB\u8D70",
        use: "\u95E8\u3001\u6362\u5E03\u7F6E",
        travel: "\u4F20\u9001",
        camera: "\u76F8\u673A",
        time: "\u65F6\u6BB5",
        photo: "\u62CD\u7167",
        home: "\u56DE\u6B63\u95E8",
        back: "\u8FD4\u56DE",
      },
      open: (n) => "\u6253\u5F00" + n + "\u7684\u95E8",
      shut: (n) => "\u5173\u4E0A" + n + "\u7684\u95E8",
      leads: (n) => "\u901A\u5F80" + n,
      shutDoor: "\u5173\u95E8",
      opening: "\u6B63\u5728\u5F00\u95E8\u2026",
      use: {
        trapOpen: "\u6253\u5F00\u821E\u53F0\u673A\u5173",
        trapShut: "\u5173\u4E0A\u821E\u53F0\u673A\u5173",
        clubroom: "\u6362\u6210 105 \u671F\u7684\u5E03\u7F6E",
        clubEarly: "\u6362\u6210 103\u3001104 \u671F\u7684\u5E03\u7F6E",
        scene: (n) => "\u6362\u6210" + n,
      },
      entering: (n) => "\u6B63\u5728\u8FDB\u5165 " + n,
      cancel: "\u53D6\u6D88",
      dormRoom: (n) => n + "\u7684\u623F\u95F4",
      dormDoor: (n) => n + " \u53F7\u95E8",
      roomError: (n) => "\u6682\u65F6\u65E0\u6CD5\u8FDB\u5165" + n + "\uFF0C\u8BF7\u91CD\u8BD5",
      doorError: "\u6682\u65F6\u65E0\u6CD5\u8FDB\u5165\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5",
      retry: "\u518D\u8BD5\u4E00\u6B21",
      fsFailed: "\u6CA1\u80FD\u8FDB\u5165\u5168\u5C4F\uFF0C\u7EE7\u7EED\u5728\u7A97\u53E3\u91CC\u901B",
      portrait: "\u6A2A\u5C4F\u6F2B\u6B65\uFF0C\u89C6\u91CE\u66F4\u5BBD",
      homeRow: "\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55",
      homeTip:
        "\u60F3\u5168\u5C4F\u901B\uFF1F\u53EF\u4EE5\u628A\u6821\u56ED\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55",
      homeHow: "\u770B\u770B\u600E\u4E48\u505A",
      homeTitle: "\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55",
      homeNote:
        "iPhone \u7684\u666E\u901A\u6807\u7B7E\u9875\u4E0D\u80FD\u5168\u5C4F\u3002\u6DFB\u52A0\u4E4B\u540E\uFF0C\u4ECE\u4E3B\u5C4F\u5E55\u56FE\u6807\u6253\u5F00\u5C31\u662F\u5168\u5C4F\u3002",
      homeSteps: [
        "\u7528 <b>Safari</b> \u6253\u5F00\u6821\u56ED\u7F51\u5740",
        "\u70B9\u6309\u5DE5\u5177\u680F\u7684<b>\u300C\u5206\u4EAB\u300D</b>\u6309\u94AE",
        "\u9009\u62E9<b>\u300C\u6DFB\u52A0\u5230\u4E3B\u5C4F\u5E55\u300D</b>",
        "\u6253\u5F00<b>\u300C\u4F5C\u4E3A\u7F51\u9875 App \u6253\u5F00\u300D</b>\uFF08\u6309\u7CFB\u7EDF\u5B9E\u9645\u9009\u9879\u663E\u793A\uFF09",
        "\u70B9\u6309<b>\u300C\u6DFB\u52A0\u300D</b>\uFF0C\u518D\u4ECE\u4E3B\u5C4F\u5E55\u56FE\u6807\u542F\u52A8",
      ],
      placeOutdoors: {
        track: "\u64CD\u573A\u76F4\u9053",
        liveBackstage: "\u4E3B\u821E\u53F0\u540E\u53F0",
        liveStage: "\u64CD\u573A\u4E3B\u821E\u53F0",
        liveSeats: "\u64CD\u573A\u89C2\u4F17\u5E2D",
        recital: "\u97F3\u4E50\u5802\u95E8\u5ECA",
        arcade: "\u4F53\u80B2\u9986\u67B6\u7A7A\u5C42",
        pier: "\u84EE\u30CE\u6E56 \xB7 \u6808\u6865",
        shore: "\u84EE\u30CE\u6E56 \xB7 \u5357\u5CB8",
        lakePath: "\u901A\u5F80\u6E56\u7554\u7684\u5C0F\u5F84",
        shed: "\u6821\u820D\u540E\u65B9 \xB7 \u7269\u7F6E",
        lawn: "\u6821\u820D\u540E\u8349\u576A",
        gallery: "\u6821\u820D\u8FDE\u5ECA",
        terrace: "\u98DF\u5802\u9732\u53F0",
        garden: "\u5C4B\u9876\u82B1\u56ED",
        porch: "\u6821\u820D\u6B63\u5165\u53E3",
        hall2: "\u7B2C\u4E8C\u97F3\u4E50\u5802",
        parking: "\u505C\u8F66\u573A",
        bus: "\u6B63\u95E8\u516C\u4EA4\u7AD9",
        hill: "\u4E0A\u5C71\u8DEF \xB7 \u5C71\u4E0B",
        slope: "\u4E0A\u5C71\u8DEF \xB7 \u5761\u9053",
        fountain: "\u5BEE\u524D\u5EAD",
        dormTrail: "\u901A\u5F80\u5BEE\u7684\u5C71\u8DEF",
        clubFront: "\u90E8\u5BA4\u68DF\u524D",
        teahouse: "\u65E5\u672C\u5EAD\u56ED",
        field: "\u64CD\u573A",
        stage: "\u91CE\u5916\u821E\u53F0",
        market: "\u644A\u4F4D\u4E3B\u8857",
        gate: "\u6B63\u95E8",
        aroundHall: "\u97F3\u4E50\u5802\u5468\u8FB9",
        aroundGym: "\u4F53\u80B2\u9986\u5468\u8FB9",
        aroundFood: "\u98DF\u5802\u5468\u8FB9",
        court: "\u4E2D\u5EAD",
        steps: "\u4E2D\u5EAD\u9636\u68AF",
        square: "\u6821\u820D\u524D\u5E7F\u573A",
        avenue: "\u6A31\u82B1\u9053",
      },
    },
    tw: {
      title: "\u6F2B\u6B65\u84EE",
      loadFailed: "\u6821\u5712\u8F09\u5165\u5931\u6557\uFF0C\u8ACB\u91CD\u65B0\u958B\u555F",
      school: "\u84EE\u30CE\u7A7A\u5973\u5B66\u9662",
      tools: { travel: "\u50B3\u9001", camera: "\u76F8\u6A5F", time: "\u6642\u6BB5", set: "\u8A2D\u5B9A" },
      mapAria: "\u958B\u555F\u50B3\u9001\u5730\u5716",
      close: "\u95DC\u9589",
      where: "\u60F3\u53BB\u54EA\u88E1\uFF1F",
      list: "\u6536\u8D77\u6216\u5C55\u958B\u5730\u9EDE\u5217\u8868",
      listHide: "\u96B1\u85CF\u5730\u9EDE\u5217\u8868",
      listShow: "\u986F\u793A\u5730\u9EDE\u5217\u8868",
      reelHide: "\u6536\u8D77\u4FEF\u77B0\u5217\u8868",
      reelShow: "\u5C55\u958B\u4FEF\u77B0\u5217\u8868",
      here: "\u73FE\u5728\u5728\u9019\u88E1",
      outside: "\u56DE\u5230\u5BA4\u5916",
      moods: { morning: "\u6E05\u6668", day: "\u767D\u5929", dusk: "\u5915\u7167", night: "\u591C\u665A" },
      sceneStates: ["\u958B\u5834\u5E03\u666F", "\u9589\u5E55\u5E03\u666F", "\u5C55\u958B\u5E03\u666F"],
      views: "\u4FEF\u77B0",
      viewAll: "\u5168\u6821",
      viewHint: "\u62D6\u66F3\u65CB\u8F49\uFF0C\u6EFE\u8F2A\u7E2E\u653E",
      viewHintTouch: "\u62D6\u66F3\u65CB\u8F49\uFF0C\u96D9\u6307\u7E2E\u653E",
      shoot: "\u62CD\u4E00\u5F35",
      saved: "\u5DF2\u8981\u6C42\u4E0B\u8F09",
      variantError: "\u66AB\u6642\u7121\u6CD5\u5207\u63DB\u5E03\u7F6E\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u8A66",
      photoError: "\u76F8\u7247\u7522\u751F\u6216\u532F\u51FA\u5931\u6557\uFF0C\u8ACB\u91CD\u8A66",
      lang: "\u8A9E\u8A00",
      look: "\u8996\u89D2",
      lookSpeed: "\u8F49\u982D\u901F\u5EA6",
      eye: "\u8996\u7DDA\u9AD8\u5EA6",
      eyes: ["\u4F4E", "\u6A19\u6E96", "\u9AD8"],
      run: "\u5FEB\u8D70\u901F\u5EA6",
      runs: ["\u6162", "\u9069\u4E2D", "\u5FEB"],
      advised: "\u5EFA\u8B70",
      light: "\u4EAE\u5EA6",
      indoor: "\u5BA4\u5167\u4F48\u7F6E",
      festDay: "\u796D\u5178\u7576\u5929",
      plainDay: "\u5E73\u65E5",
      invert: "\u4E0A\u4E0B\u53CD\u8F49",
      input: "\u64CD\u4F5C\u65B9\u5F0F",
      inputs: { auto: "\u81EA\u52D5", touch: "\u89F8\u63A7", desktop: "\u9375\u76E4\u6ED1\u9F20" },
      fs: "\u5168\u87A2\u5E55",
      androidFsTip: "\u958B\u555F\u8A2D\u5B9A \u2192 \u5F80\u4E0B\u6ED1 \u2192 \u5168\u87A2\u5E55",
      fsOff: "\u96E2\u958B\u5168\u87A2\u5E55",
      hide: "\u96B1\u85CF\u4ECB\u9762",
      hidden: "\u9EDE\u4E00\u4E0B\u756B\u9762\uFF0C\u4ECB\u9762\u5C31\u6703\u56DE\u4F86",
      keysTitle: "\u64CD\u4F5C",
      drag: "\u62D6\u66F3",
      keys: {
        move: "\u884C\u8D70",
        look: "\u8F49\u982D",
        run: "\u5FEB\u8D70",
        use: "\u958B\u95DC\u9580\u3001\u63DB\u5E03\u7F6E",
        travel: "\u50B3\u9001",
        camera: "\u76F8\u6A5F",
        time: "\u6642\u6BB5",
        photo: "\u62CD\u7167",
        home: "\u56DE\u6B63\u9580",
        back: "\u8FD4\u56DE",
      },
      open: (n) => "\u6253\u958B" + n + "\u7684\u9580",
      shut: (n) => "\u95DC\u4E0A" + n + "\u7684\u9580",
      leads: (n) => "\u901A\u5F80" + n,
      shutDoor: "\u95DC\u9580",
      opening: "\u6B63\u5728\u958B\u9580\u2026",
      use: {
        trapOpen: "\u6253\u958B\u821E\u53F0\u6A5F\u95DC",
        trapShut: "\u95DC\u4E0A\u821E\u53F0\u6A5F\u95DC",
        clubroom: "\u63DB\u6210 105 \u671F\u7684\u5E03\u7F6E",
        clubEarly: "\u63DB\u6210 103\u3001104 \u671F\u7684\u5E03\u7F6E",
        scene: (n) => "\u63DB\u6210" + n,
      },
      entering: (n) => "\u6B63\u5728\u9032\u5165 " + n,
      cancel: "\u53D6\u6D88",
      dormRoom: (n) => n + "\u7684\u623F\u9593",
      dormDoor: (n) => n + " \u865F\u623F",
      roomError: (n) => "\u66AB\u6642\u7121\u6CD5\u9032\u5165" + n + "\uFF0C\u8ACB\u91CD\u8A66",
      doorError: "\u66AB\u6642\u7121\u6CD5\u9032\u5165\uFF0C\u8ACB\u7A0D\u5F8C\u91CD\u8A66",
      retry: "\u518D\u8A66\u4E00\u6B21",
      fsFailed:
        "\u7121\u6CD5\u9032\u5165\u5168\u87A2\u5E55\uFF0C\u53EF\u4EE5\u7E7C\u7E8C\u5728\u8996\u7A97\u88E1\u901B",
      portrait: "\u6A6B\u8457\u62FF\uFF0C\u770B\u5F97\u66F4\u5BEC",
      homeRow: "\u52A0\u5165\u4E3B\u756B\u9762",
      homeTip:
        "\u60F3\u7528\u5168\u87A2\u5E55\u901B\uFF1F\u53EF\u4EE5\u628A\u6821\u5712\u52A0\u5165\u4E3B\u756B\u9762",
      homeHow: "\u770B\u770B\u600E\u9EBC\u505A",
      homeTitle: "\u52A0\u5165\u4E3B\u756B\u9762",
      homeNote:
        "iPhone \u7684\u4E00\u822C\u5206\u9801\u7121\u6CD5\u5168\u87A2\u5E55\u3002\u52A0\u5165\u4E4B\u5F8C\uFF0C\u5F9E\u4E3B\u756B\u9762\u5716\u793A\u6253\u958B\u5C31\u662F\u5168\u87A2\u5E55\u3002",
      homeSteps: [
        "\u7528 <b>Safari</b> \u6253\u958B\u6821\u5712\u7DB2\u5740",
        "\u9EDE\u4E00\u4E0B\u5DE5\u5177\u5217\u7684<b>\u300C\u5206\u4EAB\u300D</b>\u6309\u9215",
        "\u9078\u64C7<b>\u300C\u52A0\u5165\u4E3B\u756B\u9762\u300D</b>",
        "\u958B\u555F<b>\u300C\u4EE5\u7DB2\u9801 App \u6253\u958B\u300D</b>\uFF08\u4F9D\u7CFB\u7D71\u5BE6\u969B\u9078\u9805\u986F\u793A\uFF09",
        "\u9EDE\u4E00\u4E0B<b>\u300C\u52A0\u5165\u300D</b>\uFF0C\u518D\u5F9E\u4E3B\u756B\u9762\u5716\u793A\u555F\u52D5",
      ],
      placeOutdoors: {
        track: "\u64CD\u5834\u76F4\u7DDA\u8DD1\u9053",
        liveBackstage: "\u4E3B\u821E\u53F0\u5F8C\u53F0",
        liveStage: "\u64CD\u5834\u4E3B\u821E\u53F0",
        liveSeats: "\u64CD\u5834\u89C0\u773E\u5E2D",
        recital: "\u97F3\u6A02\u5802\u9580\u5ECA",
        arcade: "\u9AD4\u80B2\u9928\u6311\u9AD8\u5C64",
        pier: "\u84EE\u30CE\u6E56 \xB7 \u68E7\u6A4B",
        shore: "\u84EE\u30CE\u6E56 \xB7 \u5357\u5CB8",
        lakePath: "\u901A\u5F80\u6E56\u7554\u7684\u5C0F\u5F91",
        shed: "\u6821\u820D\u5F8C\u65B9 \xB7 \u7269\u7F6E",
        lawn: "\u6821\u820D\u5F8C\u8349\u576A",
        gallery: "\u6821\u820D\u9023\u901A\u8D70\u5ECA",
        terrace: "\u98DF\u5802\u9732\u53F0",
        garden: "\u5C4B\u9802\u82B1\u5712",
        porch: "\u6821\u820D\u6B63\u9580\u53E3",
        hall2: "\u7B2C\u4E8C\u97F3\u6A02\u5802",
        parking: "\u505C\u8ECA\u5834",
        bus: "\u6B63\u9580\u516C\u8ECA\u7AD9",
        hill: "\u4E0A\u5C71\u8DEF \xB7 \u5C71\u4E0B",
        slope: "\u4E0A\u5C71\u8DEF \xB7 \u5761\u9053",
        fountain: "\u5BEE\u524D\u5EAD",
        dormTrail: "\u901A\u5F80\u5BEE\u7684\u5C71\u8DEF",
        clubFront: "\u90E8\u5BA4\u68DF\u524D",
        teahouse: "\u65E5\u672C\u5EAD\u5712",
        field: "\u64CD\u5834",
        stage: "\u6236\u5916\u821E\u53F0",
        market: "\u6524\u4F4D\u5927\u8857",
        gate: "\u6B63\u9580",
        aroundHall: "\u97F3\u6A02\u5802\u5468\u908A",
        aroundGym: "\u9AD4\u80B2\u9928\u5468\u908A",
        aroundFood: "\u98DF\u5802\u5468\u908A",
        court: "\u4E2D\u5EAD",
        steps: "\u4E2D\u5EAD\u968E\u68AF",
        square: "\u6821\u820D\u524D\u5EE3\u5834",
        avenue: "\u6AFB\u82B1\u9053",
      },
    },
    ja: {
      title: "\u84EE\u3092\u6563\u6B69",
      loadFailed:
        "\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u518D\u5EA6\u958B\u3044\u3066\u304F\u3060\u3055\u3044",
      school: "\u84EE\u30CE\u7A7A\u5973\u5B66\u9662",
      tools: {
        travel: "\u79FB\u52D5",
        camera: "\u30AB\u30E1\u30E9",
        time: "\u6642\u9593\u5E2F",
        set: "\u8A2D\u5B9A",
      },
      mapAria: "\u79FB\u52D5\u30DE\u30C3\u30D7\u3092\u958B\u304F",
      close: "\u9589\u3058\u308B",
      where: "\u3069\u3053\u3078\u884C\u304F\uFF1F",
      list: "\u5834\u6240\u306E\u4E00\u89A7\u3092\u958B\u9589",
      listHide: "\u5834\u6240\u306E\u4E00\u89A7\u3092\u96A0\u3059",
      listShow: "\u5834\u6240\u306E\u4E00\u89A7\u3092\u8868\u793A",
      reelHide: "\u30AB\u30E1\u30E9\u306E\u4E00\u89A7\u3092\u96A0\u3059",
      reelShow: "\u30AB\u30E1\u30E9\u306E\u4E00\u89A7\u3092\u8868\u793A",
      here: "\u3044\u307E\u3053\u3053",
      outside: "\u5C4B\u5916\u3078\u623B\u308B",
      moods: { morning: "\u65E9\u671D", day: "\u663C", dusk: "\u5915\u66AE\u308C", night: "\u591C" },
      sceneStates: [
        "\u30AA\u30FC\u30D7\u30CB\u30F3\u30B0\u30BB\u30C3\u30C8",
        "\u9589\u5E55\u30BB\u30C3\u30C8",
        "\u5C55\u958B\u30BB\u30C3\u30C8",
      ],
      views: "\u898B\u4E0B\u308D\u3057",
      viewAll: "\u30AD\u30E3\u30F3\u30D1\u30B9\u5168\u666F",
      viewHint:
        "\u30C9\u30E9\u30C3\u30B0\u3067\u56DE\u8EE2\u3001\u30DB\u30A4\u30FC\u30EB\u3067\u62E1\u5927\u7E2E\u5C0F",
      viewHintTouch:
        "\u30C9\u30E9\u30C3\u30B0\u3067\u56DE\u8EE2\u3001\u30D4\u30F3\u30C1\u3067\u62E1\u5927\u7E2E\u5C0F",
      shoot: "\u64AE\u5F71",
      saved: "\u30C0\u30A6\u30F3\u30ED\u30FC\u30C9\u3092\u958B\u59CB\u3057\u307E\u3057\u305F",
      variantError:
        "\u6A21\u69D8\u66FF\u3048\u304C\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044",
      photoError:
        "\u64AE\u5F71\u307E\u305F\u306F\u66F8\u304D\u51FA\u3057\u306B\u5931\u6557\u3057\u307E\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044",
      lang: "\u8A00\u8A9E",
      look: "\u8996\u70B9",
      lookSpeed: "\u8996\u70B9\u306E\u901F\u3055",
      eye: "\u76EE\u7DDA\u306E\u9AD8\u3055",
      eyes: ["\u4F4E\u3081", "\u6A19\u6E96", "\u9AD8\u3081"],
      run: "\u65E9\u6B69\u304D\u306E\u901F\u3055",
      runs: ["\u3086\u3063\u304F\u308A", "\u3075\u3064\u3046", "\u901F\u3044"],
      advised: "\u304A\u3059\u3059\u3081",
      light: "\u660E\u308B\u3055",
      indoor: "\u5BA4\u5185\u306E\u304B\u3056\u308A",
      festDay: "\u796D\u308A\u5F53\u65E5",
      plainDay: "\u3075\u3060\u3093",
      invert: "\u4E0A\u4E0B\u3092\u53CD\u8EE2",
      input: "\u64CD\u4F5C\u65B9\u6CD5",
      inputs: { auto: "\u81EA\u52D5", touch: "\u30BF\u30C3\u30C1", desktop: "\u30AD\u30FC\u30DC\u30FC\u30C9" },
      fs: "\u5168\u753B\u9762",
      androidFsTip: "\u8A2D\u5B9A \u2192 \u4E0B\u3078\u30B9\u30AF\u30ED\u30FC\u30EB \u2192 \u5168\u753B\u9762",
      fsOff: "\u5168\u753B\u9762\u3092\u7D42\u4E86",
      hide: "UI\u3092\u96A0\u3059",
      hidden: "\u753B\u9762\u3092\u30BF\u30C3\u30D7\u3059\u308B\u3068UI\u304C\u623B\u308A\u307E\u3059",
      keysTitle: "\u64CD\u4F5C",
      drag: "\u30C9\u30E9\u30C3\u30B0",
      keys: {
        move: "\u6B69\u304F",
        look: "\u8996\u70B9",
        run: "\u65E9\u6B69\u304D",
        use: "\u6249\u30FB\u6A21\u69D8\u66FF\u3048",
        travel: "\u79FB\u52D5",
        camera: "\u30AB\u30E1\u30E9",
        time: "\u6642\u9593\u5E2F",
        photo: "\u64AE\u5F71",
        home: "\u6B63\u9580\u3078",
        back: "\u623B\u308B",
      },
      open: (n) => n + "\u306E\u6249\u3092\u958B\u3051\u308B",
      shut: (n) => n + "\u306E\u6249\u3092\u9589\u3081\u308B",
      leads: (n) => n + "\u3078",
      shutDoor: "\u6249\u3092\u9589\u3081\u308B",
      opening: "\u958B\u3051\u3066\u3044\u307E\u3059\u2026",
      use: {
        trapOpen: "\u821E\u53F0\u306E\u4ED5\u639B\u3051\u3092\u958B\u3051\u308B",
        trapShut: "\u821E\u53F0\u306E\u4ED5\u639B\u3051\u3092\u9589\u3081\u308B",
        clubroom: "105\u671F\u306E\u914D\u7F6E\u306B\u3059\u308B",
        clubEarly: "103\u30FB104\u671F\u306E\u914D\u7F6E\u306B\u3059\u308B",
        scene: (n) => n + "\u306B\u3059\u308B",
      },
      entering: (n) => n + " \u3078\u79FB\u52D5\u4E2D",
      cancel: "\u3084\u3081\u308B",
      dormRoom: (n) => n + "\u306E\u90E8\u5C4B",
      dormDoor: (n) => n + "\u53F7\u5BA4",
      roomError: (n) =>
        n +
        "\u306B\u5165\u308C\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044",
      doorError:
        "\u4ECA\u306F\u5165\u308C\u307E\u305B\u3093\u3002\u3057\u3070\u3089\u304F\u3057\u3066\u304B\u3089\u304A\u8A66\u3057\u304F\u3060\u3055\u3044",
      retry: "\u3082\u3046\u4E00\u5EA6",
      fsFailed:
        "\u5168\u753B\u9762\u306B\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3053\u306E\u307E\u307E\u6563\u7B56\u3067\u304D\u307E\u3059",
      portrait: "\u30B9\u30DE\u30DB\u3092\u6A2A\u5411\u304D\u306B\u3057\u3066\u304F\u3060\u3055\u3044",
      homeRow: "\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8FFD\u52A0",
      homeTip:
        "\u5168\u753B\u9762\u3067\u6B69\u304F\u306B\u306F\u3001\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8FFD\u52A0\u3057\u3066\u304F\u3060\u3055\u3044",
      homeHow: "\u3084\u308A\u65B9\u3092\u898B\u308B",
      homeTitle: "\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8FFD\u52A0",
      homeNote:
        "iPhone\u306E\u901A\u5E38\u30BF\u30D6\u306F\u5168\u753B\u9762\u306B\u3067\u304D\u307E\u305B\u3093\u3002\u8FFD\u52A0\u3057\u305F\u3042\u3068\u3001\u30DB\u30FC\u30E0\u753B\u9762\u306E\u30A2\u30A4\u30B3\u30F3\u304B\u3089\u958B\u304F\u3068\u5168\u753B\u9762\u306B\u306A\u308A\u307E\u3059\u3002",
      homeSteps: [
        "<b>Safari</b> \u3067\u30AD\u30E3\u30F3\u30D1\u30B9\u306EURL\u3092\u958B\u304D\u307E\u3059",
        "\u30C4\u30FC\u30EB\u30D0\u30FC\u306E<b>\u300C\u5171\u6709\u300D</b>\u30DC\u30BF\u30F3\u3092\u30BF\u30C3\u30D7\u3057\u307E\u3059",
        "<b>\u300C\u30DB\u30FC\u30E0\u753B\u9762\u306B\u8FFD\u52A0\u300D</b>\u3092\u9078\u629E\u3057\u307E\u3059",
        "<b>\u300CWeb\u30A2\u30D7\u30EA\u3068\u3057\u3066\u958B\u304F\u300D</b>\u3092\u30AA\u30F3\u306B\u3057\u307E\u3059\uFF08\u8868\u793A\u306FiOS\u306E\u30D0\u30FC\u30B8\u30E7\u30F3\u306B\u3088\u308A\u7570\u306A\u308A\u307E\u3059\uFF09",
        "<b>\u300C\u8FFD\u52A0\u300D</b>\u3092\u30BF\u30C3\u30D7\u3057\u3001\u30DB\u30FC\u30E0\u753B\u9762\u306E\u30A2\u30A4\u30B3\u30F3\u304B\u3089\u8D77\u52D5\u3057\u307E\u3059",
      ],
      placeOutdoors: {
        track: "\u30B0\u30E9\u30A6\u30F3\u30C9\u76F4\u7DDA\u30B3\u30FC\u30B9",
        liveBackstage: "\u30E1\u30A4\u30F3\u30B9\u30C6\u30FC\u30B8\u88CF",
        liveStage: "\u30B0\u30E9\u30A6\u30F3\u30C9\u30FB\u30E1\u30A4\u30F3\u30B9\u30C6\u30FC\u30B8",
        liveSeats: "\u30B0\u30E9\u30A6\u30F3\u30C9\u5BA2\u5E2D",
        recital: "\u97F3\u697D\u5802\u30A8\u30F3\u30C8\u30E9\u30F3\u30B9",
        arcade: "\u4F53\u80B2\u9928\u30D4\u30ED\u30C6\u30A3",
        pier: "\u84EE\u30CE\u6E56\u30FB\u685F\u6A4B",
        shore: "\u84EE\u30CE\u6E56\u30FB\u5357\u5CB8",
        lakePath: "\u6E56\u7554\u3078\u7D9A\u304F\u5C0F\u9053",
        shed: "\u6821\u820E\u88CF\u30FB\u7269\u7F6E",
        lawn: "\u6821\u820E\u88CF\u306E\u829D\u751F",
        gallery: "\u6821\u820E\u6E21\u308A\u5ECA\u4E0B",
        terrace: "\u98DF\u5802\u30C6\u30E9\u30B9",
        garden: "\u5C4B\u4E0A\u5EAD\u5712",
        porch: "\u6821\u820E\u6B63\u9762\u7384\u95A2",
        hall2: "\u7B2C\u4E8C\u97F3\u697D\u5802",
        parking: "\u99D0\u8ECA\u5834",
        bus: "\u6B63\u9580\u30D0\u30B9\u505C",
        hill: "\u5742\u9053\u30FB\u3075\u3082\u3068",
        slope: "\u5742\u9053\u30FB\u4E2D\u8179",
        fountain: "\u5BEE\u524D\u5EAD",
        dormTrail: "\u5BEE\u3078\u7D9A\u304F\u5742\u9053",
        clubFront: "\u90E8\u5BA4\u68DF\u524D",
        teahouse: "\u65E5\u672C\u5EAD\u5712",
        field: "\u30B0\u30E9\u30A6\u30F3\u30C9",
        stage: "\u91CE\u5916\u30B9\u30C6\u30FC\u30B8",
        market: "\u5C4B\u53F0\u306E\u30E1\u30A4\u30F3\u901A\u308A",
        gate: "\u6B63\u9580",
        aroundHall: "\u97F3\u697D\u5802\u5468\u8FBA",
        aroundGym: "\u4F53\u80B2\u9928\u5468\u8FBA",
        aroundFood: "\u98DF\u5802\u5468\u8FBA",
        court: "\u4E2D\u5EAD",
        steps: "\u4E2D\u5EAD\u968E\u6BB5",
        square: "\u6821\u820E\u524D\u5E83\u5834",
        avenue: "\u685C\u4E26\u6728",
      },
    },
    en: {
      title: "A Lotus Walk",
      loadFailed: "Unable to load the campus. Please reopen it.",
      school: "Hasunosora Jogakuin",
      tools: { travel: "Travel", camera: "Camera", time: "Time", set: "Settings" },
      mapAria: "Open the travel map",
      close: "Close",
      where: "Where to?",
      list: "Expand or collapse the place list",
      listHide: "Hide the place list",
      listShow: "Show the place list",
      reelHide: "Hide the camera panel",
      reelShow: "Show the camera panel",
      here: "You are here",
      outside: "Go outdoors",
      moods: { morning: "Morning", day: "Day", dusk: "Dusk", night: "Night" },
      sceneStates: ["Opening Set", "Closed Curtain", "Open Set"],
      views: "From above",
      viewAll: "Whole campus",
      viewHint: "Drag to orbit, scroll to zoom",
      viewHintTouch: "Drag to orbit, pinch to zoom",
      shoot: "Take photo",
      saved: "Download requested",
      variantError: "Could not change the room layout. Please try again.",
      photoError: "Could not capture or export the photo. Please try again.",
      lang: "Language",
      look: "Camera",
      lookSpeed: "Look speed",
      eye: "Eye level",
      eyes: ["Low", "Standard", "High"],
      run: "Hurry speed",
      runs: ["Slow", "Medium", "Fast"],
      advised: "Best",
      light: "Brightness",
      indoor: "Indoor decorations",
      festDay: "Festival day",
      plainDay: "Ordinary day",
      invert: "Invert vertical",
      input: "Input",
      inputs: { auto: "Auto", touch: "Touch", desktop: "Keyboard" },
      fs: "Full screen",
      androidFsTip: "Settings \u2192 Scroll down \u2192 Full screen",
      fsOff: "Exit full screen",
      hide: "Hide interface",
      hidden: "Tap the view to bring the interface back",
      keysTitle: "Controls",
      drag: "Drag",
      keys: {
        move: "Walk",
        look: "Look",
        run: "Hurry",
        use: "Doors, layout",
        travel: "Travel",
        camera: "Camera",
        time: "Time",
        photo: "Photo",
        home: "Main gate",
        back: "Back",
      },
      open: (n) => `Open ${n}'s door`,
      shut: (n) => `Close ${n}'s door`,
      leads: (n) => "To " + n,
      shutDoor: "Close door",
      opening: "Opening\u2026",
      use: {
        trapOpen: "Open the trapdoor",
        trapShut: "Close the trapdoor",
        clubroom: "Switch to Term 105 layout",
        clubEarly: "Switch to Terms 103\u2013104 layout",
        scene: (n) => "Switch to " + n,
      },
      entering: (n) => "Entering " + n,
      cancel: "Cancel",
      dormRoom: (n) => n + "'s Room",
      dormDoor: (n) => "Room " + n,
      roomError: (n) => "Unable to enter " + n + ". Please try again.",
      doorError: "Unable to enter. Please try again shortly.",
      retry: "Try again",
      fsFailed: "Full screen is unavailable. You can keep walking in this window",
      portrait: "Rotate for a wider view",
      homeRow: "Add to Home Screen",
      homeTip: "For full screen, add the campus to your Home Screen",
      homeHow: "Show me how",
      homeTitle: "Add to Home Screen",
      homeNote:
        "Regular iPhone tabs cannot go full screen. Once added, open the campus from its Home Screen icon.",
      homeSteps: [
        "Open this campus URL in <b>Safari</b>",
        "Tap the <b>Share</b> button in the toolbar",
        'Select <b>"Add to Home Screen"</b>',
        'Enable <b>"Open as Web App"</b> (as shown by iOS)',
        'Tap <b>"Add"</b> and launch from the Home Screen icon',
      ],
      placeOutdoors: {
        track: "Track Straightaway",
        liveBackstage: "Main Stage Backstage",
        liveStage: "Field Main Stage",
        liveSeats: "Track Spectator Area",
        recital: "Music Hall Porch",
        arcade: "Gymnasium Pilotis",
        pier: "Lake Hasu \xB7 Pier",
        shore: "Lake Hasu \xB7 South Shore",
        lakePath: "Path to Lakeside",
        shed: "Behind School \xB7 Storage Shed",
        lawn: "Back Lawn",
        gallery: "Connecting Walkway",
        terrace: "Cafeteria Terrace",
        garden: "Rooftop Garden",
        porch: "School Main Entrance",
        hall2: "2nd Music Hall",
        parking: "Parking Lot",
        bus: "Main Gate Bus Stop",
        hill: "Hill Road \xB7 Foot",
        slope: "Hill Road \xB7 Slope",
        fountain: "Dorm Courtyard",
        dormTrail: "Road to the Dormitory",
        clubFront: "Front of Club Building",
        teahouse: "Japanese Garden",
        field: "Athletic Field",
        stage: "Outdoor Stage",
        market: "Festival Stall Street",
        gate: "Main Gate",
        aroundHall: "Around Music Hall",
        aroundGym: "Around Gymnasium",
        aroundFood: "Around Cafeteria",
        court: "Courtyard",
        steps: "Courtyard Steps",
        square: "Front Plaza",
        avenue: "Cherry Blossom Avenue",
      },
    },
  };
  var X0 = new Set();
  let mi = $r(localStorage.getItem(q0)) || "zh";
  var Ji = () => mi;
  var Y0 = (n = mi) => or[n] || or.ja;
  function Ux(n) {
    let t = $r(n);
    if (!t || t === mi) return !1;
    if (((mi = t), typeof localStorage < "u"))
      try {
        localStorage.setItem(q0, mi);
      } catch {}
    typeof document < "u" && (document.documentElement.lang = Y0().htmlLang);
    for (let e of X0) e(mi);
    return !0;
  }
  var Me = (n = mi) => kx[n] || kx.ja;
  var _c = (n, t = mi) =>
    n?.startsWith("dorm:") ? Kr(n.slice(5), !1, t) : (Wl[t] || Wl.ja)[n] || Wl.ja[n] || n;
  var Kr = (n, t = !1, e = mi) => {
    let i = b6[n];
    return i ? i.ja.full : n;
  };
  var te = (n, t = mi) => (Ix[t] || Ix.ja)[n] || (Wl[t] || Wl.ja)[n] || n;
  var Fo = (n, t = mi) => (Dx[t] || Dx.ja)[n] || n;
  var uf = (n, t = mi) => (Nx[t] || Nx.ja)[n] || n;
  var Fx = (n, t = mi) =>
    _c(n, t).replace(
      t === "ja"
        ? /^(校舎|部室棟|寮|放送室|音楽堂|第二音楽堂|食堂|体育館|蓮ノ湖|グラウンド|屋上|1階|2階)・/
        : t === "zh"
          ? /^(校舍|部室棟|寮|放送室|音乐堂|第二音乐堂|食堂|体育馆|蓮ノ湖|屋顶|一楼|练习室) · /
          : t === "tw"
            ? /^(校舍|部室棟|寮|放送室|音樂堂|第二音樂堂|食堂|體育館|蓮ノ湖|操場|屋頂|一樓|二樓) · /
            : /^(School|Club Building|Dorm|Broadcast|Music Hall|2nd Music Hall|Cafeteria|Gymnasium|Lake Hasu|Rooftop|1F) · /,
      "",
    );
  var sr = (n) => {
    let t = n.match(/^(.+?)(?: · |・)(.+)$/);
    return t ? [t[2], t[1]] : [n, ""];
  };
  var Ho = -19.4;
  var gateStart = [-2.6, 65];
  var Gv = "hasunosora_fest";
  var Rf = localStorage.getItem(Gv) !== "0";
  var Ti = () => Rf;
  function Wv(n) {
    Rf = !!n;
    try {
      localStorage.setItem(Gv, Rf ? "1" : "0");
    } catch {}
  }
  var $v = "hasunosora_options";
  var fA = { eye: 1, run: 1, light: 1 };
  var dA = [1.45, 1.62, 1.78];
  var pA = [3, 3.5, 5];
  var mA = [2.4, 2.85, 2.85];
  var Nc = (() => {
    try {
      return JSON.parse(localStorage.getItem($v)) ?? {};
    } catch {
      return {};
    }
  })();
  var jv = (n, t) => (t.includes(n) ? n : 1);
  var Hi = {
    eye: jv(Nc.eye, [0, 1, 2]),
    run: Nc.v === 2 ? jv(Nc.run, [0, 1, 2]) : 1,
    light: Nc.light >= 0.6 && Nc.light <= 1.6 ? +Nc.light : fA.light,
  };
  var eo = () => povCurrent?.height ?? dA[Hi.eye];
  var Kv = () => pA[Hi.run];
  var Zv = () => mA[Hi.run];
  var ha = { value: 1 / Hi.light };
  var Qv = () => {};
  function Rm(n, t) {
    ((Hi[n] = t), (ha.value = 1 / Hi.light));
    try {
      localStorage.setItem($v, JSON.stringify({ ...Hi, v: 2 }));
    } catch {}
    Qv();
  }
  var uu = (n, t) => ((n + 222) / 17.5) ** 2 + ((t + 34.5) / 15) ** 2 < 1;
  var fu = (n, t) => Math.abs(n - -343.48) < 36 && Math.abs(t - 243.87) < 33;
  var fd = (n, t) => {
    let e = n - kn.x,
      i = t - kn.z;
    return [kn.cos * e - kn.sin * i, kn.sin * e + kn.cos * i];
  };
  var i5 = "hasunosora_input_pref";
  var o5 = "hasunosora_touch_settings";
  var yd = (n, t, e) => Math.max(t, Math.min(e, n));
  function s5({
    canvas: n,
    pad: t,
    stageProbe: e,
    isBlocked: i,
    isTransitioning: o,
    onUIChange: s,
    onDirty: r,
    onLookStart: a,
    onMovePush: c,
  } = {}) {
    let l = "auto";
    try {
      let O = localStorage.getItem(i5);
      (O === "auto" || O === "touch" || O === "desktop") && (l = O);
    } catch {}
    let h = { sens: 1, invertY: !1 };
    try {
      let O = JSON.parse(localStorage.getItem(o5) || "null");
      if (O && typeof O == "object") {
        let st = O.sens ?? O.sensH;
        (Number.isFinite(st) && (h.sens = yd(st, 0.4, 2)), (h.invertY = !!O.invertY));
      }
    } catch {}
    let u = matchMedia("(pointer: coarse)"),
      f = matchMedia("(pointer: fine)"),
      d = matchMedia("(any-pointer: fine)"),
      g = matchMedia("(any-pointer: coarse)"),
      x = matchMedia("(hover: none)"),
      m = () => "ontouchstart" in window || navigator.maxTouchPoints > 0 || g.matches,
      p = () => (u.matches && !f.matches) || (x.matches && m()),
      y = v(p()),
      b = -9999;
    function v(O = y) {
      return l === "touch" ? !0 : l === "desktop" ? !1 : p() || !!O;
    }
    function w(O, st = "") {
      return O === y ? !1 : ((y = O), Y(), s?.(y, st), !0);
    }
    let M = null,
      T = { x: 0, y: 0 },
      S = { x: 0, y: 0, restX: 0, restY: 0 },
      _ = { x: 0, y: 0 },
      A = 0,
      R = null,
      I = !1,
      U = { x: 0, y: 0 },
      L = null,
      W = { x: 0, y: 0 },
      B = null,
      et = null,
      Z = null,
      rt = 0,
      q = 0,
      pt = !1,
      Ct = new Map(),
      Rt = (O) => {
        try {
          n?.setPointerCapture(O);
        } catch {}
      },
      mt = (O) => {
        try {
          n?.hasPointerCapture?.(O) && n.releasePointerCapture(O);
        } catch {}
      };
    function H() {
      let O = Math.max(1, e?.clientWidth || window.visualViewport?.width || innerWidth),
        st = Math.max(1, e?.clientHeight || window.visualViewport?.height || innerHeight),
        G = 12,
        lt = 12,
        wt = 12,
        Mt = 12;
      if (e) {
        let ht = getComputedStyle(e);
        ((G = parseFloat(ht.paddingTop) || 12),
          (lt = parseFloat(ht.paddingRight) || 12),
          (wt = parseFloat(ht.paddingBottom) || 12),
          (Mt = parseFloat(ht.paddingLeft) || 12));
      }
      return { vw: O, vh: st, t: G, r: lt, b: wt, l: Mt };
    }
    function K(O, st) {
      return st > O * 1.02;
    }
    function $(O, st) {
      let { vw: G, vh: lt } = H();
      return K(G, lt) ? O < G * 0.48 && st >= lt * 0.6 : O < G * 0.4 && st >= lt * 0.4;
    }
    function k(O, st) {
      let { vw: G, vh: lt } = H();
      return O >= G * (K(G, lt) ? 0.48 : 0.4) && st >= 0 && st <= lt;
    }
    function E(O) {
      return O <= 0.12
        ? 0
        : O <= 0.4
          ? ((O - 0.12) / (0.4 - 0.12)) * 1.2
          : 1.2 + ((Math.min(O, 0.85) - 0.4) / (0.85 - 0.4)) * (2.85 - 1.2);
    }
    function C(O, st, G = performance.now()) {
      let lt = Math.hypot(O, st),
        wt = Math.min(1, lt / 38);
      if (((A = wt), wt <= 0.12 || lt < 1e-6)) ((_.x = 0), (_.y = 0), (U.x = 0), (U.y = 0));
      else {
        let Mt = O / lt,
          ht = -st / lt;
        ((_.x = Mt), (_.y = ht));
        let xt = E(wt) / 2.85;
        ((U.x = Mt * xt), (U.y = ht * xt), c?.());
      }
      (V(G), z(O, st, lt));
    }
    function V(O = performance.now()) {
      if (M === null || i?.()) {
        ((R = null), (I = !1));
        return;
      }
      (A > 0.85 ? (R === null && (R = O), O - R >= 300 && (I = !0)) : ((R = null), A < 0.75 && (I = !1)),
        t?.classList.toggle("sprint", I));
    }
    function z(O, st, G) {
      if (!t) return;
      if (M === null) {
        (t.classList.remove("active", "sprint"),
          (t.style.transform = ""),
          t.firstElementChild && (t.firstElementChild.style.transform = ""));
        return;
      }
      t.classList.add("active");
      let lt = S.x - S.restX,
        wt = S.y - S.restY;
      if (((t.style.transform = `translate3d(${lt.toFixed(1)}px,${wt.toFixed(1)}px,0)`), t.firstElementChild)) {
        let Mt = G > 38 && G > 0 ? 38 / G : 1,
          ht = O * Mt,
          ct = st * Mt;
        t.firstElementChild.style.transform = `translate3d(${ht.toFixed(1)}px,${ct.toFixed(1)}px,0)`;
      }
    }
    function N() {
      if (M === null) return;
      let O = M;
      ((M = null),
        (A = 0),
        (_.x = 0),
        (_.y = 0),
        (U.x = 0),
        (U.y = 0),
        (R = null),
        (I = !1),
        mt(O),
        z(0, 0, 0),
        r?.());
    }
    function P(O, st, G, lt = performance.now()) {
      if (L === null) return;
      let wt = L,
        Mt = B;
      if (((L = null), (B = null), mt(wt), !O || !Mt || Mt.disqualified || !Mt.inRightZone)) {
        O || (et = null);
        return;
      }
      if (Mt.movedMax > 8 || lt - Mt.startTime > 280) {
        et = null;
        return;
      }
      et && Mt.startTime - et.upTime <= 300 && Math.hypot(st - et.x, G - et.y) <= 48
        ? ((pt = !0), (et = null), r?.())
        : (et = { upTime: lt, x: st, y: G });
    }
    function Y() {
      if ((Ct.clear(), N(), (B = null), (et = null), L !== null)) {
        let O = L;
        ((L = null), mt(O));
      }
      ((Z = null), (rt = 0), (q = 0), (pt = !1), r?.());
    }
    function ot(O) {
      if (i?.()) return;
      let st = performance.now();
      if (O.pointerType === "mouse") {
        if ((O.sourceCapabilities?.firesTouchEvents && y) || (st - b < 1200 && y)) return;
        (Rt(O.pointerId), (Z = [O.clientX, O.clientY, O.pointerId]), a?.("mouse"));
        return;
      }
      if (O.pointerType === "touch") {
        if (
          (Ct.set(O.pointerId, st),
          B && O.pointerId !== L && O.pointerId !== M && ((B.disqualified = !0), (et = null)),
          Ct.size >= 2)
        )
          for (let [G, lt] of Ct)
            G !== O.pointerId && st - lt < 180 && B && ((B.disqualified = !0), (et = null));
        if (y && M === null && $(O.clientX, O.clientY)) {
          ((M = O.pointerId), Rt(O.pointerId));
          let { vw: G, vh: lt, t: wt, r: Mt, b: ht, l: ct } = H();
          if (t) {
            t.style.transform = "";
            let xt = t.getBoundingClientRect();
            ((S.restX = xt.width ? xt.left + xt.width / 2 : ct + 62),
              (S.restY = xt.height ? xt.top + xt.height / 2 : lt - ht - 62));
          } else ((S.restX = ct + 62), (S.restY = lt - ht - 62));
          ((T.x = O.clientX),
            (T.y = O.clientY),
            (S.x = yd(O.clientX, ct + 62, Math.max(ct + 62, G - Mt - 62))),
            (S.y = yd(O.clientY, wt + 62, Math.max(wt + 62, lt - ht - 62))),
            C(0, 0, st),
            r?.());
          return;
        }
        if (L === null) {
          ((L = O.pointerId), Rt(O.pointerId), (W = { x: O.clientX, y: O.clientY }));
          let G = [...Ct.entries()].some(([lt, wt]) => lt !== O.pointerId && (lt !== M || st - wt < 200));
          ((B = {
            startX: O.clientX,
            startY: O.clientY,
            startTime: st,
            movedMax: 0,
            inRightZone: k(O.clientX, O.clientY),
            disqualified: G,
          }),
            a?.("touch"));
        }
      }
    }
    function it(O) {
      let st = performance.now();
      if (O.pointerType === "mouse") {
        if (!Z || Z[2] !== O.pointerId) return;
        let G = O.clientX - Z[0],
          lt = O.clientY - Z[1];
        ((Z = [O.clientX, O.clientY, O.pointerId]),
          o?.() || ((rt -= G * 0.004 * h.sens), (q -= lt * 0.004 * h.sens * (h.invertY ? -1 : 1)), r?.()));
        return;
      }
      if (O.pointerType === "touch" && !i?.()) {
        if (O.pointerId === M) {
          (C(O.clientX - T.x, O.clientY - T.y, st), r?.());
          return;
        }
        if (O.pointerId === L) {
          let G = O.clientX - W.x,
            lt = O.clientY - W.y;
          if (((W = { x: O.clientX, y: O.clientY }), o?.())) return;
          if (B) {
            let Q = Math.hypot(O.clientX - B.startX, O.clientY - B.startY);
            (Q > B.movedMax && (B.movedMax = Q), Q > 8 && (B.disqualified = !0));
          }
          let { vw: wt, vh: Mt, t: ht, r: ct, b: xt, l: It } = H(),
            Dt = Math.max(240, wt - It - ct),
            Lt = Math.max(180, Mt - ht - xt),
            Xt = h.invertY ? -1 : 1;
          ((rt -= (G / (0.5 * Dt)) * ((100 * Math.PI) / 180) * h.sens),
            (q -= Xt * (lt / (0.5 * Lt)) * ((55 * Math.PI) / 180) * h.sens),
            r?.());
        }
      }
    }
    function at(O, st) {
      if ((Ct.delete(O.pointerId), O.pointerType === "mouse")) {
        Z && Z[2] === O.pointerId && ((Z = null), mt(O.pointerId));
        return;
      }
      let G = performance.now();
      O.pointerId === M ? N() : O.pointerId === L && P(st, O.clientX, O.clientY, G);
    }
    function nt(O) {
      if (O.pointerType === "touch") {
        ((b = performance.now()), l === "auto" && !y && w(!0, "touch-input"));
        return;
      }
      if (O.pointerType === "mouse") {
        if (
          O.sourceCapabilities?.firesTouchEvents ||
          performance.now() - b < 1200 ||
          (!d.matches && f.matches === !1)
        )
          return;
        l === "auto" && y && !p() && w(!1, "mouse-input");
      }
    }
    function dt(O) {
      O.metaKey ||
        O.ctrlKey ||
        O.altKey ||
        (/^(Key[WASD]|Arrow|Shift)/.test(O.code) &&
          l === "auto" &&
          y &&
          !p() &&
          d.matches &&
          performance.now() - b > 1200 &&
          w(!1, "key-input"));
    }
    (n?.addEventListener("pointerdown", ot),
      n?.addEventListener("pointermove", it),
      n?.addEventListener("pointerup", (O) => at(O, !0)),
      n?.addEventListener("pointercancel", (O) => at(O, !1)),
      n?.addEventListener("lostpointercapture", (O) => at(O, !1)),
      window.addEventListener("pointerdown", nt, { capture: !0, passive: !0 }),
      window.addEventListener("keydown", dt, { capture: !0 }),
      window.addEventListener("blur", Y),
      document.addEventListener("visibilitychange", () => {
        document.hidden && Y();
      }));
    let F = K(e?.clientWidth || innerWidth, e?.clientHeight || innerHeight),
      D = () => {
        let { vw: O, vh: st } = H(),
          G = K(O, st);
        G !== F && ((F = G), Y());
      };
    (window.addEventListener("orientationchange", () => {
      ((F = !F), Y());
    }),
      screen.orientation?.addEventListener?.("change", D),
      window.addEventListener("resize", D, { passive: !0 }));
    let J = () => {
      l === "auto" && w(p(), "media-change");
    };
    return (
      u.addEventListener?.("change", J),
      f.addEventListener?.("change", J),
      {
        get touchUI() {
          return y;
        },
        get preference() {
          return l;
        },
        get settings() {
          return { ...h };
        },
        get hasTouch() {
          return m();
        },
        get primaryCoarse() {
          return p();
        },
        get stickActive() {
          return M !== null;
        },
        get lookActive() {
          return L !== null;
        },
        get lookHeld() {
          return L !== null || Z !== null;
        },
        get stickPointerId() {
          return M;
        },
        get lookPointerId() {
          return L;
        },
        get sprinting() {
          return I;
        },
        get stickFrac() {
          return A;
        },
        getMove(O = performance.now()) {
          return (V(O), { x: U.x, y: U.y, sprint: I, active: M !== null });
        },
        consumeLook() {
          let O = { dyaw: rt, dpitch: q, resetPitch: pt };
          return ((rt = 0), (q = 0), (pt = !1), O);
        },
        flushLook() {
          ((rt = 0), (q = 0), (pt = !1));
        },
        clearInputs: Y,
        setPreference(O) {
          if (!(O !== "auto" && O !== "touch" && O !== "desktop")) {
            l = O;
            try {
              localStorage.setItem(i5, l);
            } catch {}
            w(l === "touch" ? !0 : l === "desktop" ? !1 : p(), "pref");
          }
        },
        updateSettings(O) {
          (Number.isFinite(O.sens) && (h.sens = yd(O.sens, 0.4, 2)),
            "invertY" in O && (h.invertY = !!O.invertY));
          try {
            localStorage.setItem(o5, JSON.stringify(h));
          } catch {}
        },
      }
    );
  }
  var Ro = [
    { id: "gate", at: [-2.6, 47], s: [["out", ["gate", "bus", "slope", "hill"]]] },
    { id: "avenue", at: [0, 12], s: [["out", ["avenue"]]] },
    {
      id: "school",
      at: [2, -24],
      s: [
        ["out", ["square", "porch", "gallery", "lawn", "shed"]],
        ["f1", ["foyer", "schoolHall", "exhibit", "infirmary", "library"]],
        ["f2", ["classroom1"]],
        ["f3", ["classroom"]],
        ["f4", ["classroom3", "councilHall", "council", "control", "broadcast"]],
        ["roof", ["garden", "pergola"]],
      ],
    },
    { id: "court", at: [-42, 36], s: [["out", ["court", "market"]]] },
    {
      id: "food",
      at: [-68, -8],
      s: [
        ["out", ["food", "terrace"]],
        ["in", ["dining"]],
      ],
    },
    {
      id: "gym",
      at: [-117, 6],
      s: [
        ["out", ["gym", "arcade"]],
        ["in", ["sports"]],
      ],
    },
    { id: "field", at: [-172, 26], s: [["out", ["live", "track", "backstage"]]] },
    {
      id: "music",
      at: [-97, 66],
      s: [
        ["out", ["recital", "hall"]],
        ["in", ["music", "musicStage", "wing"]],
      ],
    },
    { id: "stage", at: [-80, 117], s: [["out", ["stage"]]] },
    {
      id: "club",
      at: [-170, 112],
      s: [
        ["out", ["club", "clubEntry"]],
        ["f2", ["hallway", "clubEarly", "clubroom"]],
        ["f1", ["storehouse"]],
        ["lone", ["practice"]],
      ],
    },
    {
      id: "hall2",
      at: [192, 30],
      s: [
        ["out", ["hall2", "parking"]],
        ["in", ["yae", "yaeStage"]],
      ],
    },
    { id: "lake", at: [-205, -140], s: [["out", ["shore", "pier"]]] },
    { id: "garden", at: [-218, -38], s: [["out", ["teahouse"]]] },
    {
      id: "dorm",
      at: [-345, 238],
      s: [
        ["out", ["fountain", "dormEntry", "dormGate", "trail"]],
        ["f1", ["dormEntrance", "lounge", "kitchen", "bath"]],
        ["f2", ["dormHall"]],
        [
          "room",
          [
            "kaho",
            "sayaka",
            "rurino",
            "kozue",
            "tsuzuri",
            "megumi",
            "ginko",
            "kosuzu",
            "hime",
            "ceras",
            "izumi",
          ].map((n) => "dorm:" + n),
        ],
      ],
    },
  ];
  var r5 = ["all", "halls", "dome", "lake", "pavilion", "dorm"];
  var j8 = {
    dormStair: "dorm",
    club1f: "club",
    yaeBackstage: "hall2",
    libraryHall: "school",
    yaeFoyer: "hall2",
    ...Object.fromEntries(
      [1, 2, 3, 4].flatMap((n) => ["hall", "lobby", "stair"].map((t) => [t + n + "f", "school"])),
    ),
  };
  var a5 = new Map(Ro.flatMap((n) => n.s.flatMap(([, t]) => t.map((e) => [e, n]))));
  var m2 = (n) => a5.get(n) ?? Ro.find((t) => t.id === j8[n]) ?? null;
  var c5 = [...a5.keys()];
  var Cn = { x: -430, z: -210, w: 830, h: 528.2 };
  var Er = (n, t = "") =>
    `<svg viewBox="0 0 64 64" aria-hidden="true"><g fill="#fff" stroke="#fff" stroke-width="9" stroke-linejoin="round">${n.replace(/ (fill|stroke|stroke-width)="[^"]*"/g, "")}</g>${n}${t}</svg>`;
  var Gi = (n, t, e, i) => `<circle cx="${n}" cy="${t}" r="${e}" fill="${i}"/>`;
  var bd = (n, t, e, i, o, s, r = 0) =>
    Array.from({ length: o }, (a, c) => {
      let l = (c / o) * Math.PI * 2 + r;
      return Gi((n + Math.cos(l) * e).toFixed(1), (t + Math.sin(l) * e).toFixed(1), i, s);
    }).join("");
  var g2 = (n) => {
    let [t, e] = n ? ["#f07fae", "#e4639a"] : ["#5cbb92", "#3fa37b"];
    return Er(
      `<path d="M32 55C32 55 14 39.5 14 26A18 18 0 0 1 50 26C50 39.5 32 55 32 55Z" fill="${t}"/><path d="M32 55C32 55 17 42 14.5 30Q32 37 49.5 30C47 42 32 55 32 55Z" fill="${e}"/>`,
      bd(32, 25, 5.2, 5, 4, "#fff", 0.785) + Gi(32, 25, 2.6, t),
    );
  };
  var u5 = () =>
    Er(
      '<path d="M12 21V16H22V21Z" fill="#d24f86"/><path d="M27 21L30 12.5H45L48 21Z" fill="#d24f86"/><path d="M11 19H53A6 6 0 0 1 59 25V46A6 6 0 0 1 53 52H11A6 6 0 0 1 5 46V25A6 6 0 0 1 11 19Z" fill="#f07fae"/><path d="M5 38H59V46A6 6 0 0 1 53 52H11A6 6 0 0 1 5 46Z" fill="#e4639a"/>',
      Gi(37.5, 35, 13.5, "#fff") +
        Gi(37.5, 35, 9.5, "#1f4a3d") +
        '<path d="M31 33A7 7 0 0 1 37 28.5" fill="none" stroke="#9fe0c6" stroke-width="3" stroke-linecap="round"/><rect x="10" y="25" width="9" height="5" rx="2.5" fill="#fff"/>',
    );
  var x2 = () => Er(bd(32, 32, 15, 8.4, 6, "#b9d24a") + Gi(32, 32, 15, "#cbe05c"), Gi(32, 32, 7, "#fff"));
  var wd = (n) =>
    (
      ({
        morning: () =>
          Er(
            bd(32, 36, 15, 4.6, 9, "#ffd970", 3.14) +
              Gi(32, 36, 12, "#ffc94d") +
              '<path d="M8 40H56V48A6 6 0 0 1 50 54H14A6 6 0 0 1 8 48Z" fill="#8fd6c0"/>',
          ),
        day: () => Er(bd(32, 32, 17, 5.2, 9, "#ffd970") + Gi(32, 32, 14, "#f8c63f")),
        dusk: () =>
          Er(
            '<path d="M12 40A20 20 0 0 1 52 40Z" fill="#f58a4b"/><rect x="8" y="42" width="48" height="5" rx="2.5" fill="#ea6a9e"/><rect x="17" y="50" width="30" height="4.5" rx="2.2" fill="#ea6a9e"/>',
          ),
        night: () =>
          Er(
            '<path d="M42 12A21 21 0 1 0 52 40A17 17 0 0 1 42 12Z" fill="#7f9be0"/>',
            Gi(46, 22, 2.8, "#fff") + Gi(52, 30, 1.8, "#fff"),
          ),
      })[n] ?? (() => "")
    )();
  var l5 = (n, t) =>
    `<path d="M20 20L44 44M44 20L20 44" stroke="${n}" stroke-width="${t}" stroke-linecap="round" fill="none"/>`;
  var h5 = () => `<svg viewBox="0 0 64 64" aria-hidden="true">${l5("#fff", 19)}${l5("#ea6a9e", 9)}</svg>`;
  var f5 = () =>
    Er(
      '<rect x="26" y="17" width="26" height="7" rx="3.5" fill="#3fa37b"/><rect x="26" y="29" width="26" height="7" rx="3.5" fill="#3fa37b"/><rect x="26" y="41" width="26" height="7" rx="3.5" fill="#3fa37b"/>' +
        Gi(15, 20.5, 4.6, "#f07fae") +
        Gi(15, 32.5, 4.6, "#f07fae") +
        Gi(15, 44.5, 4.6, "#f07fae"),
    );
  var v2 = () =>
    '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 17L6 1Q17 -5 28 1Z" fill="#fff" opacity=".6"/><path d="M17 7L25 26L17 21.5L9 26Z" fill="#ea6a9e" stroke="#fff" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/></svg>';
  var sl = ["morning", "day", "dusk", "night"];
  var K8 = { zh: 11, tw: 11, ja: 11, en: 20 };
  var rl = (n, t) => [(n - Cn.x) / Cn.w, (t - Cn.z) / Cn.h];
  var Pu = (n, t, e) => Math.max(t, Math.min(e, n));
  var d5 = (n) => {
    try {
      if (sessionStorage.getItem(n)) return !1;
      sessionStorage.setItem(n, "1");
    } catch {}
    return !0;
  };
  function p5({ root: n, canvas: t, input: e, asset: i, getState: o, actions: s, onResize: r }) {
    let a = document.getElementById("pad");
    n.innerHTML = `<section id="travel" hidden><div id="world"><img alt=""></div>${Ro.map((Q) => `<div class="pin" data-id="${Q.id}"><button type="button"></button></div>`).join("")}<div class="pin" id="me">${v2()}</div></section>
 <div id="flash"></div><div id="veil" hidden></div>
 <div id="safe"><button id="mini" type="button"><canvas width="256" height="256"></canvas>${v2()}</button>
 <div id="sign"><b class="st"></b><span class="st"></span></div><div id="tools"></div>
 <div id="arrive"><b class="st"></b><span class="st"></span></div><div id="hint"></div><div id="prompt" hidden></div>
 <div id="title" hidden><b class="st"></b><span class="st"></span></div>
 <div id="drawer" class="paper" hidden></div><button id="list" type="button" hidden>${f5()}</button><section id="reel" class="paper" hidden></section>
 <section id="dial" class="paper" hidden></section><section id="set" class="paper" hidden></section><section id="home" class="paper" role="dialog" hidden></section>
 <div id="print"><img alt=""><span></span></div><button id="close" type="button" hidden>${h5()}</button><div id="toast" class="paper" role="status" hidden></div>
 <div id="rotateTip" role="status" hidden><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="10" width="20" height="12" rx="2.5"/><path d="M18.5 15v2M5 6a8 8 0 0 1 13 0m-4 0h4V2"/></svg><span></span></div></div>`;
    let c = (Q) => n.querySelector(Q);
    c("#hint").after(a);
    const music = document.getElementById("campusMusic");
    if (music) n.append(music);
    let l = Object.fromEntries(
        [
          "travel",
          "world",
          "flash",
          "veil",
          "mini",
          "sign",
          "tools",
          "arrive",
          "hint",
          "prompt",
          "title",
          "drawer",
          "list",
          "reel",
          "dial",
          "set",
          "home",
          "print",
          "close",
          "toast",
          "rotateTip",
          "me",
        ].map((Q) => [Q, c("#" + Q)]),
      ),
      h = [...n.querySelectorAll(".pin[data-id]")],
      u = l.mini.querySelector("canvas").getContext("2d"),
      f = null,
      d = !1,
      g = "gate",
      x = null,
      m = {},
      p = null,
      y = !1,
      b = 0,
      v = 0,
      w = 0,
      M = -9999,
      T = !1,
      S = (Q, gt) => m[Q] !== gt && ((m[Q] = gt), !0),
      _ = {},
      A = {},
      R = (Q) => (_[Q] ??= i("ui-" + Q) ?? "data:,"),
      I = (Q) => R("t-" + Q.replace(":", "_"));
    function U(Q) {
      return (
        A[Q] ||
          ((A[Q] = new Image()),
          (A[Q].onload = () => {
            m.mini = null;
          }),
          (A[Q].src = R("map-" + Q))),
        A[Q]
      );
    }
    let L = document.getElementById("stageProbe");
    function W() {
      return {
        w: Math.max(1, Math.round(L.clientWidth || innerWidth)),
        h: Math.max(1, Math.round(L.clientHeight || innerHeight)),
      };
    }
    function B() {
      let { w: Q, h: gt } = W(),
        tt = Math.min(Q, gt) < 560 && Math.max(Q, gt) < 1e3;
      (n.classList.toggle("phone", tt),
        n.classList.toggle("tall", tt && gt > Q),
        n.style.setProperty("--u", tt ? ".62" : String(Pu(gt / 860, 0.82, 1.15))),
        f === "travel" && dt());
    }
    let et = 0,
      Z = () => {
        et ||= requestAnimationFrame(() => {
          ((et = 0), r(), B(), K());
        });
      };
    for (let [Q, gt] of [
      [window, "resize"],
      [window, "orientationchange"],
      [window.visualViewport, "resize"],
      [screen.orientation, "change"],
    ])
      Q?.addEventListener?.(gt, Z, { passive: !0 });
    globalThis.ResizeObserver && new ResizeObserver(Z).observe(L);
    let rt = /iPhone|iPod/i.test(navigator.userAgent || ""),
      q = navigator.userAgentData?.platform === "Android" || /Android/i.test(navigator.userAgent),
      pt = () => !!(matchMedia("(display-mode: standalone)").matches || navigator.standalone === !0),
      Ct = () => full;
    function Rt() {
      return true;
    }
    let mt = () => false;
    function H() {
      send("fullscreen");
    }
    for (let Q of ["fullscreenchange", "webkitfullscreenchange"])
      document.addEventListener(Q, () => {
        if (!Ct() && ((M = performance.now()), T)) {
          T = !1;
          try {
            screen.orientation.unlock();
          } catch {}
        }
        (f === "set" && xt(), Z());
      });
    function K() {
      let { w: Q, h: gt } = W(),
        tt = e.touchUI && !f && !d && !document.getElementById("loading");
      if (((l.rotateTip.hidden = !tt || gt <= Q), !!tt)) {
        if (gt > Q) {
          (l.toast.classList.contains("fsGuide") && $(""),
            (l.rotateTip.lastElementChild.textContent = Me().portrait));
          return;
        }
        if (l.toast.hidden) {
          if (mt())
            d5("hasunosora_home_tip") &&
              $(Me().homeTip, { fsGuide: !0, ms: 9e3, actions: [[Me().homeHow, () => C("home")]] });
          else if (q && Rt()) {
            if (pt() || Ct() || matchMedia("(display-mode: fullscreen)").matches) return;
            if (d5("hasunosora_android_fs_tip")) {
              let St = Me();
              $(St.androidFsTip, {
                fsGuide: !0,
                ms: 9e3,
                actions: [
                  [
                    St.tools.set,
                    () => {
                      C("set");
                      let ut = l.set.querySelector('[data-a="fs"]');
                      ut && (l.set.scrollTop = ut.offsetTop - (l.set.clientHeight - ut.offsetHeight) / 2);
                    },
                  ],
                ],
              });
            }
          }
        }
      }
    }
    function $(Q, { ms: gt = 3600, actions: tt = [], fsGuide: St = !1 } = {}) {
      (l.toast.classList.toggle("fsGuide", St),
        clearTimeout(v),
        (l.toast.hidden = !Q),
        Q &&
          (l.toast.replaceChildren(
            Object.assign(document.createElement("span"), { textContent: Q }),
            ...tt.map(([ut, bt]) => {
              let At = Object.assign(document.createElement("button"), { type: "button", textContent: ut });
              return (
                (At.onclick = () => {
                  ($(""), bt());
                }),
                At
              );
            }),
          ),
          (l.toast.style.animation = "none"),
          l.toast.offsetWidth,
          (l.toast.style.animation = ""),
          (v = setTimeout(() => {
            l.toast.hidden = !0;
          }, gt))));
    }
    let k = (Q) => Q.length > K8[Ji()];
    function E({ name: Q, sub: gt }) {
      ((l.arrive.children[0].textContent = Q),
        (l.arrive.children[1].textContent = gt || Me().school),
        (l.arrive.className = k(Q) ? "long" : ""),
        l.arrive.offsetWidth,
        l.arrive.classList.add("go"),
        n.classList.add("arr"),
        clearTimeout(b),
        (b = setTimeout(() => {
          (l.arrive.classList.remove("go"), n.classList.remove("arr"));
        }, 2600)));
    }
    function C(Q) {
      let gt = o();
      gt.overview && Q !== "camera" && ((x = null), s.view(null));
      let tt = f;
      ((f = Q), N(!1), Q && $(""));
      let St = Q === "travel" || Q === "camera";
      (n.classList.toggle("full", St),
        n.classList.toggle("pop", Q === "time" || Q === "set"),
        (l.travel.hidden = l.drawer.hidden = Q !== "travel"),
        Q === "camera" && tt !== "camera" && l.reel.classList.remove("gone"),
        at(),
        (l.reel.hidden = Q !== "camera"),
        (l.dial.hidden = Q !== "time"),
        (l.set.hidden = Q !== "set"),
        (l.home.hidden = l.veil.hidden = Q !== "home"),
        (l.close.hidden = !St && Q !== "home"),
        Q && (l.arrive.classList.remove("go"), n.classList.remove("arr")),
        (Q === "travel" || Q === "home") && s.pause(),
        tripMenu(Q === "travel"),
        Q === "travel" && (tt !== "travel" && ((g = gt.place.home ?? "gate"), (nt.z = 1)), dt(!0)),
        Q === "camera" && O(!0),
        Q === "time" && ht(),
        Q === "set" && xt(),
        Q === "home" && It(),
        ot(),
        P(),
        K(),
        s.dirty());
    }
    let V = (Q) => C(f === Q ? null : Q);
    function z() {
      return d ? (N(!1), !0) : f ? (C(null), !0) : !1;
    }
    function N(Q) {
      d !== Q && ((d = Q), n.classList.toggle("hide", Q), $(Q ? Me().hidden : "", { ms: 2200 }), K());
    }
    function P() {
      let Q = Me(),
        { mood: gt } = o();
      S("tools", [Ji(), gt, f].join()) &&
        ((l.tools.innerHTML = [
          ["travel", g2(), "T"],
          ["camera", u5(), "C"],
          ["time", wd(gt), "1\u20134"],
          ["set", x2(), ""],
        ]
          .map(
            ([tt, St, ut]) =>
              `<button type="button" class="tool" data-p="${tt}" aria-label="${Q.tools[tt]}" aria-expanded="${f === tt}">${St}<em class="st">${Q.tools[tt]}${ut && "\u3000" + ut}</em></button>`,
          )
          .join("")),
        l.mini.setAttribute("aria-label", Q.mapAria),
        l.close.setAttribute("aria-label", Q.close));
    }
    function Y() {
      let Q = Me();
      l.hint.innerHTML = [
        ["W A S D", Q.keys.move],
        [Q.drag, Q.keys.look],
        ["Shift", Q.keys.run],
      ]
        .map(([gt, tt]) => `<span class="st"><span class="key">${gt}</span>${tt}</span>`)
        .join("");
    }
    function ot() {
      let Q = Me(),
        gt = o();
      ((l.title.hidden = f !== "travel" && !(f === "camera" && gt.overview)),
        (l.title.children[0].textContent = f === "travel" ? Q.where : x && x !== "all" ? _c(x) : Q.viewAll),
        (l.title.children[1].textContent = f === "travel" ? "" : e.touchUI ? Q.viewHintTouch : Q.viewHint));
    }
    function it(Q) {
      if (kanazawa) {
        l.mini.lastElementChild.style.transform =
          "rotate(" + ((kanazawa.north ?? 242) - ((spectator?.angle ?? pn) * 180) / Math.PI) + "deg)";
        return;
      }
      let { p: gt, room: tt, mood: St, yaw: ut } = Q,
        bt = l.mini.lastElementChild;
      bt.style.transform = `rotate(${-ut}rad)`;
      let At = tt ? null : U(St);
      if (
        !S(
          "mini",
          [
            gt.x.toFixed(2),
            gt.z.toFixed(2),
            gt.y.toFixed(1),
            St,
            tt?.key,
            Ji(),
            Q.doorsOpen,
            !!At?.complete,
          ].join(),
        )
      )
        return;
      let Pt = !!tt?.plot,
        Bt = Pt ? 520 : 256,
        ie = Pt ? 560 : 256;
      (n.classList.toggle("plan", Pt),
        l.mini.classList.toggle("in", !!tt),
        u.canvas.width !== Bt && ((u.canvas.width = Bt), (u.canvas.height = ie)),
        u.setTransform(1, 0, 0, 1, 0, 0),
        (u.fillStyle = tt
          ? St === "night"
            ? "#31445f"
            : "#b5dbc5"
          : ({ night: "#101f2c", dusk: "#7c6a44" }[St] ?? "#4f8a2c")),
        u.fillRect(0, 0, Bt, ie));
      let re = [Bt / 2, ie / 2];
      if (tt)
        if (Pt) re = tt.plot(u, gt, Bt, ie, St === "night", getComputedStyle(n).fontFamily);
        else {
          u.fillStyle = St === "night" ? "#c9b9c9" : "#fbd5e2";
          for (let ne = -32; ne < 32; ne++)
            for (let Ue = -32; Ue < 32; Ue++)
              tt.floor(gt.x + ne * 0.25, gt.z + Ue * 0.25, gt.y) !== null &&
                u.fillRect(128 + ne * 4, 128 + Ue * 4, 4.5, 4.5);
        }
      else {
        if (!At.complete || !At.naturalWidth) return;
        let [ne, Ue] = rl(gt.x, gt.z),
          He = 256 / 104;
        u.drawImage(At, 128 - ne * Cn.w * He, 128 - Ue * Cn.h * He, Cn.w * He, Cn.h * He);
      }
      ((bt.style.left = (re[0] / Bt) * 100 + "%"), (bt.style.top = (re[1] / ie) * 100 + "%"));
    }
    function at() {
      let Q = f === "travel" ? l.drawer : f === "camera" ? l.reel : null;
      ((l.list.hidden = !Q?.classList.contains("gone")),
        l.list.setAttribute("aria-label", f === "camera" ? Me().reelShow : Me().listShow));
    }
    let nt = { x: 0, y: 0, w: 1, h: 1, z: 1, fw: 1, fh: 1 };
    function dt(Q = !1) {
      let gt = Me(),
        tt = o(),
        St = Ro.find((Bt) => Bt.id === g),
        ut = Ji(),
        bt = tt.place.home,
        At = !tt.room && !tt.loading,
        Pt = s.current();
      ((l.world.firstElementChild.src = R("map-" + tt.mood)),
        (l.drawer.innerHTML =
          `<h2><span>${Fo(St.id)}</span><button type="button" class="fold" aria-label="${gt.list}" aria-expanded="${!l.drawer.classList.contains("up")}">${Fo(St.id)}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button type="button" class="min" aria-label="${gt.listHide}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></h2>` +
          (tt.room || tt.loading || tt.roofTrip
            ? `<button type="button" class="walk out">${gt.outside}</button>`
            : "") +
          `<div class="scroll">${St.s.map(([Bt, ie]) => `<h3>${uf(Bt)}</h3><div class="cards${Bt === "room" ? " three" : ""}">${ie.map((re) => `<button type="button" class="card${re === Pt ? " cur" : ""}" data-k="${re}" data-here="${gt.here}"><img alt="" src="${I(re)}">${Fx(re)}</button>`).join("")}</div>`).join("")}</div>`),
        h.forEach((Bt, ie) => {
          let re = Ro[ie],
            ne = re.id === g;
          ((Bt.className = "pin" + (ne ? " sel" : "") + (re.id === bt && !At ? " here" : "")),
            (Bt.firstElementChild.innerHTML = `${g2(ne)}<b class="st">${Fo(re.id, ut)}</b>`),
            Bt.firstElementChild.setAttribute("aria-pressed", ne));
        }),
        (l.me.hidden = !At),
        (l.me.firstElementChild.style.transform = `rotate(${-tt.yaw}rad)`),
        (l.me.className = "pin here"),
        F(Q));
    }
    function F(Q) {
      let gt = n.clientWidth,
        tt = n.clientHeight,
        St = l.drawer.getBoundingClientRect(),
        ut = n.getBoundingClientRect(),
        bt = n.classList.contains("tall"),
        At = n.classList.contains("phone"),
        Pt = l.drawer.classList.contains("gone");
      ((nt.fw = bt || Pt ? gt : St.left - ut.left), (nt.fh = bt && !Pt ? St.top - ut.top : tt));
      let Bt = Math.max((bt ? gt : St.left - ut.left) / (At ? (bt ? 170 : 290) : 480), gt / Cn.w, tt / Cn.h);
      ((nt.min = Math.min(1, (Math.max(gt / Cn.w, tt / Cn.h) * 1.06) / Bt)), (nt.z = Math.max(nt.z, nt.min)));
      let ie = Ro.find((Ue) => Ue.id === g),
        [re, ne] = rl(...ie.at);
      ((nt.w = Cn.w * Bt * nt.z),
        (nt.h = Cn.h * Bt * nt.z),
        (nt.x = nt.fw / 2 - re * nt.w),
        (nt.y = nt.fh * 0.52 - ne * nt.h),
        D(Q, [[re, ne]]));
    }
    function D(Q, gt = Ro.map((tt) => rl(...tt.at))) {
      let tt = o(),
        St = n.clientWidth,
        ut = n.clientHeight,
        bt = (He) => Math.max(...gt.map((lo) => lo[He])),
        At = 70,
        Pt = (He, lo) => Math.max(0, (He - lo) / 2),
        Bt = Pt(St, nt.w),
        ie = Pt(ut, nt.h),
        re = !l.drawer.classList.contains("gone") && !l.drawer.classList.contains("up");
      ((nt.x = Pu(nt.x, Math.min(Bt || St - nt.w, re ? nt.fw - At - bt(0) * nt.w : St), Bt)),
        (nt.y = Pu(nt.y, Math.min(ie || ut - nt.h, re ? nt.fh - At - bt(1) * nt.h : ut), ie)),
        l.travel.classList.toggle("ease", Q),
        (l.world.style.width = nt.w + "px"),
        (l.world.style.height = nt.h + "px"),
        (l.world.style.transform = `translate(${nt.x}px,${nt.y}px)`),
        h.forEach((He, lo) => {
          let [Lr, Li] = rl(...Ro[lo].at);
          He.style.transform = `translate(${nt.x + Lr * nt.w}px,${nt.y + Li * nt.h}px)`;
        }),
        J());
      let [ne, Ue] = rl(tt.p.x, tt.p.z);
      l.me.style.transform = `translate(${nt.x + ne * nt.w}px,${nt.y + Ue * nt.h}px)`;
    }
    function J() {
      let Q = nt.w / Cn.w,
        gt = Q < 1.5,
        tt = gt ? Pu(0.62 + (Q - 0.4) * 0.34, 0.62, 1) : 1,
        St = [];
      l.travel.style.setProperty("--pin", tt.toFixed(3));
      let ut = h
        .map((bt, At) => [bt, At])
        .sort(
          ([bt], [At]) =>
            At.classList.contains("sel") +
            At.classList.contains("here") -
            bt.classList.contains("sel") -
            bt.classList.contains("here"),
        );
      for (let [bt, At] of ut) {
        let [Pt, Bt] = rl(...Ro[At].at),
          ie = nt.x + Pt * nt.w,
          re = nt.y + Bt * nt.h,
          ne = ((Fo(Ro[At].id).length * (Ji() === "en" ? 7.5 : 14) + 8) * tt) / 2,
          Ue = gt && St.some((He) => Math.abs(He[0] - ie) < He[2] + ne && Math.abs(He[1] - re) < 19 * tt);
        (bt.classList.toggle("mute", Ue), Ue || St.push([ie, re, ne]));
      }
    }
    {
      let Q = new Map(),
        gt = 0,
        tt = 0,
        St = (bt, At, Pt) => {
          let Bt = Pu(nt.z * bt, nt.min ?? 1, 3),
            ie = Bt / nt.z;
          ((nt.z = Bt),
            (nt.w *= ie),
            (nt.h *= ie),
            (nt.x = At - (At - nt.x) * ie),
            (nt.y = Pt - (Pt - nt.y) * ie),
            D(!1));
        };
      (l.travel.addEventListener("pointerdown", (bt) => {
        (Q.size || (gt = 0), Q.set(bt.pointerId, [bt.clientX, bt.clientY]), (tt = 0));
      }),
        window.addEventListener("pointermove", (bt) => {
          let At = Q.get(bt.pointerId);
          if (!At) return;
          let Pt = bt.clientX - At[0],
            Bt = bt.clientY - At[1];
          if (((gt += Math.hypot(Pt, Bt)), (At[0] = bt.clientX), (At[1] = bt.clientY), Q.size === 2)) {
            let [ie, re] = [...Q.values()],
              ne = Math.hypot(ie[0] - re[0], ie[1] - re[1]);
            (tt && St(ne / tt, (ie[0] + re[0]) / 2, (ie[1] + re[1]) / 2), (tt = ne));
          } else gt > 5 && ((nt.x += Pt), (nt.y += Bt), D(!1));
        }));
      let ut = (bt) => {
        (Q.delete(bt.pointerId), (tt = 0));
      };
      (window.addEventListener("pointerup", ut),
        window.addEventListener("pointercancel", ut),
        l.travel.addEventListener(
          "wheel",
          (bt) => {
            (bt.preventDefault(), St(Math.exp(-bt.deltaY * 0.0015), bt.clientX, bt.clientY));
          },
          { passive: !1 },
        ),
        l.travel.addEventListener("click", (bt) => {
          let At = bt.target.closest(".pin[data-id]");
          !At ||
            gt > 8 ||
            ((g = At.dataset.id), l.drawer.classList.remove("up", "gone"), (l.list.hidden = !0), dt(!0));
        }));
    }
    (l.list.addEventListener("click", () => {
      if (f === "camera") {
        (l.reel.classList.remove("gone"), at(), l.reel.querySelector(".min")?.focus({ preventScroll: !0 }));
        return;
      }
      (l.drawer.classList.remove("gone", "up"),
        (l.list.hidden = !0),
        dt(!0),
        l.drawer.querySelector(".min")?.focus({ preventScroll: !0 }));
    }),
      l.drawer.addEventListener("click", (Q) => {
        let gt = Q.target.closest("button");
        gt &&
          (gt.classList.contains("min")
            ? (l.drawer.classList.add("gone"),
              (l.list.hidden = !1),
              (nt.fw = n.clientWidth),
              (nt.fh = n.clientHeight),
              D(!1),
              l.list.focus({ preventScroll: !0 }))
            : gt.classList.contains("fold")
              ? gt.setAttribute("aria-expanded", !l.drawer.classList.toggle("up"))
              : gt.dataset.k
                ? s.go(gt.dataset.k)
                : (C(null), s.leaveRoom()));
      }));
    function O(Q = !1) {
      let gt = Me(),
        tt = o(),
        St = c("#strip")?.scrollLeft ?? 0;
      ((l.reel.innerHTML = `<div class="tabs"><b class="name">${gt.views}</b><button type="button" class="mood" aria-label="${gt.tools.time}">${wd(tt.mood)}</button><button type="button" class="shoot" aria-label="${gt.shoot}"><i></i><span>${gt.shoot}</span></button><button type="button" class="min" aria-label="${gt.reelHide}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg></button></div><div id="strip">${r5.map((ut) => `<button type="button" class="card${ut === x ? " cur" : ""}" data-view="${ut}"><img alt="" src="${ut === "all" ? R("f-aerial") : I(ut)}">${ut === "all" ? gt.viewAll : _c(ut)}</button>`).join("")}</div>`),
        (c("#strip").scrollLeft = Q ? 0 : St));
    }
    (l.reel.addEventListener("click", (Q) => {
      let gt = Q.target.closest("button");
      gt &&
        (gt.classList.contains("min")
          ? (l.reel.classList.add("gone"), at(), l.list.focus({ preventScroll: !0 }))
          : gt.dataset.view
            ? st(gt.dataset.view)
            : gt.classList.contains("mood")
              ? s.mood(sl[(sl.indexOf(o().mood) + 1) % 4])
              : lt());
    }),
      l.reel.addEventListener(
        "wheel",
        (Q) => {
          Q.deltaX || (c("#strip").scrollLeft += Q.deltaY);
        },
        { passive: !0 },
      ));
    function st(Q) {
      (f !== "camera" && C("camera"), (x = Q), s.view(Q), O(), ot());
    }
    let G = !1;
    async function lt() {
      if (!G) {
        G = !0;
        try {
          await wt();
        } catch (Q) {
          (console.error(Q), l.print.classList.remove("on"), $(Me().photoError, { ms: 5e3 }));
        } finally {
          G = !1;
        }
      }
    }
    async function wt() {
      let Q = await s.photo();
      if (!Q?.startsWith("data:image/jpeg;base64,")) throw Error("Invalid capture");
      (l.flash.classList.remove("go"),
        l.flash.offsetWidth,
        l.flash.classList.add("go"),
        (l.print.firstElementChild.src = Q),
        (l.print.lastElementChild.textContent = ""),
        l.print.classList.add("on"),
        clearTimeout(w),
        (w = setTimeout(() => l.print.classList.remove("on"), 3200)));
      l.print.lastElementChild.textContent =
        { zh: "已保存照片", tw: "已儲存相片", ja: "写真を保存しました", en: "Photo saved" }[mi] || Me().saved;
    }
    function ht() {
      let Q = Me(),
        gt = sl.indexOf(o().mood),
        [tt, St] = [
          [38, 86],
          [118, 30],
          [194, 44],
          [274, 96],
        ][gt];
      if (
        ((!l.dial.firstElementChild || S("dialLang", Ji())) &&
          ((l.dial.innerHTML = `<svg viewBox="0 0 312 118" aria-hidden="true"><path d="M14 104C70 8 180 -22 298 104" fill="none" stroke="var(--line)" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 11"/><path d="M6 108H306" stroke="var(--mint)" stroke-width="5" stroke-linecap="round"/><g class="sun"></g></svg><div class="row">${sl.map((bt) => `<button type="button" data-m="${bt}">${Q.moods[bt]}</button>`).join("")}</div>`),
          (m.dialMood = null)),
        !S("dialMood", gt))
      )
        return;
      let ut = l.dial.querySelector(".sun");
      ((ut.style.transform = `translate(${tt - 27}px,${St - 30}px)`),
        (ut.innerHTML = wd(sl[gt]).replace("<svg ", '<svg width="54" height="54" ')),
        l.dial.querySelectorAll("button").forEach((bt, At) => bt.setAttribute("aria-pressed", At === gt)));
    }
    l.dial.addEventListener("click", (Q) => {
      let gt = Q.target.closest("button");
      gt && s.mood(gt.dataset.m);
    });
    function ct() {
      let Q = globalThis.__campusGraphics?.level;
      if (!Q) return "";
      let gt = {
        zh: [
          "\u56FE\u5F62\u517C\u5BB9\u6A21\u5F0F",
          "\u4FDD\u5B88\u6A21\u5F0F",
          "\u91CD\u65B0\u68C0\u6D4B\u5E76\u5237\u65B0\u9875\u9762",
        ],
        tw: [
          "\u5716\u5F62\u76F8\u5BB9\u6A21\u5F0F",
          "\u4FDD\u5B88\u6A21\u5F0F",
          "\u91CD\u65B0\u5075\u6E2C\u4E26\u91CD\u65B0\u8F09\u5165",
        ],
        ja: [
          "\u4E92\u63DB\u30E2\u30FC\u30C9",
          "\u8EFD\u91CF\u30E2\u30FC\u30C9",
          "\u518D\u5224\u5B9A\u3057\u3066\u518D\u8AAD\u307F\u8FBC\u307F",
        ],
        en: ["Compatibility mode", "Safe mode", "Detect again and reload"],
      }[Ji()];
      return `<h3 style="font-family:system-ui,sans-serif">${gt[Q - 1]}</h3><button type="button" style="font-family:system-ui,sans-serif" class="rowl" data-a="graphics-reset">${gt[2]}</button>`;
    }
    function xt() {
      let Q = Me(),
        gt = l.set.scrollTop,
        tt = e.settings,
        St = Q.keys;
      ((l.set.innerHTML = `<h3>${Q.lang}</h3><div class="seg">${lf.map((At) => `<button type="button" data-lang="${At}" lang="${or[At].htmlLang}" aria-pressed="${At === Ji()}">${or[At].native}</button>`).join("")}</div>
   ${ct()}
   <h3>${Q.indoor}</h3><div class="seg">${[
     [1, Q.festDay],
     [0, Q.plainDay],
   ]
     .map(
       ([At, Pt]) => `<button type="button" data-fest="${At}" aria-pressed="${!!At === Ti()}">${Pt}</button>`,
     )
     .join("")}</div>
   <h3>${Q.look}</h3><label class="rowl">${Q.lookSpeed}<input type="range" min=".4" max="2" step=".05" value="${tt.sens}"></label><button type="button" class="rowl" data-a="invert" aria-pressed="${tt.invertY}">${Q.invert}<span class="sw"></span></button>
   <button type="button" class="rowl" data-a="people" aria-pressed="${peopleVisible}">显示人物<span class="sw"></span></button><h3>${Q.eye}</h3><div class="seg">${Q.eyes.map((At, Pt) => `<button type="button" data-opt="eye" data-v="${Pt}" aria-pressed="${Hi.eye === Pt}">${At}</button>`).join("")}</div>
   <h3>${Q.run}</h3><div class="seg">${Q.runs.map((At, Pt) => `<button type="button" data-opt="run" data-v="${Pt}" aria-pressed="${Hi.run === Pt}">${At}${Pt === 1 ? `<small>${Q.advised}</small>` : ""}</button>`).join("")}</div>
   <h3>${Q.light}</h3><label class="rowl"><output>${Math.round(Hi.light * 100)}%</output><input type="range" data-light min=".6" max="1.4" step=".05" value="${Hi.light}" aria-label="${Q.light}"></label>
   ${e.hasTouch ? `<h3>${Q.input}</h3><div class="seg">${["auto", "touch", "desktop"].map((At) => `<button type="button" data-input="${At}" aria-pressed="${At === e.preference}">${Q.inputs[At]}</button>`).join("")}</div>` : ""}<div style="height:8px"></div>
   ${mt() ? `<button type="button" class="rowl" data-a="home">${Q.homeRow}</button>` : Rt() ? `<button type="button" class="rowl" data-a="fs">${Ct() ? Q.fsOff : Q.fs}<span class="key pc">F</span></button>` : ""}
   <button type="button" class="rowl" data-a="hide">${Q.hide}<span class="key pc">H</span></button>
   <div class="pc"><h3>${Q.keysTitle}</h3><div class="keys">${[
     ["WASD", St.move],
     [Q.drag, St.look],
     ["Shift", St.run],
     ["E", St.use],
     ["T", St.travel],
     ["C", St.camera],
     ["1\u20134", St.time],
     ["P", St.photo],
     ["R", St.home],
     ["Esc", St.back],
   ]
     .map(([At, Pt]) => `<span class="key">${At}</span><span>${Pt}</span>`)
     .join("")}</div></div>`),
        (l.set.scrollTop = gt));
      let ut = l.set.querySelector("[data-light]");
      ((ut.oninput = () => {
        (Rm("light", +ut.value), (ut.previousSibling.textContent = Math.round(ut.value * 100) + "%"));
      }),
        (ut.onchange = () => ut.blur()));
      let bt = l.set.querySelector("input");
      ((bt.oninput = () => e.updateSettings({ sens: +bt.value })), (bt.onchange = () => bt.blur()));
    }
    l.set.addEventListener("click", (Q) => {
      let gt = Q.target.closest("button");
      if (!gt) return;
      if (gt.dataset.lang) return Ux(gt.dataset.lang);
      if (gt.dataset.fest) return (Wv(gt.dataset.fest === "1"), s.dirty(), xt());
      if (gt.dataset.a === "people") {
        setPeople(!peopleVisible);
        gt.setAttribute("aria-pressed", String(peopleVisible));
        return;
      }
      if (gt.dataset.opt) return (Rm(gt.dataset.opt, +gt.dataset.v), xt());
      if (gt.dataset.input) return (e.setPreference(gt.dataset.input), xt());
      let tt = gt.dataset.a;
      if (tt === "graphics-reset") return globalThis.__campusGraphics.reset();
      tt === "invert"
        ? (e.updateSettings({ invertY: !e.settings.invertY }), xt())
        : tt === "fs"
          ? H()
          : tt === "home"
            ? C("home")
            : tt === "hide" && (C(null), N(!0));
    });
    function It() {
      let Q = Me();
      (l.home.setAttribute("aria-label", Q.homeTitle),
        (l.home.innerHTML = `<h2>${Q.homeTitle}</h2><ol>${Q.homeSteps.map((gt) => `<li>${gt}</li>`).join("")}</ol><p>${Q.homeNote}</p>`));
    }
    (l.tools.addEventListener("click", (Q) => {
      let gt = Q.target.closest(".tool");
      gt && V(gt.dataset.p);
    }),
      (l.mini.onclick = () => C("travel")),
      (l.close.onclick = z),
      (l.veil.onclick = z),
      n.addEventListener("click", (Q) => {
        Q.detail && document.activeElement?.blur?.();
      }));
    let Dt = null;
    (t.addEventListener("pointerdown", (Q) => {
      ((f === "time" || f === "set") && C(null),
        (Dt = d ? { x: Q.clientX, y: Q.clientY, t: performance.now() } : null));
    }),
      t.addEventListener("pointerup", (Q) => {
        (Dt && Math.hypot(Q.clientX - Dt.x, Q.clientY - Dt.y) < 8 && performance.now() - Dt.t < 400 && N(!1),
          (Dt = null));
      }));
    function Lt(Q) {
      (S("mood", Q.mood) &&
        ((n.dataset.mood = Q.mood), f === "time" && ht(), f === "camera" && O(), f === "travel" && dt()),
        S("touch", e.touchUI) && (n.classList.toggle("touch", e.touchUI), ot(), f === "set" && xt(), K()),
        P(),
        Q.overview || it(Q));
      let { name: gt, sub: tt } = Q.place,
        St = tt || Me().moods[Q.mood];
      (S("sub", St) && (l.sign.children[1].textContent = St),
        S("name", gt) &&
          ((l.sign.children[0].textContent = gt),
          l.sign.classList.remove("pop"),
          l.sign.offsetWidth,
          l.sign.classList.add("pop"),
          l.sign.classList.toggle("long", k(gt))));
      let ut = Q.prompt,
        bt = JSON.stringify([ut && { ...ut, fn: 0, cancel: !!ut.cancel }, Ji(), e.touchUI]);
      if (S("prompt", bt) && ((l.prompt.hidden = !ut), l.prompt.classList.toggle("right", !!ut?.fn), ut)) {
        let At =
            ut.key && !e.touchUI
              ? `<span class="key">${ut.key}</span>`
              : ut.wait
                ? `<span class="wait">${x2()}</span>`
                : "",
          Pt = `<span class="st">${ut.text}${ut.sub ? `<small class="st">${ut.sub}</small>` : ""}</span>`;
        l.prompt.innerHTML =
          (ut.fn
            ? `<button type="button" class="act">${At}${Pt}</button>`
            : `<span class="act" style="display:flex;align-items:center;gap:12px">${At}${Pt}</span>`) +
          (ut.cancel ? `<button type="button" class="pill cancel">${Me().cancel}</button>` : "");
      }
      ((l.prompt.q = ut),
        (p ??= { x: Q.p.x, z: Q.p.z }),
        !y && Math.hypot(Q.p.x - p.x, Q.p.z - p.z) > 2.5 && ((y = !0), l.hint.classList.add("off")));
    }
    l.prompt.addEventListener("click", (Q) => {
      let gt = Q.target.closest("button"),
        tt = l.prompt.q;
      !gt || !tt || (gt.classList.contains("cancel") ? tt.cancel() : tt.fn?.());
    });
    function Xt() {
      ((m = {}),
        K(),
        Y(),
        P(),
        ot(),
        f === "travel" && dt(),
        f === "camera" && O(),
        f === "time" && ht(),
        f === "set" && xt(),
        f === "home" && It());
    }
    return (
      Y(),
      B(),
      {
        measureViewport: W,
        sync: Lt,
        open: C,
        back: z,
        toast: $,
        arrive: E,
        refreshLang: Xt,
        showView: st,
        photo: lt,
        toggleFullscreen: H,
        tips: K,
        get panel() {
          return f;
        },
        get hidden() {
          return d;
        },
        get canvasBlocked() {
          return f === "travel" || f === "home";
        },
        get justLeftFullscreen() {
          return Ct() || performance.now() - M < 450;
        },
        isFullscreen: Ct,
        standalone: pt,
        key(Q) {
          if (Q === "KeyH") ((f === "time" || f === "set") && C(null), N(!d));
          else if (Q === "KeyT") V("travel");
          else if (Q === "KeyC") V("camera");
          else if (Q === "KeyF") H();
          else if (Q === "KeyP") this.canvasBlocked || lt();
          else if (/^Digit[1-4]$/.test(Q)) s.mood(sl[Q[5] - 1]);
          else return !1;
          return !0;
        },
      }
    );
  }
  var L2 = {
    dorm: ["dorm", [-348, -10, 231], [-308, 23, 293]],
    lake: ["lake", [-232, Ho, -133], [-186, 42, -36]],
    pavilion: ["pavilion", null, null],
    halls: ["halls", [-102, -6, 73], [-126, 16, 119]],
    dome: ["dome", [-114, -1, 9], [-72, 28, 62]],
  };
  var D2 = () => ({
    room: kt,
    loading: mn,
    roofTrip: Vs,
    overview: _n,
    film: tn,
    mood: kanazawa?.time ?? za,
    p: _t,
    yaw: pn,
    place: ul(),
    prompt: iR(),
    doorsOpen: kt?.doors?.map((n) => (n.open > 0.3 ? 1 : 0)).join(""),
  });
  function fR() {
    if (kanazawa) return null;
    if (kt) return kt.key === "dormHall" && kt.zone(_t) ? "dorm:" + kt.zone(_t).id : kt.key;
    let n = null,
      t = 9;
    for (let e of c5) {
      let i = e === "gate" ? gateStart : C5[e];
      if (!i) continue;
      let o = Math.hypot(i[0] - _t.x, i[1] - _t.z);
      o < t && (_t.y === 14.5) == (e === "garden" || e === "pergola") && ((t = o), (n = e));
    }
    return n;
  }
  function dR() {
    let [n, t] = fd(_t.x, _t.z);
    if (Math.abs(n) < 44 && t > -45 && t < 34)
      return t > 14 && t < 21.6
        ? "track"
        : t < -27
          ? "liveBackstage"
          : _t.y > -14.2
            ? "liveStage"
            : "liveSeats";
    if (Math.hypot(_t.x + 103.6, _t.z - 75.51) < 6.8) return "recital";
    if (_t.y < -14.9 && Math.hypot(_t.x + 111, _t.z - 26) < 16) return "arcade";
    if (_t.x < -156 && _t.z < -51)
      return _t.z < -91 && Math.abs(_t.x + 185) < 2 ? "pier" : _t.z < -78 ? "shore" : "lakePath";
    if (_t.z < -39 && _t.x > -26 && _t.x < 35) return Math.hypot(_t.x - 23, _t.z + 53) < 10 ? "shed" : "lawn";
    if (_t.x < -22 && _t.x > -59 && Math.abs((_t.x + 22.88) * 0.258819 + (_t.z + 21.23) * 0.965926) < 1.64)
      return "gallery";
    if (_t.x < -52 && _t.x > -72 && _t.z > 1 && _t.z < 12) return "terrace";
    if (_t.y === 14.5) return "garden";
    if (Math.abs(_t.x) < 3.5 && _t.z < -8) return "porch";
    if (_t.x > 112) return "hall2";
    if (_t.x > 34) return "parking";
    if (Math.hypot(_t.x + 16, _t.z - 82) < 8) return "bus";
    if (_t.z > 97 && _t.z < 225 && _t.x > -215 && _t.x < 0) {
      let [e, i] = Ai(_t.x, _t.z);
      if (e > 0 && Math.abs(i) < 8) return e > Yt * 0.72 ? "hill" : "slope";
    }
    return fu(_t.x, _t.z)
      ? "fountain"
      : (_t.x < -189 && _t.z > 140) || (_t.x < -203 && _t.z > 62 && _t.y < -14.6)
        ? "dormTrail"
        : _t.x < -138 && _t.z > 66
          ? "clubFront"
          : uu(_t.x, _t.z)
            ? "teahouse"
            : _t.x < -140
              ? "field"
              : _t.z > 94 && _t.x > -100
                ? "stage"
                : _t.x > -75 && _t.x < -50 && _t.z > 21 && _t.z < 78
                  ? "market"
                  : _t.z > 50 && _t.x > -32
                    ? "gate"
                    : _t.z > 50 && _t.x > -117
                      ? "aroundHall"
                      : _t.x < -94 || (_t.x < -84 && _t.z > 24)
                        ? "aroundGym"
                        : _t.x < -50
                          ? "aroundFood"
                          : _t.x < -30 || _t.y < -3
                            ? "court"
                            : _t.x < -19
                              ? "steps"
                              : _t.z < 4
                                ? "square"
                                : _t.z < 52
                                  ? "avenue"
                                  : "gate";
  }
  var pR = {
    track: "field",
    liveBackstage: "field",
    liveStage: "field",
    liveSeats: "field",
    field: "field",
    recital: "music",
    aroundHall: "music",
    arcade: "gym",
    aroundGym: "gym",
    pier: "lake",
    shore: "lake",
    lakePath: "lake",
    shed: "school",
    lawn: "school",
    gallery: "school",
    garden: "school",
    porch: "school",
    square: "school",
    terrace: "food",
    aroundFood: "food",
    hall2: "hall2",
    parking: "hall2",
    bus: "gate",
    gate: "gate",
    hill: "gate",
    slope: "gate",
    fountain: "dorm",
    dormTrail: "dorm",
    clubFront: "club",
    teahouse: "garden",
    stage: "stage",
    market: "court",
    court: "court",
    steps: "court",
    avenue: "avenue",
  };
  function ul() {
    if (kanazawa) {
      const [name, sub] = tripName(tripHere());
      return { name, sub, home: null };
    }
    let n = Me();
    if (kt) {
      let o = m2(kt.key)?.id ?? null;
      if (kt.key === "dormHall" && _t.y > -0.2) {
        let l = kt.zone(_t),
          h = l ?? kt.door(_t);
        if (h)
          return {
            name: n.dormRoom(Kr(h.id)),
            sub: [Fo("dorm"), n.dormDoor(String(h.door).padStart(2, "0"))].join(
              Ji() === "ja" ? "\u30FB" : " \xB7 ",
            ),
            home: o,
          };
      }
      let s = kt.key === "dormHall" && _t.y < -0.2 ? "dormStair" : kt.key,
        [r, a] = sr(As[s]?.at?.(_t.x, _t.z) ?? te(s)),
        c = o ? Fo(o) : "";
      return { name: r, sub: a || (c === r ? "" : c), home: o };
    }
    let t = dR();
    if (Os && Math.hypot(Os.x - _t.x, Os.z - _t.z) < 10) {
      let [o, s] = sr(_c(Os.key));
      return { name: o, sub: s || (Fo(Os.home) === o ? "" : Fo(Os.home)), home: Os.home };
    }
    Os = null;
    let [e, i] = sr(n.placeOutdoors[t]);
    return { name: e, sub: i, home: pR[t] };
  }
  function freeUI() {
    const b = document.createElement("button");
    b.id = "flyCam";
    b.style.cssText =
      "position:fixed;right:20px;bottom:135px;font:600 13px system-ui;background:#fffffff0;box-shadow:0 3px 12px #173e4022;color:#195847;z-index:30;border-radius:20px;padding:9px 13px";
    document.body.append(b);
    b.onclick = () => {
      b.blur();
      toggleFree();
    };
    window.addEventListener(
      "keydown",
      (e) => {
        if (e.target.closest?.("textarea,input,select,[contenteditable]") || b.hidden) return;
        if (e.code === "KeyG" && !e.repeat) {
          toggleFree();
          e.preventDefault();
        }
        if (spectator && ["Space", "ControlLeft", "ControlRight"].includes(e.code)) {
          e.preventDefault();
          flyKeys.add(e.code);
        }
      },
      true,
    );
    window.addEventListener("keyup", (e) => flyKeys.delete(e.code));
    window.addEventListener("blur", () => flyKeys.clear());
    return b;
  }
  // Use the campus site's own floor plans. Keep the cross-floor door frames
  // in metres so the map marker moves with the native pawn, even between stops.
  const roomAt = (() => {
    const { inside, dorm, grid, labels } = window.walkFloorPlans;
    const hf = (k, t = mi) => (labels[t] || labels.ja)[k] || sr(te(k, t))[0];
    function Lf(n, t, e, i, o) {
      let s = [];
      ((n.textAlign = "center"), (n.textBaseline = "middle"), (n.lineJoin = "round"));
      for (let [r, a, c, l] of t) {
        let h = i / 19;
        n.font = `700 ${h}px ${o}`;
        let u = Math.max(n.measureText(r).width, 1),
          f = h * (l ? 2.1 : 1.15);
        if (a < -u * 0.2 || a > e + u * 0.2 || c < -f * 0.3 || c > i + f * 0.3) continue;
        let d = Math.max(u / 2 + 6, Math.min(e - u / 2 - 6, a)),
          g = Math.max(f / 2 + 4, Math.min(i - f / 2 - 4, c));
        if (s.some(([m, p, y, b]) => Math.abs(m - d) < (y + u) / 2 && Math.abs(p - g) < (b + f) / 2)) continue;
        (s.push([d, g, u, f]), (n.strokeStyle = "#fff"), (n.lineWidth = h * 0.28), (n.fillStyle = "#1f4a3d"));
        let x = l ? g - h * 0.5 : g;
        (n.strokeText(r, d, x),
          n.fillText(r, d, x),
          l &&
            ((n.font = `500 ${h * 0.8}px ${o}`),
            n.strokeText(l, d, g + h * 0.55),
            n.fillText(l, d, g + h * 0.55)));
      }
    }
    function nm(n, t, e) {
      let i = Math.cos(e),
        o = Math.sin(e);
      return [n * i + t * o, -n * o + t * i];
    }
    function Ss(n, t, e, i = 0) {
      let [o, s] = nm(t, e, n.yaw);
      return [n.x + o, n.y + i, n.z + s];
    }
    function Ac(n, t, e, i = 0) {
      let o = t - n.x,
        s = e - n.z,
        [r, a] = nm(o, s, -n.yaw);
      return [r, i - n.y, a];
    }
    function MA(n, t) {
      let e = n > 17,
        i = e ? t + 0.465 : t - 0.465;
      return {
        right: e,
        oz: i,
        local: (o, s) => (e ? [-(o + 5.1), i - s] : [o - 5.1, s - i]),
        world: (o, s) => (e ? [-5.1 - o, i - s] : [o + 5.1, s + i]),
      };
    }
    function mm([n, t, e, i], o = []) {
      return (s, r) =>
        s < n ||
        s > t ||
        r < e ||
        r > i ||
        o.some(([a, c, l, h]) => s > a - 0.21 && s < c + 0.21 && r > l - 0.21 && r < h + 0.21)
          ? null
          : 0;
    }
    function dormitory() {
      const d = dorm.map((spot) => ({ ...spot, ...MA(spot.door, spot.z) }));
      const g = (T, S) =>
        Math.abs(T) > 1.4
          ? d.find(
              (_) =>
                T < 0 === _.right &&
                Math.abs(S - _.z) < 2.1 &&
                (() => {
                  let [A, R] = _.local(T, S);
                  return A > -3.75 && R > -1.46 && R < 1.86;
                })(),
            )
          : null;
      return {
        key: "dormHall",
        zone: (p) => g(p.x, p.z),
        door: (p) =>
          p.y > -0.1
            ? (d
                .filter((s) => p.x < 0 === s.right || Math.abs(p.x) < 0.4)
                .map((s) => [s, Math.hypot(Math.abs(p.x) - 1.31, (p.z - s.z) * 1.1)])
                .sort((a, b) => a[1] - b[1])
                .find(([s, d]) => d < 1.55 && (p.x < 0 === s.right || d < 1.35))?.[0] ?? null)
            : null,
        plot(T, S, _, A, R, I) {
          let U = _ / 15.6,
            L = A / 2 / U,
            W = Math.max(-31 + L, Math.min(39 - L, S.z)),
            B = (q) => _ / 2 + q * U,
            et = (q) => A / 2 + (q - W) * U,
            Z = [];
          ((T.fillStyle = R ? "#a66a72" : "#e9a7a0"),
            T.fillRect(B(-1.2), et(-30.5), 2.4 * U, 60 * U),
            T.fillRect(B(-7.3), et(-1.2), 14.6 * U, 2.4 * U),
            T.beginPath());
          for (let [q, pt] of [
            [-1.2, 29],
            [1.2, 29],
            [-1.9, 39],
            [-4.4, 38.2],
          ])
            T.lineTo(B(q), et(pt));
          (T.fill(),
            T.fillRect(B(-7.3), et(24.5), 6.1 * U, 3 * U),
            (T.strokeStyle = "#fff"),
            (T.lineWidth = _ / 200));
          for (let q = 0; q < 9; q++)
            (T.beginPath(),
              T.moveTo(B(-6 + q * 0.26), et(24.5)),
              T.lineTo(B(-6 + q * 0.26), et(27.5)),
              T.stroke());
          ((T.strokeStyle = R ? "#1d2c44" : "#4a8f73"), (T.lineWidth = _ / 180));
          let rt = g(S.x, S.z);
          for (let q of d) {
            let pt = q.right ? -7.25 : 1.4,
              Ct = q.right ? q.oz - 0.2 : q.oz + 0.2;
            ((T.fillStyle = q === rt ? "#fbd5e2" : R ? "#8fa3bd" : "#fffaf0"),
              T.fillRect(B(pt), et(Ct - 1.58), 5.85 * U, 3.16 * U),
              T.strokeRect(B(pt), et(Ct - 1.58), 5.85 * U, 3.16 * U),
              (T.fillStyle = "#c98a4b"),
              T.fillRect(B(q.right ? -1.5 : 1.15), et(q.z - 0.45), 0.35 * U, 0.9 * U),
              Z.push([Kr(q.id, !0), B(pt + 2.92), et(Ct), String(q.door).padStart(2, "0")]));
          }
          return (Z.push([hf("dormStair"), B(-4.2), et(26)]), Lf(T, Z, _, A, I), [B(S.x), et(S.z)]);
        },
      };
    }
    function suite(id, key) {
      const source = inside[id];
      const l = source.rooms.map((r) => ({ ...r, spec: {} }));
      if (id === "club") for (const r of l) if (r.key === "clubEarly") r.key = "clubroom";
      const v = source.doors.map((r) => ({ ...r, open: 0 }));
      const requested = key.replace(/^(yae|music)Stage$/, "$1");
      let q = l.find((r) => r.key === requested) || l[0];
      function contains(room, p) {
        const [x, , z] = Ac(room.frame, p.x, p.z, p.y);
        const [a, b, c, d] = room.bounds;
        if (x < a || x > b || z < c || z > d) return false;
        if (!room.poly) return true;
        let within = false;
        for (let i = 0, j = room.poly.length - 1; i < room.poly.length; j = i++) {
          const [x1, z1] = room.poly[j],
            [x2, z2] = room.poly[i];
          if (z1 > z !== z2 > z && x < ((x2 - x1) * (z - z1)) / (z2 - z1) + x1) within = !within;
        }
        return within;
      }
      const map = {
        key: q.key,
        doors: v,
        update(p) {
          const sameFloor = (r) => Math.abs(r.frame.y - p.y) < 1.8;
          if (!sameFloor(q) || !contains(q, p)) {
            q = l.find((r) => sameFloor(r) && contains(r, p)) || q;
          }
          map.key = q.key;
          const [, localY, localZ] = Ac(q.frame, p.x, p.z, p.y);
          if (q.key === "music" && localY > -0.7 && localZ < 4.6) map.key = "musicStage";
          if (q.key === "yae" && localZ < 4.6 && localY > -0.5) map.key = "yaeStage";
          for (const door of v) {
            const { x, y, z } = door.world;
            door.open = Math.abs(y - p.y) < 1.6 && Math.hypot(p.x - x, p.z - z) < 1.8 ? 1 : 0;
          }
        },
        plot(E, C, V, z, N, P) {
          let Y = V / 44,
            ot = (nt) => V / 2 + (nt - C.x) * Y,
            it = (nt) => z / 2 + (nt - C.z) * Y,
            at = [];
          E.lineWidth = V / 180;
          for (let nt of [...l].sort((dt, F) => (dt === q) - (F === q))) {
            if (nt.spec.hiddenOnMap || Math.abs(nt.frame.y - q.frame.y) > 1.5) continue;
            let dt = (
              nt.poly ||
              (([F, D, J, O]) => [
                [F, J],
                [D, J],
                [D, O],
                [F, O],
              ])(nt.bounds)
            ).map(([F, D]) => {
              let [J, , O] = Ss(nt.frame, F, D, 0);
              return [ot(J), it(O)];
            });
            E.beginPath();
            for (let F of dt) E.lineTo(...F);
            (E.closePath(),
              (E.fillStyle = nt === q ? "#fbd5e2" : N ? "#8fa3bd" : "#fffaf0"),
              (E.strokeStyle = N ? "#1d2c44" : "#4a8f73"),
              E.fill(),
              E.stroke(),
              at.unshift([
                hf(nt.key),
                dt.reduce((F, D) => F + D[0], 0) / dt.length,
                dt.reduce((F, D) => F + D[1], 0) / dt.length,
              ]));
          }
          for (let nt of v)
            nt.passage ||
              Math.abs(nt.world.y - q.frame.y) > 1.5 ||
              ((E.fillStyle = nt.open > 0.3 ? "#5cbb92" : "#c98a4b"),
              E.beginPath(),
              E.arc(ot(nt.world.x), it(nt.world.z), V / 95, 0, Math.PI * 2),
              E.fill());
          return (Lf(E, at, V, z, P), [V / 2, z / 2]);
        },
      };
      return map;
    }
    function cells(name) {
      const [w, h, ox, oz, bits] = grid[name],
        bytes = atob(bits);
      return (x, z) => {
        const i = Math.floor((x - ox) / 0.05),
          j = Math.floor((z - oz) / 0.05),
          n = i + j * w;
        return i >= 0 && j >= 0 && i < w && j < h && bytes.charCodeAt(n >> 3) & (1 << (n & 7)) ? 0 : null;
      };
    }
    return (level, stop) => {
      const id = level.slice(5);
      if (id === "dorm2f") return dormitory();
      if (id === "clubearly") return { key: "clubEarly", floor: cells("clubroom_early") };
      if (id === "practice")
        return {
          key: "practice",
          floor: mm(
            [-3, 3.49, -3, 2.69],
            [
              [3.2, 3.7, -2.72, -0.98],
              [3.29, 3.67, -0.9, -0.34],
              [3.06, 3.54, 0.12, 1.58],
              [1.04, 1.82, -1.6, -0.95],
              [1.4, 2.1, -1.32, -0.72],
              [1.7, 2.46, -1.06, -0.44],
            ],
          ),
        };
      if (inside[id]) return suite(id, stop);
      return { key: stop, floor: () => null };
    };
  })();

  // Walk control events. No WebGL context is created in this document.
  const Pi = document.getElementById("view");
  const stage = document.getElementById("stageProbe");
  const ns = (id) => document.getElementById(id);
  const kn = { x: -163.9, z: 23, y: -15.3, sin: 0.968, cos: -0.252 };
  const C5 = Object.fromEntries(
    Object.entries(stops)
      .filter(([, row]) => row[0] === "campus")
      .map(([id, row]) => [id, row.slice(2, 4)]),
  );
  const As = {};
  const Yt = Math.hypot(C5.slope[0] - C5.hill[0], C5.slope[1] - C5.hill[1]);
  function Ai(x, z) {
    const a = C5.slope,
      b = C5.hill,
      u = x - a[0],
      v = z - a[1],
      dx = (b[0] - a[0]) / Yt,
      dz = (b[1] - a[1]) / Yt;
    return [u * dx + v * dz, u * dz - v * dx];
  }
  const _t = { x: -2.6, y: 0.16, z: 65 };
  const Ii = new Set(),
    flyKeys = new Set();
  let me = true,
    pn = 0,
    yi = 0.085,
    je = null,
    kt = null,
    mn = null,
    tn = null,
    ao = false,
    Vs = false,
    _n = false,
    Os = null;
  let za = "day",
    spectator = false,
    kanazawa = null,
    povCurrent = null,
    peopleVisible = localStorage.getItem("campusPeople") !== "off";
  let clockMode = ["day", "dusk", "night", "morning"],
    current = "gate",
    tripBusy = false,
    tripSerial = 0,
    tripReturn = "gate",
    prevClock = "";
  let door = "",
    prompt = "",
    settings = "",
    moveRecord = "",
    lastSent = 0,
    frameTime = 0,
    full = false;
  let ticket = null,
    ready = false,
    underway = false,
    tripTimeout = 0,
    nextStage = 1;
  let nearId = "",
    turnPanel = null,
    useKeyboard = false,
    blockedKeys = null;
  function keyFocus() {
    const blocked = !!(
      underway ||
      _n ||
      je?.canvasBlocked ||
      document.activeElement?.matches("textarea,input,select,[contenteditable]")
    );
    if (blockedKeys === blocked || !ready) return;
    blockedKeys = blocked;
    send("typing", { blocked });
  }
  document.addEventListener("focusin", keyFocus);
  document.addEventListener("focusout", () => queueMicrotask(keyFocus));
  function send(op, args = {}) {
    const host = window.ue?.walk;
    if (!host?.dispatch) return false;
    host.dispatch(JSON.stringify({ op, ...args }));
    return true;
  }
  function setPeople(value) {
    if (kanazawa) return;
    if (!value) leaveCast();
    peopleVisible = !!value;
    localStorage.setItem("campusPeople", value ? "on" : "off");
    send("people", { on: peopleVisible });
  }
  function updateSettings() {
    const stamp = [Hi.eye, Hi.run, Hi.light, mi, peopleVisible, Ti()].join("|");
    if (stamp === settings) return;
    settings = stamp;
    send("settings", {
      eye: dA[Hi.eye],
      pace: Zv(),
      run: Kv(),
      light: Hi.light,
      lang: mi,
      people: peopleVisible,
      festival: Ti(),
    });
  }
  function iR() {
    if (kanazawa || _n || spectator || underway) return null;
    if (!door && !prompt) return null;
    const lang = Me();
    const target = nearId.startsWith("~") ? nearId.split("/")[1] : nearId;
    const stop = target.replace(/_door$/, "");
    const home = b6[stop] ? Kr(stop) : sr(_c(stop))[0];
    const destination = kt && stops[nearId]?.[0] === "campus" ? uf("out") : home && home !== stop ? home : door;
    const text = prompt === "scene" ? lang.use.scene(lang.sceneStates[nextStage]) : lang.open(destination);
    return { key: "E", text, fn: interact };
  }
  function clearDrive() {
    Ii.clear();
    flyKeys.clear();
    Xn.clearInputs();
    moveRecord = "";
    send("stop");
  }
  function interact() {
    if (!je.canvasBlocked && (door || prompt) && !spectator) send("action");
  }
  // An older trip must never release the next trip's input lock.
  function endTrip() {
    clearTimeout(tripTimeout);
    tripTimeout = 0;
    underway = false;
  }
  function startTrip(op, payload) {
    clearTimeout(tripTimeout);
    underway = true;
    tripTimeout = setTimeout(endTrip, 12000);
    if (!send(op, payload)) endTrip();
  }
  function walk(id) {
    if (!stops[id] || underway) return;
    if (spectator) toggleFree();
    clearDrive();
    je.open(null);
    startTrip("go", { id });
  }
  function hR(key) {
    if (L2[key]) return je.showView(key);
    walk(key);
  }
  function back() {
    if ((!kt && !kanazawa) || underway) return;
    if (spectator) toggleFree();
    clearDrive();
    je.open(null);
    startTrip(kt ? "exit" : "return");
  }
  function tripGo(key, point) {
    if (key === "campus") return back();
    if (!kanazawa) tripReturn = current;
    let id = "@" + key + "/" + (point || "main");
    if (!stops[id]) id = "@" + key + "/main";
    if (!stops[id]) return je.toast(tripText()[5]);
    walk(id);
  }
  function toggleFree() {
    if (underway || _n || je.canvasBlocked) return;
    clearDrive();
    spectator = !spectator;
    send("free", { on: spectator });
    flyState();
  }
  function view(key) {
    if (spectator) toggleFree();
    clearDrive();
    _n = !!key;
    turnPanel = null;
    send("view", { id: key || "" });
  }
  function mood(t) {
    if (!clockMode.includes(t)) return;
    za = t;
    if (kanazawa) kanazawa.time = t;
    send("clock", { phase: clockMode.indexOf(t) });
  }
  function photo() {
    if (ticket) return Promise.reject(new Error("Busy"));
    return new Promise((resolve, reject) => {
      const pending = (ticket = { resolve, reject });
      send("photo");
      setTimeout(() => {
        if (ticket === pending) {
          ticket = null;
          reject(new Error("capture timeout"));
        }
      }, 10000);
    });
  }
  window.campusPicture = (data) => {
    const q = ticket;
    ticket = null;
    if (q) {
      if (data) q.resolve("data:image/jpeg;base64," + data);
      else q.reject(new Error("capture failed"));
    }
  };
  const Xn = s5({
    canvas: Pi,
    pad: ns("pad"),
    stageProbe: stage,
    isBlocked: () => _n || !!je?.canvasBlocked,
    isTransitioning: () => underway,
    onDirty: () => {
      me = true;
    },
  });
  document.documentElement.lang = Y0().htmlLang;
  je = p5({
    root: ns("hud"),
    canvas: Pi,
    input: Xn,
    getState: D2,
    onResize: () => {
      me = true;
    },
    asset: (key) => campusAssets[key] ?? null,
    actions: {
      go: hR,
      leaveRoom: back,
      photo,
      current: fR,
      view,
      mood,
      pause: clearDrive,
      dirty: () => {
        me = true;
      },
    },
  });
  X0.add(() => {
    je.refreshLang();
    if (je.panel === "travel") tripMenu(true);
    me = true;
  });
  const tripText = () =>
    ({
      zh: ["校外", "卯辰山", "金泽市 · 见晴台", "返回校园", "正在前往金泽…", "加载失败，请重试"],
      tw: ["校外", "卯辰山", "金澤市 · 見晴臺", "返回校園", "正在前往金澤…", "載入失敗，請重試"],
      ja: ["学外", "卯辰山", "金沢市 · 見晴らし台", "学園に戻る", "金沢に移動中…", "読み込みに失敗しました"],
      en: [
        "Off campus",
        "Mt. Utatsu",
        "Kanazawa · Lookout",
        "Back to campus",
        "Going to Kanazawa…",
        "Unable to load. Try again.",
      ],
    })[mi] ?? ["校外", "卯辰山", "金泽市 · 见晴台", "返回校园", "正在前往金泽…", "加载失败，请重试"];
  const tripButton = document.createElement("button");
  tripButton.type = "button";
  tripButton.id = "kanazawa-trip";
  tripButton.hidden = true;
  tripButton.innerHTML =
    '<img alt="" src="assets/kanazawa/card.webp"><span><small></small><b></b></span><svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7"/></svg>';
  document.getElementById("safe").append(tripButton);
  const tripCSS = document.createElement("style");
  tripCSS.textContent = `
#kanazawa-trip:not([hidden]){display:flex;align-items:center;gap:12px;position:absolute;z-index:8;left:var(--edge);bottom:var(--edge);padding:7px 13px 7px 7px;border-radius:22px;background:#fffefa;color:#234f42;text-align:left;box-shadow:0 4px 18px #163f4144;border:2px solid #fff;min-width:211px}
#kanazawa-trip img{width:88px;height:63px;object-fit:cover;border-radius:16px}
#kanazawa-trip span{flex:1;line-height:1.28}#kanazawa-trip small{display:block;letter-spacing:.07em;font-size:13px;color:#518672;font-weight:700}
#kanazawa-trip b{font-size:19px;white-space:nowrap}#kanazawa-trip svg{color:#ec79a4}
#kanazawa-trip:hover,#kanazawa-trip:focus-visible{border-color:#f38ab0;transform:translateY(-2px)}
#kanazawa-source{display:none}
#hud.kanazawa:not(.full):not(.hide) #kanazawa-source{display:block;position:absolute;bottom:9px;right:14px;font:500 10px/1.4 system-ui,sans-serif;letter-spacing:.04em;color:#fffe;text-shadow:0 1px 4px #222;pointer-events:none}
#hud.kanazawa #me{display:none}
#hud.kanazawa #mini canvas{display:none}#hud.kanazawa #mini{background:linear-gradient(#aecfcf,#e6d9ac 52%,#539574 53%,#356655)}
#hud.kanazawa #mini:before{content:"N";position:absolute;inset:5% 0 auto;color:#fff;font-size:14px;font-weight:800;line-height:1;text-shadow:0 1px 3px #174336}
#hud.kanazawa #mini:after{background:repeating-conic-gradient(#fff9 0deg 1deg,transparent 1deg 15deg);mask:radial-gradient(transparent 61%,#000 62%)}
@media(max-width:720px),(max-height:550px){#kanazawa-trip:not([hidden]){top:calc(var(--edge) + 46px);bottom:auto;min-width:auto;padding:5px 9px 5px 5px;gap:7px;border-radius:16px}
#kanazawa-trip img{width:54px;height:41px;border-radius:11px}#kanazawa-trip b{font-size:15px}#kanazawa-trip small{font-size:10px}#kanazawa-trip svg{width:16px}}
`;
  document.head.append(tripCSS);
  const tripCredit = document.createElement("div");
  tripCredit.id = "kanazawa-source";
  tripCredit.textContent = "© PLATEAU 2024　·　国土地理院（加工）";
  document.getElementById("safe").append(tripCredit);
  const tripLang = () => ({ zh: 0, tw: 1, ja: 2, en: 3 })[mi] ?? 0;
  const tripName = (id) => (tripStops[id] ?? tripStops.utatsu).name[tripLang()];

  const tripCaption = () => ["漫步金泽", "漫步金澤", "金沢さんぽ", "Kanazawa walks"][tripLang()];
  const trips = document.createElement("section");
  trips.id = "kanazawa-picker";
  trips.hidden = true;
  document.getElementById("safe").append(trips);
  tripButton.setAttribute("aria-controls", trips.id);
  trips.setAttribute("role", "region");
  const tripPanel = makeTripPanel({
    panel: trips,
    trigger: tripButton,
    language: tripLang,
    caption: tripCaption,
    visit: tripGo,
  });
  function tripHere() {
    return kanazawa?.location?.(_t.x, _t.z, _t.y) ?? kanazawa?.id ?? "utatsu";
  }
  function tripShow(on) {
    if (on) tripPanel.open(kanazawa ? tripHere() : null);
    else tripPanel.hide();
  }
  function tripMenu(open) {
    tripShow(false);
    tripButton.hidden = !open;
    if (!open) return;
    if (tripBusy) {
      tripSerial++;
      tripBusy = false;
    }
    const t = tripText();
    tripButton.querySelector("img").src = tripImage(kanazawa ? tripHere() : "kenrokuen");
    tripButton.querySelector("small").textContent = kanazawa ? tripName(tripHere())[0] : t[0];
    tripButton.querySelector("b").textContent = tripCaption();
  }

  tripButton.onclick = () => tripShow(trips.hidden);
  const flyButton = freeUI();
  const categories = {
    peace: "比耶手型",
    high2: "双手高举",
    high: "单手高举",
    near: "胸前靠拢",
    spread: "双臂展开",
    both: "双手抬起",
    one: "单手抬起",
    front: "向前伸手",
    back: "手放身后",
    rest: "其他站姿",
  };

  // Motion clips are indexed by their original IDs. No remote requests or eval.
  const pendingMotions = new Map();
  window.walkSteps = (steps) => {
    for (const [id, v] of Object.entries(steps)) {
      const l = v.l || v.a;
      if (!l?.length || !Object.hasOwn(bank, id)) continue;
      const ends = [l[0], l[0]];
      official[id] = { l, i: v.i || ends, o: v.o || [l.at(-1), l.at(-1)] };
    }
  };
  async function loadMotion(k) {
    if (k === "idle" || Object.hasOwn(official, k)) return;
    if (!Object.hasOwn(bank, k)) throw Error("无此动作");
    const page = Number(k.slice(0, 5)) % 32;
    if (!pendingMotions.has(page)) {
      const task = new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.onload = () => {
          script.remove();
          resolve();
        };
        script.onerror = () => {
          script.remove();
          reject(Error(k));
        };
        script.src = "People/Steps/" + page + ".js";
        document.head.append(script);
      });
      pendingMotions.set(page, task);
      task.finally(() => pendingMotions.delete(page)).catch(() => {});
    }
    await pendingMotions.get(page);
    if (!official[k]) throw Error(k);
  }
  function initBank(p, pose, titles) {
    const el = (k) => clothesBox.querySelector("#" + k),
      filter = el("gestureFilter"),
      search = el("gestureSearch"),
      note = el("gestureNote");
    const saved = localStorage["gesture_" + p.id] || "idle";
    titles.unshift("眼旁比耶 · Wink");
    const names = Object.fromEntries(featured.map((k, i) => [k, titles[i]]));
    const all = Object.keys(bank).sort();
    filter.replaceChildren(new Option("常用动作", "popular"), new Option("全部动作 · " + all.length, "all"));
    for (const [k, name] of Object.entries(categories))
      filter.add(new Option(name + " · " + all.filter((x) => bank[x][0] === k).length, k));
    filter.value = saved === "idle" || names[saved] ? "popular" : "all";
    search.value = "";
    function render() {
      const q = search.value.trim().toLowerCase(),
        cat = filter.value;
      const keys =
        !q && cat === "popular"
          ? featured
          : all.filter((k) =>
              q
                ? (k + " " + bank[k][1] + " " + (names[k] || "") + " " + categories[bank[k][0]]).includes(q)
                : cat === "all" || bank[k][0] === cat,
            );
      pose.replaceChildren(
        new Option("自然站立", "idle"),
        ...keys.map((k) => new Option((names[k] || categories[bank[k][0]]) + " · " + k, k)),
      );
      if (keys.includes(p.gesture)) pose.value = p.gesture;
      note.textContent = keys.length + " 项 · 分类按手部位置估算";
    }
    async function choose(k) {
      const token = (p.actionTicket = {});
      note.textContent = "正在载入…";
      try {
        await loadMotion(k);
        if (p !== povCurrent || token !== p.actionTicket) return;
        if (k === "03831" && p.gesture !== k) {
          const mood = el("mood"),
            mouth = el("mouth");
          if ([...mood.options].some((x) => x.value === "wink-r")) {
            mood.value = p.id === "sayaka" ? "wink-smile-r" : "wink-r";
            mood.onchange();
            mouth.value = "";
            mouth.onchange();
          }
        }
        p.gesture = k;
        localStorage["gesture_" + p.id] = k;
        note.textContent = k === "idle" ? "自然站立" : (names[k] || categories[bank[k][0]]) + " · " + k;
        me = true;
      } catch {
        if (token === p.actionTicket) note.textContent = "载入失败，保留当前动作";
      }
    }
    filter.onchange = () => {
      search.value = "";
      render();
      filter.blur();
    };
    search.oninput = render;
    pose.onchange = () => {
      choose(pose.value);
      pose.blur();
    };
    for (const [key, step] of [
      ["gesturePrev", -1],
      ["gestureNext", 1],
    ])
      el(key).onclick = () => {
        const n = pose.length - 1;
        if (!n) return;
        pose.selectedIndex =
          pose.selectedIndex <= 0 ? (step === 1 ? 1 : n) : 1 + ((pose.selectedIndex - 1 + step + n) % n);
        pose.onchange();
      };
    p.gesture = bank[saved] || names[saved] ? saved : "idle";
    render();
    if (p.gesture !== "idle") choose(p.gesture);
  }
  const airBank = {
    kaho: ["kaho0473", "kaho0160"],
    ginko: ["ginko0440", "ginko0460"],
    izumi: ["izumi0016"],
    ceras: ["ceras0675"],
    megumi: ["megumi1318"],
    sayaka: ["sayaka0079", "sayaka0498"],
    rurino: ["rurino0853"],
    hime: ["hime0709"],
  };
  const shoePool = Array.from({ length: 4 }, () => new Audio());
  let shoeCursor = 0,
    lastShoe = -1;
  const runAir = {
    cache: new Map(),
    active: null,
    async buffer(ctx, clips) {
      const parts = await Promise.all(
        clips.map(async (name) => {
          const bytes = Uint8Array.from(atob(window.localClips["tile" + name]), (c) => c.charCodeAt(0));
          return ctx.decodeAudioData(bytes.buffer);
        }),
      );
      const loop = ctx.createBuffer(
        1,
        parts.reduce((n, b) => n + b.length, 0),
        ctx.sampleRate,
      );
      const data = loop.getChannelData(0),
        edge = Math.round(ctx.sampleRate * 0.012);
      let offset = 0;
      for (const b of parts) {
        data.set(b.getChannelData(0), offset);
        for (let i = 0; i < edge; i++) {
          data[offset + i] *= i / edge;
          data[offset + b.length - 1 - i] *= i / edge;
        }
        offset += b.length;
      }
      return loop;
    },
    pause(fade = 0.2) {
      const a = this.active;
      this.active = null;
      if (!a?.source) return;
      const t = this.ctx.currentTime;
      a.level.cancelAndHoldAtTime(t);
      a.level.linearRampToValueAtTime(0, t + fade);
      a.source.stop(t + fade + 0.01);
    },
    play(id, volume) {
      if (this.active?.id === id) {
        const a = this.active;
        if (a.volume !== volume) {
          a.volume = volume;
          a.level?.setTargetAtTime(volume, this.ctx.currentTime, 0.03);
        }
        return;
      }
      this.pause(0.05);
      const ctx = (this.ctx ??= new AudioContext());
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      const a = (this.active = { id, volume });
      if (!this.cache.has(id)) this.cache.set(id, this.buffer(ctx, airBank[id]));
      this.cache
        .get(id)
        .then((buffer) => {
          if (this.active !== a) return;
          const src = (a.source = ctx.createBufferSource()),
            gain = ctx.createGain();
          src.buffer = buffer;
          src.loop = true;
          src.connect(gain).connect(ctx.destination);
          const level = (a.level = gain.gain);
          level.setValueAtTime(0, ctx.currentTime);
          level.linearRampToValueAtTime(a.volume, ctx.currentTime + 0.18);
          src.onended = () => {
            src.disconnect();
            gain.disconnect();
          };
          src.start();
        })
        .catch((e) => {
          this.cache.delete(id);
          console.warn("Running audio", e);
        });
    },
  };
  function silenceStride() {
    runAir.pause();
    for (const a of shoePool) a.pause();
  }
  function footAudio(p, d, dt, run, oldPhase) {
    if (p.standing) return;
    const volAir = +(localStorage.airLevel ?? 27) / 100;
    if (!d || d >= 0.68 || spectator || document.hidden || !run || !airBank[p.id]?.length || !volAir) {
      p.airTime = 0;
      runAir.pause();
    } else {
      p.airTime = (p.airTime || 0) + dt;
      if (p.airTime >= 0.65) runAir.play(p.id, volAir);
    }
    if (!d || d >= 0.68 || spectator || document.hidden) return;
    const zone = kt?.key || dR(),
      base =
        zone === "shore"
          ? 227
          : ["pier", "liveStage", "recital", "teahouse", "dormHall"].includes(zone)
            ? 64
            : ["track", "lawn"].includes(zone)
              ? 48
              : kt
                ? 56
                : 40;
    const phase = p.phase + (p.phase < oldPhase ? 1 : 0);
    if (Math.floor((oldPhase - 0.06) * 2) !== Math.floor((phase - 0.06) * 2)) {
      if (!kt && campusWeather.effects?.crunch?.(p.run)) return;
      const vol = +(localStorage.stepLevel ?? 46) / 100;
      let sample = base + Math.floor(Math.random() * 5);
      if (sample === lastShoe) sample = base + ((sample - base + 1) % 5);
      lastShoe = sample;
      if (vol) {
        const a = shoePool[shoeCursor++ % 4];
        a.src = "data:audio/wav;base64," + window.localClips["tile" + sample];
        a.volume = vol * (0.47 + 0.31 * p.run);
        a.preservesPitch = false;
        a.playbackRate = 0.965 + 0.12 * p.run + 0.06 * Math.random();
        a.play().catch(() => {});
      }
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) silenceStride();
  });

  function poseFrame(p, dt) {
    let target = official[p.gesture] ? p.gesture : null;
    if (p.activePose && p.activePose !== target && p.stage !== "o") {
      p.stage = "o";
      p.clock = 0;
    }
    if (!p.activePose && target) {
      p.activePose = target;
      p.stage = "i";
      p.clock = 0;
    }
    if (!p.activePose) return null;
    const clips = official[p.activePose];
    let track = clips[p.stage];
    p.clock += dt * 15 * (p.stage === "o" && target ? Math.max(1, (track.length - 1) / 5) : 1);
    if (p.clock >= track.length - 1) {
      if (p.stage === "o") {
        p.activePose = null;
        return null;
      }
      p.stage = "l";
      p.clock = 0;
      track = clips.l;
    }
    const i = Math.floor(p.clock),
      f = p.clock - i;
    return track[i].map((a, j) => a + (track[i + 1][j] - a) * f);
  }
  function armIK(j, side, frame, salute = false) {
    const sign = side ? 1 : -1,
      l = side ? "R" : "L",
      s = j[l + "Arm"],
      len = Math.abs(s[0] - j[l + "ForeArm"][0]),
      i = side * 3;
    const adjust = salute && side ? Math.min(1, Math.max(0, (frame[4] - 0.52) * 4)) : 0;
    const vx = 0.035 * adjust + frame[i] * j.LUpLeg[1] - s[0],
      vy = -0.048 * adjust + (1 + frame[i + 1]) * j.LUpLeg[1] - s[1],
      vz = frame[i + 2] * j.LUpLeg[1];
    const mag = Math.max(0.001, Math.hypot(vx, vy, vz)),
      x = vx / mag,
      y = vy / mag,
      z = vz / mag;
    const poleX = sign * 0.52,
      d = poleX * x - y - 0.55 * z,
      px = poleX - d * x,
      py = -1 - d * y,
      pz = -0.55 - d * z;
    const half = Math.min(len * 0.999, mag * 0.5),
      bend = Math.sqrt(len * len - half * half) / Math.max(0.001, Math.hypot(px, py, pz));
    const ex = half * x + bend * px,
      ey = half * y + bend * py,
      ez = half * z + bend * pz;
    function matrix(X, Y, Z, u, v, w, offset) {
      const pitch = Math.atan2(Z, -Y),
        angle = Math.asin(Math.max(-1, Math.min(1, X / len)));
      const C = Math.cos(angle),
        S = Math.sin(angle),
        A = Math.cos(pitch),
        B = Math.sin(pitch);
      return [s[0] + u, s[1] + v, w, C, S, A, B, offset];
    }
    return [
      matrix(ex, ey, ez, 0, 0, 0, 0),
      matrix(2 * half * x - ex, 2 * half * y - ey, 2 * half * z - ez, ex, ey, ez, len),
    ];
  }

  function resetActors() {
    for (const id of Object.keys(window.campusWardrobe))
      for (const k of ["campusWear_", "expression_", "gesture_", "mouth_", "heading_"])
        localStorage.removeItem(k + id);
    for (const [id, p] of standing) if (p.standing) standing.set(id, makeResident(id));
    const p = povCurrent;
    if (!p) return;
    p.actionTicket = null;
    clothesBox.querySelector("#gestureNote").textContent = "自然站立";
    p.mouth = "";
    clothesBox.querySelector("#mouth").value = "";
    p.gesture = "idle";
    p.mood = p.id === "hime" ? "normal-01" : "normal";
    p.activePose = null;
    clothesBox.querySelector("#gesture").value = "idle";
    clothesBox.querySelector("#mood").value = p.mood;
    clothesSelect.value = defaultWear(p.id);
    dress(p, clothesSelect.value);
    clothesBox.querySelector("#resetActors").textContent = "全部角色已复位";
    setTimeout(() => {
      clothesBox.querySelector("#resetActors").textContent = "全部角色复位";
    }, 1800);
  }
  const emotionNames = {
    sing: "演唱",
    samile: "微笑",
    laught: "大笑",
    irriated: "烦躁",
    frustated: "沮丧",
    return: "回到",
    nuetral: "自然",
    a: "A",
    b: "B",
    pout: "嘟嘴",
    puzzled: "不解",
    winl: "眨眼",
    give: "放",
    up: "弃",
    reject: "拒绝",
    self: "自",
    deprecation: "嘲",
    stinking: "鄙视",
    eyes: "眼神",
    chesuto: "切斯特",
    notice: "察觉",
    relief: "安心",
    scheme: "小算盘",
    clam: "冷静",
    down: "下来",
    love: "喜欢",
    nervous: "紧张",
    littele: "轻",
    stong: "强",
    question: "疑问",
    scream: "惊叫",
    paradise: "陶醉",
    lonly: "寂寞",
    funny: "鬼",
    face: "脸",
    half: "半",
    asleep: "睡",
    mouth: "嘴",
    pounding: "心跳",
    normal: "自然",
    smile: "微笑",
    happy: "开心",
    laugh: "大笑",
    cool: "冷静",
    motivation: "干劲",
    panic: "慌张",
    painful: "难过",
    shy: "害羞",
    sulk: "鼓腮",
    shock: "震惊",
    angry: "生气",
    wink: "眨眼",
    l: "左",
    r: "右",
    close: "闭眼",
    strong: "强",
    little: "轻",
    bitter: "苦",
    trouble: "为难",
    surprised: "惊讶",
    surprise: "惊讶",
    smug: "得意",
    cute: "可爱",
    laughing: "笑",
    sleepy: "困倦",
    admire: "憧憬",
    adult: "成熟",
    afford: "从容",
    anxious: "不安",
    berserker: "暴走",
    confused: "困惑",
    cry: "哭泣",
    decide: "决心",
    devil: "小恶魔",
    disgust: "嫌弃",
    dismay: "失落",
    dissatisfaction: "不满",
    doubt: "疑惑",
    embarrassing: "尴尬",
    emotional: "感动",
    enchant: "魅惑",
    frustrated: "沮丧",
    frustration: "不甘",
    glare: "瞪眼",
    impression: "感慨",
    irritated: "烦躁",
    joke: "玩笑",
    stunned: "呆住",
    tired: "疲倦",
    tease: "调皮",
    upset: "不安",
    unconfident: "没自信",
    tantrum: "闹别扭",
    smitten: "心动",
    comical: "夸张",
    clumsy: "笨拙",
    sad: "伤心",
    open: "张嘴",
    sigh: "叹气",
    serious: "认真",
    shout: "呐喊",
  };
  function fixSmile(p) {
    return p.id === "sayaka" && p.faces?.aliases?.smile;
  }
  function setupMood(p) {
    const sel = clothesBox.querySelector("#mood"),
      pose = clothesBox.querySelector("#gesture");
    const titles = [
      "自然垂手",
      "收臂站立",
      "放松站立",
      "单手抬起",
      "双手胸前",
      "双手前举",
      "双手抬高",
      "一高一低",
      "双手靠近",
      "双臂微展",
      "单手胸前",
      "举手敬礼",
      "双手比耶",
      "左手比耶",
      "右手比耶",
      "比耶 · 展臂",
      "右手靠额",
      "双手举过脸侧",
      "胸前比耶",
      "双手高举",
      "双臂展开",
      "单手高举",
      "低展双臂",
    ];
    initBank(p, pose, titles);
    const mouth = clothesBox.querySelector("#mouth");
    mouth.onchange = () => {
      p.mouth = mouth.value;
      localStorage["mouth_" + p.id] = p.mouth;
      mouth.blur();
      me = true;
    };
    sel.replaceChildren();
    sel.onchange = () => {
      p.mood = sel.value;
      localStorage["expression_" + p.id] = p.mood;
      sel.blur();
      me = true;
    };
    function populate() {
      const names = p.faces?.controls?.slice() || ["normal", "smile"];
      if (fixSmile(p)) names.unshift("wink-smile-r");
      const neutral = names.includes("normal") ? "normal" : "normal-01";
      names.sort((a, b) => Number(b === neutral) - Number(a === neutral));
      sel.replaceChildren(
        ...names.map((k) => {
          const bits = k.split(/[-_]/),
            side = bits.at(-1),
            wink = side === "l" || side === "r";
          if (wink) bits.pop();
          const label = bits
            .map((x) => emotionNames[x] || x)
            .join("")
            .replace("眨眼", wink ? (side === "l" ? "左眼眨眼" : "右眼眨眼") : "眨眼");
          const option = new Option(label + " · " + k, k);
          option.title = "expression_" + k;
          return option;
        }),
      );
      const f = p.faces;
      mouth.replaceChildren(new Option("跟随表情", ""));
      if (f?.raw) {
        const group = document.createElement("optgroup");
        group.label = "闭眼变体与独立片段";
        const used = new Set(Object.values(f.aliases));
        for (const k of f.raw)
          if (!used.has(k)) {
            const label = k
              .slice(1)
              .split(/[-_]/)
              .map((x) => (x === "blink" ? "闭眼" : emotionNames[x] || x))
              .join("");
            group.append(new Option(label + " · " + k.slice(1), k));
          }
        sel.append(group);
        for (const k of f.mouths)
          mouth.add(
            new Option(
              k
                .slice(1)
                .split(/[-_]/)
                .map((x) => emotionNames[x] || x)
                .join("") +
                " · " +
                k.slice(1),
              k,
            ),
          );
        p.mouth = mouth.value = localStorage["mouth_" + p.id] || "";
      }
      const chosen = localStorage["expression_" + p.id];
      sel.value = p.mood = names.includes(chosen) || f?.raw.includes(chosen) ? chosen : neutral;
    }
    populate();
  }
  function cycleAt(rows, x) {
    const t = x * rows.length,
      i = Math.floor(t),
      k = t - i;
    return rows[i].map((v, j) => v + (rows[(i + 1) % rows.length][j] - v) * k);
  }

  let clothesBox, clothesPanel, clothesSelect;
  const wearNames = {
    1007: "冬制服 · 大衣",
    1011: "连帽冬制服 · 室内鞋",
    1012: "连帽冬制服 · 乐福鞋",
    2014: "泳装",
    2021: "秋冬私服 · 外套",
    1001: "冬制服",
    1002: "夏制服",
    1004: "冬季运动服",
    1005: "夏季运动服",
    2003: "入浴服",
    2004: "睡衣 · 春夏",
    2007: "私服 · 春夏",
    2008: "睡衣 · 秋冬",
    2019: "浴衣 · ゆのくに",
    2020: "私服 · 秋冬",
    3008: "传统服装",
    3009: "练习服 · 春夏",
    3015: "练习服 · 秋冬",
  };
  function describe(code, category) {
    return (
      wearNames[code] ||
      "LIVE " +
        (category.match(/live([0-9]+)/)?.[1] || code) +
        ({ 3014: " · 外套", 3022: " · A", 3023: " · B", 3024: " · 完整" }[code] || "")
    );
  }
  function wardrobeUI() {
    if (!clothesBox) {
      clothesBox = document.createElement("div");
      clothesBox.id = "closet";
      clothesBox.style.cssText =
        "position:fixed;right:20px;bottom:183px;z-index:34;font:600 14px system-ui;color:#195847;text-align:right";
      clothesBox.innerHTML = `<style>#closet button,#closet section{padding:10px 15px;background:#fffffff5;color:#195847;border-radius:22px;box-shadow:0 3px 14px #173e4033;font:inherit}#closet section{padding:16px;margin-bottom:8px;text-align:left;width:min(260px,75vw);max-height:50vh;overflow:auto}#closet select{display:block;margin:10px 0;width:100%;padding:9px;border-radius:12px;border:1px solid #aac9be;color:inherit;background:#f2fbf7}#closet small{font-size:12px}#closet nav{display:flex;gap:4px;margin:12px 0}#closet nav button{padding:6px 9px;box-shadow:none;border-radius:10px}#closet nav button.active{background:#195847;color:white}#closet [hidden]{display:none!important}#closet #resetActors{color:#993c39;border:1px solid #ecc;box-shadow:none}</style><section hidden><strong></strong><nav><button>服装</button><button>表情</button><button>姿势</button><button>复位</button></nav><div><select aria-label="选择服装"></select><small></small></div><div hidden><select id="mood" aria-label="表情"></select><label>嘴型<select id="mouth"></select></label></div><div hidden><select id="gestureFilter" aria-label="动作分类"></select><input id="gestureSearch" aria-label="查找动作" placeholder="编号或关键词，如 06080" autocomplete="off" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #aac9be;border-radius:10px"><select id="gesture" aria-label="姿势"><option value="idle">自然站立</option></select><button id="gesturePrev">上一个</button> <button id="gestureNext">下一个</button><small id="gestureNote" style="display:block;margin-top:10px"></small></div><div hidden><p>恢复所有角色的默认服装、表情和姿势。</p><button id="resetActors">全部角色复位</button></div></section><button id="actorMenu">角色</button>`;
      document.body.append(clothesBox);
      clothesPanel = clothesBox.querySelector("section");
      clothesSelect = clothesBox.querySelector("select");
      const tabs = [...clothesBox.querySelectorAll("nav button")];
      tabs.forEach(
        (b, i) =>
          (b.onclick = () => {
            tabs.forEach((a, j) => a.classList.toggle("active", i === j));
            clothesPanel.querySelectorAll("div").forEach((d, j) => (d.hidden = i !== j));
          }),
      );
      tabs[0].click();
      clothesBox.querySelector("#resetActors").onclick = resetActors;
      clothesBox.querySelector("#actorMenu").onclick = () => {
        clothesPanel.hidden = !clothesPanel.hidden;
      };
      clothesSelect.onchange = () => {
        const k = clothesSelect.value;
        clothesSelect.blur();
        dress(povCurrent, k);
      };
      for (const key of ["click", "pointerdown", "pointerup", "wheel", "keydown", "keyup"])
        clothesBox.addEventListener(key, (e) => {
          if (e.key === "Escape") clothesPanel.hidden = true;
          if (e.target.matches("select,input") || !key.startsWith("key")) e.stopPropagation();
        });
      document.addEventListener(
        "pointerdown",
        (e) => {
          if (!clothesBox.contains(e.target)) clothesPanel.hidden = true;
        },
        true,
      );
    }
    clothesBox.hidden = !povCurrent || (!spectator && povButton.hidden);
    if (!povCurrent) {
      clothesBox.ownerPlayer = null;
      clothesPanel.hidden = true;
      return;
    }
    if (clothesBox.ownerPlayer !== povCurrent) {
      let p = povCurrent;
      clothesBox.ownerPlayer = p;
      setupMood(p);
      let options = window.campusWardrobe[p.id],
        groups = {};
      clothesBox.querySelector("strong").textContent = p.label + " · " + options.length + " 套";
      clothesSelect.replaceChildren();
      for (const [k, title] of options) {
        const category = title.includes("live")
          ? "舞台服"
          : +k >= 3000
            ? "练习及其他"
            : +k < 2000
              ? "校服与运动服"
              : "日常服装";
        if (!groups[category]) {
          const el = document.createElement("optgroup");
          el.label = category;
          groups[category] = el;
          clothesSelect.append(el);
        }
        groups[category].append(new Option(describe(k, title), k));
      }
      let def = p.id === "maika" ? "1001" : "2007",
        saved = localStorage["campusWear_" + p.id];
      clothesSelect.value = options.some(([k]) => k === saved) ? saved : def;
      dress(p, clothesSelect.value);
    }
  }

  const standing = new Map(),
    roster = window.walkCast;
  let povTarget = null,
    povButton,
    viewMode = localStorage.campusPerspective === "1" ? 1 : 3;
  function defaultWear(id) {
    return id === "maika" ? "1001" : "2007";
  }
  function makeResident(id) {
    const r = roster[id],
      saved = localStorage["campusWear_" + id],
      heading = localStorage["heading_" + id];
    const wear = Object.hasOwn(r.fits, saved) ? saved : defaultWear(id);
    const gesture = localStorage["gesture_" + id] || "idle";
    const p = {
      id,
      label: r.label,
      x: r.x,
      z: r.z,
      height: r.height,
      faces: r.faces,
      mouth: localStorage["mouth_" + id] || "",
      mood: localStorage["expression_" + id] || (id === "hime" ? "normal-01" : "normal"),
      gesture,
      wear,
      j: r.fits[wear],
      phase: 0,
      run: 0,
      mix: 0,
      standing: true,
      dir: heading != null && Number.isFinite(+heading) ? r.parent + +heading : r.yaw,
      lastRoom: kt,
      lastX: _t.x,
      lastZ: _t.z,
      drop: 0,
    };
    if (Object.hasOwn(bank, gesture))
      loadMotion(gesture).catch(() => {
        p.gesture = "idle";
      });
    else if (!Object.hasOwn(official, gesture)) p.gesture = "idle";
    return p;
  }
  function dress(p, fit) {
    if (!p || !Object.hasOwn(roster[p.id].fits, fit)) return;
    p.wear = fit;
    p.j = roster[p.id].fits[fit];
    if (!p.standing)
      clothesBox.querySelector("small").textContent =
        p.loaded === fit
          ? window.campusWardrobe[p.id].length === 1
            ? "本角色仅收录冬制服"
            : "已穿戴 · 自动记忆"
          : "正在载入…";
  }
  function worn(p, fit, failed) {
    if (failed === p.wear) {
      p.wear = fit || defaultWear(p.id);
      p.j = roster[p.id].fits[p.wear];
      if (failed === p.wear) p.suspended = true;
      if (!p.standing && clothesBox) {
        clothesSelect.value = p.wear;
        clothesBox.querySelector("small").textContent = "载入失败，保留原服装";
      }
    }
    if (!fit || p.loaded === fit || fit !== p.wear) return;
    p.loaded = fit;
    if (fit === defaultWear(p.id)) localStorage.removeItem("campusWear_" + p.id);
    else localStorage["campusWear_" + p.id] = fit;
    if (!p.standing && clothesBox)
      clothesBox.querySelector("small").textContent =
        window.campusWardrobe[p.id].length === 1 ? "本角色仅收录冬制服" : "已穿戴 · 自动记忆";
  }
  function rememberHeading(p) {
    if (!p || !Number.isFinite(p.dir)) return;
    localStorage["heading_" + p.id] = p.dir - roster[p.id].parent;
  }
  function leaveCast(keep = false) {
    if (povCurrent) rememberHeading(povCurrent);
    silenceStride();
    povTarget = null;
    povCurrent = null;
    if (!keep) standing.clear();
    if (povButton) povButton.hidden = true;
    if (clothesBox) {
      clothesPanel.hidden = true;
      clothesBox.hidden = true;
      clothesBox.ownerPlayer = null;
    }
  }
  function povToggle() {
    if (spectator) toggleFree();
    if (povCurrent) {
      rememberHeading(povCurrent);
      silenceStride();
      send("person", { id: "" });
    } else if (povTarget && peopleVisible && !kanazawa && !mn && !ao && !tn && !_n && !je.canvasBlocked) {
      send("person", { id: povTarget.id, first: viewMode === 1 });
    }
  }
  function changeView() {
    if (!povCurrent) {
      povToggle();
      return;
    }
    viewMode = viewMode === 3 ? 1 : 3;
    localStorage.campusPerspective = String(viewMode);
    send("perspective", { first: viewMode === 1 });
  }
  function castState(state) {
    if (kanazawa || !peopleVisible) {
      if (standing.size || (povButton && !povButton.hidden) || povCurrent) leaveCast();
      return;
    }
    const active = state.player || "",
      rows = state.nearby || [],
      seen = new Set();
    if (povCurrent && povCurrent.id !== active) leaveCast(true);
    povTarget = null;
    for (const [id, fit, failed] of rows) {
      if (!Object.hasOwn(roster, id)) continue;
      seen.add(id);
      if (!standing.has(id)) standing.set(id, makeResident(id));
      const p = standing.get(id),
        off = active !== id;
      if (p.standing !== off || state.arrive) {
        p.standing = off;
        p.lastX = _t.x;
        p.lastZ = _t.z;
        p.run = 0;
        p.mix = 0;
        p.lastRoom = kt;
        if (!off) p.dir = pn + Math.PI;
        p.stamp = null;
      }
      if (!off) povCurrent = p;
      else if (!active && state.near === id && fit) povTarget = p;
      worn(p, fit, failed);
    }
    for (const id of standing.keys()) if (!seen.has(id)) standing.delete(id);
  }
  function castTick(now) {
    if (!peopleVisible || kanazawa || underway) return;
    if (standing.size || povButton) povSync();
    if (tn || mn || _n) {
      if (povCurrent) silenceStride();
      return;
    }
    for (const p of standing.values()) {
      if (p.suspended) continue;
      const interval = p.standing ? 32 : 15;
      if (now - (p.stamp ?? -1000) < interval) continue;
      const dt = Math.min(0.12, (now - (p.stamp ?? now - 33)) / 1000);
      p.stamp = now;
      stepPlayer(dt, p);
    }
  }
  function povSync() {
    if (!povButton) {
      povButton = document.createElement("div");
      povButton.id = "povSwitch";
      povButton.style.cssText =
        "position:fixed;right:18px;bottom:80px;z-index:31;max-width:85vw;text-align:right";
      povButton.innerHTML =
        "<style>#povSwitch button{color:#195847;background:#fffefa;border-radius:23px;box-shadow:0 3px 14px #173e4033;padding:10px 14px;margin:3px;font:600 14px system-ui}</style><button></button><button>退出 · X</button>";
      document.body.append(povButton);
      const [v, x] = povButton.querySelectorAll("button");
      v.onclick = () => {
        v.blur();
        changeView();
      };
      x.onclick = () => {
        x.blur();
        povToggle();
      };
      window.addEventListener("keydown", (e) => {
        if (
          e.repeat ||
          e.altKey ||
          e.ctrlKey ||
          e.metaKey ||
          povButton.hidden ||
          e.target.closest?.("textarea,input,select,[contenteditable]")
        )
          return;
        if (e.code === "KeyV") {
          e.preventDefault();
          changeView();
        }
        if (e.code === "KeyX" && povCurrent) {
          e.preventDefault();
          povToggle();
        }
      });
    }
    const text = povCurrent
      ? povCurrent.label + " · 切到" + (viewMode === 3 ? "第一" : "第三") + "人称 V"
      : povTarget
        ? "操控 " + povTarget.label + " · V"
        : "";
    povButton.hidden =
      !!spectator ||
      !text ||
      !!(
        _n ||
        tn ||
        mn ||
        ao ||
        je.canvasBlocked ||
        document.querySelector("#campusMusic section:not([hidden])")
      );
    const v = povButton.querySelector("button");
    if (v.textContent !== text) v.textContent = text;
    povButton.lastChild.hidden = !povCurrent;
    wardrobeUI();
  }

  function stepPlayer(dt, p = povCurrent) {
    if (!p || _n || tn || mn) return;
    const dx = _t.x - p.lastX,
      dz = _t.z - p.lastZ,
      d = p.standing ? 0 : Math.hypot(dx, dz);
    p.lastX = _t.x;
    p.lastZ = _t.z;
    const moving = d > 0.0002 && d < 0.68,
      run = moving && (Ii.has("ShiftLeft") || Ii.has("ShiftRight") || Xn.getMove().sprint);
    const dtSafe = Math.max(dt, 0.001),
      damp = (a, b, k) => a + (b - a) * (1 - Math.exp(-dtSafe * k));
    if (d > 0.68 || p.lastRoom !== kt) {
      p.lastRoom = kt;
      p.dir = pn + Math.PI;
      p.mix = p.run = 0;
      p.hem = 0;
      p.bank = 0;
      p.phase = 0;
    }
    p.mix = damp(p.mix, +moving, moving ? 10 : 13);
    p.run = damp(p.run, +!!run, 8);
    if (p.mix < 0.001) p.mix = 0;
    const facing = pn + Math.PI,
      aim = p.standing ? p.dir : viewMode === 3 ? (moving ? Math.atan2(dx, dz) : p.dir) : facing;
    const turn = Math.atan2(Math.sin(aim - p.dir), Math.cos(aim - p.dir));
    p.dir += turn * (viewMode === 1 ? 1 : 1 - Math.exp(-12 * dtSafe));
    p.bank = damp(p.bank || 0, Math.max(-0.15, Math.min(0.15, -turn * 0.13)) * p.mix, 7);
    const j = p.j,
      hip = j.LUpLeg[1],
      shoulder = j.LArm[1],
      hipScale = hip / 0.82;
    const mix = p.mix,
      r = p.run,
      q = mix * mix * (3 - 2 * mix);
    faceTick(p, dtSafe);
    const robe = p.wear === "2019";
    const oldPhase = p.phase;
    if (moving) p.phase = (p.phase + d / ((1.28 + 1.29 * r) * hipScale * (robe ? 0.79 : 1))) % 1;
    footAudio(p, moving ? d : 0, dtSafe, run, oldPhase);
    const w = cycleAt(walkFrames, (p.phase + 0.29) % 1),
      torsoWalk = cycleAt(cycles.Walk_Loop, p.phase),
      jog = cycleAt(cycles.Jog_Fwd_Loop, p.phase);
    const pose = p.recorded?.pose ?? poseFrame(p, dtSafe),
      pw = pose ? 1 - q : 0;
    const winkV = p.activePose === "03831" && pose ? Math.min(1, Math.max(0, (pose[4] - 0.22) / 0.37)) : 0;
    const [vx, vy, va, vr] = [0.16, 0.098, 0.71, -0.23];
    if (winkV) {
      const target = [vx / hip, p.height / hip - 1 - vy / hip, 0.165];
      for (let i = 0; i < 3; i++) pose[i + 3] += (target[i] - pose[i + 3]) * winkV;
    }
    const arms = pose ? [...armIK(j, 0, pose), ...armIK(j, 1, pose, p.activePose === "06006")] : null;
    const tau = p.phase * 2 * Math.PI,
      beat = Math.sin(tau),
      contact = Math.cos(tau),
      time = (performance.now() * 0.03) % 74,
      frame = Math.floor(time);
    const breath = nativeBreath[frame] + (nativeBreath[frame + 1] - nativeBreath[frame]) * (time - frame);
    const cfg = nativePhysics[p.id]?.[p.wear || (p.id === "maika" ? "1001" : "2007")] || {};
    const radius = Math.min(0.115, Math.max(0.065, cfg.radius || 0.097));
    const rate = -(cfg.fps || 30) * Math.log(1 - Math.max(0.05, Math.min(0.95, cfg.drag ?? 0.4)));
    p.hem = damp(p.hem || 0, beat * q, rate);
    const hem = p.hem * (cfg.blend ?? 1);
    const tr = [[1, 0, 0, 0]];
    function joint(parent, angle, y, z = 0) {
      const [c, s, a, b] = tr[parent],
        C = Math.cos(angle),
        S = Math.sin(angle);
      tr.push([C, S, a + (c - C) * y - (s - S) * z, b + (s - S) * y + (c - C) * z]);
    }
    const strides = [];
    let minFoot = Infinity;
    for (let side = 0; side < 2; side++) {
      const k = side * 5,
        n = side * 4,
        l = side ? "R" : "L",
        knee = j[l + "Leg"][1],
        ankle = j[l + "Foot"][1];
      const angle = (walk, run) => (walk + (run - walk) * r) * q;
      const stride = robe ? 0.65 : 1;
      const thigh = p.recorded?.legs[side][0] ?? stride * angle(w[n] * 0.88, jog[n] * 0.73);
      const shin = p.recorded?.legs[side][1] ?? stride * angle(w[n + 1] * 0.88, jog[n + 1] * 0.76);
      const arm = angle(w[n + 2] * 0.85, jog[n + 2] * 0.77 - 0.16) + 0.04 * (1 - q);
      const fore = angle(w[n + 3] * 0.84, jog[n + 3] * 0.86 - 0.29) - 0.16 * (1 - q);
      joint(0, thigh, hip);
      joint(k + 1, shin, knee);
      joint(k + 2, Math.max(-0.16, shin - 0.24) * 0.62, ankle);
      joint(0, arm, shoulder);
      joint(k + 4, fore, shoulder - Math.abs(j[l + "ForeArm"][0] - j[l + "Arm"][0]) * 0.956);
      minFoot = Math.min(minFoot, tr[k + 3][2] - 0.116 * Math.abs(tr[k + 3][1]));
      strides.push(-Math.sin(thigh));
    }
    const lift = -minFoot + q * r * Math.max(0, jog[8] - 0.85) * 0.42;
    p.drop = damp(p.drop || 0, lift, 30);
    const roll = p.bank + 0.035 * contact * q,
      lean =
        0.012 +
        q * ((torsoWalk[10] - 0.17) * (1 - r) + (jog[10] - 0.3) * r) +
        0.006 * breath +
        (pose ? pose[6] * 0.24 * pw : 0);
    const sway = q * (torsoWalk[9] * (1 - r) + jog[9] * r) * 0.7,
      twist = q * (torsoWalk[11] * (1 - r) * 1.25 + jog[11] * r * 0.72);
    const curls = [],
      splits = [0, 0];
    if (pose)
      for (let side = 0; side < 2; side++) {
        const b = 17 + 4 * side;
        const v = pose[b],
          m = pose[b + 1],
          ring = pose[b + 2];
        splits[side] = Math.min(1, Math.max(0, (Math.min(v, m) - ring - 0.55) * 0.9));
        for (let i = 0; i < 5; i++)
          curls.push(
            i === 0
              ? Math.max(splits[side], Math.min(0.75, (0.85 - ring) * 0.37))
              : Math.min(1, Math.max(0, (0.81 - pose[b + i - 1]) * 0.55)),
          );
      }
    const grip = 0.27 + 0.24 * q + 0.48 * q * r;

    // A compact pose for the world-space components. Vertex animation, visibility,
    // head pivots, materials and collision-aware cameras are native to the game.
    const nod = lean * 0.32 + (pose ? pose[12] * 0.28 * pw : 0),
      tiltZ = roll * 0.48 + (pose ? (pose[13] * 0.26 * (1 - winkV) + vr * winkV) * pw : 0);
    const neck = p.height - 0.105;
    const neckX = sway - roll * (neck - hip) + Math.sin(tiltZ) * neck;
    const neckY =
      neck * (1 - Math.cos(tiltZ) * Math.cos(nod)) +
      0.004 * breath +
      0.005 * q * Math.sin(tau * 2) -
      0.5 * lean * lean * (neck - hip);
    const neckZ = lean * (neck - hip) - Math.sin(nod) * neck;
    if (winkV) curls[5] = 0.18;
    const salute = p.activePose === "06006" && pose ? Math.min(1, Math.max(0, (pose[4] - 0.44) * 3)) : 0;
    const armsNow = arms ? arms.flat() : Array(32).fill(0);
    const params = [
      ...tr.flat(),
      ...armsNow,
      ...strides,
      hip,
      shoulder,
      j.LArm[0],
      j.RArm[0],
      radius,
      roll,
      lean,
      twist,
      sway,
      breath,
      q,
      r,
      beat,
      hem,
      grip,
      pw,
      winkV,
      salute,
      ...splits,
      ...(pose ? curls : Array(10).fill(0)),
      nod,
      twist * 0.32,
      tiltZ,
      neckX,
      neckY,
      neckZ,
      p.drop,
      p.dir,
    ];
    const f = p.faces,
      m = p.mood || "normal",
      blink = p.blink;
    let expressions = [];
    if (m === "wink-smile-r" && fixSmile(p))
      expressions = ["@smile", 1, "@smile-close", 1, p.mouth || ":laugh-close", 1];
    else {
      const closed = f.blinks[m],
        art = f.aliases[m] || m,
        lip = p.mouth || f.defaults[m] || f.defaults.normal;
      expressions = [art, closed ? 1 - blink : 1];
      if (closed && blink) expressions.push(closed, blink);
      if (lip) expressions.push(lip, 1);
    }
    send("pose", {
      id: p.id,
      fit: p.wear,
      frame: params.map((x) => Math.round(x * 100000) / 100000),
      face: expressions,
      mood: m,
    });
  }
  function faceTick(p, dt) {
    const t = performance.now();
    p.nextBlink ??= t + 2800;
    const e = t - p.nextBlink;
    if (e > 225) p.nextBlink = t + 2500 + Math.random() * 3000;
    const mood = p.mood || "normal";
    p.blink = /close|wink/.test(mood) ? 0 : Math.max(0, Math.min(1, e / 85, (225 - e) / 115));
  }

  function flyState() {
    flyButton.hidden = !!(
      _n ||
      tn ||
      mn ||
      ao ||
      je.canvasBlocked ||
      (!kanazawa && document.querySelector("#campusMusic section:not([hidden])"))
    );
    const value = spectator ? "G · 返回　空格 ↑ Ctrl ↓" : "G · 自由相机";
    if (flyButton.textContent !== value) flyButton.textContent = value;
  }
  function climateChanged() {
    if (!ready) return;
    const wx = campusWeather.state();
    const kind = wx.weather;
    const season = ["spring", "summer", "autumn", "winter"].indexOf(wx.season);
    const tag = season + "/" + kind + "/" + wx.sky + "/" + wx.strength;
    if (tag === prevClock) return;
    prevClock = tag;
    send("weather", { season, sky: kind, strength: wx.strength });
  }
  campusWeather.initUI({
    invalidate: climateChanged,
    language: () => mi,
    reader: () => ({ area: kanazawa?.id || kt?.key || "campus", clock: za }),
  });
  function updateState(state) {
    ready = true;
    useKeyboard = !!state.keyboard;
    _t.x = state.x;
    _t.y = state.y;
    _t.z = state.z;
    if (Math.abs(_t.y - 14.5) < 0.09) _t.y = 14.5;
    pn = state.yaw;
    yi = state.pitch;
    door = state.door || "";
    nearId = state.doorKey || "";
    prompt = state.action || "";
    nextStage = (state.stage || 0) % 3;
    if (spectator && state.angle != null) spectator = { angle: state.angle };
    if (full !== state.full) {
      full = !!state.full;
      document.dispatchEvent(new Event("fullscreenchange"));
    }
    if (state.arrive || current !== state.id) {
      current = state.id;
      endTrip();
      za = clockMode[state.time] || "day";
      spectator = false;
      _n = !!(je.panel === "camera" && _n);
      Os = null;
      const row = stops[current] || stops.gate,
        key = row[0];
      const city = key !== "campus" && !key.startsWith("room_");
      kanazawa = city ? { id: key, time: za, north: row[5] } : null;
      if (city)
        tripCredit.textContent =
          key === "kenrokuen" ? "国土地理院地図を加工して作成" : "© PLATEAU 2024　·　国土地理院（加工）";
      kt = key.startsWith("room_") ? roomAt(key, current) : null;
      kt?.update?.(_t);
      ns("hud").classList.toggle("kanazawa", city);
      if (!kt && !city && m2(current)) Os = { key: current, x: _t.x, z: _t.z, home: m2(current).id };
      je.sync(D2());
      je.arrive(ul());
      je.toast("");
      updateSettings();
      climateChanged();
      keyFocus();
    }
    kt?.update?.(_t);
    castState(state);
  }
  window.campusState = updateState;
  window.addEventListener("keydown", (e) => {
    if (e.metaKey || e.altKey || e.ctrlKey || e.target.closest?.("input,textarea,select,[contenteditable]"))
      return;
    const k = e.code;
    if (k === "Escape") {
      if (je.back()) return;
      if (full && e.isTrusted) {
        send("fullscreen");
        return;
      }
      if (underway) {
        endTrip();
        je.toast("");
        return;
      }
      if (kt) back();
      return;
    }
    if (e.repeat && !/^(Key[WASD]|Arrow|Shift)/.test(k)) return;
    if (je.key(k)) {
      e.preventDefault();
      return;
    }
    if (k === "KeyR") {
      walk("gate");
      return;
    }
    if (je.canvasBlocked || _n) return;
    if (k === "KeyE") {
      interact();
      return;
    }
    if (/^(Key[WASD]|Arrow|Shift)/.test(k)) {
      e.preventDefault();
      Ii.add(k);
    }
  });
  window.addEventListener("keyup", (e) => Ii.delete(e.code));
  window.addEventListener("blur", clearDrive);
  // Orbit the selected postcard around its world-space subject.
  Pi.addEventListener("pointerdown", (e) => {
    if (!_n || je.canvasBlocked || e.button !== 0 || turnPanel) return;
    turnPanel = { id: e.pointerId, x: e.clientX, y: e.clientY };
    Pi.setPointerCapture(e.pointerId);
  });
  Pi.addEventListener("pointermove", (e) => {
    if (!_n || !turnPanel || e.pointerId !== turnPanel.id) return;
    const speed = (2 * Math.PI) / Math.max(Pi.clientHeight, 1);
    send("drive", { yaw: (turnPanel.x - e.clientX) * speed, pitch: (e.clientY - turnPanel.y) * speed });
    turnPanel.x = e.clientX;
    turnPanel.y = e.clientY;
  });
  for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
    Pi.addEventListener(ev, (e) => {
      if (e.pointerId === turnPanel?.id) turnPanel = null;
    });
  Pi.addEventListener(
    "wheel",
    (e) => {
      if ((!kanazawa && !_n) || je.canvasBlocked) return;
      e.preventDefault();
      send("zoom", { delta: e.deltaY });
    },
    { passive: false },
  );
  Pi.addEventListener("dblclick", () => {
    if (kanazawa && !je.canvasBlocked) send("zoom", { reset: true });
  });
  function tick(now) {
    if (!ready) {
      if (now - frameTime > 360) {
        frameTime = now;
        send("ready");
      }
      requestAnimationFrame(tick);
      return;
    }
    campusWeather.tick(now);
    campusSounds.tick(now);
    climateChanged();
    updateSettings();
    keyFocus();
    const key = (k) => (useKeyboard ? 0 : Number(Ii.has(k))),
      v = Xn.getMove(),
      l = Xn.consumeLook();
    const drive = {
      side: key("KeyD") - key("KeyA") + v.x,
      forward: key("KeyW") - key("KeyS") + v.y,
      up: useKeyboard
        ? 0
        : Number(flyKeys.has("Space")) - Number(flyKeys.has("ControlLeft") || flyKeys.has("ControlRight")),
      run: !!(v.sprint || key("ShiftLeft") || key("ShiftRight")),
      horizontal: key("ArrowLeft") - key("ArrowRight"),
      vertical: key("ArrowUp") - key("ArrowDown"),
      yaw: l.dyaw,
      pitch: l.dpitch,
      reset: l.resetPitch,
    };
    const record = JSON.stringify(drive);
    if (
      !je.canvasBlocked &&
      !_n &&
      !underway &&
      (record !== moveRecord || l.dyaw || l.dpitch || l.resetPitch || now - lastSent > 230)
    ) {
      send("drive", drive);
      moveRecord = record;
      lastSent = now;
    }
    je.sync(D2());
    flyState();
    castTick(now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
  console.log("Campus controls ready");
})();
