// Gegevens voor Mijn Huisdier. Feiten: LICG-huisdierenbijsluiters konijn (2022), cavia en goudhamster (2024).
// oordeel: 'goed' | 'kan' | 'fout'. Per soort kan het oordeel en de uitleg anders zijn.

const SOORTEN = {
  konijn: {
    id:'konijn', naam:'konijn', Naam:'Konijn', mv:'konijnen', em:'🐇', paar:true,
    start:700, volw:1500, maxG:1800, eenheid:'g', leeftijd:'8 tot 10 jaar', actief:'schemer',
    kort:'Groepsdier. Altijd met z\'n tweeën, veel ruimte om te rennen en te graven. Eet vooral hooi.',
    kleuren:{
      wild:   {naam:'Wildkleur',  a:'#8a6a4a', b:'#c9b394', oog:'#2a1a10'},
      wit:    {naam:'Wit (blauw oog)', a:'#f4f1ea', b:'#ffffff', oog:'#3a5a8a'},
      zwart:  {naam:'Zwart-wit',  a:'#2c2a2a', b:'#f4f1ea', oog:'#2a1a10', vlek:true},
      creme:  {naam:'Crème',      a:'#e8cfa4', b:'#f6ead2', oog:'#5a2a10'},
      grijs:  {naam:'Blauwgrijs', a:'#7d8590', b:'#b8bec6', oog:'#2a2a2a'}
    }
  },
  cavia: {
    id:'cavia', naam:'cavia', Naam:'Cavia', mv:'cavia\'s', em:'🐹', paar:true,
    start:350, volw:950, maxG:1200, eenheid:'g', leeftijd:'4 tot 8 jaar', actief:'dag',
    kort:'Groepsdier. Altijd met z\'n tweeën. Kan zelf geen vitamine C maken, dus elke dag de goede groente.',
    kleuren:{
      rood:   {naam:'Rood-wit',   a:'#c26a32', b:'#f6f0e6', oog:'#2a1a10', vlek:true},
      drie:   {naam:'Driekleur',  a:'#2a2624', b:'#d98a3e', c:'#f6f0e6', oog:'#2a1a10', vlek:true},
      creme:  {naam:'Crème',      a:'#e6c99a', b:'#f3e4c6', oog:'#7a2a1a'},
      agouti: {naam:'Agouti',     a:'#7a6040', b:'#a88a62', oog:'#2a1a10'},
      zwart:  {naam:'Zwart',      a:'#252220', b:'#3a3532', oog:'#111'}
    }
  },
  rat: {
    id:'rat', naam:'rat', Naam:'Rat', mv:'ratten', em:'🐀', paar:true,
    start:110, volw:400, maxG:550, eenheid:'g', leeftijd:'2 tot 3 jaar', actief:'schemer',
    kort:'Slim en sociaal. Altijd minstens met z\'n tweeën, in een hoge kooi om te klimmen. Wordt heel tam.',
    kleuren:{
      agouti: {naam:'Agouti (wildkleur)', a:'#7a6248', b:'#b8a58c', oog:'#1a1010'},
      wit:    {naam:'Wit (rode ogen)', a:'#f4f1ea', b:'#ffffff', oog:'#b01a2a'},
      kap:    {naam:'Zwart-wit (kapje)', a:'#f4f1ea', b:'#2a2624', oog:'#1a1010', kap:true},
      beige:  {naam:'Champagne', a:'#e2cdb0', b:'#f2e6d4', oog:'#7a1a1a'},
      zwart:  {naam:'Zwart', a:'#2a2624', b:'#3a3532', oog:'#111'}
    }
  },
  hamster: {
    id:'hamster', naam:'hamster', Naam:'Hamster', mv:'hamsters', em:'🐹', paar:false,
    start:60, volw:140, maxG:180, eenheid:'g', leeftijd:'2 tot 3 jaar', actief:'nacht',
    kort:'Goudhamster. Leeft altijd alleen. Nachtdier: overdag slapen, \'s avonds wakker. Graaft graag diep.',
    kleuren:{
      goud:   {naam:'Goud (wildkleur)', a:'#d08a3c', b:'#f6e8d2', oog:'#1a1010'},
      creme:  {naam:'Crème',            a:'#ecc994', b:'#fbf0de', oog:'#7a1a1a'},
      zwart:  {naam:'Zwart',            a:'#33302e', b:'#5a5552', oog:'#111'},
      band:   {naam:'Wit met band',     a:'#d08a3c', b:'#ffffff', oog:'#1a1010', vlek:true}
    }
  }
};

// Verblijven
const VERBLIJF = {
  konijn: {
    kooi:  {naam:'Kooi uit de dierenwinkel, 100 x 50 cm', em:'🔲', oordeel:'fout', uitleg:'Te klein! Een konijn moet languit kunnen liggen, op zijn achterpoten staan en 3 tot 4 sprongen kunnen maken. In zo\'n kooi kan dat niet. Toch gekozen? Dan moeten ze elke dag uren loslopen.'},
    buiten:{naam:'Buitenhok met nachthok + ren van 4 m²', em:'🏡', oordeel:'goed', uitleg:'Goed! Een tochtvrij, waterdicht nachthok met een ren van minstens 4 m² die altijd open is. Het LICG zegt: zet konijnen nooit alleen buiten, en laat ze liefst vanaf de zomer buiten wonen, dan krijgen ze een dikke wintervacht. Nu is het winter: geef extra stro in het nachthok en let op bevroren water.'},
    kamer: {naam:'Konijnenkamer: vrij in een veilige kamer', em:'🏠', oordeel:'goed', uitleg:'Goed, veel ruimte! Maak de kamer wel konijnveilig: snoeren weg, want konijnen knagen overal aan.'}
  },
  cavia: {
    kooi:  {naam:'Kooi uit de dierenwinkel, 100 x 50 cm', em:'🔲', oordeel:'fout', uitleg:'Te klein voor twee cavia\'s. Het LICG adviseert minstens 1,6 m², bijvoorbeeld 200 x 80 cm.'},
    groot: {naam:'Binnenverblijf 200 x 80 cm', em:'🟩', oordeel:'goed', uitleg:'Goed! 1,6 m² is het minimum voor twee cavia\'s. Groter is altijd beter.'},
    buiten:{naam:'Buitenhok in de tuin', em:'🌧️', oordeel:'fout', uitleg:'Nu niet. Buiten mag alleen met minstens 4 cavia\'s, een tochtvrij nachthok en als ze al vanaf de zomer buiten wonen, zodat ze een wintervacht hebben. Het is nu december.'}
  },
  rat: {
    kooi:  {naam:'Hamsterkooitje, 60 x 40 cm', em:'🔲', oordeel:'fout', uitleg:'Veel te klein en te laag. Ratten zijn grote, slimme klimmers. Voor twee ratten is minstens 100 x 50 x 70 cm nodig.'},
    groot: {naam:'Hoge rattenkooi met etages, 100 x 50 x 100 cm', em:'🟩', oordeel:'goed', uitleg:'Goed! Groter dan het minimum van het LICG (100 x 50 x 70 cm voor twee ratten), met plankjes om op te klimmen.'},
    glas:  {naam:'Glazen aquarium', em:'🐟', oordeel:'fout', uitleg:'Niet doen. In een glazen bak staat de lucht stil. De plas-lucht (ammoniak) blijft hangen en ratten krijgen dan snel last van hun longen.'}
  },
  hamster: {
    kooi:  {naam:'Tralie-kooitje, 60 x 40 cm', em:'🔲', oordeel:'fout', uitleg:'Te klein en te ondiep. Een goudhamster heeft minstens 100 x 50 cm nodig, met een dikke laag bodem om in te graven.'},
    bak:   {naam:'Glazen bak 100 x 50 cm, hoge rand', em:'🟩', oordeel:'goed', uitleg:'Goed! Groot genoeg, en door de hoge rand kan er een dikke laag bodem in om tunnels te graven.'},
    buis:  {naam:'Kleurige kooi met buizen', em:'🌈', oordeel:'fout', uitleg:'Ziet er leuk uit, maar het is te klein, er past bijna geen bodem in en in de buizen staat de lucht stil.'}
  }
};

const BODEM = {
  konijn: {
    hennep:{naam:'Hennep of papierstrooisel + hooi', kleur:'#d8c08a', oordeel:'goed', uitleg:'Goed! Stofarm, neemt plas goed op. Hooi erbovenop om in te liggen en van te eten. (Woont je konijn buiten? Dan is dit voor in het nachthok, met extra stro. In de ren staat gras.)'},
    zaagsel:{naam:'Zaagsel', kleur:'#e8d6a8', oordeel:'kan', uitleg:'Kan, als het stofarm is. Stoffig zaagsel is slecht voor de longen.'},
    katten:{naam:'Klonterende kattenbakkorrels', kleur:'#c8c4bc', oordeel:'fout', uitleg:'Nooit doen! Als een konijn ervan eet, klonteren ze samen in de buik.'}
  },
  cavia: {
    hennep:{naam:'Hennep of papierstrooisel + hooi', kleur:'#d8c08a', oordeel:'goed', uitleg:'Goed! Zacht voor de blote voetzolen en neemt goed op.'},
    fleece:{naam:'Fleece-dekens', kleur:'#9fb7d8', oordeel:'goed', uitleg:'Kan goed. Zacht en wasbaar, maar je moet het vaak wassen.'},
    zaagsel:{naam:'Grof, stoffig zaagsel', kleur:'#e8d6a8', oordeel:'fout', uitleg:'Liever niet. Stof is slecht voor de longen en harde splinters beschadigen de blote voetzolen.'}
  },
  rat: {
    hennep:{naam:'Hennep, papier of beukensnippers', kleur:'#d8c08a', oordeel:'goed', uitleg:'Goed! Stofvrij. Geef er ook tissues en papier bij om een nest van te maken.'},
    zaagsel:{naam:'Zaagsel van naaldhout', kleur:'#e8d6a8', oordeel:'fout', uitleg:'Niet geschikt, zegt het LICG. Stof en geurige oliën uit naaldhout zijn slecht voor de gevoelige longen van ratten.'},
    watten:{naam:'Watten als nestmateriaal', kleur:'#f3f1ec', oordeel:'fout', uitleg:'Niet doen. Draadjes gaan om pootjes zitten. Tissues en papier zijn beter.'}
  },
  hamster: {
    dik:  {naam:'25 cm hennep- of papierstrooisel', kleur:'#d8c08a', oordeel:'goed', uitleg:'Goed! Minstens 20 cm, zodat je hamster echte tunnels kan graven. Net als in het wild.'},
    dun:  {naam:'Een laagje van 3 cm', kleur:'#e0cc9a', oordeel:'fout', uitleg:'Te dun. Een hamster wil graven. Zonder dikke laag gaat hij aan de tralies knagen van verveling.'},
    watten:{naam:'Hamsterwol / watten', kleur:'#f3f1ec', oordeel:'fout', uitleg:'Gevaarlijk! De draadjes gaan om pootjes zitten en raken vast in de buik als hij ervan eet.'}
  }
};

// Spullen. per: oordeel+uitleg per soort; ontbreekt de soort, dan is het niet te kiezen.
const ITEMS = {
  huisje:  {naam:'Houten huisje', em:'🛖', x:14, y:58, per:{
    konijn:['goed','Schuilplek. Liefst een per konijn, met twee uitgangen, zodat ze elkaar kunnen ontwijken.'],
    cavia:['goed','Schuilplek. Cavia\'s zijn prooidieren en willen zich kunnen verstoppen. Een per cavia.'],
    hamster:['goed','Slaaphuisje. Hier maakt hij zijn nest en zijn voorraad.'],
    rat:['goed','Slaaphuisjes: minstens één meer dan het aantal ratten, zegt het LICG.']}},
  hooi:    {naam:'Hooiruif', em:'🌾', x:44, y:30, per:{
    konijn:['goed','Het belangrijkste wat er is! Hooi moet altijd vers en onbeperkt zijn. Het slijt de tanden en houdt de darmen in beweging.'],
    cavia:['goed','Het belangrijkste wat er is! Altijd vers hooi, voor de tanden en de darmen.'],
    hamster:['kan','Een beetje hooi is goed om in te knabbelen en mee te nestelen. Een ruif is niet nodig, een plukje op de bodem kan ook.'],
    rat:['kan','Een beetje hooi om te knabbelen en mee te nestelen. Geen hoofdvoer voor ratten.']}},
  water:   {naam:'Zware waterbak', em:'🥣', x:72, y:72, per:{
    konijn:['goed','Uit een bak drinken ze natuurlijker en meer dan uit een fles. Zwaar, zodat hij niet omvalt.'],
    cavia:['goed','Uit een bak drinken is natuurlijker. Wel vaak verversen, want er komt strooisel in.'],
    hamster:['goed','Een klein zwaar schaaltje. Elke dag vers water.'],
    rat:['kan','Kan, maar ratten schoppen er strooisel in. Een drinkfles blijft schoner.']}},
  fles:    {naam:'Drinkfles', em:'🍼', x:88, y:40, per:{
    konijn:['kan','Kan, maar ze drinken er minder uit. Controleer elke dag of hij niet verstopt zit.'],
    cavia:['kan','Kan, wel elke dag controleren of het tuitje niet lekt of verstopt zit.'],
    hamster:['kan','Kan. Controleer elke dag of het tuitje werkt.'],
    rat:['goed','Goed! Maak elke dag ook het tuitje schoon.']}},
  voerbak: {naam:'Stenen voerbak', em:'🍽️', x:58, y:74, per:{
    konijn:['goed','Zwaar, dus hij gaat niet om. Makkelijk schoon te maken.'],
    cavia:['goed','Zwaar, dus hij gaat niet om. Makkelijk schoon te maken.'],
    hamster:['kan','Mag. Maar een hamster vindt zoeken leuker: strooi zijn korrels ook eens door de bodem.'],
    rat:['goed','Zwaar, dus hij gaat niet om. Verstop ook eens wat voer: ratten zoeken graag.']}},
  toilet:  {naam:'Toiletbak', em:'🚽', x:86, y:70, per:{
    konijn:['goed','Konijnen plassen graag op een vaste plek. Minstens een toiletbak per konijn, met hooi erin.'],
    cavia:['kan','Sommige cavia\'s gebruiken hem, veel niet. Kan geen kwaad.'],
    rat:['kan','Ratten kunnen zindelijk worden. Leuk, maar niet nodig.']}},
  takken:  {naam:'Knaagtakken van wilg', em:'🪵', x:30, y:76, per:{
    konijn:['goed','Goed voor de tanden. Wilg, hazelaar of fruitboom. Tanden groeien hun hele leven door!'],
    cavia:['goed','Goed voor de tanden. Tanden groeien hun hele leven door.'],
    hamster:['goed','Goed voor de tanden. Ook hamstertanden groeien altijd door.'],
    rat:['goed','Wilg, hazelaar, berk of fruitboom. Goed voor de tanden.']}},
  graaf:   {naam:'Graafbak met aarde', em:'🪣', x:28, y:46, per:{
    konijn:['goed','Konijnen graven van nature holen. Een graafbak geeft ze iets leuks te doen.']}},
  plateau: {naam:'Verhoging om op te zitten', em:'🪜', x:66, y:44, per:{
    konijn:['goed','Konijnen zitten graag op de uitkijk. Een verhoging maakt het verblijf ook groter.'],
    cavia:['kan','Alleen laag en met een schuine oprit. Cavia\'s springen slecht en kunnen vallen.'],
    rat:['goed','Zitplankjes en trapjes: ratten klimmen graag en zo gebruiken ze de hele hoogte.']}},
  tunnel:  {naam:'Tunnel van wilgentenen', em:'🌀', x:40, y:64, per:{
    konijn:['goed','Verstoppen en doorheen rennen. Ze mogen er ook aan knagen.'],
    cavia:['goed','Cavia\'s rennen graag door tunnels. Fijne verstopplek.'],
    hamster:['goed','Hamsters houden van gangen. Hij mag er ook aan knagen.'],
    rat:['goed','Ratten rennen er doorheen en knagen eraan. Prima.']}},
  wiel:    {naam:'Groot loopwiel, dicht loopvlak', em:'🎡', x:76, y:44, per:{
    hamster:['goed','Een hamster rent \'s nachts kilometers. Groot genoeg (hij moet rechtop lopen, niet met een holle rug) en zonder spijlen, anders raken pootjes bekneld.'],
    rat:['kan','Alleen als hij heel groot is (rug recht) en een dicht loopvlak heeft. Veel ratten gebruiken het niet.']}},
  wielklein:{naam:'Klein wieltje met spijlen', em:'⚙️', x:76, y:44, per:{
    hamster:['fout','Niet doen. In een klein wiel loopt hij met een holle rug, en tussen de spijlen raken pootjes klem.'],
    rat:['fout','Veel te klein: holle rug en pootjes klem tussen de spijlen.']}},
  zandbad: {naam:'Zandbad', em:'🏖️', x:50, y:58, per:{
    hamster:['goed','Rollen in zand houdt de vacht schoon. Vaak gebruikt hij het ook als toilet. Gebruik chinchillazand, geen stoffig badzand.']}},
  bal:     {naam:'Hamsterbal', em:'🔮', x:60, y:30, per:{
    hamster:['fout','Liever niet. In zo\'n bal kan hij nergens heen als hij schrikt, en hij botst overal tegenaan. Veel stress.'],
    rat:['fout','Geen goed idee: stress en ze kunnen nergens heen.']}},
  steen:   {naam:'Knaagsteen / liksteen', em:'🧂', x:20, y:30, per:{
    konijn:['fout','Niet doen. Het LICG zegt: daar krijgt hij te veel mineralen van. Hooi en takken zijn beter voor de tanden.'],
    cavia:['fout','Niet doen. Daar krijgt hij te veel mineralen van. Hooi en takken zijn beter voor de tanden.'],
    hamster:['fout','Niet doen. Daar krijgt hij te veel mineralen van.'],
    rat:['fout','Niet doen: te veel mineralen, zegt het LICG.']}},
  wiel2:   {naam:'Loopwiel', em:'🎡', x:76, y:44, per:{
    konijn:['fout','Niet voor konijnen! Hun rug kan daar niet tegen. Ze rennen en springen liever in een ren.'],
    cavia:['fout','Niet voor cavia\'s! Hun rug is niet gemaakt om te buigen. Gevaarlijk.']}},
  hangmat: {naam:'Hangmat van fleece', em:'🛏️', x:50, y:20, per:{
    rat:['goed','Ratten liggen graag samen hoog in een hangmat. Was hem elke week.']}},
  touw:    {naam:'Klimtouw', em:'🪢', x:30, y:20, per:{
    rat:['goed','Klimmen en balanceren houdt ze fit en slim.']}},
  doos:    {naam:'Kartonnen doos', em:'📦', x:60, y:60, per:{
    rat:['goed','Goedkoop en geweldig: ze verstoppen zich erin en knagen hem kapot. Daarna gewoon een nieuwe.']}},
  kerst:   {naam:'Kerstslinger', em:'🎄', x:50, y:14, per:{
    konijn:['fout','Gezellig, maar ze knagen eraan. Plastic en draadjes in de buik zijn gevaarlijk.'],
    cavia:['fout','Gezellig, maar ze knagen eraan. Plastic en draadjes in de buik zijn gevaarlijk.'],
    hamster:['fout','Gezellig, maar hij knaagt eraan en sleept het mee naar zijn nest.'],
    rat:['fout','Gezellig, maar ze knagen eraan en eten de draadjes op.']}}
};
const ITEM_VOLGORDE = ['huisje','hooi','water','fles','voerbak','toilet','takken','graaf','plateau','tunnel','wiel','wielklein','zandbad','bal','wiel2','steen','hangmat','touw','doos','kerst'];

// Wat je kunt geven. per soort: [oordeel, uitleg]. vitC: hoeveel vitamine C (cavia).
const ETEN = {
  andijvie:{naam:'Andijvie / romaine', em:'🥬', vitC:1, soort:'groen', per:{
    konijn:['goed','Bladgroente is prima dagelijks voer.'], cavia:['goed','Prima, en er zit wat vitamine C in.'], hamster:['goed','Een klein blaadje is prima.'], rat:['fout','Het LICG zegt: geen sla geven aan ratten. Liever paprika of bloemkool.']}},
  paprika:{naam:'Paprika', em:'🫑', vitC:3, soort:'groen', per:{
    konijn:['goed','Lekker en gezond.'], cavia:['goed','Top! Paprika zit vol vitamine C.'], hamster:['goed','Een klein stukje, prima.'], rat:['goed','Lekker en gezond. Af en toe groente is goed.']}},
  peterselie:{naam:'Peterselie', em:'🌿', vitC:2, soort:'groen', per:{
    konijn:['goed','Kruiden zijn gezond. Niet te veel tegelijk.'], cavia:['goed','Veel vitamine C! Niet te veel tegelijk.'], hamster:['goed','Een takje is prima.'], rat:['goed','Een takje is prima.']}},
  komkommer:{naam:'Komkommer', em:'🥒', vitC:0, soort:'groen', per:{
    konijn:['kan','Mag, maar het is vooral water.'], cavia:['kan','Mag, vooral water. Weinig vitamine C.'], hamster:['goed','Een klein stukje is lekker en geeft vocht.'], rat:['goed','Een stukje, lekker.']}},
  wortel:{naam:'Wortel', em:'🥕', vitC:0, soort:'zoet', per:{
    konijn:['kan','Verrassing: wortel is zoet, dus snoep! Een klein stukje af en toe. In het echt eten konijnen vooral gras.'], cavia:['kan','Zoet, dus snoep. Af en toe een klein stukje.'], hamster:['kan','Een heel klein stukje af en toe.'], rat:['kan','Mag af en toe. Ratten worden snel dik, dus niet te veel extra\'s.']}},
  appel:{naam:'Appel (zonder pitjes)', em:'🍎', vitC:0, soort:'zoet', per:{
    konijn:['kan','Fruit is snoep. Een klein partje per week.'], cavia:['kan','Fruit is snoep. Heel af en toe.'], hamster:['kan','Een klein stukje per week. Te veel fruit geeft diarree.'], rat:['kan','Fruit af en toe. Ratten worden snel dik.']}},
  ei:{naam:'Stukje gekookt ei', em:'🥚', vitC:0, soort:'eiwit', per:{
    konijn:['fout','Nee! Konijnen zijn echte planteneters.'], cavia:['fout','Nee! Cavia\'s zijn echte planteneters.'], hamster:['goed','Goed! Hamsters eten ook wat dierlijk eiwit. Een stukje ei of een meelworm, een paar keer per week.'], rat:['goed','Goed! Af en toe een stukje hardgekookt ei. Jonge ratten hebben extra eiwit nodig.']}},
  brood:{naam:'Brood', em:'🍞', vitC:0, soort:'fout', per:{
    konijn:['fout','Niet doen. Brood is slecht voor de darmen en maakt dik.'], cavia:['fout','Niet doen. Slecht voor de darmen.'], hamster:['fout','Niet doen. Zout en suiker, en het kan schimmelen in zijn voorraad.'], rat:['fout','Liever niet: zout, suiker en ze worden er dik van.']}},
  ui:{naam:'Ui', em:'🧅', vitC:0, soort:'gif', per:{
    konijn:['fout','Giftig! Nooit geven.'], cavia:['fout','Giftig! Nooit geven.'], hamster:['fout','Giftig! Nooit geven.'], rat:['fout','Giftig! Nooit geven.']}},
  choco:{naam:'Chocola', em:'🍫', vitC:0, soort:'gif', per:{
    konijn:['fout','Giftig voor dieren!'], cavia:['fout','Giftig voor dieren!'], hamster:['fout','Giftig voor dieren!'], rat:['fout','Giftig voor dieren!']}}
};

const WEETJES = {
  samen:   ['Nooit alleen','Konijnen en cavia\'s zijn groepsdieren. Alleen worden ze eenzaam en gestrest. Houd ze minstens met z\'n tweeën.', ['konijn','cavia']],
  nietsamen:['Konijn + cavia? Nee!','Ze spreken elkaars taal niet, en een konijn kan een cavia per ongeluk hard schoppen. Ieder bij zijn eigen soort.', ['konijn','cavia']],
  alleen:  ['Hamster = solo','Goudhamsters leven in het wild alleen. Twee samen gaan vechten, soms heel erg.', ['hamster']],
  hooi:    ['80% hooi','Hooi is het hoofdvoer. Kauwen op hooi slijt de tanden, die altijd doorgroeien.', ['konijn','cavia']],
  tanden:  ['Tanden groeien door','De voortanden groeien elke week een paar millimeter. Ze moeten slijten door knagen en kauwen.', ['konijn','cavia','hamster','rat']],
  vitc:    ['Vitamine C','Cavia\'s kunnen net als mensen zelf geen vitamine C maken. Zonder krijgen ze scheurbuik: stijve pootjes en bloedend tandvlees.', ['cavia']],
  wortel:  ['Wortel is snoep','Bugs Bunny ten spijt: wortel zit vol suiker. Een konijn eet in de natuur vooral gras en kruiden.', ['konijn','cavia']],
  korrels: ['Een beetje korrels','Korrels zijn een aanvulling, geen hoofdmaaltijd. Te veel en ze eten te weinig hooi. Kies korrels, geen bonte mix: daar pikken ze alleen het lekkerste uit.', ['konijn','cavia','hamster','rat']],
  nachtdier:['Nachtdier','Een hamster slaapt overdag. Wakker maken is als jou om 3 uur \'s nachts wakker schudden. Kans op een beet!', ['hamster']],
  graven:  ['Gravers','In het wild graaft een hamster gangen tot meer dan een halve meter diep. Daarom 20 cm bodem of meer.', ['hamster']],
  hamsteren:['Hamsteren','Een hamster vult zijn wangzakken en brengt het eten naar een voorraadkamer. Daar kan vers eten gaan schimmelen.', ['hamster']],
  wiel:    ['Kilometers rennen','Een hamster kan \'s nachts kilometers rennen in zijn wiel.', ['hamster']],
  binky:   ['Binky!','Een blij konijn springt soms de lucht in en draait zijn kont en kop opzij. Dat heet een binky.', ['konijn']],
  popcorn: ['Popcornen','Een blije jonge cavia springt soms plotseling omhoog, net popcorn.', ['cavia']],
  piepen:  ['Wiek wiek!','Cavia\'s piepen hard als ze iets lekkers verwachten, bijvoorbeeld als de koelkast opengaat.', ['cavia']],
  stampen: ['Stampen','Een konijn stampt met zijn achterpoot als hij iets gevaarlijks hoort. Een waarschuwing voor de anderen.', ['konijn']],
  keutels: ['Keutels opeten','Konijnen eten een speciaal soort zachte keutels op. Gek maar nodig: zo halen ze extra vitamines uit hun eten.', ['konijn']],
  tillen:  ['Niet graag opgetild','Konijnen en cavia\'s zijn prooidieren. Opgetild worden voelt als gepakt worden door een roofvogel. Altijd met twee handen, kont ondersteunen.', ['konijn','cavia']],
  nekvel:  ['Nooit aan de oren','Til een konijn nooit op aan zijn oren of nekvel. Zijn rug kan breken als hij gaat schoppen.', ['konijn']],
  enten:   ['Vaccineren','Konijnen moeten gevaccineerd worden tegen myxomatose en RHD (VHD 1 en 2). Die ziektes zijn vaak dodelijk.', ['konijn']],
  castratie:['Castreren','Een mannetje en vrouwtje samen? Dan moet het mannetje gecastreerd zijn, anders krijg je heel veel jongen.', ['konijn','cavia']],
  nieteten:['Eet niet = alarm','Een konijn of cavia die niet eet, moet dezelfde dag naar de dierenarts. Hun darmen kunnen dan stilvallen.', ['konijn','cavia']],
  nagels:  ['Nagels','Nagels groeien ook door. Bij binnendieren slijten ze niet genoeg. Laat ze knippen, of leer het van de dierenarts.', ['konijn','cavia','hamster','rat']],
  schoon:  ['Schoonmaken','Elke dag plasplekken en etensresten weg. Elke week het hele verblijf.', ['konijn','cavia']],
  geur:    ['Eigen geur','Maak bij een hamster nooit alles tegelijk schoon. Laat een deel van de oude bodem liggen, dan blijft het naar thuis ruiken.', ['hamster']],
  temp:    ['Niet te warm','Cavia\'s houden van 18 tot 21 graden. Boven de 25 graden kunnen ze een zonnesteek krijgen.', ['cavia']],
  buiten:  ['Buiten wonen','Konijnen kunnen goed tegen kou, als ze een tochtvrij, droog nachthok met veel stro hebben. Tegen hitte kunnen ze slecht: zorg in de zomer voor schaduw.', ['konijn']],
  vriezen: ['Bevroren water','In de winter kan het water in de bak bevriezen. Kijk elke ochtend en avond, en geef dan vers lauw water.', ['konijn']],
  ruimte:  ['Drie sprongen','Een konijn moet languit kunnen liggen, rechtop kunnen staan en minstens drie sprongen achter elkaar kunnen maken.', ['konijn']],
  leeftijd:['Hoe oud?','Konijn: 8 tot 10 jaar. Cavia: 4 tot 8 jaar. Goudhamster en rat: 2 tot 3 jaar. Dat is een flinke belofte.', ['konijn','cavia','hamster','rat']],
  wennen:  ['Wennen kost tijd','Een nieuw dier is eerst bang. Ga er rustig bij zitten, praat zacht en laat het zelf naar jou toe komen.', ['konijn','cavia','hamster','rat']],
  ratsamen:['Ratten zijn groepsdieren','Een rat alleen verveelt zich en wordt eenzaam. Houd er minstens twee van hetzelfde geslacht.', ['rat']],
  staartrat:['Nooit aan de staart','Pak een rat nooit bij de staart. Schuif je hand onder de buik en til hem zo op.', ['rat']],
  seoul:   ['Handen wassen','Ratten kunnen een virus bij zich dragen (het Seoulvirus). Was na het verzorgen altijd je handen.', ['rat']],
  slim:    ['Superslim','Ratten zijn heel slim. Ze leren hun naam, trucjes en de weg door een doolhof. En ze vinden opgepakt worden leuk, als ze aan je gewend zijn.', ['rat']],
  niezen:  ['Niezen is niet onschuldig','Een rat die niest of snottert, kan een longontsteking krijgen. Stof, tocht en plaslucht maken het erger.', ['rat']],
  huisjes: ['Eén huisje extra','Zorg voor minstens één slaaphuisje meer dan je ratten hebt. Dan is er nooit ruzie over een plekje.', ['rat']],
  knaagdier:['Geen knaagdier!','Een konijn is géén knaagdier, maar een haasachtige. Het heeft achter zijn voortanden nog twee extra stifttandjes.', ['konijn']],
  kosten:  ['Wat kost het?','Niet alleen het dier: hok, hooi, voer, bodem, dierenarts. Een dierenartsbezoek kost al snel 40 tot 60 euro.', ['konijn','cavia','hamster','rat']],
  groente: ['Langzaam wennen','Nieuwe groente geef je eerst in kleine beetjes. Te veel nieuw tegelijk geeft diarree.', ['konijn','cavia','hamster','rat']],
  oogjes:  ['Rondom zicht','Konijnen en cavia\'s hebben ogen opzij van hun kop. Ze zien bijna rondom, maar recht voor hun neus niet goed.', ['konijn','cavia']]
};

const ZIEKTES = {
  darm:   {naam:'Darmstilstand', soorten:['konijn','cavia'], teken:'Eet niet, zit in elkaar gedoken, weinig of geen keutels.', ernst:40, oorzaak:'Te weinig hooi. Hooi houdt de darmen in beweging.', beh:'Dierenarts: pijnstilling en iets voor de darmen. Altijd hooi!', spoed:true},
  tanden: {naam:'Te lange tanden', soorten:['konijn','cavia','hamster','rat'], teken:'Kwijlt een beetje en laat eten vallen.', ernst:25, oorzaak:'Te weinig om op te kauwen: hooi en knaagtakken.', beh:'Dierenarts slijpt de tanden bij. Daarna meer hooi en takken.'},
  scheur: {naam:'Scheurbuik (vitamine C-tekort)', soorten:['cavia'], teken:'Beweegt stijf, ruwe vacht, rood tandvlees.', ernst:30, oorzaak:'Te weinig vitamine C. Paprika, peterselie of caviakorrels met vitamine C.', beh:'Dierenarts geeft vitamine C. Daarna elke dag vitamine C-rijke groente.'},
  dik:    {naam:'Te dik', soorten:['konijn','cavia','hamster','rat'], teken:'Is zwaar en lui geworden.', ernst:10, oorzaak:'Te veel korrels of snoep (fruit, wortel).', beh:'Minder korrels en snoep, meer hooi en beweging.'},
  diarree:{naam:'Diarree', soorten:['konijn','cavia','hamster','rat'], teken:'Vieze, natte achterkant.', ernst:35, oorzaak:'Te veel fruit, nieuw eten te snel of iets wat niet mag.', beh:'Dierenarts. Bij een hamster is dit gevaarlijk, wacht niet!', spoed:true},
  voetzool:{naam:'Zere voetzolen', soorten:['konijn','cavia'], teken:'Rode, kale plekjes onder de voeten.', ernst:20, oorzaak:'Vieze, natte of harde bodem.', beh:'Dierenarts: zalf. En: elke dag plasplekken weg, elke week alles schoon.'},
  eenzaam:{naam:'Eenzaam en gestrest', soorten:['konijn','cavia','rat'], teken:'Zit stil in een hoek en is schrikkerig.', ernst:15, oorzaak:'Een groepsdier dat alleen is, of te weinig ruimte heeft.', beh:'Ruimte, schuilplekken en een maatje van de eigen soort.'},
  stress: {naam:'Stress', soorten:['hamster'], teken:'Knaagt aan de tralies en rent heen en weer.', ernst:15, oorzaak:'Te weinig ruimte of bodem, geen wiel, of vaak overdag wakker gemaakt.', beh:'Groter verblijf, dikke bodem, goed wiel. Laat hem overdag slapen.'},
  nagels: {naam:'Te lange nagels', soorten:['konijn','cavia','hamster','rat'], teken:'De nagels krullen en hij loopt raar.', ernst:10, oorzaak:'Nagels slijten binnen niet genoeg.', beh:'Dierenarts knipt de nagels. Kijk er elke maand naar.'},
  luchtweg:{naam:'Luchtweginfectie', soorten:['rat'], teken:'Niest, snottert en ademt reutelend.', ernst:35, oorzaak:'Stof, tocht of plaslucht (ammoniak) in een vies of slecht geventileerd hok.', beh:'Dierenarts: medicijnen. Stofvrije bodem, vaker schoonmaken, geen glazen bak.', spoed:true},
  gezwel: {naam:'Gezwel (knobbel)', soorten:['rat'], teken:'Er zit een knobbel onder de huid bij de buik.', ernst:25, oorzaak:'Bij ratten, vooral vrouwtjes, komt dit vaak voor. Te dik zijn maakt de kans groter.', beh:'Dierenarts: vaak kan het weggehaald worden. Daarna goed in de gaten houden.'},
  mijt:   {naam:'Mijten', soorten:['rat','cavia','hamster','konijn'], teken:'Krabt veel, kale plekjes en korstjes.', ernst:15, oorzaak:'Parasieten die zich in een vies hok goed voelen.', beh:'Dierenarts: druppels in de nek. Alles grondig schoonmaken.'},
  myxo:   {naam:'Myxomatose', soorten:['konijn'], teken:'Dikke, ontstoken oogleden.', ernst:60, oorzaak:'Een virus dat muggen overbrengen. Niet gevaccineerd.', beh:'Dierenarts. Echt heel gevaarlijk. Vaccineren voorkomt het.', spoed:true}
};

const VERSCHILLEN = [
  ['Samen of alleen?','Altijd minstens met z\'n tweeën','Altijd minstens met z\'n tweeën','Altijd alleen','Altijd minstens met z\'n tweeën'],
  ['Wanneer wakker?','Vooral in de schemering','Overdag, met dutjes','\'s Nachts','Schemering, soms overdag'],
  ['Hoofdvoer','Hooi, hooi, hooi','Hooi + vitamine C','Hamstervoer + beetje dierlijk eiwit','Rattenvoer + groente + soms ei'],
  ['Ruimte (minimaal)','Hok + ren van 4 m² (binnen of buiten)','1,6 m² voor twee','100 x 50 cm, 20 cm diepe bodem','100 x 50 x 70 cm (hoog!)'],
  ['Wordt hoe oud?','8 tot 10 jaar','4 tot 8 jaar','2 tot 3 jaar','2 tot 3 jaar'],
  ['Loopwiel?','Nee, slecht voor de rug','Nee, slecht voor de rug','Ja, groot en dicht','Alleen een heel groot, dicht wiel'],
  ['Bijzonder','Binky\'s, stampen, eet eigen keutels','Piept om eten, popcornen','Hamstert eten in wangzakken','Superslim, leert trucjes'],
  ['Dierenarts','Elk jaar vaccineren','Controle tanden en nagels','Snel bij diarree','Snel bij niezen of knobbels']
];

// "Weet jij het?" [vraag, antwoorden, index goed, uitleg]
const VRAGEN = [
  ['Wat moet een konijn of cavia de hele dag kunnen eten?',['Korrels','Hooi','Wortels'],1,'Hooi! Zo\'n 80% van wat ze eten. Goed voor tanden en darmen.'],
  ['Waarom geef je een cavia elke dag paprika of peterselie?',['Voor de kleur van zijn vacht','Voor vitamine C','Om hem dik te maken'],1,'Cavia\'s kunnen zelf geen vitamine C maken, net als wij.'],
  ['Mag je twee goudhamsters samen houden?',['Ja, dan zijn ze niet eenzaam','Alleen als het zusjes zijn','Nee, ze gaan vechten'],2,'Goudhamsters zijn echte solisten.'],
  ['Hoeveel cm bodem heeft een hamster minstens nodig?',['3 cm','10 cm','20 cm'],2,'Minstens 20 cm, om tunnels te kunnen graven.'],
  ['Is een konijn een knaagdier?',['Ja','Nee, een haasachtige'],1,'Konijnen hebben extra stifttandjes achter de voortanden. Ze zijn haasachtigen.'],
  ['Je konijn eet al een dag niet. Wat doe je?',['Nog een dagje afwachten','Vandaag nog naar de dierenarts','Een wortel geven'],1,'Niet eten kan betekenen dat de darmen stilvallen. Dat is spoed.'],
  ['Wat is een binky?',['Een konijnenziekte','Een blije sprong van een konijn','Een soort hooi'],1,'Een blij konijn springt en draait in de lucht.'],
  ['Hoe til je een konijn op?',['Aan de oren','Aan het nekvel','Met twee handen, kont ondersteund'],2,'Altijd ondersteunen. Een schoppend konijn kan zijn rug breken.'],
  ['Mogen een konijn en een cavia samen?',['Ja, gezellig','Nee, ieder bij zijn eigen soort'],1,'Ze begrijpen elkaar niet en een konijn kan een cavia pijn doen.'],
  ['Waarom is een knaagsteen geen goed idee?',['Te veel mineralen','Te hard voor de tanden','Hij smaakt vies'],0,'Het LICG raadt het af: te veel mineralen. Takken en hooi zijn beter.'],
  ['Wanneer is een goudhamster wakker?',['\'s Ochtends','Tussen de middag','\'s Avonds en \'s nachts'],2,'Nachtdier! Laat hem overdag slapen.'],
  ['Hoe oud kan een konijn worden?',['2 tot 3 jaar','8 tot 10 jaar','20 jaar'],1,'8 tot 10 jaar. Een lange belofte.'],
  ['Wortel voor je konijn is eigenlijk...',['Het beste voer','Snoep','Giftig'],1,'Zoet, dus snoep. Een klein stukje af en toe.'],
  ['Waarom maak je bij een hamster niet alles tegelijk schoon?',['Dan raakt hij zijn vertrouwde geur kwijt','Dat is te veel werk','Dan wordt hij te koud'],0,'Een deel oude bodem laten liggen voelt voor hem als thuis.'],
  ['Welke van deze is giftig?',['Paprika','Ui','Andijvie'],1,'Ui is giftig. Net als chocola en avocado.'],
  ['Tegen welke ziektes vaccineer je een konijn?',['Myxomatose en RHD','Griep en mazelen','Scheurbuik'],0,'Myxomatose en RHD (VHD) zijn vaak dodelijk.'],
  ['Wat is popcornen bij een cavia?',['Hij eet popcorn','Blij omhoog springen','Hij is ziek'],1,'Jonge cavia\'s springen soms blij omhoog.'],
  ['Hoe groot moet het verblijf voor twee cavia\'s minstens zijn?',['0,5 m²','1,6 m²','10 m²'],1,'Minstens 1,6 m², bijvoorbeeld 200 x 80 cm.'],
  ['Waarom hamstert een hamster?',['Voor een voorraad in zijn hol','Omdat hij gulzig is','Om indruk te maken'],0,'Hij brengt eten naar zijn voorraadkamer. Check die op schimmel!'],
  ['Hoe pak je een rat op?',['Bij de staart','Met je hand onder de buik','Aan het nekvel'],1,'Nooit bij de staart! Schuif je hand onder de buik.'],
  ['Hoeveel slaaphuisjes geef je twee ratten?',['Eén, dan kruipen ze tegen elkaar','Twee','Drie: één meer dan het aantal ratten'],2,'Het LICG zegt: minstens één huisje meer dan het aantal ratten.'],
  ['Je rat niest steeds. Wat doe je?',['Niks, dat is normaal','Naar de dierenarts en de kooi stofvrij en schoon maken','Hem een sjaal geven'],1,'Niezen kan een luchtweginfectie zijn. Ratten hebben gevoelige longen.'],
  ['Een konijn stampt met zijn achterpoot. Wat betekent dat?',['Hij is blij','Hij waarschuwt voor gevaar','Hij heeft jeuk'],1,'Een waarschuwing aan de rest van de groep.']
];
