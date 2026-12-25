export interface Question {
  id: string;
  questionUz: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  hintUz: string;
  explanationUz: string;
  timeLimitSec: number;
}

export interface LevelData {
  id: number;
  code: string;
  titleEn: string;
  titleUz: string;
  narrationUz: string;
  unlockNarrationUz: string;
  backgroundImage: string;
  musicMood: 'ambient' | 'tension' | 'high_tension';
  questions: [Question, Question, Question];
}

export const INTRO_IMAGE = '/src/assets/images/cyber_lab_intro_1798207624811.jpg';
export const VAULT_CLOSED_IMAGE = '/src/assets/images/cyber_vault_closed_1798207626221.jpg';
export const VAULT_OPEN_IMAGE = '/src/assets/images/cyber_vault_open_1798207626958.jpg';

export const LEVELS: LevelData[] = [
  {
    id: 1,
    code: '01',
    titleEn: 'PASSWORD LOCK',
    titleUz: 'Parol qulfi va kirish nazorati',
    narrationUz:
      "Birinchi eshik qulflangan. Tizim sizdan xavfsiz parol va autentifikatsiya bilimlarini talab qiladi. Har bir xato javob tizim vaqtini qisqartiradi.",
    unlockNarrationUz:
      "Parol qulfi buzildi. Birinchi po‘lat eshik ochildi. Oldinda — ikkilik kod xonasi.",
    backgroundImage: '/src/assets/images/cyber_lab_intro_1798207624811.jpg',
    musicMood: 'ambient',
    questions: [
      {
        id: 'l1q1',
        questionUz: "Qaysi parol eng kuchli va xavfsiz hisoblanadi?",
        codeSnippet: 'A: 12345678   |   B: aziz2010   |   C: K9#vL!2m@Q7x   |   D: qwertyuiop',
        options: ['12345678', 'aziz2010', 'K9#vL!2m@Q7x', 'qwertyuiop'],
        correctIndex: 2,
        hintUz: "Eng ishonchli parolda katta-kichik harflar, raqamlar va maxsus belgilar aralash bo‘lishi kerak.",
        explanationUz:
          "Uzunligi 12+ belgidan iborat, katta-kichik harf, raqam va maxsus belgilar (!, @, #) qatnashgan parolni taxmin qilish yoki buzish eng qiyin.",
        timeLimitSec: 35,
      },
      {
        id: 'l1q2',
        questionUz: "Ikki faktorli autentifikatsiya (2FA) nimani anglatadi?",
        options: [
          "Bir xil parolni ikki marta kiritishni",
          "Paroldan tashqari ikkinchi tasdiqlash bosqichini (masalan, SMS kod)",
          "Ikki xil brauzerdan foydalanishni",
          "Kompyuterni ikki marta o‘chirib yoqishni",
        ],
        correctIndex: 1,
        hintUz: "Bu usul parolingiz o‘g‘irlansa ham akkauntingizni himoya qiluvchi qo‘shimcha qulfdir.",
        explanationUz:
          "2FA akkauntga kirishda 2 ta dalil so‘raydi: biladigan narsangiz (parol) va sizda bor narsa (telefon SMS kodi yoki autentifikator ilovasi).",
        timeLimitSec: 35,
      },
      {
        id: 'l1q3',
        questionUz: "Har xil saytlarda bir xil parol ishlatish nima uchun xavfli?",
        options: [
          "Internet tezligi pasayib ketadi",
          "Kompyuter ekranining yorug‘ligi kamayadi",
          "Bitta sayt buzilsa, boshqa barcha akkauntlar ham xavf ostida qoladi",
          "Klaviatura tugmalari ishlamay qoladi",
        ],
        correctIndex: 2,
        hintUz: "Tasavvur qiling, uy, maktab va mashina uchun bitta kalit ishlatsangiz nima bo‘ladi?",
        explanationUz:
          "Agar bitta xizmatning ma’lumotlar bazasi sizib chiqsa, buzg‘unchilar o‘sha parolni pochta, ijtimoiy tarmoq va bank ilovalarida ham sinab ko‘rishadi.",
        timeLimitSec: 35,
      },
    ],
  },
  {
    id: 2,
    code: '02',
    titleEn: 'BINARY CODE',
    titleUz: 'Ikkilik sanoq sistemasi va bitlar',
    narrationUz:
      "Server xonasiga kirdingiz. Bu yerda barcha buyruqlar faqat 0 va 1 tilida ishlaydi. Kodni to‘g‘ri o‘qimasangiz, tizim sizni tanimaydi.",
    unlockNarrationUz:
      "Ikkilik signal tasdiqlandi. Server qulfi bo‘shadi. Endi — apparat ta’minoti laboratoriyasi.",
    backgroundImage: '/src/assets/images/cyber_room_server_1798207626080.jpg',
    musicMood: 'ambient',
    questions: [
      {
        id: 'l2q1',
        questionUz: "Ikkilik sanoq sistemasidagi quyidagi kod o‘nlik sistemada qaysi songa teng?",
        codeSnippet: 'BINARY: 1010   →   DECIMAL: ?',
        options: ['8', '10', '12', '14'],
        correctIndex: 1,
        hintUz: "O‘ngdan chapga darajalarni qo‘shing: 8 + 0 + 2 + 0.",
        explanationUz:
          "1×2³ + 0×2² + 1×2¹ + 0×2⁰ = 8 + 0 + 2 + 0 = 10.",
        timeLimitSec: 40,
      },
      {
        id: 'l2q2',
        questionUz: "1 bayt (Byte) ma’lumot nechta bitdan (bit) tashkil topgan?",
        options: ['4 bit', '8 bit', '16 bit', '1024 bit'],
        correctIndex: 1,
        hintUz: "Kompyuter bitta belgini saqlash uchun sakkizta nol yoki birni birlashtiradi.",
        explanationUz:
          "1 bayt = 8 bit. Aynan 8 ta bit 256 xil turli belgi va qiymatlarni ifodalash imkonini beradi.",
        timeLimitSec: 30,
      },
      {
        id: 'l2q3',
        questionUz: "Kompyuter barcha matn, rasm va videolarni qaysi ikkita raqam yordamida qayta ishlaydi?",
        options: ['1 va 2', '0 va 1', '0 va 9', '2 va 8'],
        correctIndex: 1,
        hintUz: "Elektr toki bor (yoqilgan) va yo‘q (o‘chirilgan) holatlarini eslang.",
        explanationUz:
          "Raqamli elektronika ikkita holatda ishlaydi: elektr signali yo‘q (0) va elektr signali bor (1).",
        timeLimitSec: 30,
      },
    ],
  },
  {
    id: 3,
    code: '03',
    titleEn: 'HARDWARE ROOM',
    titleUz: 'Kompyuter apparat ta’minoti',
    narrationUz:
      "Atrof jimjit… faqat protsessor sovutgichlarining past ovozi eshitiladi. Laboratoriya mexanizmini boshqarish uchun uning ichki qismlarini bilishingiz shart.",
    unlockNarrationUz:
      "Apparat bloki ishga tushdi. Og‘ir eshik ochilmoqda. Kiberxavfsizlik sektori yaqin!",
    backgroundImage: '/src/assets/images/cyber_room_hardware_1798207626866.jpg',
    musicMood: 'tension',
    questions: [
      {
        id: 'l3q1',
        questionUz: "Kompyuterning «miyasi» deb ataluvchi va barcha hisob-kitoblarni bajaruvchi qism qaysi?",
        options: ['SSD disk', 'Monitor', 'Markaziy protsessor (CPU)', 'Tovush kartasi'],
        correctIndex: 2,
        hintUz: "Inglizcha qisqartmasi Central Processing Unit.",
        explanationUz:
          "CPU (Markaziy protsessor) dastur buyruqlarini o‘qiydi, mantiqiy va matematik amallarni bajaradi hamda boshqa qurilmalarni boshqaradi.",
        timeLimitSec: 35,
      },
      {
        id: 'l3q2',
        questionUz: "Kompyuter o‘chirilganda ma’lumotlari tozalanib ketadigan tezkor xotira qaysi?",
        options: ['RAM (Tezkor xotira)', 'HDD (Qattiq disk)', 'SSD xotira', 'USB fleshka'],
        correctIndex: 0,
        hintUz: "Dasturlar ishlab turgan paytda ularning vaqtinchalik ma’lumotlari shu yerda saqlanadi.",
        explanationUz:
          "RAM (Random Access Memory) juda tez ishlaydi, lekin elektr quvvati uzilishi bilan undagi vaqtinchalik ma’lumotlar o‘chib ketadi.",
        timeLimitSec: 35,
      },
      {
        id: 'l3q3',
        questionUz: "SSD xotira qurilmasi an’anaviy HDD qattiq diskdan nimasi bilan ustun?",
        options: [
          "Ichida aylanuvchi metall disklari ko‘proq",
          "Ma’lumotlarni ancha tez o‘qiydi va jim ishlaydi",
          "Faqat rasm fayllarini saqlay oladi",
          "Elektr energiyasiga mutlaqo muhtoj emas",
        ],
        correctIndex: 1,
        hintUz: "SSD ichida harakatlanuvchi mexanik qismlar yo‘q — u flesh-xotiraga asoslangan.",
        explanationUz:
          "SSD diskda mexanik aylanuvchi plastinka yo‘qligi sababli u tezroq yuklanadi, kamroq shovqin chiqaradi va zarbaga chidamliroq.",
        timeLimitSec: 35,
      },
    ],
  },
  {
    id: 4,
    code: '04',
    titleEn: 'CYBER SECURITY',
    titleUz: 'Kiberxavfsizlik va tarmoq himoyasi',
    narrationUz:
      "Ogohlantirish! Tizimda begona harakatlar sezildi. Tuzoqqa tushmaslik uchun fishing, shifrlash va tarmoq himoyasini to‘g‘ri farqlang.",
    unlockNarrationUz:
      "Xavfsizlik devori faollashdi. To‘rtinchi eshik ortda qoldi. Endi — yakuniy sinov.",
    backgroundImage: '/src/assets/images/cyber_room_server_1798207626080.jpg',
    musicMood: 'tension',
    questions: [
      {
        id: 'l4q1',
        questionUz: "Fishing (Phishing) hujumi qanday amalga oshiriladi?",
        options: [
          "Kompyuter ekranini tozalash orqali",
          "Soxta xabar yoki sayt orqali foydalanuvchidan parol va karta ma’lumotlarini aldamchilik bilan olish",
          "Dasturni rasmiy do‘kondan yangilash orqali",
          "Wi-Fi router parolini murakkablashtirish orqali",
        ],
        correctIndex: 1,
        hintUz: "Nomlanishi «baliq ovi» so‘zidan kelib chiqqan: soxta qarmoq tashlanadi.",
        explanationUz:
          "Fishing hujumida buzg‘unchilar o‘zini bank, maktab yoki taniqli sayt sifatida ko‘rsatib, shubhali havola orqali shaxsiy ma’lumotlarni o‘g‘irlashadi.",
        timeLimitSec: 35,
      },
      {
        id: 'l4q2',
        questionUz: "Brauzer manzil satrida «https://» va qulf belgisi nimani bildiradi?",
        options: [
          "Sayt mutlaqo reklamasiz ekanini",
          "Siz va sayt o‘rtasidagi ma’lumotlar shifrlangan holda uzatilishini",
          "Sayt faqat maktab kompyuterlarida ochilishini",
          "Internet to‘lovi bekor qilinganini",
        ],
        correctIndex: 1,
        hintUz: "Oxiridagi «S» harfi «Secure» — ya’ni xavfsiz degan ma’noni anglatadi.",
        explanationUz:
          "HTTPS protokoli TLS/SSL shifrlash yordamida uzatilayotgan parol va ma’lumotlarni yo‘lda o‘qishdan himoya qiladi.",
        timeLimitSec: 35,
      },
      {
        id: 'l4q3',
        questionUz: "Xavfsizlik devori (Firewall) ning asosiy vazifasi nima?",
        options: [
          "Kompyuterdagi rasmlarni tahrirlash",
          "Ruxsatsiz va shubhali tarmoq ulanishlarini nazorat qilish va bloklash",
          "O‘yinlar grafikasini kuchaytirish",
          "Batareyani tezroq quvvatlash",
        ],
        correctIndex: 1,
        hintUz: "Uni raqamli laboratoriyaga kirishni tekshiruvchi qo‘riqchi darvoza deb tasavvur qiling.",
        explanationUz:
          "Firewall kiruvchi va chiquvchi tarmoq trafigini qoidalar asosida tekshiradi hamda xavfli ulanishlarni to‘sadi.",
        timeLimitSec: 35,
      },
    ],
  },
  {
    id: 5,
    code: '05',
    titleEn: 'FINAL ESCAPE',
    titleUz: 'Yakuniy raqamli kod va chiqish eshigi',
    narrationUz:
      "Oldingizda ulkan zirhli raqamli darvoza turibdi. Atigi uchta savol qoldi. Barcha bilimingizni jamlang — ozodlik eshigi ochilish arafasida!",
    unlockNarrationUz:
      "Barcha beshta xavfsizlik qulfi yechildi. Asosiy raqamli seyf ochilmoqda…",
    backgroundImage: '/src/assets/images/cyber_vault_closed_1798207626221.jpg',
    musicMood: 'high_tension',
    questions: [
      {
        id: 'l5q1',
        questionUz: "Qurilmaga tarmoqda boshqa qurilmalar bilan bog‘lanish uchun beriladigan noyob manzil qanday ataladi?",
        options: ['CPU manzil', 'IP manzil', 'USB port', 'HTML teg'],
        correctIndex: 1,
        hintUz: "Har bir uyning pochta manzili bo‘lgani kabi, tarmoqdagi qurilmaning ham «Internet Protocol» manzili bo‘ladi.",
        explanationUz:
          "IP manzil (masalan, 192.168.1.1) tarmoqdagi har bir qurilmani aniqlash va ma’lumotlarni to‘g‘ri manzilga yetkazish uchun xizmat qiladi.",
        timeLimitSec: 35,
      },
      {
        id: 'l5q2',
        questionUz: "Dasturlashda muammoni hal qilish uchun tuzilgan aniq, ketma-ket qadamlar ro‘yxati nima deyiladi?",
        options: ['Algoritm', 'Klaviatura', 'Protokol', 'Piksel'],
        correctIndex: 0,
        hintUz: "Bu so‘z buyuk olim Muhammad al-Xorazmiy nomi bilan bog‘liq!",
        explanationUz:
          "Algoritm — ma’lum natijaga erishish uchun bajariladigan aniq va tartibli ko‘rsatmalar ketma-ketligi. Uning nomi buyuk vatandoshimiz Al-Xorazmiydan olingan.",
        timeLimitSec: 35,
      },
      {
        id: 'l5q3',
        questionUz: "Bulutli texnologiya (Cloud Computing) qanday qulaylik yaratadi?",
        options: [
          "Ob-havoni o‘zgartirishga yordam beradi",
          "Fayl va dasturlarni internet orqali istalgan qurilmadan saqlash va ishlatish imkonini beradi",
          "Monitor o‘lchamini kattalashtiradi",
          "Internetsiz ham butun dunyo saytlarini ochadi",
        ],
        correctIndex: 1,
        hintUz: "Google Drive yoki shunga o‘xshash onlayn xotiralarni eslang.",
        explanationUz:
          "Bulutli texnologiyada ma’lumotlar masofaviy xavfsiz serverlarda saqlanadi, shuning uchun ularga telefon yoki kompyuterdan internet orqali kirish mumkin.",
        timeLimitSec: 40,
      },
    ],
  },
];

export const TOTAL_QUESTIONS = LEVELS.reduce((acc, lvl) => acc + lvl.questions.length, 0);
export const POINTS_PER_CORRECT = 10;
export const HINT_PENALTY = 2;

export interface RankInfo {
  titleEn: string;
  titleUz: string;
  messageUz: string;
}

export function getRankForScore(score: number): RankInfo {
  const max = TOTAL_QUESTIONS * POINTS_PER_CORRECT;
  const pct = max > 0 ? (score / max) * 100 : 0;
  if (pct >= 90) {
    return {
      titleEn: 'DIGITAL MASTER',
      titleUz: 'Raqamli Usta',
      messageUz:
        "Ajoyib natija! Siz barcha xavfsizlik qulflarini yuksak aniqlik bilan yechdingiz va laboratoriyadan muvaffaqiyatli chiqdingiz.",
    };
  }
  if (pct >= 70) {
    return {
      titleEn: 'CYBER ARCHITECT',
      titleUz: 'Kiber Arxitektor',
      messageUz:
        "Zo‘r chiqish! Kuchli IT bilimlaringiz sizni murakkab raqamli tuzoqlardan olib chiqdi.",
    };
  }
  if (pct >= 45) {
    return {
      titleEn: 'SECURITY SPECIALIST',
      titleUz: 'Xavfsizlik Mutaxassisi',
      messageUz:
        "Yaxshi harakat! Asosiy tizimlarni yechdingiz, yanada ko‘proq mashq bilan Digital Master darajasiga chiqasiz.",
    };
  }
  return {
    titleEn: 'DIGITAL EXPLORER',
    titleUz: 'Raqamli Izlanuvchi',
    messageUz:
      "Missiya yakunlandi! Har bir xato — yangi bilim kalitidir. Qayta urinib, yuqori natija ko‘rsating.",
  };
}

export interface MissionHistoryEntry {
  id: string;
  dateIso: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  durationSec: number;
  rankEn: string;
}

const HISTORY_STORAGE_KEY = 'cyber_escape_room_history_v1';

export function loadMissionHistory(): MissionHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, 8) : [];
  } catch {
    return [];
  }
}

export function saveMissionHistory(entry: MissionHistoryEntry): MissionHistoryEntry[] {
  const existing = loadMissionHistory();
  const next = [entry, ...existing].slice(0, 8);
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
  return next;
}
