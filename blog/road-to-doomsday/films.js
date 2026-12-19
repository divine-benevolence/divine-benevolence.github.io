/* ═══════════════════════════════════════════════════════════════════════
   THE ROAD TO DOOMSDAY — the words.

   Everything the page shows comes from this file; index.html only draws it.
   Edit freely: add a film, fix a line, move a character.

   films[]   one entry per film, in release order (US dates)
     id      anchor on the page (#iron-man)
     t       title;  lines: how the title breaks on the poster
     date    'YYYY-MM-DD'
     ph      phase number
     m       poster motif (see MOTIFS in index.html)
     pal     poster colours: [top, bottom, glow, main, second, light]
     need    how much it matters for Doomsday: 3 essential, 2 helpful, 1 optional
     when    where or when it is set, only when that is a surprise
     stones  Infinity Stones it shows: space mind reality power time soul
     line    one line under the title
     story   at most two paragraphs
     why     why it matters for Doomsday
     post    the scene after the credits that matters (optional)
     cast    [name, alias, actor, note, tags]  tags: n new · d dies · v villain ·
             r returns · D confirmed for Doomsday

   tv[]      the few Disney+ series the films lean on, slotted in after `after`
   board[]   where everyone stands on the eve of Doomsday
   ═══════════════════════════════════════════════════════════════════════ */
window.MCU = {

phases: {
  1: { name: 'Phase One', sub: 'Avengers Assemble', years: '2008 – 2012',
       text: `Four heroes get a film each, and one man in an eye-patch keeps turning up after the credits. Everything is building to a single team-up.` },
  2: { name: 'Phase Two', sub: 'The Stones Appear', years: '2013 – 2015',
       text: `The heroes go home and get complicated. Quietly, each film hides a glowing stone, and a purple giant in a floating chair starts collecting them.` },
  3: { name: 'Phase Three', sub: 'Civil War to the Snap', years: '2016 – 2019',
       text: `The team splits in two just before the biggest threat it has ever faced arrives. Eleven films, ending with the most-watched finale in cinema history.` },
  4: { name: 'Phase Four', sub: 'After the Blip', years: '2021 – 2022',
       text: `Half the universe has come back after five years gone. The old guard is dead or retired, new heroes take their names, and the multiverse cracks open.` },
  5: { name: 'Phase Five', sub: 'Other Worlds', years: '2023 – 2025',
       text: `The planned villain is written out, other studios’ universes leak in, and two rival teams both want to be called the Avengers.` },
  6: { name: 'Phase Six', sub: 'The Multiverse Collides', years: '2025 – 2027',
       text: `The Fantastic Four arrive from another Earth, the X-Men come with them, and a man in an iron mask steps out of the dark.` }
},

sagas: {
  1: { name: 'The Infinity Saga', years: '2008 – 2019', text: `Twenty-three films about six stones and the Titan who wanted them.` },
  4: { name: 'The Multiverse Saga', years: '2021 – 2027', text: `Time breaks, universes collide, and everyone who ever wore a Marvel costume is suddenly in play.` }
},

films: [

/* ───────────────────────────── PHASE ONE ───────────────────────────── */
{ id:'iron-man', t:'Iron Man', lines:['IRON','MAN'], date:'2008-05-02', ph:1, m:'ironman', need:1,
  pal:['#4a0d0b','#0c0505','#ff9d4a','#f2b544','#8c2a1c','#c9f6ff'],
  line:`A weapons dealer builds his way out of a cave.`,
  story:[
`Billionaire arms-maker Tony Stark is ambushed in Afghanistan with his own missiles and wakes up in a cave, an electromagnet wired to a car battery keeping shrapnel out of his heart. His captors, a gang called the Ten Rings, order him to build them a missile. With a fellow prisoner, Yinsen, he builds a suit of armour instead and fights his way out. Yinsen does not make it.`,
`Home again, Tony shuts down Stark Industries’ weapons business, shrinks the magnet into a glowing arc reactor in his chest and refines the suit — and learns that his mentor, Obadiah Stane, has been selling to both sides and ordered the ambush. Stane steals the reactor for a suit of his own; Tony and Pepper Potts beat him. At the press conference, Tony skips the cover story: “I am Iron Man.”` ],
  why:`It started everything — and the man who played Tony for eleven years is the villain of Doomsday. The Ten Rings, a faceless gang here, get their own film in 2021.`,
  post:`Nick Fury steps out of the shadows: “I’m here to talk to you about the Avengers Initiative.”`,
  cast:[
    ['Tony Stark','Iron Man','Robert Downey Jr.','Genius, billionaire, now a superhero in public.','n'],
    ['Pepper Potts','','Gwyneth Paltrow','His assistant; later runs the company, and marries him.','n'],
    ['James Rhodes','Rhodey','Terrence Howard','Tony’s Air Force friend. Don Cheadle takes over from film three.','n'],
    ['Obadiah Stane','Iron Monger','Jeff Bridges','The mentor who wanted Tony dead.','v d'],
    ['Nick Fury','','Samuel L. Jackson','Director of S.H.I.E.L.D., the spy agency that ties the films together.','n'] ] },

{ id:'incredible-hulk', t:'The Incredible Hulk', lines:['THE','INCREDIBLE','HULK'], date:'2008-06-13', ph:1, m:'hulk', need:1,
  pal:['#0f2a12','#040805','#7dff6a','#6bdc4f','#2e6b2a','#e9ffe0'],
  line:`A scientist on the run from his own pulse.`,
  story:[
`Bruce Banner, caught in a gamma-radiation experiment for the US Army, now turns into the Hulk whenever his heart rate spikes. He hides in a Brazilian favela hunting for a cure, while General Thaddeus “Thunderbolt” Ross hunts him to turn the Hulk into a weapon. Betty Ross — the general’s daughter and Bruce’s love — takes his side.`,
`Ross pumps a soldier, Emil Blonsky, full of an old super-soldier serum and then Banner’s blood; with the help of a scientist named Samuel Sterns, Blonsky becomes the Abomination and tears through Harlem until the Hulk stops him. Sterns is splashed with that blood in the chaos and his head starts to swell. That loose thread waits seventeen years.` ],
  why:`General Ross becomes President Ross and turns into the Red Hulk in Captain America: Brave New World (2025), where Sterns is the villain. Mark Ruffalo takes over as Bruce from 2012.`,
  post:`Tony Stark walks into a bar and tells General Ross, “We’re putting a team together.”`,
  cast:[
    ['Bruce Banner','Hulk','Edward Norton','Mark Ruffalo plays him from The Avengers on.','n'],
    ['Thaddeus Ross','“Thunderbolt”','William Hurt','The general who hunts him. Harrison Ford plays him in 2025.','n'],
    ['Betty Ross','','Liv Tyler','Bruce’s love; she resurfaces in 2025.','n'],
    ['Emil Blonsky','Abomination','Tim Roth','A soldier who wanted to be the monster.','v'],
    ['Samuel Sterns','','Tim Blake Nelson','Becomes the Leader, the villain of Brave New World.','n'] ] },

{ id:'iron-man-2', t:'Iron Man 2', lines:['IRON','MAN 2'], date:'2010-05-07', ph:1, m:'ironman2', need:1,
  pal:['#3d0f19','#08060a','#ff5a6e','#e8b84a','#8f1f32','#d8fbff'],
  line:`The suit is public, and its battery is killing him.`,
  story:[
`Tony has told the world he is Iron Man, and he is dying: the palladium core of his arc reactor is poisoning his blood. The government wants the suit, rival arms-maker Justin Hammer wants to copy it, and Ivan Vanko — the son of a scientist Tony’s father cheated — builds his own reactor and attacks him at the Monaco Grand Prix with electric whips.`,
`S.H.I.E.L.D. steps in. Its agent Natasha Romanoff has been undercover as Tony’s assistant, and Nick Fury hands him his late father Howard’s research; hidden in the plan of an old Stark Expo is a new element, which Tony builds to replace the poison. His friend Rhodey takes a suit and becomes War Machine, and together they destroy Vanko’s drone army.` ],
  why:`It introduces Black Widow, whose sacrifice in Endgame matters, and War Machine.`,
  post:`Agent Coulson finds a hammer stuck in a crater in New Mexico.`,
  cast:[
    ['Natasha Romanoff','Black Widow','Scarlett Johansson','A Russian-trained spy now working for S.H.I.E.L.D.','n'],
    ['James Rhodes','War Machine','Don Cheadle','Rhodey, now in armour of his own.','n'],
    ['Ivan Vanko','Whiplash','Mickey Rourke','Revenge for his father, with electric whips.','v d'],
    ['Howard Stark','','John Slattery','Tony’s father, seen on old film. Killed in 1991 — remember that.',''] ] },

{ id:'thor', t:'Thor', lines:['THOR'], date:'2011-05-06', ph:1, m:'thor', need:2,
  pal:['#13284f','#05070d','#7fc8ff','#b8c4d6','#7a4a2a','#eaf6ff'],
  line:`A god thrown out of heaven, and his jealous brother.`,
  story:[
`Thor, heir to the throne of Asgard, wrecks a fragile truce with the Frost Giants out of sheer arrogance. His father Odin strips him of his power and banishes him to Earth, and sends his hammer, Mjölnir, after him with a spell: only someone worthy can lift it. Thor lands in the New Mexico desert, in front of astrophysicist Jane Foster.`,
`At home his brother Loki discovers he is not Odin’s son at all — he is a Frost Giant baby Odin took in — and schemes to take the throne, sending a killing machine to finish Thor. Thor offers his life to save the people around him, which makes him worthy; the hammer flies back. He beats Loki and smashes the Bifröst, the rainbow bridge, to stop him — cutting himself off from Jane. Loki lets go and falls into the void.` ],
  why:`Loki is born here, and Loki is the most important character of the whole Multiverse Saga. He is in Doomsday.`,
  post:`Nick Fury shows a scientist the Tesseract, a glowing blue cube. Loki is watching through the scientist’s eyes.`,
  stones:['space'],
  cast:[
    ['Thor','','Chris Hemsworth','The god of thunder, learning humility.','n D'],
    ['Loki','','Tom Hiddleston','The adopted brother, the trickster, the heart of it all.','n D'],
    ['Odin','','Anthony Hopkins','King of Asgard, father of both.','n'],
    ['Jane Foster','','Natalie Portman','The scientist Thor falls for.','n'],
    ['Clint Barton','Hawkeye','Jeremy Renner','An archer watching from a crane, in a cameo.','n'] ] },

{ id:'first-avenger', t:'Captain America: The First Avenger', lines:['CAPTAIN','AMERICA'], date:'2011-07-22', ph:1, m:'firstavenger', need:3, when:'1942 – 1945',
  pal:['#3a2a1a','#0d0906','#ffcf8a','#b3262e','#1f3b73','#efe6cf'],
  line:`A skinny kid from Brooklyn, and a dance he never got.`,
  story:[
`1942. Steve Rogers, a frail kid turned away by the army again and again, is picked by Dr. Abraham Erskine for an experiment: a serum that makes him the peak of human strength and speed. Erskine is assassinated minutes later, so Steve is put in a star-spangled costume and sent on tour selling war bonds — until he walks behind enemy lines alone to rescue 400 soldiers, including his best friend, Bucky Barnes.`,
`With agent Peggy Carter and gear from Howard Stark, he leads a commando unit against HYDRA, the Nazis’ science division, run by the Red Skull and powered by the Tesseract. Bucky falls from a train into a ravine. Steve crashes the Skull’s bomber into the Arctic to save New York, promising Peggy over the radio that he’ll take her dancing. He wakes up seventy years later, in 2011.` ],
  why:`Steve and Peggy’s missing dance is the heart of Steve’s story — Endgame finally gives it to them, and the final Doomsday trailer shows Loki interrupting it. Bucky’s fall sets up The Winter Soldier.`,
  post:`Nick Fury, in modern Times Square: “You’ve been asleep, Cap. For almost seventy years.”`,
  stones:['space'],
  cast:[
    ['Steve Rogers','Captain America','Chris Evans','The man the serum chose because he was good.','n D'],
    ['Peggy Carter','','Hayley Atwell','The British agent he loves.','n D'],
    ['Bucky Barnes','','Sebastian Stan','His best friend since childhood.','n D'],
    ['Johann Schmidt','Red Skull','Hugo Weaving','HYDRA’s leader, lost to the Tesseract. Not gone for good.','v'],
    ['Howard Stark','','Dominic Cooper','Tony’s father, young.','n'] ] },

{ id:'avengers', t:'The Avengers', lines:['THE','AVENGERS'], date:'2012-05-04', ph:1, m:'avengers', need:3,
  pal:['#0d1f3d','#05060c','#7fb2ff','#d9a441','#a22a2a','#e8f2ff'],
  line:`Six heroes, one portal over New York.`,
  story:[
`Loki returns, steals the Tesseract from S.H.I.E.L.D. and uses a glowing sceptre to turn Hawkeye and others into his puppets. An unseen master has lent him an alien army, the Chitauri, in exchange for the cube. Nick Fury assembles Iron Man, Captain America, Thor, Black Widow, Hawkeye and Bruce Banner — now played by Mark Ruffalo.`,
`They bicker, and Loki lets himself be captured just to tear them apart from inside; Agent Coulson is killed, and that is what finally makes them a team. In the Battle of New York the Hulk smashes Loki into the floor, Natasha closes the portal with the sceptre, and Tony flies a nuclear missile through it into space — glimpsing the fleet beyond — before falling back to Earth.` ],
  why:`Endgame sends the heroes back to this exact battle, and in the confusion the 2012 Loki escapes with the Tesseract. That one escape creates the Loki series — and the multiverse.`,
  post:`Loki’s master turns to camera and smiles: Thanos.`,
  stones:['space','mind'],
  cast:[
    ['Nick Fury','','Samuel L. Jackson','Puts the team together.',''],
    ['Bruce Banner','Hulk','Mark Ruffalo','Now played by Ruffalo: “I’m always angry.”','r'],
    ['Clint Barton','Hawkeye','Jeremy Renner','Mind-controlled, then freed.',''],
    ['Phil Coulson','','Clark Gregg','The agent whose death unites them.','d'],
    ['Thanos','','Damion Poitier','Seen for a second. Josh Brolin plays him from 2014.','n v'] ] },

/* ───────────────────────────── PHASE TWO ───────────────────────────── */
{ id:'iron-man-3', t:'Iron Man 3', lines:['IRON','MAN 3'], date:'2013-05-03', ph:2, m:'ironman3', need:1,
  pal:['#3b1208','#090403','#ffb15a','#ff7a2e','#ffd166','#fff1d6'],
  line:`Panic attacks, a fake terrorist and forty suits.`,
  story:[
`After New York, Tony cannot sleep. He has panic attacks and has built dozens of suits. A terrorist called the Mandarin is bombing America; when Tony threatens him on TV, his Malibu house is blown into the sea. Stranded in Tennessee with a broken suit, Tony learns the Mandarin is a stage actor, Trevor Slattery, fronting for Aldrich Killian, whose Extremis treatment makes soldiers regenerate — and explode.`,
`Killian kidnaps Pepper and the President. Tony and Rhodey storm his oil rig with every suit Tony has built, and Pepper, injected with Extremis, finishes Killian herself. Tony blows up his whole collection as a promise to her, has the shrapnel taken out of his chest and throws the old reactor into the sea. The suit, he decides, was never what made him Iron Man.` ],
  why:`Mostly skippable. The fake Mandarin is paid off in Shang-Chi, where the real leader of the Ten Rings shows up.`,
  cast:[
    ['Tony Stark','','Robert Downey Jr.','Fighting his own nerves.',''],
    ['Aldrich Killian','','Guy Pearce','The real villain behind the Mandarin.','v d'],
    ['Trevor Slattery','“The Mandarin”','Ben Kingsley','An actor playing a terrorist. Returns in Shang-Chi.','n'] ] },

{ id:'dark-world', t:'Thor: The Dark World', lines:['THOR','THE DARK','WORLD'], date:'2013-11-08', ph:2, m:'darkworld', need:1,
  pal:['#2a0b12','#060306','#ff3b4e','#e3243b','#5d6b8a','#ffd9de'],
  line:`Nine worlds line up, and a red mist wakes.`,
  story:[
`Thousands of years ago, the Dark Elves led by Malekith tried to snuff out the universe with the Aether, a red, liquid weapon. Now the Nine Realms are lining up, and Jane Foster, wandering through a rift in London, absorbs the Aether into her body. Thor takes her to Asgard; Malekith attacks, and Thor’s mother Frigga dies protecting her.`,
`Thor breaks Loki out of prison to help him, and Loki appears to die saving Thor’s life. Thor beats Malekith in Greenwich and turns down the throne. In the last shot, Odin on the throne smiles — it is Loki in disguise.` ],
  why:`Skippable, except for two facts: the Aether is the Reality Stone, and Loki is secretly ruling Asgard.`,
  post:`The Aether is handed to a collector of rare things. “One down. Five to go.”`,
  stones:['reality'],
  cast:[
    ['Frigga','','Rene Russo','Thor and Loki’s mother.','d'],
    ['Malekith','','Christopher Eccleston','Leader of the Dark Elves.','v d'],
    ['Loki','','Tom Hiddleston','Fakes his death, takes the throne.',''] ] },

{ id:'winter-soldier', t:'Captain America: The Winter Soldier', lines:['THE WINTER','SOLDIER'], date:'2014-04-04', ph:2, m:'wintersoldier', need:3,
  pal:['#16202b','#05070a','#9fc3e6','#d0322f','#8c99a8','#eef4fa'],
  line:`The friend he lost comes back with a metal arm.`,
  story:[
`Steve works for S.H.I.E.L.D. in Washington, still catching up on seventy lost years. Nick Fury is gunned down in the street by a masked assassin with a metal arm, and Steve discovers that HYDRA never died: it has grown inside S.H.I.E.L.D. since the war. Its plan, Project Insight, is three new flying aircraft carriers that will shoot dead millions of people its algorithm flags as future threats.`,
`The assassin is Bucky Barnes. He survived his fall in 1945 and was brainwashed by the Soviets into the Winter Soldier. With Natasha and a new friend, the former paratrooper Sam Wilson — Falcon — Steve brings the carriers down, and S.H.I.E.L.D. with them. Bucky, half-remembering who he is, drags Steve out of the river and disappears. Fury faked his death.` ],
  why:`Essential. Steve, Bucky and Sam are the three men of the Captain America story: Sam ends up carrying the shield, and Bucky ends up on the New Avengers. All three are in Doomsday.`,
  post:`A HYDRA officer holds Loki’s sceptre. In cells nearby, two experiments: a pair of twins.`,
  cast:[
    ['Sam Wilson','Falcon','Anthony Mackie','A veteran with mechanical wings. The future Captain America.','n D'],
    ['Bucky Barnes','The Winter Soldier','Sebastian Stan','Seventy years as a brainwashed killer.','r D'],
    ['Alexander Pierce','','Robert Redford','The HYDRA man running S.H.I.E.L.D.','v d'],
    ['Natasha Romanoff','','Scarlett Johansson','Steve’s partner on the run.',''] ] },

{ id:'guardians', t:'Guardians of the Galaxy', lines:['GUARDIANS','OF THE','GALAXY'], date:'2014-08-01', ph:2, m:'gotg', need:2,
  pal:['#2b0f3a','#07040c','#ff8a3d','#ff8a3d','#3ad1ff','#ffe8c9'],
  line:`Five losers, one orb, a cassette tape.`,
  story:[
`Peter Quill was abducted from Earth as a boy in 1988, the night his mother died. Now he is a space outlaw who calls himself Star-Lord and still plays her mixtape, Awesome Mix Vol. 1. He steals an orb that everyone in the galaxy wants and lands in prison with Gamora (an assassin raised by Thanos), Drax (whose family was murdered), Rocket (a talking, genetically altered raccoon) and Groot (a tree who only says “I am Groot”).`,
`The orb holds the Power Stone. A Kree fanatic, Ronan, takes it to wipe out the planet Xandar; the five misfits grab the stone together, sharing its power long enough to destroy him. Groot dies shielding the others and regrows from a cutting in a pot.` ],
  why:`It introduces the Guardians, Gamora and Nebula as Thanos’s daughters, and the Power Stone. The family Thanos breaks in Infinity War is this one.`,
  stones:['power'],
  cast:[
    ['Peter Quill','Star-Lord','Chris Pratt','A kid from Missouri who grew up in space.','n'],
    ['Gamora','','Zoe Saldaña','Thanos’s adopted daughter.','n'],
    ['Rocket','','Bradley Cooper','A raccoon who hates being called one. Voice.','n'],
    ['Groot','','Vin Diesel','“I am Groot.” Voice.','n'],
    ['Nebula','','Karen Gillan','Gamora’s bitter adopted sister.','n'],
    ['Thanos','','Josh Brolin','Seen properly for the first time.','v'] ] },

{ id:'age-of-ultron', t:'Avengers: Age of Ultron', lines:['AGE OF','ULTRON'], date:'2015-05-01', ph:2, m:'ultron', need:2,
  pal:['#2a0e0e','#06070a','#ff4040','#a9b4c2','#5b4636','#ffe2e2'],
  line:`Tony builds a peacekeeper. It wants humans gone.`,
  story:[
`The Avengers take Loki’s sceptre back from HYDRA. Inside its gem, Tony and Bruce find a mind, and use it to finish Tony’s planetary defence program, Ultron — which wakes up, decides peace means the end of humanity, and escapes into the internet. Ultron recruits the Maximoff twins from Sokovia: Pietro, who is very fast, and Wanda, who can bend minds and energy. Wanda’s visions send the Hulk rampaging through Johannesburg.`,
`Ultron builds a perfect body around the gem; the Avengers steal it and Thor’s lightning brings it to life as Vision, an android who can lift Thor’s hammer. Ultron lifts an entire Sokovian city into the sky to drop it like a meteor. The team evacuates it, Pietro dies saving Clint, and the city is destroyed. Thor leaves to investigate the stones. Steve and Natasha start training new recruits.` ],
  why:`Vision and Wanda arrive, and the gem in Vision’s forehead is the Mind Stone. The ruin of Sokovia is what turns the world against the Avengers in Civil War.`,
  post:`Thanos takes an empty golden glove from a vault. “Fine. I’ll do it myself.”`,
  stones:['mind'],
  cast:[
    ['Ultron','','James Spader','An AI that saw the internet and chose extinction.','n v d'],
    ['Wanda Maximoff','Scarlet Witch','Elizabeth Olsen','Starts as an enemy, ends as an Avenger.','n'],
    ['Pietro Maximoff','Quicksilver','Aaron Taylor-Johnson','Her twin.','n d'],
    ['Vision','','Paul Bettany','Built by Ultron, born an Avenger.','n'] ] },

{ id:'ant-man', t:'Ant-Man', lines:['ANT-MAN'], date:'2015-07-17', ph:2, m:'antman', need:2,
  pal:['#3a0f14','#06040a','#ff5d5d','#e83a3a','#38d6c4','#ffe7e7'],
  line:`A burglar, a shrinking suit, a very small universe.`,
  story:[
`Scott Lang, a good-hearted burglar fresh out of prison who just wants to see his daughter Cassie, is recruited by Hank Pym — the original Ant-Man — to steal back Pym’s shrinking technology. Pym’s old protégé, Darren Cross, has rebuilt it as an armoured suit, the Yellowjacket, and plans to sell it to HYDRA. Pym’s daughter, Hope van Dyne, trains Scott to shrink, fight and command ants.`,
`They pull off the heist. In the final fight Scott shrinks past the subatomic into the Quantum Realm, the strange world below all sizes where Hank’s wife Janet was lost decades ago — and he finds his way back, the first person ever to do it.` ],
  why:`The Quantum Realm becomes the time machine in Endgame. Scott is in Doomsday, and his grown-up daughter Cassie is glimpsed in its final trailer.`,
  post:`Hope sees the new Wasp suit. Elsewhere, Steve and Sam have found Bucky.`,
  cast:[
    ['Scott Lang','Ant-Man','Paul Rudd','A thief with a heart.','n D'],
    ['Hank Pym','','Michael Douglas','The first Ant-Man.','n'],
    ['Hope van Dyne','','Evangeline Lilly','Hank’s daughter; the Wasp from 2018.','n'],
    ['Cassie Lang','','Abby Ryder Fortson','Scott’s daughter. Kathryn Newton plays her grown up.','n'] ] },

/* ───────────────────────────── PHASE THREE ─────────────────────────── */
{ id:'civil-war', t:'Captain America: Civil War', lines:['CIVIL','WAR'], date:'2016-05-06', ph:3, m:'civilwar', need:3,
  pal:['#1a1d2e','#07070a','#ffb84d','#c9302c','#2b4f8f','#f3efe6'],
  line:`Whose side are you on?`,
  story:[
`After a mission in Lagos goes wrong and civilians die, the world’s governments write the Sokovia Accords to put the Avengers under UN control. Tony, wracked with guilt over Sokovia, signs; Steve refuses. A bomb at the signing in Vienna kills the King of Wakanda, and it is pinned on Bucky. Steve breaks the law to protect him, and the team splits — Tony, Rhodey, Natasha, Vision, Wakanda’s Prince T’Challa and a teenage Spider-Man against Steve, Bucky, Sam, Wanda, Clint and Ant-Man — and fights it out at a German airport.`,
`The man behind it is Helmut Zemo, a Sokovian colonel who lost his family and wants the Avengers to destroy each other. In Siberia he shows Tony a tape: in 1991, the brainwashed Bucky killed Tony’s parents. Tony attacks. Steve and Bucky beat him; Steve drops his shield and walks away. The Avengers are finished as a team — and that is how Thanos finds them.` ],
  why:`Essential. This is why there were no Avengers when Thanos came. It also introduces Black Panther and Spider-Man.`,
  post:`Bucky goes back into the ice in Wakanda until they can undo his programming.`,
  cast:[
    ['T’Challa','Black Panther','Chadwick Boseman','A prince who becomes king when his father is killed.','n'],
    ['Peter Parker','Spider-Man','Tom Holland','A fifteen-year-old from Queens recruited by Tony.','n'],
    ['Helmut Zemo','','Daniel Brühl','A man with no powers who broke the Avengers.','n v'],
    ['Thaddeus Ross','','William Hurt','The general, now Secretary of State, pushing the Accords.','r'],
    ['Bucky Barnes','','Sebastian Stan','The reason for all of it.',''] ] },

{ id:'doctor-strange', t:'Doctor Strange', lines:['DOCTOR','STRANGE'], date:'2016-11-04', ph:3, m:'strange', need:2,
  pal:['#2b1236','#06040a','#ffa53a','#ffa53a','#46ff9c','#fff0d9'],
  line:`A surgeon loses his hands and finds magic.`,
  story:[
`Stephen Strange, a brilliant and arrogant neurosurgeon, wrecks his hands in a car crash. Hunting for a cure, he ends up at Kamar-Taj in Nepal, where a sorcerer called the Ancient One shows him the truth: there is magic, there are other dimensions — a multiverse — and Earth is protected by sorcerers. He studies obsessively and takes an amulet, the Eye of Agamotto, which can turn back time. It holds the Time Stone.`,
`A rogue sorcerer, Kaecilius, wants to hand Earth to Dormammu, a being from the Dark Dimension. The Ancient One is killed. Strange traps Dormammu in a time loop and lets himself be killed over and over — “Dormammu, I’ve come to bargain” — until Dormammu gives up and leaves. Strange’s ally Mordo, disgusted at the bent rules, walks away.` ],
  why:`Strange holds the Time Stone in Infinity War, and later it is Strange’s spell that tears the multiverse open in No Way Home.`,
  stones:['time'],
  cast:[
    ['Stephen Strange','Doctor Strange','Benedict Cumberbatch','A surgeon turned sorcerer.','n'],
    ['Wong','','Benedict Wong','Librarian, friend, later Sorcerer Supreme.','n'],
    ['The Ancient One','','Tilda Swinton','Strange’s teacher.','n d'],
    ['Karl Mordo','','Chiwetel Ejiofor','The ally who turns away.','n'] ] },

{ id:'guardians-2', t:'Guardians of the Galaxy Vol. 2', lines:['GUARDIANS','VOL. 2'], date:'2017-05-05', ph:3, m:'gotg2', need:1,
  pal:['#3b1047','#0a0414','#ff6ad5','#ff6ad5','#5ef0ff','#ffe8f7'],
  line:`Peter meets his father. His father is a planet.`,
  story:[
`The Guardians are now heroes for hire, with Baby Groot in tow. A mysterious man saves them from a fleet they have angered: Ego, Peter’s father, a god-like Celestial whose body is a living planet. Peter learns to use his father’s power, until Ego reveals that he planted seeds on thousands of worlds to consume them — and that he gave Peter’s mother the tumour that killed her.`,
`Peter destroys Ego from within. Yondu, the space pirate who kidnapped Peter as a boy but raised him, dies saving him: “He may have been your father, boy, but he wasn’t your daddy.” Gamora and her sister Nebula make peace over their hatred of Thanos.` ],
  why:`Optional. Mantis joins the team, and the Guardians become a family — which is what Thanos breaks.`,
  cast:[
    ['Ego','','Kurt Russell','A living planet.','n v d'],
    ['Yondu','','Michael Rooker','The pirate who was Peter’s real father.','d'],
    ['Mantis','','Pom Klementieff','An empath who joins the team.','n'] ] },

{ id:'homecoming', t:'Spider-Man: Homecoming', lines:['SPIDER-MAN','HOMECOMING'], date:'2017-07-07', ph:3, m:'homecoming', need:2,
  pal:['#123069','#050812','#ff4b4b','#e23b3b','#2a5bd7','#ffe5e5'],
  line:`A kid in Queens waits for Tony Stark to call.`,
  story:[
`After the airport fight, Peter Parker is back in Queens, stopping bike thieves in a suit Tony made him and waiting for the Avengers to call. He stumbles onto Adrian Toomes, a salvage contractor driven out of business by Damage Control — the government agency that cleans up after superhero battles — who now sells weapons built from alien scrap and flies a winged suit as the Vulture.`,
`Peter overreaches and nearly sinks a ferry full of people, and Tony takes the suit back. In a homemade costume, Peter stops Toomes stealing from an Avengers plane, and saves his life. Toomes turns out to be the father of Peter’s prom date. Peter turns down a place on the Avengers; Aunt May walks in on him in the suit.` ],
  why:`It builds Peter’s world in Queens — Ned, MJ, Aunt May, Happy — and Damage Control, which becomes the villain of Brand New Day.`,
  cast:[
    ['Peter Parker','Spider-Man','Tom Holland','Fifteen, eager, in over his head.',''],
    ['Adrian Toomes','Vulture','Michael Keaton','A working man turned arms dealer.','n v'],
    ['Ned Leeds','','Jacob Batalon','Peter’s best friend, the “guy in the chair”.','n'],
    ['Michelle “MJ” Jones','','Zendaya','A sharp, sardonic classmate.','n'],
    ['May Parker','','Marisa Tomei','Peter’s aunt.',''] ] },

{ id:'ragnarok', t:'Thor: Ragnarok', lines:['THOR','RAGNAROK'], date:'2017-11-03', ph:3, m:'ragnarok', need:2,
  pal:['#2a0d3d','#09040f','#ff4fd8','#ff4fd8','#47e6ff','#fff0fb'],
  line:`The hammer breaks; the god of thunder doesn’t.`,
  story:[
`Thor unmasks Loki, who has been ruling Asgard disguised as Odin. They find their real father in Norway, and he dies — releasing his firstborn, Hela, the goddess of death, whom he had locked away. Hela crushes Mjölnir in one hand and takes Asgard. Thor is thrown onto Sakaar, a junkyard planet run by a game-show tyrant, and forced to fight in the arena against the Hulk, missing since Sokovia.`,
`Thor, the Hulk, Loki and a hard-drinking Asgardian warrior, Valkyrie, escape back to Asgard. Thor learns that his power never came from the hammer. Unable to beat Hela, he lets a fire giant destroy Asgard itself — Ragnarök — so that its people can escape on a ship. Thor loses an eye and becomes king of a people with no home.` ],
  why:`It sets up Infinity War’s opening on that refugee ship and turns Thor into the funny, battered king he is today.`,
  post:`An enormous ship blocks out the stars in front of the Asgardians.`,
  cast:[
    ['Hela','','Cate Blanchett','The goddess of death, Odin’s first child.','n v d'],
    ['Valkyrie','','Tessa Thompson','The last of an elite guard.','n'],
    ['Odin','','Anthony Hopkins','Dies on a cliff in Norway.','d'],
    ['Bruce Banner','Hulk','Mark Ruffalo','Two years as Hulk, cheered in an arena.',''] ] },

{ id:'black-panther', t:'Black Panther', lines:['BLACK','PANTHER'], date:'2018-02-16', ph:3, m:'blackpanther', need:3,
  pal:['#25103d','#07040d','#b47bff','#a970ff','#d9c26b','#efe6ff'],
  line:`A king, a hidden nation, a cousin with a claim.`,
  story:[
`T’Challa comes home to Wakanda to be crowned. The world thinks Wakanda is a poor farming nation; it is secretly the most advanced country on Earth, built on a meteorite of vibranium, the strongest metal there is. An American soldier, Erik “Killmonger” Stevens, arrives with a gift — the body of an arms dealer — and a claim: he is T’Challa’s cousin, son of a prince T’Challa’s father killed. He challenges for the throne and throws T’Challa off a waterfall.`,
`Killmonger plans to ship Wakandan weapons to oppressed people everywhere. The mountain tribe of M’Baku saves T’Challa’s life; with his sister Shuri, a teenage inventor, his general Okoye and his former love Nakia, he returns and defeats Killmonger, who chooses to die free. T’Challa decides Wakanda will open itself to the world.` ],
  why:`Essential for Doomsday’s Wakandan team. Shuri is the Black Panther now, and she and M’Baku are both in Doomsday.`,
  post:`T’Challa speaks to the UN. In a Wakandan hut, Bucky wakes, freed of his programming.`,
  cast:[
    ['Shuri','','Letitia Wright','The princess who builds everything.','n D'],
    ['M’Baku','','Winston Duke','Leader of the mountain tribe; rival, then ally.','n D'],
    ['Erik Killmonger','','Michael B. Jordan','A villain with a point.','n v d'],
    ['Okoye','','Danai Gurira','General of the royal guard.','n'],
    ['Ramonda','','Angela Bassett','The Queen Mother.','n'] ] },

{ id:'infinity-war', t:'Avengers: Infinity War', lines:['INFINITY','WAR'], date:'2018-04-27', ph:3, m:'infinitywar', need:3,
  pal:['#2a0f3f','#060409','#ffc24a','#e7b13d','#6d3a96','#fff4d6'],
  line:`He snaps his fingers. Half of everything is gone.`,
  story:[
`Thanos believes the universe is dying of overpopulation, and that he can save it by wiping out half of all life with a snap of his fingers — once he holds all six stones. He takes the Power Stone, slaughters half the Asgardian refugees, kills Loki and takes the Space Stone. In a cave of curiosities he takes Reality; on the planet Vormir he throws Gamora, the one person he loves, off a cliff to earn the Soul Stone.`,
`The Avengers are still split. Tony, Doctor Strange and Spider-Man fly to Thanos’s dead home world with the Guardians; Strange looks at 14,000,605 possible futures and finds one where they win, then hands Thanos the Time Stone to save Tony’s life. Thor forges a new axe, Stormbreaker. In Wakanda, Thanos tears the Mind Stone out of Vision’s head; Thor buries the axe in his chest, not his head. Thanos snaps. Spider-Man, Strange, T’Challa, Bucky, Wanda, Sam and most of the Guardians crumble to dust.` ],
  why:`Essential. The villain wins. Every story since happens in the shadow of this film.`,
  post:`Nick Fury, turning to dust, sends one last message on an old pager. On the screen: a red-and-blue star.`,
  stones:['space','mind','reality','power','time','soul'],
  cast:[
    ['Thanos','','Josh Brolin','He believes he is saving the universe.','v'],
    ['Gamora','','Zoe Saldaña','Sacrificed for the Soul Stone.','d'],
    ['Loki','','Tom Hiddleston','Killed by Thanos in the first scene. This version stays dead.','d'],
    ['Vision','','Paul Bettany','The Mind Stone is ripped from him.','d'],
    ['Stephen Strange','','Benedict Cumberbatch','Gives up the stone for one future in fourteen million.',''] ] },

{ id:'ant-man-wasp', t:'Ant-Man and the Wasp', lines:['ANT-MAN','AND THE','WASP'], date:'2018-07-06', ph:3, m:'antwasp', need:2,
  pal:['#3d2a08','#0b0703','#ffd54a','#ffc83a','#d9413a','#fff6dc'],
  line:`A rescue mission thirty years deep.`,
  story:[
`Scott is under house arrest for joining Steve in Germany, with three days to go, when he dreams Janet van Dyne’s memories — Hank’s wife, lost in the Quantum Realm for thirty years. Hank and Hope, now fugitives with a lab that shrinks into a suitcase, realise Janet is reaching out through Scott and race to build a tunnel to bring her home. They are hunted by Ghost, a woman named Ava Starr who flickers through walls and whose body is coming apart.`,
`Hank goes in and brings Janet back. Then, in the scene after the credits, Scott shrinks into the Quantum Realm to collect healing energy for Ava — and while he is down there, Thanos snaps. Hank, Hope and Janet turn to dust, and Scott is stranded.` ],
  why:`Ghost goes on to join the Thunderbolts and is in Doomsday. And Scott, stuck in the Quantum Realm, is about to accidentally save the universe.`,
  cast:[
    ['Hope van Dyne','The Wasp','Evangeline Lilly','Her own suit, her own wings.',''],
    ['Janet van Dyne','','Michelle Pfeiffer','The first Wasp, back after thirty years.','n'],
    ['Ava Starr','Ghost','Hannah John-Kamen','In constant pain; not really a villain.','n D'] ] },

{ id:'captain-marvel', t:'Captain Marvel', lines:['CAPTAIN','MARVEL'], date:'2019-03-08', ph:3, m:'captainmarvel', need:2, when:'1995',
  pal:['#0f1f48','#06070f','#ffd24a','#ffcf3a','#d93a3a','#fff7d6'],
  line:`The pilot who forgot her name.`,
  story:[
`1995. Vers is a soldier of the alien Kree Empire, with photon blasts in her fists and no memory of her past. Captured by the Skrulls — shape-shifters the Kree call terrorists — she escapes and crash-lands through the roof of a video shop on Earth, where she teams up with a young S.H.I.E.L.D. agent with two good eyes: Nick Fury.`,
`She learns she is Carol Danvers, a US Air Force pilot who absorbed the energy of an experimental engine powered by the Tesseract. The Kree took her and lied to her, and the Skrulls are refugees. Carol breaks the Kree’s control, turns on her commander and leaves Earth to find the Skrulls a home — giving Fury a pager for emergencies. Fury loses his eye to a cat.` ],
  why:`It explains the pager, and introduces Carol, one of the most powerful heroes there is, and Monica Rambeau, a little girl here who grows up with powers of her own.`,
  post:`2018: Carol turns up at Avengers headquarters. “Where’s Fury?”`,
  stones:['space'],
  cast:[
    ['Carol Danvers','Captain Marvel','Brie Larson','Human, Kree and a living battery.','n'],
    ['Nick Fury','','Samuel L. Jackson','Younger, de-aged, still with both eyes.',''],
    ['Monica Rambeau','','Akira Akbar','A child here; Teyonah Parris plays her grown up.','n'],
    ['Talos','','Ben Mendelsohn','A Skrull general.','n'] ] },

{ id:'endgame', t:'Avengers: Endgame', lines:['ENDGAME'], date:'2019-04-26', ph:3, m:'endgame', need:3, when:'2018 → 2023',
  pal:['#1f0d33','#05040a','#ffcc55','#e6b44a','#7a42c8','#fff6dd'],
  line:`Whatever it takes.`,
  story:[
`The survivors find Thanos on a quiet farm planet. He has already destroyed the stones, so the snap cannot be undone; Thor cuts off his head. Five years pass. Steve runs grief groups, Natasha holds together what is left, Thor is a drunk recluse, Clint is a killer. Then Scott escapes the Quantum Realm — for him it has been five hours — and realises it can be used to travel through time.`,
`The “time heist” sends teams back to borrow the stones: New York in 2012, Asgard in 2013, two planets in 2014. Natasha dies on Vormir for the Soul Stone. In 2012, the Loki of that time grabs the Tesseract and vanishes. Bruce snaps everyone back — and the Thanos of 2014 follows the heroes to the present. Every returned hero comes through the portals (“Avengers… assemble”), Steve lifts Thor’s hammer, and Tony takes the stones and snaps Thanos’s army away: “I am Iron Man.” Tony dies. Steve returns the stones to their places and stays in the past to live his life with Peggy; he comes back an old man and gives his shield to Sam.` ],
  why:`Essential. The Loki who escaped in 2012 creates the multiverse; Steve’s life with Peggy is exactly where the first Doomsday teaser picks him up.`,
  stones:['space','mind','reality','power','time','soul'],
  cast:[
    ['Tony Stark','Iron Man','Robert Downey Jr.','Snaps, saves everyone, dies.','d'],
    ['Natasha Romanoff','','Scarlett Johansson','Gives her life for the Soul Stone.','d'],
    ['Steve Rogers','','Chris Evans','Finally gets his dance, and a whole life.','D'],
    ['Sam Wilson','','Anthony Mackie','Handed the shield.','D'],
    ['Thor','','Chris Hemsworth','Leaves Earth with the Guardians.','D'],
    ['Thanos','','Josh Brolin','Both versions dead.','d v'] ] },

{ id:'far-from-home', t:'Spider-Man: Far From Home', lines:['FAR FROM','HOME'], date:'2019-07-02', ph:3, m:'farfromhome', need:2, when:'2024 — the films now run five years ahead',
  pal:['#1c2d26','#05080a','#6dffb8','#5df0a8','#7a3df0','#e8fff4'],
  line:`A hero from “another Earth”, and a secret everyone hears.`,
  story:[
`Eight months after the Blip — what the world calls the five years half of everyone was gone — Peter is mourning Tony and wants nothing but a school trip to Europe and a chance to tell MJ he likes her. Nick Fury drafts him to fight giant “Elementals” alongside Quentin Beck, a hero who says he comes from another Earth. Peter gives Beck EDITH, Tony’s AI glasses, which command an army of drones.`,
`Beck is a fraud: an ex-Stark employee whose monsters are drone-projected illusions. Peter beats him in London, and he and MJ get together. But Beck had recorded a last message. It frames Spider-Man for his murder, and it reveals who Spider-Man is, broadcast to the world: “Spider-Man’s name is Peter Parker.”` ],
  why:`It leads straight into No Way Home. The “other Earth” here was a lie — the real multiverse arrives two years later.`,
  post:`The Nick Fury we have been watching was a Skrull, Talos, in disguise.`,
  cast:[
    ['Quentin Beck','Mysterio','Jake Gyllenhaal','A special-effects man with a grudge.','n v d'],
    ['MJ','','Zendaya','Peter’s girlfriend now.',''],
    ['J. Jonah Jameson','','J.K. Simmons','The ranting news host who tells the world.','n'] ] },

/* ───────────────────────────── PHASE FOUR ──────────────────────────── */
{ id:'black-widow', t:'Black Widow', lines:['BLACK','WIDOW'], date:'2021-07-09', ph:4, m:'blackwidow', need:3, when:'2016, after Civil War',
  pal:['#2a0608','#050304','#ff3b3b','#e0232b','#6d6d78','#ffe3e3'],
  line:`A spy goes home to a family that was never real.`,
  story:[
`On the run after Civil War, Natasha is pulled back into her past. The Red Room — the Soviet programme that took girls and trained them into assassins — is still running, and its master, General Dreykov, whom she thought she had killed, controls his “Widows” with a chemical. Her “sister” Yelena Belova, raised beside her in a fake family in 1990s Ohio, has been freed of it, and sends Natasha the antidote.`,
`The sisters bring their fake parents back together — Alexei, a washed-up Soviet super-soldier who calls himself the Red Guardian, and Melina, a Red Room scientist — and bring down the Red Room’s flying base. Dreykov dies; the Widows are freed, among them his own daughter, Antonia, the masked fighter called Taskmaster.` ],
  why:`Essential for Doomsday. Yelena, Red Guardian and Taskmaster are founding members of the Thunderbolts, and Yelena leads them. Yelena and Alexei are in Doomsday.`,
  post:`At Natasha’s grave, a woman named Valentina tells Yelena who killed her sister: Clint Barton.`,
  cast:[
    ['Yelena Belova','','Florence Pugh','Natasha’s sister in everything but blood.','n D'],
    ['Alexei Shostakov','Red Guardian','David Harbour','The Soviet answer to Captain America, gone to seed.','n D'],
    ['Melina Vostokoff','','Rachel Weisz','A scientist who played their mother.','n'],
    ['Antonia Dreykov','Taskmaster','Olga Kurylenko','Copies any fighter she watches.','n'],
    ['Valentina Allegra de Fontaine','','Julia Louis-Dreyfus','A powerful operator who collects broken heroes.','n'] ] },

{ id:'shang-chi', t:'Shang-Chi and the Legend of the Ten Rings', lines:['SHANG-CHI'], date:'2021-09-03', ph:4, m:'shangchi', need:2,
  pal:['#0f2236','#04070b','#4fd3ff','#4fd3ff','#e8423a','#e4f8ff'],
  line:`A valet with a past, and a father with ten rings.`,
  story:[
`Shaun, a San Francisco valet, is attacked on a bus by assassins after a pendant his mother left him. He is really Shang-Chi, son of Xu Wenwu, a warlord who has lived a thousand years thanks to ten mystical rings — and whose organisation, the Ten Rings, is the real one behind Tony Stark’s kidnapping (the “Mandarin” of Iron Man 3 was an actor). Wenwu hears his dead wife calling him from behind a sealed gate in her hidden home village, Ta Lo.`,
`The voice is a lure from a soul-eating creature trapped behind the gate. Shang-Chi and his sister Xialing fight their father; Wenwu, finally seeing the truth, dies giving his son the rings, and Shang-Chi kills the creature with the help of a great water dragon. Wong recruits him.` ],
  why:`Shang-Chi is in Doomsday.`,
  post:`Wong, Bruce Banner and Carol Danvers study the rings: they are sending a signal out into space. Xialing takes over the Ten Rings.`,
  cast:[
    ['Shang-Chi','','Simu Liu','Trained as an assassin, chose to be a valet.','n D'],
    ['Xu Wenwu','','Tony Leung','A conqueror who just wanted his wife back.','n v d'],
    ['Katy','','Awkwafina','His best friend.','n'],
    ['Xialing','','Meng’er Zhang','His sister, now running the Ten Rings.','n'] ] },

{ id:'eternals', t:'Eternals', lines:['ETERNALS'], date:'2021-11-05', ph:4, m:'eternals', need:1,
  pal:['#2d220d','#070604','#ffd27a','#f0c060','#6a4a1a','#fff5de'],
  line:`Earth is an egg, and it is about to hatch.`,
  story:[
`Seven thousand years ago, a towering cosmic being called Arishem the Celestial sent ten immortal Eternals to protect humanity from monsters, with one rule: never interfere in human wars. After the Blip, the monsters return, and Sersi learns the truth. Earth is an egg. A Celestial named Tiamut is growing inside it, and the sudden return of billions of lives has set off its birth, which will destroy the planet.`,
`Their leader Ajak is murdered by Ikaris, who wants the birth to happen. The others link their powers through Sersi, who turns Tiamut to stone as it rises; its hand and head are left sticking out of the Indian Ocean. Arishem takes Sersi and two others into space to judge whether humanity deserves to live.` ],
  why:`Mostly skippable, except that Tiamut’s frozen body — “Celestial Island” — becomes the source of a new metal the world fights over in Brave New World.`,
  post:`Thanos’s brother Eros arrives. And a voice off-screen asks a man about the cursed sword in his hands: “Mr. Whitman?”`,
  cast:[
    ['Sersi','','Gemma Chan','Can turn anything into anything.','n'],
    ['Ikaris','','Richard Madden','The flying Superman of the team, and the traitor.','n v d'],
    ['Ajak','','Salma Hayek','Their leader.','n d'],
    ['Arishem','','David Kaye','A Celestial. Voice.','n'] ] },

{ id:'no-way-home', t:'Spider-Man: No Way Home', lines:['NO WAY','HOME'], date:'2021-12-17', ph:4, m:'nowayhome', need:3,
  pal:['#151a3b','#05060d','#ff6a4a','#e23b3b','#3b7bff','#ffe9e2'],
  line:`A spell to make the world forget.`,
  story:[
`With his name public and half the world believing he murdered Mysterio, Peter’s life collapses; he, MJ and Ned are all rejected from MIT. He asks Doctor Strange for a spell to make everyone forget he is Spider-Man, then keeps changing the terms in the middle of it. The spell breaks — and people from other universes who know Spider-Man’s secret start coming through: Doctor Octopus, the Green Goblin, Electro, Sandman, the Lizard.`,
`Instead of sending them home to die, Peter tries to cure them. The Goblin kills Aunt May (“With great power, there must also come great responsibility”). Two more Peter Parkers arrive — the Spider-Men of the two earlier film series — and the three of them cure the villains on the Statue of Liberty. As the multiverse tears open around them, Peter asks Strange to make the whole world forget Peter Parker ever existed. MJ and Ned no longer know him. The last shot: Peter alone in a cheap flat, sewing a suit.` ],
  why:`Essential. Brand New Day picks up exactly here, four years on.`,
  cast:[
    ['Peter Parker','Spider-Man','Tom Holland','Saves everyone, loses everyone.',''],
    ['May Parker','','Marisa Tomei','Dies at the Goblin’s hands.','d'],
    ['Norman Osborn','Green Goblin','Willem Dafoe','From the 2002 film’s universe.','r v'],
    ['MJ & Ned','','Zendaya · Jacob Batalon','Forget him completely.',''],
    ['Stephen Strange','','Benedict Cumberbatch','His spell started it all.',''] ] },

{ id:'multiverse-of-madness', t:'Doctor Strange in the Multiverse of Madness', lines:['MULTIVERSE','OF MADNESS'], date:'2022-05-06', ph:4, m:'mom', need:3,
  pal:['#3a0a14','#070306','#ff3a5c','#e0233f','#8f2cff','#ffe0e6'],
  line:`What happens when two universes touch.`,
  story:[
`America Chavez, a teenager who can punch star-shaped holes between universes but cannot control it, lands in Strange’s world with monsters on her heels. The one sending them is Wanda Maximoff — after WandaVision, corrupted by the Darkhold, a book of evil magic, and now fully the Scarlet Witch — who wants America’s power to reach a universe where the twin boys she imagined are real.`,
`Strange and America escape to Earth-838, where a council of heroes called the Illuminati — among them Professor Charles Xavier, played by Patrick Stewart, a Reed Richards and a Captain Carter — explain what their own Strange did: he caused an incursion, a collision between two universes that destroys both. Wanda kills the Illuminati. America learns to control her power; Wanda, seeing her sons fear her, brings a mountain down on herself to destroy every copy of the Darkhold.` ],
  why:`Essential vocabulary. An “incursion” — two universes colliding and destroying each other — is the threat the multiverse story is building to. It also shows Patrick Stewart’s Xavier inside the Marvel films for the first time. Elizabeth Olsen has said she is not in Doomsday.`,
  post:`A woman from another dimension, Clea, grabs Strange: he has caused an incursion, and has to fix it. His third eye opens.`,
  cast:[
    ['Wanda Maximoff','Scarlet Witch','Elizabeth Olsen','The villain this time. Fate unknown.','v'],
    ['America Chavez','','Xochitl Gomez','Can travel between universes.','n'],
    ['Charles Xavier','Professor X (Earth-838)','Patrick Stewart','The first X-Man in the Marvel Studios films.','n d'],
    ['Clea','','Charlize Theron','A sorceress who recruits Strange.','n'],
    ['Wong','','Benedict Wong','Now Sorcerer Supreme.',''] ] },

{ id:'love-and-thunder', t:'Thor: Love and Thunder', lines:['LOVE AND','THUNDER'], date:'2022-07-08', ph:4, m:'lovethunder', need:2,
  pal:['#3a1650','#0a0614','#ff8ad8','#9fd3ff','#ff7ab8','#fff0fa'],
  line:`A god-killer, an old flame and a daughter.`,
  story:[
`Thor has been travelling with the Guardians. Gorr, a man whose god let his daughter die, has taken up a cursed sword and is killing gods one after another; he kidnaps the children of New Asgard. Thor discovers that his old love Jane Foster now wields a rebuilt Mjölnir as the Mighty Thor — while dying of cancer, because the hammer drains the strength her treatment needs.`,
`Thor, Jane, Valkyrie and Korg chase Gorr to Eternity, a being at the centre of the universe that grants one wish. Jane dies in Thor’s arms. Gorr, instead of wishing every god dead, wishes his daughter back to life, and dies asking Thor to look after her. Thor adopts the girl, Love.` ],
  why:`Thor is a father now. Love is with him in his Doomsday teaser.`,
  post:`Zeus sends his son, Hercules, after Thor. Jane arrives in Valhalla.`,
  cast:[
    ['Jane Foster','Mighty Thor','Natalie Portman','A goddess for a while.','r d'],
    ['Gorr','God Butcher','Christian Bale','Grief turned to murder.','n v d'],
    ['Love','','India Rose Hemsworth','Gorr’s daughter, Thor’s now.','n'],
    ['Valkyrie','','Tessa Thompson','King of New Asgard.',''] ] },

{ id:'wakanda-forever', t:'Black Panther: Wakanda Forever', lines:['WAKANDA','FOREVER'], date:'2022-11-11', ph:4, m:'wakandaforever', need:3,
  pal:['#1a1830','#05050b','#c9b5ff','#e9e6ff','#2c6fa8','#ffffff'],
  line:`A nation mourns a king and meets one from the sea.`,
  story:[
`King T’Challa dies of an illness his sister Shuri could not cure — the film’s farewell to Chadwick Boseman, who died in 2020. A year later, the world is scrambling for vibranium. When the US finds some under the Atlantic, Namor, the centuries-old king of Talokan — a hidden underwater nation whose people fled there from the Spanish conquest — sinks the team and demands Wakanda help him find the scientist who built the detector: Riri Williams, a student at MIT.`,
`Queen Ramonda dies in Talokan’s attack on Wakanda. Shuri recreates the herb that grants the Panther’s powers, becomes the new Black Panther, and beats Namor in single combat — then spares him, and the two nations become wary allies.` ],
  why:`Essential. The Wakanda-and-Fantastic-Four Doomsday teaser shows Shuri, M’Baku and Namor.`,
  post:`T’Challa had a son with Nakia, being raised quietly in Haiti. His name is Prince T’Challa.`,
  cast:[
    ['Shuri','Black Panther','Letitia Wright','The new Black Panther.','D'],
    ['Namor','','Tenoch Huerta Mejía','King of Talokan, a god to his people.','n D'],
    ['Ramonda','','Angela Bassett','Queen to the end.','d'],
    ['M’Baku','','Winston Duke','A steady voice on the council.','D'],
    ['Riri Williams','','Dominique Thorne','A teenage genius in a homemade suit.','n'] ] },

/* ───────────────────────────── PHASE FIVE ──────────────────────────── */
{ id:'quantumania', t:'Ant-Man and the Wasp: Quantumania', lines:['QUANTUMANIA'], date:'2023-02-17', ph:5, m:'quantumania', need:1,
  pal:['#1a0f3a','#05040e','#5ef0ff','#ff5ad1','#5ef0ff','#f2fbff'],
  line:`The villain that was. Know him, then forget him.`,
  story:[
`Scott is a minor celebrity with a memoir. His daughter Cassie, now a scientist herself, has built a device to contact the Quantum Realm; it misfires and pulls the whole family — Scott, Cassie, Hope, Hank and Janet — down into it. Janet confesses what she never told them: in her thirty years there, she befriended and then trapped a stranded traveller named Kang the Conqueror, a man who has wiped out entire timelines.`,
`Kang forces Scott to steal back the power core of his ship. The realm’s people rise up, Cassie leads the rebellion, and Scott and Hope push Kang into his own core.` ],
  why:`Kang was meant to be the great villain of this whole saga. After the actor Jonathan Majors was convicted of assault in December 2023, Marvel dropped him and rebuilt the saga around Doctor Doom instead. You can skip this one.`,
  post:`Hundreds of Kangs gather in council. Then Loki, in the 1900s, watches a Kang variant on stage.`,
  cast:[
    ['Kang the Conqueror','','Jonathan Majors','Written out of the story.','n v'],
    ['Cassie Lang','','Kathryn Newton','Grown up, with a suit of her own. In the Doomsday trailer.','r'],
    ['Janet van Dyne','','Michelle Pfeiffer','Kept a big secret.',''] ] },

{ id:'guardians-3', t:'Guardians of the Galaxy Vol. 3', lines:['GUARDIANS','VOL. 3'], date:'2023-05-05', ph:5, m:'gotg3', need:1,
  pal:['#2a1a0a','#080503','#ffad42','#8a5a2b','#45d0c0','#fff1dd'],
  line:`Rocket’s story, and the last song.`,
  story:[
`Peter Quill is drinking himself numb: the Gamora who came forward from 2014 in Endgame never knew him, and has joined the space pirates. A golden being, Adam Warlock, attacks the Guardians and nearly kills Rocket, and a kill-switch in Rocket’s body stops anyone from healing him. To save him the team must break into the company that built him, and we see Rocket’s past: a baby raccoon cut open and rebuilt by the High Evolutionary, a scientist trying to engineer a perfect society.`,
`The Guardians save Rocket, rescue the High Evolutionary’s creations — children and animals alike — and bring his ship down. Then the team goes its separate ways. Peter goes home to Earth to see his grandfather; Rocket leads a new team of Guardians.` ],
  why:`Optional for Doomsday; it closes the Guardians’ story for now.`,
  post:`“The legendary Star-Lord will return.”`,
  cast:[
    ['Rocket','','Bradley Cooper','His whole past, finally told. Voice.',''],
    ['The High Evolutionary','','Chukwudi Iwuji','A creator with a god complex.','n v'],
    ['Adam Warlock','','Will Poulter','Born to kill, decides not to.','n'],
    ['Gamora (2014)','','Zoe Saldaña','The Gamora from before she knew Peter.',''] ] },

{ id:'the-marvels', t:'The Marvels', lines:['THE','MARVELS'], date:'2023-11-10', ph:5, m:'themarvels', need:2,
  pal:['#1a1240','#06050f','#ffd65a','#ffcf3a','#ff6ab5','#fff7e0'],
  line:`Three heroes who keep trading places.`,
  story:[
`Carol Danvers; Monica Rambeau, the little girl from Captain Marvel, grown up with energy powers she got in WandaVision; and Kamala Khan, a Jersey City teenager and Carol’s biggest fan, find their powers tangled: whenever one of them uses hers, two of them swap places across space. The cause is Dar-Benn, a Kree leader tearing holes in space to steal other planets’ air, water and sun for the Kree world Carol once wrecked.`,
`The three of them become a team and close the tear, but Monica has to stay on the far side to seal it — and is trapped in another universe.` ],
  why:`What Monica finds there: her mother, alive and a hero, and Beast — the X-Men’s Hank McCoy, played by Kelsey Grammer, last seen in the Fox X-Men films. Beast is in Doomsday. And Kamala recruits Kate Bishop, also in Doomsday.`,
  post:`In that other universe, Monica wakes beside her mother and Beast.`,
  cast:[
    ['Carol Danvers','Captain Marvel','Brie Larson','Making amends.',''],
    ['Monica Rambeau','','Teyonah Parris','Stranded in another universe.','r'],
    ['Kamala Khan','Ms. Marvel','Iman Vellani','The fan who becomes a hero.','n'],
    ['Hank McCoy','Beast','Kelsey Grammer','An X-Man, in the final scene.','r D'],
    ['Kate Bishop','','Hailee Steinfeld','Recruited for a young team.','D'] ] },

{ id:'deadpool-wolverine', t:'Deadpool & Wolverine', lines:['DEADPOOL','&','WOLVERINE'], date:'2024-07-26', ph:5, m:'deadpoolwolverine', need:3, when:'Earth-10005, the Fox X-Men universe',
  pal:['#3a0a0f','#0a0405','#ffd23a','#d81e2b','#ffd23a','#fff1d1'],
  line:`Two studios’ universes, one very rude rescue.`,
  story:[
`For twenty years the X-Men films were made by another studio, Fox, in their own universe. In that universe, Wade Wilson — Deadpool, an unkillable mercenary who knows he is in a film — is quietly washed up. The TVA, the agency that polices time from the Loki series, tells him his universe is dying: its anchor, Wolverine, died in Logan (2017), and an agent called Mr. Paradox plans to speed up the end. Deadpool searches the multiverse for a replacement and finds the “worst” Wolverine there is, a drunk who let his X-Men die.`,
`Paradox throws them into the Void, the wasteland where the TVA dumps erased things, ruled by Cassandra Nova, Charles Xavier’s psychic twin. There they meet forgotten heroes from Fox’s abandoned films — Elektra, Blade, X-23, Gambit, and Chris Evans as Johnny Storm — fight their way out, and stop Paradox’s machine. Logan stays as his new world’s anchor.` ],
  why:`It makes the Fox X-Men universe officially part of the Marvel multiverse, and puts Channing Tatum’s Gambit on screen for the first time. Gambit is in Doomsday.`,
  cast:[
    ['Wade Wilson','Deadpool','Ryan Reynolds','Talks to you directly.','n'],
    ['Logan','Wolverine','Hugh Jackman','The worst Wolverine, getting a second chance.','n'],
    ['Cassandra Nova','','Emma Corrin','Xavier’s twin, queen of the Void.','n v d'],
    ['Remy LeBeau','Gambit','Channing Tatum','A role he waited a decade to play.','n D'],
    ['Mr. Paradox','','Matthew Macfadyen','A TVA middle manager.','n v'] ] },

{ id:'brave-new-world', t:'Captain America: Brave New World', lines:['BRAVE','NEW WORLD'], date:'2025-02-14', ph:5, m:'bravenewworld', need:3,
  pal:['#1a1f3a','#06060c','#ff5a5a','#e23b3b','#2a4da8','#f3f4ff'],
  line:`The new Cap, the old general, the Red Hulk.`,
  story:[
`Sam Wilson is Captain America now, and Joaquin Torres has his wings as the new Falcon. Thaddeus Ross — the general who chased the Hulk — is now President of the United States. He wants to rebuild the Avengers, and to share the world’s new wonder-metal, adamantium, mined from Celestial Island. At a White House summit, Isaiah Bradley, a Black super-soldier the government experimented on for decades, is triggered by hidden programming to shoot at the President.`,
`Behind it is Samuel Sterns, from The Incredible Hulk — now a gamma-mutated genius, the Leader, who has been dosing Ross with tainted pills for years. When Ross loses his temper, he becomes the Red Hulk and smashes up Washington’s cherry-blossom festival until Sam talks him down. Ross resigns and goes to prison, where his daughter Betty visits him.` ],
  why:`Sam sets out to rebuild the Avengers, the team in Doomsday. And from his cell, Sterns warns that the world needs heroes, because there are other Earths, and they are coming.`,
  post:`Sterns: “There are other Earths out there. You will not be able to protect this one.”`,
  cast:[
    ['Sam Wilson','Captain America','Anthony Mackie','No serum. Just the shield and the wings.','D'],
    ['Joaquin Torres','Falcon','Danny Ramirez','Sam’s partner.','n D'],
    ['Thaddeus Ross','Red Hulk','Harrison Ford','The president with a temper.','r'],
    ['Samuel Sterns','The Leader','Tim Blake Nelson','Seventeen years later, the pay-off.','r v'],
    ['Isaiah Bradley','','Carl Lumbly','A forgotten hero, framed.','r'] ] },

{ id:'thunderbolts', t:'Thunderbolts*', lines:['THUNDER','BOLTS*'], date:'2025-05-02', ph:5, m:'thunderbolts', need:3,
  pal:['#232323','#060606','#ffe14a','#ffe14a','#3a3a3a','#f7f7f2'],
  line:`Nobody’s heroes. Then the asterisk.`,
  story:[
`Yelena Belova, empty with grief for Natasha, does dirty jobs for Valentina de Fontaine, now head of the CIA and facing impeachment. To bury the evidence, Val sends her deniable agents — Yelena, John Walker (the disgraced stand-in Captain America, now U.S. Agent), Ghost and Taskmaster — into a vault to kill each other. Taskmaster dies. A confused stranger is in the vault too: Bob, the only survivor of Val’s Sentry Project, meant to make a man with the power of a million exploding suns.`,
`Bob becomes the Sentry, a golden god — and then his darkness takes over as the Void, which swallows New Yorkers into shadows of their worst memories. Yelena, Red Guardian, Walker, Ghost and Bucky Barnes (now a congressman) save Bob not by fighting him but by stepping into his dark and refusing to leave him alone. Val, to save herself, introduces them to the world as the New Avengers. That is the asterisk.` ],
  why:`Essential. Yelena, Bucky, Bob, Walker, Red Guardian and Ghost are all in Doomsday.`,
  post:`Fourteen months later, the New Avengers are squabbling with Sam over who owns the name “Avengers” — when a ship from another universe enters Earth’s atmosphere. It carries the symbol of the Fantastic Four.`,
  cast:[
    ['Yelena Belova','','Florence Pugh','The reluctant leader.','D'],
    ['Bob Reynolds','Sentry / the Void','Lewis Pullman','The strongest man alive, and the most fragile.','n D'],
    ['Bucky Barnes','','Sebastian Stan','Congressman, then New Avenger.','D'],
    ['John Walker','U.S. Agent','Wyatt Russell','Was Captain America for a week, badly.','D'],
    ['Ava Starr','Ghost','Hannah John-Kamen','Still flickering.','D'],
    ['Alexei','Red Guardian','David Harbour','Wants a team so badly.','D'] ] },

/* ───────────────────────────── PHASE SIX ───────────────────────────── */
{ id:'fantastic-four', t:'The Fantastic Four: First Steps', lines:['FANTASTIC','FOUR'], date:'2025-07-25', ph:6, m:'fantasticfour', need:3, when:'Earth-828, a retro-future 1960s',
  pal:['#0f2a4a','#050a12','#7fd8ff','#2f7fd6','#c7ccd6','#f7f2e6'],
  line:`A family, a newborn, and a giant who eats worlds.`,
  story:[
`On another Earth, one where it is always a gleaming version of the 1960s, four astronauts were changed by cosmic rays: Reed Richards, who stretches; his wife Sue Storm, who turns invisible and throws force fields; her brother Johnny, who bursts into flame and flies; and Ben Grimm, the rocky orange Thing. They are beloved celebrity heroes, and Sue is pregnant. Then the Silver Surfer arrives, announcing that their planet will be devoured by her master, Galactus.`,
`Galactus offers to spare Earth if they give him their newborn son, Franklin, whose cosmic power could end his eternal hunger. Sue refuses, the world turns on them, and the family uses Franklin as bait to lure Galactus into a portal. Sue pushes him through with everything she has and dies of the effort; the Surfer turns on her master and goes with him; baby Franklin touches his mother and brings her back.` ],
  why:`Essential. This Earth is not ours — and since the end of Thunderbolts* the Four have arrived on ours. They are all in Doomsday, and Doom has already met their son.`,
  post:`Four years later, Sue finds Franklin sitting with a hooded stranger, an iron mask in his hand: Doctor Doom.`,
  cast:[
    ['Reed Richards','Mister Fantastic','Pedro Pascal','The smartest man in his world.','n D'],
    ['Sue Storm','Invisible Woman','Vanessa Kirby','The most powerful of the four.','n D'],
    ['Johnny Storm','Human Torch','Joseph Quinn','Flame on.','n D'],
    ['Ben Grimm','The Thing','Ebon Moss-Bachrach','A rock-skinned softie.','n D'],
    ['Franklin Richards','','—','A baby with power even Galactus wants.','n'],
    ['Galactus','','Ralph Ineson','The Devourer of Worlds.','n v'] ] },

{ id:'brand-new-day', t:'Spider-Man: Brand New Day', lines:['BRAND','NEW DAY'], date:'2026-07-31', ph:6, m:'brandnewday', need:2,
  pal:['#14193a','#05060e','#ff5ac8','#e23b3b','#ff5ac8','#ffe9f7'],
  line:`Nobody remembers Peter Parker. Someone remembers her sister.`,
  story:[
`Four years after the world forgot him, Peter Parker lives alone and is Spider-Man full time: no secret to keep, nobody to keep it from. New York keeps him busy — the Hand, Scorpion, Tombstone, and Frank Castle, the Punisher, who doesn’t share his rules. Then someone starts jumping into bystanders’ minds and steering their bodies: a possessed Scorpion hits Damage Control, and a possessed attack on Bruce Banner sets loose a full, savage Hulk.`,
`The mind-jumper is Jean Grey, played by Sadie Sink: a mutant, at war with Damage Control because her sister was taken by the department and died in its experiments. Peter takes a sniper’s bullet meant for her, and Jean keeps him alive from inside his mind; with Frank’s help he calms the Hulk. An old handshake seems to bring back Ned’s memory of Peter. MJ still doesn’t know him.` ],
  why:`Jean Grey brings the X-Men into Peter’s world. And at the very end, Peter is apparently not on Earth any more.`,
  post:`Ned’s Spider-Man tracker pings Peter’s usual route through Queens — then the signal shoots up through the sky and out into deep space.`,
  cast:[
    ['Peter Parker','Spider-Man','Tom Holland','Alone, and better at the job than ever.',''],
    ['Jean Grey','','Sadie Sink','A telepath at war with a government agency.','n'],
    ['Frank Castle','The Punisher','Jon Bernthal','A vigilante with no line he won’t cross.','n'],
    ['Bruce Banner','Hulk','Mark Ruffalo','Pushed back into the savage Hulk.',''],
    ['Ned Leeds','','Jacob Batalon','Might be starting to remember.',''] ] },

{ id:'doomsday', t:'Avengers: Doomsday', lines:['AVENGERS','DOOMSDAY'], date:'2026-12-18', ph:6, m:'doomsday', need:3, coming:true,
  pal:['#0f2a14','#030604','#5cff8a','#2f6b3a','#7c858c','#dfffe8'],
  line:`What we know before the lights go down.`,
  story:[
`Directed by Joe and Anthony Russo, who made Winter Soldier, Civil War, Infinity War and Endgame. Marvel’s own synopsis calls Doctor Doom a master of cutting-edge science and powerful magic who unleashes a cascading crisis across the entire multiverse, and says Steve Rogers and Thor are joined by a new generation of heroes in the largest assembly in history. Robert Downey Jr. plays Victor von Doom, and Marvel has not said he has anything to do with Tony Stark — treat him as a new man.`,
`The teasers showed Steve in his life in the past, holding a baby; Thor praying to his father before battle, with Love; Professor X, Magneto and Cyclops against giant mutant-hunting robots, the Sentinels; and Shuri, M’Baku and Namor alongside the Thing. The final trailer showed Loki pulling Steve and Peggy away mid-dance, Cassie Lang, Doom among witches in his kingdom, and the X-Men and Avengers lined up together against him. The story finishes a year later in Avengers: Secret Wars, due 17 December 2027.` ],
  why:`Everything on this page.`,
  cast:[
    ['Victor von Doom','Doctor Doom','Robert Downey Jr.','Scientist, sorcerer, monarch of Latveria.','n v D'],
    ['Steve Rogers','','Chris Evans','Back, from wherever his life with Peggy took him.','D'],
    ['Thor','','Chris Hemsworth','A father going to war.','D'],
    ['Charles Xavier','Professor X','Patrick Stewart','From the X-Men’s universe.','D'],
    ['Erik Lehnsherr','Magneto','Ian McKellen','His oldest friend and rival.','D'],
    ['Loki','','Tom Hiddleston','The god at the end of time.','D'] ] }
],

/* The series the films lean on. `after` is the id of the film they follow. */
tv: [
  { after:'black-widow', t:'WandaVision', date:'2021-01-15', icon:'tv',
    text:`Grieving Vision, Wanda bends a whole New Jersey town into a sitcom where he is alive and they have twin sons. She learns she is the Scarlet Witch, lets the dream go, and ends the series reading the Darkhold. Monica Rambeau gets her powers. This is why she is the villain of Multiverse of Madness.` },
  { after:'black-widow', t:'The Falcon and the Winter Soldier', date:'2021-03-19', icon:'shield',
    text:`Sam gives the shield away; the government hands it to John Walker, who disgraces it by killing a man in public. Sam takes it back and becomes Captain America, and meets Isaiah Bradley, the super-soldier history erased. Valentina recruits Walker as U.S. Agent.` },
  { after:'black-widow', t:'Loki — Season 1', date:'2021-06-09', icon:'horns', key:true,
    text:`The Loki who escaped with the Tesseract in Endgame is arrested by the TVA, the Time Variance Authority, which “prunes” anyone who strays from the one Sacred Timeline. With an agent named Mobius and Sylvie, a female Loki, he reaches the End of Time and the man who built the TVA: He Who Remains, a Kang, keeping one timeline alive to stop his other selves from waging war across realities. Sylvie kills him. Time branches into a multiverse.` },
  { after:'no-way-home', t:'Hawkeye', date:'2021-11-24', icon:'arrow',
    text:`Clint Barton trains Kate Bishop, a young archer who idolises him, while Yelena hunts him for Natasha’s death and learns the truth. Kate is in Doomsday.` },
  { after:'love-and-thunder', t:'Ms. Marvel', date:'2022-06-08', icon:'bolt',
    text:`Kamala Khan, a sixteen-year-old superfan in Jersey City, gets powers from a family bangle. In the last episode her friend Bruno finds “something different” in her genes — a mutation — and a few bars of the old X-Men cartoon theme play. The first mutant in the main Marvel universe.` },
  { after:'guardians-3', t:'Loki — Season 2', date:'2023-10-05', icon:'tree', key:true,
    text:`Without He Who Remains, the machine that holds the timelines together starts to fail, and branch after branch dies. Loki learns to move through time and tries everything to save them; in the end he walks to the End of Time and takes the seat himself, holding every timeline in his hands so they can live. The multiverse is now a tree, and Loki is its trunk. He is in Doomsday.` }
],

/* The X-Men primer: the other studio's universe, in one card. */
xmen: {
  after: 'brand-new-day',
  title: 'Meet the X-Men',
  sub: 'From the other studio’s universe, 2000 – 2020',
  text: [
`For twenty years the X-Men belonged to Fox, not Marvel Studios, and lived in their own universe. Mutants are people born with powers, feared and hunted by everyone else. Professor Charles Xavier runs a school to teach them; his oldest friend, Erik Lehnsherr — Magneto — believes mutants must rule or be wiped out. Disney bought Fox in 2019, and that universe has been leaking into this one ever since.`,
`Most of Doomsday’s X-Men come from the first trilogy: X-Men (2000), X2 (2003) and X-Men: The Last Stand (2006). Days of Future Past (2014) sent Wolverine back to 1973 to stop the Sentinels — giant mutant-hunting robots — from ever being built, and gave this team a happier future. The Sentinels are back in the Doomsday teaser.` ],
  cast: [
    ['Charles Xavier','Professor X','Patrick Stewart','The most powerful telepath alive.','D'],
    ['Erik Lehnsherr','Magneto','Ian McKellen','Bends metal; survived the camps.','D'],
    ['Scott Summers','Cyclops','James Marsden','Blasts from his eyes, held back by a visor.','D'],
    ['Raven Darkhölme','Mystique','Rebecca Romijn','A shape-shifter on Magneto’s side.','D'],
    ['Kurt Wagner','Nightcrawler','Alan Cumming','A teleporter; first seen in X2.','D'],
    ['Hank McCoy','Beast','Kelsey Grammer','Blue, brilliant; last seen in The Marvels.','D'],
    ['Remy LeBeau','Gambit','Channing Tatum','Charges cards with energy; from Deadpool & Wolverine.','D'] ]
},

/* Where everyone stands on 17 December 2026: [name, status, note, film id]
   status: alive · dead · gone · away · elsewhere · unknown */
board: [
  ['Steve Rogers','away','Lived a whole life in the past with Peggy, and handed Sam the shield as an old man. The Doomsday teasers show him back in that life.','endgame'],
  ['Tony Stark','dead','Died snapping Thanos away in 2023. Robert Downey Jr. now plays Doom.','endgame'],
  ['Natasha Romanoff','dead','Gave her life on Vormir for the Soul Stone.','endgame'],
  ['Thor','alive','Raising Love, his adopted daughter. Praying to his father before a war.','love-and-thunder'],
  ['Loki','elsewhere','At the End of Time, holding every timeline together.','loki-season-2'],
  ['Sam Wilson','alive','Captain America, rebuilding the Avengers, arguing over the name.','brave-new-world'],
  ['Bucky Barnes','alive','A congressman, and one of the New Avengers.','thunderbolts'],
  ['Yelena Belova','alive','Leads the New Avengers.','thunderbolts'],
  ['Bob Reynolds','alive','The Sentry. The most powerful being on Earth, on a good day.','thunderbolts'],
  ['Bruce Banner','alive','The savage Hulk was let loose again in Brand New Day.','brand-new-day'],
  ['Peter Parker','unknown','Forgotten by the world. His signal was last seen heading into deep space.','brand-new-day'],
  ['Shuri','alive','The Black Panther, allied with Namor’s undersea kingdom.','wakanda-forever'],
  ['Scott Lang','alive','Ant-Man, back from Kang; his daughter Cassie has a suit too.','quantumania'],
  ['Shang-Chi','alive','Holds the Ten Rings, which are signalling into space.','shang-chi'],
  ['Carol Danvers','alive','Captain Marvel.','the-marvels'],
  ['Stephen Strange','away','Off with Clea, dealing with an incursion he caused.','multiverse-of-madness'],
  ['Wanda Maximoff','unknown','Brought a mountain down on herself. Not in Doomsday.','multiverse-of-madness'],
  ['The Fantastic Four','elsewhere','Arrived on our Earth from Earth-828, with baby Franklin.','fantastic-four'],
  ['The X-Men','elsewhere','From the Fox universe. Professor X, Magneto and Cyclops face the Sentinels in the teaser.','x-men'],
  ['Wolverine','elsewhere','The anchor of his own universe, Earth-10005.','deadpool-wolverine'],
  ['Victor von Doom','unknown','Last seen with Franklin Richards, on another Earth.','fantastic-four'],
  ['Kang','gone','Defeated in the Quantum Realm, and written out of the story.','quantumania'],
  ['Thanos','dead','Both versions, 2018 and 2014.','endgame'],
  ['The Infinity Stones','gone','Destroyed by Thanos. The borrowed ones went back to their own times.','endgame']
],

/* The words the multiverse story uses. */
glossary: [
  ['The Blip', 'The five years (2018–2023) that half of all life was gone after Thanos’s snap. Since then the films have been set five years after their release dates.'],
  ['Earth-616', 'Our universe: the one most of the films happen in.'],
  ['The TVA', 'The Time Variance Authority, an office outside time that used to keep a single “Sacred Timeline” by pruning anyone who strayed. From Loki.'],
  ['Variant', 'Another version of someone from another timeline — a Loki who is a crocodile, a Wolverine who failed.'],
  ['Incursion', 'Two universes colliding. Both are destroyed. Named in Multiverse of Madness, and what the multiverse story is building towards.'],
  ['Anchor being', 'The person a universe is built around. When they die, the universe slowly dies too. From Deadpool & Wolverine.'],
  ['The Void', 'The wasteland at the end of time where the TVA dumps what it erases. (Not to be confused with the Sentry’s dark side, also called the Void.)'],
  ['Earth-828', 'The Fantastic Four’s home: a shining, retro-futurist 1960s.'],
  ['Earth-838', 'Where the Illuminati lived: Patrick Stewart’s Xavier, a Reed Richards and a Captain Carter.'],
  ['Earth-10005', 'The Fox X-Men universe: Deadpool’s home, and Wolverine’s.'],
  ['Mutants', 'People born with powers, from a gene. The X-Men are mutants; so, it turns out, is Kamala Khan.']
],

/* Short on time? */
shortlist: [
  ['endgame', `The finale of the old Avengers, and where Steve leaves for his life with Peggy.`],
  ['loki-season-2', `The last episode, “Glorious Purpose”: Loki takes his seat at the end of time.`],
  ['thunderbolts', `The New Avengers, and the scene after the credits.`],
  ['fantastic-four', `The family Doom is circling, and his first scene.`]
]
};
