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
     rec       how much is recorded: 3 well, 2 partly, 1 the name only
     roll      his number on SikhiWiki's roll of 42, if he is on it
     from      where the card comes from
     img       { src, alt, credit } a face cut from a painting, if one may be used
   day[]       the hours: when, t (title), p, later (only in later tellings),
               from (sources), tally (who is in the house)
   In texts: [[id|a link to a card]], [words](https://…), *italics*.

   Dates are Julian, as in the Encyclopaedia of Sikhism. 7 December 1705 is
   8 Poh, and 18 December in the Gregorian calendar of today.
   ═══════════════════════════════════════════════════════════════════════ */
window.CHAMKAUR = (() => {
const EOS = 'Encyclopaedia of Sikhism', FELL = '7 December 1705, Chamkaur';
const NAME_ONLY = 'His name is on the roll of the fallen. No source used for this page says more about him.';
const ALIPUR = 'Parmar Rajputs of Alipur, Multan. Ballu, his great-grandfather, fell at Amritsar in 1634';
return {

summary: [
  'Guru Gobind Singh was the tenth Guru, the teacher, of the Sikhs. In December 1705, after a long siege, he left his town of Anandpur on a sworn promise of safe passage. The promise was broken the same night. At the flooded river Sarsa his people were cut apart, and he lost sight of his mother and his two youngest sons.',
  'With his two elder sons and about forty Sikhs he reached the village of Chamkaur after dark and took shelter in a mud-walled house. At sunrise it was surrounded. The Sikhs held the walls with arrows and muskets. When the arrows and the powder were gone they went into the open, a few at a time, to fight hand to hand. The Guru’s sons, Ajit Singh, eighteen, and Jujhar Singh, fourteen, each led a party out and fell.',
  'At nightfall five Sikhs were left. They told their Guru to go, and he did as they asked. That night he walked out past the besiegers. The army had come for him, and it did not have him. The letter he then wrote to the emperor is called the *Zafarnama*, the Letter of Victory.'
],
glance: [
  ['When', '8 Poh: 7 December 1705 in the calendar of the time. Much of Sikh tradition [[year|says 1704]].'],
  ['Where', 'Chamkaur, now Chamkaur Sahib, in the Rupnagar district of Punjab'],
  ['Inside', 'Guru Gobind Singh, his two elder sons and about forty Sikhs'],
  ['Outside', 'The army of Wazir Khan, governor of Sirhind, and its allies. Its size is [[army|disputed]].'],
  ['Fell', 'Both elder sons, and all the Sikhs but three'],
  ['Came out', 'The Guru, with [[daya-singh|Daya Singh]], [[dharam-singh|Dharam Singh]] and [[man-singh|Man Singh]]']
],

/* the Guru's own words: the Persian is written in Gurmukhi, as in the Dasam Granth */
verse: {
  orig: 'ਗੁਰਸਨਹ ਚਿ ਕਾਰੇ ਕੁਨਦ ਚਿਹਲ ਨਰ ॥ ਕਿ ਦਹ ਲਕ ਬਰਾਯਦ ਬਰੋ ਬੇਖ਼ਬਰ ॥੧੯॥',
  en: '“What can forty hungry men do, when ten lakh fall on them without warning?”',
  from: 'Guru Gobind Singh to the emperor Aurangzeb, *Zafarnama*, verse 19. Ten lakh is a million.'
},
tulip: {
  orig: 'ਬਸੇ ਬਾਰ ਬਾਰੀਦ ਤੀਰੋ ਤੁਫ਼ੰਗ ॥ ਜ਼ਿਮੀ ਗਸ਼ਤ ਹਮ ਚੂੰ ਗੁਲੇ ਲਾਲਹ ਰੰਗ ॥੩੭॥',
  en: '“So many arrows and bullets rained down that the ground turned the colour of the red tulip.”',
  from: '*Zafarnama*, verse 37, on this battlefield. Below it, one tulip for each of the 42 names on the roll.'
},

dayIntro: 'No one wrote down the time, so these are the hours the sources give. On the plan every marigold is one of the forty, the two roses are the Guru’s sons, and the white lotus is the Guru. A gold bar marks what only later tellings say.',
day: [
  { when: '6 December, late evening', t: 'They reach Chamkaur',
    p: ['Anandpur was a night behind them. About fifty Sikhs had crossed the Sarsa with the Guru and his two elder sons, and a troop from Ropar had cut them down further on the road. They stopped in a garden outside the village.',
      'The garden belonged to the landlord, Rai Jagat Singh, who was afraid to let them into his house. His younger brother Rup Chand, who owned a share of it, opened the door.'],
    later: 'Other chronicles name the owners as Budhi Chand and Gharibu.',
    from: EOS + ', which gives the other owners’ names as well. Gurdwara Damdama Sahib marks the garden.', tally: ['In the garden: the Guru, two sons, about forty Sikhs'] },
  { when: 'The night of 6 December', t: 'Eight to a wall',
    p: ['The house had two storeys, a high wall around it and a single gate, on the north. The Guru gave each of the four sides to eight Sikhs and put two brothers, [[madan-singh|Madan Singh]] and [[kotha-singh|Kotha Singh]], at the gate. He took the upper floor himself, with his sons.'],
    from: EOS + '. Gurdwara Garhi Sahib stands on the place.', tally: ['In the house: the Guru, two sons, about forty Sikhs'] },
  { when: '7 December, sunrise', t: 'The ring closes',
    p: ['The pursuers had been joined by troops from Ropar, Sirhind and Malerkotla. They closed round the house, and at sunrise the battle began. A letter from the emperor’s own secretary speaks of seven hundred horsemen sent with artillery.'],
    later: 'The *Suraj Prakash*, a verse chronicle finished in 1843, sets four armies on the four sides: Lahore, Sirhind, Delhi and the hill rajas, with orders to kill the Sikhs and take the Guru alive.',
    from: EOS + '; *Ahkam-i-Alamgiri*. The four armies: *Suraj Prakash*, through the video.', tally: ['In the house: the Guru, two sons, about forty Sikhs'] },
  { when: 'The morning', t: 'The wall holds',
    p: ['“Whoever came out from behind the wall took one arrow and was drowned in blood,” the Guru wrote. Nahar Khan came out to fight and was struck down at once. Another officer, “that Khwaja”, stayed in the shadow of the wall. “Had I seen his face, I would have spared him an arrow too.”',
      'Every attempt to storm the house was thrown back.'],
    later: 'The *Suraj Prakash* adds a second officer, Ghairat Khan, killed by a second arrow.',
    from: '*Zafarnama*, verses 26 to 35; ' + EOS + '. Ghairat Khan: *Suraj Prakash*, through the video.', tally: ['In the house: the Guru, two sons, about forty Sikhs'] },
  { when: 'Through the day', t: 'Out of the gate, five at a time',
    p: ['When the arrows and the powder were gone, the Sikhs went out in small parties to fight with sword and spear. None came back. Three of those who fell, [[muhkam-singh|Muhkam Singh]], [[himmat-singh|Himmat Singh]] and [[sahib-singh|Sahib Singh]], were among the five with whom the Guru had founded the Khalsa, the brotherhood of initiated Sikhs, in 1699.',
      'The brothers at the gate fired until they had nothing left to fire. Then they asked leave, drew their swords and died just outside it.'],
    later: 'A modern telling names the first six to go: Mohar, Kirat, Anand, Lal, Kesar and Amolak Singh.',
    from: EOS + '. The first six: SikhiWiki.', tally: ['In the house: fewer every hour', 'No source counts them'] },
  { when: 'Later in the day', t: 'Ajit Singh goes out',
    p: ['The Guru’s eldest son, [[ajit-singh|Ajit Singh]], led one of the parties. [[alam-singh|Alam Singh Nachna]], the Dancer, went with him. He was eighteen, and fell in the thick of the fighting.'],
    later: 'The *Suraj Prakash* follows his weapons: when the arrows were gone the spear, when the spear broke the sword, when the sword broke the dagger.',
    from: EOS + '. His weapons: *Suraj Prakash*, through the video. Gurdwara Qatalgarh Sahib marks the ground.', tally: ['In the house: fewer still', 'No source counts them'] },
  { when: 'Towards the end of the day', t: 'Jujhar Singh goes out',
    p: ['[[jujhar-singh|Jujhar Singh]] was fourteen. He had been on the walls since morning. He led the last party out and fell near the place where he had seen his brother fall.'],
    from: EOS + '.', tally: ['In the house: a handful', 'No source counts them'] },
  { when: 'Nightfall', t: 'Five are left',
    p: ['“The lamp of the world put on its veil,” the Guru wrote, “and the king of the night came out in all his splendour.” Five Sikhs were still beside him. They asked him to go, so that he could gather the Khalsa again. In 1699 he had initiated the first five, and had then knelt to be initiated by them. Now he did what five Sikhs asked.'],
    later: 'One modern account counts eleven still alive, not five. The *Suraj Prakash* tells of a single arrow at dusk that felled ten thousand.',
    from: '*Zafarnama*, verse 42; ' + EOS + '. The eleven: Dalip Singh, through SikhiWiki. The arrow at dusk: *Suraj Prakash*, through the video.', tally: ['In the house: the Guru and five Sikhs'] },
  { when: 'The night of 7 December', t: 'He claps, and walks out',
    p: ['He gave his dress, turban and plume to [[sangat-singh|Sangat Singh]], who looked like him. [[daya-singh|Daya Singh]], [[dharam-singh|Dharam Singh]] and [[man-singh|Man Singh]] left with him, each a different way, to meet again under the same stars.',
      'He would not go like a thief. On a mound outside he clapped his hands and called: “Here goes the Pir of Hind!” The others shouted from where they were, and the besiegers did not know which way to turn. “Not a hair was bent, nor my body hurt,” he wrote.'],
    later: 'In the *Suraj Prakash* two arrows put out two torches, and in the dark the army fights itself.',
    from: EOS + '; *Zafarnama*, verse 44. The two torches: *Suraj Prakash*, through the video. Gurdwara Tari Sahib marks the mound; *tari* means a clap.', tally: ['In the house: two Sikhs'] },
  { when: '8 December, morning', t: 'An empty house',
    p: ['The troops broke in and found two men, [[sangat-singh|Sangat Singh]] and [[sant-singh|Sant Singh]], who would not give in and fought until they were killed. For a moment the attackers thought they had the Guru.',
      'He was on the road to Machhivara, where the three found him again. Tradition remembers a woman of a nearby village, Sharan Kaur, also called Harsharan Kaur, who came at night to cremate the dead and was killed for it.'],
    from: EOS + '; local tradition, through SikhiWiki, for Sharan Kaur.', tally: ['In the house: nobody'] }
],

/* Kanwar Singh's paintings are his: they are linked at their own pages, never copied here.
   [key, title, what it shows, address, the flower on the frame: a family, or guru for the lotus of the plan, the hour it belongs to, its name there] */
artIntro: 'The Canadian Sikh artist [Kanwar Singh](https://artofpunjab.com/pages/sikh-artist-kanwar-singh), who works as Art of Punjab, has painted this battle several times. A print of one of his paintings opens this page. The paintings are his, so his picture files are not copied here: each empty frame opens one of them on his own site.',
/* the photograph that opens the page and fades as the reader scrolls */
veil: { by: 'Painting: Baba Jujhar Singh, by Kanwar Singh', art: 'jujhar' },
art: [
  ['siege', 'Guru Gobind Singh: The Siege of Chamkaur', 'The Guru on a rise outside, barefoot, his sword drawn, the fires of the battle behind him.', 'https://artofpunjab.com/products/guru-gobind-singh-ji-the-siege-of-chamkaur-sikh-art', 'guru', 8, 'The Guru leaving Chamkaur'],
  ['ajit', 'Baba Ajit Singh: The Khalsa Charge', 'His eldest son at the head of a charge, sword raised.', 'https://artofpunjab.com/products/baba-ajit-singh-sikh-art-print', 'sons', 5, 'Ajit Singh’s charge'],
  ['jujhar', 'Baba Jujhar Singh', 'The younger brother leaps out over the wall. The light behind him takes the shape of a kirpan, the Sikh sword.', 'https://artofpunjab.com/products/baba-jujhar-singh-sikh-art-print', 'sons', 6, 'Jujhar Singh riding out'],
  ['mittar', 'Mittar Pyare Nu', 'After the battle: the Guru alone in the forest of Machhivara, his head on a stone, his sword in his hand.', 'https://artofpunjab.com/products/mittar-pyare-nu-sikh-art-print', 'guru', 9, 'The Guru in the forest of Machhivara']
],
artist: ['https://artofpunjab.com/collections/shop', 'All his Sikh history paintings'],
/* the place itself, before it was rebuilt: [picture, width, height, what it is, caption] */
photos: [
  ['img/garhi-sahib.webp', 900, 1064, 'A white domed shrine behind a high dark wall, with a tall flagpole', 'Garhi Sahib in the 1920s, the shrine that Maharaja Karam Singh of Patiala built where the house had stood. It has since been pulled down and replaced.'],
  ['img/qatalgarh-sahib.webp', 722, 966, 'A white shrine with many small minarets and a curved flight of steps', 'Qatalgarh Sahib before 1930, where the fighting hand to hand was thickest. It dated from 1831 and was replaced in the 1960s.']
],
photosFrom: 'Both were printed in the *Mahan Kosh* of Bhai Kahn Singh Nabha in 1930 and are in the public domain. Every picture on this page is listed, with its maker and its licence, under [[licences|Pictures and licences]].',

menIntro: ['No roll was written on the day. The names were gathered later from several books, and the lists do not agree. These cards follow the 42 names on SikhiWiki’s roll, add three men whom other sources place here, and end with the three who came out alive.',
  'Men of one family, or one brotherhood, carry the same flower. The small flower at the foot of a card shows how much is recorded about him: open, half open, or still a bud when only the name is known.'],
record: { 3: 'Well recorded', 2: 'Partly recorded', 1: 'Name only' },

families: {
  sons: { name: 'The Guru’s sons', kind: 'gulab', pal: ['#C2185B', '#F7B500', '#2E7D4F'] },
  panj: { name: 'Panj Piare, the first five', kind: 'genda', pal: ['#F7A600', '#F26A1B', '#B3122F'] },
  mukte: { name: 'Panj Mukte, the next five', kind: 'sarson', pal: ['#F9C22E', '#E8890C', '#2E7D4F'] },
  gate: { name: 'Brothers at the gate', kind: 'kapah', pal: ['#EBCB5B', '#A81E6C', '#2E7D4F'] },
  alam: { name: 'Alam Singh’s family', kind: 'kesu', pal: ['#E8500C', '#F7B500', '#9E1B32'] },
  mani: { name: 'Bhai Mani Singh’s family', kind: 'anar', pal: ['#D92B2B', '#F7B500', '#2E7D4F'] },
  dutt: { name: 'The Dutts of Kashmir', kind: 'kesar', pal: ['#6A46C8', '#8C6FDB', '#E03131'] },
  alamgir: { name: 'Men of Alamgir', kind: 'surajmukhi', pal: ['#F2B01E', '#D9480F', '#7A1F1F'] },
  last: { name: 'The last two', kind: 'kanval', pal: ['#D6246E', '#EE9DBE', '#F7A600'] },
  alone: { name: 'Others remembered', kind: 'tara', pal: ['#1D6FC4', '#F7A600', '#B3122F'] },
  names: { name: 'Known by name', kind: 'chameli', pal: ['#E0CD9C', '#F7A600', '#3B8A5A'] }
},

men: [
  /* ── the Guru's sons ── */
  { id: 'ajit-singh', n: 'Sahibzada Ajit Singh', pa: 'ਸਾਹਿਬਜ਼ਾਦਾ ਅਜੀਤ ਸਿੰਘ', ini: 'ਅ', fam: 'sons', role: 'The Guru’s eldest son', rec: 3, roll: 1,
    did: 'At twelve he rode out with a hundred Sikhs to recover what robbers had taken from pilgrims. At Chamkaur he led one of the parties out of the gate and fell in the thick of the fighting.',
    parents: 'Guru Gobind Singh and Mata Sundari', line: 'Grandson of Guru Tegh Bahadur and Mata Gujri', kin: 'Elder brother of [[jujhar-singh|Jujhar Singh]], Zorawar Singh and Fateh Singh',
    born: '26 January 1687, Paonta', died: FELL, age: '18', from: EOS + '. Some calendars give his birthday as 11 February.',
    img: { src: 'img/ajit-singh.webp', alt: 'Ajit Singh in a nineteenth-century mural', credit: 'Mural, Hazur Sahib, 19th c.' } },
  { id: 'jujhar-singh', n: 'Sahibzada Jujhar Singh', pa: 'ਸਾਹਿਬਜ਼ਾਦਾ ਜੁਝਾਰ ਸਿੰਘ', ini: 'ਜ', fam: 'sons', role: 'The Guru’s second son', rec: 3, roll: 2,
    did: 'He took the rites of the Khalsa at eight. He fought on the walls all day, then led the last party out and fell near his brother.',
    parents: 'Guru Gobind Singh and Mata Jito', line: 'Grandson of Guru Tegh Bahadur and Mata Gujri', kin: 'Brother of [[ajit-singh|Ajit Singh]], Zorawar Singh and Fateh Singh',
    born: '14 March 1691, Anandpur', died: FELL, age: '14', from: EOS,
    img: { src: 'img/jujhar-singh.webp', alt: 'Jujhar Singh in a nineteenth-century mural', credit: 'Mural, Hazur Sahib, 19th c.' } },

  /* ── three of the Panj Piare ── */
  { id: 'himmat-singh', n: 'Bhai Himmat Singh', pa: 'ਭਾਈ ਹਿੰਮਤ ਸਿੰਘ', ini: 'ਹ', fam: 'panj', role: 'Panj Piare', rec: 3, roll: 3,
    did: 'He came to Anandpur at seventeen to serve the Guru. On Baisakhi 1699 he was one of the five who offered their heads, and he fought in the battles round the town.',
    parents: 'Gulzari and Dhanno', line: 'A family of water-carriers (Jhivar)', born: '1661, Jagannath Puri, Odisha', died: FELL, age: 'About 44', from: EOS + '; parents from Wikipedia and SikhiWiki',
    img: { src: 'img/himmat-singh.webp', alt: 'Himmat Singh in an old fresco', credit: 'Fresco, Kot Fateh Khan, Attock' } },
  { id: 'muhkam-singh', n: 'Bhai Muhkam Singh', pa: 'ਭਾਈ ਮੁਹਕਮ ਸਿੰਘ', ini: 'ਮ', fam: 'panj', role: 'Panj Piare', rec: 3, roll: 5,
    did: 'Also written Mohkam. He came to Anandpur about 1685 and was one of the five of 1699. One telling sends him out of the gate alone, another beside Ajit Singh.',
    parents: 'Tirath Chand and Devi Bai', line: 'A family of cloth-printers (Chhimba)', born: '1663, Dwarka, Gujarat', died: FELL, age: '42', from: EOS + '; mother from Wikipedia and SikhiWiki' },
  { id: 'sahib-singh', n: 'Bhai Sahib Singh', pa: 'ਭਾਈ ਸਾਹਿਬ ਸਿੰਘ', ini: 'ਸ', fam: 'panj', role: 'Panj Piare', rec: 3, roll: 4,
    did: 'The last of the five to stand up in 1699, and a marksman: at Anandpur he shot the Gujjar chief Jamatulla and wounded the raja of Hindur.',
    parents: 'Guru Narayana and Ankamma', line: 'A family of barbers (Nai)', born: '1663 or 1665, Bidar, Karnataka. The *Mahan Kosh* says Nangal Shahidan, near Hoshiarpur', died: FELL, age: '40 or 42', from: EOS + '; the other birthplace from Wikipedia' },

  /* ── the gate ── */
  { id: 'madan-singh', n: 'Bhai Madan Singh', pa: 'ਭਾਈ ਮਦਨ ਸਿੰਘ', ini: 'ਮ', fam: 'gate', role: 'Held the gate', rec: 2, roll: 26,
    did: 'He worked in the Guru’s stables and is said to have been a poet. With his brother he held the only gate until their ammunition was gone, then went out with a sword.',
    parents: 'Bhai Diala', line: 'A weaver’s family, taught by Guru Tegh Bahadur', kin: 'Brother of [[kotha-singh|Kotha Singh]]', born: 'Of Bhagrana, near Fatehgarh Sahib', died: '7 December 1705, just outside the gate', from: EOS + ', from the tradition of Bhagrana' },
  { id: 'kotha-singh', n: 'Bhai Kotha Singh', pa: 'ਭਾਈ ਕੋਠਾ ਸਿੰਘ', ini: 'ਕ', fam: 'gate', role: 'Held the gate', rec: 2, roll: 28,
    did: 'Also written Katha Singh. The two brothers joined the Khalsa together in 1699, stood guard together and died together.',
    parents: 'Bhai Diala', line: 'A weaver’s family, taught by Guru Tegh Bahadur', kin: 'Brother of [[madan-singh|Madan Singh]]', born: 'Of Bhagrana, near Fatehgarh Sahib', died: '7 December 1705, just outside the gate', from: EOS + ', from the tradition of Bhagrana' },

  /* ── Alam Singh's family ── */
  { id: 'alam-singh', n: 'Bhai Alam Singh Nachna', pa: 'ਭਾਈ ਆਲਮ ਸਿੰਘ ਨੱਚਣਾ', ini: 'ਆ', fam: 'alam', role: 'The Dancer', rec: 3, roll: 39,
    did: '*Nachna*, the dancer, for the way he moved in a fight. He was always at the Guru’s side, once killed a tiger alone, and commanded five hundred men at Anandpur. He went out with Ajit Singh.',
    parents: 'Bhai Durgu', line: 'Rajputs of Sialkot', kin: 'Brother of [[bir-singh|Bir Singh]]; father of [[mohar-singh|Mohar Singh]], [[amolak-singh|Amolak Singh]] and Baghar Singh', born: 'Of Duburji, Sialkot district', died: FELL, from: EOS },
  { id: 'bir-singh', n: 'Bhai Bir Singh', pa: 'ਭਾਈ ਬੀਰ ਸਿੰਘ', ini: 'ਬ', fam: 'alam', role: 'Alam Singh’s brother', rec: 2, roll: 40,
    did: 'On the roll he stands next to his brother and his two nephews. Four men of one family fell here on one day.',
    parents: 'Bhai Durgu, as his brother’s father', line: 'Rajputs of Sialkot', kin: 'Brother of [[alam-singh|Alam Singh Nachna]]; uncle of [[mohar-singh|Mohar Singh]] and [[amolak-singh|Amolak Singh]]', died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'mohar-singh', n: 'Bhai Mohar Singh', pa: 'ਭਾਈ ਮੋਹਰ ਸਿੰਘ', ini: 'ਮ', fam: 'alam', role: 'Alam Singh’s son', rec: 2, roll: 41,
    did: 'A soldier like his father. He is named in the first party of six to leave the gate.',
    parents: 'Bhai Alam Singh Nachna', line: 'Rajputs of Sialkot; grandson of Durgu', kin: 'Brother of [[amolak-singh|Amolak Singh]] and of Baghar Singh, beheaded at Lahore in 1740', died: FELL, from: EOS + ' (on Baghar Singh); SikhiWiki' },
  { id: 'amolak-singh', n: 'Bhai Amolak Singh', pa: 'ਭਾਈ ਅਮੋਲਕ ਸਿੰਘ', ini: 'ਅ', fam: 'alam', role: 'Alam Singh’s son', rec: 2, roll: 42,
    did: 'A soldier like his father. He is named with his brother in the first party of six to leave the gate.',
    parents: 'Bhai Alam Singh Nachna', line: 'Rajputs of Sialkot; grandson of Durgu', kin: 'Brother of [[mohar-singh|Mohar Singh]] and of Baghar Singh, beheaded at Lahore in 1740', died: FELL, from: EOS + ' (on Baghar Singh); SikhiWiki' },

  /* ── the family of Bhai Mani Singh, who was still called Mani Ram ── */
  { id: 'anik-singh', n: 'Bhai Anik Singh', pa: 'ਭਾਈ ਅਨਿਕ ਸਿੰਘ', ini: 'ਅ', fam: 'mani', role: 'Mani Singh’s son', rec: 3, roll: 35,
    did: 'Also written Anak. One of five brothers whom their father brought to the Guru on Baisakhi 1699. All five were dead within days of leaving Anandpur.',
    parents: 'Bhai Mani Singh (born Mani Ram). Which of his two wives was the mother, Sito Bai or Khemi Bai, is not said', line: ALIPUR, kin: 'Brother of [[ajab-singh|Ajab Singh]], [[ajaib-singh|Ajaib Singh]], Bachittar Singh and Udai Singh; nephew of [[dan-singh|Dan Singh]]', born: 'Of Alipur, Multan', died: FELL, from: EOS + '; *Guru kian Sakhian*' },
  { id: 'ajab-singh', n: 'Bhai Ajab Singh', pa: 'ਭਾਈ ਅਜਬ ਸਿੰਘ', ini: 'ਅ', fam: 'mani', role: 'Mani Singh’s son', rec: 3, roll: 36,
    did: 'He came to Anandpur with his father and four brothers, was initiated in 1699 and stayed in the Guru’s company until this day.',
    parents: 'Bhai Mani Singh (born Mani Ram). Which of his two wives was the mother, Sito Bai or Khemi Bai, is not said', line: ALIPUR, kin: 'Brother of [[anik-singh|Anik Singh]], [[ajaib-singh|Ajaib Singh]], Bachittar Singh and Udai Singh', born: 'Of Alipur, Multan', died: FELL, from: EOS },
  { id: 'ajaib-singh', n: 'Bhai Ajaib Singh', pa: 'ਭਾਈ ਅਜਾਇਬ ਸਿੰਘ', ini: 'ਅ', fam: 'mani', role: 'Mani Singh’s son', rec: 3, roll: 37,
    did: 'One of three brothers who fell here on one day. Udai Singh had died the day before at Shahi Tibbi; Bachittar Singh died of his wounds the day after.',
    parents: 'Bhai Mani Singh (born Mani Ram). Which of his two wives was the mother, Sito Bai or Khemi Bai, is not said', line: ALIPUR, kin: 'Brother of [[anik-singh|Anik Singh]], [[ajab-singh|Ajab Singh]], Bachittar Singh and Udai Singh', born: 'Of Alipur, Multan', died: FELL, from: EOS + '; the brothers’ dates from SikhiWiki' },
  { id: 'dan-singh', n: 'Bhai Dan Singh', pa: 'ਭਾਈ ਦਾਨ ਸਿੰਘ', ini: 'ਦ', fam: 'mani', role: 'Mani Singh’s brother', rec: 2, roll: 38,
    did: 'One of twelve brothers. He fell here with three of his nephews. The Dan Singh who led the Brars at Muktsar is another man.',
    parents: 'Mai Das and Madhri Bai', line: 'Parmar Rajputs of Alipur, Multan. Ballu, his grandfather, fell at Amritsar in 1634', kin: 'Brother of Bhai Mani Singh, of [[man-singh|Man Singh]] and of Dayala, who was killed at Delhi in 1675', died: FELL, from: 'SikhiWiki’s roll and family list' },

  /* ── the Dutts ── */
  { id: 'kirpa-singh', n: 'Bhai Kirpa Singh Dutt', pa: 'ਭਾਈ ਕਿਰਪਾ ਸਿੰਘ ਦੱਤ', ini: 'ਕ', fam: 'dutt', role: 'Scholar', rec: 3, roll: 7,
    did: 'As Pandit Kirpa Ram he led the Kashmiri Pandits who came to Guru Tegh Bahadur for help in May 1675. He is said to have taught the young Guru Gobind Singh. He joined the Khalsa in 1699.',
    parents: 'Bhai Aru Ram', line: 'Sarasvat Brahmans. Aru Ram was the son of Narain Das, the son of Brahm Das', kin: 'Elder brother of [[sanmukh-singh|Sanmukh Singh]]', born: 'Of Matan, Kashmir', died: FELL, from: EOS + '; forefathers from the Bhatt Vahis' },
  { id: 'sanmukh-singh', n: 'Bhai Sanmukh Singh', pa: 'ਭਾਈ ਸਨਮੁਖ ਸਿੰਘ', ini: 'ਸ', fam: 'dutt', role: 'Kirpa Singh’s brother', rec: 2, roll: 6,
    did: 'Born Sanmukh Ram Dutt. Like his elder brother he became a Khalsa, and like him he fell here.',
    parents: 'Bhai Aru Ram', line: 'Sarasvat Brahmans of Matan, Kashmir', kin: 'Younger brother of [[kirpa-singh|Kirpa Singh]]', died: FELL, from: 'SikhiWiki; Wikipedia' },

  /* ── the first five after the Five ── */
  { id: 'deva-singh', n: 'Bhai Deva Singh', pa: 'ਭਾਈ ਦੇਵਾ ਸਿੰਘ', ini: 'ਦ', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 9,
    did: 'One of the five who were initiated straight after the Panj Piare on Baisakhi 1699. The *Guru kian Sakhian* places his death at Chamkaur.',
    born: 'Of Bughiana, Lahore district, by a note in an old manuscript', died: FELL, from: EOS },
  { id: 'ram-singh', n: 'Bhai Ram Singh', pa: 'ਭਾਈ ਰਾਮ ਸਿੰਘ', ini: 'ਰ', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 11,
    did: 'One of the five initiated straight after the Panj Piare in 1699. One modern account has him alive in the house when night fell.',
    born: 'Of Bughiana, Lahore district, by a note in an old manuscript', died: FELL, from: EOS + '; SikhiWiki’s roll' },
  { id: 'tahil-singh', n: 'Bhai Tahil Singh', pa: 'ਭਾਈ ਟਹਿਲ ਸਿੰਘ', ini: 'ਟ', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 13,
    did: 'One of the five initiated straight after the Panj Piare in 1699. The roll counts him among the fallen of Chamkaur.',
    born: 'Of Dall-Van, Amritsar district, by a note in an old manuscript', died: FELL, from: EOS + '; SikhiWiki’s roll' },
  { id: 'ishar-singh', n: 'Bhai Ishar Singh', pa: 'ਭਾਈ ਈਸ਼ਰ ਸਿੰਘ', ini: 'ਈ', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 15,
    did: 'One of the five initiated straight after the Panj Piare in 1699. The *Guru kian Sakhian* places his death at Chamkaur.',
    born: 'Of Dall-Van, Amritsar district, by a note in an old manuscript', died: FELL, from: EOS },
  { id: 'fateh-singh', n: 'Bhai Fateh Singh', pa: 'ਭਾਈ ਫ਼ਤਹਿ ਸਿੰਘ', ini: 'ਫ', fam: 'mukte', role: 'Panj Mukte', rec: 2, roll: 16,
    did: 'One of the five initiated straight after the Panj Piare in 1699. He is not the Guru’s youngest son, who had the same name.',
    born: 'Of Khurdpur Mangat, perhaps in Lahore district, by a note in an old manuscript', died: FELL, from: EOS + '; SikhiWiki’s roll' },

  /* ── others with a story ── */
  { id: 'nanu-singh', n: 'Bhai Nanu Singh Dilwali', pa: 'ਭਾਈ ਨਾਨੂ ਸਿੰਘ ਦਿਲਵਾਲੀ', ini: 'ਨ', fam: 'alone', role: 'From Delhi', rec: 3, roll: 8,
    did: 'In 1675 he helped to carry the severed head of Guru Tegh Bahadur from Chandni Chowk to Anandpur. Thirty years later he died beside that Guru’s son, Guru Gobind Singh.',
    parents: 'Bagha', line: 'A family of cloth-printers (Chhimba)', kin: 'Father of Gharbara Singh, killed at Agamgarh in 1700, and of Darbara Singh', born: 'Of Dilwali Mohalla, Delhi', died: FELL, from: 'Bhatt Vahis, in the ' + EOS },
  { id: 'jiwan-singh', n: 'Bhai Jiwan Singh', pa: 'ਭਾਈ ਜੀਵਨ ਸਿੰਘ', ini: 'ਜ', fam: 'alone', role: 'Bhai Jaita', rec: 3,
    did: 'As Bhai Jaita he brought Guru Tegh Bahadur’s head from Delhi in 1675, and the young Guru called his people “the Guru’s own sons”. He trained Ajit Singh and Jujhar Singh. [[jiwan|Where he fell]] is disputed.',
    parents: 'Sada Chand (or Sada Nand) and Kanno (or Premo)', line: 'Ranghreta Sikhs, back to Kalyana of Kathu Nangal', kin: 'Husband of Raj Kaur; father of four sons', born: '30 November 1649. Another account says 1661, Patna', died: '7 December 1705, Chamkaur, or a day earlier at the Sarsa', age: '56, or about 43', from: EOS + '; Wikipedia',
    img: { src: 'img/jiwan-singh.webp', alt: 'Bhai Jaita in an old fresco', credit: 'Fresco, Sis Ganj, Anandpur' } },
  { id: 'lal-singh', n: 'Bhai Lal Singh', pa: 'ਭਾਈ ਲਾਲ ਸਿੰਘ', ini: 'ਲ', fam: 'alone', role: 'Once a proud pandit', rec: 2, roll: 18,
    did: 'By tradition he was Lal Chand, the pandit who in 1664 mocked the child Guru Har Krishan, heard a water-carrier explain the Gita at the Guru’s touch, and became a Sikh. He is named in the first party of six.',
    line: 'Gaur Brahmans', born: 'Of Panjokhara, near Ambala', died: FELL, from: 'SikhiWiki; Wikipedia' },
  { id: 'anand-singh', n: 'Bhai Anand Singh', pa: 'ਭਾਈ ਅਨੰਦ ਸਿੰਘ', ini: 'ਅ', fam: 'alone', role: 'The bridegroom', rec: 2, roll: 29,
    did: 'Also called Nand Singh. Newly married and still in his teens, he went to Anandpur and stayed. His parents came to complain, and the Guru taught him with two parables to be a husband as well as a soldier.',
    kin: 'Married; his parents are mentioned but not named', died: FELL, from: EOS + ', from the *Suraj Prakash* and *Gur Ratan Mal*' },
  { id: 'kirat-singh', n: 'Bhai Kirat Singh', pa: 'ਭਾਈ ਕੀਰਤ ਸਿੰਘ', ini: 'ਕ', fam: 'alone', role: 'Second generation', rec: 2, roll: 20,
    did: 'Called Kirtia before his initiation. His father had served Guru Tegh Bahadur; he joined Guru Gobind Singh as a young man. He is named in the first party of six.',
    parents: 'Bhai Gurdas', died: FELL, from: EOS },
  { id: 'dhian-singh', n: 'Bhai Dhian Singh', pa: 'ਭਾਈ ਧਿਆਨ ਸਿੰਘ', ini: 'ਧ', fam: 'alone', role: 'A neighbour', rec: 2,
    did: 'He lived close by, at Majri. A story tells how he bought the Guru’s blessing from a merchant’s son for 605 rupees, because the young man thought it a poor return on 600.',
    born: 'Of Majri, near Chamkaur', died: FELL, from: EOS + ', from *Gur Ratan Mal*' },
  { id: 'khazan-singh', n: 'Bhai Khazan Singh', pa: 'ਭਾਈ ਖਜ਼ਾਨ ਸਿੰਘ', ini: 'ਖ', fam: 'alone', role: 'On the roll', rec: 2, roll: 17,
    did: 'His name is on the roll of the fallen. The Ranghreta tradition remembers him as Jiwan Singh’s father-in-law.',
    kin: 'Father-in-law of [[jiwan-singh|Jiwan Singh]], by that tradition', died: FELL, from: 'SikhiWiki' },

  /* ── Alamgir ── */
  { id: 'sardul-singh', n: 'Bhai Sardul Singh', pa: 'ਭਾਈ ਸਰਦੂਲ ਸਿੰਘ', ini: 'ਸ', fam: 'alamgir', role: 'From Alamgir', rec: 2,
    did: 'He is on the gurdwara committee’s list of the fallen, though not on SikhiWiki’s roll. The rest of his family is said to have been killed by the Mughal army.',
    parents: 'Bhai Nigahia Singh', line: 'Grewal Jatts of Alamgir; grandson of Lakhmir Singh', kin: 'Elder brother of Bagha Singh and Bhaga Singh', born: 'Of Alamgir, near Ludhiana', died: FELL, from: 'SikhNet, citing the gurdwara committee (SGPC)' },
  { id: 'sher-singh', n: 'Bhai Sher Singh', pa: 'ਭਾਈ ਸ਼ੇਰ ਸਿੰਘ', ini: 'ਸ਼', fam: 'alamgir', role: 'From Alamgir', rec: 2, roll: 32,
    did: 'The village of Alamgir remembers him as one of three Grewals who fell here, and built memorials to them at home.',
    line: 'Grewal Jatts of Alamgir', born: 'Of Alamgir, near Ludhiana', died: FELL, from: 'SikhNet, citing the gurdwara committee (SGPC)' },
  { id: 'sukha-singh', n: 'Bhai Sukha Singh', pa: 'ਭਾਈ ਸੁੱਖਾ ਸਿੰਘ', ini: 'ਸ', fam: 'alamgir', role: 'Claimed twice', rec: 2, roll: 25,
    did: 'Two traditions claim him. To Alamgir he is one of its three Grewals. To the Ranghreta Sikhs he is a son of Jiwan Singh.',
    parents: '[[jiwan-singh|Jiwan Singh]] and Raj Kaur, by the second tradition', line: 'Grewal Jatts of Alamgir, by the first', born: 'Of Alamgir, by the first', died: FELL, from: 'SikhNet; SikhiWiki' },

  /* ── the last two ── */
  { id: 'sangat-singh', n: 'Bhai Sangat Singh', pa: 'ਭਾਈ ਸੰਗਤ ਸਿੰਘ', ini: 'ਸ', fam: 'last', role: 'Wore the plume', rec: 2, roll: 33,
    did: 'He looked like the Guru, put on his dress and plume, and stayed behind so that he could leave. In the morning he fought until he was killed, and at first the army took him for the Guru.',
    parents: 'Bhai Rania and Bibi Amaro, by one account', line: 'The old poets call him Bangesar; several communities claim him', kin: 'Another tradition makes him [[jiwan-singh|Jiwan Singh]]’s younger brother', born: '1650, Katta Sabaur near Nurpur Bedi; or 1666, Patna', died: '8 December 1705, in the house', age: '55 or 38', from: EOS + '; his birth from Wikipedia and SikhiWiki' },
  { id: 'sant-singh', n: 'Bhai Sant Singh', pa: 'ਭਾਈ ਸੰਤ ਸਿੰਘ', ini: 'ਸ', fam: 'last', role: 'Stayed to the end', rec: 2, roll: 31,
    did: 'He had fought at Anandpur and Nirmohgarh. He was one of the two found in the house in the morning. Older poets say instead that he was the last to charge out before the Guru left.',
    line: 'Arora', born: 'Of Patti, Amritsar district', died: '8 December 1705, in the house', from: EOS },

  /* ── known by name ── */
  { id: 'bakhshish-singh', n: 'Bhai Bakhshish Singh', pa: 'ਭਾਈ ਬਖ਼ਸ਼ੀਸ਼ ਸਿੰਘ', ini: 'ਬ', fam: 'names', role: 'On the roll', rec: 1, roll: 10, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'gurbakhshish-singh', n: 'Bhai Gurbakhshish Singh', pa: 'ਭਾਈ ਗੁਰਬਖ਼ਸ਼ੀਸ਼ ਸਿੰਘ', ini: 'ਗ', fam: 'names', role: 'On the roll', rec: 1, roll: 12, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'mukand-singh', n: 'Bhai Mukand Singh', pa: 'ਭਾਈ ਮੁਕੰਦ ਸਿੰਘ', ini: 'ਮ', fam: 'names', role: 'On the roll', rec: 1, roll: 14, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'mukand-singh-2', n: 'Bhai Mukand Singh, the second', pa: 'ਭਾਈ ਮੁਕੰਦ ਸਿੰਘ ਦੂਜਾ', ini: 'ਮ', fam: 'names', role: 'On the roll', rec: 1, roll: 34, did: 'The roll has two men of this name and calls him *duja*, the second. No source used for this page says more about him.', died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'jawahar-singh', n: 'Bhai Jawahar Singh', pa: 'ਭਾਈ ਜਵਾਹਰ ਸਿੰਘ', ini: 'ਜ', fam: 'names', role: 'On the roll', rec: 1, roll: 19, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'sham-singh', n: 'Bhai Sham Singh', pa: 'ਭਾਈ ਸ਼ਾਮ ਸਿੰਘ', ini: 'ਸ਼', fam: 'names', role: 'On the roll', rec: 1, roll: 21, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'hukam-singh', n: 'Bhai Hukam Singh', pa: 'ਭਾਈ ਹੁਕਮ ਸਿੰਘ', ini: 'ਹ', fam: 'names', role: 'On the roll', rec: 1, roll: 22, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'kesra-singh', n: 'Bhai Kesra Singh', pa: 'ਭਾਈ ਕੇਸਰਾ ਸਿੰਘ', ini: 'ਕ', fam: 'names', role: 'On the roll', rec: 1, roll: 23, did: 'His name is on the roll of the fallen. A Kesar Singh is named in the first party of six; they may be the same man.', died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'dhanna-singh', n: 'Bhai Dhanna Singh', pa: 'ਭਾਈ ਧੰਨਾ ਸਿੰਘ', ini: 'ਧ', fam: 'names', role: 'On the roll', rec: 1, roll: 24, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'buddha-singh', n: 'Bhai Buddha Singh', pa: 'ਭਾਈ ਬੁੱਢਾ ਸਿੰਘ', ini: 'ਬ', fam: 'names', role: 'On the roll', rec: 1, roll: 27, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },
  { id: 'nahar-singh', n: 'Bhai Nahar Singh', pa: 'ਭਾਈ ਨਾਹਰ ਸਿੰਘ', ini: 'ਨ', fam: 'names', role: 'On the roll', rec: 1, roll: 30, did: NAME_ONLY, died: FELL, from: 'SikhiWiki’s roll' },

  /* ── the three who came out ── */
  { id: 'daya-singh', n: 'Bhai Daya Singh', pa: 'ਭਾਈ ਦਇਆ ਸਿੰਘ', ini: 'ਦ', fam: 'panj', role: 'Came out alive', rec: 3,
    did: 'The first to offer his head in 1699. He left Chamkaur with the Guru, and with Dharam Singh he carried the *Zafarnama* to Aurangzeb.',
    parents: 'Bhai Suddha and Mai Diali', line: 'Sobti Khatris of Lahore', born: '1661, Lahore', died: '1708, Nanded', age: 'About 47', from: EOS,
    img: { src: 'img/daya-singh.webp', alt: 'Daya Singh in an old fresco', credit: 'Fresco, Kot Fateh Khan, Attock' } },
  { id: 'dharam-singh', n: 'Bhai Dharam Singh', pa: 'ਭਾਈ ਧਰਮ ਸਿੰਘ', ini: 'ਧ', fam: 'panj', role: 'Came out alive', rec: 3,
    did: 'He left home at thirty in search of a teacher and was one of the five of 1699. He left Chamkaur with the Guru and stayed with him to the end, at Nanded.',
    parents: 'Bhai Sant Ram and Mai Sabho', line: 'A farming family', born: '1666, Hastinapur', died: '1708, Nanded', age: 'About 42', from: EOS },
  { id: 'man-singh', n: 'Bhai Man Singh', pa: 'ਭਾਈ ਮਾਨ ਸਿੰਘ', ini: 'ਮ', fam: 'mani', role: 'Came out alive', rec: 3,
    did: 'The Guru’s standard-bearer. He never left his side after Chamkaur, until a stray bullet killed him on the way south. The Nihangs trace their order to him.',
    parents: 'Mai Das and Madhri Bai', line: 'Parmar Rajputs of Alipur, Multan. Ballu, his grandfather, fell at Amritsar in 1634', kin: 'Brother of Bhai Mani Singh and [[dan-singh|Dan Singh]]; uncle of [[anik-singh|Anik]], [[ajab-singh|Ajab]] and [[ajaib-singh|Ajaib Singh]]', born: 'Of Alipur, Multan', died: '1708, near Chittor, or by the Narmada', from: EOS }
],

doubtIntro: 'Good sources give different answers to simple questions. This is what they say, and which one this page follows.',
doubts: [
  ['year', '1704 or 1705?', ['The day is agreed: 8 Poh. The year is not. The Encyclopaedia of Sikhism says 1705; much of Sikh tradition, counting from 1761 Bikrami, says 1704. This page follows the encyclopaedia. If the year was 1704, everyone here was a year younger, and Ajit Singh was seventeen.']],
  ['date', '7, 21 or 22 December?', ['8 Poh fell on 7 December in the Julian calendar of the time, which is 18 December in today’s. The Bikrami calendar has drifted since, so 8 Poh now comes a few days later, and the Nanakshahi calendar fixes it on 21 December. The “22 December 1704” of some histories, the calendar scholar Pal Singh Purewal argues, comes from converting with a modern almanac.']],
  ['army', 'How large was the army?', ['The Guru wrote *dah lak*, ten lakh, a million. He was writing verse, and further on he says only “beyond counting”. The one Mughal letter quoted for this battle speaks of seven hundred horsemen sent with artillery. No one can give a true total.']],
  ['won', 'Who won?', ['The house fell, and nearly everyone in it was killed. On those grounds the historian Louis Fenech calls it a military defeat, and the English Wikipedia follows him. The Punjabi one calls it the Guru’s victory, because he broke the ring and got away.', 'The army had one purpose, to take or kill Guru Gobind Singh, and it failed. Sikhs count Chamkaur as his victory, and so does this page.']],
  ['forty', 'Were there forty, and who were they?', ['“Forty” is the Guru’s own word. If three left with him, some thirty-seven Sikhs and his two sons fell. But the roll has 42 names of the fallen, and other lists differ again. So a few of the men on these cards may have died elsewhere, and no source can say which.']],
  ['mukte', 'Are these the Chali Mukte?', ['Usually not. The Forty Liberated Ones of the Sikh prayer are the forty who fell at Muktsar on 29 December 1705, three weeks later. The name is sometimes given to the men of Chamkaur as well, and lists on the internet often mix the two.']],
  ['jiwan', 'Did Jiwan Singh fall here?', ['The Encyclopaedia gives both answers. His biography says he fell at Chamkaur. The article on the town follows the Bhatt Vahis, family registers kept by bards, which say he died the day before in the rearguard at the Sarsa. The gurdwara on the site of the gate bears his name.']],
  ['plume', 'Who wore the plume?', ['The Encyclopaedia, and most accounts, say Sangat Singh. The Ranghreta tradition, quoting the poet Kankan, says it was Jiwan Singh.']]
],

/* books and references: [title, address, the full entry and what it is used for] */
sources: [
  ['Zafarnama, by Guru Gobind Singh', 'https://www.sikhiwiki.org/index.php/Full_Zafarnama', 'The Guru’s letter to Aurangzeb, in Persian verse, kept in the Dasam Granth. Verses 19 to 45 are about this battle. The English lines here are adapted from the translation at this link, which does not name its translator.'],
  ['The Encyclopaedia of Sikhism', 'https://www.thesikhencyclopedia.com/chamkaur-sahib/', 'Harbans Singh, editor-in-chief. Four volumes, Punjabi University, Patiala, from 1992. The backbone of this page: the articles on Chamkaur Sahib, on both sons and on most of the men with a story. Read online, at this link and in the copies on SikhiWiki.'],
  ['The roll of 42 names', 'https://www.sikhiwiki.org/index.php/Second_battle_of_Chamkaur_Sahib', 'SikhiWiki, “Second battle of Chamkaur Sahib”. It lists four books, without saying which name comes from which: Dalip Singh, *Life of Sri Guru Gobind Singh Ji* (B. Chattar Singh Jiwan Singh, Amritsar); Kuir Singh, *Gurbilas Patshahi 10* (Patiala, 1968); Kesar Singh Chhibbar, *Bansavalinama Dasan Patshahian Ka* (Chandigarh, 1972); Giani Gian Singh, *Sri Guru Panth Prakash* (Patiala, 1970). The first six to go out come from there too, and so does Dalip Singh’s count of eleven at nightfall.'],
  ['Ahkam-i-Alamgiri', 'https://www.sikhiwiki.org/index.php/Sahibzada_Ajit_Singh', 'Letters of Inayatullah Khan, secretary to Aurangzeb. The lines on Chamkaur are quoted in the Encyclopaedia’s article on Ajit Singh. Full translation in J. S. Grewal and Irfan Habib, *Sikh History from Persian Sources: Translations of Major Texts* (Tulika, 2001), pages 97 and 98.'],
  ['Louis E. Fenech', '', '*The Sikh Zafar-namah of Guru Gobind Singh: A Discursive Blade in the Heart of the Mughal Empire* (Oxford University Press, 2013), page 66, for the battle as a military defeat. Quoted through Wikipedia.'],
  ['Suraj Prakash, by Santokh Singh', '', '*Sri Gur Pratap Suraj Granth*, the great verse chronicle finished in 1843, nearly 140 years after the battle (Amritsar edition, 1926 to 1937). Its scenes are set apart here as later tellings. Known through the video listed here and through the Encyclopaedia.'],
  ['Guru kian Sakhian and the Bhatt Vahis', 'https://www.sikhiwiki.org/index.php/GURU_KIAN_SAKHIAN', 'The registers of the family bards, and the book that one of them, Svarup Singh Kaushish, finished in 1790 (edited by Piara Singh Padam and Giani Garja Singh, Patiala, 1986). They give many of the family ties here. Some historians doubt them. Quoted through the Encyclopaedia.'],
  ['Gur Ratan Mal, or Sau Sakhi', '', 'A book of a hundred stories (edited by Gurbachan Singh Nayyar, Patiala, 1985), for Dhian Singh and Anand Singh. Quoted through the Encyclopaedia.'],
  ['Mahan Kosh, by Bhai Kahn Singh Nabha', 'https://en.wikipedia.org/wiki/Mahan_Kosh', 'The great Sikh encyclopaedia of 1930. Its birthplace for Sahib Singh is quoted through Wikipedia. The two old photographs were printed in it.'],
  ['Pal Singh Purewal on the date', 'https://www.purewal.biz/chamkaur.pdf', '“Shaheedi Dates of Sahibzadas”.'],
  ['The martyrs of Alamgir', 'https://www.sikhnet.com/news/guru-gobind-singh%E2%80%99s-devoted-sikhs-bhai-nigahiya-singh-grewal-and-other-martyrs-alamgir', '“Guru Gobind Singh’s devoted Sikhs: Bhai Nigahiya Singh Grewal and other martyrs of Alamgir”, on SikhNet, which cites the list of the gurdwara committee (SGPC). For Sardul Singh, Sher Singh and Sukha Singh.'],
  ['Battle of Chamkaur, on Wikipedia', 'https://en.wikipedia.org/wiki/Battle_of_Chamkaur', 'In [English](https://en.wikipedia.org/wiki/Battle_of_Chamkaur) and in [Punjabi](https://pa.wikipedia.org/wiki/ਚਮਕੌਰ_ਦੀ_ਲੜਾਈ), with the articles on the Panj Piare, Jiwan Singh, Sangat Singh and Mani Singh. Its text is under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).'],
  ['Two more articles on SikhiWiki', '', '[Bhai Jiwan Singh](https://www.sikhiwiki.org/index.php/Bhai_Jiwan_Singh), for what the Ranghreta Sikhs remember of him, of his family and of the plume, and [Bibi Sharan Kaur Pabla](https://www.sikhiwiki.org/index.php/Bibi_Sharan_Kaur_Pabla), for the cremation.'],
  ['ਚਮਕੌਰ ਦੀ ਜੰਗ, a video by Tavarikh', '', 'An animated retelling of the day in ten stages, on TikTok (@tavarikh), marked as AI-generated. It follows the *Zafarnama* and the *Suraj Prakash*, and gave this timeline its first outline. Nothing from it is shown here.']
],
/* every picture on the page: [what, who made it and where it comes from, its licence] */
creditsIntro: 'The old pictures come through Wikimedia Commons, which marks them as [public domain](https://creativecommons.org/publicdomain/mark/1.0/). They are cropped here. None of the faces is known to be a portrait from life: Commons dates the walls they come from to the 18th or 19th century.',
credits: [
  ['The photograph that opens this page', 'A print of *Baba Jujhar Singh*, a painting by [Kanwar Singh](https://artofpunjab.com/products/baba-jujhar-singh-sikh-art-print). Photograph by the author.', 'Painting © Kanwar Singh, Art of Punjab Incorporated. All rights reserved. Photograph © Karamjot Singh.'],
  ['The four paintings', '*The Siege of Chamkaur*, *The Khalsa Charge*, *Baba Jujhar Singh* and *Mittar Pyare Nu*, by Kanwar Singh, on [artofpunjab.com](https://artofpunjab.com/collections/shop).', '© Kanwar Singh, Art of Punjab Incorporated. All rights reserved. Linked, not reproduced.'],
  ['Ajit Singh and Jujhar Singh', 'From a mural at Takht Hazur Sahib, Nanded, about the 19th century. Painter unknown. Files: [Ajit Singh](https://commons.wikimedia.org/wiki/File:Detail_of_Sahibzada_Ajit_Singh_from_a_mural_depicting_Guru_Gobind_Singh_and_his_four_sons_%28the_Sahibzadas%29_located_within_Takht_Hazur_Sahib.jpg), [Jujhar Singh](https://commons.wikimedia.org/wiki/File:Detail_of_Sahibzada_Jujhar_Singh_from_a_mural_depicting_Guru_Gobind_Singh_and_his_four_sons_%28the_Sahibzadas%29_located_within_Takht_Hazur_Sahib.jpg).', 'Public domain'],
  ['Himmat Singh and Daya Singh', 'From a fresco in an abandoned samadhi at Kot Fateh Khan, Attock, Pakistan, 18th or 19th century. Painter unknown. Files: [Himmat Singh](https://commons.wikimedia.org/wiki/File:Himmat_Singh_%28Panj_Pyare%29.png), [Daya Singh](https://commons.wikimedia.org/wiki/File:Daya_Singh_%28Panj_Pyare%29.png).', 'Public domain'],
  ['Jiwan Singh', 'From a fresco at Gurdwara Sis Ganj, Anandpur, probably 18th or 19th century. Painter unknown. File: [Bhai Jaita](https://commons.wikimedia.org/wiki/File:Bhai_Jaita,_detail_from_a_fresco_depicting_the_head_of_Guru_Tegh_Bahadar_being_brought_to_Anandpur_by_Sikhs_%28cropped%29.jpg).', 'Public domain'],
  ['Garhi Sahib, 1920s', 'Photograph printed in the *Mahan Kosh* of Bhai Kahn Singh Nabha, 1930. File: [Garhi Sahib](https://commons.wikimedia.org/wiki/File:Historical_photograph_of_Chamkaur_Sahib.jpg).', 'Public domain'],
  ['Qatalgarh Sahib, before 1930', 'Photograph in the second volume of the same book, engraved and printed by F. W. & Co., Lahore. File: [Qatalgarh Sahib](https://commons.wikimedia.org/wiki/File:Photograph_of_Gurdwara_Katalgarh_Sahib_in_Chamkaur,_as_published_in_the_Mahan_Kosh_%281930%29.jpg).', 'Public domain'],
  ['The flowers, the plan and the stitching', 'Drawn for this page.', '© Karamjot Singh'],
  ['The lettering', 'Anek Gurmukhi by Ek Type and Tiro Gurmukhi by Tiro Typeworks, through Google Fonts.', '[SIL Open Font License 1.1](https://openfontlicense.org/)']
],
whence: 'On the plan, the posts of the first night, the five at nightfall and the two in the morning are recorded. The numbers in between are not; it shows only that they grew fewer.',
fine: 'Where a card says “Of Alipur”, that was the man’s home; where he was born is not recorded. This page was put together from reference works, not from manuscripts. It retells them in its own words and quotes the older books through them. Purewal’s article, the SikhNet page and a few of the Encyclopaedia’s shorter entries were read only in extracts. If you know a name, a village or a date that is missing, please send it in with [[correct|Correct a fact]], at the foot of the page.',

last: ['The Guru who could obliterate empires as easily as one pulls out a weed fought this battle to leave the rest of us an example: never turn from the path of truth, at all costs!', 'My own small understanding, not a quotation']
};
})();
