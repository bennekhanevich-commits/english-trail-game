// Learning content and interface text.
// Every translated row is in this language order:
const LANGS = [
  { id: 'he', name: 'עברית', rtl: true, voice: 'he-IL' },
  { id: 'ar', name: 'العربية', rtl: true, voice: 'ar-SA' },
  { id: 'ru', name: 'Русский', voice: 'ru-RU' },
  { id: 'es', name: 'Español', voice: 'es-ES' },
  { id: 'pt', name: 'Português', voice: 'pt-BR' },
  { id: 'fr', name: 'Français', voice: 'fr-FR' },
  { id: 'it', name: 'Italiano', voice: 'it-IT' },
  { id: 'de', name: 'Deutsch', voice: 'de-DE' },
];

// Every word starts with its level (1-4).
// level | english | picture (or -, or #colour) | he | ar | ru | es | pt | fr | it | de
const TOPICS_RAW = {
animals: `1|dog|🐶|כלב|كلب|собака|perro|cachorro|chien|cane|Hund
1|cat|🐱|חתול|قطة|кошка|gato|gato|chat|gatto|Katze
1|fish|🐟|דג|سمكة|рыба|pez|peixe|poisson|pesce|Fisch
1|bird|🐦|ציפור|طائر|птица|pájaro|pássaro|oiseau|uccello|Vogel
1|horse|🐴|סוס|حصان|лошадь|caballo|cavalo|cheval|cavallo|Pferd
2|rabbit|🐰|ארנב|أرنب|кролик|conejo|coelho|lapin|coniglio|Kaninchen
2|lion|🦁|אריה|أسد|лев|león|leão|lion|leone|Löwe
2|elephant|🐘|פיל|فيل|слон|elefante|elefante|éléphant|elefante|Elefant
3|turtle|🐢|צב|سلحفاة|черепаха|tortuga|tartaruga|tortue|tartaruga|Schildkröte
3|whale|🐳|לווייתן|حوت|кит|ballena|baleia|baleine|balena|Wal
3|butterfly|🦋|פרפר|فراشة|бабочка|mariposa|borboleta|papillon|farfalla|Schmetterling
4|squirrel|🐿️|סנאי|سنجاب|белка|ardilla|esquilo|écureuil|scoiattolo|Eichhörnchen
4|hedgehog|🦔|קיפוד|قنفذ|ёж|erizo|ouriço|hérisson|riccio|Igel
4|owl|🦉|ינשוף|بومة|сова|búho|coruja|hibou|gufo|Eule`,
colors: `1|red|#d8342b|אדום|أحمر|красный|rojo|vermelho|rouge|rosso|rot
1|blue|#1f62c9|כחול|أزرق|синий|azul|azul|bleu|blu|blau
1|green|#2c9a45|ירוק|أخضر|зелёный|verde|verde|vert|verde|grün
1|yellow|#ffd91a|צהוב|أصفر|жёлтый|amarillo|amarelo|jaune|giallo|gelb
1|black|#111111|שחור|أسود|чёрный|negro|preto|noir|nero|schwarz
2|white|#ffffff|לבן|أبيض|белый|blanco|branco|blanc|bianco|weiß
2|orange|#f5811f|כתום|برتقالي|оранжевый|naranja|laranja|orange|arancione|orange
2|purple|#7b35a8|סגול|بنفسجي|фиолетовый|morado|roxo|violet|viola|lila
3|pink|#f58bb4|ורוד|وردي|розовый|rosa|rosa|rose|rosa|rosa
3|brown|#75451f|חום|بني|коричневый|marrón|marrom|marron|marrone|braun
3|gray|#8a8f94|אפור|رمادي|серый|gris|cinza|gris|grigio|grau
4|silver|-|כסוף|فضي|серебряный|plateado|prateado|argenté|argentato|silbern
4|golden|-|זהוב|ذهبي|золотой|dorado|dourado|doré|dorato|golden
4|turquoise|-|טורקיז|فيروزي|бирюзовый|turquesa|turquesa|turquoise|turchese|türkis`,
numbers: `1|one|1|אחת|واحد|один|uno|um|un|uno|eins
1|two|2|שתיים|اثنان|два|dos|dois|deux|due|zwei
1|three|3|שלוש|ثلاثة|три|tres|três|trois|tre|drei
1|four|4|ארבע|أربعة|четыре|cuatro|quatro|quatre|quattro|vier
1|five|5|חמש|خمسة|пять|cinco|cinco|cinq|cinque|fünf
1|six|6|שש|ستة|шесть|seis|seis|six|sei|sechs
1|seven|7|שבע|سبعة|семь|siete|sete|sept|sette|sieben
1|eight|8|שמונה|ثمانية|восемь|ocho|oito|huit|otto|acht
1|nine|9|תשע|تسعة|девять|nueve|nove|neuf|nove|neun
1|ten|10|עשר|عشرة|десять|diez|dez|dix|dieci|zehn
2|twelve|12|שתים עשרה|اثنا عشر|двенадцать|doce|doze|douze|dodici|zwölf
2|twenty|20|עשרים|عشرون|двадцать|veinte|vinte|vingt|venti|zwanzig
2|hundred|100|מאה|مئة|сто|cien|cem|cent|cento|hundert
3|first|-|ראשון|أول|первый|primero|primeiro|premier|primo|erster
3|half|½|חצי|نصف|половина|mitad|metade|moitié|metà|Hälfte
3|thousand|1000|אלף|ألف|тысяча|mil|mil|mille|mille|tausend
4|quarter|¼|רבע|ربع|четверть|cuarto|quarto|quart|quarto|Viertel
4|twice|-|פעמיים|مرتين|дважды|dos veces|duas vezes|deux fois|due volte|zweimal
4|dozen|-|תריסר|دزينة|дюжина|docena|dúzia|douzaine|dozzina|Dutzend`,
food: `1|apple|🍎|תפוח|تفاحة|яблоко|manzana|maçã|pomme|mela|Apfel
1|bread|🍞|לחם|خبز|хлеб|pan|pão|pain|pane|Brot
1|milk|🥛|חלב|حليب|молоко|leche|leite|lait|latte|Milch
1|egg|🥚|ביצה|بيضة|яйцо|huevo|ovo|œuf|uovo|Ei
1|water|💧|מים|ماء|вода|agua|água|eau|acqua|Wasser
2|cheese|🧀|גבינה|جبن|сыр|queso|queijo|fromage|formaggio|Käse
2|banana|🍌|בננה|موزة|банан|plátano|banana|banane|banana|Banane
2|chicken|🍗|עוף|دجاج|курица|pollo|frango|poulet|pollo|Hähnchen
3|soup|🍲|מרק|حساء|суп|sopa|sopa|soupe|zuppa|Suppe
3|vegetable|-|ירק|خضار|овощ|verdura|legume|légume|verdura|Gemüse
3|breakfast|-|ארוחת בוקר|فطور|завтрак|desayuno|café da manhã|petit-déjeuner|colazione|Frühstück
4|strawberry|🍓|תות|فراولة|клубника|fresa|morango|fraise|fragola|Erdbeere
4|recipe|-|מתכון|وصفة|рецепт|receta|receita|recette|ricetta|Rezept
4|delicious|-|טעים|لذيذ|вкусный|delicioso|delicioso|délicieux|delizioso|köstlich`,
people: `1|mother|👩|אמא|أم|мама|madre|mãe|mère|madre|Mutter
1|father|👨|אבא|أب|папа|padre|pai|père|padre|Vater
1|brother|-|אח|أخ|брат|hermano|irmão|frère|fratello|Bruder
1|sister|-|אחות|أخت|сестра|hermana|irmã|sœur|sorella|Schwester
1|baby|👶|תינוק|رضيع|младенец|bebé|bebê|bébé|neonato|Baby
2|friend|-|חבר|صديق|друг|amigo|amigo|ami|amico|Freund
2|grandmother|👵|סבתא|جدة|бабушка|abuela|avó|grand-mère|nonna|Großmutter
2|child|-|ילד|طفل|ребёнок|niño|criança|enfant|bambino|Kind
3|neighbor|-|שכן|جار|сосед|vecino|vizinho|voisin|vicino|Nachbar
3|uncle|-|דוד|عم|дядя|tío|tio|oncle|zio|Onkel
3|doctor|-|רופא|طبيب|врач|médico|médico|médecin|medico|Arzt
4|teenager|-|מתבגר|مراهق|подросток|adolescente|adolescente|adolescent|adolescente|Jugendlicher
4|stranger|-|אדם זר|شخص غريب|незнакомец|desconocido|desconhecido|inconnu|sconosciuto|Fremder
4|relative|-|קרוב משפחה|قريب|родственник|pariente|parente|parent proche|parente|Verwandter`,
body: `1|hand|✋|יד|يد|рука|mano|mão|main|mano|Hand
1|eye|👁️|עין|عين|глаз|ojo|olho|œil|occhio|Auge
1|nose|👃|אף|أنف|нос|nariz|nariz|nez|naso|Nase
1|ear|👂|אוזן|أذن|ухо|oreja|orelha|oreille|orecchio|Ohr
1|foot|🦶|כף רגל|قدم|ступня|pie|pé|pied|piede|Fuß
2|mouth|👄|פה|فم|рот|boca|boca|bouche|bocca|Mund
2|hair|-|שיער|شعر|волосы|pelo|cabelo|cheveux|capelli|Haare
2|head|-|ראש|رأس|голова|cabeza|cabeça|tête|testa|Kopf
3|shoulder|-|כתף|كتف|плечо|hombro|ombro|épaule|spalla|Schulter
3|stomach|-|בטן|معدة|живот|estómago|estômago|ventre|stomaco|Bauch
3|finger|-|אצבע|إصبع|палец|dedo|dedo|doigt|dito|Finger
4|muscle|💪|שריר|عضلة|мышца|músculo|músculo|muscle|muscolo|Muskel
4|health|-|בריאות|صحة|здоровье|salud|saúde|santé|salute|Gesundheit
4|pain|-|כאב|ألم|боль|dolor|dor|douleur|dolore|Schmerz`,
home: `1|house|🏠|בית|بيت|дом|casa|casa|maison|casa|Haus
1|door|🚪|דלת|باب|дверь|puerta|porta|porte|porta|Tür
1|bed|🛏️|מיטה|سرير|кровать|cama|cama|lit|letto|Bett
1|table|-|שולחן|طاولة|стол|mesa|mesa|table|tavolo|Tisch
1|chair|🪑|כיסא|كرسي|стул|silla|cadeira|chaise|sedia|Stuhl
2|window|-|חלון|نافذة|окно|ventana|janela|fenêtre|finestra|Fenster
2|kitchen|-|מטבח|مطبخ|кухня|cocina|cozinha|cuisine|cucina|Küche
2|lamp|💡|מנורה|مصباح|лампа|lámpara|lâmpada|lampe|lampada|Lampe
3|key|🔑|מפתח|مفتاح|ключ|llave|chave|clé|chiave|Schlüssel
3|mirror|-|מראה|مرآة|зеркало|espejo|espelho|miroir|specchio|Spiegel
3|roof|-|גג|سقف|крыша|techo|telhado|toit|tetto|Dach
4|furniture|-|רהיטים|أثاث|мебель|muebles|móveis|meubles|mobili|Möbel
4|blanket|-|שמיכה|بطانية|одеяло|manta|cobertor|couverture|coperta|Decke
4|drawer|-|מגירה|درج|ящик|cajón|gaveta|tiroir|cassetto|Schublade`,
school: `1|book|📖|ספר|كتاب|книга|libro|livro|livre|libro|Buch
1|pencil|✏️|עיפרון|قلم رصاص|карандаш|lápiz|lápis|crayon|matita|Bleistift
1|teacher|👩‍🏫|מורה|معلم|учитель|maestro|professor|professeur|insegnante|Lehrer
1|school|🏫|בית ספר|مدرسة|школа|escuela|escola|école|scuola|Schule
1|bag|🎒|תיק|حقيبة|сумка|bolsa|bolsa|sac|borsa|Tasche
2|lesson|-|שיעור|درس|урок|lección|lição|leçon|lezione|Unterricht
2|paper|📄|נייר|ورق|бумага|papel|papel|papier|carta|Papier
2|scissors|✂️|מספריים|مقص|ножницы|tijeras|tesoura|ciseaux|forbici|Schere
3|question|-|שאלה|سؤال|вопрос|pregunta|pergunta|question|domanda|Frage
3|homework|-|שיעורי בית|واجب منزلي|домашнее задание|deberes|lição de casa|devoirs|compiti|Hausaufgaben
3|library|-|ספרייה|مكتبة|библиотека|biblioteca|biblioteca|bibliothèque|biblioteca|Bibliothek
4|knowledge|-|ידע|معرفة|знание|conocimiento|conhecimento|savoir|conoscenza|Wissen
4|education|-|חינוך|تعليم|образование|educación|educação|éducation|istruzione|Bildung
4|experiment|-|ניסוי|تجربة|эксперимент|experimento|experimento|expérience|esperimento|Experiment`,
nature: `1|sun|☀️|שמש|شمس|солнце|sol|sol|soleil|sole|Sonne
1|tree|🌳|עץ|شجرة|дерево|árbol|árvore|arbre|albero|Baum
1|flower|🌷|פרח|زهرة|цветок|flor|flor|fleur|fiore|Blume
1|rain|🌧️|גשם|مطر|дождь|lluvia|chuva|pluie|pioggia|Regen
1|moon|🌙|ירח|قمر|луна|luna|lua|lune|luna|Mond
2|sea|🌊|ים|بحر|море|mar|mar|mer|mare|Meer
2|cloud|☁️|ענן|سحابة|облако|nube|nuvem|nuage|nuvola|Wolke
2|snow|❄️|שלג|ثلج|снег|nieve|neve|neige|neve|Schnee
3|mountain|⛰️|הר|جبل|гора|montaña|montanha|montagne|montagna|Berg
3|river|-|נהר|نهر|река|río|rio|rivière|fiume|Fluss
3|forest|🌲|יער|غابة|лес|bosque|floresta|forêt|foresta|Wald
4|weather|-|מזג אוויר|طقس|погода|tiempo|tempo|météo|tempo|Wetter
4|environment|-|סביבה|بيئة|окружающая среда|medio ambiente|meio ambiente|environnement|ambiente|Umwelt
4|earthquake|-|רעידת אדמה|زلزال|землетрясение|terremoto|terremoto|séisme|terremoto|Erdbeben`,
actions: `1|run|🏃|לרוץ|يركض|бегать|correr|correr|courir|correre|rennen
1|eat|-|לאכול|يأكل|есть|comer|comer|manger|mangiare|essen
1|sleep|😴|לישון|ينام|спать|dormir|dormir|dormir|dormire|schlafen
1|read|-|לקרוא|يقرأ|читать|leer|ler|lire|leggere|lesen
1|jump|-|לקפוץ|يقفز|прыгать|saltar|pular|sauter|saltare|springen
2|write|✍️|לכתוב|يكتب|писать|escribir|escrever|écrire|scrivere|schreiben
2|play|-|לשחק|يلعب|играть|jugar|brincar|jouer|giocare|spielen
2|swim|🏊|לשחות|يسبح|плавать|nadar|nadar|nager|nuotare|schwimmen
3|learn|-|ללמוד|يتعلم|учиться|aprender|aprender|apprendre|imparare|lernen
3|listen|-|להקשיב|يستمع|слушать|escuchar|escutar|écouter|ascoltare|zuhören
3|build|-|לבנות|يبني|строить|construir|construir|construire|costruire|bauen
4|improve|-|לשפר|يحسّن|улучшать|mejorar|melhorar|améliorer|migliorare|verbessern
4|achieve|-|להשיג|يحقق|достигать|lograr|alcançar|accomplir|raggiungere|erreichen
4|discover|-|לגלות|يكتشف|открывать|descubrir|descobrir|découvrir|scoprire|entdecken`,
feelings: `1|happy|😊|שמח|سعيد|счастливый|feliz|feliz|heureux|felice|glücklich
1|sad|😢|עצוב|حزين|грустный|triste|triste|triste|triste|traurig
1|big|-|גדול|كبير|большой|grande|grande|grand|grande|groß
1|small|-|קטן|صغير|маленький|pequeño|pequeno|petit|piccolo|klein
1|hot|-|חם|حار|горячий|caliente|quente|chaud|caldo|heiß
2|tired|🥱|עייף|متعب|уставший|cansado|cansado|fatigué|stanco|müde
2|cold|🥶|קר|بارد|холодный|frío|frio|froid|freddo|kalt
2|angry|😠|כועס|غاضب|злой|enojado|zangado|en colère|arrabbiato|wütend
3|brave|-|אמיץ|شجاع|смелый|valiente|corajoso|courageux|coraggioso|mutig
3|proud|-|גאה|فخور|гордый|orgulloso|orgulhoso|fier|orgoglioso|stolz
3|dangerous|-|מסוכן|خطير|опасный|peligroso|perigoso|dangereux|pericoloso|gefährlich
4|confident|-|בטוח בעצמו|واثق|уверенный|seguro de sí|confiante|sûr de soi|sicuro di sé|selbstsicher
4|curious|-|סקרן|فضولي|любопытный|curioso|curioso|curieux|curioso|neugierig
4|generous|-|נדיב|كريم|щедрый|generoso|generoso|généreux|generoso|großzügig`,
travel: `1|car|🚗|מכונית|سيارة|машина|coche|carro|voiture|macchina|Auto
1|bus|🚌|אוטובוס|حافلة|автобус|autobús|ônibus|autobus|autobus|Bus
1|train|🚆|רכבת|قطار|поезд|tren|trem|train|treno|Zug
1|plane|✈️|מטוס|طائرة|самолёт|avión|avião|avion|aereo|Flugzeug
1|bike|🚲|אופניים|دراجة|велосипед|bicicleta|bicicleta|vélo|bicicletta|Fahrrad
2|ship|🚢|אונייה|سفينة|корабль|barco|navio|navire|nave|Schiff
2|city|🏙️|עיר|مدينة|город|ciudad|cidade|ville|città|Stadt
2|road|🛣️|כביש|طريق|дорога|carretera|estrada|route|strada|Straße
3|ticket|🎫|כרטיס|تذكرة|билет|billete|bilhete|billet|biglietto|Fahrkarte
3|airport|-|שדה תעופה|مطار|аэропорт|aeropuerto|aeroporto|aéroport|aeroporto|Flughafen
3|hospital|🏥|בית חולים|مستشفى|больница|hospital|hospital|hôpital|ospedale|Krankenhaus
4|journey|-|מסע|رحلة|путешествие|viaje|viagem|voyage|viaggio|Reise
4|passenger|-|נוסע|راكب|пассажир|pasajero|passageiro|passager|passeggero|Passagier
4|destination|-|יעד|وجهة|место назначения|destino|destino|destination|destinazione|Reiseziel`,
};
const WORDS = [];
for (const topic in TOPICS_RAW) TOPICS_RAW[topic].split('\n').forEach(line => {
  const c = line.split('|');
  WORDS.push({ id: c[1], topic, level: +c[0], pic: c[2] === '-' ? '' : c[2], tr: c.slice(3) });
});

// key | he | ar | ru | es | pt | fr | it | de
const UI_RAW = `title|מסלול האנגלית|درب الإنجليزية|Английская тропа|La senda del inglés|Trilha do inglês|Le sentier d’anglais|Il sentiero d’inglese|Der Englisch-Pfad
tabMe|הדמות שלי|شخصيتي|Мой герой|Mi personaje|Personagem|Mon héros|Il mio eroe|Meine Figur
tabLearn|מה לומדים|ماذا نتعلم|Что учим|Qué aprender|O que aprender|Au programme|Cosa imparo|Was ich lerne
tabWear|ארון בגדים|الخزانة|Гардероб|Armario|Guarda-roupa|Garde-robe|Guardaroba|Garderobe
lang|השפה שלי|لغتي|Мой язык|Mi idioma|Minha língua|Ma langue|La mia lingua|Meine Sprache
name|השם שלי|اسمي|Моё имя|Mi nombre|Meu nome|Mon prénom|Il mio nome|Mein Name
namePh|כותבים שם כאן|اكتب الاسم هنا|Напиши имя|Escribe tu nombre|Escreva seu nome|Écris ton prénom|Scrivi il tuo nome|Name eingeben
pick|בוחרים דמות|اختر شخصية|Выбери героя|Elige personaje|Escolha o personagem|Choisis un héros|Scegli il personaggio|Figur wählen
fur|צבע פרווה|لون الفرو|Цвет шерсти|Color del pelaje|Cor do pelo|Couleur du pelage|Colore del pelo|Fellfarbe
skin|גוון עור|لون البشرة|Цвет кожи|Tono de piel|Tom de pele|Teint|Tono della pelle|Hautton
hair|צבע שיער|لون الشعر|Цвет волос|Color de pelo|Cor do cabelo|Couleur des cheveux|Colore dei capelli|Haarfarbe
style|תסרוקת|تسريحة|Причёска|Peinado|Penteado|Coiffure|Acconciatura|Frisur
short|קצר|قصير|Короткая|Corto|Curto|Courts|Corti|Kurz
long|ארוך|طويل|Длинная|Largo|Comprido|Longs|Lunghi|Lang
curly|מתולתל|مجعد|Кудри|Rizado|Cacheado|Bouclés|Ricci|Lockig
pony|קוקו|ذيل حصان|Хвостик|Coleta|Rabo de cavalo|Queue|Coda|Zopf
shirt|צבע חולצה|لون القميص|Цвет футболки|Color de camiseta|Cor da camiseta|Couleur du t-shirt|Colore maglietta|Shirtfarbe
grade|כיתה|الصف|Класс|Curso|Ano escolar|Classe|Classe|Klasse
gradeK|גן|روضة|Детский сад|Infantil|Pré-escola|Maternelle|Infanzia|Kindergarten
gradeN|כיתה {n}|الصف {n}|{n} класс|Curso {n}|{n}º ano|Année {n}|Classe {n}|Klasse {n}
gradeA|מבוגרים|كبار|Взрослые|Adultos|Adultos|Adultes|Adulti|Erwachsene
age|גיל|العمر|Возраст|Edad|Idade|Âge|Età|Alter
kind|סוג הכיתה|نوع الصف|Тип класса|Tipo de clase|Tipo de turma|Type de classe|Tipo di classe|Klassenart
regular|כיתה רגילה|صف عادي|Обычный класс|Clase regular|Turma regular|Classe ordinaire|Classe regolare|Regelklasse
special|כיתה מיוחדת|صف خاص|Особый класс|Educación especial|Educação especial|Classe adaptée|Classe speciale|Förderklasse
spNote|מתאימים את המשחק לילד. אפשר לשנות הכול.|نلائم اللعبة للطفل. يمكن تغيير كل شيء.|Настройте игру под ребёнка. Всё можно изменить.|Adapta el juego al niño. Todo se puede cambiar.|Adapte o jogo à criança. Tudo pode ser mudado.|Adaptez le jeu à l’enfant. Tout est modifiable.|Adatta il gioco al bambino. Tutto si può cambiare.|Das Spiel ans Kind anpassen. Alles ist änderbar.
slow|קצב איטי|إيقاع بطيء|Медленный темп|Ritmo lento|Ritmo lento|Rythme lent|Ritmo lento|Langsames Tempo
two|שתי תשובות בלבד|إجابتان فقط|Только два ответа|Solo dos respuestas|Só duas respostas|Deux réponses seulement|Solo due risposte|Nur zwei Antworten
nolose|אי אפשר להיפסל|بدون خسارة|Без проигрыша|Sin perder|Sem perder|Impossible de perdre|Non si perde mai|Ohne Verlieren
read|הקראה של כל שאלה|قراءة كل سؤال|Читать вопросы вслух|Leer cada pregunta|Ler cada pergunta|Lire chaque question|Leggere ogni domanda|Fragen vorlesen
wait|השער מחכה לתשובה|البوابة تنتظر الإجابة|Ворота ждут ответа|La puerta espera la respuesta|O portão espera a resposta|Le portail attend la réponse|Il cancello aspetta la risposta|Das Tor wartet auf die Antwort
calm|פחות רעש ותנועה|ضجيج وحركة أقل|Меньше шума и движения|Menos ruido y movimiento|Menos ruído e movimento|Moins de bruit et de mouvement|Meno rumore e movimento|Weniger Lärm und Bewegung
wide|אותיות גדולות ומרווחות|حروف كبيرة ومتباعدة|Крупные буквы|Letras grandes y separadas|Letras grandes e espaçadas|Grandes lettres espacées|Lettere grandi e spaziate|Große, weite Schrift
level|רמת אנגלית|مستوى الإنجليزية|Уровень английского|Nivel de inglés|Nível de inglês|Niveau d’anglais|Livello d’inglese|Englischniveau
auto|לפי הכיתה|حسب الصف|По классу|Según el curso|Pelo ano|Selon la classe|Secondo la classe|Nach Klasse
lv1|מתחילים|مبتدئ|Начальный|Inicial|Iniciante|Débutant|Principiante|Anfänger
lv2|בסיסי|أساسي|Базовый|Básico|Básico|Élémentaire|Base|Grundstufe
lv3|בינוני|متوسط|Средний|Intermedio|Intermediário|Intermédiaire|Intermedio|Mittelstufe
lv4|מתקדם|متقدم|Продвинутый|Avanzado|Avançado|Avancé|Avanzato|Fortgeschritten
how|איך מתרגלים|كيف نتدرب|Как тренируемся|Cómo practicar|Como praticar|Comment s’entraîner|Come ci alleniamo|Wie wir üben
m_pic|מילה ותמונה|كلمة وصورة|Слово и картинка|Palabra e imagen|Palavra e imagem|Mot et image|Parola e immagine|Wort und Bild
m_abc|אותיות ABC|حروف ABC|Буквы ABC|Letras ABC|Letras ABC|Lettres ABC|Lettere ABC|Buchstaben
m_tr|מאנגלית לשפה שלי|من الإنجليزية إلى لغتي|С английского|Del inglés|Do inglês|Depuis l’anglais|Dall’inglese|Aus dem Englischen
m_en|מהשפה שלי לאנגלית|من لغتي إلى الإنجليزية|На английский|Al inglés|Para o inglês|Vers l’anglais|Verso l’inglese|Ins Englische
m_hear|הקשבה|استماع|На слух|Escuchar|Ouvir|Écoute|Ascolto|Hören
m_spell|אות חסרה|الحرف الناقص|Пропущенная буква|Letra que falta|Letra que falta|Lettre manquante|Lettera mancante|Fehlender Buchstabe
m_sent|משפטים ודקדוק|جمل وقواعد|Предложения|Frases y gramática|Frases e gramática|Phrases et grammaire|Frasi e grammatica|Sätze und Grammatik
subject|מה מתרגלים|ماذا نتدرب|Предмет|Materia|Matéria|Matière|Materia|Fach
s_en|אנגלית|الإنجليزية|Английский|Inglés|Inglês|Anglais|Inglese|Englisch
s_mul|לוח הכפל|جدول الضرب|Таблица умножения|Tablas de multiplicar|Tabuada|Tables de multiplication|Tabelline|Einmaleins
s_both|גם וגם|كلاهما|И то и другое|Ambas|As duas|Les deux|Entrambe|Beides
tables|כפולות של|جداول العدد|Умножаем на|Tablas del|Tabuadas do|Tables de|Tabelline del|Reihen
ways|סוג התרגיל|نوع التمرين|Вид примера|Tipo de ejercicio|Tipo de exercício|Type d’exercice|Tipo di esercizio|Aufgabenart
q_mul|כמה זה?|كم الناتج؟|Сколько будет?|¿Cuánto es?|Quanto é?|Combien ça fait ?|Quanto fa?|Wie viel ist das?
q_gap|איזה מספר חסר?|ما العدد الناقص؟|Какого числа не хватает?|¿Qué número falta?|Que número falta?|Quel nombre manque ?|Quale numero manca?|Welche Zahl fehlt?
times|כפול|ضرب|умножить на|por|vezes|fois|per|mal
gapSay|כמה שווה {n}|كم يساوي {n}|сколько будет {n}|cuánto es {n}|quanto é {n}|combien égale {n}|quanto fa {n}|wie viel ist {n}
over_|חלקי|تقسيم|разделить на|entre|dividido por|divisé par|diviso|geteilt durch
w_word|בעיות מילוליות|مسائل كلامية|Задачи|Problemas|Problemas|Problèmes|Problemi|Textaufgaben
q_rev|איזה תרגיל מתאים?|أي عملية تناسب؟|Какой пример подходит?|¿Qué operación da este número?|Que conta dá este número?|Quel calcul donne ce nombre ?|Quale operazione dà questo numero?|Welche Aufgabe passt?
q_cmp|איזה סימן מתאים?|أي إشارة تناسب؟|Какой знак подходит?|¿Qué signo va?|Que sinal encaixa?|Quel signe convient ?|Quale segno va bene?|Welches Zeichen passt?
word1|{a} קופסאות, ובכל קופסה {b} עפרונות. כמה עפרונות בסך הכול?|عدد العلب {a}، وعدد الأقلام في كل علبة {b}. كم عدد الأقلام كلها؟|Коробок: {a}. В каждой карандашей: {b}. Сколько всего карандашей?|{a} cajas con {b} lápices en cada una. ¿Cuántos lápices hay en total?|{a} caixas com {b} lápis em cada uma. Quantos lápis há no total?|{a} boîtes de {b} crayons chacune. Combien de crayons en tout ?|{a} scatole con {b} matite ciascuna. Quante matite in tutto?|{a} Schachteln mit je {b} Stiften. Wie viele Stifte sind es insgesamt?
word2|{a} שורות, ובכל שורה {b} כיסאות. כמה כיסאות בסך הכול?|عدد الصفوف {a}، وعدد الكراسي في كل صف {b}. كم عدد الكراسي كلها؟|Рядов: {a}. В каждом стульев: {b}. Сколько всего стульев?|{a} filas con {b} sillas en cada una. ¿Cuántas sillas hay en total?|{a} filas com {b} cadeiras em cada uma. Quantas cadeiras há no total?|{a} rangées de {b} chaises chacune. Combien de chaises en tout ?|{a} file con {b} sedie ciascuna. Quante sedie in tutto?|{a} Reihen mit je {b} Stühlen. Wie viele Stühle sind es insgesamt?
word3|{a} ילדים, ולכל ילד {b} מדבקות. כמה מדבקות בסך הכול?|عدد الأطفال {a}، ومع كل طفل {b} من الملصقات. كم عدد الملصقات كلها؟|Детей: {a}. У каждого наклеек: {b}. Сколько всего наклеек?|{a} niños con {b} pegatinas cada uno. ¿Cuántas pegatinas hay en total?|{a} crianças com {b} adesivos cada uma. Quantos adesivos há no total?|{a} enfants ont {b} autocollants chacun. Combien d’autocollants en tout ?|{a} bambini con {b} adesivi ciascuno. Quanti adesivi in tutto?|{a} Kinder mit je {b} Stickern. Wie viele Sticker sind es insgesamt?
mulNote|תרגיל נחשב ידוע אחרי 3 תשובות נכונות ברצף, בשתי ריצות לפחות.|تُعتبر المسألة معروفة بعد 3 إجابات صحيحة متتالية، في جولتين على الأقل.|Пример считается выученным после 3 верных ответов подряд, минимум в двух забегах.|Una operación se considera aprendida tras 3 aciertos seguidos, en al menos dos carreras.|Uma conta é considerada aprendida após 3 acertos seguidos, em pelo menos duas corridas.|Un calcul est acquis après 3 bonnes réponses de suite, en au moins deux courses.|Un’operazione è imparata dopo 3 risposte giuste di fila, in almeno due corse.|Eine Aufgabe gilt als gelernt nach 3 richtigen Antworten in Folge, in mindestens zwei Läufen.
topics|נושאים|مواضيع|Темы|Temas|Temas|Thèmes|Argomenti|Themen
all|הכול|الكل|Все|Todo|Tudo|Tout|Tutto|Alle
animals|חיות|حيوانات|Животные|Animales|Animais|Animaux|Animali|Tiere
colors|צבעים|ألوان|Цвета|Colores|Cores|Couleurs|Colori|Farben
numbers|מספרים|أرقام|Числа|Números|Números|Nombres|Numeri|Zahlen
food|אוכל|طعام|Еда|Comida|Comida|Nourriture|Cibo|Essen
people|משפחה ואנשים|عائلة وناس|Семья и люди|Familia y gente|Família e pessoas|Famille et gens|Famiglia e persone|Familie und Leute
body|גוף ובריאות|جسم وصحة|Тело и здоровье|Cuerpo y salud|Corpo e saúde|Corps et santé|Corpo e salute|Körper und Gesundheit
home|בית|منزل|Дом|Casa|Casa|Maison|Casa|Zuhause
school|בית ספר|مدرسة|Школа|Escuela|Escola|École|Scuola|Schule
nature|טבע|طبيعة|Природа|Naturaleza|Natureza|Nature|Natura|Natur
actions|פעולות|أفعال|Действия|Acciones|Ações|Actions|Azioni|Tätigkeiten
feelings|רגשות ותיאורים|مشاعر وصفات|Чувства и качества|Emociones y cualidades|Emoções e qualidades|Émotions et qualités|Emozioni e qualità|Gefühle
travel|דרכים ועיר|سفر ومدينة|Город и дорога|Viajes y ciudad|Viagem e cidade|Voyage et ville|Viaggi e città|Reisen und Stadt
pace|קצב|السرعة|Темп|Ritmo|Ritmo|Rythme|Ritmo|Tempo
p1|רגוע|هادئ|Спокойный|Tranquilo|Calmo|Tranquille|Calmo|Ruhig
p2|רגיל|عادي|Обычный|Normal|Normal|Normal|Normale|Normal
p3|מהיר|سريع|Быстрый|Rápido|Rápido|Rapide|Veloce|Schnell
place|איפה רצים|أين نركض|Где бежим|Dónde correr|Onde correr|Où courir|Dove si corre|Wo wir laufen
world|מקומות אמיתיים בעולם|أماكن حقيقية في العالم|Настоящие места мира|Lugares reales del mundo|Lugares reais do mundo|Lieux réels du monde|Luoghi reali del mondo|Echte Orte der Welt
rome|הקולוסיאום, רומא|الكولوسيوم، روما|Колизей, Рим|Coliseo, Roma|Coliseu, Roma|Colisée, Rome|Colosseo, Roma|Kolosseum, Rom
venice|כיכר סן מרקו, ונציה|ساحة سان ماركو، البندقية|Площадь Сан-Марко, Венеция|Plaza de San Marcos, Venecia|Praça São Marcos, Veneza|Place Saint-Marc, Venise|Piazza San Marco, Venezia|Markusplatz, Venedig
beijing|שער ג׳נגיאנג, בייג׳ינג|بوابة تشنغيانغ، بكين|Ворота Чжэнъянмэнь, Пекин|Puerta Zhengyang, Pekín|Portão Zhengyang, Pequim|Porte Zhengyang, Pékin|Porta Zhengyang, Pechino|Zhengyang-Tor, Peking
capetown|הר השולחן, קייפטאון|جبل الطاولة، كيب تاون|Столовая гора, Кейптаун|Montaña de la Mesa, Ciudad del Cabo|Montanha da Mesa, Cidade do Cabo|Montagne de la Table, Le Cap|Table Mountain, Città del Capo|Tafelberg, Kapstadt
alps|האלפים, שווייץ|جبال الألب، سويسرا|Альпы, Швейцария|Alpes, Suiza|Alpes, Suíça|Alpes, Suisse|Alpi, Svizzera|Alpen, Schweiz
sicily|חוף מונדלו, סיציליה|شاطئ مونديلو، صقلية|Пляж Монделло, Сицилия|Playa de Mondello, Sicilia|Praia de Mondello, Sicília|Plage de Mondello, Sicile|Spiaggia di Mondello, Sicilia|Strand von Mondello, Sizilien
park|פארק|حديقة|Парк|Parque|Parque|Parc|Parco|Park
autumn|סתיו|خريف|Осень|Otoño|Outono|Automne|Autunno|Herbst
winter|שלג|ثلج|Зима|Nieve|Neve|Neige|Neve|Schnee
sunset|שקיעה|غروب|Закат|Atardecer|Pôr do sol|Coucher de soleil|Tramonto|Abendrot
hat|כובע|قبعة|Шапка|Gorro|Chapéu|Chapeau|Cappello|Hut
glasses|משקפיים|نظارات|Очки|Gafas|Óculos|Lunettes|Occhiali|Brille
back|על הגב|على الظهر|На спине|En la espalda|Nas costas|Sur le dos|Sulla schiena|Auf dem Rücken
none|בלי|بدون|Без|Nada|Nada|Rien|Niente|Ohne
cap|כובע מצחייה|قبعة رياضية|Кепка|Gorra|Boné|Casquette|Berretto|Kappe
beanie|כובע צמר|قبعة صوف|Вязаная шапка|Gorro de lana|Gorro de lã|Bonnet|Cuffia|Wollmütze
safari|כובע ספארי|قبعة سفاري|Панама|Sombrero safari|Chapéu safári|Chapeau de safari|Cappello safari|Safarihut
crown|כתר|تاج|Корона|Corona|Coroa|Couronne|Corona|Krone
round|משקפי ראייה|نظارات طبية|Круглые очки|Gafas redondas|Óculos redondos|Lunettes rondes|Occhiali tondi|Runde Brille
sun|משקפי שמש|نظارات شمسية|Тёмные очки|Gafas de sol|Óculos de sol|Lunettes de soleil|Occhiali da sole|Sonnenbrille
backpack|תיק גב|حقيبة ظهر|Рюкзак|Mochila|Mochila|Sac à dos|Zaino|Rucksack
cape|גלימה|عباءة|Плащ|Capa|Capa|Cape|Mantello|Umhang
more|חסרים עוד {n} כוכבים|تحتاج {n} نجمة أخرى|Нужно ещё звёзд: {n}|Faltan {n} estrellas|Faltam {n} estrelas|Il manque {n} étoiles|Mancano {n} stelle|Noch {n} Sterne nötig
play|יוצאים לריצה|ننطلق|Побежали|¡A correr!|Vamos correr|C’est parti|Si corre|Los geht’s
board|ההתקדמות שלי|تقدمي|Мои успехи|Mi progreso|Meu progresso|Mes progrès|I miei progressi|Mein Fortschritt
boardNote|מילה נחשבת ידועה אחרי 3 תשובות נכונות, בשתי ריצות ובשתי דרכי תרגול לפחות. אם למילה מתאימה רק דרך תרגול אחת מאלה שנבחרו, היא מספיקה.|تُعتبر الكلمة معروفة بعد 3 إجابات صحيحة، في جولتين وبطريقتي تدريب على الأقل. إذا كانت طريقة واحدة فقط من الطرق المختارة تناسب الكلمة، فهي تكفي.|Слово выучено после 3 верных ответов минимум в двух забегах и двух видах заданий. Если из выбранных заданий слову подходит только одно, его достаточно.|Una palabra se domina con 3 aciertos, en al menos 2 carreras y 2 tipos de práctica. Si solo uno de los tipos elegidos sirve para la palabra, basta con ese.|Uma palavra é dominada após 3 acertos, em pelo menos 2 corridas e 2 tipos de prática. Se só um dos tipos escolhidos serve para a palavra, ele basta.|Un mot est acquis après 3 bonnes réponses, dans au moins 2 courses et 2 types d’exercice. Si un seul des types choisis convient au mot, il suffit.|Una parola è imparata dopo 3 risposte giuste, in almeno 2 corse e 2 tipi di esercizio. Se solo uno dei tipi scelti è adatto alla parola, basta quello.|Ein Wort sitzt nach 3 richtigen Antworten in mindestens 2 Läufen und 2 Übungsarten. Passt nur eine der gewählten Übungsarten zum Wort, genügt diese.
readLater|"קוראים ומבינים" נפתח מרמת "בסיסי".|يبدأ تمرين «نقرأ ونفهم» من مستوى «أساسي».|«Читаем и понимаем» доступно с уровня «Базовый».|«Leer y comprender» empieza en el nivel «Básico».|“Ler e compreender” começa no nível “Básico”.|« Lire et comprendre » commence au niveau « Élémentaire ».|«Leggere e capire» inizia dal livello «Base».|„Lesen und verstehen“ beginnt ab „Grundstufe“.
m_phon|צלילים וקריאה|أصوات وقراءة|Звуки и чтение|Sonidos y lectura|Sons e leitura|Sons et lecture|Suoni e lettura|Laute und Lesen
m_read|קוראים ומבינים|نقرأ ونفهم|Читаем и понимаем|Leer y comprender|Ler e compreender|Lire et comprendre|Leggere e capire|Lesen und verstehen
q_ph1|באיזו אות מתחילה המילה?|بأي حرف تبدأ الكلمة؟|С какой буквы начинается слово?|¿Con qué letra empieza la palabra?|Com que letra começa a palavra?|Par quelle lettre commence le mot ?|Con quale lettera inizia la parola?|Mit welchem Buchstaben beginnt das Wort?
q_ph2|איך כותבים את המילה?|كيف تُكتب الكلمة؟|Как пишется это слово?|¿Cómo se escribe la palabra?|Como se escreve a palavra?|Comment s’écrit ce mot ?|Come si scrive la parola?|Wie schreibt man das Wort?
q_ph3|אילו אותיות חסרות?|ما الحروف الناقصة؟|Каких букв не хватает?|¿Qué letras faltan?|Que letras faltam?|Quelles lettres manquent ?|Quali lettere mancano?|Welche Buchstaben fehlen?
q_read|קוראים בנחת ועונים. אין הגבלת זמן.|اقرأ بهدوء ثم أجب. لا يوجد حد زمني.|Читай спокойно и отвечай. Время не ограничено.|Lee con calma y responde. No hay límite de tiempo.|Leia com calma e responda. Não há limite de tempo.|Lis tranquillement et réponds. Pas de limite de temps.|Leggi con calma e rispondi. Non c’è limite di tempo.|Lies in Ruhe und antworte. Es gibt kein Zeitlimit.
tricky|כדאי לחזור עליהן|كلمات للمراجعة|Стоит повторить|Para repasar|Para revisar|À revoir|Da ripassare|Zum Wiederholen
noTricky|אין כרגע על מה לחזור.|لا يوجد ما يحتاج إلى مراجعة الآن.|Пока нечего повторять.|Nada que repasar por ahora.|Nada para revisar por enquanto.|Rien à revoir pour l’instant.|Niente da ripassare per ora.|Im Moment nichts zu wiederholen.
close|סגירה|إغلاق|Закрыть|Cerrar|Fechar|Fermer|Chiudi|Schließen
help1|חצים, החלקה או לחיצה על תשובה מחליפים נתיב|الأسهم أو السحب أو لمس الإجابة لتغيير المسار|Стрелки, свайп или нажатие на ответ меняют дорожку|Flechas, deslizar o tocar una respuesta: cambiar de carril|Setas, deslizar ou tocar na resposta: mudar de faixa|Flèches, glisser ou toucher une réponse : changer de couloir|Frecce, scorrimento o tocco sulla risposta: cambi corsia|Pfeile, Wischen oder Antwort antippen: Spur wechseln
help2|חץ למעלה או החלקה למעלה קופצים מעל בול עץ|السهم للأعلى أو السحب للأعلى للقفز فوق الجذع|Стрелка или свайп вверх: прыжок через бревно|Flecha o deslizar arriba: saltar el tronco|Seta ou deslizar para cima: pular o tronco|Flèche ou glisser vers le haut : sauter le tronc|Freccia o scorrimento in su: salti il tronco|Pfeil oder Wischen nach oben: über den Stamm springen
help3|רצים דרך השער עם התשובה הנכונה|اركض عبر البوابة ذات الإجابة الصحيحة|Беги в ворота с верным ответом|Pasa por la puerta con la respuesta correcta|Passe pelo portão com a resposta certa|Passe sous la bonne réponse|Passa sotto la risposta giusta|Lauf durchs Tor mit der richtigen Antwort
got|הבנתי|فهمت|Понятно|Entendido|Entendi|Compris|Capito|Verstanden
q_pic|איזו תמונה מתאימה?|أي صورة تناسب؟|Какая картинка подходит?|¿Qué imagen es?|Qual é a imagem?|Quelle image ?|Quale immagine?|Welches Bild passt?
q_abc|איפה האות הקטנה?|أين الحرف الصغير؟|Где маленькая буква?|¿Cuál es la minúscula?|Qual é a minúscula?|Où est la minuscule ?|Qual è la minuscola?|Wo ist der Kleinbuchstabe?
q_tr|מה הפירוש?|ما المعنى؟|Как переводится?|¿Qué significa?|O que significa?|Que veut dire ce mot ?|Che cosa significa?|Was bedeutet das?
q_en|איך אומרים באנגלית?|كيف نقولها بالإنجليزية؟|Как по-английски?|¿Cómo se dice en inglés?|Como se diz em inglês?|Comment dit-on en anglais ?|Come si dice in inglese?|Wie heißt das auf Englisch?
q_hear|איזו מילה שמעתם?|أي كلمة سمعت؟|Какое слово ты слышишь?|¿Qué palabra oyes?|Que palavra você ouviu?|Quel mot entends-tu ?|Che parola senti?|Welches Wort hörst du?
q_spell|איזו אות חסרה?|أي حرف ناقص؟|Какой буквы не хватает?|¿Qué letra falta?|Que letra falta?|Quelle lettre manque ?|Quale lettera manca?|Welcher Buchstabe fehlt?
q_sent|מה משלים את המשפט?|ما الذي يكمل الجملة؟|Что пропущено?|¿Qué completa la frase?|O que completa a frase?|Complète la phrase|Cosa completa la frase?|Was passt in den Satz?
yes|נכון!|صحيح!|Верно!|¡Correcto!|Certo!|Bravo !|Giusto!|Richtig!
no|התשובה היא|الإجابة هي|Правильный ответ|La respuesta es|A resposta é|La réponse est|La risposta è|Die Antwort ist
full|מסך מלא|ملء الشاشة|Во весь экран|Pantalla completa|Tela cheia|Plein écran|Schermo intero|Vollbild
log1|אופס, בול עץ! בפעם הבאה קופצים מעליו|عفوًا، جذع شجرة! في المرة القادمة نقفز فوقه|Ой, бревно! В следующий раз прыгаем|¡Uy, un tronco! La próxima vez, ¡a saltar!|Opa, um tronco! Na próxima, é só pular!|Oups, un tronc ! La prochaine fois, on saute !|Ops, un tronco! La prossima volta si salta!|Hoppla, ein Baumstamm! Nächstes Mal springen!
log2|בום! כדאי להסתכל גם על הדרך, לא רק על השער|بوم! انظروا إلى الطريق أيضًا، وليس إلى البوابة فقط|Бум! Смотрим не только на ворота, но и на дорогу|¡Pum! Mira también el camino, no solo la puerta|Bum! Olhe também para o caminho, não só para o portão|Boum ! Regarde aussi le chemin, pas seulement le portail|Bum! Guarda anche la strada, non solo il cancello|Bumm! Schau auch auf den Weg, nicht nur auf das Tor
log3|נתקענו! אפשר לקפוץ מעל בול עץ או לעבור לנתיב אחר|اصطدمنا! يمكن القفز فوق الجذع أو تغيير المسار|Столкнулись! Бревно можно перепрыгнуть или объехать|¡Choque! Puedes saltar el tronco o cambiar de carril|Batemos! Dá para pular o tronco ou mudar de pista|Aïe ! On peut sauter le tronc ou changer de voie|Urto! Puoi saltare il tronco o cambiare corsia|Autsch! Spring über den Stamm oder wechsle die Spur
pause|הפסקה|استراحة|Пауза|Pausa|Pausa|Pause|Pausa|Pause
resume|ממשיכים|متابعة|Продолжить|Seguir|Continuar|Continuer|Continua|Weiter
quit|לתפריט|القائمة|В меню|Al menú|Menu|Menu|Al menu|Zum Menü
win|סיימתם את המסלול!|أنهيت الدرب!|Тропа пройдена!|¡Senda completada!|Trilha concluída!|Sentier terminé !|Sentiero completato!|Pfad geschafft!
over|ריצה יפה!|ركض جميل!|Хороший забег!|¡Buena carrera!|Boa corrida!|Belle course !|Bella corsa!|Guter Lauf!
right|תשובות נכונות|إجابات صحيحة|Верных ответов|Aciertos|Acertos|Bonnes réponses|Risposte giuste|Richtige Antworten
stars|כוכבים|نجوم|Звёзды|Estrellas|Estrelas|Étoiles|Stelle|Sterne
meters|מטרים|أمتار|Метры|Metros|Metros|Mètres|Metri|Meter
again|עוד ריצה|جولة أخرى|Ещё раз|Otra carrera|Correr de novo|Rejouer|Ancora|Nochmal
sound|צליל|الصوت|Звук|Sonido|Som|Son|Suono|Ton
hear|להשמיע שוב|استمع مجددا|Прослушать ещё раз|Escuchar otra vez|Ouvir de novo|Réécouter|Riascolta|Nochmal hören
load|מכינים את המסלול|نجهز الدرب|Готовим тропу|Preparando la senda|Preparando a trilha|On prépare le sentier|Prepariamo il sentiero|Der Pfad wird vorbereitet
nogl|המשחק צריך דפדפן שתומך בגרפיקת תלת־ממד (WebGL).|تحتاج اللعبة إلى متصفح يدعم WebGL.|Для игры нужен браузер с WebGL.|El juego necesita un navegador con WebGL.|O jogo precisa de um navegador com WebGL.|Le jeu demande un navigateur avec WebGL.|Il gioco richiede un browser con WebGL.|Das Spiel braucht einen Browser mit WebGL.
girl|ילדה|بنت|Девочка|Niña|Menina|Fille|Bambina|Mädchen
boy|ילד|ولد|Мальчик|Niño|Menino|Garçon|Bambino|Junge
labrador|לברדור|لابرادور|Лабрадор|Labrador|Labrador|Labrador|Labrador|Labrador
beagle|ביגל|بيغل|Бигль|Beagle|Beagle|Beagle|Beagle|Beagle
shepherd|רועה גרמני|راعي ألماني|Овчарка|Pastor alemán|Pastor-alemão|Berger allemand|Pastore tedesco|Schäferhund
horse|סוס|حصان|Лошадь|Caballo|Cavalo|Cheval|Cavallo|Pferd
deer|אייל|غزال|Косуля|Corzo|Corça|Chevreuil|Capriolo|Reh
goat|עז|عنزة|Коза|Cabra|Cabra|Chèvre|Capra|Ziege
sheep|כבשה|خروف|Овца|Oveja|Ovelha|Mouton|Pecora|Schaf
donkey|חמור|حمار|Осёл|Burro|Burro|Âne|Asino|Esel`;
const UI = {};
for (const line of UI_RAW.split('\n')) { const c = line.split('|'); UI[c[0]] = c.slice(1); }
const HE_GRADES = ['', 'א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ז׳', 'ח׳', 'ט׳', 'י׳', 'י״א', 'י״ב'];

// ---- A sentence of encouragement while the game loads. It is shown from here, before the large files arrive.
const CHEERS = `כל צעד קטן מקדם אתכם|كل خطوة صغيرة تقرّبكم من الهدف|Каждый маленький шаг ведёт вперёд|Cada pequeño paso te lleva más lejos|Cada passinho leva você mais longe|Chaque petit pas te fait avancer|Ogni piccolo passo ti porta avanti|Jeder kleine Schritt bringt dich weiter
טעויות הן חלק מהלמידה|الأخطاء جزء من التعلّم|Ошибки помогают учиться|Equivocarse es parte de aprender|Errar faz parte de aprender|Se tromper, c’est aussi apprendre|Sbagliando si impara|Fehler gehören zum Lernen dazu
אתם מסוגלים ליותר ממה שנדמה לכם|أنتم قادرون على أكثر مما تظنون|Ты можешь больше, чем кажется|Puedes más de lo que crees|Você pode mais do que imagina|Tu es capable de plus que tu ne le crois|Puoi fare più di quanto pensi|Du kannst mehr, als du denkst
מה שקשה היום יהיה קל מחר|ما هو صعب اليوم سيصبح سهلًا غدًا|Что трудно сегодня, завтра будет легко|Lo difícil de hoy será fácil mañana|O difícil de hoje será fácil amanhã|Ce qui est dur aujourd’hui sera facile demain|Quello che oggi è difficile, domani sarà facile|Was heute schwer ist, ist morgen leicht
לא חייבים להיות מושלמים, רק להמשיך לנסות|لا داعي للكمال، المهم أن نواصل المحاولة|Не нужно быть идеальным, нужно пробовать снова|No hace falta ser perfecto, solo seguir intentando|Não precisa ser perfeito, só continuar tentando|Pas besoin d’être parfait, il suffit de continuer|Non serve essere perfetti, basta continuare a provare|Du musst nicht perfekt sein, nur weiter probieren
כמה דקות של תרגול עושות הבדל גדול|دقائق قليلة من التدريب تصنع فرقًا كبيرًا|Несколько минут практики дают большой результат|Unos minutos de práctica marcan la diferencia|Alguns minutos de prática fazem diferença|Quelques minutes d’entraînement font la différence|Pochi minuti di pratica fanno la differenza|Ein paar Minuten Übung machen viel aus
איזה כיף שבאתם! היום לומדים משהו חדש|سعداء بقدومكم! اليوم نتعلّم شيئًا جديدًا|Здорово, что ты здесь! Сегодня узнаем новое|¡Qué bien que estés aquí! Hoy aprendemos algo nuevo|Que bom ver você! Hoje vamos aprender algo novo|Content de te voir ! Aujourd’hui, on apprend du nouveau|Che bello vederti! Oggi impariamo qualcosa di nuovo|Schön, dass du da bist! Heute lernen wir etwas Neues
נושמים עמוק, מחייכים ויוצאים לדרך|نأخذ نفسًا عميقًا، نبتسم وننطلق|Глубокий вдох, улыбка, и вперёд|Respira hondo, sonríe y en marcha|Respire fundo, sorria e vamos lá|Respire, souris et c’est parti|Un bel respiro, un sorriso e si parte|Tief durchatmen, lächeln und los`.split('\n').map(l => l.split('|'));
const CHEER_AT = performance.now();
{
  let id = (navigator.language || 'he').slice(0, 2).replace('iw', 'he'); try { id = JSON.parse(localStorage.getItem('english-trail-v1')).lang || id; } catch (e) {}
  const i = Math.max(0, LANGS.findIndex(l => l.id === id)), el = document.getElementById('cheer');
  document.documentElement.dir = LANGS[i].rtl ? 'rtl' : 'ltr'; document.getElementById('loadT').textContent = UI.load[i]; el.textContent = CHEERS[Math.floor(Math.random() * CHEERS.length)][i];
}
