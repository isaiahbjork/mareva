// Single source for the menu. In Webflow this is the "Dishes" CMS collection (see WEBFLOW_PORT.md).
// out: when the dish usually sells out (shown as the tide time). today: the CMS "On today" switch.
export const groups = [
  { slug: 'raw', name: 'Raw', note: 'From the ice. Shucked to order at the bar.', from: '4 PM' },
  { slug: 'small', name: 'Small', note: 'For the table, or for one very good evening at the counter.', from: '5 PM' },
  { slug: 'fire', name: 'From the fire', note: 'Live oak and charcoal. Whole fish are for two.', from: '6 PM' },
  { slug: 'sweet', name: 'Sweet', note: 'Three, always. Hannah changes one each week.', from: '8 PM' },
];

export const dishes = [
  { g: 'raw', slug: 'shuckers-choice', name: "Shucker’s choice, half dozen", desc: 'Two each from three creeks, muscadine mignonette, saltines', price: '21', out: '9:40 PM', img: 'dish-shucker', today: true },
  { g: 'raw', slug: 'dock-selects', name: 'Della’s selects', desc: 'Cold, briny, a little sweet at the hinge. By the piece', price: '3.50 ea', out: 'all night', img: 'dish-selects', today: true },
  { g: 'raw', slug: 'tower', name: 'Raw bar tower for two', desc: 'A dozen oysters, six clams, shrimp, crab claws, three sauces', price: '64', out: '8:15 PM', img: 'dish-tower', today: true },
  { g: 'raw', slug: 'clams', name: 'Middleneck clams on ice', desc: 'Fresh horseradish, lemon, the good hot sauce', price: '16', out: '9:10 PM', img: 'dish-clams', today: true },
  { g: 'small', slug: 'shrimp', name: 'Head-on Carolina shrimp', desc: 'Sea Island red peas, chile butter, charred scallion', price: '18', out: '8:50 PM', img: 'dish-shrimp', today: true },
  { g: 'small', slug: 'crab-claws', name: 'Cracked stone crab claws', desc: 'Brown-butter aioli, pickled Fresno, a mallet if you want one', price: '29', out: '7:30 PM', img: 'dish-crab', today: true },
  { g: 'small', slug: 'scallop', name: 'Scallop in the shell', desc: 'Mussel escabeche, benne seed, a spoon of the broth', price: '17', out: '9:00 PM', img: 'dish-scallop', today: true },
  { g: 'small', slug: 'market-board', name: 'The market board', desc: 'Whatever Dennis smoked this morning, with Della’s crackers', price: '22', out: '8:20 PM', img: 'dish-board', today: true },
  { g: 'fire', slug: 'sea-bass', name: 'Whole black sea bass', desc: 'Roasted red pepper, Carolina Gold rice, for two', price: '58', out: '8:45 PM', img: 'dish-seabass', today: true },
  { g: 'fire', slug: 'triggerfish', name: 'Triggerfish, brown butter', desc: 'Charred lemon, capers, last of the field peas', price: '34', out: '9:20 PM', img: 'dish-trigger', today: true },
  { g: 'fire', slug: 'sardines', name: 'Sardines over embers', desc: 'New potatoes, tomato and herb salad, sherry vinegar', price: '19', out: 'all night', img: 'dish-sardines', today: true },
  { g: 'fire', slug: 'octopus', name: 'Octopus and snapper', desc: 'Hearth-blistered, potatoes, salsa verde, lemon', price: '36', out: '9:30 PM', img: 'dish-octopus', today: true },
  { g: 'sweet', slug: 'flan', name: 'Buttermilk flan', desc: 'Burnt cane sugar, one very tall shard of it', price: '11', out: 'all night', img: 'dish-flan', today: true },
  { g: 'sweet', slug: 'sorghum', name: 'Sorghum ice cream', desc: 'Benne crumble, satsuma tuile, sea salt', price: '10', out: 'all night', img: 'dish-sorghum', today: true },
  { g: 'sweet', slug: 'tiramisu', name: 'Satsuma tiramisu', desc: 'Espresso, mascarpone, the zest of a whole orange', price: '12', out: '10:00 PM', img: 'dish-tiramisu', today: true },
];

export const offMenu = [
  { g: 'fire', name: 'Wreckfish collar', desc: 'Back when the boats find it. Not today.', price: '27' },
  { g: 'small', name: 'Crab rice', desc: 'Sundays only', price: '24' },
];

// The three Sam is pouring hardest this week: shown with their flat label cards. Producers are invented
// (names checked against real producers before use).
export const wines = [
  { slug: 'maree-basse', label: 'maree', producer: 'Domaine Guérineau-Pallu', name: 'Marée Basse', grape: 'Chenin Blanc', place: 'Anjou, Loire', year: '2023', bottle: '68', glass: '16', note: 'Wet stone and quince. Built for the raw bar.' },
  { slug: 'sal', label: 'sal', producer: 'Bodega Lumbre', name: 'Sal', grape: 'Listán Blanco', place: 'Tenerife, Canaries', year: '2024', bottle: '72', glass: '17', note: 'Volcanic ash, four hundred metres from the sea. Smoky, salty, bright.' },
  { slug: 'kalk', label: 'kalk', producer: 'Weingut Hollerbach', name: 'Kalk', grape: 'Blaufränkisch', place: 'Leithaberg, Austria', year: '2022', bottle: '64', glass: '15', note: 'Chilled red from limestone. Pour it with anything off the fire.' },
];

// By the glass tonight: the chalkboard list. `wine` points at a featured bottle above.
export const byGlass = [
  { style: 'Sparkling', what: 'Pét-nat of Chenin Blanc, a little cloudy', place: 'Montlouis, Loire', glass: '15', bottle: '58' },
  { style: 'White', wine: 'maree-basse' },
  { style: 'White', wine: 'sal' },
  { style: 'White', what: 'Muscadet, two winters on its lees', place: 'Sèvre et Maine, Loire', glass: '13', bottle: '52' },
  { style: 'White', what: 'Albariño from granite, no oak', place: 'Rías Baixas, Galicia', glass: '14', bottle: '56' },
  { style: 'Skin contact', what: 'Malvasia, eleven days on its skins', place: 'Karst, Friuli', glass: '16', bottle: '64' },
  { style: 'Rosé', what: 'Cinsault, pale and salty', place: 'Languedoc', glass: '13', bottle: '50' },
  { style: 'Chilled red', wine: 'kalk' },
  { style: 'Chilled red', what: 'Gamay, whole bunch, served cold', place: 'Beaujolais', glass: '14', bottle: '56' },
  { style: 'Red', what: 'Mencía from old terraces', place: 'Ribeira Sacra, Galicia', glass: '16', bottle: '66' },
];

// The rest of the 42: bottle only, by the list's own sections. Described by what's in the glass, no producer
// names (so nothing here borrows a real domaine).
export const bottles = [
  { style: 'Sparkling', rows: [
    ['Ancestral rosé of Grolleau, crown cap', 'Anjou, Loire', '2023', '54'],
    ['Blanc de blancs grower Champagne, zero dosage', 'Côte des Blancs', 'NV', '118'],
    ['Frizzante Lambrusco, dry and purple', 'Emilia', '2023', '48'],
    ['Sparkling Riesling, bottle-fermented', 'Finger Lakes, New York', '2021', '62'],
  ] },
  { style: 'White', rows: [
    ['Picpoul from the lagoon edge', 'Languedoc', '2024', '46'],
    ['Assyrtiko, old bush vines', 'Santorini', '2022', '78'],
    ['Riesling, bone dry, slate', 'Mosel', '2021', '70'],
    ['Chardonnay from chalk, a little reductive', 'Jura', '2020', '92'],
    ['Vermentino on granite', 'Gallura, Sardinia', '2023', '58'],
    ['Grüner Veltliner, single terrace', 'Wachau', '2022', '66'],
    ['Godello, aged on lees in old foudre', 'Valdeorras, Galicia', '2021', '64'],
    ['Sauvignon Blanc from flint', 'Sancerre, Loire', '2022', '84'],
    ['Savagnin, topped up, never oxidative', 'Jura', '2019', '110'],
  ] },
  { style: 'Skin contact', rows: [
    ['Rkatsiteli, six months in qvevri', 'Kakheti, Georgia', '2021', '68'],
    ['Pinot Grigio ramato, copper-pink', 'Collio, Friuli', '2022', '60'],
    ['Muscat, two weeks on skins, smells sweet, drinks dry', 'Alsace', '2023', '62'],
    ['Ribolla Gialla, a year on skins in amphora', 'Oslavia, Friuli', '2018', '124'],
  ] },
  { style: 'Rosé', rows: [
    ['Mourvèdre rosé, built for fish', 'Bandol', '2023', '72'],
    ['Saignée of Pinot Noir, darker than you expect', 'Sancerre, Loire', '2023', '58'],
    ['Txakoli rosado, poured from a height', 'Getaria, Basque Country', '2024', '50'],
  ] },
  { style: 'Chilled red', rows: [
    ['Pineau d’Aunis, peppery and light', 'Coteaux du Loir', '2022', '62'],
    ['Frappato, strawberries and salt', 'Vittoria, Sicily', '2023', '56'],
    ['Trousseau, pale as a rosé', 'Jura', '2022', '88'],
    ['Zweigelt, litre bottle', 'Burgenland, Austria', '2023', '48'],
  ] },
  { style: 'Red', rows: [
    ['Cabernet Franc from tuffeau', 'Chinon, Loire', '2020', '68'],
    ['Nerello Mascalese, high on the volcano', 'Etna, Sicily', '2020', '96'],
    ['Syrah, whole cluster, cool site', 'Northern Rhône', '2019', '112'],
    ['Carignan, ninety-year-old vines', 'Roussillon', '2021', '60'],
    ['Pinot Noir from the coast range', 'Sonoma Coast, California', '2021', '98'],
    ['Xinomavro, built to last', 'Naoussa, Greece', '2017', '86'],
  ] },
  { style: 'After dinner', rows: [
    ['Manzanilla, from a bodega by the sea', 'Sanlúcar de Barrameda', 'NV', '58'],
    ['Late-harvest Chenin, 500 ml', 'Coteaux du Layon, Loire', '2018', '74'],
  ] },
];

// The house's own lines, for the slow strip between private dining and visit (no attributions).
export const houseLines = [
  'Fourteen seats at the bar, held for no one.',
  'If it’s circled in chalk, order it.',
  'Whole fish are for two.',
  'Mondays the boats rest. So do we.',
  'The flan is not optional.',
];

export const film = ['room-dim', 'shucking', 'two-glasses', 'candle-table', 'flame', 'hands-oysters', 'full-room', 'harbor', 'night-front', 'marsh'];
export const filmCaptions = {
  'room-dim': '3:55 PM, before the doors',
  shucking: 'Luis, forty dozen in, not yet tired',
  'two-glasses': 'One of each, for the indecisive',
  'candle-table': 'Table nine, a birthday, the fourth bottle',
  flame: 'The hearth, live oak, a whole bass in the basket',
  'hands-oysters': 'The last one is always contested',
  'full-room': '8:10 PM, every seat',
  harbor: 'Shem Creek, 6:10 AM, the boats in',
  'night-front': 'Upper King after the rain, closing time',
  marsh: 'Where the oysters grow, twenty minutes south',
};
