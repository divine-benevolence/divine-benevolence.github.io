/* ═══════════════════════════════════════════════════════════════════════
   THE BATTLE OF CHAMKAUR — the facts.

   Everything the page says comes from this file; page.js only lays it out.
   Nothing here is guessed. A field that no source fills is left out, and
   the card then says "Not recorded".

   families{}  one flower for every family or brotherhood
     name, kind (a flower in silk.js), pal (three silks)
   men[]       one entry per card
     id        the anchor, /#id
     n, pa     the name in English and Gurmukhi
     ini       the letter in the heart of the flower, when there is no picture
     fam       a key of families
     role      a few words, top left
     did       who he was and what he did at Chamkaur
     parents, line, kin, born, died, age
     past      what the row of his death is called, when it was not a martyrdom
     rec       how much is recorded: 3 well, 2 partly, 1 the name only
     roll      his number on SikhiWiki's roll of 42, if he is on it
     from      where the card comes from
     img       { src, alt, credit } a face cut from a painting, if one may be used
   day[]       the hours: when, t (title), p, later (only in later tellings),
               from (sources), tally (who is in the house)
   In texts: [[id|a link to a card]], [words](https://…), *italics*, {a word to light up},
   and {{“the Guru’s own words”|27}} with the number of the verse in the Zafarnama.

   Dates are Julian, as in the Encyclopaedia of Sikhism. 7 December 1705 is
   8 Poh, and 18 December in the Gregorian calendar of today.
   ═══════════════════════════════════════════════════════════════════════ */
window.CHAMKAUR = (() => {
const EOS = 'Encyclopaedia of Sikhism', FELL = '7 December 1705, Chamkaur';
const NAME_ONLY = 'His name is on the roll of martyrs. No source used for this page says more about him.';
const ALIPUR = 'Parmar Rajputs of Alipur, Multan. Bhai Ballu, his great-grandfather, attained martyrdom at Amritsar in 1634';
return {

summary: [
  'Guru Gobind Singh Ji was the tenth Guru, the teacher, of the Sikhs. In December 1705, after a long siege, he left his town of Anandpur on a sworn promise of safe passage. The promise was broken the same night. At the flooded river Sarsa his people were scattered, and he was parted from his mother, Mata Gujri Ji, and his two younger sons.',
  'With his two elder sons and forty Sikhs he reached the village of Chamkaur after dark and took shelter in a mud-walled house. At sunrise it was surrounded by an army that the Guru himself put at ten lakh, a million men. The Sikhs held the walls with arrows and muskets. When the arrows and the powder were gone they went into the open, a few at a time, to fight hand to hand. The Guru’s sons, Sahibzada Ajit Singh, {eighteen}, and Sahibzada Jujhar Singh, {fourteen}, each led a party out and attained martyrdom.',
  'At nightfall five Sikhs were left. They asked the Guru to leave, and he honoured their word. That night he walked out past the besiegers, undefeated. The army had come for him, and it did not have him. The letter he then wrote to the emperor is called the *Zafarnama*, the Letter of Victory.'
],
glance: [
  ['When', '7 December 1705, the 8th of Poh'],
  ['Where', 'Chamkaur, now Chamkaur Sahib, in the Rupnagar district of Punjab'],
  ['Inside', 'Guru Gobind Singh Ji, his sons the two elder Sahibzadas, and forty Sikhs'],
  ['Outside', '[[letter|Ten lakh soldiers]], a million, in the Guru’s own words: the army of Wazir Khan, governor of Sirhind, and his allies'],
  ['Martyred', 'Both elder Sahibzadas, and all the Sikhs but three'],
  ['Undefeated', 'The Guru, with [[daya-singh|Bhai Daya Singh]], [[dharam-singh|Bhai Dharam Singh]] and [[man-singh|Bhai Man Singh]]']
],

/* the Guru's own words. The Persian is written in Gurmukhi, exactly as in Das Granthi (SGPC, Amritsar, 2014):
   [heading, the verses, a line under the heading]; a verse is [number, the couplet, how it sounds, in English, a note] */
letter: {
  intro: 'Guru Gobind Singh Ji told the story of this battle himself, in a letter in Persian verse to the emperor Aurangzeb. It is called the *Zafarnama*, the Letter of Victory. These are his words.',
  note: 'The first twelve of its 111 stanzas are praise of the Lord. Only then does the Guru turn to the emperor.',
  parts: [
    ['Forty men against ten lakh', [
      ['19', ["ਗਰਸਨਹ ਚਿ ਕਾਰਿ ਕੁਨਦ {ਚਿਹਲ ਨਰ} ॥", "ਕਿ {ਦਹ ਲਖ} ਬਰਾਯਦ ਬਰੋ ਬੇਖ਼ਬਰ ॥੧੯॥"], 'garsanah chi kar-i kunad {chihal nar}, ki {dah lakh} barayad baro bekhabar', '“What could {forty} hungry {men} do, when {ten lakh} fell on them without warning?”', 'Ten lakh is a million.'],
      ['41', ["ਹਮਾਖ਼ਰ ਚਿ ਮਰਦੀ ਕੁਨਦ ਕਾਰਜ਼ਾਰ ॥", "ਕਿ ਬਰ {ਚਿਹਲ ਤਨ} ਆਯਦਸ਼ {ਬੇਸ਼ੁਮਾਰ} ॥੪੧॥"], 'hamakhar chi mardi kunad karzar, ki bar {chihal tan} ayadash {beshumar}', '“In the end, what can courage do in battle, when a host {beyond counting} comes down on {forty men}?”', '']
    ]],
    ['And still he won', [
      ['44', ["ਨ ਪੇਚੀਦਾ ਮੂਇ ਨ ਰੰਜੀਦਹ ਤਨ ॥", "ਕਿ ਬੇਰੂੰ ਖ਼ੁਦਾਵਰਦ {ਦੁਸ਼ਮਨ ਸ਼ਿਕਨ} ॥੪੪॥"], 'na pechida mui na ranjidah tan, ki berun khudavard {dushman shikan}', '“Not a hair was twisted, nor the body hurt: {the Breaker of enemies} Himself brought me out.”', ''],
      ['78', ["ਚਿਹਾ ਸ਼ੁਦ ਕਿ ਚੂੰ ਬੱਚਗਾਂ ਕੁਸ਼ਤਹ ਚਾਰ ॥", "ਕਿ ਬਾਕੀ ਬਿਮਾਂਦਸਤ {ਪੇਚੀਦਾ ਮਾਰ} ॥੭੮॥"], 'chiha shud ki chun bachchagan kushtah char, ki baki bimandast {pechida mar}', '“What of it, that you have killed my four sons? {The coiled cobra} still remains.”', 'His two younger sons, Sahibzada Zorawar Singh and Sahibzada Fateh Singh, attained martyrdom at Sirhind five days after Chamkaur.'],
      ['110 and 111', ["ਚੂੰ {ਹੱਕ ਯਾਰ} ਬਾਸ਼ਦ ਚਿ ਦੁਸ਼ਮਨ ਕੁਨਦ ॥", "ਅਗਰ ਦੁਸ਼ਮਨੀ ਰਾ ਬਸਦ ਤਨ ਕੁਨਦ ॥੧੧੦॥", "ਖ਼ਸਮ ਦੁਸ਼ਮਨੀ ਗਰ ਹਜ਼ਾਰ ਆਵੁਰਦ ॥", "ਨ {ਯਕ ਮੂਇ} ਓ ਰਾ ਆਜ਼ਾਰ ਆਵੁਰਦ ॥੧੧੧॥੧॥"], 'chun {hakk yar} bashad chi dushman kunad, agar dushmani ra basad tan kunad; khasam dushmani gar hazar avurad, na {yak mui} o ra azar avurad', '“When {God is your friend}, what can an enemy do, though he come a hundredfold? If he brings thousands, he cannot harm {a single hair}.”', 'The last lines of the letter.']
    ], 'The army had come for one purpose, to take the Guru, and it failed.']
  ],
  foot: 'The text is the one printed by the SGPC at Amritsar.',
  ways: [['https://www.sikhiwiki.org/index.php/Full_Zafarnama', 'Read the whole letter'], ['https://www.youtube.com/watch?v=dSzFLZwEwF4&list=RDdSzFLZwEwF4&start_radio=1', '▶ Hear Satinder Sartaaj sing it in Persian, on YouTube']]
},
tulip: {
  orig: 'ਬਸੇ ਬਾਰ ਬਾਰੀਦ ਤੀਰੋ ਤੁਫ਼ੰਗ ॥ ਜ਼ਿਮੀਂ ਗਸ਼ਤ ਹਮਚੂੰ ਗੁਲੇ ਲਾਲਹ ਰੰਗ ॥੩੭॥',
  en: '“So many arrows and bullets rained down that the ground turned the colour of the red tulip.”',
  from: '*Zafarnama*, verse 37, on this battlefield. Below it, one tulip for each of the 42 names on the roll.'
},

dayIntro: 'On the plan every marigold is one of the forty, the two roses are the Guru’s sons, and the white lotus is the Guru. Highlighted lines are his own words, from the *Zafarnama*. A gold bar marks what later tellings add.',
day: [
  { when: '6 December, late evening', t: 'They reach Chamkaur',
    p: ['Anandpur was a night behind them. About fifty Sikhs had crossed the Sarsa with the Guru and his two elder sons, and more gave their lives on the road when a troop from Ropar came after them. They stopped in a garden outside the village.',
      'The garden belonged to the landlord, Rai Jagat Singh, who was afraid to let them into his house. His younger brother Rup Chand, who owned a share of it, opened the door.'],
    from: EOS + '. Gurdwara Damdama Sahib marks the garden.', tally: ['In the garden: the Guru, two Sahibzadas, forty Sikhs'] },
  { when: 'The night of 6 December', t: 'Eight to a wall',
    p: ['The house had two storeys, a high wall around it and a single gate, on the north. The Guru gave each of the four sides to eight Sikhs and put two brothers, [[madan-singh|Bhai Madan Singh]] and [[kotha-singh|Bhai Kotha Singh]], at the gate. He took the upper floor himself, with his sons.'],
    from: EOS + '. Gurdwara Garhi Sahib stands on the place.', tally: ['In the house: the Guru, two Sahibzadas, forty Sikhs'] },
  { when: '7 December, sunrise', t: 'The ring closes',
    p: ['The pursuers had been joined by troops from Ropar, Sirhind and Malerkotla, with artillery. They closed round the house, ten lakh of them by the Guru’s own count, and at sunrise the battle began. {{“Like flies they came, clad in black, all at once and with a roar.”|26}}'],
    later: 'The *Suraj Prakash*, a verse chronicle finished in 1843, sets four armies on the four sides: Lahore, Sirhind, Delhi and the hill rajas, with orders to take the Guru alive.',
    from: EOS + '; *Zafarnama*, verses 19 and 26; *Ahkam-i-Alamgiri*, for the artillery. The four armies: *Suraj Prakash*, through the video.', tally: ['In the house: the Guru, two Sahibzadas, forty Sikhs'] },
  { when: 'The morning', t: 'The wall holds',
    p: ['{{“Whoever came out from behind the wall took one arrow and was drowned in blood.”|27}} The officer Nahar Khan was one of them. {{“When I saw Nahar come out to fight, he tasted an arrow of mine at once.”|29}} Another, the Khwaja, stayed in the shadow of the wall. {{“Alas! Had I seen his face, I would have granted him an arrow.”|35}}',
      'Every attempt to storm the house was thrown back.'],
    later: 'The *Suraj Prakash* adds a second officer, Ghairat Khan, brought down by a second arrow.',
    from: '*Zafarnama*, verses 27 to 35; ' + EOS + '. Ghairat Khan: *Suraj Prakash*, through the video.', tally: ['In the house: the Guru, two Sahibzadas, forty Sikhs'] },
  { when: 'Through the day', t: 'Out of the gate, five at a time',
    p: ['When the arrows and the powder were gone, the Sikhs went out in small parties to fight with sword and spear. None came back; each attained martyrdom. Three of them, [[muhkam-singh|Bhai Muhkam Singh]], [[himmat-singh|Bhai Himmat Singh]] and [[sahib-singh|Bhai Sahib Singh]], were among the five with whom the Guru had founded the Khalsa, the brotherhood of initiated Sikhs, in 1699.',
      'The brothers at the gate fired until they had nothing left to fire. Then they asked leave, drew their swords and attained martyrdom just outside it.'],
    later: 'A modern telling names the first six to go: Bhai Mohar, Kirat, Anand, Lal, Kesar and Amolak Singh.',
    from: EOS + '. The first six: SikhiWiki.', tally: ['In the house: fewer every hour'] },
  { when: 'Later in the day', t: 'Sahibzada Ajit Singh goes out',
    p: ['The Guru’s eldest son, [[ajit-singh|Sahibzada Ajit Singh]], led one of the parties. [[alam-singh|Bhai Alam Singh Nachna]], the Dancer, went with him. The Sahibzada was {eighteen}, and attained martyrdom in the thick of the fighting.'],
    later: 'The *Suraj Prakash* follows his weapons: when the arrows were gone the spear, when the spear broke the sword, when the sword broke the dagger.',
    from: EOS + '. His weapons: *Suraj Prakash*, through the video. Gurdwara Qatalgarh Sahib marks the ground.', tally: ['In the house: fewer still'] },
  { when: 'Towards the end of the day', t: 'Sahibzada Jujhar Singh goes out',
    p: ['[[jujhar-singh|Sahibzada Jujhar Singh]] was {fourteen}. He had been on the walls since morning. He led the last party out and attained martyrdom near the place where he had seen his brother give his life.'],
    from: EOS + '.', tally: ['In the house: a handful'] },
  { when: 'Nightfall', t: 'Five remain',
    p: ['{{“When the lamp of the world had put on its veil, the king of the night came out in all his splendour.”|42}} Five Sikhs were still beside the Guru. They asked him to go, so that he could gather the Khalsa again. In 1699 he had initiated the first five, and had then knelt to be initiated by them. Now he honoured the word of five Sikhs.'],
    later: 'The *Suraj Prakash* tells of a single arrow at dusk that felled ten thousand.',
    from: '*Zafarnama*, verse 42; ' + EOS + '. The arrow at dusk: *Suraj Prakash*, through the video.', tally: ['In the house: the Guru and five Sikhs'] },
  { when: 'The night of 7 December', t: 'The Guru claps, and departs',
    p: ['He gave his dress, turban and plume to [[sangat-singh|Bhai Sangat Singh]], who looked like him. [[daya-singh|Bhai Daya Singh]], [[dharam-singh|Bhai Dharam Singh]] and [[man-singh|Bhai Man Singh]] left with him, each a different way, to meet again under the same stars.',
      'He would not leave in secret. On a mound outside he clapped his hands and called: “The Pir of Hind is leaving!” A pir is a holy teacher; Hind is India. The others shouted from where they were, and the besiegers did not know which way to turn. {{“Not a hair was twisted, nor the body hurt.”|44}}'],
    later: 'In the *Suraj Prakash* two arrows put out two torches, and in the dark the army fights itself.',
    from: EOS + '; *Zafarnama*, verse 44. The two torches: *Suraj Prakash*, through the video. Gurdwara Tari Sahib marks the mound; *tari* means a clap.', tally: ['In the house: two Sikhs'] },
  { when: '8 December, morning', t: 'The last two',
    p: ['The troops broke in and found two Sikhs, [[sangat-singh|Bhai Sangat Singh]] and [[sant-singh|Bhai Sant Singh]], who would not give in and fought on until they attained martyrdom. For a moment the attackers thought they had the Guru.',
      'He was on the road to Machhivara, where the three found him again. Tradition remembers Bibi Sharan Kaur, of a nearby village, who came at night to cremate the martyrs and was martyred for it.'],
    from: EOS + '; local tradition, through SikhiWiki, for Bibi Sharan Kaur.', tally: ['The Guru: on the road to Machhivara'] }
],

/* Kanwar Singh's paintings are his: they are linked at their own pages, never copied here.
   [key, title, what it shows, address, the flower on the frame: a family, or guru for the lotus of the plan, the hour it belongs to, its name there] */
artIntro: 'The Canadian Sikh artist [Kanwar Singh](https://artofpunjab.com/pages/sikh-artist-kanwar-singh), who works as Art of Punjab, has painted this battle several times. A print of one of his paintings opens this page. The paintings are his, so his picture files are not copied here: each empty frame opens one of them on his own site.',
/* the photograph that opens the page and fades as the reader scrolls */
veil: { by: 'Painting: Baba Jujhar Singh, by Kanwar Singh', art: 'jujhar' },
art: [
  ['siege', 'Guru Gobind Singh Ji: The Siege of Chamkaur', 'The Guru on a rise outside, barefoot, his sword drawn, the fires of the battle behind him.', 'https://artofpunjab.com/products/guru-gobind-singh-ji-the-siege-of-chamkaur-sikh-art', 'guru', 8, 'The Guru leaving Chamkaur'],
  ['ajit', 'Baba Ajit Singh: The Khalsa Charge', 'Sahibzada Ajit Singh at the head of a charge, sword raised.', 'https://artofpunjab.com/products/baba-ajit-singh-sikh-art-print', 'sons', 5, 'Sahibzada Ajit Singh’s charge'],
  ['jujhar', 'Baba Jujhar Singh', 'Sahibzada Jujhar Singh leaps out over the wall. The light behind him takes the shape of a kirpan, the Sikh sword.', 'https://artofpunjab.com/products/baba-jujhar-singh-sikh-art-print', 'sons', 6, 'Sahibzada Jujhar Singh riding out'],
  ['mittar', 'Mittar Pyare Nu', 'After the battle: the Guru alone in the forest of Machhivara, his head on a stone, his sword in his hand.', 'https://artofpunjab.com/products/mittar-pyare-nu-sikh-art-print', 'guru', 9, 'The Guru in the forest of Machhivara']
],
artist: ['https://artofpunjab.com/collections/shop', 'All his Sikh history paintings'],
/* the place itself, before it was rebuilt: [picture, width, height, what it is, caption] */
photos: [
  ['img/garhi-sahib.webp', 900, 1064, 'A white domed shrine behind a high dark wall, with a tall flagpole', 'Garhi Sahib in the 1920s, the shrine that Maharaja Karam Singh of Patiala built where the house had stood. It has since been pulled down and replaced.'],
  ['img/qatalgarh-sahib.webp', 722, 966, 'A white shrine with many small minarets and a curved flight of steps', 'Qatalgarh Sahib before 1930, where the fighting hand to hand was thickest. It dated from 1831 and was replaced in the 1960s.']
],
photosFrom: 'Both were printed in the *Mahan Kosh* of Bhai Kahn Singh Nabha in 1930 and are in the public domain. Every picture on this page is listed, with its maker and its licence, under [[licences|Pictures and licences]].',

menIntro: ['The Guru himself comes first. After him come the names that have reached us: the 42 on the roll of martyrs, three more Sikhs whom other sources place here, and the three who walked out undefeated with him. *Bhai*, brother, is a title of honour.',
  'Men of one family, or one brotherhood, carry the same flower. The weapon inside it is a symbol, and no two are alike: all 49 are named in the *Shastar Naam Mala*, the Guru’s own garland of the names of weapons. The khanda is the Guru’s. Which of the forty held which is not recorded.',
  'The small flower at the foot of a card shows how much is recorded about him: open, half open, or still a bud when only the name is known. The ages of the Guru’s two sons are in {red}, for how young they were.'],
/* the weapon in the flower, a different one for each, under its name in the Shastar Naam Mala; the drawings are in weapons.js */
arms: {
  khanda: 'Khanda, the double-edged sword', talwar: 'Talwar, the curved sword', kripan: 'Kirpan, the Sikh’s sword', saif: 'Saif, the straight sword', sarohi: 'Sarohi, the sword of Sirohi', tegh: 'Tegh, the sabre', shamsher: 'Shamsher, the scimitar', kharag: 'Kharag, the broadsword', halabi: 'Halabi, the sword of Aleppo',
  katari: 'Katari, the punch dagger', jamdarh: 'Jamdarh, the fang of death', jamdhar: 'Jamdhar, the edge of death', khanjar: 'Khanjar, the curved dagger', bichhua: 'Bichhua, the scorpion dagger', bank: 'Bank, the tiger’s claws', karad: 'Karad, the knife', chhuri: 'Chhuri, the small knife', kalam: 'Kalam-ripu, the penknife', bugda: 'Bugda, the cleaver',
  sel: 'Sel, the spear', saihthi: 'Saihthi, the light spear', sakti: 'Sakti, the spear of power', bhala: 'Bhala, the great spear', sang: 'Sang, the iron spear', sul: 'Sul, the pike', barchhi: 'Barchhi, the javelins', neza: 'Neza, the lance',
  dhanukh: 'Dhanukh, the bow', nikhang: 'Nikhang, the quiver', tir: 'Tir, the arrow', ban: 'Ban, the shafts', sar: 'Sar, the reed arrows', sasiban: 'Sasiban, the moon arrow', khatang: 'Khatang, the hardwood arrow', kaibar: 'Kaibar, a special arrow', tatarcho: 'Tatarcho, a special arrow', bisikh: 'Bisikh, the featherless arrow',
  tupak: 'Tupak, the matchlock', tufang: 'Tufang, the musket', gurj: 'Gurj, the mace', gada: 'Gada, the great mace', bajra: 'Bajra, the thunderbolt', tabar: 'Tabar, the battle-axe', paras: 'Paras, the axe', chakra: 'Chakra, the steel ring', pasi: 'Pasi, the noose', patis: 'Patis, the flexible blade', sipar: 'Sipar, the shield', kavach: 'Kavach, the armour'
},
record: { 3: 'Well recorded', 2: 'Partly recorded', 1: 'Name only' },

families: {
  guru: { name: 'Guru Gobind Singh Ji', kind: 'kanval', pal: ['#F7B500', '#FFD766', '#D9480F'] },
  sons: { name: 'The Sahibzadas, the Guru’s sons', kind: 'gulab', pal: ['#C2185B', '#F7B500', '#2E7D4F'] },
  panj: { name: 'Panj Piare, the first five', kind: 'genda', pal: ['#F7A600', '#F26A1B', '#B3122F'] },
  mukte: { name: 'Panj Mukte, the next five', kind: 'sarson', pal: ['#F9C22E', '#E8890C', '#2E7D4F'] },
  gate: { name: 'Brothers at the gate', kind: 'kapah', pal: ['#EBCB5B', '#A81E6C', '#2E7D4F'] },
  alam: { name: 'Bhai Alam Singh’s family', kind: 'kesu', pal: ['#E8500C', '#F7B500', '#9E1B32'] },
  mani: { name: 'Bhai Mani Singh’s family', kind: 'anar', pal: ['#D92B2B', '#F7B500', '#2E7D4F'] },
  dutt: { name: 'The Dutts of Kashmir', kind: 'kesar', pal: ['#6A46C8', '#8C6FDB', '#E03131'] },
  alamgir: { name: 'Sikhs of Alamgir', kind: 'surajmukhi', pal: ['#F2B01E', '#D9480F', '#7A1F1F'] },
  last: { name: 'The last two', kind: 'kanval', pal: ['#D6246E', '#EE9DBE', '#F7A600'] },
  alone: { name: 'Others remembered', kind: 'tara', pal: ['#1D6FC4', '#F7A600', '#B3122F'] },
  names: { name: 'Known by name', kind: 'chameli', pal: ['#E0CD9C', '#F7A600', '#3B8A5A'] }
},

men: [
  /* ── the Guru himself ── */
  { id: 'guru-gobind-singh', n: 'Guru Gobind Singh Ji', pa: 'ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ', arm: 'khanda', fam: 'guru', role: 'The tenth Guru', rec: 3,
    did: 'He founded the Khalsa in 1699. At Chamkaur he placed his Sikhs round the walls, fought with his bow and stood with forty against ten lakh. He left undefeated, at the word of five Sikhs, and told the story himself in the [[letter|Zafarnama]].',
    parents: 'Guru Tegh Bahadur Ji and Mata Gujri Ji', line: 'Sodhi Khatris; grandson of Guru Hargobind Ji', kin: 'Father of the four Sahibzadas: [[ajit-singh|Ajit Singh]], [[jujhar-singh|Jujhar Singh]], Zorawar Singh and Fateh Singh',
    born: '22 December 1666, Patna', past: 'Joti Jot', died: '7 October 1708, Nanded. Joti Jot is light merging into Light', age: '38 at Chamkaur', from: EOS },
  /* ── the Guru's sons ── */
  { id: 'ajit-singh', n: 'Sahibzada Ajit Singh', pa: 'ਸਾਹਿਬਜ਼ਾਦਾ ਅਜੀਤ ਸਿੰਘ', arm: 'talwar', fam: 'sons', role: 'The Guru’s eldest son', rec: 3, roll: 1,
    did: 'At twelve he rode out with a hundred Sikhs to recover what robbers had taken from pilgrims. At Chamkaur he led one of the parties out of the gate and attained martyrdom in the thick of the fighting.',
    parents: 'Guru Gobind Singh Ji and Mata Sundari Ji', line: 'Grandson of Guru Tegh Bahadur Ji and Mata Gujri Ji', kin: 'Elder brother of the Sahibzadas [[jujhar-singh|Jujhar Singh]], Zorawar Singh and Fateh Singh',
    born: '26 January 1687, Paonta', died: FELL, age: '18', young: 1, from: EOS },
  { id: 'jujhar-singh', n: 'Sahibzada Jujhar Singh', pa: 'ਸਾਹਿਬਜ਼ਾਦਾ ਜੁਝਾਰ ਸਿੰਘ', arm: 'sel', fam: 'sons', role: 'The Guru’s second son', rec: 3, roll: 2,
    did: 'He took the rites of the Khalsa at eight. He fought on the walls all day, then led the last party out and attained martyrdom near his brother.',
    parents: 'Guru Gobind Singh Ji and Mata Jito Ji', line: 'Grandson of Guru Tegh Bahadur Ji and Mata Gujri Ji', kin: 'Brother of the Sahibzadas [[ajit-singh|Ajit Singh]], Zorawar Singh and Fateh Singh',
    born: '14 March 1691, Anandpur', died: FELL, age: '14', young: 1, from: EOS },

  /* ── three of the Panj Piare ── */
  { id: 'himmat-singh', n: 'Bhai Himmat Singh', pa: 'ਭਾਈ ਹਿੰਮਤ ਸਿੰਘ', arm: 'gada', fam: 'panj', role: 'Panj Piare', rec: 3, roll: 3,
    did: 'He came to Anandpur at seventeen to serve the Guru. On Baisakhi 1699 he was one of the five who offered their heads, and he fought in the battles round the town.',
    parents: 'Bhai Gulzari and Mata Dhanno', line: 'A family of water-carriers (Jhivar)', born: '1661, Jagannath Puri, Odisha', died: FELL, age: 'About 44', from: EOS + '; parents from Wikipedia and SikhiWiki' },
  { id: 'muhkam-singh', n: 'Bhai Muhkam Singh', pa: 'ਭਾਈ ਮੁਹਕਮ ਸਿੰਘ', arm: 'katari', fam: 'panj', role: 'Panj Piare', rec: 3, roll: 5,
    did: 'Also written Mohkam. He came to Anandpur about 1685 and was one of the five of 1699. He attained martyrdom in the fighting hand to hand outside the walls.',
    parents: 'Bhai Tirath Chand and Mata Devi Bai', line: 'A family of cloth-printers (Chhimba)', born: '1663, Dwarka, Gujarat', died: FELL, age: '42', from: EOS + '; mother from Wikipedia and SikhiWiki' },
  { id: 'sahib-singh', n: 'Bhai Sahib Singh', pa: 'ਭਾਈ ਸਾਹਿਬ ਸਿੰਘ', arm: 'tir', fam: 'panj', role: 'Panj Piare', rec: 3, roll: 4,
    did: 'The last of the five to stand up in 1699, and a marksman: at Anandpur he shot the Gujjar chief Jamatulla and wounded the raja of Hindur.',
    parents: 'Bhai Guru Narayana and Mata Ankamma', line: 'A family of barbers (Nai)', born: '1665, Bidar, Karnataka', died: FELL, age: 'About 40', from: EOS },

  /* ── the gate ── */
  { id: 'madan-singh', n: 'Bhai Madan Singh', pa: 'ਭਾਈ ਮਦਨ ਸਿੰਘ', arm: 'tegh', fam: 'gate', role: 'Held the gate', rec: 2, roll: 26,
    did: 'He worked in the Guru’s stables and is said to have been a poet. With his brother he held the only gate until their ammunition was gone, then went out with a sword.',
    parents: 'Bhai Diala', line: 'A weaver’s family, taught by Guru Tegh Bahadur Ji', kin: 'Brother of [[kotha-singh|Bhai Kotha Singh]]', born: 'Of Bhagrana, near Fatehgarh Sahib', died: '7 December 1705, just outside the gate', from: EOS + ', from the tradition of Bhagrana' },
  { id: 'kotha-singh', n: 'Bhai Kotha Singh', pa: 'ਭਾਈ ਕੋਠਾ ਸਿੰਘ', arm: 'tupak', fam: 'gate', role: 'Held the gate', rec: 2, roll: 28,
    did: 'Also written Katha Singh. The two brothers joined the Khalsa together in 1699, stood guard together and attained martyrdom together.',
    parents: 'Bhai Diala', line: 'A weaver’s family, taught by Guru Tegh Bahadur Ji', kin: 'Brother of [[madan-singh|Bhai Madan Singh]]', born: 'Of Bhagrana, near Fatehgarh Sahib', died: '7 December 1705, just outside the gate', from: EOS + ', from the tradition of Bhagrana' },

  /* ── Alam Singh's family ── */
  { id: 'alam-singh', n: 'Bhai Alam Singh Nachna', pa: 'ਭਾਈ ਆਲਮ ਸਿੰਘ ਨੱਚਣਾ', arm: 'sipar', fam: 'alam', role: 'The Dancer', rec: 3, roll: 39,
    did: '*Nachna*, the dancer, for the way he moved in a fight. He was always at the Guru’s side, once overcame a tiger alone, and commanded five hundred men at Anandpur. He went out with Sahibzada Ajit Singh.',
    parents: 'Bhai Durgu', line: 'Rajputs of Sialkot', kin: 'Brother of [[bir-singh|Bhai Bir Singh]]; father of [[mohar-singh|Bhai Mohar Singh]], [[amolak-singh|Bhai Amolak Singh]] and Bhai Baghar Singh', born: 'Of Duburji, Sialkot district', died: FELL, from: EOS },
  { id: 'bir-singh', n: 'Bhai Bir Singh', pa: 'ਭਾਈ ਬੀਰ ਸਿੰਘ', arm: 'bajra', fam: 'alam', role: 'Bhai Alam Singh’s brother', rec: 2, roll: 40,
    did: 'On the roll he stands next to his brother and his two nephews. Four men of one family attained martyrdom here on one day.',
    parents: 'Bhai Durgu, as his brother’s father', line: 'Rajputs of Sialkot', kin: 'Brother of [[alam-singh|Bhai Alam Singh Nachna]]; uncle of [[mohar-singh|Bhai Mohar Singh]] and [[amolak-singh|Bhai Amolak Singh]]', died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'mohar-singh', n: 'Bhai Mohar Singh', pa: 'ਭਾਈ ਮੋਹਰ ਸਿੰਘ', arm: 'tatarcho', fam: 'alam', role: 'Bhai Alam Singh’s son', rec: 2, roll: 41,
    did: 'A soldier like his father. He is named in the first party of six to leave the gate.',
    parents: 'Bhai Alam Singh Nachna', line: 'Rajputs of Sialkot; grandson of Durgu', kin: 'Brother of [[amolak-singh|Bhai Amolak Singh]] and of Bhai Baghar Singh, martyred at Lahore in 1740', died: FELL, from: EOS + ' (on Bhai Baghar Singh); SikhiWiki' },
  { id: 'amolak-singh', n: 'Bhai Amolak Singh', pa: 'ਭਾਈ ਅਮੋਲਕ ਸਿੰਘ', arm: 'chhuri', fam: 'alam', role: 'Bhai Alam Singh’s son', rec: 2, roll: 42,
    did: 'A soldier like his father. He is named with his brother in the first party of six to leave the gate.',
    parents: 'Bhai Alam Singh Nachna', line: 'Rajputs of Sialkot; grandson of Durgu', kin: 'Brother of [[mohar-singh|Bhai Mohar Singh]] and of Bhai Baghar Singh, martyred at Lahore in 1740', died: FELL, from: EOS + ' (on Bhai Baghar Singh); SikhiWiki' },

  /* ── the family of Bhai Mani Singh, who was still called Mani Ram ── */
  { id: 'anik-singh', n: 'Bhai Anik Singh', pa: 'ਭਾਈ ਅਨਿਕ ਸਿੰਘ', arm: 'sakti', fam: 'mani', role: 'Bhai Mani Singh’s son', rec: 3, roll: 35,
    did: 'Also written Anak. One of five brothers whom their father brought to the Guru on Baisakhi 1699. All five attained martyrdom within days of leaving Anandpur.',
    parents: 'Bhai Mani Singh (born Mani Ram)', line: ALIPUR, kin: 'Brother of [[ajab-singh|Bhai Ajab Singh]], [[ajaib-singh|Bhai Ajaib Singh]], Bhai Bachittar Singh and Bhai Udai Singh; nephew of [[dan-singh|Bhai Dan Singh]]', born: 'Of Alipur, Multan', died: FELL, from: EOS + '; *Guru kian Sakhian*' },
  { id: 'ajab-singh', n: 'Bhai Ajab Singh', pa: 'ਭਾਈ ਅਜਬ ਸਿੰਘ', arm: 'paras', fam: 'mani', role: 'Bhai Mani Singh’s son', rec: 3, roll: 36,
    did: 'He came to Anandpur with his father and four brothers, was initiated in 1699 and stayed in the Guru’s company until this day.',
    parents: 'Bhai Mani Singh (born Mani Ram)', line: ALIPUR, kin: 'Brother of [[anik-singh|Bhai Anik Singh]], [[ajaib-singh|Bhai Ajaib Singh]], Bhai Bachittar Singh and Bhai Udai Singh', born: 'Of Alipur, Multan', died: FELL, from: EOS },
  { id: 'ajaib-singh', n: 'Bhai Ajaib Singh', pa: 'ਭਾਈ ਅਜਾਇਬ ਸਿੰਘ', arm: 'pasi', fam: 'mani', role: 'Bhai Mani Singh’s son', rec: 3, roll: 37,
    did: 'One of three brothers who attained martyrdom here on one day. Bhai Udai Singh had been martyred the day before at Shahi Tibbi, and Bhai Bachittar Singh succumbed to his wounds the day after.',
    parents: 'Bhai Mani Singh (born Mani Ram)', line: ALIPUR, kin: 'Brother of [[anik-singh|Bhai Anik Singh]], [[ajab-singh|Bhai Ajab Singh]], Bhai Bachittar Singh and Bhai Udai Singh', born: 'Of Alipur, Multan', died: FELL, from: EOS + '; the brothers’ dates from SikhiWiki' },
  { id: 'dan-singh', n: 'Bhai Dan Singh', pa: 'ਭਾਈ ਦਾਨ ਸਿੰਘ', arm: 'kaibar', fam: 'mani', role: 'Bhai Mani Singh’s brother', rec: 2, roll: 38,
    did: 'One of twelve brothers. He attained martyrdom here with three of his nephews. The Dan Singh who led the Brars at Muktsar is another man.',
    parents: 'Bhai Mai Das and Mata Madhri Bai', line: 'Parmar Rajputs of Alipur, Multan. Bhai Ballu, his grandfather, attained martyrdom at Amritsar in 1634', kin: 'Brother of Bhai Mani Singh, of [[man-singh|Bhai Man Singh]] and of Bhai Dayala, martyred at Delhi in 1675', died: FELL, from: 'SikhiWiki’s roll and family list' },

  /* ── the Dutts ── */
  { id: 'kirpa-singh', n: 'Bhai Kirpa Singh Dutt', pa: 'ਭਾਈ ਕਿਰਪਾ ਸਿੰਘ ਦੱਤ', arm: 'kalam', fam: 'dutt', role: 'Scholar', rec: 3, roll: 7,
    did: 'As Pandit Kirpa Ram he led the Kashmiri Pandits who came to Guru Tegh Bahadur Ji for help in May 1675. He is said to have taught the young Guru Gobind Singh Ji. He joined the Khalsa in 1699.',
    parents: 'Bhai Aru Ram', line: 'Sarasvat Brahmans. Aru Ram was the son of Narain Das, the son of Brahm Das', kin: 'Elder brother of [[sanmukh-singh|Bhai Sanmukh Singh]]', born: 'Of Matan, Kashmir', died: FELL, from: EOS + '; forefathers from the Bhatt Vahis' },
  { id: 'sanmukh-singh', n: 'Bhai Sanmukh Singh', pa: 'ਭਾਈ ਸਨਮੁਖ ਸਿੰਘ', arm: 'sul', fam: 'dutt', role: 'Bhai Kirpa Singh’s brother', rec: 2, roll: 6,
    did: 'Born Sanmukh Ram Dutt. Like his elder brother he became a Khalsa, and like him he attained martyrdom here.',
    parents: 'Bhai Aru Ram', line: 'Sarasvat Brahmans of Matan, Kashmir', kin: 'Younger brother of [[kirpa-singh|Bhai Kirpa Singh]]', died: FELL, from: 'SikhiWiki; Wikipedia' },

  /* ── the first five after the Five ── */
  { id: 'deva-singh', n: 'Bhai Deva Singh', pa: 'ਭਾਈ ਦੇਵਾ ਸਿੰਘ', arm: 'halabi', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 9,
    did: 'One of the five who were initiated straight after the Panj Piare on Baisakhi 1699. The *Guru kian Sakhian* places his martyrdom at Chamkaur.',
    born: 'Of Bughiana, Lahore district', died: FELL, from: EOS },
  { id: 'ram-singh', n: 'Bhai Ram Singh', pa: 'ਭਾਈ ਰਾਮ ਸਿੰਘ', arm: 'patis', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 11,
    did: 'One of the five initiated straight after the Panj Piare in 1699. The roll counts him among the martyrs of Chamkaur.',
    born: 'Of Bughiana, Lahore district', died: FELL, from: EOS + '; SikhiWiki’s roll' },
  { id: 'tahil-singh', n: 'Bhai Tahil Singh', pa: 'ਭਾਈ ਟਹਿਲ ਸਿੰਘ', arm: 'bichhua', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 13,
    did: 'One of the five initiated straight after the Panj Piare in 1699. The roll counts him among the martyrs of Chamkaur.',
    born: 'Of Dall-Van, Amritsar district', died: FELL, from: EOS + '; SikhiWiki’s roll' },
  { id: 'ishar-singh', n: 'Bhai Ishar Singh', pa: 'ਭਾਈ ਈਸ਼ਰ ਸਿੰਘ', arm: 'sar', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 15,
    did: 'One of the five initiated straight after the Panj Piare in 1699. The *Guru kian Sakhian* places his martyrdom at Chamkaur.',
    born: 'Of Dall-Van, Amritsar district', died: FELL, from: EOS },
  { id: 'fateh-singh', n: 'Bhai Fateh Singh', pa: 'ਭਾਈ ਫ਼ਤਹਿ ਸਿੰਘ', arm: 'bhala', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 16,
    did: 'One of the five initiated straight after the Panj Piare in 1699. He is not Sahibzada Fateh Singh, the Guru’s youngest son.',
    born: 'Of Khurdpur Mangat', died: FELL, from: EOS + '; SikhiWiki’s roll' },

  /* ── others with a story ── */
  { id: 'nanu-singh', n: 'Bhai Nanu Singh Dilwali', pa: 'ਭਾਈ ਨਾਨੂ ਸਿੰਘ ਦਿਲਵਾਲੀ', arm: 'nikhang', fam: 'alone', role: 'From Delhi', rec: 3, roll: 8,
    did: 'In 1675 he helped to carry the *sis*, the sacred head, of Guru Tegh Bahadur Ji from Chandni Chowk to Anandpur. Thirty years later he gave his life beside that Guru’s son, Guru Gobind Singh Ji.',
    parents: 'Bhai Bagha', line: 'A family of cloth-printers (Chhimba)', kin: 'Father of Bhai Gharbara Singh, martyred at Agamgarh in 1700, and of Baba Darbara Singh', born: 'Of Dilwali Mohalla, Delhi', died: FELL, from: 'Bhatt Vahis, in the ' + EOS },
  { id: 'jiwan-singh', n: 'Bhai Jiwan Singh', pa: 'ਭਾਈ ਜੀਵਨ ਸਿੰਘ', arm: 'tufang', fam: 'alone', role: 'Bhai Jaita', rec: 3,
    did: 'As Bhai Jaita he brought the *sis*, the sacred head, of Guru Tegh Bahadur Ji from Delhi in 1675, and the young Guru called his people “the Guru’s own sons”. He trained the two elder Sahibzadas. The gurdwara on the site of the gate bears his name.',
    parents: 'Bhai Sada Chand and Mata Kanno', line: 'Ranghreta Sikhs, back to Kalyana of Kathu Nangal', kin: 'Husband of Bibi Raj Kaur; father of four sons', born: '30 November 1649', died: FELL, age: '56', from: EOS + '; Wikipedia' },
  { id: 'lal-singh', n: 'Bhai Lal Singh', pa: 'ਭਾਈ ਲਾਲ ਸਿੰਘ', arm: 'karad', fam: 'alone', role: 'Once a pandit', rec: 2, roll: 18,
    did: 'By tradition he was Lal Chand, the pandit who in 1664 doubted the child Guru Har Krishan Ji, heard a water-carrier explain the Gita at the Guru’s touch, and became a Sikh. He is named in the first party of six.',
    line: 'Gaur Brahmans', born: 'Of Panjokhara, near Ambala', died: FELL, from: 'SikhiWiki; Wikipedia' },
  { id: 'anand-singh', n: 'Bhai Anand Singh', pa: 'ਭਾਈ ਅਨੰਦ ਸਿੰਘ', arm: 'sarohi', fam: 'alone', role: 'The bridegroom', rec: 2, roll: 29,
    did: 'Also called Nand Singh. Newly married and still in his teens, he went to Anandpur and stayed. His parents came to complain, and the Guru taught him with two parables to be a husband as well as a soldier.',
    kin: 'Married; his parents are mentioned but not named', died: FELL, from: EOS + ', from the *Suraj Prakash* and *Gur Ratan Mal*' },
  { id: 'kirat-singh', n: 'Bhai Kirat Singh', pa: 'ਭਾਈ ਕੀਰਤ ਸਿੰਘ', arm: 'bisikh', fam: 'alone', role: 'Second generation', rec: 2, roll: 20,
    did: 'Called Kirtia before his initiation. His father had served Guru Tegh Bahadur Ji; he joined Guru Gobind Singh Ji as a young man. He is named in the first party of six.',
    parents: 'Bhai Gurdas', died: FELL, from: EOS },
  { id: 'dhian-singh', n: 'Bhai Dhian Singh', pa: 'ਭਾਈ ਧਿਆਨ ਸਿੰਘ', arm: 'barchhi', fam: 'alone', role: 'A neighbour', rec: 2,
    did: 'He lived close by, at Majri. A story tells how he bought the Guru’s blessing from a merchant’s son for 605 rupees, because the young man thought it a poor return on 600.',
    born: 'Of Majri, near Chamkaur', died: FELL, from: EOS + ', from *Gur Ratan Mal*' },
  { id: 'khazan-singh', n: 'Bhai Khazan Singh', pa: 'ਭਾਈ ਖਜ਼ਾਨ ਸਿੰਘ', arm: 'khanjar', fam: 'alone', role: 'On the roll', rec: 2, roll: 17,
    did: 'His name is on the roll of martyrs. The Ranghreta tradition remembers him as Bhai Jiwan Singh’s father-in-law.',
    kin: 'Father-in-law of [[jiwan-singh|Bhai Jiwan Singh]], by that tradition', died: FELL, from: 'SikhiWiki' },

  /* ── Alamgir ── */
  { id: 'sardul-singh', n: 'Bhai Sardul Singh', pa: 'ਭਾਈ ਸਰਦੂਲ ਸਿੰਘ', arm: 'bank', fam: 'alamgir', role: 'From Alamgir', rec: 2,
    did: 'He is on the gurdwara committee’s list of the martyrs. The rest of his family, too, is said to have been martyred.',
    parents: 'Bhai Nigahia Singh', line: 'Grewal Jatts of Alamgir; grandson of Lakhmir Singh', kin: 'Elder brother of Bhai Bagha Singh and Bhai Bhaga Singh', born: 'Of Alamgir, near Ludhiana', died: FELL, from: 'SikhNet, citing the gurdwara committee (SGPC)' },
  { id: 'sher-singh', n: 'Bhai Sher Singh', pa: 'ਭਾਈ ਸ਼ੇਰ ਸਿੰਘ', arm: 'shamsher', fam: 'alamgir', role: 'From Alamgir', rec: 2, roll: 32,
    did: 'The village of Alamgir remembers him as one of three Grewals who attained martyrdom here, and built memorials to them at home.',
    line: 'Grewal Jatts of Alamgir', born: 'Of Alamgir, near Ludhiana', died: FELL, from: 'SikhNet, citing the gurdwara committee (SGPC)' },
  { id: 'sukha-singh', n: 'Bhai Sukha Singh', pa: 'ਭਾਈ ਸੁੱਖਾ ਸਿੰਘ', arm: 'sasiban', fam: 'alamgir', role: 'From Alamgir', rec: 2, roll: 25,
    did: 'The village of Alamgir remembers him as one of its three Grewals who attained martyrdom here. The Ranghreta Sikhs honour a Sukha Singh too, a son of [[jiwan-singh|Bhai Jiwan Singh]].',
    line: 'Grewal Jatts of Alamgir', born: 'Of Alamgir, near Ludhiana', died: FELL, from: 'SikhNet; SikhiWiki' },

  /* ── the last two ── */
  { id: 'sangat-singh', n: 'Bhai Sangat Singh', pa: 'ਭਾਈ ਸੰਗਤ ਸਿੰਘ', arm: 'dhanukh', fam: 'last', role: 'Wore the plume', rec: 2, roll: 33,
    did: 'He looked like the Guru, put on his dress and plume, and stayed behind so that he could leave. In the morning he fought on until he attained martyrdom, and at first the army took him for the Guru.',
    parents: 'Bhai Rania and Bibi Amaro', line: 'Several Sikh communities honour him as their own', born: '1650, Katta Sabaur, near Nurpur Bedi', died: '8 December 1705, in the house', age: 'About 55', from: EOS + '; his birth from Wikipedia and SikhiWiki' },
  { id: 'sant-singh', n: 'Bhai Sant Singh', pa: 'ਭਾਈ ਸੰਤ ਸਿੰਘ', arm: 'kavach', fam: 'last', role: 'Stayed to the end', rec: 2, roll: 31,
    did: 'He had fought at Anandpur and Nirmohgarh. He was one of the two found in the house in the morning, and fought on until he attained martyrdom.',
    line: 'Arora', born: 'Of Patti, Amritsar district', died: '8 December 1705, in the house', from: EOS },

  /* ── known by name ── */
  { id: 'bakhshish-singh', n: 'Bhai Bakhshish Singh', pa: 'ਭਾਈ ਬਖ਼ਸ਼ੀਸ਼ ਸਿੰਘ', arm: 'jamdhar', fam: 'names', role: 'On the roll', rec: 1, roll: 10, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'gurbakhshish-singh', n: 'Bhai Gurbakhshish Singh', pa: 'ਭਾਈ ਗੁਰਬਖ਼ਸ਼ੀਸ਼ ਸਿੰਘ', arm: 'saihthi', fam: 'names', role: 'On the roll', rec: 1, roll: 12, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'mukand-singh', n: 'Bhai Mukand Singh', pa: 'ਭਾਈ ਮੁਕੰਦ ਸਿੰਘ', arm: 'chakra', fam: 'names', role: 'On the roll', rec: 1, roll: 14, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'mukand-singh-2', n: 'Bhai Mukand Singh, the second', pa: 'ਭਾਈ ਮੁਕੰਦ ਸਿੰਘ ਦੂਜਾ', arm: 'khatang', fam: 'names', role: 'On the roll', rec: 1, roll: 34, did: 'The roll has two men of this name and calls him *duja*, the second. No source used for this page says more about him.', died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'jawahar-singh', n: 'Bhai Jawahar Singh', pa: 'ਭਾਈ ਜਵਾਹਰ ਸਿੰਘ', arm: 'tabar', fam: 'names', role: 'On the roll', rec: 1, roll: 19, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'sham-singh', n: 'Bhai Sham Singh', pa: 'ਭਾਈ ਸ਼ਾਮ ਸਿੰਘ', arm: 'bugda', fam: 'names', role: 'On the roll', rec: 1, roll: 21, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'hukam-singh', n: 'Bhai Hukam Singh', pa: 'ਭਾਈ ਹੁਕਮ ਸਿੰਘ', arm: 'saif', fam: 'names', role: 'On the roll', rec: 1, roll: 22, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'kesra-singh', n: 'Bhai Kesra Singh', pa: 'ਭਾਈ ਕੇਸਰਾ ਸਿੰਘ', arm: 'sang', fam: 'names', role: 'On the roll', rec: 1, roll: 23, did: 'His name is on the roll of martyrs, and a Bhai Kesar Singh is named in the first party of six.', died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'dhanna-singh', n: 'Bhai Dhanna Singh', pa: 'ਭਾਈ ਧੰਨਾ ਸਿੰਘ', arm: 'gurj', fam: 'names', role: 'On the roll', rec: 1, roll: 24, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'buddha-singh', n: 'Bhai Buddha Singh', pa: 'ਭਾਈ ਬੁੱਢਾ ਸਿੰਘ', arm: 'ban', fam: 'names', role: 'On the roll', rec: 1, roll: 27, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'nahar-singh', n: 'Bhai Nahar Singh', pa: 'ਭਾਈ ਨਾਹਰ ਸਿੰਘ', arm: 'jamdarh', fam: 'names', role: 'On the roll', rec: 1, roll: 30, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },

  /* ── the three who came out ── */
  { id: 'daya-singh', n: 'Bhai Daya Singh', pa: 'ਭਾਈ ਦਇਆ ਸਿੰਘ', arm: 'kripan', fam: 'panj', role: 'Undefeated', rec: 3,
    did: 'The first to offer his head in 1699. He left Chamkaur with the Guru, and with Bhai Dharam Singh he carried the *Zafarnama* to Aurangzeb.',
    parents: 'Bhai Suddha and Mai Diali', line: 'Sobti Khatris of Lahore', born: '1661, Lahore', past: 'Passed away', died: '1708, Nanded', age: 'About 47', from: EOS },
  { id: 'dharam-singh', n: 'Bhai Dharam Singh', pa: 'ਭਾਈ ਧਰਮ ਸਿੰਘ', arm: 'kharag', fam: 'panj', role: 'Undefeated', rec: 3,
    did: 'He left home at thirty in search of a teacher and was one of the five of 1699. He left Chamkaur with the Guru and stayed with him to the end, at Nanded.',
    parents: 'Bhai Sant Ram and Mai Sabho', line: 'A farming family', born: '1666, Hastinapur', past: 'Passed away', died: '1708, Nanded', age: 'About 42', from: EOS },
  { id: 'man-singh', n: 'Bhai Man Singh', pa: 'ਭਾਈ ਮਾਨ ਸਿੰਘ', arm: 'neza', fam: 'mani', role: 'Undefeated', rec: 3,
    did: 'The Guru’s standard-bearer. He never left the Guru’s side after Chamkaur, until he attained martyrdom in a skirmish on the way south. The Nihangs trace their order to him.',
    parents: 'Bhai Mai Das and Mata Madhri Bai', line: 'Parmar Rajputs of Alipur, Multan. Bhai Ballu, his grandfather, attained martyrdom at Amritsar in 1634', kin: 'Brother of Bhai Mani Singh and [[dan-singh|Bhai Dan Singh]]; uncle of [[anik-singh|Bhai Anik Singh]], [[ajab-singh|Bhai Ajab Singh]] and [[ajaib-singh|Bhai Ajaib Singh]]', born: 'Of Alipur, Multan', died: '1708, near Chittor', from: EOS }
],


/* books and references: [title, address, the full entry and what it is used for] */
sources: [
  ['Zafarnama, by Guru Gobind Singh Ji', 'https://www.sikhiwiki.org/index.php/Full_Zafarnama', 'The Guru’s letter to Aurangzeb, in Persian verse, kept in the Dasam Granth. Verses 19 to 45 are about this battle. The text is that of *Das Granthi* (SGPC, Amritsar, 2014), taken from the open [Shabad OS database](https://github.com/shabados/database) (MIT licence). The English was made for this page, close to the words, and checked against Dr. Surinder Singh Kohli, *Sri Dasam Granth Sahib* (Sikh National Heritage Trust, 2003), Dr. Rattan Singh Jaggi, *Sri Dasam Granth* (Gobind Sadan, New Delhi, 2007), and the translation at this link.'],
  ['Shastar Naam Mala, by Guru Gobind Singh Ji', 'https://www.thesikhencyclopedia.com/sastra-nam-mala-puran', 'The Garland of the Names of Weapons, in the Dasam Granth. All 49 weapons in the flowers are named in its verses 1 to 76, and their meanings mostly follow Dr. Rattan Singh Jaggi’s commentary. The text is again that of *Das Granthi*, from the same database.'],
  ['Zafarnamah, sung by Satinder Sartaaj', 'https://www.youtube.com/watch?v=dSzFLZwEwF4&list=RDdSzFLZwEwF4&start_radio=1', 'The letter in its original Persian: the official video on YouTube, released in April 2020. It is linked here and not embedded; all rights belong to its makers.'],
  ['The Encyclopaedia of Sikhism', 'https://www.thesikhencyclopedia.com/chamkaur-sahib/', 'Harbans Singh, editor-in-chief. Four volumes, Punjabi University, Patiala, from 1992. The backbone of this page: the articles on Chamkaur Sahib, on both sons and on most of the men with a story. Where books differ, this page follows it. Read online, at this link, at [eos.learnpunjabi.org](https://eos.learnpunjabi.org/) and in the copies on SikhiWiki.'],
  ['The roll of 42 names', 'https://www.sikhiwiki.org/index.php/Second_battle_of_Chamkaur_Sahib', 'SikhiWiki, “Second battle of Chamkaur Sahib”. It lists four books, without saying which name comes from which: Dalip Singh, *Life of Sri Guru Gobind Singh Ji* (B. Chattar Singh Jiwan Singh, Amritsar); Kuir Singh, *Gurbilas Patshahi 10* (Patiala, 1968); Kesar Singh Chhibbar, *Bansavalinama Dasan Patshahian Ka* (Chandigarh, 1972); Giani Gian Singh, *Sri Guru Panth Prakash* (Patiala, 1970). The first six to go out come from there too.'],
  ['Ahkam-i-Alamgiri', 'https://www.sikhiwiki.org/index.php/Sahibzada_Ajit_Singh', 'Letters of Inayatullah Khan, secretary to Aurangzeb. The lines on Chamkaur are quoted in the Encyclopaedia’s article on Ajit Singh. Full translation in J. S. Grewal and Irfan Habib, *Sikh History from Persian Sources: Translations of Major Texts* (Tulika, 2001), pages 97 and 98.'],
  ['Suraj Prakash, by Santokh Singh', '', '*Sri Gur Pratap Suraj Granth*, the great verse chronicle finished in 1843, nearly 140 years after the battle (Amritsar edition, 1926 to 1937). Its scenes are set apart here as later tellings. Known through the video listed here and through the Encyclopaedia.'],
  ['Guru kian Sakhian and the Bhatt Vahis', 'https://www.sikhiwiki.org/index.php/GURU_KIAN_SAKHIAN', 'The registers of the family bards, and the book that one of them, Svarup Singh Kaushish, finished in 1790 (edited by Piara Singh Padam and Giani Garja Singh, Patiala, 1986). They give many of the family ties here. Some historians doubt them. Quoted through the Encyclopaedia.'],
  ['Gur Ratan Mal, or Sau Sakhi', '', 'A book of a hundred stories (edited by Gurbachan Singh Nayyar, Patiala, 1985), for Bhai Dhian Singh and Bhai Anand Singh. Quoted through the Encyclopaedia.'],
  ['Mahan Kosh, by Bhai Kahn Singh Nabha', 'https://en.wikipedia.org/wiki/Mahan_Kosh', 'The great Sikh encyclopaedia of 1930, in which the two old photographs were printed.'],
  ['Pal Singh Purewal on the date', 'https://www.purewal.biz/chamkaur.pdf', '“Shaheedi Dates of Sahibzadas”, for the calendar. 8 Poh was 7 December in the calendar of the time, and is now kept on 21 December.'],
  ['The martyrs of Alamgir', 'https://www.sikhnet.com/news/guru-gobind-singh%E2%80%99s-devoted-sikhs-bhai-nigahiya-singh-grewal-and-other-martyrs-alamgir', '“Guru Gobind Singh’s devoted Sikhs: Bhai Nigahiya Singh Grewal and other martyrs of Alamgir”, on SikhNet, which cites the list of the gurdwara committee (SGPC). For Bhai Sardul Singh, Bhai Sher Singh and Bhai Sukha Singh.'],
  ['Battle of Chamkaur, on Wikipedia', 'https://en.wikipedia.org/wiki/Battle_of_Chamkaur', 'In [English](https://en.wikipedia.org/wiki/Battle_of_Chamkaur) and in [Punjabi](https://pa.wikipedia.org/wiki/ਚਮਕੌਰ_ਦੀ_ਲੜਾਈ), with the articles on the Panj Piare, Bhai Jiwan Singh, Bhai Sangat Singh and Bhai Mani Singh. Its text is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).'],
  ['Two more articles on SikhiWiki', '', '[Bhai Jiwan Singh](https://www.sikhiwiki.org/index.php/Bhai_Jiwan_Singh), for what the Ranghreta Sikhs remember of him and of his family, and [Bibi Sharan Kaur Pabla](https://www.sikhiwiki.org/index.php/Bibi_Sharan_Kaur_Pabla), for the cremation.'],
  ['ਚਮਕੌਰ ਦੀ ਜੰਗ, a video by Tavarikh', '', 'An animated retelling of the day in ten stages, on TikTok (@tavarikh), marked as AI-generated. It follows the *Zafarnama* and the *Suraj Prakash*, and gave this timeline its first outline. Nothing from it is shown here.']
],
/* every picture on the page: [what, who made it and where it comes from, its licence] */
creditsIntro: 'The two old photographs come through Wikimedia Commons, which marks them as [public domain](https://creativecommons.org/publicdomain/mark/1.0/).',
credits: [
  ['The photograph that opens this page', 'A print of *Baba Jujhar Singh*, a painting by [Kanwar Singh](https://artofpunjab.com/products/baba-jujhar-singh-sikh-art-print). Photograph by the author.', 'Painting © Kanwar Singh, Art of Punjab Incorporated. All rights reserved. Photograph © Karamjot Singh.'],
  ['The four paintings', '*The Siege of Chamkaur*, *The Khalsa Charge*, *Baba Jujhar Singh* and *Mittar Pyare Nu*, by Kanwar Singh, on [artofpunjab.com](https://artofpunjab.com/collections/shop).', '© Kanwar Singh, Art of Punjab Incorporated. All rights reserved. Linked, not reproduced.'],
  ['Garhi Sahib, 1920s', 'Photograph printed in the *Mahan Kosh* of Bhai Kahn Singh Nabha, 1930. File: [Garhi Sahib](https://commons.wikimedia.org/wiki/File:Historical_photograph_of_Chamkaur_Sahib.jpg).', 'Public domain'],
  ['Qatalgarh Sahib, before 1930', 'Photograph in the second volume of the same book, engraved and printed by F. W. & Co., Lahore. File: [Qatalgarh Sahib](https://commons.wikimedia.org/wiki/File:Photograph_of_Gurdwara_Katalgarh_Sahib_in_Chamkaur,_as_published_in_the_Mahan_Kosh_%281930%29.jpg).', 'Public domain'],
  ['The flowers, the weapons, the plan and the stitching', 'Drawn for this page.', '© Karamjot Singh'],
  ['The lettering', 'Anek Gurmukhi by Ek Type and Tiro Gurmukhi by Tiro Typeworks, through Google Fonts.', '[SIL Open Font License 1.1](https://openfontlicense.org/)']
],
whence: 'On the plan, the posts of the first night, the five at nightfall and the two in the morning are recorded. The numbers in between are not; it shows only that they grew fewer.',
fine: 'Where a card says “Of Alipur”, that was the man’s home; where he was born is not recorded. This page was put together from reference works, not from manuscripts. It retells them in its own words and quotes the older books through them. Purewal’s article, the SikhNet page and a few of the Encyclopaedia’s shorter entries were read only in extracts. If you know a name, a village or a date that is missing, please send it in with [[correct|Correct a fact]], at the foot of the page.',

quote: '“Sri Guru Gobind Singh Ji embodies divine courage where evil trembles & truth stands victorious.”',
last: 'The Guru who could obliterate empires as easily as one pulls out a weed fought this battle to leave the rest of us an example: never turn from the path of truth, at all costs!'
};
})();
