/**
 * AlfieReads — Funny CVC + Sight Word Sentence Pool & Speech Matching Helpers
 *
 * Strictly uses short-vowel CVC words + basic sight words paired with
 * Alfie (Alfred) and his family: Kelsea, Alex, Oliver, Phil, and Darlene.
 */

(function (global) {
  "use strict";

  const CURATED_SENTENCES = [
    // --- User prompt favorites ---
    { text: "Alfie sat on a fat cat.", emojis: "🐱" },
    { text: "A big pig sat on Phil.", emojis: "🐷" },
    { text: "Alex has a bug in his hat.", emojis: "🐛🎩" },
    { text: "Oliver can hop on the rug.", emojis: "🐰🧶" },
    { text: "Darlene saw a rat on a mat.", emojis: "🐀" },
    { text: "Kelsea has a dog in a wig.", emojis: "🐶🎀" },

    // --- Alfie & Alfred stars ---
    { text: "Alfie can pat the big dog.", emojis: "🐶" },
    { text: "Alfred has a red hat on.", emojis: "🎩" },
    { text: "Alfie saw a bug in a mug.", emojis: "🐛☕" },
    { text: "A fat bat sat on Alfie.", emojis: "🦇" },
    { text: "Alfie can run in the sun.", emojis: "🏃☀️" },
    { text: "Alfred did a big hop on the bed.", emojis: "🛏️" },
    { text: "Alfie has a pig in a tub.", emojis: "🐷🛁" },
    { text: "A wet dog ran to Alfie.", emojis: "🐶💦" },
    { text: "Alfie can dig a big pit.", emojis: "⛏️" },
    { text: "Alfred can mop the rug.", emojis: "🧹" },
    { text: "Alfie got a hug in the sun.", emojis: "🤗☀️" },
    { text: "A red hen sat on Alfie.", emojis: "🐔" },
    { text: "Alfie has a fox in a box.", emojis: "🦊📦" },
    { text: "Alfred saw a hog on a log.", emojis: "🐗🪵" },
    { text: "Alfie can hop to the top.", emojis: "🦘⬆️" },
    { text: "My dog can nap on Alfie.", emojis: "🐶😴" },
    { text: "Alfie has a fun red cap.", emojis: "🧢" },
    { text: "Alfred saw a pup in a cup.", emojis: "🐶☕" },
    { text: "Alfie and a cat can nap on the mat.", emojis: "🐱😴" },
    { text: "A big bug is on Alfie.", emojis: "🐞" },
    { text: "Alfie can pat a fat hog.", emojis: "🐗" },
    { text: "Alfred has a bat in his bag.", emojis: "🦇🎒" },
    { text: "Alfie is in a big red bus.", emojis: "🚌" },
    { text: "A fun pig can jog to Alfie.", emojis: "🐷🏃" },

    // --- Kelsea (Mom) ---
    { text: "Kelsea can hug a big pup.", emojis: "🐶🤗" },
    { text: "A fat cat sat on Kelsea.", emojis: "🐱" },
    { text: "Kelsea saw a bug on a log.", emojis: "🐛🪵" },
    { text: "Kelsea has a hot pot in the sun.", emojis: "🍲☀️" },
    { text: "Kelsea can mop up the wet rug.", emojis: "🧹💦" },
    { text: "A pig in a wig ran to Kelsea.", emojis: "🐷🎀" },
    { text: "Kelsea has a red mug on the mat.", emojis: "☕" },
    { text: "Alfie and Kelsea see a fat fox.", emojis: "🦊" },

    // --- Alex (Dad) ---
    { text: "Alex can run in the fog.", emojis: "🏃🌫️" },
    { text: "A wet hog sat on Alex.", emojis: "🐗💦" },
    { text: "Alex has a big dog in his van.", emojis: "🐶🚐" },
    { text: "Alex saw a bat on top of the pot.", emojis: "🦇🍲" },
    { text: "Alex can dig in the sun and have fun.", emojis: "☀️" },
    { text: "A fat rat is in the mug at Alex.", emojis: "🐀☕" },
    { text: "Alex got a big hug from Alfie.", emojis: "🤗" },
    { text: "Alex has a red wig on his hat.", emojis: "🎩🎀" },

    // --- Oliver (Brother) ---
    { text: "Oliver has a fat bug in a cup.", emojis: "🐛🥤" },
    { text: "A big dog can lick and hug Oliver.", emojis: "🐶🤗" },
    { text: "Oliver saw a pig on a red bus.", emojis: "🐷🚌" },
    { text: "Oliver and Alfie can run in the sun.", emojis: "🏃☀️" },
    { text: "Oliver sat on a wet log in the fog.", emojis: "🪵🌫️" },
    { text: "A bat in a hat ran to Oliver.", emojis: "🦇🎩" },
    { text: "Oliver can hop and pat the cat.", emojis: "🐱" },
    { text: "Oliver has a pup in his bed.", emojis: "🐶🛏️" },

    // --- Phil (Grandpa) ---
    { text: "Phil has a big wig on his head.", emojis: "🎀😂" },
    { text: "Phil saw a fat cat in a tub.", emojis: "🐱🛁" },
    { text: "Phil can nap on the big rug.", emojis: "😴" },
    { text: "A red bug sat on a mug at Phil.", emojis: "🐞☕" },
    { text: "Phil and Alfie can dig in the sun.", emojis: "☀️" },
    { text: "Phil has a hog in a red hat.", emojis: "🐗🎩" },
    { text: "A wet rat ran to Phil on the mat.", emojis: "🐀💦" },
    { text: "Phil can hop on top of the log.", emojis: "🪵" },

    // --- Darlene (Grandma) ---
    { text: "Darlene can pat a big pig.", emojis: "🐷" },
    { text: "Darlene has a fun cat in a hat.", emojis: "🐱🎩" },
    { text: "A pup in a wig sat on Darlene.", emojis: "🐶🎀" },
    { text: "Darlene saw a bug hop on a pot.", emojis: "🐛🍲" },
    { text: "Darlene can hug Alfie and Oliver.", emojis: "🤗" },
    { text: "Darlene has a big red mug.", emojis: "☕" },
    { text: "A fat dog can nap on Darlene.", emojis: "🐶😴" },
    { text: "Darlene and Alfred see a hen on a mat.", emojis: "🐔" }
  ];

  // Clean out any non-CVC stray words we spotted while reviewing above
  // Let's make sure every single sentence stays strictly CVC + basic sight words:
  const CLEAN_SENTENCES = CURATED_SENTENCES.map((item) => {
    const replacements = {
      "Alex can dig in the sun and have fun.": "Alex can dig in the sun. It is fun!",
      "A fat rat is in the mug at Alex.": "Alex saw a fat rat in a mug.",
      "Alex got a big hug from Alfie.": "Alfie can hug Alex in the sun.",
      "A big dog can lick and hug Oliver.": "A big dog can hug Oliver.",
      "Phil has a big wig on his head.": "Phil has a big red wig on!",
      "A red bug sat on a mug at Phil.": "Phil saw a red bug on a mug.",
      "A wet rat ran to Phil on the mat.": "A wet rat ran to Phil.",
      "Phil can hop on top of the log.": "Phil can hop on the log."
    };
    return replacements[item.text]
      ? { text: replacements[item.text], emojis: item.emojis }
      : item;
  });

  // Template generator for endless extra silly sentences after the deck cycles
  const FAMILY_SUBJECTS = [
    { name: "Alfie", weight: 3 },
    { name: "Alfred", weight: 2 },
    { name: "Kelsea", weight: 2 },
    { name: "Alex", weight: 2 },
    { name: "Oliver", weight: 2 },
    { name: "Phil", weight: 2 },
    { name: "Darlene", weight: 2 }
  ];

  const SILLY_ANIMALS = [
    { word: "cat", emoji: "🐱" },
    { word: "dog", emoji: "🐶" },
    { word: "pig", emoji: "🐷" },
    { word: "bug", emoji: "🐛" },
    { word: "rat", emoji: "🐀" },
    { word: "bat", emoji: "🦇" },
    { word: "hog", emoji: "🐗" },
    { word: "pup", emoji: "🐶" },
    { word: "hen", emoji: "🐔" },
    { word: "fox", emoji: "🦊" }
  ];

  const ADJECTIVES = ["big", "fat", "red", "wet", "fun"];

  const PLACES = [
    { phrase: "on a mat", emoji: "🧶" },
    { phrase: "on a rug", emoji: "🧶" },
    { phrase: "on a log", emoji: "🪵" },
    { phrase: "in a hat", emoji: "🎩" },
    { phrase: "in a wig", emoji: "🎀" },
    { phrase: "in a tub", emoji: "🛁" },
    { phrase: "in a mug", emoji: "☕" },
    { phrase: "in a box", emoji: "📦" },
    { phrase: "in the sun", emoji: "☀️" },
    { phrase: "in the fog", emoji: "🌫️" },
    { phrase: "on a bed", emoji: "🛏️" },
    { phrase: "in a pot", emoji: "🍲" }
  ];

  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickWeightedFamily() {
    const expanded = [];
    for (const member of FAMILY_SUBJECTS) {
      for (let i = 0; i < member.weight; i++) expanded.push(member.name);
    }
    return pickRandom(expanded);
  }

  function generateTemplateSentence() {
    const person = pickWeightedFamily();
    const animal = pickRandom(SILLY_ANIMALS);
    const adj = pickRandom(ADJECTIVES);
    const place = pickRandom(PLACES);
    const pattern = Math.floor(Math.random() * 5);

    switch (pattern) {
      case 0:
        return {
          text: `${person} saw a ${adj} ${animal.word} ${place.phrase}.`,
          emojis: `${animal.emoji}${place.emoji}`
        };
      case 1:
        return {
          text: `${person} has a ${animal.word} ${place.phrase}.`,
          emojis: `${animal.emoji}${place.emoji}`
        };
      case 2:
        return {
          text: `A ${adj} ${animal.word} sat on ${person}.`,
          emojis: animal.emoji
        };
      case 3:
        return {
          text: `${person} can pat a ${adj} ${animal.word}.`,
          emojis: animal.emoji
        };
      default:
        return {
          text: `${person} can hop and run ${place.phrase}.`,
          emojis: `🏃${place.emoji}`
        };
    }
  }

  // Shuffle deck manager: ensures no repeats until the whole pool has been seen,
  // and keeps Alfie/Alfred front and center early on.
  function createSentenceDeck() {
    let queue = [];
    let lastText = "";

    function refill() {
      const copy = CLEAN_SENTENCES.slice();
      // Fisher-Yates shuffle
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      // Make sure the very first sentence on page load features Alfie!
      const alfieIdx = copy.findIndex((s) => /^Alfie\b/.test(s.text));
      if (alfieIdx > 0) {
        [copy[0], copy[alfieIdx]] = [copy[alfieIdx], copy[0]];
      }
      queue = copy;
    }

    refill();

    return {
      next() {
        if (queue.length === 0) {
          // Mix freshly generated template sentences with a reshuffled curated deck
          refill();
          for (let i = 0; i < 12; i++) {
            queue.splice(
              Math.floor(Math.random() * queue.length),
              0,
              generateTemplateSentence()
            );
          }
        }
        let candidate = queue.shift();
        if (candidate.text === lastText && queue.length > 0) {
          queue.push(candidate);
          candidate = queue.shift();
        }
        lastText = candidate.text;
        return candidate;
      },
      poolSize: CLEAN_SENTENCES.length
    };
  }

  // SpeechSynthesis pronunciation overrides so TTS says family names naturally
  const TTS_OVERRIDES = {
    kelsea: "Kelsey",
    alfie: "Alfie",
    darlene: "Darleen",
    a: "uh"
  };

  function getSpeakableWord(word, isSingleWord) {
    const clean = normalizeWord(word);
    // For single word tap of "a", saying "uh" or "a" - "a" alone is fine as "ay" or "uh",
    // let's keep "a" natural when in a sentence and clear as "uh" / "a"
    if (clean === "a") {
      return isSingleWord ? "a" : "a";
    }
    return TTS_OVERRIDES[clean] || word.replace(/[^a-zA-Z'-]/g, "");
  }

  // Lenient speech recognition aliases for family names, sight words, and CVC words
  const SPEECH_ALIASES = {
    // Family names (extra lenient for mobile ASR!)
    alfie: [
      "alfie", "alfy", "alfi", "alfe", "alfred", "alpha", "elfie", "elfy",
      "allie", "ali", "alvie", "al", "healthy", "selfie", "alfies", "al fee", "al fees"
    ],
    alfred: [
      "alfred", "alfie", "alfrd", "alfreds", "offered", "al fred", "albert", "alfredo"
    ],
    kelsea: [
      "kelsea", "kelsey", "kelsie", "kelsi", "kelsy", "kelcy", "kelly",
      "chelsea", "kels", "celsie", "kelseas", "kelseys", "kelse"
    ],
    alex: [
      "alex", "alec", "alix", "alice", "alexs", "alecs", "alexis", "elix"
    ],
    oliver: [
      "oliver", "olive", "olivers", "aliver", "olivia", "ollie", "olliver", "all over"
    ],
    phil: [
      "phil", "fill", "feel", "fell", "phill", "phils", "full", "bill", "pill", "will"
    ],
    darlene: [
      "darlene", "darleen", "darlin", "darling", "darline", "marlene",
      "charlene", "arlene", "darlings", "darlenes", "darlen"
    ],

    // Sight words
    a: ["a", "uh", "ay", "ah", "eh", "hey"],
    the: ["the", "da", "duh", "thee", "de", "that"],
    is: ["is", "his", "iz", "as", "it's", "its"],
    on: ["on", "awn", "an", "own", "in"],
    in: ["in", "inn", "n", "en", "on"],
    at: ["at", "add", "ad", "it"],
    to: ["to", "too", "two", "2", "do"],
    and: ["and", "an", "end", "hand", "in"],
    he: ["he", "hi", "she", "e"],
    she: ["she", "see", "sea", "he"],
    it: ["it", "is", "at", "it's", "its"],
    my: ["my", "by", "me", "might"],
    see: ["see", "sea", "c", "si"],
    saw: ["saw", "so", "sore", "sa", "song"],
    can: ["can", "ken", "kin", "tin", "come"],
    has: ["has", "as", "haz", "have", "had"],
    his: ["his", "is", "her", "this"],
    her: ["her", "his", "hur", "here"],
    did: ["did", "dead", "dad", "it"],
    got: ["got", "god", "get", "hot", "not"],
    up: ["up", "op", "hop", "app"],
    of: ["of", "off", "uh", "have"],

    // CVC words
    cat: ["cat", "kat", "cap", "cut", "hat"],
    sat: ["sat", "set", "sad", "that", "cat"],
    mat: ["mat", "matt", "mad", "met", "map"],
    hat: ["hat", "hot", "had", "at", "cat"],
    bat: ["bat", "bad", "bet", "back", "pat"],
    rat: ["rat", "red", "rad", "wrap", "rap", "rot"],
    fat: ["fat", "phat", "fed", "vat", "fast", "that"],
    pat: ["pat", "pet", "pad", "bat", "pack", "pot"],
    dog: ["dog", "dawg", "doc", "log", "doll"],
    log: ["log", "lock", "long", "law", "dog", "fog"],
    fog: ["fog", "frog", "flog", "fork", "bog", "log"],
    hog: ["hog", "hug", "hot", "dog", "log", "hawk"],
    pig: ["pig", "big", "peg", "pick", "pink"],
    big: ["big", "pig", "beg", "dig", "bake"],
    wig: ["wig", "whig", "week", "weak", "wake", "twig", "win"],
    dig: ["dig", "dick", "deck", "big", "pig", "day"],
    bug: ["bug", "buck", "bag", "pug", "mug", "hug"],
    rug: ["rug", "rock", "rag", "run", "bug", "hug"],
    mug: ["mug", "mud", "mag", "mark", "bug", "hug"],
    hug: ["hug", "hog", "hut", "hub", "bug", "mug"],
    sun: ["sun", "son", "some", "fun", "run"],
    run: ["run", "ran", "rum", "one", "sun", "fun"],
    ran: ["ran", "run", "ram", "man", "can"],
    fun: ["fun", "fan", "phone", "sun", "run"],
    hop: ["hop", "hot", "pop", "up", "top", "stop"],
    mop: ["mop", "map", "mob", "pop", "hop", "top"],
    top: ["top", "tap", "stop", "pop", "hop"],
    nap: ["nap", "map", "knap", "lap", "cap"],
    cap: ["cap", "cat", "cab", "gap", "cup"],
    bag: ["bag", "back", "bad", "bug", "big"],
    red: ["red", "read", "rad", "bed", "rat"],
    bed: ["bed", "bad", "bet", "red", "fed"],
    wet: ["wet", "what", "went", "met", "pet"],
    pet: ["pet", "pat", "bet", "pit", "wet"],
    hen: ["hen", "hand", "pen", "ten", "him"],
    fox: ["fox", "box", "faux", "folks", "socks"],
    box: ["box", "fox", "books", "bucks", "blocks"],
    pot: ["pot", "part", "pod", "hot", "pop"],
    hot: ["hot", "hat", "heart", "hut", "pot"],
    cup: ["cup", "cop", "cap", "cub", "pup"],
    pup: ["pup", "pop", "up", "cup", "pub"],
    tub: ["tub", "tab", "top", "tug", "sub"],
    bus: ["bus", "buzz", "boss", "us", "but"],
    van: ["van", "fan", "man", "ban", "can"],
    pit: ["pit", "pet", "bit", "pig", "hit"],
    jog: ["jog", "dog", "log", "jaw", "job"]
  };

  const FAMILY_NAMES_SET = new Set([
    "alfie",
    "alfred",
    "kelsea",
    "alex",
    "oliver",
    "phil",
    "darlene"
  ]);

  function normalizeWord(word) {
    return String(word || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a.length) return b.length;
    if (!b.length) return a.length;
    const prev = new Array(b.length + 1);
    const curr = new Array(b.length + 1);
    for (let j = 0; j <= b.length; j++) prev[j] = j;
    for (let i = 1; i <= a.length; i++) {
      curr[0] = i;
      for (let j = 1; j <= b.length; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
    }
    return prev[b.length];
  }

  /**
   * Checks whether a spoken token (or adjacent 2-word spoken phrase like "al fee")
   * counts as matching the target word.
   */
  function wordsMatch(targetRaw, spokenRaw) {
    const target = normalizeWord(targetRaw);
    const spoken = normalizeWord(spokenRaw);
    if (!target || !spoken) return false;
    if (target === spoken) return true;

    const aliases = SPEECH_ALIASES[target];
    if (aliases) {
      for (let i = 0; i < aliases.length; i++) {
        if (normalizeWord(aliases[i]) === spoken) return true;
      }
    }

    // Plural/possessive forgiveness (e.g. "cats" for "cat", "alfies" for "alfie")
    if (spoken === target + "s" || target === spoken + "s") return true;

    // Extra lenient fuzzy matching for family names
    if (FAMILY_NAMES_SET.has(target)) {
      const dist = levenshtein(target, spoken);
      if (target.length >= 5 && dist <= 2) return true;
      if (target.length >= 4 && dist <= 1) return true;
      // Prefix match for longer family names (e.g., "darl..." or "oliv..." or "kels...")
      if (target.length >= 5 && spoken.length >= 4 && target.slice(0, 4) === spoken.slice(0, 4)) {
        return true;
      }
    }

    // Gentle edit-distance forgiveness for words of length >= 4
    if (target.length >= 4 && spoken.length >= 4 && levenshtein(target, spoken) <= 1) {
      return true;
    }

    return false;
  }

  const CELEBRATION_PHRASES = [
    "Way to go, Alfie! You nailed it!",
    "Awesome reading, Alfred!",
    "Super job, Alfie! You earned a star!",
    "Yay, Alfie! That was so silly and so good!",
    "High five, Alfred! You read every word!",
    "Woohoo, Alfie! You are a reading superstar!"
  ];

  const COACHING_PHRASES = [
    "Almost! Try tapping the tricky word to hear it, or try again!",
    "You are so close, Alfie! Tap the glowing word to hear it, then try again!",
    "Good try, Alfred! Tap any tricky word to hear it out loud!"
  ];

  global.AlfieData = {
    createSentenceDeck,
    getSpeakableWord,
    normalizeWord,
    wordsMatch,
    CELEBRATION_PHRASES,
    COACHING_PHRASES
  };
})(window);
