// All questions live in this file. Edit wording here and the survey, the parent
// information page, the results page and the CSV export all follow.
// Do not rename an `id` after you start collecting answers.

export type Lang = "en" | "hi";
export type T = { en: string; hi: string };
export type Role = "student" | "parent" | "teacher";

export type Option = {
  id: string;
  t: T;
  /** Opens a small text box */
  other?: boolean;
  /** Clears the other choices, for example "None of these" */
  exclusive?: boolean;
  /** Choosing this ends the survey kindly and saves nothing */
  ends?: boolean;
};

export type Question = {
  id: string;
  /** pick = choose one from what the person already ticked in `from` */
  kind: "one" | "many" | "text" | "pick";
  t: T;
  hint?: T;
  max?: number;
  options?: Option[];
  from?: string[];
  showIf?: { q: string; is: string[] };
};

export type Chapter = { title: T; questions: Question[] };
export type Survey = { role: Role; chapters: Chapter[] };

export type Answer = string | string[];
/** Free text for an "Other" choice is stored under `<questionId>_other` */
export type Answers = Record<string, Answer>;

const o = (id: string, en: string, hi: string, extra: Partial<Option> = {}): Option => ({
  id,
  t: { en, hi },
  ...extra,
});
const other = o("other", "Something else", "कुछ और", { other: true });
const skipSay = o("na", "Prefer not to say", "बताना नहीं चाहते");

const ALL: T = { en: "Pick as many as you like.", hi: "जितने चाहें उतने चुनें।" };
const NO_NAMES: T = {
  en: "A few words is enough. Please don't write anyone's name.",
  hi: "कुछ शब्द ही काफ़ी हैं। कृपया किसी का नाम न लिखें।",
};

const schoolTypes = [
  o("gov", "Government school", "सरकारी स्कूल"),
  o("private", "Private school", "प्राइवेट स्कूल"),
  o("ngo", "Community, NGO or charitable school", "सामुदायिक, एनजीओ या चैरिटेबल स्कूल"),
  o("other", "Another kind", "किसी और तरह का", { other: true }),
  skipSay,
];

const student: Survey = {
  role: "student",
  chapters: [
    {
      title: { en: "You", hi: "आप" },
      questions: [
        {
          id: "grade",
          kind: "one",
          t: { en: "Which class are you in?", hi: "आप किस कक्षा में हैं?" },
          hint: {
            en: "Class 5 or below? Please answer together with a parent.",
            hi: "कक्षा 5 या उससे नीचे? कृपया माता या पिता के साथ मिलकर जवाब दें।",
          },
          options: [
            o("c5", "Class 5 or below", "कक्षा 5 या उससे नीचे"),
            o("c6_8", "Class 6 to 8", "कक्षा 6 से 8"),
            o("c9_10", "Class 9 or 10", "कक्षा 9 या 10"),
            o("c11_12", "Class 11 or 12", "कक्षा 11 या 12"),
            o("college", "College or something else", "कॉलेज या कुछ और"),
            skipSay,
          ],
        },
        {
          id: "describes",
          kind: "one",
          t: {
            en: "Is it harder for you to focus, sit still or stay organised than for most people your age?",
            hi: "क्या ध्यान लगाना, टिककर बैठना या चीज़ें व्यवस्थित रखना आपके लिए अपनी उम्र के ज़्यादातर लोगों से मुश्किल है?",
          },
          options: [
            o("diagnosed", "Yes, and a doctor has said I have ADHD", "हाँ, और डॉक्टर ने बताया है कि मुझे एडीएचडी (ADHD) है"),
            o("undiagnosed", "Yes, but no doctor has checked", "हाँ, लेकिन किसी डॉक्टर ने जाँच नहीं की है"),
            o("no", "Not really", "ऐसा नहीं है", { ends: true }),
            skipSay,
          ],
        },
        {
          id: "school",
          kind: "one",
          t: { en: "What kind of school do you go to?", hi: "आप किस तरह के स्कूल में जाते हैं?" },
          options: schoolTypes,
        },
      ],
    },
    {
      title: { en: "In class and in books", hi: "कक्षा और किताबें" },
      questions: [
        {
          id: "learn_hard",
          kind: "many",
          t: { en: "What feels hard when you're learning?", hi: "सीखते समय आपको क्या मुश्किल लगता है?" },
          hint: ALL,
          options: [
            o("long_chapter", "Reading a long chapter", "लंबा पाठ पढ़ना"),
            o("teacher", "Understanding what the teacher says", "टीचर की बात समझना"),
            o("pace", "Keeping up when class moves fast", "जब कक्षा तेज़ चले तो साथ चलना"),
            o("notes", "Taking notes", "नोट्स लिखना"),
            o("remember", "Remembering it a few days later", "कुछ दिन बाद याद रखना"),
            o("words", "Difficult words and long sentences", "कठिन शब्द और लंबे वाक्य"),
            o("language", "Learning in a language I don't speak at home", "ऐसी भाषा में पढ़ना जो घर पर नहीं बोलते"),
            other,
            o("none", "None of these", "इनमें से कुछ नहीं", { exclusive: true }),
          ],
        },
        {
          id: "chapter",
          kind: "one",
          t: { en: "You open a long chapter. What usually happens?", hi: "आप एक लंबा पाठ खोलते हैं। ज़्यादातर क्या होता है?" },
          options: [
            o("fine", "I get it the first time", "पहली बार में समझ आ जाता है"),
            o("lose", "I lose track and read it again", "बीच में ध्यान हट जाता है और फिर से पढ़ना पड़ता है"),
            o("forget", "I finish, then forget most of it", "पूरा पढ़ते हैं, फिर ज़्यादातर भूल जाते हैं"),
            o("stop", "I stop before the end", "अंत से पहले ही रुक जाते हैं"),
            o("explain", "I need someone to explain it", "किसी को समझाना पड़ता है"),
            other,
          ],
        },
        {
          id: "exams",
          kind: "many",
          t: { en: "And in exams, what's hard?", hi: "और परीक्षा में क्या मुश्किल लगता है?" },
          hint: ALL,
          options: [
            o("questions", "Understanding the questions", "सवाल समझना"),
            o("focus", "Staying focused till the end", "अंत तक ध्यान बनाए रखना"),
            o("time", "Finishing on time", "समय पर पूरा करना"),
            o("long_answers", "Writing long answers", "लंबे जवाब लिखना"),
            o("recall", "Remembering what I studied", "जो पढ़ा था उसे याद करना"),
            o("nervous", "Feeling nervous", "घबराहट होना"),
            other,
            o("none", "Nothing really", "कुछ खास नहीं", { exclusive: true }),
          ],
        },
      ],
    },
    {
      title: { en: "Studying at home", hi: "घर पर पढ़ाई" },
      questions: [
        {
          id: "home_hard",
          kind: "many",
          t: { en: "What's hard when you study at home?", hi: "घर पर पढ़ते समय क्या मुश्किल लगता है?" },
          hint: ALL,
          options: [
            o("start", "Getting started", "शुरू करना"),
            o("focus", "Staying focused", "ध्यान बनाए रखना"),
            o("finish", "Finishing what I started", "जो शुरू किया उसे पूरा करना"),
            o("deadlines", "Remembering homework and dates", "होमवर्क और तारीखें याद रखना"),
            o("tidy", "Keeping notes and books in order", "नोट्स और किताबें ठीक से रखना"),
            o("time", "Knowing how long things take", "यह समझना कि किसी काम में कितना समय लगेगा"),
            o("steps", "Splitting big work into small steps", "बड़े काम को छोटे हिस्सों में बाँटना"),
            o("return", "Getting back after a distraction", "ध्यान भटकने के बाद वापस आना"),
            other,
            o("none", "None of these", "इनमें से कुछ नहीं", { exclusive: true }),
          ],
        },
        {
          id: "hardest",
          kind: "pick",
          t: { en: "You picked these. Which ONE is the hardest?", hi: "आपने ये चुने थे। इनमें से सबसे मुश्किल कौन सा एक है?" },
          from: ["learn_hard", "exams", "home_hard"],
        },
        {
          id: "how_often",
          kind: "one",
          t: { en: "How often does that happen?", hi: "ऐसा कितनी बार होता है?" },
          options: [
            o("daily", "Almost every day", "लगभग हर दिन"),
            o("few_week", "A few times a week", "हफ़्ते में कुछ बार"),
            o("weekly", "About once a week", "हफ़्ते में लगभग एक बार"),
            o("sometimes", "Now and then", "कभी-कभी"),
          ],
        },
        {
          id: "helps",
          kind: "many",
          t: { en: "What helps you with schoolwork now?", hi: "अभी पढ़ाई में आपकी मदद क्या करता है?" },
          hint: ALL,
          options: [
            o("planner", "A notebook, planner or calendar", "कॉपी, प्लानर या कैलेंडर"),
            o("app", "A planner, timer or focus app", "प्लानर, टाइमर या फ़ोकस ऐप"),
            o("ai", "AI tools like ChatGPT", "ChatGPT जैसे AI टूल"),
            o("video", "YouTube or other videos", "YouTube या दूसरे वीडियो"),
            o("tuition", "Tuition or coaching", "ट्यूशन या कोचिंग"),
            o("family", "My family", "मेरा परिवार"),
            o("teachers", "My teachers", "मेरे टीचर"),
            o("friends", "My friends", "मेरे दोस्त"),
            other,
            o("none", "Nothing right now", "अभी कुछ नहीं", { exclusive: true }),
          ],
        },
        {
          id: "apps_tried",
          kind: "one",
          t: { en: "Have you ever tried a study or planner app?", hi: "क्या आपने कभी पढ़ाई या प्लानर वाला ऐप इस्तेमाल किया है?" },
          options: [
            o("still", "Yes, I still use one", "हाँ, अभी भी करते हैं"),
            o("stopped", "Yes, but I stopped", "हाँ, लेकिन छोड़ दिया"),
            o("no", "No", "नहीं"),
          ],
        },
        {
          id: "apps_bad",
          kind: "many",
          t: { en: "What was annoying about it?", hi: "उसमें क्या अच्छा नहीं लगा?" },
          hint: ALL,
          showIf: { q: "apps_tried", is: ["still", "stopped"] },
          options: [
            o("complicated", "Too complicated", "बहुत उलझा हुआ था"),
            o("notifications", "Too many notifications", "बहुत ज़्यादा नोटिफ़िकेशन"),
            o("price", "It cost too much", "बहुत महँगा था"),
            o("internet", "It always needed internet", "हमेशा इंटरनेट चाहिए था"),
            o("language", "Not in my language", "मेरी भाषा में नहीं था"),
            o("no_learning", "It didn't help me understand my subjects", "विषय समझने में मदद नहीं मिली"),
            o("guilt", "It made me feel bad when I missed things", "कुछ छूटने पर बुरा महसूस होता था"),
            o("forgot", "I forgot to open it", "खोलना ही भूल जाते थे"),
            other,
            o("none", "Nothing, I liked it", "कुछ नहीं, अच्छा लगा", { exclusive: true }),
          ],
        },
      ],
    },
    {
      title: { en: "Your ideas", hi: "आपके सुझाव" },
      questions: [
        {
          id: "device",
          kind: "one",
          t: { en: "What do you usually study on?", hi: "आप ज़्यादातर किस पर पढ़ते हैं?" },
          options: [
            o("own_phone", "My own phone", "मेरा अपना फ़ोन"),
            o("shared_phone", "A phone I share with family", "परिवार का साझा फ़ोन"),
            o("computer", "A tablet, laptop or computer", "टैबलेट, लैपटॉप या कंप्यूटर"),
            o("school", "A device from school", "स्कूल का दिया हुआ डिवाइस"),
            o("paper", "Only books and paper", "सिर्फ़ किताबें और कॉपी"),
          ],
        },
        {
          id: "internet",
          kind: "one",
          t: { en: "How is your internet when you study?", hi: "पढ़ते समय आपका इंटरनेट कैसा रहता है?" },
          options: [
            o("good", "Good most of the time", "ज़्यादातर अच्छा"),
            o("patchy", "Sometimes bad", "कभी-कभी खराब"),
            o("bad", "Often bad", "अक्सर खराब"),
            o("offline", "I study without internet", "बिना इंटरनेट के पढ़ते हैं"),
            skipSay,
          ],
        },
        {
          id: "change",
          kind: "text",
          t: {
            en: "If you could change one thing about studying, what would it be?",
            hi: "अगर आप पढ़ाई में एक चीज़ बदल सकें, तो वह क्या होगी?",
          },
          hint: NO_NAMES,
        },
        {
          id: "wish",
          kind: "text",
          t: {
            en: "What do you wish teachers or parents understood about how you learn?",
            hi: "आप कैसे सीखते हैं, इसके बारे में टीचर या माता-पिता को क्या समझना चाहिए?",
          },
          hint: NO_NAMES,
        },
        {
          id: "features",
          kind: "many",
          max: 3,
          t: { en: "Which of these would help you most?", hi: "इनमें से क्या आपकी सबसे ज़्यादा मदद करेगा?" },
          hint: { en: "Pick up to three.", hi: "तीन तक चुनें।" },
          options: [
            o("simpler", "Chapters in simpler words", "आसान शब्दों में पाठ"),
            o("chunks", "Long chapters cut into short parts", "लंबे पाठ छोटे हिस्सों में"),
            o("aloud", "Text read aloud to me", "पाठ बोलकर सुनाया जाए"),
            o("quiz", "Short quizzes to help me remember", "याद रखने के लिए छोटे क्विज़"),
            o("steps", "Big work split into small steps", "बड़ा काम छोटे-छोटे चरणों में"),
            o("first", "Help choosing what to do first", "पहले क्या करें, यह चुनने में मदद"),
            o("reminders", "Reminders for homework and tests", "होमवर्क और टेस्ट के रिमाइंडर"),
            o("return", "Help getting back after a distraction", "ध्यान भटकने के बाद वापस आने में मदद"),
            o("my_language", "Everything in my own language", "सब कुछ मेरी अपनी भाषा में"),
            o("offline", "Works without internet", "बिना इंटरनेट के चले"),
            other,
          ],
        },
      ],
    },
  ],
};

const parent: Survey = {
  role: "parent",
  chapters: [
    {
      title: { en: "Your child", hi: "आपका बच्चा" },
      questions: [
        {
          id: "grade",
          kind: "one",
          t: { en: "Which class is your child in?", hi: "आपका बच्चा किस कक्षा में है?" },
          hint: {
            en: "If you have more than one child, think of the one who finds focusing hardest.",
            hi: "अगर एक से ज़्यादा बच्चे हैं, तो उस बच्चे के बारे में सोचें जिसे ध्यान लगाना सबसे मुश्किल लगता है।",
          },
          options: [
            o("c5", "Class 5 or below", "कक्षा 5 या उससे नीचे"),
            o("c6_8", "Class 6 to 8", "कक्षा 6 से 8"),
            o("c9_10", "Class 9 or 10", "कक्षा 9 या 10"),
            o("c11_12", "Class 11 or 12", "कक्षा 11 या 12"),
            o("college", "College or something else", "कॉलेज या कुछ और"),
            skipSay,
          ],
        },
        {
          id: "school",
          kind: "one",
          t: { en: "What kind of school do they go to?", hi: "वे किस तरह के स्कूल में जाते हैं?" },
          options: schoolTypes,
        },
        {
          id: "struggles",
          kind: "many",
          t: { en: "What does your child find difficult?", hi: "आपके बच्चे को क्या मुश्किल लगता है?" },
          hint: ALL,
          options: [
            o("focus", "Staying focused", "ध्यान बनाए रखना"),
            o("still", "Sitting still", "टिककर बैठना"),
            o("start", "Starting homework", "होमवर्क शुरू करना"),
            o("finish", "Finishing work", "काम पूरा करना"),
            o("organise", "Keeping things organised", "चीज़ें व्यवस्थित रखना"),
            o("reading", "Reading and understanding", "पढ़ना और समझना"),
            o("exams", "Exams", "परीक्षा"),
            o("feelings", "Managing frustration or big feelings", "गुस्सा या तेज़ भावनाएँ सँभालना"),
            other,
            o("none", "None of these", "इनमें से कुछ नहीं", { exclusive: true }),
          ],
        },
      ],
    },
    {
      title: { en: "Getting help", hi: "मदद मिलना" },
      questions: [
        {
          id: "know_adhd",
          kind: "one",
          t: { en: "Before today, how much did you know about ADHD?", hi: "आज से पहले आप एडीएचडी (ADHD) के बारे में कितना जानते थे?" },
          options: [
            o("never", "I had never heard of it", "कभी नहीं सुना था"),
            o("heard", "I had heard the name", "नाम सुना था"),
            o("some", "I know some of the signs", "कुछ लक्षण जानते हैं"),
            o("lot", "I know a lot about it", "इसके बारे में काफ़ी जानते हैं"),
          ],
        },
        {
          id: "raised",
          kind: "many",
          t: {
            en: "Has anyone told you your child may need help with attention?",
            hi: "क्या किसी ने आपसे कहा है कि आपके बच्चे को ध्यान लगाने में मदद की ज़रूरत हो सकती है?",
          },
          hint: ALL,
          options: [
            o("teacher", "A teacher", "टीचर ने"),
            o("counsellor", "A school counsellor", "स्कूल काउंसलर ने"),
            o("doctor", "A doctor", "डॉक्टर ने"),
            o("family", "Family or friends", "परिवार या दोस्तों ने"),
            o("self", "I noticed it myself", "हमने खुद देखा"),
            o("no", "No one has", "किसी ने नहीं", { exclusive: true }),
          ],
        },
        {
          id: "assessed",
          kind: "one",
          t: { en: "Has a doctor or psychologist checked your child for this?", hi: "क्या किसी डॉक्टर या मनोवैज्ञानिक ने इसके लिए आपके बच्चे की जाँच की है?" },
          options: [
            o("adhd", "Yes, they said it is ADHD", "हाँ, उन्होंने एडीएचडी बताया"),
            o("not_adhd", "Yes, they said it is not ADHD", "हाँ, उन्होंने कहा कि एडीएचडी नहीं है"),
            o("waiting", "Not yet, but we plan to", "अभी नहीं, लेकिन सोच रहे हैं"),
            o("no", "No", "नहीं"),
            skipSay,
          ],
        },
        {
          id: "barriers",
          kind: "many",
          t: { en: "What makes it hard to get help?", hi: "मदद लेने में क्या मुश्किल आती है?" },
          hint: ALL,
          options: [
            o("where", "Not knowing who to ask", "पता नहीं किससे पूछें"),
            o("cost", "The cost", "खर्च"),
            o("far", "No specialist nearby", "आसपास कोई विशेषज्ञ नहीं"),
            o("time", "Not enough time", "समय की कमी"),
            o("stigma", "Worry about what people will say", "लोग क्या कहेंगे, इसकी चिंता"),
            o("grow_out", "Thinking they will grow out of it", "लगता है कि उम्र के साथ ठीक हो जाएगा"),
            o("family", "Family members don't agree", "परिवार में सहमति नहीं"),
            o("school", "The school has not helped", "स्कूल से मदद नहीं मिली"),
            other,
            o("none", "Nothing, or we have not needed help", "कुछ नहीं, या मदद की ज़रूरत नहीं पड़ी", { exclusive: true }),
          ],
        },
      ],
    },
    {
      title: { en: "What would help", hi: "क्या काम आएगा" },
      questions: [
        {
          id: "app_language",
          kind: "one",
          t: { en: "Which language would work best for a study app at home?", hi: "घर पर पढ़ाई वाले ऐप के लिए कौन सी भाषा सबसे अच्छी रहेगी?" },
          options: [
            o("en", "English", "अंग्रेज़ी"),
            o("hi", "Hindi", "हिंदी"),
            o("mr", "Marathi", "मराठी"),
            o("multi", "More than one language", "एक से ज़्यादा भाषाएँ"),
            o("other", "Another language", "कोई और भाषा", { other: true }),
          ],
        },
        {
          id: "cost",
          kind: "one",
          t: { en: "Would the price decide whether your child could use it?", hi: "क्या कीमत से तय होगा कि आपका बच्चा इसे इस्तेमाल कर पाएगा?" },
          options: [
            o("free", "Yes, it would need to be free", "हाँ, इसका मुफ़्त होना ज़रूरी है"),
            o("low", "Yes, we could pay a small amount", "हाँ, हम थोड़ा सा दे सकते हैं"),
            o("fine", "No, price is not a big problem", "नहीं, कीमत बड़ी समस्या नहीं है"),
            skipSay,
          ],
        },
        {
          id: "wish",
          kind: "text",
          t: {
            en: "What is one thing that would make studying easier for your child?",
            hi: "ऐसी एक चीज़ क्या है जिससे आपके बच्चे की पढ़ाई आसान हो जाए?",
          },
          hint: NO_NAMES,
        },
      ],
    },
  ],
};

const teacher: Survey = {
  role: "teacher",
  chapters: [
    {
      title: { en: "Your classroom", hi: "आपकी कक्षा" },
      questions: [
        {
          id: "job",
          kind: "one",
          t: { en: "What is your role?", hi: "आपकी भूमिका क्या है?" },
          options: [
            o("teacher", "Class or subject teacher", "कक्षा या विषय शिक्षक"),
            o("special", "Special educator", "विशेष शिक्षक"),
            o("counsellor", "Counsellor", "काउंसलर"),
            o("head", "Principal or coordinator", "प्रधानाचार्य या समन्वयक"),
            o("ngo", "NGO staff or volunteer", "एनजीओ कर्मचारी या स्वयंसेवक"),
            other,
          ],
        },
        { id: "school", kind: "one", t: { en: "Where do you work?", hi: "आप कहाँ काम करते हैं?" }, options: schoolTypes },
        {
          id: "how_many",
          kind: "one",
          t: {
            en: "In a class of 40, about how many students struggle a lot with focus or organisation?",
            hi: "40 बच्चों की कक्षा में लगभग कितने बच्चों को ध्यान लगाने या व्यवस्थित रहने में बहुत मुश्किल होती है?",
          },
          hint: { en: "Your best guess is fine.", hi: "अंदाज़ा भी चलेगा।" },
          options: [
            o("n0", "None", "कोई नहीं"),
            o("n1_2", "1 or 2", "1 या 2"),
            o("n3_5", "3 to 5", "3 से 5"),
            o("n6_10", "6 to 10", "6 से 10"),
            o("n10", "More than 10", "10 से ज़्यादा"),
          ],
        },
        {
          id: "diagnosed",
          kind: "one",
          t: { en: "Of those students, how many have an ADHD diagnosis, as far as you know?", hi: "आपकी जानकारी में, उनमें से कितने बच्चों में एडीएचडी (ADHD) की पहचान हो चुकी है?" },
          options: [
            o("none", "None", "किसी में नहीं"),
            o("few", "A few", "कुछ में"),
            o("half", "About half", "लगभग आधों में"),
            o("most", "Most or all", "ज़्यादातर या सभी में"),
            o("unknown", "I don't know", "पता नहीं"),
          ],
        },
        {
          id: "struggles",
          kind: "many",
          t: { en: "Where do these students struggle most?", hi: "इन बच्चों को सबसे ज़्यादा मुश्किल कहाँ होती है?" },
          hint: ALL,
          options: [
            o("reading", "Reading and understanding text", "पढ़ना और समझना"),
            o("following", "Following the lesson", "पाठ के साथ चलना"),
            o("writing", "Writing and note taking", "लिखना और नोट्स लेना"),
            o("homework", "Homework", "होमवर्क"),
            o("exams", "Exams", "परीक्षा"),
            o("behaviour", "Behaviour in class", "कक्षा में व्यवहार"),
            o("friends", "Getting along with classmates", "साथियों के साथ मेलजोल"),
            other,
          ],
        },
      ],
    },
    {
      title: { en: "Support and barriers", hi: "सहायता और रुकावटें" },
      questions: [
        {
          id: "first_step",
          kind: "many",
          t: { en: "When you notice a student struggling to focus, what do you usually do?", hi: "जब कोई बच्चा ध्यान नहीं लगा पाता, तो आप आमतौर पर क्या करते हैं?" },
          hint: ALL,
          options: [
            o("talk", "Talk to the student", "बच्चे से बात करते हैं"),
            o("seat", "Change their seat", "बैठने की जगह बदलते हैं"),
            o("explain", "Explain again or give extra help", "दोबारा समझाते या अतिरिक्त मदद देते हैं"),
            o("discipline", "Remind them of the rules or discipline them", "नियम याद दिलाते या अनुशासन की कार्रवाई करते हैं"),
            o("parents", "Speak to the parents", "माता-पिता से बात करते हैं"),
            o("refer", "Refer them to a counsellor or doctor", "काउंसलर या डॉक्टर के पास भेजते हैं"),
            other,
            o("unsure", "I am often not sure what to do", "अक्सर समझ नहीं आता कि क्या करें"),
          ],
        },
        {
          id: "training",
          kind: "one",
          t: { en: "Have you had any training on ADHD?", hi: "क्या आपको एडीएचडी के बारे में कोई प्रशिक्षण मिला है?" },
          options: [
            o("formal", "Yes, formal training", "हाँ, औपचारिक प्रशिक्षण"),
            o("short", "A short session or workshop", "छोटा सत्र या वर्कशॉप"),
            o("self", "I read about it myself", "खुद पढ़ा है"),
            o("none", "No", "नहीं"),
          ],
        },
        {
          id: "barriers",
          kind: "many",
          t: { en: "What stops these students from getting more help?", hi: "इन बच्चों को और मदद मिलने में क्या रुकावट आती है?" },
          hint: ALL,
          options: [
            o("time", "Not enough time", "समय की कमी"),
            o("size", "Large classes", "बड़ी कक्षाएँ"),
            o("training", "Not enough training", "प्रशिक्षण की कमी"),
            o("staff", "No counsellor or special educator", "काउंसलर या विशेष शिक्षक नहीं"),
            o("parents", "Parents are unaware or unwilling", "माता-पिता को जानकारी नहीं या वे तैयार नहीं"),
            o("stigma", "Stigma", "समाज का डर या झिझक"),
            o("money", "Cost of assessment", "जाँच का खर्च"),
            o("language", "Materials not in the right language", "सही भाषा में सामग्री नहीं"),
            other,
            o("none", "Nothing stops them", "कोई रुकावट नहीं", { exclusive: true }),
          ],
        },
        {
          id: "devices",
          kind: "one",
          t: { en: "Can your students use a phone or computer to study?", hi: "क्या आपके छात्र पढ़ाई के लिए फ़ोन या कंप्यूटर इस्तेमाल कर सकते हैं?" },
          options: [
            o("most", "Most can", "ज़्यादातर कर सकते हैं"),
            o("some", "Some can", "कुछ कर सकते हैं"),
            o("few", "Very few can", "बहुत कम कर सकते हैं"),
            o("unknown", "I don't know", "पता नहीं"),
          ],
        },
        {
          id: "tool",
          kind: "text",
          t: { en: "What would a free study tool need to do to be useful in your classroom?", hi: "आपकी कक्षा में काम आने के लिए एक मुफ़्त पढ़ाई टूल को क्या करना चाहिए?" },
          hint: {
            en: "A few words is enough. Please don't name any student or school.",
            hi: "कुछ शब्द ही काफ़ी हैं। कृपया किसी छात्र या स्कूल का नाम न लिखें।",
          },
        },
      ],
    },
  ],
};

export const SURVEYS: Record<Role, Survey> = { student, parent, teacher };
export const ROLES: Role[] = ["student", "parent", "teacher"];
export const isRole = (v: unknown): v is Role => typeof v === "string" && (ROLES as string[]).includes(v);

export const allQuestions = (s: Survey): Question[] => s.chapters.flatMap((c) => c.questions);

/** Options for a question. For "pick", these are the things already ticked. */
export function optionsFor(s: Survey, q: Question, answers: Answers): Option[] {
  if (q.kind !== "pick") return q.options ?? [];
  const seen = new Set<string>();
  const out: Option[] = [];
  for (const id of q.from ?? []) {
    const src = allQuestions(s).find((x) => x.id === id);
    const picked = answers[id];
    if (!src || !Array.isArray(picked)) continue;
    for (const opt of src.options ?? []) {
      if (!picked.includes(opt.id) || opt.exclusive || opt.other || seen.has(opt.t.en)) continue;
      seen.add(opt.t.en);
      out.push({ id: `${id}.${opt.id}`, t: opt.t });
    }
  }
  return out;
}

export function isVisible(s: Survey, q: Question, answers: Answers): boolean {
  if (q.showIf) {
    const a = answers[q.showIf.q];
    if (typeof a !== "string" || !q.showIf.is.includes(a)) return false;
  }
  // Choosing the hardest only makes sense with two or more things to choose from
  if (q.kind === "pick") return optionsFor(s, q, answers).length >= 2;
  return true;
}

/** Every option a stored value could refer to, used for results and export. */
export function possibleOptions(s: Survey, q: Question): Option[] {
  if (q.kind !== "pick") return q.options ?? [];
  return (q.from ?? []).flatMap((id) => {
    const src = allQuestions(s).find((x) => x.id === id);
    return (src?.options ?? [])
      .filter((x) => !x.exclusive && !x.other)
      .map((x) => ({ id: `${id}.${x.id}`, t: x.t }));
  });
}
