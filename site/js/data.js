// Данные о блюдах — ЗАГЛУШКИ. Заменить на реальные фото/цены/описания перед запуском.
// Фото — временные (SVG-плейсхолдеры с эмодзи по теме блюда), заменить на реальные при наполнении контентом.

const CATEGORIES = [
  { id: "hot", title: "Горячее", chip: "🔥 Горячее · новинка" },
  { id: "bruschette", title: "Брускетты" },
  { id: "profiteroles", title: "Профитроли" },
  { id: "rolls", title: "Рулетики из ветчины" },
  { id: "croissants", title: "Мини-круассаны" },
  { id: "crostini", title: "Кростини" },
  { id: "tartlets", title: "Тарталетки" },
  { id: "napoleons", title: "Солёные наполеоны" },
  { id: "sandwiches", title: "Мини сэндвичи" },
  { id: "salads", title: "Салаты" },
  { id: "burgers", title: "Мини бургеры" },
  { id: "quiches", title: "Киши" },
  { id: "cheesecakes", title: "Чизкейки" },
  { id: "biscuit-rolls", title: "Закусочные рулеты" },
  { id: "pies", title: "Пироги" },
  { id: "desserts", title: "Десерты" },
  { id: "sets", title: "Сеты" },
];

function placeholderImg(emoji, bg) {
  var svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='400' height='300'>" +
    "<rect width='100%' height='100%' fill='" + bg + "'/>" +
    "<text x='50%' y='53%' font-size='118' text-anchor='middle' dominant-baseline='middle'>" + emoji + "</text>" +
    "</svg>";
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

const ITEMS = [
  { id: "kimchi-500", type: "snack", category: "kimchi", name: "Капуста кимчи — 500 г", weight: "500 г", price: 20, img: "assets/kimchi/500-g.webp", url: "/kimchi/?size=500", minQty: 1, qtyStep: 1, noDiscount: true },
  { id: "kimchi-1000", type: "snack", category: "kimchi", name: "Капуста кимчи — 1 кг", weight: "1 кг", price: 35, img: "assets/kimchi/1-kg.webp", url: "/kimchi/?size=1000", minQty: 1, qtyStep: 1, noDiscount: true },
  // Брускетты
  { id: "b1", category: "bruschette", name: "Брускетта с лососем и крем-сыром", weight: "40 г", price: 5.50, composition: "Хрустящая чиабатта, слабосолёный лосось, крем-сыр", description: "Нежный лосось и сливочный крем-сыр на хрустящей чиабатте.", img: "assets/bruschette/salmon-cream-cheese.jpg" },
  { id: "b2", category: "bruschette", name: "Брускетта с креветкой и муссом из авокадо", weight: "40 г", price: 5.00, composition: "Хрустящая чиабатта, креветка, мусс из авокадо", description: "Свежая закуска с нежным муссом из авокадо и креветкой.", img: "assets/bruschette/shrimp-avocado-green.jpg" },
  { id: "b3", category: "bruschette", name: "Брускетта с ростбифом, вялеными томатами и медово-горчичным соусом", weight: "40 г", price: 4.00, composition: "Хрустящая чиабатта, ростбиф, вяленые томаты, медово-горчичный соус", description: "Сытное сочетание ростбифа, вяленых томатов и пикантного соуса.", img: "assets/bruschette/roast-beef-tomatoes.jpg?v=2" },
  { id: "b4", category: "bruschette", name: "Брускетта с риетом из утки, вишнёвым конфитюром и лепестками миндаля", weight: "40 г", price: 4.00, composition: "Хрустящая чиабатта, риет из утки, вишнёвый конфитюр, лепестки миндаля", description: "Насыщенный утиный риет с вишнёвой нотой и лепестками миндаля.", img: "assets/bruschette/duck-rillette-cherry.jpg?v=2" },
  { id: "b5", category: "bruschette", name: "Брускетта с жареным куриным бедром, сельдереем, виноградом и беконом", weight: "40 г", price: 4.00, composition: "Хрустящая чиабатта, жареное куриное бедро, сельдерей, виноград, бекон", description: "Сочная курица с виноградом, сельдереем и хрустящим беконом.", img: "assets/bruschette/chicken-grape-bacon.jpg?v=2" },
  { id: "b6", category: "bruschette", name: "Брускетта с тартаром из говядины", weight: "40 г", price: 4.20, composition: "Хрустящая чиабатта, тартар из говядины", description: "Выразительная мясная закуска в аккуратной порционной подаче.", img: "assets/bruschette/beef-tartare.jpg" },
  { id: "b7", category: "bruschette", name: "Брускетта с тартаром из сыровяленой колбасы", weight: "40 г", price: 4.20, composition: "Хрустящая чиабатта, тартар из сыровяленой колбасы", description: "Пикантный тартар из сыровяленой колбасы на хрустящей чиабатте.", img: "assets/bruschette/salami-tartare.jpg" },

  // Профитроли
  { id: "p1", category: "profiteroles", name: "Профитроли с курицей и сыром", weight: "25 г", price: 2.60, composition: "Заварное тесто, куриное филе, сыр, соус", description: "Мини-профитроли с сытной начинкой.", img: placeholderImg("🍗", "#F3E8FF") },
  { id: "p2", category: "profiteroles", name: "Профитроли с лососем", weight: "25 г", price: 3.20, composition: "Заварное тесто, лосось, крем-сыр", description: "Изысканная закуска для фуршета.", img: placeholderImg("🐟", "#F3E8FF") },
  { id: "p3", category: "profiteroles", name: "Профитроли с ветчиной и грибами", weight: "25 г", price: 2.80, composition: "Заварное тесто, ветчина, грибы, сливочный соус", description: "Насыщенная начинка в нежном тесте.", img: placeholderImg("🍄", "#F3E8FF") },
  { id: "p4", category: "profiteroles", name: "Профитроли сладкие (крем)", weight: "25 г", price: 2.40, composition: "Заварное тесто, заварной крем, сахарная пудра", description: "Десертный вариант для сладкого стола.", img: placeholderImg("🍮", "#F3E8FF") },

  // Рулетики из ветчины
  { id: "r1", category: "rolls", name: "Рулетик из ветчины с крем-сыром и вялеными томатами", weight: "50 г", price: 75 / 21, bundlePrice: 75, img: "assets/boxes/ham-rolls-appetizing-mobile.jpg" },
  { id: "r2", category: "rolls", name: "Рулетик из ветчины с чесноком и грецким орехом", weight: "50 г", price: 75 / 21, bundlePrice: 75, img: "assets/boxes/ham-rolls-appetizing-mobile.jpg" },
  { id: "r3", category: "rolls", name: "Рулетик из ветчины с фетой и зеленью", weight: "50 г", price: 75 / 21, bundlePrice: 75, img: "assets/boxes/ham-rolls-appetizing-mobile.jpg" },

  // Мини-круассаны
  { id: "cr1", category: "croissants", name: "Мини-круассан с ростбифом, маринованным огурцом и вялеными томатами", weight: "90 г", price: 8.00, img: "assets/croissants/croissant-roast-beef.jpg" },
  { id: "cr2", category: "croissants", name: "Мини-круассан с крем-сыром и слабосолёной форелью", weight: "90 г", price: 8.00, img: "assets/croissants/croissant-trout.jpg" },
  { id: "cr3", category: "croissants", name: "Мини-круассан «Цезарь» с куриным филе и томатом", weight: "90 г", price: 8.00, img: "assets/croissants/croissant-caesar.jpg" },

  // Кростини
  { id: "kr1", category: "crostini", name: "Кростини с грудинкой и корнишонами", weight: "55 г", price: 3.25, img: "assets/boxes/crostini-detail-mobile.jpg" },
  { id: "kr2", category: "crostini", name: "Кростини с сельдью и сладким перцем", weight: "55 г", price: 3.25, img: "assets/boxes/crostini-overview-mobile.jpg" },

  // Тарталетки
  { id: "t1", category: "tartlets", name: "Запечённая тарталетка с курицей и грибами", weight: "60 г", price: 4.00, img: "assets/tartlets/tartlet-chicken-mushrooms.jpg" },
  { id: "t2", category: "tartlets", name: "Запечённая тарталетка с лососем и брокколи", weight: "60 г", price: 5.50, img: "assets/tartlets/tartlet-salmon-broccoli.jpg" },
  { id: "t3", category: "tartlets", name: "Запечённая тарталетка с белыми грибами", weight: "60 г", price: 4.00, img: "assets/tartlets/tartlet-porcini.jpg" },
  { id: "t4", category: "tartlets", name: "Запечённая тарталетка со снежным крабом и соусом терияки", weight: "60 г", price: 4.00, img: "assets/tartlets/tartlet-snow-crab-teriyaki.jpg" },

  // Солёные наполеоны
  { id: "napoleon-duck", category: "napoleons", name: "Наполеон с утиным паштетом и клюквенным конфитюром", weight: "1 шт. ≈ 40 г", price: 65 / 18, img: "assets/napoleons/duck-cranberry-box-20261214.webp" },
  { id: "napoleon-chicken", category: "napoleons", name: "Наполеон с курицей и грибами", weight: "1 шт. ≈ 40 г", price: 65 / 18, img: "assets/napoleons/chicken-mushroom-box.png?v=20260926-natural" },
  { id: "napoleon-tuna", category: "napoleons", name: "Наполеон с тунцом и сыром", weight: "1 шт. ≈ 40 г", price: 65 / 18, img: "assets/napoleons/tuna-cheese-box.png?v=20260926-natural" },

  // Мини сэндвичи
  { id: "s1", category: "sandwiches", name: "Мини сэндвич с ростбифом", weight: "45 г", price: 3.80, composition: "Хлеб, ростбиф, руккола, соус", description: "Сытный и аккуратный мини-формат.", img: placeholderImg("🥩", "#E3F2FD") },
  { id: "s2", category: "sandwiches", name: "Мини сэндвич с индейкой и авокадо", weight: "45 г", price: 3.60, composition: "Хлеб, индейка, авокадо, листовой салат", description: "Лёгкий вариант с нежной начинкой.", img: placeholderImg("🥑", "#E3F2FD") },
  { id: "s3", category: "sandwiches", name: "Мини сэндвич с лососем", weight: "45 г", price: 4.40, composition: "Хлеб, лосось, крем-сыр, огурец", description: "Праздничный вариант мини-сэндвича.", img: placeholderImg("🐟", "#E3F2FD") },
  { id: "s4", category: "sandwiches", name: "Мини сэндвич вегетарианский", weight: "45 г", price: 3.20, composition: "Хлеб, овощи, хумус, зелень", description: "Свежий вегетарианский выбор.", img: placeholderImg("🥬", "#E3F2FD") },

  // Салаты
  { id: "sl1", category: "salads", name: "«Цезарь» с курицей", weight: "130 г", price: 9.00, img: "assets/boxes/caesar-portion-mobile.jpg" },
  { id: "sl2", category: "salads", name: "«Цезарь» с креветками", weight: "130 г", price: 11.00, note: "В каждой порции — 2 креветки", img: "assets/boxes/caesar-shrimp-detail-mobile.jpg" },
  { id: "sl3", category: "salads", name: "Греческий салат", weight: "130 г", price: 8.00, img: "assets/salads/greek-salad-portion-box.jpg" },

  // Мини бургеры
  { id: "bg1", category: "burgers", name: "Мини бургер classic", weight: "70 г", price: 5.20, composition: "Булочка бриошь, говяжья котлета, сыр, соус", description: "Мини-версия классического бургера.", img: placeholderImg("🍔", "#FDEBEB") },
  { id: "bg2", category: "burgers", name: "Мини бургер с курицей", weight: "70 г", price: 4.60, composition: "Булочка бриошь, куриная котлета, соус, салат", description: "Нежная курица в хрустящей панировке.", img: placeholderImg("🍗", "#FDEBEB") },
  { id: "bg3", category: "burgers", name: "Мини бургер вегетарианский", weight: "70 г", price: 4.30, composition: "Булочка бриошь, овощная котлета, соус, салат", description: "Сытный вегетарианский вариант.", img: placeholderImg("🥦", "#FDEBEB") },
  { id: "bg4", category: "burgers", name: "Мини бургер с лососем", weight: "70 г", price: 5.80, composition: "Булочка бриошь, котлета из лосося, соус тар-тар", description: "Необычный рыбный мини-бургер.", img: placeholderImg("🐟", "#FDEBEB") },

  // Киши
  { id: "q1", category: "quiches", name: "Киш с курицей и грибами", weight: "80 г", price: 4.90, composition: "Песочное тесто, курица, грибы, сливочная заливка", description: "Порционный тёплый пирог.", img: placeholderImg("🍗", "#FFF8E1") },
  { id: "q2", category: "quiches", name: "Киш лорен (бекон, сыр)", weight: "80 г", price: 5.20, composition: "Песочное тесто, бекон, сыр, заливка из яиц и сливок", description: "Классический французский киш.", img: placeholderImg("🥓", "#FFF8E1") },
  { id: "q3", category: "quiches", name: "Киш со шпинатом и сыром фета", weight: "80 г", price: 4.70, composition: "Песочное тесто, шпинат, фета, заливка", description: "Лёгкий вегетарианский вариант киша.", img: placeholderImg("🥬", "#FFF8E1") },
  { id: "q4", category: "quiches", name: "Киш с лососем", weight: "80 г", price: 5.80, composition: "Песочное тесто, лосось, укроп, заливка", description: "Праздничный вариант с красной рыбой.", img: placeholderImg("🐟", "#FFF8E1") },

  // Чизкейки
  { id: "c1", category: "cheesecakes", name: "Чизкейк Нью-Йорк порционный", weight: "60 г", price: 4.30, composition: "Творожный сыр, песочная основа, сливки", description: "Классический нью-йоркский чизкейк.", img: placeholderImg("🍰", "#FCE4EC") },
  { id: "c2", category: "cheesecakes", name: "Чизкейк с ягодами", weight: "60 г", price: 4.70, composition: "Творожный сыр, песочная основа, ягодный соус", description: "Свежая ягодная нота в десерте.", img: placeholderImg("🍓", "#FCE4EC") },
  { id: "c3", category: "cheesecakes", name: "Чизкейк шоколадный", weight: "60 г", price: 4.70, composition: "Творожный сыр, какао, шоколадная основа", description: "Насыщенный шоколадный вкус.", img: placeholderImg("🍫", "#FCE4EC") },
  { id: "c4", category: "cheesecakes", name: "Чизкейк с манго и маракуйей", weight: "60 г", price: 5.00, composition: "Творожный сыр, манго, маракуйя, песочная основа", description: "Яркий тропический десерт.", img: placeholderImg("🥭", "#FCE4EC") },

  // Закусочные рулеты
  { id: "br1", category: "biscuit-rolls", name: "Шпинатный рулет", weight: "450 г", price: 55.00, priceUnit: "рулет", orderLabel: "Нарежем на любое количество кусков", img: "assets/rolls/spinach-roll.jpg" },
  { id: "br2", category: "biscuit-rolls", name: "Свекольный рулет с сыром, чесноком и зеленью", weight: "450 г", price: 40.00, priceUnit: "рулет", orderLabel: "Нарежем на любое количество кусков", img: "assets/rolls/beetroot-roll.jpg" },
  { id: "br3", category: "biscuit-rolls", name: "Морковный рулет с курицей, грибами и грецким орехом", weight: "450 г", price: 45.00, priceUnit: "рулет", orderLabel: "Нарежем на любое количество кусков", img: "assets/rolls/carrot-roll.jpg" },

  // Пироги
  { id: "pie-chicken", category: "pies", name: "Пирог с курицей, сыром фета и томатами черри", weight: "1 кг", price: 45.00, priceUnit: "пирог", hideOrderLabel: true, img: "assets/boxes/chicken-feta-cherry-pie-whole.jpg" },
  { id: "pie-cabbage", category: "pies", name: "Пирог с капустой и грибами", weight: "1 кг", price: 40.00, priceUnit: "пирог", hideOrderLabel: true, img: "assets/boxes/cabbage-mushroom-pie-whole.jpg" },
  { id: "pie-cheeseburger", category: "pies", name: "Пирог «Чизбургер»", weight: "1 кг", price: 55.00, priceUnit: "пирог", hideOrderLabel: true, note: "Говядина, маринованные огурцы, томаты, сыр чеддер и фирменный бургер-соус.", img: "assets/boxes/chicken-feta-cherry-pie-whole.jpg" },

  // Горячее на праздничный стол (с 14.11.2026)
  { id: "hot-chicken-pineapple", category: "hot", badge: "Новинка", name: "Филе птицы в сыре с ананасом", weight: "250 г", price: 10.00, orderLabel: "Заказ от 1 шт.", img: "assets/hot/chicken-fillet-cheese-pineapple.jpg" },
  { id: "hot-french-meat", category: "hot", badge: "Новинка", name: "Мясо по-французски (рулет в беконе)", weight: "1 кг", price: 80.00, priceUnit: "рулет", hideOrderLabel: true, img: "assets/hot/french-meat-bacon-roll-cut.jpg", images: ["assets/hot/french-meat-bacon-roll-cut.jpg", "assets/hot/french-meat-bacon-roll-whole.jpg"] },
  { id: "hot-chicken-cutlet", category: "hot", badge: "Новинка", name: "Рубленая куриная котлета с сыром и сладким перцем", weight: "100 г", price: 6.00, orderLabel: "Заказ от 1 шт.", img: "assets/hot/chicken-cutlets-cheese-pepper.jpg" },
  { id: "hot-chicken-roll", category: "hot", badge: "Новинка", name: "Рулет из птицы с грибами и грецким орехом", weight: "1,2 кг", price: 65.00, priceUnit: "рулет", hideOrderLabel: true, img: "assets/hot/chicken-roll-mushrooms-walnut.jpg" },
  { id: "hot-salmon-wellington", category: "hot", badge: "Новинка", name: "Лосось Веллингтон", weight: "900 г", price: 90.00, hideOrderLabel: true, img: "assets/hot/salmon-wellington-slices.jpg", images: ["assets/hot/salmon-wellington-slices.jpg", "assets/hot/salmon-wellington-whole.jpg"] },
  { id: "hot-liver-cake", category: "hot", badge: "Новинка", name: "Печёночный торт", weight: "1,2 кг", price: 65.00, priceUnit: "торт", hideOrderLabel: true, img: "assets/hot/liver-cake.jpg", images: ["assets/hot/liver-cake.jpg", "assets/hot/liver-cake-side.jpg"] },

  // Десерты
  { id: "d1", category: "desserts", name: "Шоколадное пирожное", price: 55.00, priceUnit: "кг", orderLabel: "Заказ кратно 1 кг. Разрежем на нужное количество кусочков", img: "assets/boxes/chocolate-cakes-detail.jpg" },
  { id: "d2", category: "desserts", name: "Басский чизкейк", weight: "900 г", price: 70.00, priceUnit: "чизкейк", hideOrderLabel: true, img: "assets/desserts/basque-cheesecake.jpg" },

  // Сеты
  { id: "set1", category: "sets", name: "Сет «Сыры и фрукты»", weight: "на 10 персон", price: 105.00, composition: "Ассорти сыров, виноград, орехи, мёд, крекеры", description: "Изысканная сырная тарелка для гостей.", img: placeholderImg("🧀", "#F1F8E9") },
  { id: "set2", category: "sets", name: "Сет «Мясные нарезки»", weight: "на 10 персон", price: 115.00, composition: "Ассорти колбас и мясных деликатесов, маслины, зелень", description: "Насыщенное мясное ассорти.", img: placeholderImg("🥩", "#F1F8E9") },
  { id: "set3", category: "sets", name: "Фритюрный сет", weight: "на 10 персон", price: 95.00, composition: "Ассорти закусок во фритюре: наггетсы, кольца кальмара, сырные шарики, соусы", description: "Горячие закуски для активного банкета.", img: placeholderImg("🍤", "#F1F8E9") },
  { id: "set4", category: "sets", name: "Сет «Под крепкие напитки»", weight: "на 10 персон", price: 110.00, composition: "Солёности, маринады, мясная и сырная нарезка, хлеб", description: "Классическая закуска под крепкий алкоголь.", img: placeholderImg("🥃", "#F1F8E9") },
];

// Временные правила конструктора для локального прототипа. Перед публикацией
// minQty и qtyStep утверждаются отдельно для каждой реальной позиции.
const DEMO_RULES = {
  bruschette: [4, 4], profiteroles: [8, 8], rolls: [21, 21],
  croissants: [5, 5], crostini: [10, 10],
  tartlets: [4, 4], sandwiches: [6, 6], salads: [9, 9],
  burgers: [6, 6], quiches: [6, 6], cheesecakes: [4, 4],
  "biscuit-rolls": [1, 1], desserts: [1, 1],
  napoleons: [18, 18], pies: [1, 1], hot: [1, 1], "new-year": [1, 1]
};

ITEMS.push(
  { id: "box-bruschetta-profiterole-roll", type: "ready-box", name: "Брускетты, профитроли и шпинатный рулет", weight: "Бокс №1 · 20 шт. + рулет · 1 000 г", price: 130, oldPrice: 185, img: "assets/boxes/bruschetta-profiterole-roll-cover.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-napoleons-big", type: "ready-box", name: "Большой бокс солёных «Наполеонов»", weight: "Бокс №2 · 32 шт. · 1 280 г", price: 100, oldPrice: 150, img: "assets/boxes/napoleons-big-box-cover.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-croissant-bruschetta-canape", type: "ready-box", name: "Мини-круассаны, брускетты и канапе", weight: "Бокс №3 · 21 шт. · 985 г", price: 120, oldPrice: 150, img: "assets/boxes/croissant-bruschetta-canape-cover.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-sparkling", type: "ready-box", name: "Бокс к игристому", weight: "Бокс №4 · 900 г", price: 140, oldPrice: 170, img: "assets/boxes/sparkling-box-cover.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-croissants", type: "ready-box", name: "Мини-круассаны", weight: "Бокс №5 · 15 шт. · 900 г", price: 120, img: "assets/boxes/croissants-appetizing-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-salmon-crab", type: "ready-box", name: "Бокс «Фуршетный»", weight: "Бокс №6 · 44 шт. + рулет · 1 490 г", price: 180, img: "assets/boxes/salmon-crab-appetizing-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-crostini", type: "ready-box", name: "Кростини к крепким напиткам", weight: "Бокс №7 · 20 шт. · 1 100 г", price: 65, img: "assets/boxes/crostini-overview-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-baked-tartlets", type: "ready-box", name: "Запечённые тарталетки", weight: "Бокс №8 · 16 шт. · 960 г", price: 65, img: "assets/boxes/baked-tartlets-overview-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-napoleons", type: "ready-box", name: "Солёные «Наполеоны»", weight: "Бокс №9 · 18 шт. · 720 г", price: 65, img: "assets/boxes/napoleons-overview-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-caesar", type: "ready-box", name: "«Цезарь» с курицей", weight: "Бокс №10 · 9 шт. · 1 170 г", price: 81, img: "assets/boxes/caesar-outdoor-box-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-caesar-shrimp", type: "ready-box", name: "«Цезарь» с креветками", weight: "Бокс №11 · 9 шт. · 1 170 г", price: 99, img: "assets/boxes/caesar-shrimp-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-greek", type: "ready-box", name: "Греческий салат", weight: "Бокс №12 · 9 шт. · 1 170 г", price: 72, img: "assets/boxes/greek-overview-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-ham-rolls", type: "ready-box", name: "Рулетики из ветчины (три начинки)", weight: "Бокс №13 · 21 шт. · 1 050 г", price: 75, img: "assets/boxes/ham-rolls-appetizing-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-assorted-rolls", type: "ready-box", name: "Ассорти рулетиков", weight: "Бокс №14 · 30 шт. · 1 340 г", price: 110, img: "assets/boxes/assorted-rolls-box.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-eggplant-rolls", type: "ready-box", name: "Рулетики из баклажана", weight: "Бокс №15 · 18 шт. · 720 г", price: 65, img: "assets/boxes/eggplant-rolls-detail-mobile.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-three-rolls", type: "ready-box", name: "Три закусочных рулета", weight: "Бокс №16 · 3 рулета · 1 350 г", price: 120, img: "assets/boxes/three-savory-rolls-box.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-profiteroles-mini", type: "ready-box", name: "Малый бокс профитролей", weight: "Бокс №17 · 16 шт. · 480 г", price: 45, img: "assets/boxes/profiteroles-mini-box-overview.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-profiteroles", type: "ready-box", name: "Большой бокс профитролей", weight: "Бокс №18 · 25 шт. · 750 г", price: 70, img: "assets/boxes/profiteroles-overview.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-mini-tartlets", type: "ready-box", name: "Мини-тарталетки", weight: "Бокс №19 · 64 шт. · 1 280 г", price: 130, img: "assets/boxes/mini-tartlets-box.jpg?v=3", minQty: 1, qtyStep: 1 },
  { id: "box-canapes", type: "ready-box", name: "Канапе", weight: "Бокс №20 · 21 шт. · 630 г", price: 65, img: "assets/boxes/canapes-overview.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-bruschetta-salmon-shrimp", type: "ready-box", name: "Брускетты с лососем и креветкой", weight: "Бокс №21 · 20 шт. · 800 г", price: 90, img: "assets/boxes/bruschetta-salmon-shrimp-overview-20261014.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-chicken-pie", type: "ready-box", name: "Пирог с курицей, сыром фета и томатами черри", weight: "Бокс №22 · 1 пирог · 1 кг", price: 45, img: "assets/boxes/chicken-feta-cherry-pie-whole.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-cabbage-pie", type: "ready-box", name: "Пирог с капустой и грибами", weight: "Бокс №23 · 1 пирог · 1 кг", price: 40, img: "assets/boxes/cabbage-mushroom-pie-whole.jpg", minQty: 1, qtyStep: 1 },
  { id: "box-chocolate-cakes", type: "ready-box", name: "Шоколадные пирожные", weight: "Бокс №24 · 18 шт. · 2 160 г", price: 108, img: "assets/boxes/chocolate-cakes-overview.jpg?v=3", minQty: 1, qtyStep: 1 },
  { id: "box-basque-cheesecake", type: "ready-box", name: "Басский чизкейк", weight: "Бокс №25 · 1 чизкейк · 900 г", price: 70, img: "assets/desserts/basque-cheesecake.jpg", minQty: 1, qtyStep: 1 }
);

// Наборы на 10 человек (страница /furshet-na-10-chelovek/, собирается tools/build_furshet10_page.py).
// oldPrice — сумма боксов набора по ценам сайта.
ITEMS.push(
  { id: "set10-sparkling", type: "set", name: "Набор №1 «Классический фуршет» на 10 человек", weight: "5 боксов · 3 770 г", price: 380, oldPrice: 435, img: "assets/boxes/sparkling-box-cover.jpg", url: "/furshet-na-10-chelovek/#set-1", minQty: 1, qtyStep: 1 },
  { id: "set10-big", type: "set", name: "Набор №2 «Большой фуршет с пирогом и круассанами» на 10 человек", weight: "7 боксов · 5 670 г", price: 540, oldPrice: 570, img: "assets/boxes/croissants-appetizing-mobile.jpg", url: "/furshet-na-10-chelovek/#set-2", minQty: 1, qtyStep: 1 },
  { id: "set10-dessert", type: "set", name: "Набор №3 «Закуски, пирог и десерт» на 10 человек", weight: "4 бокса · 4 280 г", price: 310, oldPrice: 330, img: "assets/boxes/bruschetta-profiterole-roll-cover.jpg", url: "/furshet-na-10-chelovek/#set-3", minQty: 1, qtyStep: 1 }
);

// Новогодние наборы для офиса (страница /novogodniy-korporativ-v-ofis/, собирается tools/build_corporate_ny_page.py).
// oldPrice — сумма боксов набора по ценам сайта.
ITEMS.push(
  { id: "setny-15", type: "set", name: "Новогодний набор на 15 человек", weight: "7 боксов · 6 770 г", price: 629, oldPrice: 740, img: "assets/boxes/sparkling-box-cover.jpg", url: "/novogodniy-korporativ-v-ofis/#set-15", minQty: 1, qtyStep: 1 },
  { id: "setny-20", type: "set", name: "Набор на 20 человек", weight: "9 боксов · 10 380 г", price: 952, oldPrice: 1305, img: "assets/boxes/sparkling-box-cover.jpg", url: "/novogodniy-korporativ-v-ofis/#set-20", minQty: 1, qtyStep: 1 },
  { id: "setny-30", type: "set", name: "Новогодний набор на 30 человек", weight: "18 боксов · 18 005 г", price: 1424, oldPrice: 1780, img: "assets/boxes/sparkling-box-cover.jpg", url: "/novogodniy-korporativ-v-ofis/#set-30", minQty: 1, qtyStep: 1 },
  { id: "set-company", type: "set", name: "Набор для компании на 5–8 человек", weight: "3 бокса · 2 535 г", price: 260, oldPrice: 310, noDiscount: true, img: "assets/boxes/croissant-bruschetta-canape-cover.jpg", url: "/keytering-na-den-rozhdeniya/#set-company", minQty: 1, qtyStep: 1 },
);

// Позиции новогоднего меню 2027.
ITEMS.push(
  {"id": "ny2027-herring", "type": "snack", "category": "new-year", "name": "Сельдь под шубой", "weight": "1,3 кг", "price": 65, "img": "assets/new-year-2027/herring-cover.webp", "images": ["assets/new-year-2027/herring-cover.webp", "assets/new-year-2027/herring-2-retouched.jpg"], "url": "/novogodniy-furshet/#ny2027-herring", "minQty": 1, "qtyStep": 1, "priceUnit": "порцию", "description": "Оформили как бенто-торт, а внутри — классическая селёдочка под шубой.", "composition": "Картофель, сельдь, лук, морковь, свёкла, майонез."},
  {"id": "ny2027-pomegranate-bracelet", "type": "snack", "category": "new-year", "name": "Салат «Гранатовый браслет» с говядиной", "weight": "1,3 кг", "price": 70, "img": "assets/new-year-2027/pomegranate-bracelet-cover.webp", "images": ["assets/new-year-2027/pomegranate-bracelet-cover.webp", "assets/new-year-2027/pomegranate-bracelet-1.jpg", "assets/new-year-2027/pomegranate-bracelet-2.jpg", "assets/new-year-2027/pomegranate-bracelet-3.jpg?v=2"], "url": "/novogodniy-furshet/#ny2027-pomegranate-bracelet", "minQty": 1, "qtyStep": 1, "priceUnit": "порцию", "description": "Слоёный салат с отварной говядиной. Сверху — зёрна граната и желе из гранатового сока.", "composition": "Картофель, жареный лук, отварная говядина, морковь, свёкла, гранат, майонез."},
  {"id": "ny2027-orange-duck", "type": "snack", "category": "new-year", "name": "Утка, запечённая в апельсиновой глазури", "weight": "1,6 кг", "price": 130, "img": "assets/new-year-2027/orange-duck-cover.webp", "images": ["assets/new-year-2027/orange-duck-cover.webp", "assets/new-year-2027/orange-duck-detail.webp"], "url": "/novogodniy-furshet/#ny2027-orange-duck", "minQty": 1, "qtyStep": 1, "priceUnit": "утку"},
  {"id": "ny2027-chicken-walnut", "type": "snack", "category": "new-year", "name": "Салат с курицей, грибами и грецким орехом", "weight": "1 кг", "price": 65, "img": "assets/new-year-2027/chicken-walnut-cover.webp", "images": ["assets/new-year-2027/chicken-walnut-cover.webp", "assets/new-year-2027/chicken-walnut-3-retouched.jpg"], "url": "/novogodniy-furshet/#ny2027-chicken-walnut", "minQty": 1, "qtyStep": 1, "priceUnit": "бокс", "description": "Курица и грибы, хрустящий грецкий орех и морковь по-корейски с майонезом.", "composition": "Курица, грибы, грецкий орех, морковь по-корейски, майонез."},
  {"id": "ny2027-olivier", "type": "snack", "category": "new-year", "name": "Оливье с копчёной курицей и ветчиной", "weight": "1 кг", "price": 60, "img": "assets/new-year-2027/olivier-1-retouched.jpg", "images": ["assets/new-year-2027/olivier-1-retouched.jpg", "assets/new-year-2027/olivier-2.jpg", "assets/new-year-2027/olivier-3.jpg?v=2"], "url": "/novogodniy-furshet/#ny2027-olivier", "minQty": 1, "qtyStep": 1, "priceUnit": "порцию", "description": "Оливье с копчёной курицей, ветчиной и молодым зелёным горошком. Упакуем в бокс, из которого салат удобно переложить на сервировочное блюдо.", "composition": "Картофель, молодой зелёный горошек, яйцо, морковь, копчёное куриное филе, ветчина, майонез."},
  {"id": "ny2027-mimosa", "type": "snack", "category": "new-year", "name": "Салат «Мимоза»", "weight": "1 кг", "price": 60, "img": "assets/new-year-2027/mimosa.webp", "images": ["assets/new-year-2027/mimosa.webp"], "url": "/novogodniy-furshet/#ny2027-mimosa", "minQty": 1, "qtyStep": 1, "priceUnit": "порцию", "description": "Слоёный салат с запечённой горбушей.", "composition": "Картофель, запечённая горбуша, морковь, яйцо, сыр, майонез."},
  {"id": "ny2027-caviar-fish-tartlets", "type": "snack", "category": "new-year", "name": "Бокс тарталеток с икрой и красной рыбой", "weight": "950 г", "price": 120, "img": "assets/new-year-2027/caviar-fish-tartlets-cover.webp", "images": ["assets/new-year-2027/caviar-fish-tartlets-cover.webp", "assets/new-year-2027/caviar-fish-tartlets-detail.webp"], "url": "/novogodniy-furshet/#ny2027-caviar-fish-tartlets", "minQty": 1, "qtyStep": 1, "priceUnit": "бокс", "description": "Готовим тарталетки с красной рыбой и натуральной красной икрой."},
  {"id": "ny2027-stuffed-chicken", "type": "snack", "category": "new-year", "name": "Курица, фаршированная блинами, грибами и сыром", "weight": "1,5 кг", "price": 100, "img": "assets/new-year-2027/stuffed-chicken-cut.jpg", "images": ["assets/new-year-2027/stuffed-chicken-cut.jpg", "assets/new-year-2027/stuffed-chicken-detail.jpg"], "url": "/novogodniy-furshet/#ny2027-stuffed-chicken", "minQty": 1, "qtyStep": 1, "priceUnit": "шт."},
  {"id": "ny2027-roasted-herb-potatoes", "type": "snack", "category": "new-year", "name": "Запечённый картофель с травами", "weight": "500 г", "price": 15, "img": "assets/new-year-2027/roasted-herb-potatoes.jpg", "images": ["assets/new-year-2027/roasted-herb-potatoes.jpg"], "url": "/novogodniy-furshet/#ny2027-roasted-herb-potatoes", "minQty": 1, "qtyStep": 1, "priceUnit": "порцию", "description": "Румяные картофельные дольки, запечённые с травами."},
  {"id": "ny2027-salad-tartlets", "type": "snack", "category": "new-year", "name": "Тарталетки с четырьмя видами салатов", "weight": "1 280 г", "price": 80, "img": "assets/new-year-2027/salad-tartlets-retouched.jpg", "images": ["assets/new-year-2027/salad-tartlets-retouched.jpg", "assets/new-year-2027/salad-tartlets-1.jpg", "assets/new-year-2027/salad-tartlets-3-retouched.jpg"], "url": "/novogodniy-furshet/#ny2027-salad-tartlets", "minQty": 1, "qtyStep": 1, "priceUnit": "бокс", "composition": "Оливье, «Гранатовый браслет», салат с креветками и ананасом, крабовый салат с форелью."},
  {"id": "ny2027-meat-skewers", "type": "snack", "category": "new-year", "name": "Мясные шашлычки", "weight": "900 г", "price": 100, "img": "assets/new-year-2027/meat-skewers-retouched.jpg", "images": ["assets/new-year-2027/meat-skewers-retouched.jpg"], "url": "/novogodniy-furshet/#ny2027-meat-skewers", "minQty": 1, "qtyStep": 1, "priceUnit": "порцию", "composition": "Из птицы с ананасом, из свинины в беконе, из говядины в кисло-сладком соусе."}
);

// Temporarily unavailable individually. Keep the existing sets intact.
const pausedIds = new Set([
  "br2",
  "br3",
  "hot-chicken-roll",
  "box-assorted-rolls",
  "box-three-rolls",
  "ny2027-orange-duck",
  "ny2027-chicken-walnut",
  "ny2027-olivier",
  "ny2027-caviar-fish-tartlets",
  "ny2027-salad-tartlets",
  "ny2027-meat-skewers"
]);
for (let i = ITEMS.length - 1; i >= 0; i--) {
  if (pausedIds.has(ITEMS[i].id)) ITEMS.splice(i, 1);
}

ITEMS.forEach(function (item) {
  if (!item.type) item.type = item.category === "sets" ? "legacy-placeholder" : "snack";
  if (item.type === "snack" && DEMO_RULES[item.category]) {
    item.minQty = DEMO_RULES[item.category][0];
    item.qtyStep = DEMO_RULES[item.category][1];
  }
});

var NY27 = {
  code: "NY27",
  rate: 0.10,
  startsAt: Date.parse("2026-12-04T00:00:00+03:00"),
  endsAt: Date.parse("2026-12-31T00:00:00+03:00"),
  isActive: function (now = Date.now()) {
    return now >= this.startsAt && now < this.endsAt;
  },
  eligible: function (item) {
    return item.type !== "set" && item.category !== "kimchi";
  }
};

if (typeof module !== "undefined") module.exports = { CATEGORIES, ITEMS, NY27 };
