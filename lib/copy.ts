import type { Role, T } from "./surveys";

// Who is running the study. Change these before you share the link.
export const SITE = {
  researcher: { en: "Pulkit", hi: "पुलकित" } as T,
  mentor: { en: "Shivam Sahu", hi: "शिवम साहू" } as T,
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
};

const t = (en: string, hi: string): T => ({ en, hi });

export const UI = {
  title: t("What makes studying hard?", "पढ़ाई मुश्किल क्यों लगती है?"),
  lead: t(
    "A short, anonymous survey about focus, learning and ADHD. Your answers will help design a better way to study.",
    "ध्यान, सीखने और एडीएचडी (ADHD) के बारे में एक छोटा, गुमनाम सर्वे। आपके जवाब पढ़ाई का बेहतर तरीका बनाने में मदद करेंगे।"
  ),
  iAm: t("I am a...", "मैं हूँ..."),
  runBy: t(
    `Run by ${SITE.researcher.en}, a school student, with mentor ${SITE.mentor.en}.`,
    `यह सर्वे स्कूल के छात्र ${SITE.researcher.hi} और उनके मेंटर ${SITE.mentor.hi} चला रहे हैं।`
  ),
  aboutLink: t("What we ask and how we keep it private", "हम क्या पूछते हैं और इसे निजी कैसे रखते हैं"),
  back: t("Back", "पीछे"),
  next: t("Next", "आगे"),
  skip: t("Skip", "छोड़ें"),
  start: t("Start", "शुरू करें"),
  listen: t("Listen", "सुनें"),
  stop: t("Stop", "रोकें"),
  of: t("of", "/"),
  write: t("Write here", "यहाँ लिखें"),
  tellUs: t("What is it?", "वह क्या है?"),
  partDone: t("Part done", "भाग पूरा"),
  breathe: t("Nice. Stretch, look away, sip some water. Your place is saved.", "बढ़िया। थोड़ा हिलें, इधर-उधर देखें, पानी पिएँ। आपकी जगह सुरक्षित है।"),
  upNext: t("Up next", "आगे"),
  keepGoing: t("Keep going", "आगे बढ़ें"),
  sendTitle: t("That was the last question", "यह आखिरी सवाल था"),
  sendBody: t("Send your answers now, or go back and change anything first.", "अब अपने जवाब भेजें, या पहले पीछे जाकर कुछ बदल लें।"),
  send: t("Send my answers", "मेरे जवाब भेजें"),
  sending: t("Sending...", "भेज रहे हैं..."),
  sendError: t(
    "Your answers were not sent. They are still here. Check your internet and try again.",
    "आपके जवाब नहीं भेजे जा सके। वे अभी भी यहाँ हैं। इंटरनेट देखकर फिर कोशिश करें।"
  ),
  thanks: t("Sent. Thank you!", "भेज दिया। धन्यवाद!"),
  thanksBody: t(
    "This pattern is yours. No one else has the same one. It is random, so it doesn't show your answers.",
    "यह पैटर्न आपका है। ऐसा किसी और के पास नहीं है। यह अपने आप बनता है, इसलिए इसमें आपके जवाब नहीं दिखते।"
  ),
  thanksAdult: t(
    "If you know a student who finds focusing hard, please share the student survey with them and their family.",
    "अगर आप ऐसे किसी छात्र को जानते हैं जिसे ध्यान लगाना मुश्किल लगता है, तो उनके परिवार के साथ छात्र सर्वे साझा करें।"
  ),
  save: t("Save my pattern", "मेरा पैटर्न सेव करें"),
  shareStudent: t("Share the student survey", "छात्र सर्वे साझा करें"),
  copied: t("Link copied", "लिंक कॉपी हो गया"),
  help: t(
    "If anything is worrying you, talk to an adult you trust. In India you can also call 1098, the free child helpline, at any time.",
    "अगर कोई बात आपको परेशान कर रही है, तो किसी भरोसेमंद बड़े से बात करें। भारत में आप कभी भी मुफ़्त चाइल्ड हेल्पलाइन 1098 पर भी कॉल कर सकते हैं।"
  ),
  notMedical: t(
    "This survey cannot tell anyone whether they have ADHD. Only a trained doctor or psychologist can do that.",
    "यह सर्वे नहीं बता सकता कि किसी को एडीएचडी है या नहीं। यह सिर्फ़ प्रशिक्षित डॉक्टर या मनोवैज्ञानिक ही बता सकते हैं।"
  ),
  endTitle: t("Thanks for being honest", "सच बताने के लिए धन्यवाद"),
  endBody: t(
    "This survey is only for students who find focusing or organising hard, so there are no more questions for you. Nothing was saved.",
    "यह सर्वे सिर्फ़ उन छात्रों के लिए है जिन्हें ध्यान लगाना या व्यवस्थित रहना मुश्किल लगता है, इसलिए आपके लिए और सवाल नहीं हैं। कुछ भी सेव नहीं किया गया।"
  ),
  endBack: t("I picked that by mistake", "गलती से चुन लिया था"),
  home: t("Go to the start page", "शुरुआती पेज पर जाएँ"),
  contact: t("Questions? Write to", "कोई सवाल? यहाँ लिखें:"),
};

export const ROLE_COPY: Record<Role, { card: T; time: T; title: T; points: T[] }> = {
  student: {
    card: t("Student", "छात्र"),
    time: t("About 5 minutes", "लगभग 5 मिनट"),
    title: t("One question at a time. No wrong answers.", "एक बार में एक सवाल। कोई जवाब गलत नहीं।"),
    points: [
      t("Every question adds a piece to a pattern that is only yours.", "हर सवाल के साथ एक पैटर्न बनता जाएगा जो सिर्फ़ आपका होगा।"),
      t("Skip anything. Stop whenever you want.", "कोई भी सवाल छोड़ सकते हैं। जब चाहें रुक सकते हैं।"),
      t("We don't ask your name, and this is not a test.", "हम आपका नाम नहीं पूछते, और यह कोई परीक्षा नहीं है।"),
    ],
  },
  parent: {
    card: t("Parent or guardian", "माता-पिता या अभिभावक"),
    time: t("About 3 minutes", "लगभग 3 मिनट"),
    title: t("Help us understand what families go through", "परिवार किन बातों से गुज़रते हैं, यह समझने में हमारी मदद करें"),
    points: [
      t("Your child does not need a diagnosis for you to take part.", "भाग लेने के लिए बच्चे में एडीएचडी की पहचान होना ज़रूरी नहीं है।"),
      t("We don't ask for your name or your child's name.", "हम आपका या आपके बच्चे का नाम नहीं पूछते।"),
      t("Skip any question, or stop at any time.", "कोई भी सवाल छोड़ सकते हैं, या कभी भी रुक सकते हैं।"),
    ],
  },
  teacher: {
    card: t("Teacher or NGO staff", "शिक्षक या एनजीओ कर्मचारी"),
    time: t("About 3 minutes", "लगभग 3 मिनट"),
    title: t("Tell us what you see in the classroom", "बताइए कि कक्षा में आप क्या देखते हैं"),
    points: [
      t("Estimates are fine. You don't need to check any records.", "अंदाज़ा काफ़ी है। कोई रिकॉर्ड देखने की ज़रूरत नहीं।"),
      t("Please don't name any student or your school.", "कृपया किसी छात्र या अपने स्कूल का नाम न लिखें।"),
      t("Skip any question, or stop at any time.", "कोई भी सवाल छोड़ सकते हैं, या कभी भी रुक सकते हैं।"),
    ],
  },
};

export const CONSENT = {
  studentAsk: t("First, how old are you?", "पहले बताइए, आपकी उम्र कितनी है?"),
  under: t("Under 18, and my parent or guardian says it's OK", "18 से कम, और मेरे माता-पिता या अभिभावक ने हाँ कहा है"),
  over: t("18 or older, and I agree to take part", "18 या उससे ज़्यादा, और मैं भाग लेने के लिए सहमत हूँ"),
  notYet: t("Under 18, and I haven't asked yet", "18 से कम, और मैंने अभी पूछा नहीं है"),
  adultAgree: t("I'm 18 or older and I agree to take part", "मेरी उम्र 18 या उससे ज़्यादा है और मैं भाग लेने के लिए सहमत हूँ"),
  askTitle: t("Show this to your parent or guardian", "यह अपने माता-पिता या अभिभावक को दिखाएँ"),
  askBody: t(
    "They can read every question and how the answers are kept private. Come back here once they say yes.",
    "वे सारे सवाल और निजता की जानकारी पढ़ सकते हैं। जब वे हाँ कह दें, तब यहाँ वापस आएँ।"
  ),
  askOpen: t("Open the parent page", "अभिभावक वाला पेज खोलें"),
  askShare: t("Send it to them", "उन्हें भेजें"),
  askYes: t("They said yes", "उन्होंने हाँ कह दिया"),
};

export const ABOUT = {
  title: t("For parents: what this survey is", "अभिभावकों के लिए: यह सर्वे क्या है"),
  intro: t(
    `${SITE.researcher.en} is a school student researching what makes studying hard for young people who struggle to focus, including those with ADHD. ${SITE.mentor.en} is mentoring the project. The results will be used in a student research paper and to design a study tool.`,
    `${SITE.researcher.hi} स्कूल के छात्र हैं। वे यह समझना चाहते हैं कि जिन बच्चों को ध्यान लगाना मुश्किल लगता है, जिनमें एडीएचडी वाले बच्चे भी शामिल हैं, उनके लिए पढ़ाई मुश्किल क्यों होती है। ${SITE.mentor.hi} इस प्रोजेक्ट के मेंटर हैं। नतीजों का उपयोग एक छात्र शोध पत्र और पढ़ाई का टूल बनाने में होगा।`
  ),
  privacy: t("How we keep it private", "हम इसे निजी कैसे रखते हैं"),
  privacyPoints: [
    t("We don't ask for names, phone numbers, emails or school names.", "हम नाम, फ़ोन नंबर, ईमेल या स्कूल का नाम नहीं पूछते।"),
    t("The survey does not save IP addresses or use advertising or tracking cookies.", "सर्वे IP पता सेव नहीं करता और विज्ञापन या ट्रैकिंग कुकी का उपयोग नहीं करता।"),
    t(`Only ${SITE.researcher.en} and ${SITE.mentor.en} can see individual answers.`, `अलग-अलग जवाब सिर्फ़ ${SITE.researcher.hi} और ${SITE.mentor.hi} देख सकते हैं।`),
    t("Answers are deleted when the project ends.", "प्रोजेक्ट खत्म होने पर जवाब हटा दिए जाएँगे।"),
    t(
      "Nothing is sent until the last screen. Because answers are anonymous, we can't find and remove one person's answers after they are sent.",
      "आखिरी स्क्रीन तक कुछ नहीं भेजा जाता। जवाब गुमनाम हैं, इसलिए भेजने के बाद हम किसी एक व्यक्ति के जवाब ढूँढकर हटा नहीं सकते।"
    ),
  ],
  choice: t("Taking part is a choice", "भाग लेना आपकी मर्ज़ी है"),
  choiceBody: t(
    "Your child can skip any question or close the page at any time, with no consequences. If they are in Class 5 or below, please answer with them.",
    "आपका बच्चा कोई भी सवाल छोड़ सकता है या कभी भी पेज बंद कर सकता है। इसका कोई असर नहीं होगा। अगर वह कक्षा 5 या उससे नीचे है, तो कृपया उसके साथ मिलकर जवाब दें।"
  ),
  questions: t("Every question students see", "छात्रों से पूछे जाने वाले सभी सवाल"),
  startStudent: t("Open the student survey", "छात्र सर्वे खोलें"),
};
