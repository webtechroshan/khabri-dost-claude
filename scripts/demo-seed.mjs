/**
 * Fills the LOCAL Firestore emulator with sample ("नमूना") content so the owner can judge the look.
 * Every article says "नमूना" in its summary and body; no real people, quotes or figures; placeholder images.
 * Refuses to run without FIRESTORE_EMULATOR_HOST, so it can never write to production.
 *
 *   FIRESTORE_EMULATOR_HOST=127.0.0.1:8085 node scripts/demo-seed.mjs   (or: npm run preview:local)
 */
import fs from 'fs';

const host = process.env.FIRESTORE_EMULATOR_HOST;
if (!host) {
  console.error('FIRESTORE_EMULATOR_HOST is not set; refusing to write anywhere else.');
  process.exit(1);
}
const cfg = JSON.parse(fs.readFileSync('firebase-applet-config.json', 'utf8'));
const base = `http://${host}/v1/projects/${cfg.projectId}/databases/${encodeURIComponent(cfg.firestoreDatabaseId || '(default)')}/documents`;

const v = (x) =>
  typeof x === 'boolean' ? { booleanValue: x }
  : typeof x === 'number' ? { integerValue: String(x) }
  : Array.isArray(x) ? { arrayValue: { values: x.map(v) } }
  : x && typeof x === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(x).map(([k, val]) => [k, v(val)])) } }
  : { stringValue: String(x) };

async function put(path, data) {
  const fields = Object.fromEntries(Object.entries(data).map(([k, val]) => [k, v(val)]));
  const res = await fetch(`${base}/${path}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer owner' },
    body: JSON.stringify({ fields }),
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
}

const COLORS = { national: ['#1d4e89', '#dbe7f5'], state: ['#7a3e9d', '#efe3f6'], politics: ['#b3261e', '#f8e1df'], business: ['#0f6b4f', '#dcf1e9'], sports: ['#c25e00', '#fbe8d6'], tech: ['#2c4a8a', '#e1e8f7'], entertainment: ['#a3195b', '#f8e0ec'], world: ['#245c6b', '#ddeef2'], lifestyle: ['#6b5a12', '#f4efd8'] };
const LABEL = { national: 'देश', state: 'राज्य', politics: 'राजनीति', business: 'बिज़नेस', sports: 'खेल', tech: 'टेक', entertainment: 'मनोरंजन', world: 'दुनिया', lifestyle: 'लाइफ़स्टाइल' };
const svg = (cat, n) => {
  const [fg, bg] = COLORS[cat];
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675"><rect width="1200" height="675" fill="${bg}"/>` +
    `<circle cx="${900 - n * 120}" cy="200" r="260" fill="${fg}" opacity=".12"/><rect x="0" y="555" width="1200" height="120" fill="${fg}" opacity=".9"/>` +
    `<text x="60" y="632" font-size="52" fill="#fff" font-family="sans-serif">नमूना चित्र · ${LABEL[cat]}</text></svg>`);
};

// Generic, non-factual sample stories: [category, title, subcategory?]
const STORIES = [
  ['national', 'मानसून से पहले शहरों में नालों की सफ़ाई का काम तेज़, नगर निकायों को निर्देश'],
  ['national', 'रेल यात्रियों के लिए स्टेशनों पर नई सुविधाओं की तैयारी, कई जगह काम शुरू'],
  ['national', 'सरकारी स्कूलों में डिजिटल कक्षाओं का विस्तार, शिक्षकों को प्रशिक्षण'],
  ['state', 'राजधानी में नई बस सेवा शुरू करने की योजना, रूट पर विचार जारी', 'up'],
  ['state', 'गंगा किनारे घाटों के सौंदर्यीकरण का काम अगले चरण में', 'bihar'],
  ['state', 'किसानों के लिए मंडियों में ऑनलाइन पंजीकरण की सुविधा', 'mp'],
  ['state', 'पर्यटन सीज़न से पहले किलों और महलों में तैयारियाँ', 'rajasthan'],
  ['state', 'सर्दी में प्रदूषण रोकने के लिए निगरानी दल सक्रिय', 'delhi'],
  ['politics', 'विधानसभा सत्र से पहले दलों की बैठकें, कई मुद्दों पर चर्चा की तैयारी'],
  ['politics', 'स्थानीय निकाय चुनाव की तैयारी, मतदाता सूची के पुनरीक्षण का काम'],
  ['politics', 'संसदीय समिति ने विभागों से रिपोर्ट माँगी, अगली बैठक जल्द'],
  ['business', 'छोटे कारोबारियों के लिए डिजिटल भुगतान पर जागरूकता अभियान'],
  ['business', 'त्योहारी सीज़न में बाज़ारों में रौनक, दुकानदारों को अच्छी बिक्री की उम्मीद'],
  ['business', 'स्टार्टअप मेले में युवा उद्यमियों ने अपने आइडिया पेश किए'],
  ['sports', 'ज़िला स्तर की खेल प्रतियोगिता शुरू, स्कूलों की टीमें मैदान में'],
  ['sports', 'युवा खिलाड़ियों के लिए नई खेल अकादमी खोलने की तैयारी'],
  ['sports', 'घरेलू क्रिकेट टूर्नामेंट में रोमांचक मुक़ाबला, आख़िरी ओवर में फ़ैसला'],
  ['tech', 'स्मार्टफ़ोन पर ऑनलाइन धोखाधड़ी से बचने के आसान तरीक़े'],
  ['tech', 'गाँवों तक तेज़ इंटरनेट पहुँचाने के लिए नए टावर लगाने का काम'],
  ['tech', 'बच्चों के लिए सुरक्षित इंटरनेट: अभिभावक इन सेटिंग्स पर ध्यान दें'],
  ['entertainment', 'क्षेत्रीय सिनेमा को बढ़ावा देने के लिए शहर में फ़िल्म महोत्सव'],
  ['entertainment', 'लोक संगीत की शाम में कलाकारों ने पारंपरिक गीत सुनाए'],
  ['entertainment', 'नाट्य उत्सव में युवाओं की प्रस्तुतियों ने दर्शकों का ध्यान खींचा'],
  ['world', 'पड़ोसी देशों के बीच व्यापार बढ़ाने पर बातचीत का नया दौर'],
  ['world', 'जलवायु सम्मेलन में कई देशों ने स्वच्छ ऊर्जा पर ज़ोर दिया'],
  ['world', 'अंतरराष्ट्रीय छात्र विनिमय कार्यक्रम के लिए आवेदन शुरू'],
  ['lifestyle', 'सर्दियों में सेहत का ख़याल: खान-पान में करें ये बदलाव'],
  ['lifestyle', 'घर पर पौधे लगाने का शौक़: शुरुआत करने वालों के लिए सुझाव'],
  ['lifestyle', 'त्योहारों में पारंपरिक मिठाइयाँ घर पर बनाने की आसान विधि'],
];

const body = (title, cat) =>
  `<p><strong>नमूना ख़बर:</strong> यह लेख केवल स्थानीय पूर्वावलोकन के लिए है, ताकि साइट का डिज़ाइन देखा जा सके। यह वास्तविक ख़बर नहीं है।</p>` +
  `<p>${title} — इस विषय पर यह नमूना पाठ बताता है कि एक सामान्य ख़बर पन्ने पर कैसी दिखेगी: शीर्षक, सारांश, चित्र, उपशीर्षक और अनुच्छेद।</p>` +
  `<h2>मुख्य बातें</h2>` +
  `<p>${LABEL[cat]} डेस्क की ख़बरों में आम तौर पर पृष्ठभूमि, ताज़ा स्थिति और आगे की संभावनाएँ होती हैं। यहाँ वही ढाँचा नमूने के तौर पर दिखाया गया है।</p>` +
  `<p>लंबे अनुच्छेदों में देवनागरी पाठ की पठनीयता, मात्राओं की ऊँचाई और पंक्तियों के बीच की दूरी जाँचने के लिए यह वाक्य थोड़ा लंबा रखा गया है, ताकि मोबाइल पर कई पंक्तियाँ बनें।</p>` +
  `<h2>आगे क्या</h2>` +
  `<p>असली ख़बरें न्यूज़रूम से प्रकाशित होंगी। यह नमूना केवल एमुलेटर में मौजूद है और असली वेबसाइट पर कभी नहीं दिखेगा।</p>`;

const DESK = { uid: 'demo-desk', name: 'खबरी दोस्त डेस्क' };
const now = Date.now();
const counter = {};
const articles = STORIES.map(([cat, title, sub], i) => {
  counter[cat] = (counter[cat] || 0) + 1;
  const at = new Date(now - i * 53 * 60_000).toISOString();
  return {
    id: `demo_${String(i + 1).padStart(2, '0')}`,
    title,
    summary: `नमूना: ${title}। यह सारांश केवल डिज़ाइन देखने के लिए है, वास्तविक ख़बर नहीं।`,
    content: body(title, cat),
    category: cat,
    ...(sub ? { subcategory: sub } : {}),
    status: 'published',
    authorName: DESK.name,
    authorUid: DESK.uid,
    authorRole: 'डेस्क',
    location: '',
    imageUrl: svg(cat, counter[cat]),
    ...(i === 0 ? { galleryImages: [svg(cat, 2), svg(cat, 3)], location: 'नमूना शहर' } : {}),
    imageAltText: `नमूना चित्र: ${LABEL[cat]}`,
    imageCaption: 'नमूना चित्र',
    tags: ['नमूना', LABEL[cat]],
    highlights: i === 0 ? ['यह नमूना ख़बर है', 'डिज़ाइन देखने के लिए बनाई गई', 'असली साइट पर नहीं दिखेगी'] : [],
    isBreaking: i === 0,
    isTopStory: i === 1 || i === 3,
    videoUrl: '',
    viewsCount: ((i * 7) % STORIES.length) + 1, // mixed, so "trending" differs from "latest" in the preview
    likesCount: 0,
    createdAt: at,
    publishedAt: at,
    updatedAt: at,
  };
});
for (const a of articles) {
  const { id, ...data } = a;
  await put(`articles/${id}`, data);
}

const authors = [
  { ...DESK, role: 'समाचार डेस्क', bio: 'नमूना प्रोफ़ाइल: खबरी दोस्त डेस्क की ख़बरें यहाँ दिखती हैं। यह प्रोफ़ाइल केवल स्थानीय पूर्वावलोकन के लिए है।', expertise: ['देश', 'राज्य', 'राजनीति'], order: 1 },
  { uid: 'demo-editor', name: 'नमूना संपादक', role: 'संपादक (नमूना)', bio: 'नमूना प्रोफ़ाइल: यह कोई असली व्यक्ति नहीं है; टीम पेज का डिज़ाइन दिखाने के लिए बनाई गई है।', expertise: ['बिज़नेस', 'टेक'], order: 2 },
];
for (const a of authors) await put(`authors/${a.uid}`, { ...a, updatedAt: new Date(now).toISOString() });

const t = (min) => new Date(now - min * 60_000).toISOString();
await put('live_blogs/demo_live', {
  title: 'नमूना लाइव: मौसम और यातायात अपडेट',
  summary: 'नमूना लाइव ब्लॉग: लाइव कवरेज पन्ने का डिज़ाइन देखने के लिए। वास्तविक ख़बर नहीं।',
  category: 'national',
  isLive: true,
  startedAt: t(180),
  lastUpdatedAt: t(10),
  coverImage: '',
  keyHighlights: ['नमूना मुख्य बिंदु: अपडेट समय के क्रम में दिखते हैं', 'ज़रूरी अपडेट अलग रंग में दिखते हैं'],
  updates: [
    { id: 'u1', timestamp: '', title: 'नमूना अपडेट: कवरेज शुरू', content: 'यह पहला नमूना अपडेट है।', authorName: DESK.name, tag: 'शुरुआत', isImportant: false, createdAt: t(180) },
    { id: 'u2', timestamp: '', title: 'नमूना अपडेट: ज़रूरी सूचना', content: 'ज़रूरी अपडेट ऐसा दिखता है।\nदूसरी पंक्ति।', authorName: DESK.name, tag: 'ज़रूरी', isImportant: true, createdAt: t(90) },
    { id: 'u2b', timestamp: '', title: 'नमूना अपडेट: पोस्ट का लिंक', content: 'सोशल मीडिया पोस्ट या स्रोत का लिंक ऐसा दिखता है (नमूना, example.com)।', authorName: DESK.name, tag: '', isImportant: false, linkUrl: 'https://example.com/post', createdAt: t(40) },
    { id: 'u3', timestamp: '', title: 'नमूना अपडेट: ताज़ा स्थिति', content: 'यह सबसे नया नमूना अपडेट है।', authorName: DESK.name, tag: '', isImportant: false, createdAt: t(10) },
  ],
});

// Sample newsroom members (reserved .test domain) so the newsroom can be opened in the preview:
// in the browser console run window.__kdTestSignIn('admin@example.test'), then open /admin.
for (const m of [
  { email: 'admin@example.test', name: 'नमूना एडमिन', role: 'super_admin' },
  { email: 'editor@example.test', name: 'नमूना संपादक', role: 'editor' },
]) await put(`staff/${encodeURIComponent(m.email)}`, { ...m, status: 'active', joinedAt: new Date(now).toISOString(), articlesCount: 0 });

const today = new Date(Date.now() + 330 * 60_000).toISOString().slice(0, 10);
// Sample header extras so the preview shows the #tag row and social icons (placeholder links on example.com).
await put("settings/portal_config", {
  trendingTopics: ["नमूना टैग", "मौसम", "परीक्षा", "खेती"],
  // Sample widgets (clearly marked; real rates and Rashifal are entered by editors in the newsroom).
  sidebarWidgets: {
    showOpinionPoll: true, pollId: "demo-poll", pollQuestion: "नमूना सवाल: क्या आप रोज़ ख़बरें फ़ोन पर पढ़ते हैं?", pollOptionA: "हाँ", pollOptionB: "नहीं", pollOptionC: "कभी-कभी",
    showGoldRate: true, goldRateCity: "नमूना शहर", goldRateSource: "नमूना आँकड़े, असली भाव नहीं", goldRateUpdateDate: today,
    goldRate24k: 10000, goldRate22k: 9000, goldRate18k: 8000, silverRate1kg: 100000,
    showRashifal: true, rashifalDate: today,
    customRashifalList: ["mesh", "vrishabh", "mithun"].map((id) => ({ id, sign: id, symbol: "", ruler: "", prediction: "नमूना राशिफल: यह पाठ केवल डिज़ाइन देखने के लिए है।", luckyNumber: 0, luckyColor: "" })),
  },
  headerFooter: { socialLinks: { whatsappChannel: "https://example.com/whatsapp", youtube: "https://example.com/youtube", facebook: "https://example.com/facebook", twitter: "https://example.com/x" } },
});

console.log(`demo seed: ${articles.length} sample articles, ${authors.length} author profiles, 1 live blog, 2 staff (emulator only)`);
