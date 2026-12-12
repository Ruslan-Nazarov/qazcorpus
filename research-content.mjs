// QazCorpus editorial demonstration, stage 7/8. Not a normative authority.
export const literacy=[
 {id:"dat-front",kind:"spelling",title:"Гармония и конечный согласный",example:"Мен мектепке барамын.",wrong:"мектепқа",right:"мектепке",parts:["мектеп","ке"],explanation:"В слове мектеп передний ряд гласных, конечный п глухой. Дательный показатель в этом примере — -ке, а не -қа. В заимствованиях и сложных основах класс может требовать словарной проверки.",topics:["kk.phon.harmony","kk.phon.consonant","kk.noun.dat"],query:"мектеп"},
 {id:"dat-back",kind:"spelling",title:"Дательный падеж после гласной",example:"Мен қалаға барамын.",wrong:"қалаге",right:"қалаға",parts:["қала","ға"],explanation:"Последняя гласная основы относится к заднему ряду. После гласной здесь используется -ға. Сравните мектепке: меняются и гласная, и согласная аффикса.",topics:["kk.phon.harmony","kk.noun.dat"],query:"қала"},
 {id:"stem",kind:"spelling",title:"Чередование в основе",example:"Менің кітабым үстелде жатыр.",wrong:"кітапым",right:"кітабым",parts:["кітаб","ым"],explanation:"В этой форме кітап перед гласным притяжательным показателем имеет поверхностную основу кітаб-. Сравните кітаптар, где п сохраняется. Не распространяйте чередование механически на все слова.",topics:["kk.phon.stemAlternation","kk.noun.poss"],query:"кітап"},
 {id:"plural",kind:"spelling",title:"Множественное число",example:"Балалар мектепке барды.",wrong:"баладар",right:"балалар",parts:["бала","лар"],explanation:"После гласной в бала используется -лар. Сравните адам-дар и мектеп-тер. Выбор алломорфа зависит от основы.",topics:["kk.noun.plural","kk.phon.consonant","kk.phon.harmony"],query:"бала"},
 {id:"question",kind:"spelling",title:"Частица вопроса отдельно от глагола",example:"Ол келді ме?",wrong:"келдіме",right:"келді ме",parts:["кел","ді","ме (отдельно)"],explanation:"Ме — отдельная вопросительная частица. В келмеді показатель -ме, напротив, находится внутри отрицательной глагольной формы. Пробел показывает различие грамматических средств.",topics:["kk.phon.spelling","kk.syntax.question","kk.verb.neg"],query:"кел"},
 {id:"negative",kind:"grammar",title:"Отрицание внутри словоформы",example:"Ол мектепке бармады.",wrong:"бар мады",right:"бармады",parts:["бар","ма","ды"],explanation:"В отрицательном прошедшем -ма стоит между глагольной основой и показателем времени. Это не вопросительная частица.",topics:["kk.verb.neg","kk.verb.past"],query:"бар"},
 {id:"possession",kind:"grammar",title:"Принадлежность и связь двух слов",example:"Менің кітабым бар.",parts:["менің","кітаб","ым"],explanation:"Менің обозначает обладателя, -ым на зависимом имени — принадлежность первому лицу. Бар выражает наличие. Не всякое именное сочетание требует явного родительного падежа.",topics:["kk.noun.possGen","kk.noun.poss","kk.syntax.existential"],query:"кітап"},
 {id:"object",kind:"usage",title:"Маркированный и немаркированный объект",example:"Мен кітап оқыдым. Мен кітапты оқыдым.",parts:["кітап","ты"],explanation:"Вторая форма явно оформляет прямой объект винительным падежом. Первая не имеет видимого падежного показателя объекта. Конкретность и определённость зависят от контекста; обе фразы возможны.",topics:["kk.noun.bare","kk.noun.acc","kk.sem.specificity"],query:"кітап"},
 {id:"contrast",kind:"punctuation",title:"Граница двух предикативных частей",example:"Мен барғым келді, бірақ уақытым болмады.",parts:["келді",",","бірақ"],explanation:"Запятая в данном редакционном примере отделяет противопоставленные части. Союз бірақ выражает противопоставление; знак препинания и отношение между частями — разные свойства. Это не универсальный алгоритм расстановки запятых.",topics:["kk.syntax.coordination"],query:"бірақ"},
 {id:"conditional",kind:"punctuation",title:"Условие и результат",example:"Егер келсең, бірге барамыз.",parts:["кел","се","ң",","],explanation:"Запятая отделяет условную часть от главной в данном примере. -се оформляет условную форму, -ң связывает её с собеседником.",topics:["kk.verb.condition","kk.syntax.conditionalClause"],query:"егер"},
 {id:"question-negative",kind:"punctuation",title:"Отрицательный вопрос",example:"Ол келмеді ме?",parts:["кел","ме","ді","ме (частица)","?"],explanation:"Внутреннее отрицание и отдельная частица вопроса сосуществуют. Вопросительный знак завершает вопрос; ожидание определённого ответа зависит от ситуации.",topics:["kk.verb.negativeQuestion","kk.syntax.question"],query:"кел"},
 {id:"register",kind:"norm",title:"Обращение и вежливость",example:"Сен келдің. Сіз келдіңіз.",parts:["кел","ді","ң / ңіз"],explanation:"Два личных ряда соотносятся с разными формами обращения. Выбор сен или сіз зависит от отношений участников, ситуации и принятой нормы общения. Это не шкала правильности.",topics:["kk.verb.person","kk.pron.personal","kk.sem.register"],query:"кел"}
].map(x=>({...x,status:"editorial_review_pending",sourcePolicy:"Grammar topic references; examples editorial, not normative quotations."}));
export const culture=[
 ["thought","Мысль и познание","Жиырма_Бесінші_Сөз.tagged.txt:10:241","білсең","Знание языка выражено как условие открытия сознания. Сопоставьте условную конструкцию и образ көкірек-көз.",14,["kk.verb.condition","kk.syntax.conditionalClause"]],
 ["science","Знание и искусство","Жиырма_Бесінші_Сөз.tagged.txt:15:360","кілт","Образ ключа выражает доступ к миру через знание; именное сопоставление не следует сводить к буквальному предмету.",10,["kk.noun.predicate","kk.sem.polysemy"]],
 ["purpose","Намерение и нравственная оценка","Жиырма_Бесінші_Сөз.tagged.txt:17:420","ниет","Намерение становится предметом оценки; керек и емес участвуют в выражении необходимости и отрицания.",6,["kk.verb.obligation","kk.verb.analyticalNeg"]],
 ["intimacy","Любовь и ценность слова","sholpan.tagged.txt:7:280","Ғашық","Отношение к слову любимого раскрывается через противопоставление ценностей. Это интерпретация данного фрагмента, не характеристика всех носителей языка.",2,["kk.syntax.coordination","kk.noun.poss"]],
 ["fear","Страх перемены чувства","sholpan.tagged.txt:6:222","қорқушы","Ряд глагольных форм передаёт предполагаемое изменение любви. Образ угасания не равнозначен физическому охлаждению.",4,["kk.verb.future","kk.sem.modality"]],
 ["time","Прожитое время","sholpan.tagged.txt:19:611","өмір озды","Жизнь представлена как протекающий процесс, рядом с угасанием желания и слезами.",7,["kk.sem.polysemy","kk.verb.past"]],
 ["doubt","Сомнение","sholpan.tagged.txt:21:671","шығар","Предположение выражается модальным употреблением шығар и вопросительной рамкой кім біледі.",8,["kk.sem.modality","kk.syntax.question"]],
 ["folklore","Фольклор: взгляд и действие","Ер_Төстік.tagged.txt:15:237","шаңыраққа","Шаңырақ выступает предметом взгляда в конкретном повествовании; описание не претендует на исчерпывающую этнографическую трактовку.",0,["kk.noun.dat","kk.verb.condition"]],
 ["months","Фольклор: течение времени","Ер_Төстік.tagged.txt:11:148","айлар өтеді","Месяцы проходят; движение времени выражено глаголом өт.",7,["kk.verb.present","kk.sem.temporalContext"]],
 ["request","Просьба в разговорнике","wikitravel.tagged.txt:21:196","беріңіз","Вежливое побуждение в ситуации покупки билета. Разговорник — составленный образец, не запись естественного разговора.",6,["kk.verb.imperative","kk.verb.person"]],
 ["need","Потребность в помощи","wikitravel.tagged.txt:12:107","керек","Дательный падеж обозначает нуждающегося, керек — необходимость.",3,["kk.noun.dat","kk.verb.obligation"]],
 ["public","Цель в публичной речи","akorda-random.tagged.txt:107:1900","үшін","Цель задаётся конструкцией с үшін; сопоставьте личную цель и публично сформулированную задачу.",11,["kk.syntax.purpose","kk.syntax.postposition"]]
].map(([id,title,recordId,match,explanation,study,topics])=>({id,title,recordId,match,explanation,study,topics,status:"editorial_interpretation_pending_review"}));
export const kindLabels={spelling:"Написание",grammar:"Грамматическое оформление",punctuation:"Пунктуация",usage:"Словоупотребление",norm:"Языковая норма"};
export function inspectLiteracy(text){
 if(typeof text!=="string"||text.length>500)throw Object.assign(new Error("Text must be at most 500 characters"),{status:400});
 const matches=[];
 // Match whole token/phrase only; never replace arbitrary substrings.
 for(const r of literacy.filter(r=>r.wrong)){
 const pattern=r.wrong.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g,"\\$&");
 const re=new RegExp("(^|[^\\p{L}\\p{M}\\p{N}])("+pattern+")(?=$|[^\\p{L}\\p{M}\\p{N}])","giu");
 for(const m of text.matchAll(re)){const start=m.index+m[1].length;matches.push({id:r.id,start,end:start+m[2].length,observed:m[2],suggested:r.right,explanation:r.explanation,topics:r.topics})}
 }
 return {matches:matches.sort((a,b)=>a.start-b.start),checkedPatterns:literacy.filter(r=>r.wrong).length,limitation:"Exact editorial patterns only; absence of matches does not certify correctness. No automatic punctuation or normative verdict."};
}

 // Explanations of each marked piece, in the displayed order; examples are editorial.
 const pieceNotes={
 "dat-front":["Именная основа, передний ряд, конечный глухой п.","Дательный показатель -ке обозначает направление движения."],
 "dat-back":["Основа оканчивается на гласную заднего ряда.","-ға обозначает направление; вариант согласуется с основой."],
 "stem":["Поверхностная основа кітаб-: п переходит в б в этой форме.","-ым обозначает принадлежность говорящему."],
 "plural":["Имя бала, ребёнок.","-лар — множественное число после данной основы."],
 "question":["Глагольная основа кел.","-ді — показатель прошедшего времени; третье лицо не имеет отдельного личного аффикса здесь.","Ме — самостоятельная частица общего вопроса."],
 "negative":["Основа бар.","-ма — внутрисловное отрицание.","-ды — прошедшее время; третье лицо без отдельного личного аффикса."],
 "possession":["Родительная форма местоимения мен, обозначает обладателя.","Поверхностная основа кітаб-.","-ым соотносит обладаемое с первым лицом."],
 "object":["Имя книги; в первом предложении нет явного показателя прямого объекта.","-ты — винительный падеж во втором предложении."],
 "contrast":["Прошедшая форма кел в составе конструкции желания.","Граница двух частей данного предложения.","Бірақ — союз противопоставления."],
 "conditional":["Основа кел.","-се — условная форма.","-ң соотносит действие со вторым лицом.","Запятая отделяет условную часть от главной."],
 "question-negative":["Основа кел.","-ме — внутрисловное отрицание.","-ді — прошедшее время.","Отдельное ме — вопросительная частица.","Вопросительный знак завершает вопрос."],
 "register":["Основа кел.","-ді — прошедшее время.","-ң и -ңіз — разные формы обращения во втором лице."]
 };
 for(const item of literacy)item.pieceNotes=pieceNotes[item.id];
