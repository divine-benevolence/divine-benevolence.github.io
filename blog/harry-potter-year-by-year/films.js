/* ═══════════════════════════════════════════════════════════════════════
   HARRY POTTER, YEAR BY YEAR — the words.

   Everything the page shows comes from this file; index.html only draws it.

   films[]   one entry per film, in order (UK release dates)
     id, t, lines (title on the poster), date, dir (director)
     year      the school year it covers
     m         poster motif (see MOTIFS in index.html)
     pal       poster colours: [top, bottom, glow, main, second, light]
     sky       the page behind it: [deep, darker, candle]; the colour drains
               out film by film, as it does in the films themselves
     dada      that year's Defence Against the Dark Arts teacher
     secret    the year's big reveal
     story     at most two paragraphs
     why       what to remember for later
     hx        Horcruxes in this film: [key, what happens]
     cast      [name, actor, note, house, tags]
               house: g s r h (the four houses) or o (no house)
               tags: n new · d dies · v dark side · t twist
   ═══════════════════════════════════════════════════════════════════════ */
window.HP = {

prologue: {
  id: 'before', t: 'Before the first film', lines: ['31 OCT', '1981'], date: '1981-10-31', m: 'scar',
  pal: ['#2a1d0e', '#0b0703', '#ffcf7a', '#f0c060', '#7a4a1c', '#fff1d6'],
  sky: ['#3a2410', '#120a04', '#ffcf7a'],
  story: [
`The darkest wizard in a century, Lord Voldemort, hears part of a prophecy: a boy born at the end of July will have the power to defeat him. On Halloween night he goes to the village of Godric’s Hollow and kills James and Lily Potter. Lily dies standing between him and her baby son — and her sacrifice puts a protection on the boy that no one has ever seen. Voldemort’s Killing Curse rebounds. His body is destroyed. The baby is left with a scar shaped like a lightning bolt.`,
`Voldemort is not dead, only reduced to something less than a ghost. Albus Dumbledore, headmaster of Hogwarts, leaves the boy on the doorstep of his only family, his aunt and uncle, the Dursleys, ordinary non-magical people — Muggles — where his mother’s protection will hold for as long as he can call it home. Sirius Black, the Potters’ best friend, is sent to the wizard prison, Azkaban, for betraying them to Voldemort. The whole wizarding world knows the boy’s name. He doesn’t know any of it.` ]
},

films: [

{ id:'philosophers-stone', t:'Harry Potter and the Philosopher’s Stone', lines:['PHILOSOPHER’S','STONE'], date:'2001-11-16', dir:'Chris Columbus',
  year:'Year one · 1991 – 92', m:'stone', dada:'Professor Quirrell',
  pal:['#5a1410','#140504','#ffcf7a','#e0322b','#d9a441','#fff1d6'], sky:['#4a2c10','#140b04','#ffd48a'],
  line:`A letter, a giant, a platform that isn’t there.`,
  story:[
`Harry has grown up in the cupboard under the stairs at the Dursleys’, who hate anything odd. On his eleventh birthday a giant named Hagrid breaks down the door: “You’re a wizard, Harry.” He learns how his parents really died, that he is famous in a world he never knew existed, and that he has a place at Hogwarts School of Witchcraft and Wizardry. The Sorting Hat nearly puts him in Slytherin; he asks for Gryffindor. He makes two friends, Ron Weasley and Hermione Granger, one enemy, Draco Malfoy, and becomes the youngest Quidditch player in a century.`,
`Something is hidden in the school behind a three-headed dog: the Philosopher’s Stone, which makes the Elixir of Life. The three of them suspect Snape, the Potions master who seems to loathe Harry, and go through a set of enchanted traps to stop him — Ron sacrifices himself on a giant chessboard. At the end Harry finds not Snape but the stammering Professor Quirrell, with Voldemort’s face growing out of the back of his head. Lily’s protection makes Quirrell burn at Harry’s touch, Quirrell crumbles to dust, and Voldemort’s spirit flees.` ],
  secret:`It was never Snape. He spent the year protecting Harry, hating him the whole time.`,
  why:`Voldemort is trying to get back into a body. And Harry’s wand shares its core — a phoenix feather — with Voldemort’s own. Remember that in year four.`,
  cast:[
    ['Harry Potter','Daniel Radcliffe','The boy who lived.','g','n'],
    ['Ron Weasley','Rupert Grint','Sixth of seven Weasley children; loyal, funny, scared of spiders.','g','n'],
    ['Hermione Granger','Emma Watson','Muggle-born and the cleverest witch of her age.','g','n'],
    ['Albus Dumbledore','Richard Harris','The headmaster. Michael Gambon from film three.','g','n'],
    ['Severus Snape','Alan Rickman','Potions master. Watch him closely for eight films.','s','n t'],
    ['Rubeus Hagrid','Robbie Coltrane','Keeper of keys and grounds, and Harry’s first friend.','g','n'],
    ['Draco Malfoy','Tom Felton','A rich, sneering pure-blood.','s','n'],
    ['Quirinus Quirrell','Ian Hart','The nervous teacher with something under his turban.','r','v d'] ] },

{ id:'chamber-of-secrets', t:'Harry Potter and the Chamber of Secrets', lines:['CHAMBER','OF SECRETS'], date:'2002-11-15', dir:'Chris Columbus',
  year:'Year two · 1992 – 93', m:'diary', dada:'Gilderoy Lockhart',
  pal:['#173a24','#050c08','#7dffb0','#3fbf6b','#c9c0a6','#eafff2'], sky:['#3e2c12','#110c05','#f4c98a'],
  line:`A voice in the walls, and a diary that writes back.`,
  story:[
`A house-elf called Dobby begs Harry not to return to school; Ron and his brothers rescue him from the Dursleys in a flying car. At Hogwarts, students start turning up petrified — frozen stiff — beside a message painted on the wall: the Chamber of Secrets has been opened. Legend says Salazar Slytherin, one of the four founders, hid a monster beneath the castle to purge it of Muggle-born students. Harry turns out to speak Parseltongue, the language of snakes, and the whole school suspects him. Hermione is petrified.`,
`Ron’s little sister Ginny is taken into the Chamber. Harry finds the entrance in a girls’ bathroom and, underneath, a boy named Tom Riddle — a memory, preserved for fifty years in an old diary, who has been possessing Ginny through its pages. Riddle rearranges the letters of his name in the air: I am Lord Voldemort. Dumbledore’s phoenix brings Harry the Sorting Hat, from which he pulls the sword of Godric Gryffindor. He kills the Basilisk, a giant serpent, and stabs the diary with one of its fangs. Riddle dies screaming. The diary had been slipped to Ginny by Lucius Malfoy, Draco’s father; Harry tricks him into freeing Dobby.` ],
  secret:`Tom Riddle, the brilliant schoolboy, grew up to be Lord Voldemort.`,
  why:`That diary was more than a memory. It was the first of the things Voldemort has hidden his soul in — though nobody will understand that until year six. Basilisk venom can destroy them, and the sword of Gryffindor soaks it up.`,
  hx:[['diary','Destroyed by Harry, with a basilisk fang']],
  cast:[
    ['Ginny Weasley','Bonnie Wright','Ron’s sister. Remember her.','g','n'],
    ['Dobby','Toby Jones','A house-elf, freed by a sock.','o','n'],
    ['Gilderoy Lockhart','Kenneth Branagh','Famous author, total fraud.','r','n'],
    ['Lucius Malfoy','Jason Isaacs','Draco’s father, and a Death Eater.','s','n v'],
    ['Tom Riddle','Christian Coulson','Voldemort at sixteen.','s','n v t'] ] },

{ id:'prisoner-of-azkaban', t:'Harry Potter and the Prisoner of Azkaban', lines:['PRISONER','OF AZKABAN'], date:'2004-05-31', dir:'Alfonso Cuarón',
  year:'Year three · 1993 – 94', m:'timeturner', dada:'Remus Lupin',
  pal:['#1f2a3a','#06080c','#bcd6ff','#d9b45a','#7f97b8','#eef4ff'], sky:['#2e2a1e','#0d0c08','#d9c18e'],
  line:`An escaped murderer, and a rat with a missing toe.`,
  story:[
`Sirius Black, jailed for betraying Harry’s parents, becomes the first prisoner ever to escape Azkaban, and everyone believes he is coming for Harry. The Dementors, the prison’s soul-draining guards, are posted around the school; when they come near, Harry faints and hears his mother’s last scream. A kind new teacher, Remus Lupin, teaches him to drive them off with a Patronus, a shield made of a happy memory. Harry learns that Black was his parents’ best friend — and his godfather.`,
`In the Shrieking Shack the truth comes out. Lupin is a werewolf; he, Sirius, James Potter and Peter Pettigrew were inseparable at school. It was Pettigrew who betrayed the Potters. He framed Sirius, faked his own death, and has spent twelve years as a rat — Ron’s pet, Scabbers. In the chaos Pettigrew escapes. With Hermione’s Time-Turner, she and Harry go back three hours to save Sirius and Buckbeak the hippogriff, and Harry, watching himself across the lake, casts a Patronus that scatters a hundred Dementors.` ],
  secret:`Sirius Black is innocent. Scabbers the rat is Peter Pettigrew, the real traitor.`,
  why:`Pettigrew runs straight back to Voldemort and helps him rise. Harry has a godfather. The only film without Voldemort in it.`,
  cast:[
    ['Sirius Black','Gary Oldman','Harry’s godfather, twelve years in Azkaban for nothing.','g','n t'],
    ['Remus Lupin','David Thewlis','The best teacher Harry ever has. A werewolf.','g','n'],
    ['Peter Pettigrew','Timothy Spall','Wormtail. The friend who betrayed them.','g','n v t'],
    ['Sybill Trelawney','Emma Thompson','Divination teacher; mostly a fraud, twice not.','r','n'],
    ['Albus Dumbledore','Michael Gambon','Takes over the role from here on.','g',''] ] },

{ id:'goblet-of-fire', t:'Harry Potter and the Goblet of Fire', lines:['GOBLET','OF FIRE'], date:'2005-11-18', dir:'Mike Newell',
  year:'Year four · 1994 – 95', m:'goblet', dada:'“Mad-Eye” Moody',
  pal:['#0e2236','#04070c','#7fd8ff','#c9a24a','#5fb7ff','#eaf7ff'], sky:['#262a24','#0b0c0a','#c9c79a'],
  line:`Three tasks, four champions, one graveyard.`,
  story:[
`Hogwarts hosts the Triwizard Tournament, a deadly contest between three schools, one champion each, chosen by the Goblet of Fire. Then the Goblet spits out a fourth name: Harry’s, though he is too young and never entered. Harry faces a dragon, a rescue at the bottom of the lake and a living hedge maze, coached on the quiet by the gruff new teacher, Alastor “Mad-Eye” Moody. Ron sulks with jealousy and comes back; there is a Yule Ball.`,
`Harry and the Hogwarts champion, Cedric Diggory, grab the cup together. It is a Portkey, and it takes them to a graveyard. On Voldemort’s order, Pettigrew kills Cedric, then uses Harry’s blood in a ritual that gives Voldemort a body again. Voldemort calls his Death Eaters and duels Harry; their brother wands lock together, and echoes of the people Voldemort has killed — Harry’s parents among them — come out of his wand and cover Harry’s escape with Cedric’s body. Back at school, “Moody” is unmasked: he is Barty Crouch Jr., a Death Eater who put Harry’s name in the Goblet.` ],
  secret:`Mad-Eye Moody was a Death Eater, Barty Crouch Jr., disguised with Polyjuice Potion all year.`,
  why:`Voldemort is back — and he took Harry’s blood, with Lily’s protection in it. That matters at the very end. The Ministry of Magic refuses to believe any of it.`,
  cast:[
    ['Lord Voldemort','Ralph Fiennes','Has a body again.','s','v'],
    ['Cedric Diggory','Robert Pattinson','The Hogwarts champion. Fair to the end.','h','n d'],
    ['Barty Crouch Jr.','David Tennant','The Death Eater inside the school.','o','n v t'],
    ['Alastor Moody','Brendan Gleeson','The real one, rescued from a trunk.','o','n'],
    ['Cho Chang','Katie Leung','Cedric’s girlfriend, Harry’s crush.','r','n'] ] },

{ id:'order-of-the-phoenix', t:'Harry Potter and the Order of the Phoenix', lines:['ORDER OF','THE PHOENIX'], date:'2007-07-12', dir:'David Yates',
  year:'Year five · 1995 – 96', m:'prophecy', dada:'Dolores Umbridge',
  pal:['#1e1a33','#06050c','#d6c2ff','#c8b8ff','#ff6a4a','#f3efff'], sky:['#232528','#0a0b0c','#b8b9b0'],
  line:`Nobody believes him. A pink cardigan takes over.`,
  story:[
`The Ministry of Magic insists Voldemort is not back; the newspapers call Harry a liar and Dumbledore a senile old man. The Ministry plants Dolores Umbridge at Hogwarts. She bans practical defence, makes Harry carve “I must not tell lies” into his own hand with a cursed quill, and takes over the school. So Harry secretly teaches his friends to fight — Dumbledore’s Army — while the Order of the Phoenix, Dumbledore’s secret society from the first war, regroups in Sirius’s old family house. And Harry keeps dreaming of a door at the end of a Ministry corridor.`,
`Voldemort plants a vision of Sirius being tortured behind that door. Harry and five friends rush to the Department of Mysteries, where a prophecy about him is stored in a glass orb; Death Eaters are waiting, then the Order arrives. Bellatrix Lestrange kills Sirius. Dumbledore duels Voldemort in the Ministry’s great hall, and the Minister arrives in time to see him with his own eyes. Harry learns what the prophecy says: neither can live while the other survives.` ],
  secret:`The prophecy. In the end, Harry and Voldemort can’t both live.`,
  why:`The war is out in the open. Harry has a link into Voldemort’s mind, and Voldemort into his.`,
  cast:[
    ['Dolores Umbridge','Imelda Staunton','The Ministry’s woman, all pink and cruelty.','s','n v'],
    ['Bellatrix Lestrange','Helena Bonham Carter','Voldemort’s most devoted follower.','s','n v'],
    ['Luna Lovegood','Evanna Lynch','Odd, serene, completely brave.','r','n'],
    ['Neville Longbottom','Matthew Lewis','Here since year one. This is where he starts to rise.','g',''],
    ['Nymphadora Tonks','Natalia Tena','A young Order member who can change her looks.','h','n'],
    ['Sirius Black','Gary Oldman','Killed in the Department of Mysteries.','g','d'] ] },

{ id:'half-blood-prince', t:'Harry Potter and the Half-Blood Prince', lines:['HALF-BLOOD','PRINCE'], date:'2009-07-15', dir:'David Yates',
  year:'Year six · 1996 – 97', m:'prince', dada:'Severus Snape, at last',
  pal:['#14281e','#040806','#a6ffcb','#3f9e6a','#d9c26b','#ecfff4'], sky:['#1f2423','#090b0b','#a9b5ac'],
  line:`Seven pieces of a soul, and a tower at night.`,
  story:[
`Death Eaters attack Muggle London. Dumbledore lures his old colleague Horace Slughorn back to teach Potions, because Slughorn knows something about the young Tom Riddle. Harry finds an old textbook full of brilliant notes by someone calling himself “the Half-Blood Prince” and becomes a star at Potions. Draco Malfoy has been given a secret task by Voldemort and is cracking under it. Ron and Hermione circle each other; Harry falls for Ginny.`,
`In private lessons with the Pensieve, a bowl that replays memories, Dumbledore shows Harry Riddle’s past and the secret of his survival: Horcruxes, objects holding a piece of a torn soul. While one exists, its maker cannot die — and Slughorn’s memory reveals Riddle wanted seven. Dumbledore has already destroyed one, a ring, and it has cursed his hand. He and Harry take a locket from a sea cave, but Dumbledore has to drink a terrible potion to reach it. On the Astronomy Tower, Draco disarms him and cannot go further. Snape kills him. The locket is a fake, signed “R.A.B.” And as he flees, Snape tells Harry who the Half-Blood Prince was: himself.` ],
  secret:`Voldemort split his soul into Horcruxes. Snape kills Dumbledore — and the Prince was Snape.`,
  why:`Harry must now find and destroy the rest. And note who disarmed Dumbledore: Draco. That makes all the difference in the last duel.`,
  hx:[['ring','Destroyed by Dumbledore, with the sword, before the film begins'],['locket','A fake: the real one was taken years ago by “R.A.B.”']],
  cast:[
    ['Horace Slughorn','Jim Broadbent','Collects talented students. Hides a shameful memory.','s','n'],
    ['Draco Malfoy','Tom Felton','Given a task he can’t bear.','s','v'],
    ['Severus Snape','Alan Rickman','The Half-Blood Prince. Kills Dumbledore.','s','t'],
    ['Albus Dumbledore','Michael Gambon','Dies on the Astronomy Tower.','g','d'],
    ['Tom Riddle','Hero Fiennes-Tiffin · Frank Dillane','Voldemort as a boy and as a student, in memories.','s','v'] ] },

{ id:'deathly-hallows-1', t:'Harry Potter and the Deathly Hallows – Part 1', lines:['DEATHLY','HALLOWS · I'], date:'2010-11-19', dir:'David Yates',
  year:'1997 – 98 · no school this year', m:'hallows', dada:'—',
  pal:['#1c1f24','#050607','#cfd8e6','#c9ced8','#7a8899','#f2f5fa'], sky:['#1a1d20','#08090a','#9aa3ac'],
  line:`On the run, in a tent, with a locket that whispers.`,
  story:[
`Voldemort takes over the Ministry of Magic, and with it Hogwarts; Muggle-borns are rounded up. Harry, Ron and Hermione don’t go back to school. With three odd things Dumbledore left them in his will — a Snitch, a device that steals light, and a children’s book — they go on the run to hunt the Horcruxes. “R.A.B.” turns out to be Regulus Black, Sirius’s brother; the real locket now hangs around Umbridge’s neck, and they break into the Ministry to steal it. They can’t destroy it.`,
`Worn round the neck, the locket poisons them. Ron walks out. At Godric’s Hollow, Voldemort’s snake Nagini ambushes Harry and Hermione and Harry’s wand is broken. A silver doe leads Harry to the sword of Gryffindor at the bottom of a frozen pool; Ron comes back, saves him from drowning, and destroys the locket. A children’s tale explains the book: the Deathly Hallows — the Elder Wand, the Resurrection Stone and the Cloak of Invisibility. Whoever owns all three is master of Death. Captured and taken to Malfoy Manor, the three escape thanks to Dobby, who dies in Harry’s arms. Voldemort opens Dumbledore’s tomb and takes the Elder Wand.` ],
  secret:`The Deathly Hallows are real. Harry’s cloak is one of them, and Dumbledore owned the Elder Wand.`,
  why:`The Elder Wand doesn’t belong to whoever holds it. It belongs to whoever defeated its last master.`,
  hx:[['locket','Destroyed by Ron, with the sword of Gryffindor']],
  cast:[
    ['Dobby','Toby Jones','“Dobby is a free elf.”','o','d'],
    ['Alastor Moody','Brendan Gleeson','Killed in the escape from Privet Drive.','o','d'],
    ['Bellatrix Lestrange','Helena Bonham Carter','Tortures Hermione at Malfoy Manor.','s','v'],
    ['Xenophilius Lovegood','Rhys Ifans','Luna’s father. Explains the Hallows.','r','n'],
    ['Hedwig','—','Harry’s owl, lost in the first five minutes.','o','d'] ] },

{ id:'deathly-hallows-2', t:'Harry Potter and the Deathly Hallows – Part 2', lines:['DEATHLY','HALLOWS · II'], date:'2011-07-15', dir:'David Yates',
  year:'May 1998 · the Battle of Hogwarts', m:'castle', dada:'—',
  pal:['#2a1410','#060404','#ff8a3d','#ff8a3d','#5a6572','#fff0e2'], sky:['#14171a','#050607','#e08a4a'],
  line:`Always.`,
  story:[
`The three break into Gringotts, the goblin bank, steal Helga Hufflepuff’s cup from Bellatrix’s vault and escape on the back of a dragon; Hermione destroys the cup with a basilisk fang. Then they go back to Hogwarts — run by Snape, now headmaster — for the last hidden Horcrux, Rowena Ravenclaw’s lost diadem, which ends up burning in cursed fire. The Battle of Hogwarts begins: teachers, students and the Order against Voldemort’s army. Fred Weasley, Lupin and Tonks are killed. Voldemort kills Snape, believing it will make the Elder Wand his. Dying, Snape gives Harry his memories.`,
`In the Pensieve Harry finally sees it all. Snape loved Lily from childhood to the day he died; when Voldemort killed her he turned spy for Dumbledore, and spent seventeen years protecting her son. Dumbledore, already dying of the ring’s curse, asked Snape to kill him. And Harry is a Horcrux himself: a piece of Voldemort’s soul has lived in him since the night of the scar. Harry walks into the forest to die. The curse destroys only the piece in him, and Harry chooses to come back. Neville kills Nagini with the sword. In the last duel the Elder Wand won’t kill its true master — Harry, who had disarmed Draco — and Voldemort’s own curse rebounds and kills him. Nineteen years later, three old friends see their children off at King’s Cross.` ],
  secret:`Snape was on their side all along. Harry was the last Horcrux.`,
  why:`The end. Except for the epilogue.`,
  hx:[['cup','Destroyed by Hermione, with a basilisk fang'],['diadem','Stabbed by Harry with a basilisk fang, then kicked into cursed fire by Ron'],['harry','Destroyed by Voldemort’s own curse, in the forest'],['nagini','Killed by Neville, with the sword of Gryffindor']],
  cast:[
    ['Severus Snape','Alan Rickman','“Always.”','s','d t'],
    ['Neville Longbottom','Matthew Lewis','Pulls the sword from the Hat and kills Nagini.','g',''],
    ['Fred Weasley','James Phelps','One of the twins.','g','d'],
    ['Remus Lupin & Tonks','David Thewlis · Natalia Tena','Leave behind a baby son.','g','d'],
    ['Narcissa Malfoy','Helen McCrory','Lies to Voldemort that Harry is dead, to find her son.','s','t'],
    ['Lord Voldemort','Ralph Fiennes','Killed by his own rebounding curse.','s','v d'] ] }
],

/* The seven Horcruxes, in the order they are destroyed.
   [key, object, what it was, found, destroyed by, with, film id]
   seen: the film index (1–8) in which we first learn of it; gone: in which it is destroyed */
horcruxes: [
  ['diary',  'Tom Riddle’s diary',        'His school diary',                         'In the Chamber of Secrets',     'Harry',     'a basilisk fang',       2, 2],
  ['ring',   'Marvolo Gaunt’s ring',      'His grandfather’s ring — set with a Hallow', 'In the ruins of the Gaunt house', 'Dumbledore', 'the sword of Gryffindor', 6, 6],
  ['locket', 'Slytherin’s locket',        'Salazar Slytherin’s locket',                'Taken from Umbridge',            'Ron',       'the sword of Gryffindor', 6, 7],
  ['cup',    'Hufflepuff’s cup',          'Helga Hufflepuff’s cup',                    'Bellatrix’s vault at Gringotts', 'Hermione',  'a basilisk fang',         8, 8],
  ['diadem', 'Ravenclaw’s diadem',        'Rowena Ravenclaw’s lost diadem',            'The Room of Requirement',        'Harry & Ron', 'a fang, then cursed fire', 8, 8],
  ['harry',  'Harry',                     'Made by accident, the night of the scar',   'In Harry himself',               'Voldemort', 'his own Killing Curse',   8, 8],
  ['nagini', 'Nagini',                    'Voldemort’s snake',                         'At Voldemort’s side',            'Neville',   'the sword of Gryffindor', 7, 8]
],

hallows: [
  ['The Elder Wand', 'The most powerful wand ever made. It passes to whoever defeats its owner. Dumbledore won it from the dark wizard Grindelwald; Draco disarmed Dumbledore, so it became Draco’s; Harry took Draco’s wand at Malfoy Manor, so it became Harry’s — though Voldemort was holding it. That is why it would not kill him.', 'wand'],
  ['The Resurrection Stone', 'Brings back shades of the dead. Set into the ring Horcrux; Dumbledore hid it in the first Snitch Harry ever caught (“I open at the close”). Harry uses it on his walk into the forest, to see his parents, Sirius and Lupin, then drops it.', 'stone'],
  ['The Cloak of Invisibility', 'The one that never fades. Handed down the Potter family; Dumbledore gave it to Harry in his first Christmas at Hogwarts.', 'cloak']
],

/* Snape, in the order it happened, not the order we learn it. */
snape: [
  ['1970s', 'A poor, lonely boy falls in love with his neighbour, Lily Evans. At Hogwarts she is sorted into Gryffindor and he into Slytherin; James Potter and Sirius Black bully him.'],
  ['1980', 'Now a Death Eater, he overhears part of the prophecy and reports it to Voldemort — who decides it means Lily’s son.'],
  ['1981', 'He begs Voldemort to spare Lily and Dumbledore to protect her. Both fail. He turns spy for Dumbledore, for her sake.'],
  ['1991 – 97', 'He protects Harry year after year while treating him with contempt, because Harry has James’s face and Lily’s eyes.'],
  ['1997', 'On Dumbledore’s orders, he kills Dumbledore, who is dying anyway, to keep Draco from doing it and to keep Voldemort’s trust.'],
  ['1998', 'As headmaster, he secretly sends Harry the sword. Voldemort kills him for the Elder Wand. His last word to Harry is a request: “Look at me.” He wants to see Lily’s eyes.']
],

board: [
  ['Harry Potter', 'alive', 'Married to Ginny. Three children: James, Albus Severus and Lily.'],
  ['Ron & Hermione', 'alive', 'Married, with two children, Rose and Hugo.'],
  ['Draco Malfoy', 'alive', 'A nod across the platform. His son is Scorpius.'],
  ['Neville Longbottom', 'alive', 'Killed Nagini. A hero of the battle.'],
  ['Ginny Weasley', 'alive', 'Married to Harry.'],
  ['Hagrid', 'alive', 'Carried Harry out of the forest.'],
  ['Albus Dumbledore', 'dead', 'Year six, on the Astronomy Tower — at his own request.'],
  ['Severus Snape', 'dead', 'Killed in the boathouse by Nagini, on Voldemort’s order.'],
  ['Sirius Black', 'dead', 'Year five, in the Department of Mysteries.'],
  ['Remus Lupin & Tonks', 'dead', 'The Battle of Hogwarts. They leave a baby son.'],
  ['Fred Weasley', 'dead', 'The Battle of Hogwarts.'],
  ['Dobby', 'dead', 'Shell Cottage, after saving them from Malfoy Manor.'],
  ['Cedric Diggory', 'dead', 'Year four, in the graveyard.'],
  ['Lord Voldemort', 'dead', 'His own curse, rebounding, at the end of the battle.']
],

glossary: [
  ['Muggle', 'A person with no magic. Muggle-born: a witch or wizard with non-magical parents, like Hermione.'],
  ['Pure-blood', 'From an all-wizard family. Voldemort’s followers think only they deserve magic. “Mudblood” is their slur for Muggle-borns.'],
  ['Death Eaters', 'Voldemort’s followers. They carry the Dark Mark, a skull and snake, burned on the arm.'],
  ['The Order of the Phoenix', 'Dumbledore’s secret society against Voldemort.'],
  ['Horcrux', 'An object holding a piece of a soul, split by murder. While one survives, its maker can’t die.'],
  ['Patronus', 'A silver guardian conjured from a happy memory; the only defence against Dementors. Harry’s is a stag, like his father’s; Snape’s is a doe, like Lily’s.'],
  ['Dementors', 'Hooded guards of Azkaban who feed on happiness and can suck out a soul.'],
  ['The Unforgivable Curses', 'Imperius (control), Cruciatus (torture), Avada Kedavra (death).'],
  ['Pensieve', 'A stone basin that lets you step inside a memory.'],
  ['Polyjuice Potion', 'Turns you into someone else for an hour.'],
  ['Portkey', 'An ordinary object enchanted to carry whoever touches it somewhere else.'],
  ['Quidditch', 'Wizard sport on broomsticks. Catch the Golden Snitch and the game ends.']
],

after: [
  { t:'Fantastic Beasts', years:'2016 · 2018 · 2022', m:'beasts',
    text:`Three prequel films set in 1926 to 1932. Newt Scamander, the shy author of a textbook Harry uses in year one, gets pulled into the rise of the dark wizard Gellert Grindelwald, whom a young Albus Dumbledore once loved and had sworn not to fight. The series stopped after three of a planned five films.` },
  { t:'The Cursed Child', years:'2016 · on stage', m:'clock',
    text:`A two-part play set nineteen years later. Harry’s son Albus Severus and Draco’s son Scorpius become best friends, steal a Time-Turner and make a mess of history. A story, not a film.` },
  { t:'HBO’s Harry Potter', years:'25 December 2026', m:'hbo', key:true,
    text:`A new series on HBO and HBO Max that tells the story again from the start, a book per season, with a new cast. Season one is Harry Potter and the Philosopher’s Stone in eight episodes: Dominic McLaughlin as Harry, Arabella Stanton as Hermione, Alastair Stout as Ron, John Lithgow as Dumbledore, Paapa Essiedu as Snape, Janet McTeer as McGonagall and Nick Frost as Hagrid.` }
]
};
