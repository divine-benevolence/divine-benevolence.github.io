/* Ni Hao: what every language shares. The English side of each phrase and sign
   lives here once, so a new language is one more file like zh.js: the same ids
   with that language's words. See ../README.md. */
(function (W) {
  'use strict';
  const N = W.NIHAO = { langs: [], byId: {} };

  /* the situations, in the order they are shown */
  N.groups = [
    { id: 'basics', t: 'Hello and thank you' },
    { id: 'talk',   t: 'When you are stuck for words' },
    { id: 'way',    t: 'Getting around' },
    { id: 'hotel',  t: 'At the hotel' },
    { id: 'food',   t: 'Food and drink' },
    { id: 'shop',   t: 'Shops and money' },
    { id: 'help',   t: 'Emergencies' },
    { id: 'hear',   t: 'What you may hear back' },
    { id: 'num',    t: 'Numbers' },
  ];

  /* id: [group, English, the situation the test describes] */
  N.phrases = {
    hello:     ['basics', 'Hello', 'You walk into a small shop. Greet the owner.'],
    thanks:    ['basics', 'Thank you', 'Someone holds the door for you.'],
    welcome:   ['basics', 'You’re welcome', 'Someone has just thanked you.'],
    please:    ['basics', 'Please'],
    yes:       ['basics', 'Yes'],
    no:        ['basics', 'No'],
    excuse:    ['basics', 'Excuse me', 'You want to get a waiter’s attention.'],
    sorry:     ['basics', 'Sorry', 'You step on someone’s foot.'],
    bye:       ['basics', 'Goodbye', 'You are leaving.'],

    nounder:   ['talk', 'I don’t understand', 'Someone gives you a long answer and you catch none of it.'],
    english:   ['talk', 'Do you speak English?', 'You hope the person at the desk knows some English.'],
    slowly:    ['talk', 'Please speak slowly', 'You could follow, if only they went slower.'],
    write:     ['talk', 'Please write it down', 'You would rather see the answer on paper.'],

    hotel:     ['way', 'Where is my hotel?', 'You have your hotel’s name on a card but cannot find the building.'],
    toilet:    ['way', 'Where is the toilet?', 'You are in a café and need the bathroom.'],
    station:   ['way', 'Where is the station?', 'You want to catch a train.'],
    address:   ['way', 'Please take me to this address', 'You get into a taxi and hold up an address.'],
    airport:   ['way', 'To the airport, please', 'You get into a taxi with your suitcase. You fly home today.'],
    ticket:    ['way', 'One ticket, please', 'You are at the ticket window.'],
    stop:      ['way', 'Please stop here', 'Your taxi is about to drive past your street.'],
    lost:      ['way', 'I am lost', 'You have walked in circles for an hour.'],
    left:      ['way', 'Left'],
    right:     ['way', 'Right'],
    straight:  ['way', 'Straight on'],

    booking:   ['hotel', 'I have a reservation', 'You arrive at the front desk of your hotel.'],
    wifi:      ['hotel', 'What is the Wi-Fi password?', 'You want to get online in your room.'],
    checkout:  ['hotel', 'What time is check-out?', 'You want to know how long you can keep the room.'],

    menu:      ['food', 'The menu, please', 'You sit down in a restaurant.'],
    this:      ['food', 'This one, please', 'You point at a picture of a dish.'],
    water:     ['food', 'Water, please', 'You are thirsty.'],
    veg:       ['food', 'I am vegetarian', 'You do not eat meat or fish.'],
    nospicy:   ['food', 'Not spicy, please', 'You cannot handle chilli.'],
    peanut:    ['food', 'I am allergic to peanuts', 'A peanut could put you in hospital.'],
    tasty:     ['food', 'It is delicious', 'The cook asks how you like it.'],
    bill:      ['food', 'The bill, please', 'You have finished eating and want to pay.'],

    howmuch:   ['shop', 'How much is it?', 'There is no price on it.'],
    costly:    ['shop', 'That is too expensive', 'The price is more than you want to spend.'],
    card:      ['shop', 'Can I pay by card?', 'You are out of cash.'],
    looking:   ['shop', 'I am just looking', 'A shop assistant comes over, but you do not want to buy yet.'],

    help:      ['help', 'Help!', 'You are in danger and need people to come.'],
    ambulance: ['help', 'Call an ambulance!', 'Someone has collapsed.'],
    police:    ['help', 'Call the police!', 'Your bag has just been stolen.'],
    doctor:    ['help', 'I need a doctor', 'You have had a high fever for two days.'],
    pharmacy:  ['help', 'Where is the pharmacy?', 'You need something for a headache.'],
    passport:  ['help', 'I have lost my passport', 'Your passport is not in your bag any more.'],

    have:      ['hear', 'Yes, we have it'],
    havenot:   ['hear', 'We don’t have it'],
    there:     ['hear', 'Over there'],
    wait:      ['hear', 'One moment, please'],
    payonly:   ['hear', 'Cash only'],

    n1: ['num', '1'], n2: ['num', '2'], n3: ['num', '3'], n4: ['num', '4'], n5: ['num', '5'], n6: ['num', '6'],
    n7: ['num', '7'], n8: ['num', '8'], n9: ['num', '9'], n10: ['num', '10'], n100: ['num', '100'], n1000: ['num', '1000'],
  };

  /* phrases that could also fit a situation, so the test never offers them side by side */
  N.near = {
    hello: ['bye', 'excuse'], thanks: ['welcome', 'tasty', 'please', 'excuse'], welcome: ['thanks', 'please'], please: ['thanks', 'welcome', 'excuse'], excuse: ['sorry', 'help', 'hello', 'please', 'thanks'], sorry: ['excuse'], bye: ['thanks', 'hello'],
    nounder: ['slowly', 'write', 'english'], slowly: ['nounder', 'write', 'english'], english: ['nounder', 'slowly'], write: ['nounder', 'slowly'],
    hotel: ['lost', 'address'], lost: ['hotel', 'address', 'station'], address: ['hotel', 'lost', 'airport'], airport: ['address', 'station'], station: ['ticket', 'lost'], ticket: ['station'],
    menu: ['this', 'water'], this: ['menu'], water: ['menu', 'this'], bill: ['howmuch', 'card'], howmuch: ['costly', 'bill', 'card'], costly: ['howmuch', 'looking'], card: ['bill', 'howmuch'], looking: ['costly', 'thanks'],
    tasty: ['thanks'], help: ['police', 'ambulance'], ambulance: ['help', 'doctor'], police: ['help', 'passport'], doctor: ['ambulance', 'pharmacy', 'help'], pharmacy: ['doctor'], passport: ['police'],
  };

  /* id: [English, colour of the plate] */
  N.signs = {
    in:       ['Entrance', 'green'],
    out:      ['Exit', 'green'],
    emexit:   ['Emergency exit', 'green'],
    wc:       ['Toilet', 'blue'],
    men:      ['Men', 'blue'],
    women:    ['Women', 'red'],
    push:     ['Push', 'plain'],
    pull:     ['Pull', 'plain'],
    open:     ['Open', 'plain'],
    closed:   ['Closed', 'plain'],
    station:  ['Station', 'blue'],
    airport:  ['Airport', 'blue'],
    tickets:  ['Ticket office', 'blue'],
    hospital: ['Hospital', 'blue'],
    pharmacy: ['Pharmacy', 'green'],
    nosmoke:  ['No smoking', 'red'],
    caution:  ['Caution', 'yellow'],
    danger:   ['Danger', 'yellow'],
  };

  /* A language file calls this. Phrases arrive as
       id: [words, how to say it, spelling in Latin letters, word by word, note, { e: other English, t: text for the voice }]
     and signs as id: [words, how to say it, Latin spelling, note]. */
  N.add = function (L) {
    const list = L.phrases;
    L.phrases = Object.keys(N.phrases).filter(id => list[id]).map(id => {
      const [g, e, when] = N.phrases[id], [s, y, r, w, n, x] = list[id];
      return Object.assign({ id, g, e, when, s, y, r: r || '', w: w || '', n: n || '' }, x);
    });
    const signs = L.signs;
    L.signs = Object.keys(N.signs).filter(id => signs[id]).map(id => {
      const [e, c] = N.signs[id], [s, y, r, n, x] = signs[id];
      return Object.assign({ id, e, c, s, y, r: r || '', n: n || '' }, x);
    });
    N.langs.push(L);
    N.byId[L.id] = L;
  };
  if (typeof module !== 'undefined') module.exports = N;
}(typeof window === 'undefined' ? globalThis : window));
