// Verified record identifiers in UD Kazakh-KTB r2.18. Commentary is editorial.
// A match in form or theme is NOT a semantic paraphrase. Dates concern works, not treebank transcription.
export const sourceMetadata={
  "sholpan.tagged.txt": {
    "genre": "literature",
    "title": "Магжан Жумабаев, «Шолпанның күнәсі»",
    "year": 1923,
    "dateKind": "год публикации произведения",
    "dateSource": "https://www.pushkinlibrary.kz/exhibitions/Magjan_kaz_html/sud_ba.html",
    "workSource": "https://qazcorpus.kz/_paralel-ishkorpus/indexru.php?soz=%D1%81%D3%A9%D0%B7"
  },
  "Жиырма_Бесінші_Сөз.tagged.txt": {
    "genre": "essay",
    "title": "Абай, «Жиырма бесінші сөз»",
    "year": 1894,
    "dateKind": "год написания произведения",
    "dateSource": "https://abaiqunanbaiuly.enu.kz/2020/12/08/%D0%B6%D0%B8%D1%8B%D1%80%D0%BC%D0%B0-%D0%B1%D0%B5%D1%81%D1%96%D0%BD%D1%88%D1%96-%D1%81%D3%A9%D0%B7/"
  },
  "Ер_Төстік.tagged.txt": {
    "genre": "folklore",
    "title": "Ер Төстік — сказка",
    "dateKind": "дата данной редакции не установлена"
  },
  "akorda-random.tagged.txt": {
    "genre": "public",
    "title": "Публичные и официальные тексты, коллекция akorda-random",
    "dateKind": "дата конкретной публикации не установлена"
  },
  "wikitravel.tagged.txt": {
    "genre": "phrasebook",
    "title": "Wikitravel — разговорные фразы",
    "dateKind": "учебно-разговорный образец, не запись устной речи"
  },
  "udhr.tagged.txt": {
    "genre": "legal",
    "title": "Всеобщая декларация прав человека, казахская версия",
    "dateKind": "дата казахского перевода не установлена"
  },
  "story.tagged.txt": {
    "genre": "narrative",
    "title": "Повествовательный текст story",
    "dateKind": "автор и дата не установлены"
  },
  "kdt.tagged.txt": {
    "genre": "narrative",
    "title": "Повествовательный текст kdt",
    "dateKind": "автор и дата не установлены"
  },
  "Иран.tagged.txt": {
    "genre": "reference",
    "title": "Иран — справочный текст",
    "dateKind": "дата текста не установлена"
  },
  "Шымкент.tagged.txt": {
    "genre": "reference",
    "title": "Шымкент — справочный текст",
    "dateKind": "дата текста не установлена"
  },
  "wikipedia.tagged.txt": {
    "genre": "reference",
    "title": "Wikipedia — подборка текстов",
    "dateKind": "дата текста не установлена"
  }
};
export const evidenceByStudy=[
  [
    {
      "id": "story.tagged.txt:15:219",
      "match": "терезеден",
      "note": "Направление взгляда через окно; қарап тұр — реальное сочетание деепричастия и глагола положения.",
      "relation": "construction",
      "document": "story.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:97:1702",
      "match": "терезесінен",
      "note": "Исходный падеж после притяжательной формы указывает на окно как точку наблюдения.",
      "relation": "marker",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "Ер_Төстік.tagged.txt:15:237",
      "match": "шаңыраққа",
      "note": "Дательный падеж при қараса обозначает предмет взгляда.",
      "relation": "construction",
      "document": "Ер_Төстік.tagged.txt"
    }
  ],
  [
    {
      "id": "wikitravel.tagged.txt:4:24",
      "match": "танысқаныма",
      "note": "Радость от знакомства выражена через форму действия с притяжательным и дательным показателями.",
      "relation": "construction",
      "document": "wikitravel.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:194:3475",
      "match": "көргеніме",
      "note": "Радость от встречи в официальной речи: действие становится предметом эмоциональной оценки.",
      "relation": "construction",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "kdt.tagged.txt:145:2307",
      "match": "қалғанына",
      "note": "Радость в связи с результатом другого действия.",
      "relation": "construction",
      "document": "kdt.tagged.txt"
    }
  ],
  [
    {
      "id": "sholpan.tagged.txt:7:280",
      "match": "Ғашық",
      "note": "Литературное выражение близости через особую ценность слова любимого человека; не синоним тоски.",
      "relation": "theme",
      "document": "sholpan.tagged.txt"
    },
    {
      "id": "sholpan.tagged.txt:1:0",
      "match": "жоқ",
      "note": "Отсутствие ребёнка связывается с оценкой жизни: иной тип отсутствия, не тоска по собеседнику.",
      "relation": "theme",
      "document": "sholpan.tagged.txt"
    },
    {
      "id": "kdt.tagged.txt:180:2878",
      "match": "қайтқысы",
      "note": "Желание вернуться выражено той же конструкцией -ғы/-қы + принадлежность + кел.",
      "relation": "construction",
      "document": "kdt.tagged.txt"
    }
  ],
  [
    {
      "id": "wikitravel.tagged.txt:5:34",
      "match": "алмаймын",
      "note": "Та же отрицательная конструкция возможности в ситуации общения.",
      "relation": "construction",
      "document": "wikitravel.tagged.txt"
    },
    {
      "id": "kdt.tagged.txt:200:3187",
      "match": "алмайды",
      "note": "Отрицательная возможность в реплике о действиях другого лица.",
      "relation": "construction",
      "document": "kdt.tagged.txt"
    },
    {
      "id": "udhr.tagged.txt:20:668",
      "match": "болмайды",
      "note": "Нормативный запрет, а не личная неспособность терпеть.",
      "relation": "contrast",
      "document": "udhr.tagged.txt"
    }
  ],
  [
    {
      "id": "sholpan.tagged.txt:6:222",
      "match": "қорқушы",
      "note": "Страх утраты любви выражен через предполагаемое изменение отношений.",
      "relation": "theme",
      "document": "sholpan.tagged.txt"
    },
    {
      "id": "wikitravel.tagged.txt:15:136",
      "match": "жоғалтып",
      "note": "Утрата представлена как состоявшееся действие, а не как объект страха.",
      "relation": "contrast",
      "document": "wikitravel.tagged.txt"
    },
    {
      "id": "Жиырма_Бесінші_Сөз.tagged.txt:32:847",
      "match": "қорық",
      "note": "Страх выражен как побуждение в нравственном рассуждении.",
      "relation": "marker",
      "document": "Жиырма_Бесінші_Сөз.tagged.txt"
    }
  ],
  [
    {
      "id": "kdt.tagged.txt:48:857",
      "match": "түсіне",
      "note": "Невозможность понять произошедшее: түсіне алмады.",
      "relation": "construction",
      "document": "kdt.tagged.txt"
    },
    {
      "id": "story.tagged.txt:44:776",
      "match": "бастады",
      "note": "Начало более отчётливого восприятия: ести бастады.",
      "relation": "construction",
      "document": "story.tagged.txt"
    },
    {
      "id": "Иран.tagged.txt:42:1108",
      "match": "бастады",
      "note": "Начало роста городов в историко-справочном изложении.",
      "relation": "construction",
      "document": "Иран.tagged.txt"
    }
  ],
  [
    {
      "id": "akorda-random.tagged.txt:26:442",
      "match": "ниет",
      "note": "Намерение выражено существительным и білдіру в деловой речи.",
      "relation": "contrast",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "Жиырма_Бесінші_Сөз.tagged.txt:17:420",
      "match": "ниет",
      "note": "Намерение становится предметом отрицательной оценки.",
      "relation": "theme",
      "document": "Жиырма_Бесінші_Сөз.tagged.txt"
    },
    {
      "id": "Жиырма_Бесінші_Сөз.tagged.txt:28:735",
      "match": "қайтты",
      "note": "Буквальное возвращение в отличие от переносного ойымнан қайттым.",
      "relation": "marker",
      "document": "Жиырма_Бесінші_Сөз.tagged.txt"
    }
  ],
  [
    {
      "id": "Ер_Төстік.tagged.txt:11:148",
      "match": "өтеді",
      "note": "Время представлено как протекающий промежуток; айлар өтеді.",
      "relation": "construction",
      "document": "Ер_Төстік.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:197:3535",
      "match": "уақыт",
      "note": "Время задано как интервал изменений.",
      "relation": "contrast",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "kdt.tagged.txt:180:2878",
      "match": "тезірек",
      "note": "Сравнительная степень относится к возвращению, а не к времени как таковому.",
      "relation": "marker",
      "document": "kdt.tagged.txt"
    }
  ],
  [
    {
      "id": "sholpan.tagged.txt:21:671",
      "match": "шығар",
      "note": "Неуверенность в оценке выражается вопросом и предположительной формой.",
      "relation": "theme",
      "document": "sholpan.tagged.txt"
    },
    {
      "id": "kdt.tagged.txt:219:3490",
      "match": "білмеймін",
      "note": "Вложенный вопрос становится содержанием неизвестного.",
      "relation": "construction",
      "document": "kdt.tagged.txt"
    },
    {
      "id": "story.tagged.txt:25:417",
      "match": "білмейді",
      "note": "Неизвестность выражена через отрицание знания с зависимой конструкцией.",
      "relation": "construction",
      "document": "story.tagged.txt"
    }
  ],
  [
    {
      "id": "Иран.tagged.txt:57:1652",
      "match": "күшейіп",
      "note": "Усиление относится к власти; тот же глагол изменения степени, но другая действительность.",
      "relation": "marker",
      "document": "Иран.tagged.txt"
    },
    {
      "id": "kdt.tagged.txt:264:4296",
      "match": "көбейіп",
      "note": "Нарастание смеха и изменение атмосферы разговора.",
      "relation": "contrast",
      "document": "kdt.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:315:5620",
      "match": "артқан",
      "note": "Рост одного явления соотнесён с улучшением другого.",
      "relation": "construction",
      "document": "akorda-random.tagged.txt"
    }
  ],
  [
    {
      "id": "kdt.tagged.txt:264:4296",
      "match": "сайын",
      "note": "Два изменяющихся процесса соотнесены через сайын.",
      "relation": "construction",
      "document": "kdt.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:315:5620",
      "match": "сайын",
      "note": "Соотнесённое изменение экономики и благосостояния в публичной речи.",
      "relation": "construction",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:121:2163",
      "match": "сайын",
      "note": "Повторяемость во времени; не пропорциональное изменение.",
      "relation": "contrast",
      "document": "akorda-random.tagged.txt"
    }
  ],
  [
    {
      "id": "akorda-random.tagged.txt:224:4008",
      "match": "үшін",
      "note": "Действие ради своей страны; послелог оформляет направленность пользы.",
      "relation": "construction",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:107:1900",
      "match": "үшін",
      "note": "Цель задана целой предикативной конструкцией, а не отдельным лицом.",
      "relation": "construction",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "Жиырма_Бесінші_Сөз.tagged.txt:2:31",
      "match": "үшін",
      "note": "Иная функция сочетания с үшін; не следует считать все употребления указанием на получателя пользы.",
      "relation": "contrast",
      "document": "Жиырма_Бесінші_Сөз.tagged.txt"
    }
  ],
  [
    {
      "id": "akorda-random.tagged.txt:53:913",
      "match": "сезіп",
      "note": "Переживаемое сопротивление выражено глаголом чувства и вспомогательным тұр.",
      "relation": "construction",
      "document": "akorda-random.tagged.txt"
    },
    {
      "id": "kdt.tagged.txt:191:3025",
      "match": "сезіп",
      "note": "Вложенная ситуация оформлена как объект восприятия.",
      "relation": "construction",
      "document": "kdt.tagged.txt"
    },
    {
      "id": "akorda-random.tagged.txt:78:1385",
      "match": "түсіндіре",
      "note": "Способность объяснить — иной аспект выражения мысли.",
      "relation": "contrast",
      "document": "akorda-random.tagged.txt"
    }
  ],
  [
    {
      "id": "wikipedia.tagged.txt:50:817",
      "match": "сүрген",
      "note": "Жизнь человека в прошлом выражена сочетанием өмір сүру с -ген.",
      "relation": "construction",
      "document": "wikipedia.tagged.txt"
    },
    {
      "id": "sholpan.tagged.txt:19:611",
      "match": "өмір",
      "note": "Протекание человеческой жизни раскрывается в литературном образе.",
      "relation": "theme",
      "document": "sholpan.tagged.txt"
    },
    {
      "id": "Иран.tagged.txt:30:771",
      "match": "бастады",
      "note": "Историческое событие отнесено к древнему времени; дата события не датирует сам текст.",
      "relation": "contrast",
      "document": "Иран.tagged.txt"
    }
  ],
  [
    {
      "id": "Жиырма_Бесінші_Сөз.tagged.txt:10:241",
      "match": "білсең",
      "note": "Условное знание и предполагаемый результат, не контрфактическое сожаление.",
      "relation": "construction",
      "document": "Жиырма_Бесінші_Сөз.tagged.txt"
    },
    {
      "id": "Жиырма_Бесінші_Сөз.tagged.txt:13:303",
      "match": "алсам",
      "note": "Условная форма участвует в выражении желания.",
      "relation": "construction",
      "document": "Жиырма_Бесінші_Сөз.tagged.txt"
    },
    {
      "id": "Шымкент.tagged.txt:5:103",
      "match": "расталса",
      "note": "Условие и возможность результата в справочном изложении.",
      "relation": "contrast",
      "document": "Шымкент.tagged.txt"
    }
  ]
];
export const researchLinks=[[1,5,9],[0,2,12],[1,4,12],[4,8,12],[2,3,14],[8,9,10],[4,11,14],[9,13,8],[5,7,14],[5,7,10],[5,9,8],[3,6,12],[1,2,8],[0,7,14],[4,6,8]];
export const genreLabels={literature:"Художественная литература",essay:"Философская и нравственная проза",folklore:"Фольклор",public:"Официальная и публичная речь",phrasebook:"Разговорные фразы (разговорник)",legal:"Правовой текст",narrative:"Повествовательный текст",reference:"Справочные тексты"};
export const relationLabels={construction:"Сходная конструкция",marker:"Та же форма или лексическое средство",theme:"Связанное содержание",contrast:"Сопоставление различий"};

 // Historical observations are comparisons of particular forms, not a reconstructed chronology.
 export const historicalByStudy=[
 ["Жиырма_Бесінші_Сөз.tagged.txt:6:129","ойына","Дательный падеж в выражении направления мысли, не физического взгляда."],
 ["sholpan.tagged.txt:2:49","сүйгеніне","Причастно-притяжательная форма связывает чувство с человеком; сопоставить оформление отношения."],
 ["sholpan.tagged.txt:7:280","Ғашық","Литературное выражение ценности близкого человека, не эквивалент скучания."],
 ["Жиырма_Бесінші_Сөз.tagged.txt:19:483","шыға алмай","Деепричастие с отрицательным ал: невозможность действия."],
 ["sholpan.tagged.txt:6:222","қорқушы","Страх изменения любви в литературной речи."],
 ["Жиырма_Бесінші_Сөз.tagged.txt:22:557","ұқтырса","Действие, направленное на понимание другим человеком; не форма начала понимания."],
 ["Жиырма_Бесінші_Сөз.tagged.txt:17:420","ниет","Намерение выражено лексически, а не через глагольную конструкцию."],
 ["sholpan.tagged.txt:19:611","өмір озды","Протекание жизни выражено метафорой движения."],
 ["sholpan.tagged.txt:21:671","шығар","Предположение и неопределённость оценки."],
 ["sholpan.tagged.txt:6:222","бәсеңдер","Изменение интенсивности в отношении чувства, а не дождя."],
 ["Жиырма_Бесінші_Сөз.tagged.txt:10:241","білсең","Связь знания и результата, но без пропорционального нарастания."],
 ["Жиырма_Бесінші_Сөз.tagged.txt:18:435","болайын деп","Цель и намерение представлены глагольной конструкцией."],
 ["sholpan.tagged.txt:12:397","сездірмеске","Сокрытие переживания: иная сторона выражения чувств."],
 ["sholpan.tagged.txt:19:611","өмір озды","Литературное осмысление прошедшей жизни."],
 ["Жиырма_Бесінші_Сөз.tagged.txt:13:303","алсам екен","Условная форма с екен в выражении желания, не обязательно сожаление о прошлом."]
 ].map(([id,match,note])=>({id,match,note,relation:"contrast",document:id.split(":")[0]}));
