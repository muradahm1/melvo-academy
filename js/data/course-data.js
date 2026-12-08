/**
 * Course Data: "English for Absolute Beginners — A1"
 *
 * IMPORTANT LINGUISTIC NOTE:
 * All Afaan Oromo explanations and translations below are structured as editable
 * sample content (`translationStatus: 'sample-review-needed'`) so a qualified
 * native Afaan Oromo linguist/educator can review and mark items `'verified'`.
 */

export const BEGINNER_COURSE = {
  id: 'en-a1-beginners',
  level: 'A1',
  nativeLanguage: 'om',
  targetLanguage: 'en',
  translationStatus: 'sample-review-needed',
  title: {
    om: 'Ingiliffaa Jalqabaa Guutuu — A1',
    en: 'English for Absolute Beginners — A1'
  },
  description: {
    om: 'Koorsii zeeroo irraa jalqabu kan qubee, nagaa gaafachuu, of beeksisuu, jechoota guyyaa guyyaa fi seerluga bu\'uuraa Afaan Oromootiin barsiisu.',
    en: 'A zero-to-beginner English course covering the alphabet, greetings, introductions, everyday vocabulary, and foundational grammar explained in Afaan Oromo.'
  },
  modules: [
    {
      id: 'm1',
      order: 1,
      title: {
        om: 'Mooduulii 1: Bu\'uura Ingiliffaa',
        en: 'Module 1: English Foundations'
      },
      description: {
        om: 'Qubee Ingiliffaa, nagaa gaafachuu, of beeksisuu, jechoota bu\'uuraa fi lakkoofsota.',
        en: 'English alphabet, greetings, introducing yourself, basic expressions, and numbers.'
      },
      lessons: [
        {
          id: 'm1-l1',
          moduleId: 'm1',
          order: 1,
          status: 'available',
          translationStatus: 'sample-review-needed',
          durationMinutes: 8,
          title: {
            om: 'Barnoota 1: Qubee Ingiliffaa (English Alphabet)',
            en: 'Lesson 1: The English Alphabet'
          },
          objective: {
            om: 'Qubeewwan Ingiliffaa 26, sagalee dubbachiiftuu (vowels) fi dubbifamaa (consonants) addaan baafachuu fi maqaa kee qubeessuu.',
            en: 'Recognize the 26 English letters, tell vowels from consonants, and spell simple names.'
          },
          video: {
            title: {
              om: 'Sagalee Qubee Ingiliffaa (A–Z)',
              en: 'Sounds of the English Alphabet (A–Z)'
            },
            description: {
              om: 'Viidiyoo gabaabaa sagalee qubee Ingiliffaa fi garaagarummaa Qubee Afaan Oromoo waliin qabu agarsiisu.',
              en: 'A short guided clip introducing English letter names and how they compare with Qubee Afaan Oromoo.'
            },
            videoUrl: '', // Configurable MP4 or YouTube embed URL; uses safe interactive placeholder when empty
            expressions: [
              { en: 'A, E, I, O, U are vowels.', om: 'A, E, I, O, U dubbachiiftota (vowels).' },
              { en: 'How do you spell your name?', om: 'Maqaan kee akkamitti qubeeffama?' },
              { en: 'My name is B-O-N-A.', om: 'Maqaan koo B-O-N-A dha.' }
            ],
            transcript: {
              om: 'Ingiliffi qubeewwan 26 qaba. Qubee Afaan Oromoo waliin bifa walfakkaataa qabaatus, sagaleen tokko tokko ni garaagara. Fakkeenyaaf, qubeen "A" Ingiliffatti "Ey" jedhamee dubbifama; "E" immoo "Ii" jedhama.',
              en: 'English has 26 letters. Although the letters look similar to Qubee Afaan Oromoo, letter names and sounds can differ. For example, the letter "A" is named "ey" and "E" is named "ee".'
            },
            checkQuestion: {
              prompt: {
                om: 'Ingiliffa keessatti qubeewwan dubbachiiftuu (vowels) meeqatu jira?',
                en: 'How many main vowel letters are there in English?'
              },
              options: ['3', '5 (A, E, I, O, U)', '10'],
              correctIndex: 1
            }
          },
          explanationOm: [
            'Afaan Ingiliffaa qubeewwan gurguddoo (Capital letters: A–Z) fi xixiqqoo (Small letters: a–z) 26 qaba.',
            'Qubeewwan 5 — A, E, I, O, U — "Vowels" (dubbachiiftota) jedhamu. Kanneen hafan 21 immoo "Consonants" (dubbifamoota) jedhamu.',
            'Hubachiisa barbaachisaa: Qubee Afaan Oromoo keessatti jechi akkuma barreeffametti dubbifama. Ingiliffa keessatti garuu qubeen tokko yeroo dubbifamuu fi yeroo jecha keessa galu sagalee addaa qabaachuu danda\'a.'
          ],
          explanationEn: [
            'English has 26 letters with uppercase (A–Z) and lowercase (a–z) forms.',
            'Five letters — A, E, I, O, U — are vowels. The remaining 21 letters are consonants.',
            'Unlike Qubee Afaan Oromoo, English spelling and pronunciation are not always 1-to-1, so listening and practice help.'
          ],
          examples: [
            { en: 'A is for Apple.', om: 'A jecha "Apple" (poomii) irraa eegala.', pron: 'ey iz foor aappil' },
            { en: 'B is for Book.', om: 'B jecha "Book" (kitaaba) irraa eegala.', pron: 'bii iz foor buuk' },
            { en: 'C is for Coffee.', om: 'C jecha "Coffee" (buna) irraa eegala.', pron: 'sii iz foor koofii' },
            { en: 'How do you spell your name?', om: 'Maqaan kee akkamitti qubeeffama?', pron: 'haaw duu yuu speel yuur neeym?' }
          ],
          vocabulary: [
            { word: 'Letter', pron: 'le-ter', om: 'Qubee', example: 'A is the first letter.' },
            { word: 'Vowel', pron: 'vaaw-el', om: 'Dubbachiiftuu', example: 'E is a vowel.' },
            { word: 'Name', pron: 'neeym', om: 'Maqaa', example: 'My name is Chaltu.' },
            { word: 'Book', pron: 'buuk', om: 'Kitaaba', example: 'This is a book.' },
            { word: 'Coffee', pron: 'koof-ii', om: 'Buna', example: 'Ethiopian coffee is famous.' },
            { word: 'Spell', pron: 'speel', om: 'Qubeessuu', example: 'Please spell your name.' }
          ],
          quiz: [
            {
              id: 'q-m1l1-1',
              type: 'multiple_choice',
              promptEn: 'Which group shows ONLY English vowels?',
              promptOm: 'Garee kamtu dubbachiiftota (vowels) Ingiliffaa QOFA agarsiisa?',
              options: ['A, B, C, D, E', 'A, E, I, O, U', 'B, C, D, F, G'],
              correctIndex: 1,
              explanationOm: 'Sirriidha! A, E, I, O, U dubbachiiftota Ingiliffaa shananidha.',
              explanationEn: 'Correct! A, E, I, O, and U are the five English vowels.'
            },
            {
              id: 'q-m1l1-2',
              type: 'fill_blank',
              promptEn: 'Complete the sentence: "How do you ____ your name?"',
              promptOm: 'Hima kana guuti: "Maqaan kee akkamitti qubeeffama?"',
              placeholder: 'Write one word (e.g. spell)',
              acceptedAnswers: ['spell'],
              correctDisplay: 'How do you spell your name?',
              explanationOm: '"Spell" jechuun qubeessuu jechuudha.',
              explanationEn: 'We use "spell" when asking for the letters of a word or name.'
            },
            {
              id: 'q-m1l1-3',
              type: 'translate',
              promptEn: 'Translate into English: "Kitaaba"',
              promptOm: 'Gara Ingiliffaatti hiiki: "Kitaaba"',
              placeholder: 'Type the English word...',
              acceptedAnswers: ['book', 'a book'],
              correctDisplay: 'book',
              explanationOm: 'Jechi "Kitaaba" Ingiliffaan "book" jedhama.',
              explanationEn: '"Book" means kitaaba in Afaan Oromo.'
            },
            {
              id: 'q-m1l1-4',
              type: 'match',
              promptEn: 'Match each English word with its Afaan Oromo meaning.',
              promptOm: 'Jechoota Ingiliffaa fi hiika isaanii Afaan Oromootiin walitti firoomsi.',
              pairs: [
                { en: 'Letter', om: 'Qubee' },
                { en: 'Name', om: 'Maqaa' },
                { en: 'Coffee', om: 'Buna' }
              ],
              explanationOm: 'Baay\'ee gaarii! Letter = Qubee, Name = Maqaa, Coffee = Buna.',
              explanationEn: 'Great matching! Letter = Qubee, Name = Maqaa, Coffee = Buna.'
            }
          ]
        },
        {
          id: 'm1-l2',
          moduleId: 'm1',
          order: 2,
          status: 'available',
          translationStatus: 'sample-review-needed',
          durationMinutes: 10,
          title: {
            om: 'Barnoota 2: Nagaa Gaafachuu (Greetings)',
            en: 'Lesson 2: Everyday Greetings'
          },
          objective: {
            om: 'Ganama, waaree boodaa fi galgala namootaan nagaa gaafachuu fi deebii sirrii kennuu.',
            en: 'Greet people politely at different times of day and respond naturally.'
          },
          video: {
            title: {
              om: 'Nagaa Gaafachuu: Hello fi Good morning',
              en: 'Greeting People: Hello & Good morning'
            },
            description: {
              om: 'Haasaa gabaabaa nagaa gaafachuu yeroo guyyaa garaagaraa agarsiisu.',
              en: 'A short dialogue showing friendly greetings in the morning, afternoon, and evening.'
            },
            videoUrl: '',
            expressions: [
              { en: 'Good morning!', om: 'Akkam bulte! (Ganama)' },
              { en: 'How are you?', om: 'Akkam jirta? / Fayyaa jirtaa?' },
              { en: 'I am fine, thank you.', om: 'Ani nagaadha, galatoomi.' }
            ],
            transcript: {
              om: 'Ganama yeroo wal arginu "Good morning" jenna. Waaree booda "Good afternoon" jenna. Yeroo hundaaf immoo "Hello" yookaan "Hi" fayyadamuu dandeenya. Yoo namni "How are you?" siin jedhe, "I am fine, thank you" jettee deebista.',
              en: 'In the morning we say "Good morning". In the afternoon we say "Good afternoon". Anytime, "Hello" or "Hi" works well. When someone asks "How are you?", you can reply "I am fine, thank you."'
            },
            checkQuestion: {
              prompt: {
                om: 'Ganama yeroo nama argitu maal jetta?',
                en: 'What do you say when greeting someone in the morning?'
              },
              options: ['Good night', 'Good morning', 'Goodbye'],
              correctIndex: 1
            }
          },
          explanationOm: [
            'Ingiliffa keessatti nagaan yeroo guyyaa irratti hundaa\'a: Ganama "Good morning", Waaree booda "Good afternoon", Galgala immoo "Good evening" jenna.',
            '"Good night" garuu yeroo hirribaa dhaquuf addaan bahan qofa dubbatama — nagaa jalqabaa miti.',
            'Haala akkamiirra akka jiran gaafachuuf "How are you?" fayyadami. Deebii kabajaa fi gabaabaan "I am fine, thank you" (Ani nagaadha, galatoomi) jedhama.'
          ],
          explanationEn: [
            'English greetings follow the time of day: "Good morning", "Good afternoon", and "Good evening".',
            '"Good night" is used only when saying goodbye at night or before sleeping, not when arriving.',
            'Ask "How are you?" and answer politely with "I am fine, thank you."'
          ],
          examples: [
            { en: 'Hello! How are you?', om: 'Akkam! Fayyaa jirtaa?', pron: 'heloo! haaw aar yuu?' },
            { en: 'Good morning, teacher.', om: 'Akkam bultan, barsiisaa.', pron: 'guud moorning, tiichar' },
            { en: 'I am fine, thank you. And you?', om: 'Ani nagaadha, galatoomi. Ati hoo?', pron: 'aay am faayn, thaank yuu. and yuu?' },
            { en: 'See you tomorrow!', om: 'Boru wal argina!', pron: 'sii yuu tumoroo!' }
          ],
          vocabulary: [
            { word: 'Hello', pron: 'he-loo', om: 'Akkam / Nagaa', example: 'Hello, my friend!' },
            { word: 'Good morning', pron: 'guud moor-ning', om: 'Akkam bulte', example: 'Good morning, Tola!' },
            { word: 'Fine', pron: 'faayn', om: 'Nagaa / Gaarii', example: 'I am fine.' },
            { word: 'Thank you', pron: 'thaank yuu', om: 'Galatoomi', example: 'Thank you for your help.' },
            { word: 'Goodbye', pron: 'guud-baay', om: 'Nagaatti', example: 'Goodbye, see you soon.' },
            { word: 'Friend', pron: 'frend', om: 'Hiriyaa', example: 'She is my friend.' }
          ],
          quiz: [
            {
              id: 'q-m1l2-1',
              type: 'multiple_choice',
              promptEn: 'Which response is best when someone asks: "How are you?"',
              promptOm: 'Yoo namni "Akkam jirta?" (How are you?) jedhe, deebii kamtu sirriidha?',
              options: [
                'I am fine, thank you.',
                'My name morning.',
                'Good night, hello.'
              ],
              correctIndex: 0,
              explanationOm: '"I am fine, thank you." jechuun "Ani nagaadha, galatoomi." jechuudha.',
              explanationEn: '"I am fine, thank you." is the polite, natural response.'
            },
            {
              id: 'q-m1l2-2',
              type: 'fill_blank',
              promptEn: 'Complete the greeting: "Good ____!" (Akkam bulte)',
              promptOm: 'Nagaa ganamaa guuti: "Good ____!"',
              placeholder: 'Type morning or night',
              acceptedAnswers: ['morning'],
              correctDisplay: 'Good morning!',
              explanationOm: 'Ganama yeroo wal arginu "Good morning" jenna.',
              explanationEn: 'We say "Good morning" in the morning.'
            },
            {
              id: 'q-m1l2-3',
              type: 'translate',
              promptEn: 'Translate into English: "Galatoomi"',
              promptOm: 'Gara Ingiliffaatti hiiki: "Galatoomi"',
              placeholder: 'Type your English answer...',
              acceptedAnswers: ['thank you', 'thanks'],
              correctDisplay: 'Thank you',
              explanationOm: '"Galatoomi" Ingiliffaan "Thank you" yookaan "Thanks" jedhama.',
              explanationEn: '"Thank you" (or "Thanks") means galatoomi.'
            },
            {
              id: 'q-m1l2-4',
              type: 'match',
              promptEn: 'Match the English greetings to their Afaan Oromo meanings.',
              promptOm: 'Nagaa Ingiliffaa fi hiika isaanii Afaan Oromootiin walitti firoomsi.',
              pairs: [
                { en: 'Good morning', om: 'Akkam bulte' },
                { en: 'Thank you', om: 'Galatoomi' },
                { en: 'Goodbye', om: 'Nagaatti' }
              ],
              explanationOm: 'Baay\'ee gaarii! Jechoota nagaa bu\'uuraa sirriitti walitti firoomsite.',
              explanationEn: 'Well done! You matched the key greetings.'
            }
          ]
        },
        {
          id: 'm1-l3',
          moduleId: 'm1',
          order: 3,
          status: 'available',
          translationStatus: 'sample-review-needed',
          durationMinutes: 12,
          title: {
            om: 'Barnoota 3: Of Beeksisuu (Introducing Yourself)',
            en: 'Lesson 3: Introducing Yourself'
          },
          objective: {
            om: 'Maqaa kee, bakka dhalootaa yookaan biyya kee fi hojii kee hima salphaa Ingiliffaan himuu.',
            en: 'State your name, where you are from, and what you do using simple "I am" sentences.'
          },
          video: {
            title: {
              om: 'Of Beeksisuu: "My name is..." fi "I am from..."',
              en: 'Introducing Yourself: "My name is..." and "I am from..."'
            },
            description: {
              om: 'Akkaataa barataan tokko Ingiliffaan maqaa fi biyya isaa itti ibsu ilaali.',
              en: 'See how a beginner introduces their name and home country in clear English.'
            },
            videoUrl: '',
            expressions: [
              { en: 'My name is Abebe.', om: 'Maqaan koo Abebe dha.' },
              { en: 'I am from Ethiopia.', om: 'Ani Itoophiyaa irraayi.' },
              { en: 'Nice to meet you!', om: 'Wal baruun keenya natti tole!' }
            ],
            transcript: {
              om: 'Yeroo of beeksistu: "Hello! My name is Chaltu. I am from Ethiopia. I am a student." jechuu dandeessa. Hubadhu: yeroo "I" (Ani) fayyadamtu, yeroo hunda jecha gargaaraa "am" itti dabaluu qabda — "I from Ethiopia" hin jedhamu, "I am from Ethiopia" jedhama.',
              en: 'To introduce yourself, say: "Hello! My name is Chaltu. I am from Ethiopia. I am a student." Notice that with "I", we always use "am" — say "I am from Ethiopia", not "I from Ethiopia".'
            },
            checkQuestion: {
              prompt: {
                om: 'Hima "I ____ from Ethiopia" jedhu keessatti maal guutna?',
                en: 'Which word goes in the blank: "I ____ from Ethiopia"?'
              },
              options: ['am', 'is', 'are'],
              correctIndex: 0
            }
          },
          explanationOm: [
            'Maqaa kee himuuf: "My name is [Maqaa kee]." yookaan "I am [Maqaa kee]." jedhi.',
            'Biyya yookaan magaalaa kee himuuf: "I am from Ethiopia." yookaan "I am from Adama." jedhi.',
            'Seera baay\'ee barbaachisaa: Ingiliffa keessatti "I" (Ani) yeroo hunda "am" waliin deema. "I from Ethiopia" yookaan "I be from Ethiopia" hin jedhamu — "I am from Ethiopia" qofatu sirriidha.'
          ],
          explanationEn: [
            'To share your name, say "My name is [Name]." or "I am [Name]."',
            'To share your country or city, say "I am from Ethiopia."',
            'Important rule: Always use "am" after "I" in present-tense introductions.'
          ],
          examples: [
            { en: 'My name is Bontu.', om: 'Maqaan koo Bontuu dha.', pron: 'maay neeym iz Bontuu' },
            { en: 'I am from Ethiopia.', om: 'Ani Itoophiyaa irraayi.', pron: 'aay am from Iitiyoopiyaa' },
            { en: 'I am a student.', om: 'Ani barataadha / barattuudha.', pron: 'aay am a styuudent' },
            { en: 'Nice to meet you.', om: 'Wal baruun keenya natti tole.', pron: 'naays tuu miit yuu' }
          ],
          vocabulary: [
            { word: 'My name is', pron: 'maay neeym iz', om: 'Maqaan koo ... dha', example: 'My name is Dawit.' },
            { word: 'I am', pron: 'aay am', om: 'Ani ... dha', example: 'I am from Jimma.' },
            { word: 'From', pron: 'from', om: 'Irraa', example: 'I am from Ethiopia.' },
            { word: 'Student', pron: 'styuudent', om: 'Barataa / Barattuu', example: 'I am a university student.' },
            { word: 'Teacher', pron: 'tiichar', om: 'Barsiisaa / Barsiistuu', example: 'You are a teacher.' },
            { word: 'Nice to meet you', pron: 'naays tuu miit yuu', om: 'Wal baruun keenya natti tole', example: 'Hello, nice to meet you!' }
          ],
          quiz: [
            {
              id: 'q-m1l3-1',
              type: 'multiple_choice',
              promptEn: 'Which sentence is correct?',
              promptOm: 'Himoota kana keessaa kamtu sirriidha?',
              options: [
                'I from Ethiopia.',
                'I am from Ethiopia.',
                'I be from Ethiopia.'
              ],
              correctIndex: 1,
              explanationOm: 'Sirriidha! Ingiliffa keessatti "I" (Ani) yeroo hunda "am" waliin deema: "I am from Ethiopia."',
              explanationEn: 'In English, we always use "am" with "I": "I am from Ethiopia."'
            },
            {
              id: 'q-m1l3-2',
              type: 'fill_blank',
              promptEn: 'Complete the sentence: "My ____ is Tolasa."',
              promptOm: 'Hima kana guuti: "Maqaan koo Tolasaa dha."',
              placeholder: 'Type one word (e.g. name)',
              acceptedAnswers: ['name'],
              correctDisplay: 'My name is Tolasa.',
              explanationOm: '"My name is ..." jechuun "Maqaan koo ... dha" jechuudha.',
              explanationEn: 'We say "My name is..." to introduce our name.'
            },
            {
              id: 'q-m1l3-3',
              type: 'translate',
              promptEn: 'Translate into English: "Ani Itoophiyaa irraayi."',
              promptOm: 'Gara Ingiliffaatti hiiki: "Ani Itoophiyaa irraayi."',
              placeholder: 'Write the full English sentence...',
              acceptedAnswers: ['i am from ethiopia', 'i am from ethiopia.', "i'm from ethiopia", "i'm from ethiopia."],
              correctDisplay: 'I am from Ethiopia.',
              explanationOm: 'Baay\'ee gaarii! "Ani Itoophiyaa irraayi" -> "I am from Ethiopia."',
              explanationEn: '"I am from Ethiopia." is the correct translation.'
            },
            {
              id: 'q-m1l3-4',
              type: 'match',
              promptEn: 'Match each English phrase with its Afaan Oromo meaning.',
              promptOm: 'Jechoota Ingiliffaa fi hiika isaanii Afaan Oromootiin walitti firoomsi.',
              pairs: [
                { en: 'Student', om: 'Barataa / Barattuu' },
                { en: 'Teacher', om: 'Barsiisaa / Barsiistuu' },
                { en: 'Nice to meet you', om: 'Wal baruun keenya natti tole' }
              ],
              explanationOm: 'Baay\'ee gaarii! Jechoota of beeksisuu sadan sirriitti walitti firoomsite.',
              explanationEn: 'Great work! All three phrases matched accurately.'
            }
          ]
        },
        {
          id: 'm1-l4',
          moduleId: 'm1',
          order: 4,
          status: 'upcoming',
          title: {
            om: 'Barnoota 4: Jechoota Bu\'uuraa (Basic Expressions)',
            en: 'Lesson 4: Basic Polite Expressions'
          },
          objective: {
            om: 'Please, Excuse me, Sorry fi You are welcome fayyadamuu.',
            en: 'Use polite daily expressions like please, excuse me, and sorry.'
          }
        },
        {
          id: 'm1-l5',
          moduleId: 'm1',
          order: 5,
          status: 'upcoming',
          title: {
            om: 'Barnoota 5: Lakkoofsota (Numbers 1–100)',
            en: 'Lesson 5: Numbers 1–100'
          },
          objective: {
            om: 'Lakkoofsa bilbilaa, umrii fi gatii gabaa dubbachuu.',
            en: 'Count and share phone numbers, ages, and simple prices.'
          }
        }
      ]
    },
    {
      id: 'm2',
      order: 2,
      title: {
        om: 'Mooduulii 2: Jechoota Guyyaa Guyyaa',
        en: 'Module 2: Everyday Vocabulary'
      },
      description: {
        om: 'Maatii, namoota, nyaata, iddoowwanii fi meeshaalee guyyaa guyyaa.',
        en: 'Family, people, food, places, and common everyday objects.'
      },
      lessons: [
        { id: 'm2-l1', moduleId: 'm2', order: 1, status: 'upcoming', title: { om: 'Maatii (Family)', en: 'Family Members' }, objective: { om: 'Maatii kee ibsuu.', en: 'Talk about your family.' } },
        { id: 'm2-l2', moduleId: 'm2', order: 2, status: 'upcoming', title: { om: 'Namootaa fi Hojii (People & Jobs)', en: 'People & Jobs' }, objective: { om: 'Hojiiwwan adda addaa waamuu.', en: 'Describe people and common jobs.' } },
        { id: 'm2-l3', moduleId: 'm2', order: 3, status: 'upcoming', title: { om: 'Nyaataa fi Dhugaatii (Food & Drink)', en: 'Food & Drink' }, objective: { om: 'Nyaata filachuu fi ibsuu.', en: 'Name common foods and drinks.' } },
        { id: 'm2-l4', moduleId: 'm2', order: 4, status: 'upcoming', title: { om: 'Iddoowwan (Places Around Town)', en: 'Places Around Town' }, objective: { om: 'Mana barumsaa, hospitaala, gabaa waamuu.', en: 'Name key places in a city.' } },
        { id: 'm2-l5', moduleId: 'm2', order: 5, status: 'upcoming', title: { om: 'Meeshaalee Guyyaa Guyyaa (Common Objects)', en: 'Common Objects' }, objective: { om: 'Meeshaalee manaa fi daree barachuu.', en: 'Identify everyday objects.' } }
      ]
    },
    {
      id: 'm3',
      order: 3,
      title: {
        om: 'Mooduulii 3: Seerluga Bu\'uuraa',
        en: 'Module 3: Basic Grammar'
      },
      description: {
        om: 'Bamaqaalee (pronouns), gochima "to be", yeroo ammaa salphaa fi gaaffii gaafachuu.',
        en: 'Personal pronouns, verb to be, simple present tense, sentence building, and questions.'
      },
      lessons: [
        { id: 'm3-l1', moduleId: 'm3', order: 1, status: 'upcoming', title: { om: 'Bamaqaalee Dhuunfaa (Personal Pronouns)', en: 'Personal Pronouns' }, objective: { om: 'I, you, he, she, we, they addaan baafachuu.', en: 'Use I, you, he, she, we, they.' } },
        { id: 'm3-l2', moduleId: 'm3', order: 2, status: 'upcoming', title: { om: 'Gochima "To Be" (am, is, are)', en: 'The Verb "To Be"' }, objective: { om: 'am, is, are sirriitti fayyadamuu.', en: 'Master am, is, and are.' } },
        { id: 'm3-l3', moduleId: 'm3', order: 3, status: 'upcoming', title: { om: 'Yeroo Ammaa Salphaa (Simple Present)', en: 'Simple Present Tense' }, objective: { om: 'Gocha guyyaa guyyaa ibsuu.', en: 'Talk about habits and facts.' } },
        { id: 'm3-l4', moduleId: 'm3', order: 4, status: 'upcoming', title: { om: 'Ijaarsa Hima Salphaa (Sentence Structure)', en: 'Basic Sentence Construction' }, objective: { om: 'Matima + Gochima + Antima ijaaruu.', en: 'Build Subject + Verb + Object sentences.' } },
        { id: 'm3-l5', moduleId: 'm3', order: 5, status: 'upcoming', title: { om: 'Gaaffilee Gaafachuu (Asking Questions)', en: 'Asking Questions' }, objective: { om: 'What, Where, Who, How fayyadamuu.', en: 'Ask simple WH- and Yes/No questions.' } }
      ]
    },
    {
      id: 'm4',
      order: 4,
      title: {
        om: 'Mooduulii 4: Haasaa Guyyaa Guyyaa',
        en: 'Module 4: Everyday Communication'
      },
      description: {
        om: 'Waa\'ee ofii dubbachuu, hojii guyyaa, karaa gaafachuu, bittaa fi haasaa bu\'uuraa.',
        en: 'Talking about yourself, daily routines, asking directions, shopping, and basic conversations.'
      },
      lessons: [
        { id: 'm4-l1', moduleId: 'm4', order: 1, status: 'upcoming', title: { om: 'Waa\'ee Ofii Dubbachuu (Talking About Yourself)', en: 'Talking About Yourself' }, objective: { om: 'Waa\'ee jireenyaa fi fedhii kee dubbachuu.', en: 'Share interests and background.' } },
        { id: 'm4-l2', moduleId: 'm4', order: 2, status: 'upcoming', title: { om: 'Hojii Guyyaa (Daily Routines)', en: 'Daily Routines' }, objective: { om: 'Ganama ka\'uu hanga galgalaa ibsuu.', en: 'Describe your daily schedule.' } },
        { id: 'm4-l3', moduleId: 'm4', order: 3, status: 'upcoming', title: { om: 'Karaa Gaafachuu (Asking for Directions)', en: 'Asking for Directions' }, objective: { om: 'Karaa fi bakka gaafachuu.', en: 'Ask how to reach a place.' } },
        { id: 'm4-l4', moduleId: 'm4', order: 4, status: 'upcoming', title: { om: 'Gabaa fi Bittaa (Shopping)', en: 'Shopping & Prices' }, objective: { om: 'Gatii gaafachuu fi bitachuu.', en: 'Ask prices and buy items.' } },
        { id: 'm4-l5', moduleId: 'm4', order: 5, status: 'upcoming', title: { om: 'Haasaa Bu\'uuraa (Basic Conversations)', en: 'Basic Real-World Conversations' }, objective: { om: 'Haasaa guutuu shaakaluu.', en: 'Combine everything in short dialogues.' } }
      ]
    }
  ]
};
