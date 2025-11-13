// src/lessonsData.js
// Expanded lessonsData containing Telugu (restored), Kannada and Tamil (>=3 lessons each).
// Each phrase includes pronunciation (latin transliteration) to ensure reliable TTS fallback.

const lessonsData = {
  Telugu: [
    {
      title: "Greetings & Introductions",
      desc: "Learn basic Telugu greetings and introductions for everyday use.",
      difficulty: "beginner",
      grammarTip: "Telugu uses honorific and informal pronouns. 'మీరు' is polite; 'నువ్వు' is informal.",
      cultureNote: "Respect is shown by touching elders' feet and saying 'నమస్కారం'.",
      phrases: [
        { en: "Hello!", lang: "హలో!", pronunciation: "halo", difficulty: 1 },
        { en: "Good morning!", lang: "శుభోదయం!", pronunciation: "shubodhayam", difficulty: 1 },
        { en: "Good night!", lang: "శుభ రాత్రి!", pronunciation: "śubha rātri", difficulty: 1 },
        { en: "How are you?", lang: "మీరు ఎలా ఉన్నారు?", pronunciation: "mīru elā unnāru", difficulty: 2 },
        { en: "I'm fine.", lang: "నేను బాగున్నాను.", pronunciation: "nēnu bāgunnānu", difficulty: 2 },
        { en: "What is your name?", lang: "మీ పేరు ఏమిటి?", pronunciation: "mī pēru ēmiṭi", difficulty: 2 },
        { en: "My name is Swaroop.", lang: "నా పేరు స్వరూప్.", pronunciation: "nā pēru swaroop", difficulty: 2 },
        { en: "Thank you.", lang: "ధన్యవాదాలు.", pronunciation: "dhanyavādālu", difficulty: 1 }
      ],
      quiz: [
        {
          type: "mcq",
          question: "How do you say 'Good morning!' in Telugu?",
          options: ["హలో!", "శుభోదయం!", "మీరు ఎలా ఉన్నారు?", "నా పేరు ..."],
          answer: "శుభోదయం!",
          explanation: "శుభోదయం means good morning in Telugu."
        },
        {
          type: "fill",
          question: "Translate: 'Thank you.'",
          answer: "ధన్యవాదాలు.",
          explanation: "అనువదించినది: ధన్యవాదాలు."
        },
        {
          type: "mcq",
          question: "Which is polite 'you' in Telugu?",
          options: ["నువ్వు", "మీరు", "నేస్తం", "వారు"],
          answer: "మీరు",
          explanation: "'మీరు' is the polite form."
        }
      ]
    },
    {
      title: "Family & Relations",
      desc: "Learn family member names and relationships in Telugu.",
      difficulty: "beginner",
      grammarTip: "Telugu has distinct words for elder/younger siblings.",
      cultureNote: "Family hierarchy is very important.",
      phrases: [
        { en: "Father", lang: "తండ్రి", pronunciation: "taṇḍri", difficulty: 1 },
        { en: "Mother", lang: "తల్లి", pronunciation: "talli", difficulty: 1 },
        { en: "Older brother", lang: "అన్న", pronunciation: "anna", difficulty: 2 },
        { en: "Younger brother", lang: "తమ్ముడు", pronunciation: "tammuḍu", difficulty: 2 },
        { en: "Older sister", lang: "అక్క", pronunciation: "akka", difficulty: 2 },
        { en: "Younger sister", lang: "చెల్లెలు", pronunciation: "cellelu", difficulty: 2 },
        { en: "Friend", lang: "స్నేహితుడు", pronunciation: "snēhituḍu", difficulty: 1 },
        { en: "Relative", lang: "బంధువు", pronunciation: "bandhavu", difficulty: 2 }
      ],
      quiz: [
        {
          type: "mcq",
          question: "What is 'Mother' in Telugu?",
          options: ["తల్లి", "తండ్రి", "అన్న", "స్నేహితుడు"],
          answer: "తల్లి",
          explanation: "తల్లి means mother."
        },
        {
          type: "fill",
          question: "Translate: 'Older brother'.",
          answer: "అన్న",
          explanation: "అన్న is older brother."
        }
      ]
    },
    {
      title: "Numbers & Counting",
      desc: "Learn Telugu numbers from 1-20 and basic counting.",
      difficulty: "beginner",
      grammarTip: "Telugu numbers have unique pronunciations.",
      cultureNote: "Traditional counting uses hand gestures.",
      phrases: [
        { en: "One", lang: "ఒకటి", pronunciation: "okaṭi", difficulty: 1 },
        { en: "Two", lang: "రెండు", pronunciation: "reṇḍu", difficulty: 1 },
        { en: "Three", lang: "మూడు", pronunciation: "mūḍu", difficulty: 1 },
        { en: "Four", lang: "నాలుగు", pronunciation: "nālugu", difficulty: 1 },
        { en: "Five", lang: "అయిదు", pronunciation: "ayidu", difficulty: 1 },
        { en: "Ten", lang: "పది", pronunciation: "padi", difficulty: 2 },
        { en: "Twenty", lang: "ఇరవై", pronunciation: "iravai", difficulty: 2 }
      ],
      quiz: [
        {
          type: "mcq",
          question: "What is 'Five' in Telugu?",
          options: ["అయిదు", "నాలుగు", "మూడు", "రెండు"],
          answer: "అయిదు",
          explanation: "అయిదు is five."
        },
        {
          type: "fill",
          question: "Translate: 'Three'.",
          answer: "మూడు",
          explanation: "మూడు is three."
        }
      ]
    }
  ],

  Kannada: [
    {
      title: "Greetings & Introductions",
      desc: "Basic Kannada greetings and polite introductions.",
      difficulty: "beginner",
      grammarTip: "Use polite forms with elders.",
      cultureNote: "Respectful greeting conventions vary slightly by region.",
      phrases: [
        { en: "Hello", lang: "ನಮಸ್ಕಾರ", pronunciation: "namaskāra", difficulty: 1 },
        { en: "Good morning", lang: "ಶುಭೋದಯ", pronunciation: "śubhōdaya", difficulty: 1 },
        { en: "Good night", lang: "ಶುಭ ರಾತ್ರಿ", pronunciation: "śubha rātri", difficulty: 1 },
        { en: "How are you?", lang: "ನೀವು ಹೇಗಿದ್ದೀರಿ?", pronunciation: "nīvu hēgiddīri?", difficulty: 2 },
        { en: "I'm fine", lang: "ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ.", pronunciation: "nānu chennāgiddēne", difficulty: 2 },
        { en: "What is your name?", lang: "ನಿಮ್ಮ ಹೆಸರು ಯಾರು?", pronunciation: "nimma hesaru yāru?", difficulty: 2 }
      ],
      quiz: []
    },
    {
      title: "Family & Relations",
      desc: "Names of family members and relational terms in Kannada.",
      difficulty: "beginner",
      grammarTip: "Kinship terms can vary by region; this lesson uses common standard forms.",
      cultureNote: "Family elders are addressed with respectful forms.",
      phrases: [
        { en: "Father", lang: "ತಂದೆ", pronunciation: "tande", difficulty: 1 },
        { en: "Mother", lang: "ತಾಯಿ", pronunciation: "tāyi", difficulty: 1 },
        { en: "Older brother", lang: "ಅಣ್ಣ", pronunciation: "aṇṇa", difficulty: 2 },
        { en: "Younger brother", lang: "ತಮ್ಮ", pronunciation: "tamma", difficulty: 2 },
        { en: "Sister", lang: "ಅಕ್ಕ", pronunciation: "akka", difficulty: 2 },
        { en: "Friend", lang: "ಸ್ನೇಹಿತ", pronunciation: "snēhita", difficulty: 1 }
      ],
      quiz: []
    },
    {
      title: "Numbers & Counting",
      desc: "Learn Kannada numbers and simple counting phrases.",
      difficulty: "beginner",
      grammarTip: "Practice colloquial variants as needed.",
      cultureNote: "Counting is important for markets and travel.",
      phrases: [
        { en: "One", lang: "ಒಂದು", pronunciation: "ondu", difficulty: 1 },
        { en: "Two", lang: "ಎರಡು", pronunciation: "eraḍu", difficulty: 1 },
        { en: "Three", lang: "ಮೂರು", pronunciation: "mūru", difficulty: 1 },
        { en: "Four", lang: "ನಾಲ್ಕು", pronunciation: "nālku", difficulty: 1 },
        { en: "Five", lang: "ಐದು", pronunciation: "aidu", difficulty: 1 },
        { en: "Ten", lang: "ಹತ್ತು", pronunciation: "hattu", difficulty: 2 }
      ],
      quiz: []
    }
  ],

  Tamil: [
    {
      title: "Greetings & Introductions",
      desc: "Core Tamil greetings and polite introductions.",
      difficulty: "beginner",
      grammarTip: "Tamil has distinct formal and informal register; choose forms accordingly.",
      cultureNote: "Folded hands (vanakkam) is a common respectful greeting.",
      phrases: [
        { en: "Hello", lang: "வணக்கம்", pronunciation: "vaṇakkam", difficulty: 1 },
        { en: "Good morning", lang: "காலை வணக்கம்", pronunciation: "kālai vaṇakkam", difficulty: 1 },
        { en: "Good night", lang: "இனிய இரவு", pronunciation: "iniya iravu", difficulty: 1 },
        { en: "How are you?", lang: "நீங்கள் எப்படி இருக்கிறீர்கள்?", pronunciation: "nīṅkaḷ eppadi irukkiṟīrkaḷ?", difficulty: 2 },
        { en: "I'm fine", lang: "நான் நன்றாக இருக்கிறேன்.", pronunciation: "nāṉ naṉṟāka irukkiṟēṉ", difficulty: 2 }
      ],
      quiz: []
    },
    {
      title: "Family & Relations",
      desc: "Basic family vocabulary and relations in Tamil.",
      difficulty: "beginner",
      grammarTip: "Tamil kinship terms may reflect age and respect.",
      cultureNote: "Elders often receive special forms of address.",
      phrases: [
        { en: "Father", lang: "தந்தை", pronunciation: "tantai", difficulty: 1 },
        { en: "Mother", lang: "தாய்", pronunciation: "tāy", difficulty: 1 },
        { en: "Brother", lang: "அண்ணா", pronunciation: "aṇṇā", difficulty: 2 },
        { en: "Sister", lang: "அக்கா", pronunciation: "akkā", difficulty: 2 },
        { en: "Friend", lang: "நண்பர்", pronunciation: "naṇpar", difficulty: 1 }
      ],
      quiz: []
    },
    {
      title: "Directions & Travel",
      desc: "Common travel and direction phrases useful when navigating cities in Tamil Nadu.",
      difficulty: "beginner",
      grammarTip: "Use polite forms when asking for directions from strangers.",
      cultureNote: "People are generally helpful; keep interactions polite.",
      phrases: [
        { en: "Where is the bus stop?", lang: "பஸ் நுழைவிடம் எங்கே?", pronunciation: "pas nuzhaividam eṅkē?", difficulty: 2 },
        { en: "Left", lang: "இடதுபக்கம்", pronunciation: "iṭathupakkam", difficulty: 1 },
        { en: "Right", lang: "வலது பக்கம்", pronunciation: "valathu pakkam", difficulty: 1 },
        { en: "Straight", lang: "நேராக", pronunciation: "nērāka", difficulty: 1 },
        { en: "How much (cost)?", lang: "செலவு எவ்வளவு?", pronunciation: "celavu evvaḷavu?", difficulty: 2 }
      ],
      quiz: []
    }
  ],

  Malayalam: [
    {
      title: "Greetings & Introductions",
      desc: "Essential Malayalam greetings and introductions.",
      difficulty: "beginner",
      grammarTip: "Use 'നിങ്ങൾ' (ningal) for polite 'you' and 'നീ' (nee) for informal.",
      cultureNote: "'നമസ്കാരം' (namaskaram) is a universal, respectful greeting.",
      phrases: [
        { en: "Hello", lang: "നമസ്കാരം", pronunciation: "namaskāram", difficulty: 1 },
        { en: "Good morning", lang: "സുപ്രഭാതം", pronunciation: "suprabhātam", difficulty: 1 },
        { en: "Good night", lang: "ശുഭരാത്രി", pronunciation: "śubharātri", difficulty: 1 },
        { en: "How are you?", lang: "നിങ്ങൾക്ക് സുഖമാണോ?", pronunciation: "ningaḷkk sukhമാണō?", difficulty: 2 },
        { en: "I'm fine", lang: "എനിക്ക് സുഖമാണ്", pronunciation: "enikk sukhമാണ്", difficulty: 2 },
        { en: "What is your name?", lang: "നിങ്ങളുടെ പേരെന്താണ്?", pronunciation: "ningaḷuṭe pērentāṇ?", difficulty: 2 }
      ],
      quiz: []
    },
    {
      title: "Family & Relations",
      desc: "Learn names for family members in Malayalam.",
      difficulty: "beginner",
      grammarTip: "Distinct terms for older brother ('ചേട്ടൻ' - chēṭṭan) and younger brother ('അനിയൻ' - aniyan).",
      cultureNote: "Addressing elders with respectful kinship terms is very common.",
      phrases: [
        { en: "Father", lang: "അച്ഛൻ", pronunciation: "acchan", difficulty: 1 },
        { en: "Mother", lang: "അമ്മ", pronunciation: "amma", difficulty: 1 },
        { en: "Older brother", lang: "ചേട്ടൻ", pronunciation: "chēṭṭan", difficulty: 2 },
        { en: "Younger brother", lang: "അനിയൻ", pronunciation: "aniyan", difficulty: 2 },
        { en: "Older sister", lang: "ചേച്ചി", pronunciation: "chēchi", difficulty: 2 },
        { en: "Younger sister", lang: "അനിയത്തി", pronunciation: "aniyatti", difficulty: 2 },
        { en: "Friend", lang: "സുഹൃത്ത്", pronunciation: "suhr̥tt", difficulty: 1 }
      ],
      quiz: []
    },
    {
      title: "Numbers & Counting",
      desc: "Learn to count from 1 to 10 in Malayalam.",
      difficulty: "beginner",
      grammarTip: "Numbers are straightforward but have unique sounds.",
      cultureNote: "Counting is a key skill for shopping and daily life.",
      phrases: [
        { en: "One", lang: "ഒന്ന്", pronunciation: "onn", difficulty: 1 },
        { en: "Two", lang: "രണ്ട്", pronunciation: "raṇṭ", difficulty: 1 },
        { en: "Three", lang: "മൂന്ന്", pronunciation: "mūnn", difficulty: 1 },
        { en: "Four", lang: "നാല്", pronunciation: "nāl", difficulty: 1 },
        { en: "Five", lang: "അഞ്ച്", pronunciation: "añc", difficulty: 1 },
        { en: "Ten", lang: "പത്ത്", pronunciation: "patt", difficulty: 2 }
      ],
      quiz: []
    }
  ]
};

export default lessonsData;