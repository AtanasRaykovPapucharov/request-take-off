/*
 * Part one. Each entry: chapter, 3D scene, title, paragraphs and choices.
 * Lines that start with "> " are radio traffic. {name} is the surname, {call} the call number.
 * Choice: [text, target, { if, set, add }]. Activity: { type, id, ok, fail, crash }.
 */
const T = (bg, en) => ({ bg, en })

export const CHAPTERS = {
  1: T('Порталът', 'The gate'), 2: T('Машината', 'The machine'), 3: T('Отлепяне', 'Lift-off'), 4: T('Фигури', 'Figures'), 5: T('Занаят', 'The trade'), 6: T('Държавен изпит', 'State exam'),
  7: T('Готовност номер едно', 'Readiness one'), 8: T('Фиордът', 'The fjord'), 9: T('Прикритие', 'Top cover'), 10: T('05:41', '05:41')
}

export const PART1 = {
  gate: { ch: 1, scene: 'field_morning', t: T('Есента на 1985-а', 'Autumn 1985'),
    x: T([
      'Порталът на школата в Долна Митрополия е боядисван толкова пъти, че буквите „Георги Бенковски“ са загубили ръбовете си. Стоиш пред него с един куфар, повиквателно и нови обувки, които вече те убиват.',
      'Някъде зад сградите се надига вой. Тънък, после плътен, после такъв, че прозорците на караулното помещение дрънчат. Над тополите минава самолет с прибран колесник, толкова ниско, че виждаш нитовете. Всички до портала вдигат глави. Дежурният не вдига. Той гледа вас и си отбелязва нещо.',
      'По алеята старшина с посивели мустаци влачи дървен сандък, който очевидно е правен за двама. Отсреща, на плаца, вече строяват новите. Имаш може би три минути.'
    ], [
      'The gate of the air force school in Dolna Mitropolia has been painted so many times that the letters of its name, Georgi Benkovski, have lost their edges. You stand in front of it with one suitcase, a call-up paper and new shoes that are already killing you.',
      'Somewhere behind the buildings a howl begins. Thin, then thick, then loud enough to rattle the windows of the guardroom. An aircraft passes over the poplars with its gear up, so low that you can see the rivets. Everyone at the gate looks up. The duty officer does not. He is looking at you, and he writes something down.',
      'On the path a sergeant major with a grey moustache is dragging a wooden crate plainly meant for two men. Across from him, on the parade ground, the new intake is already forming up. You have perhaps three minutes.'
    ]),
    c: [[T('Хващаш другия край на сандъка', 'Take the other end of the crate'), 'todor', { add: { honor: 1, todor: 2 } }], [T('Тичаш към строя', 'Run for the formation'), 'formation', { add: { nerve: 1 } }]] },

  todor: { ch: 1, scene: 'field_morning', t: T('Бай Тодор', 'Bai Todor'),
    x: T([
      'Сандъкът тежи като човек. „Лопатки от компресор – казва старшината, без да си поеме дъх. – Ако го изпуснеш, ще ти ги удържат от заплатата до пенсия.“',
      'Казва се Тодор, но всички му викат бай Тодор, и е техник на самолет от двайсет и две години. Не летец. Техник. Подчертава го като титла.',
      '„Чуй сега, момче. Летецът си мисли, че самолетът е негов. Не е. Самолетът е мой. Аз ти го давам на заем и ти ми го връщаш. Това е цялата авиация. Останалото ще ти го разкажат в учебните зали.“',
      'Стигаш до строя с четири минути закъснение и смазка по новата риза. Майорът пред вас чака тишината да стане неудобна. „Причина?“'
    ], [
      'The crate weighs as much as a man. “Compressor blades,” says the sergeant major without taking a breath. “Drop it and they’ll dock your pay until you retire.”',
      'His name is Todor, but everybody calls him Bai Todor, the way you would call an older uncle, and he has been an aircraft technician for twenty-two years. Not a pilot. A technician. He says it like a title.',
      '“Listen, boy. A pilot thinks the aircraft is his. It isn’t. The aircraft is mine. I lend it to you and you bring it back. That’s all of aviation. The rest they’ll tell you in the classrooms.”',
      'You reach the formation four minutes late with grease on your new shirt. The major in front of you waits until the silence becomes uncomfortable. “Reason?”'
    ]),
    c: [[T('„Помагах на техника, другарю майор.“', '“I was helping the technician, sir.”'), 'dorm', { add: { draganov: 1 }, set: { late: true } }], [T('„Няма оправдание, другарю майор.“', '“No excuse, sir.”'), 'dorm', { add: { draganov: 2, nerve: 1 }, set: { late: true } }]] },

  formation: { ch: 1, scene: 'field_morning', t: T('Строят', 'The formation'),
    x: T([
      'Заемаш място в последната редица точно когато майорът тръгва покрай вас. Висок, сух, с белег, който изчезва под яката. На гърдите му има значка на летец първи клас, изтъркана от носене.',
      '„Казвам се Драганов – говори тихо и сто и двайсет души спират да дишат, за да го чуят. – Вие сте сто и двайсет. Ще завършат четирийсет. От тях двайсет ще летят на изтребител. Небето не е жестоко. То просто не чете характеристики.“',
      'Спира пред момчето до теб, което се усмихва. Усмивката не помръдва. „Име?“ – „Кирил Манев, другарю майор.“ – „Какво ти е смешно, Манев?“ – „Нищо, другарю майор. Просто съм щастлив.“',
      'Драганов го гледа цяла вечност. После продължава нататък. Можеш да се закълнеш, че ъгълчето на устата му мърда.'
    ], [
      'You take your place in the back row just as the major starts along the line. Tall, dry, with a scar that disappears under his collar. The pilot first class badge on his chest is worn smooth.',
      '“My name is Draganov.” He speaks quietly, and a hundred and twenty people stop breathing to hear him. “There are a hundred and twenty of you. Forty will finish. Twenty of those will fly a fighter. The sky is not cruel. It simply does not read references.”',
      'He stops in front of the boy next to you, who is smiling. The smile does not move. “Name?” “Kiril Manev, sir.” “What do you find funny, Manev?” “Nothing, sir. I’m just happy.”',
      'Draganov looks at him for an eternity. Then he moves on. You could swear the corner of his mouth twitched.'
    ]),
    c: [[T('Към спалното помещение', 'On to the dormitory'), 'dorm', {}]] },

  dorm: { ch: 1, scene: 'field_dusk', t: T('Трето легло до прозореца', 'Third bed by the window'),
    x: T([
      'Дават ти трето легло до прозореца. На второто е Кирил Манев, Киро, който за десет минути научава имената на цялото помещение и на две от готвачките. На четвъртото сяда момче с идеално сгънат одеяло и книга по аеродинамика, прочетена поне веднъж.',
      '„Виктор Станев – подава ръка, без да се усмихне. – Да не губим време. Аз съм тук, за да бъда първи.“ – „Аз пък за да летя“ – казва Киро. – „Първите летят“ – отвръща Виктор.',
      'След вечерна проверка светлините угасват. През прозореца се вижда краят на стоянката: лампа на стълб и под нея сребрист нос, покрит с брезент.',
      '„Трийсет метра зад склада няма часовой – шепне Киро в тъмното. – Гледах цял следобед. Идваш ли да го пипнем?“'
    ], [
      'You get the third bed by the window. In the second is Kiril Manev, Kiro, who within ten minutes has learned the name of everyone in the room and two of the cooks. On the fourth sits a boy with a perfectly folded blanket and a book on aerodynamics that has been read at least once.',
      '“Viktor Stanev.” He offers a hand without a smile. “Let’s not waste time. I’m here to be first.” “I’m here to fly,” says Kiro. “The first ones fly,” Viktor replies.',
      'After evening roll call the lights go out. The window shows the end of the flight line: a lamp on a pole and beneath it a silver nose under canvas.',
      '“There’s no sentry for thirty metres behind the store,” Kiro whispers in the dark. “I watched all afternoon. Coming to touch it?”'
    ]),
    c: [[T('Обуваш се тихо', 'Put your shoes on, quietly'), 'apron', { add: { kiro: 2, nerve: 1 } }], [T('Оставаш и отваряш учебника', 'Stay, and open the textbook'), 'study', { add: { viktor: 1 } }]] },

  apron: { ch: 1, scene: 'night_apron', t: T('Под брезента', 'Under the canvas'),
    x: T([
      'Металът още е топъл от деня. Не очакваше това. Мислеше, че самолетът ще е студен като паметник, а той диша: нещо капе, нещо изстива и щрака под обшивката.',
      'Киро опира длан до носа и мълчи. За пръв път от сутринта. „Брат ми казва, че ще ме изхвърлят до Коледа – прошепва накрая. – Аз пък му казах, че ще му махна с криле над къщата.“',
      'Зад вас изщраква запалка. Майор Драганов стои, облегнат на колелото на соседния самолет, и пали цигара на място, на което това е забранено с три табели.',
      '„Интересно – казва той. – Чия беше идеята?“'
    ], [
      'The metal is still warm from the day. You did not expect that. You thought the aircraft would be cold as a monument, but it breathes: something drips, something cools and ticks under the skin.',
      'Kiro rests his palm on the nose and says nothing, for the first time since morning. “My brother says they’ll throw me out by Christmas,” he whispers at last. “I told him I’d rock my wings over the house.”',
      'A lighter clicks behind you. Major Draganov is leaning on the wheel of the next aircraft, lighting a cigarette in a place where three signs forbid it.',
      '“Interesting,” he says. “Whose idea was this?”'
    ]),
    c: [[T('„Моя, другарю майор.“', '“Mine, sir.”'), 'cover', { add: { kiro: 2, honor: 1, draganov: 1 }, set: { covered: true } }], [T('„И двамата решихме, другарю майор.“', '“We both decided, sir.”'), 'truth', { add: { honor: 2, draganov: 2 } }], [T('Мълчиш и чакаш Киро да отговори', 'Say nothing and wait for Kiro'), 'silent', { add: { kiro: -1 } }]] },

  cover: { ch: 1, scene: 'night_apron', t: T('Една лъжа', 'One lie'),
    x: T([
      '„Твоя.“ Драганов дърпа от цигарата. „Момчето, което спря до караулното да пита дали новите обувки са задължителни, е измислило маршрут покрай склада.“',
      'Киро отваря уста. Настъпваш го.',
      '„Добре. Лъжеш лошо, но за когото трябва. – Майорът гаси цигарата в подметката си и прибира фаса в джоба. – В небето няма да имаш време да избираш между двете. Запомни как се почувства сега.“ Двамата чистите снега от пистата цяла зима. Било е твоя идея, все пак.'
    ], [
      '“Yours.” Draganov draws on the cigarette. “The boy who stopped at the guardroom to ask whether the new shoes were compulsory worked out a route behind the store.”',
      'Kiro opens his mouth. You step on his foot.',
      '“Good. You lie badly, but for the right person.” The major puts out the cigarette on his sole and pockets the stub. “In the air you won’t have time to choose between the two. Remember how it felt.” The pair of you shovel snow off the runway all winter. It was your idea, after all.'
    ]), c: [[T('Към първата лекция', 'To the first lecture'), 'lecture', {}]] },

  truth: { ch: 1, scene: 'night_apron', t: T('И двамата', 'Both of us'),
    x: T([
      '„И двамата.“ Драганов кима, все едно си отбелязва нещо, което е искал да знае. „Знаете ли защо сте живи? Защото часовоят зад склада е човек, който първо пита.“',
      'Едва сега виждаш войника в сянката, на десет крачки. Стоял е там през цялото време.',
      '„В един екипаж има само едно важно правило. Казвате ми истината, колкото и да е глупава. Самолет се ремонтира. Доклад с лъжа вътре не се ремонтира, той убива следващия.“ После вдига края на брезента. „Айде. Щом сте тук, пипнете и воздухозаборника. Само ръцете си не вкарвайте.“'
    ], [
      '“Both.” Draganov nods as though noting something he had wanted to know. “Do you know why you are alive? Because the sentry behind the store is a man who asks first.”',
      'Only now do you see the soldier in the shadow, ten paces away. He has been standing there all along.',
      '“A crew has one rule that matters. You tell me the truth, however stupid it is. An aircraft can be repaired. A report with a lie in it can’t; it kills the next man.” Then he lifts the edge of the canvas. “Well, since you’re here, touch the intake too. Just keep your hands out of it.”'
    ]), c: [[T('Към първата лекция', 'To the first lecture'), 'lecture', {}]] },

  silent: { ch: 1, scene: 'night_apron', t: T('Тишина', 'Silence'),
    x: T([
      'Тишината расте. Киро те поглежда за секунда и в погледа му няма упрек, което е по-лошо. „Моя, другарю майор.“',
      '„Знам – казва Драганов, но гледа теб. – Видях ви от прозореца. Исках да чуя кой ще проговори.“',
      'Киро чисти сняг от пистата цяла зима. Ти излизаш да му помагаш още първия ден, без никой да те е карал. Той ти подава другата лопата, без да каже нищо, и чак тогава разбираш, че ти е простил още на стоянката.'
    ], [
      'The silence grows. Kiro glances at you for a second and there is no reproach in it, which is worse. “Mine, sir.”',
      '“I know,” says Draganov, but he is looking at you. “I saw you both from the window. I wanted to hear who would speak.”',
      'Kiro shovels snow off the runway all winter. You go out to help him on the very first day without being told. He hands you the other shovel and says nothing, and only then do you understand that he forgave you back on the flight line.'
    ]), c: [[T('Към първата лекция', 'To the first lecture'), 'lecture', {}]] },

  study: { ch: 1, scene: 'field_night', t: T('Лампата под одеялото', 'The lamp under the blanket'),
    x: T([
      'Киро излиза сам. Ти четеш под одеялото с фенерче, докато буквите се размажат. На съседното легло свети второ фенерче.',
      '„Глава трета – обажда се Виктор тихо. – Всички ще четат първа и втора. Драганов пита от трета. Критичен ъгъл на атака.“ Това е първото нещо, което ти казва без да е въпрос на състезание.',
      'Киро се връща в два, мокър до коленете и щастлив. Хванали са го. Не каза с кого е трябвало да бъде.'
    ], [
      'Kiro goes alone. You read under the blanket by torchlight until the letters smear. On the next bed a second torch is burning.',
      '“Chapter three,” says Viktor quietly. “Everyone will read one and two. Draganov asks from three. Critical angle of attack.” It is the first thing he has told you that is not a competition.',
      'Kiro is back at two, wet to the knees and happy. They caught him. He did not say who should have been with him.'
    ]), c: [[T('Към първата лекция', 'To the first lecture'), 'lecture', { set: { hint: true } }]] },

  lecture: { ch: 2, scene: 'hangar_l39', t: T('Защо не пада', 'Why it doesn’t fall'),
    x: T([
      'Драганов влиза без тетрадка. Вдига лист хартия до устните си и духа над него. Листът се вдига. „Това е цялото ви бъдеще – казва той. – Крило, което отклонява въздух надолу, и въздух, който в отговор ви държи горе. Седем тона и половина. Държи ги нещо, което не виждате.“',
      'Рисува на дъската профил и стрелка. „Това е ъгълът на атака. Не къде гледа носът. Не къде искате да отидете. Ъгълът между крилото и въздуха, който го среща. Вдигаш го и подемната сила расте. Расте, расте…“ Тебеширът се чупи. „…и край. Потокът се откъсва. Самолетът спира да бъде самолет.“',
      '„Може да го направите на всяка скорост. На всяка височина. С пълна газ. Всички, които са ми били приятели и вече ги няма, без двама, са паднали от това.“'
    ], [
      'Draganov comes in without a notebook. He lifts a sheet of paper to his lips and blows across it. The sheet rises. “There is your whole future,” he says. “A wing that pushes air down, and air that in return holds you up. Seven and a half tonnes, held by something you can’t see.”',
      'He draws an aerofoil on the board, and an arrow. “This is the angle of attack. Not where the nose points. Not where you want to go. The angle between the wing and the air that meets it. Raise it and the lift grows. It grows, it grows…” The chalk snaps. “…and that’s the end. The flow lets go. The aircraft stops being an aircraft.”',
      '“You can do it at any speed. At any height. At full power. All but two of the friends I no longer have went down from this.”'
    ]), a: { type: 'lab', id: 'wing', ok: 'hangar' } },

  hangar: { ch: 2, scene: 'hangar_l39', t: T('Разглобен', 'In pieces'),
    x: T([
      'Учебният хангар мирише на керосин и студен метал. В средата стои Л-39, отворен като книга: свалени люкове, показни тръби, стрелки с бяла боя. До него е МиГ-21, още цял, и изглежда така, сякаш се движи.',
      '„Не искам да ми рецитирате – казва бай Тодор, който тук е по-страшен и от Драганов. – Искам нощем, със завързани очи, да ми покажете къде е всичко. Защото един ден ще ви трябва точно така.“',
      'Обикаляй. Пипай. Питай. След това идва първият изпит.'
    ], [
      'The training hangar smells of kerosene and cold metal. In the middle stands an L-39, open like a book: hatches off, pipes on show, arrows in white paint. Next to it is a MiG-21, still whole, and it looks as if it is moving.',
      '“I don’t want you to recite,” says Bai Todor, who in here is scarier even than Draganov. “I want you to show me where everything is, at night, blindfolded. Because one day that’s exactly how you’ll need it.”',
      'Walk round it. Touch it. Ask. After this comes the first exam.'
    ]), a: { type: 'lab', id: 'hangar', ok: 'quiz_aero' } },

  quiz_aero: { ch: 2, scene: 'hangar_mig21', t: T('Първи изпит: аеродинамика и устройство', 'First exam: aerodynamics and airframe'),
    x: T(['Шест въпроса. Драганов седи на последния чин, зад вас, и чете вестник. Никой не вярва, че го чете.'], ['Six questions. Draganov sits at the last desk, behind you, reading a newspaper. Nobody believes he is reading it.']),
    a: { type: 'quiz', id: 'aero', ok: 'logbook', fail: 'logbook' } },

  logbook: { ch: 2, scene: 'hangar_mig21', t: T('Летателната книжка', 'The logbook'),
    x: T([
      'Дъждът ви вкарва в музейната стая на школата. Витрини, витла, снимки на млади мъже, които се смеят. Киро чете имената на глас, докато спре да чете имената на глас.',
      'В ъгъла, в незаключен шкаф, лежи летателна книжка с изтъркан гръб. Без име на корицата. Вътре – хиляди редове с един и същ почерк: дата, машина, упражнение, време във въздуха. Последният ред е започнат и не е довършен. Само дата и думата „Излитане“.',
      '„Знаете ли чия е?“ – питаш уредничката. Тя маха с ръка. „На никого. Един от летците я остави. Каза, че ще се върне да довърши реда.“',
      'Прелистваш назад. На първата страница пише с мастило, избледняло до кафяво: „Когато се прибереш, запиши. Когато не искаш да пишеш, запиши непременно.“'
    ], [
      'Rain drives you into the school’s museum room. Glass cases, propellers, photographs of young men laughing. Kiro reads the names aloud until he stops reading the names aloud.',
      'In the corner, in an unlocked cabinet, lies a pilot’s logbook with a worn spine. No name on the cover. Inside, thousands of lines in the same hand: date, machine, exercise, time in the air. The last line was begun and never finished. Only a date, and the word “Take-off”.',
      '“Do you know whose it is?” you ask the curator. She waves a hand. “Nobody’s. One of the pilots left it here. Said he’d come back and finish the line.”',
      'You leaf back to the start. On the first page, in ink faded to brown: “When you get home, write it down. When you don’t want to write it down, write it down without fail.”'
    ]),
    c: [[T('Преписваш изречението в своята книжка', 'Copy the sentence into your own logbook'), 'jump', { set: { motto: true }, add: { honor: 1 } }], [T('Връщаш я точно където беше', 'Put it back exactly where it was'), 'jump', { add: { nerve: 1 } }]] },

  jump: { ch: 3, scene: 'sky_an2', t: T('Осемстотин метра', 'Eight hundred metres'),
    x: T([
      'Преди да ти дадат самолет, трябва да докажеш, че можеш да излезеш от него. Ан-2 се катери кръг след кръг, вратата е отворена и полето долу е с размера на одеяло.',
      'Скачате по тегло. Киро е пред теб. Виждаш как пръстите му побеляват на рамката на вратата. „Скачай!“ – вика инструкторът. Киро не помръдва.',
      '„Скачай!“ Моторът реве. Имате един заход, второ отказване значи край на школата. Киро обръща глава към теб и ти за пръв път виждаш лицето му без усмивка.'
    ], [
      'Before they give you an aircraft you have to prove you can leave one. The An-2 climbs circle after circle, the door is open and the field below is the size of a blanket.',
      'You jump by weight. Kiro is in front of you. You can see his fingers whiten on the door frame. “Go!” shouts the jumpmaster. Kiro does not move.',
      '“Go!” The engine roars. There is one pass; a second refusal means the end of the school. Kiro turns his head to you and for the first time you see his face without a smile.'
    ]),
    c: [[T('Крещиш в ухото му: „Махни на брат си!“', 'Shout in his ear: “Wave to your brother!”'), 'jump_talk', { add: { kiro: 3 } }], [T('Пускаш се с него, рамо до рамо', 'Go out with him, shoulder to shoulder'), 'jump_both', { add: { kiro: 2, nerve: 2, draganov: -1 } }], [T('Отстъпваш и оставяш инструктора да реши', 'Step back and leave it to the jumpmaster'), 'jump_wait', { add: { honor: -1 } }]] },
  jump_talk: { ch: 3, scene: 'sky_canopy', t: T('Крилете над къщата', 'Wings over the house'),
    x: T(['Не знаеш дали те е чул. После раменете му се отпускат. Прави крачката така, сякаш слиза от автобус.', 'Ти броиш до три и излизаш след него. Падане, удар, тишина. Такава тишина не си чувал никога. Под теб бял купол се върти бавно, а изпод него някой пее, фалшиво и с пълно гърло.', 'Вечерта Киро слага на леглото ти половин шоколад. Повече не говорите за това. Няма нужда.'], ['You don’t know if he heard you. Then his shoulders drop. He takes the step as if he were getting off a bus.', 'You count to three and follow him out. A fall, a jolt, silence. You have never heard silence like it. Below you a white canopy turns slowly, and from under it somebody is singing, off key and at the top of his voice.', 'That evening Kiro puts half a bar of chocolate on your bed. You never speak of it again. There is no need.']),
    c: [[T('Към Каменец', 'On to Kamenets'), 'kamenets', {}]] },
  jump_both: { ch: 3, scene: 'sky_canopy', t: T('Двама през вратата', 'Two through the door'),
    x: T(['Прегръщаш го през раменете и вратата изчезва. Инструкторът крещи нещо, което не е по устав. За секунда падате сплетени, после вятърът ви разделя и двата купола се отварят на трийсет метра един от друг.', '„Това беше най-глупавото нещо, което съм виждал“ – казва Драганов на земята. Дава ви по три наряда. После се навежда към теб: „Ако куполите ви се бяха оплели, щях да пиша на две майки. Смелост е, когато си сметнал. Ти смяташе ли?“', 'Не си. И двамата го знаете.'], ['You throw an arm round his shoulders and the door is gone. The jumpmaster yells something that is not in regulations. For a second you fall tangled together, then the wind parts you and the two canopies open thirty metres from each other.', '“That was the most stupid thing I have ever seen,” Draganov says on the ground. Three extra duties each. Then he leans in to you: “If your canopies had tangled I would be writing to two mothers. It’s courage when you have done the sum. Had you done the sum?”', 'You had not. You both know it.']),
    c: [[T('Към Каменец', 'On to Kamenets'), 'kamenets', {}]] },
  jump_wait: { ch: 3, scene: 'sky_canopy', t: T('Една секунда', 'One second'),
    x: T(['Инструкторът слага длан на гърба на Киро. Не го бута. Казва му нещо на ухото. Киро кима и изчезва през вратата.', 'После ти казват какво му е казал: „И мен ме е страх. Всеки път. Давай.“', 'Летиш под купола и си мислиш, че тези думи можеше да са твои. Струваха колкото една секунда.'], ['The jumpmaster puts a palm on Kiro’s back. He does not push. He says something in his ear. Kiro nods and vanishes through the door.', 'Later they tell you what he said: “I’m scared too. Every time. Off you go.”', 'You hang under your canopy and think that those words could have been yours. They would have cost one second.']),
    c: [[T('Към Каменец', 'On to Kamenets'), 'kamenets', {}]] },

  kamenets: { ch: 3, scene: 'field_morning_l39', t: T('Каменец', 'Kamenets'),
    x: T([
      'Учебният полк в Каменец получи новите Л-39 едва миналата година и те още миришат на боя. Бял, спокоен самолет с добри обноски, казват старите. Точно затова е опасен: свикваш, че прощава.',
      'На стоянката те чака познат мустак. „Преместиха ме с машините – казва бай Тодор и потупва двайсет и шести по носа, както се потупва кон. – Подпиши тук. Че ти го давам здрав.“',
      'Драганов вече седи в задната кабина. „Преди да запалим, искам да видя, че четеш приборите. Не гледаш. Четеш. И помни: авиохоризонтът ни е такъв, че самолетчето се накланя, а не земята. Който е летял на западни, първата седмица се обръща по гръб.“'
    ], [
      'The training regiment at Kamenets received its new L-39s only last year, and they still smell of paint. A white, calm aircraft with good manners, say the old hands. That is exactly why it is dangerous: you get used to being forgiven.',
      'A familiar moustache is waiting on the flight line. “They moved me with the machines,” says Bai Todor, patting number twenty-six on the nose the way you pat a horse. “Sign here. That I’m giving it to you in one piece.”',
      'Draganov is already sitting in the rear cockpit. “Before we start up I want to see you read the instruments. Not look. Read. And remember: on our attitude indicator it is the little aircraft that banks, not the earth. People who have flown Western types spend their first week upside down.”'
    ]), a: { type: 'lab', id: 'instruments', ok: 'takeoff' } },

  takeoff: { ch: 3, scene: 'field_morning_l39', t: T('Разрешете излитане', 'Request take-off'),
    x: T([
      'Капакът се затваря и светът става тих. Собственото ти дишане в маската, песента на двигателя зад гърба ти, трийсет стрелки и една писта, която се стеснява до точка.',
      '> Ти: Вая, {call}-ти, на предварителен старт. Разрешете излитане.',
      '> РП: {call}-ти, вятър сто и десет, два метра. Излитането разрешавам.',
      'Тези две думи. Ще ги чуеш хиляди пъти и никога няма да ги чуеш по същия начин.'
    ], [
      'The canopy closes and the world goes quiet. Your own breath in the mask, the song of the engine behind your back, thirty needles and one runway narrowing to a point.',
      '> You: Vaya, {call}, holding short. Request take-off.',
      '> Tower: {call}, wind one-one-zero, two metres. Cleared for take-off.',
      'Those words. You will hear them thousands of times, and never again the same way.'
    ]), a: { type: 'sim', id: 'takeoff', ok: 'solo', fail: 'solo' } },

  solo: { ch: 3, scene: 'field_day_l39', t: T('Празната задна кабина', 'The empty back seat'),
    x: T([
      'След четирийсет и един полета Драганов разкопчава коланите, без да спира двигателя. „Стига съм ти дишал във врата. Един кръг. Сам.“ Слиза, затваря задната кабина и тръгва по тревата, без да се обърне.',
      'Излиташ. Без неговите осемдесет килограма самолетът скача нагоре като пуснат от каишка. На втори завой се хващаш, че пееш. Същата песен. Фалшиво и с пълно гърло.',
      'На четвърти завой нещо черно изпълва стъклото. Ято. Удар, втори, миризма на изгорели пера през климатика. Двигателят трепва, оборотите падат с шест процента и спират там. Пистата е пред теб, вляво. Гориво имаш за още един спокоен кръг.'
    ], [
      'After forty-one flights Draganov unbuckles without stopping the engine. “I’ve breathed down your neck long enough. One circuit. Alone.” He climbs down, closes the rear cockpit and walks off across the grass without turning round.',
      'You take off. Without his eighty kilos the aircraft leaps up like a dog let off the lead. On the second turn you catch yourself singing. The same song. Off key and at the top of your voice.',
      'On the fourth turn something black fills the glass. A flock. A thud, another, the smell of burnt feathers through the air conditioning. The engine shudders, the revs drop six per cent and stop there. The runway is ahead of you, to the left. You have fuel for one more unhurried circuit.'
    ]),
    c: [[T('Кацаш веднага, докато двигателят работи', 'Land at once, while the engine runs'), 'birds_land', { add: { draganov: 2 }, set: { birds: 'land' } }], [T('Докладваш и правиш кръг, за да прецениш', 'Report it and fly a circuit to assess'), 'birds_report', { add: { nerve: 1 }, set: { birds: 'report' } }]] },
  birds_land: { ch: 3, scene: 'field_day_l39', t: T('Сега', 'Now'),
    x: T(['Двигател, който е ударен, работи, докато спре. Не обявява кога.', '> Ти: {call}-ти, удар от птици. Обороти деветдесет. Кацам веднага.', '> РП: {call}-ти, пистата е твоя. Всички останали, чакайте.', 'И тогава друг глас, спокоен, от някаква преносима станция насред тревата: „Гледай края на пистата. Аз съм тук.“'], ['An engine that has been hit runs until it stops. It does not announce when.', '> You: {call}, bird strike. Revs at ninety. Landing now.', '> Tower: {call}, the runway is yours. Everyone else, hold.', 'And then another voice, calm, from some portable set in the middle of the grass: “Look at the far end of the runway. I’m here.”']),
    a: { type: 'sim', id: 'landing', ok: 'after_solo', fail: 'after_solo' } },
  birds_report: { ch: 3, scene: 'field_day_l39', t: T('Още един кръг', 'One more circuit'),
    x: T(['> Ти: {call}-ти, удар от птици. Обороти деветдесет, температура в нормата. Искам кръг за оценка.', '> РП: Разрешавам кръг. Не пипай РУД без нужда.', 'Слушаш двигателя така, както не си слушал никого през живота си. Държи. Четири минути, които траят колкото цялата школа. На последния завой температурата започва да пълзи нагоре. Повече кръгове няма да има.', '„Знаеш вече каквото искаше да знаеш – обажда се Драганов в ефира. – Сега го донеси.“'], ['> You: {call}, bird strike. Revs at ninety, temperature normal. Request a circuit to assess.', '> Tower: Circuit approved. Don’t touch the throttle unless you must.', 'You listen to the engine the way you have never listened to anyone in your life. It holds. Four minutes that last as long as the whole school. On the last turn the temperature begins to creep up. There will be no more circuits.', '“You know what you wanted to know,” says Draganov on the radio. “Now bring it home.”']),
    a: { type: 'sim', id: 'landing', ok: 'after_solo', fail: 'after_solo' } },

  after_solo: { ch: 3, scene: 'field_dusk_l39', t: T('Кутия цигари', 'A pack of cigarettes'),
    x: T([
      'Традицията е стара колкото полка: след първия самостоятелен полет курсантът носи кутия цигари на инструктора и на техника. Бай Тодор не пуши от десет години. Взема своята и я прибира в сандъче с още шейсет неотворени кутии. На всяка с молив е написано име.',
      'После двамата вадите перата от първата степен на компресора. Три лопатки са огънати. „Още пет минути“ – казва той и не довършва.',
      'Вечерта Драганов попълва летателната ти книжка. В графа „Забележки“ пише дълго. Когато си тръгва, я отваряш. Една дума: „Чува.“'
    ], [
      'The tradition is as old as the regiment: after a first solo the cadet brings a pack of cigarettes to his instructor and one to his technician. Bai Todor has not smoked for ten years. He takes his and puts it in a box with sixty more unopened packs. Each has a name on it in pencil.',
      'Then the two of you pick feathers out of the first compressor stage. Three blades are bent. “Another five minutes,” he says, and does not finish.',
      'That evening Draganov fills in your logbook. He writes for a long time under “Remarks”. When he leaves, you open it. One word: “Listens.”'
    ]), c: [[T('Към пилотажната зона', 'To the aerobatic box'), 'zone', { set: { solo: true } }]] },

  zone: { ch: 4, scene: 'sky_l39', t: T('Геометрия', 'Geometry'),
    x: T([
      '„Фигурите не са цирк – казва Драганов и вади от джоба две дървени самолетчета на телчета, полирани от ползване. – Те са азбука. С тях после се пишат изречения. Който не знае буквите, срещу противник само вика.“',
      'Завърта едното през гърба на другото. „Лупингът е въпрос. Имелманът е отговор. Превратът е бягство, което прилича на атака. Енергията е пари: височината е в банката, скоростта е в джоба. Никога не оставай без двете едновременно.“',
      'Самолетчетата вече са в твоите ръце.'
    ], [
      '“The figures are not a circus,” says Draganov, and takes two little wooden aircraft on wires out of his pocket, polished by use. “They are an alphabet. Later you write sentences with them. Against an opponent, a man who doesn’t know his letters can only shout.”',
      'He rolls one over the back of the other. “A loop is a question. An Immelmann is an answer. A split-S is an escape that looks like an attack. Energy is money: altitude is in the bank, speed is in your pocket. Never be out of both at once.”',
      'The little aircraft are in your hands now.'
    ]), a: { type: 'lab', id: 'maneuvers', ok: 'aerobatics' } },
  aerobatics: { ch: 4, scene: 'sky_l39', t: T('Зоната', 'The box'),
    x: T(['2500 метра. Под теб Тракия е на квадрати, над теб няма нищо. Драганов скръства ръце в задната кабина, за да видиш в огледалото, че не пипа управлението.', '„Пет фигури. Всяка започва и свършва в хоризонтален полет. Земята е отдолу. Поне в началото.“'], ['2500 metres. Beneath you Thrace is laid out in squares, above you there is nothing. In the rear cockpit Draganov folds his arms so that you can see in the mirror that he is not touching the controls.', '“Five figures. Each begins and ends in level flight. The ground is below you. At least to start with.”']),
    a: { type: 'sim', id: 'aerobatics', ok: 'bet', fail: 'bet' } },

  bet: { ch: 4, scene: 'field_dusk_l39', t: T('Далекопроводът', 'The power line'),
    x: T([
      'Виктор те чака зад столовата. Той има шестици по всичко и от месец не говори с никого. „Далекопроводът край Тунджа. Двайсет и осем метра под жицата. Утре и двамата минаваме оттам по маршрут.“',
      '„Защо?“ – питаш.',
      '„Защото баща ми е генерал и всички мислят, че шестиците са негови. – Казва го, без да мигне. – Никой не може да ти пише чужда шестица под жица. Ти си единственият, на когото бих повярвал, че е минал. Или единственият, който ще ми каже, че съм идиот.“'
    ], [
      'Viktor is waiting for you behind the mess hall. He has top marks in everything and has not spoken to anyone for a month. “The power line by the Tundzha. Twenty-eight metres under the wire. Tomorrow both our routes pass there.”',
      '“Why?” you ask.',
      '“Because my father is a general and everyone thinks the marks are his.” He says it without blinking. “Nobody can give you someone else’s mark under a wire. You’re the only one I’d believe had done it. Or the only one who’d tell me I’m an idiot.”'
    ]),
    c: [[T('„Идиот си. И шестиците са си твои.“', '“You’re an idiot. And the marks are yours.”'), 'bet_no', { add: { viktor: 3, honor: 1 } }], [T('„Утре. След теб.“', '“Tomorrow. After you.”'), 'bet_yes', { add: { nerve: 2, viktor: 1 }, set: { wire: true } }], [T('Докладваш на Драганов', 'Report it to Draganov'), 'bet_report', { add: { viktor: -3, draganov: 0 }, set: { snitch: true } }]] },
  bet_no: { ch: 4, scene: 'field_dusk_l39', t: T('Идиот', 'Idiot'),
    x: T(['Той мълчи достатъчно дълго, за да чуеш как в столовата трият масите.', '„Откъде знаеш, че са мои?“ – „Защото ти светеше фенерчето всяка нощ. Аз бях на съседното легло.“', 'На другия ден двамата минавате над жицата, на триста метра, крило до крило. Виктор за секунда накланя крило към теб. На неговия език това е прегръдка.'], ['He is silent long enough for you to hear them wiping tables in the mess.', '“How do you know they’re mine?” “Because your torch was on every night. I was in the next bed.”', 'Next day the two of you pass above the wire, at three hundred metres, wing to wing. For a second Viktor dips a wing towards you. In his language that is an embrace.']), c: [[T('Към зимната сесия', 'On to the winter term'), 'kiro_exam', {}]] },
  bet_yes: { ch: 4, scene: 'sky_low', t: T('Двайсет и осем метра', 'Twenty-eight metres'),
    x: T(['Реката идва насреща като огледало, което някой хвърля по теб. Седемстотин километра в час на такава височина не са скорост, а удар. Стълбове. Тополи. Жицата минава над капака, преди да си я видял.', 'И чак тогава виждаш лодката. Старец с въдица, изправен, с вдигната глава. Водната вълна след вас го преобръща.', 'Правите кръг. Главата му е над водата, маха с юмрук. Жив е. Двамата с Виктор не си казвате нищо, нито в ефира, нито на земята. В неделя отивате с автобуса до селото и плащате лодката. Той така и не разбра кои сте. Вие разбрахте.'], ['The river comes at you like a mirror someone has thrown. Seven hundred kilometres an hour at that height is not a speed, it is a blow. Pylons. Poplars. The wire is over your canopy before you have seen it.', 'And only then do you see the boat. An old man with a rod, standing, his head raised. The wave behind you tips him over.', 'You circle. His head is above water, he is shaking a fist. He’s alive. You and Viktor say nothing to each other, neither on the air nor on the ground. On Sunday you take the bus to the village and pay for the boat. He never found out who you were. You did.']), c: [[T('Към зимната сесия', 'On to the winter term'), 'kiro_exam', { add: { honor: 1, viktor: 1 } }]] },
  bet_report: { ch: 4, scene: 'field_dusk_l39', t: T('По устав', 'By the book'),
    x: T(['Драганов те изслушва прав. „Правилно постъпи – казва той. – Седни. Сега ми кажи каза ли му първо на него.“', 'Не си.', '„По устав е да докладваш на мен. По човешки е първо да хванеш приятеля си за яката. Летецът прави и двете, в този ред.“ Виктор отнася десет дни арест и не те поглежда до пролетта.'], ['Draganov hears you out standing. “You did right,” he says. “Sit down. Now tell me whether you told him first.”', 'You had not.', '“By the book, you report to me. As a human being, you first take your friend by the collar. A pilot does both, in that order.” Viktor gets ten days’ arrest and does not look at you until spring.']), c: [[T('Към зимната сесия', 'On to the winter term'), 'kiro_exam', {}]] },

  kiro_exam: { ch: 4, scene: 'field_night', t: T('Поправителен', 'The resit'),
    x: T([
      'Киро лети така, както другите ходят. Драганов веднъж слезе от кабината след него и дълго стоя, загледан в тревата. Но Киро не може да реши задача по навигация, ако ще да му опреш пистолет.',
      'Поправителният изпит е утре. Последният. Седи на леглото с учебника с главата надолу. „Дай ми само отговорите – казва. – Билетите са същите като вашите. Никой няма да разбере.“',
      'Часът е единайсет вечерта. Ти имаш полет в шест.'
    ], [
      'Kiro flies the way other people walk. Draganov once climbed down after a flight with him and stood for a long while staring at the grass. But Kiro cannot solve a navigation problem with a gun to his head.',
      'The resit is tomorrow. The last one. He sits on the bed with the textbook upside down. “Just give me the answers,” he says. “The papers are the same as yours. Nobody will know.”',
      'It is eleven at night. You fly at six.'
    ]),
    c: [[T('„Обърни книгата. До сутринта ще го можеш.“', '“Turn the book round. By morning you’ll know it.”'), 'kiro_tutor', { add: { kiro: 3, honor: 1 }, set: { kiroKnows: true } }], [T('Даваш му отговорите', 'Give him the answers'), 'kiro_cheat', { add: { kiro: 1, honor: -2 }, set: { kiroCheated: true } }], [T('„Трябва да спя, Киро.“', '“I have to sleep, Kiro.”'), 'kiro_no', { add: { kiro: -2 } }]] },
  kiro_tutor: { ch: 4, scene: 'field_night', t: T('Ветрови триъгълник', 'The wind triangle'),
    x: T(['Не става с формули. В два през нощта ти хрумва да му дадеш самолетчето на Драганов. „Летиш към къщата на брат си. Вятърът духа оттук. Къде ще насочиш носа?“ Киро, без да мисли, завърта самолетчето осем градуса вляво.', '„Това е ветровият триъгълник – казваш. – Ти го решаваш от година. Само не знаеш, че му викат така.“', 'Сутринта той излиза от изпита с четворка и лице на човек, когото са помилвали. Ти кацаш в седем с червени очи и най-лошата си оценка за месеца. Не съжаляваш за нея нито веднъж.'], ['Formulas don’t work. At two in the morning it occurs to you to hand him Draganov’s little aircraft. “You’re flying to your brother’s house. The wind is from here. Where do you point the nose?” Without thinking, Kiro turns the model eight degrees to the left.', '“That’s the wind triangle,” you say. “You’ve been solving it for a year. You just didn’t know what they call it.”', 'In the morning he comes out of the exam with a four and the face of a man who has been pardoned. You land at seven with red eyes and your worst mark of the month. You never regret it once.']), c: [[T('Към занаята', 'On to the trade'), 'types_intro', {}]] },
  kiro_cheat: { ch: 4, scene: 'field_night', t: T('Билет номер девет', 'Paper number nine'),
    x: T(['Билетите са същите. Киро получава петица и ви черпи по едно сладко от неизвестно откъде намерени пари.', 'Никой не разбира. Само че нощем, когато говорите за маршрути, той се смее и сменя темата, а ти знаеш защо. Ветровият триъгълник ще си остане неговата малка тайна. И твоя.', 'Мислиш си, че няма значение. Небето е голямо.'], ['The papers are the same. Kiro gets a five and treats everyone to cake with money from nobody knows where.', 'Nobody finds out. Only, at night, when you talk about routes, he laughs and changes the subject, and you know why. The wind triangle will remain his little secret. And yours.', 'You tell yourself it doesn’t matter. The sky is big.']), c: [[T('Към занаята', 'On to the trade'), 'types_intro', {}]] },
  kiro_no: { ch: 4, scene: 'field_night', t: T('Шест часа сън', 'Six hours of sleep'),
    x: T(['Прав си. В шест летиш чисто, отпочинал, като по учебник.', 'Киро минава с тройка. Оказва се, че цяла нощ е седял с Виктор, който му е обяснявал навигация с такъв яд, че е събудил съседната стая.', '„Не ми дължеше нищо“ – казва ти Киро на закуска и е искрен. И точно затова ти приседна залъкът.'], ['You are right. At six you fly clean and rested, straight out of the manual.', 'Kiro scrapes through with a three. It turns out he sat up all night with Viktor, who explained navigation to him so furiously that he woke the next room.', '“You didn’t owe me anything,” Kiro tells you at breakfast, and he means it. Which is exactly why the bread sticks in your throat.']), c: [[T('Към занаята', 'On to the trade'), 'types_intro', { add: { viktor: 1 } }]] },

  types_intro: { ch: 5, scene: 'hangar_mig29', t: T('Чуждите силуети', 'Other people’s silhouettes'),
    x: T([
      'Капитан Лазаров от щаба води разпознаването. Той е любезен, винаги с чиста яка, и показва силуетите на стената за по половин секунда. „Повече време няма да имате.“',
      'Делта. Стреловидно крило. Двоен кил. Високо крило, ниска опашка. Научаваш да виждаш самолетите като лица на хора: по едно нещо, което никога не лъже.',
      '„Калдерия лети на F-5 и Mirage F1 – казва Лазаров и задържа един силует малко по-дълго от останалите. – Съседи през морето. Засега само съседи.“'
    ], [
      'Captain Lazarov from headquarters teaches recognition. He is polite, his collar is always clean, and he flashes the silhouettes on the wall for half a second each. “You won’t get more time than that.”',
      'Delta. Swept wing. Twin fins. High wing, low tail. You learn to see aircraft the way you see faces: by the one thing that never lies.',
      '“Calderia flies the F-5 and the Mirage F1,” says Lazarov, and holds one silhouette a little longer than the rest. “Neighbours across the sea. For now, only neighbours.”'
    ]), a: { type: 'lab', id: 'types', ok: 'quiz_types' } },
  quiz_types: { ch: 5, scene: 'hangar_mig29', t: T('Изпит: разпознаване', 'Exam: recognition'), x: T(['Шест въпроса. Лазаров събира работите лично и благодари на всеки поотделно.'], ['Six questions. Lazarov collects the papers himself and thanks each of you in turn.']), a: { type: 'quiz', id: 'types', ok: 'tactics_intro', fail: 'tactics_intro' } },
  tactics_intro: { ch: 5, scene: 'sky_mig21', t: T('Двама срещу един', 'Two against one'),
    x: T([
      '„Кой ще ми каже кое е най-важното оръжие на изтребителя?“ – пита Драганов.',
      '„Ракетата“ – казва някой. „Оръдието.“ „Скоростта.“',
      '„Воденият – казва Драганов. – Самотният самолет е мишена с добро самочувствие. Осемдесет процента от свалените никога не са видели кой ги е свалил. Воденият е човекът, който ще види вместо теб.“ Тебеширът спира. „Моят водач… моят воден се казваше Асен. Ще ви разкажа за него друг път.“',
      'Не ви разказва.'
    ], [
      '“Who will tell me what a fighter’s most important weapon is?” asks Draganov.',
      '“The missile,” says someone. “The gun.” “Speed.”',
      '“The wingman,” says Draganov. “A lone aircraft is a target with a good opinion of itself. Eighty per cent of those shot down never saw who did it. Your wingman is the man who sees it for you.” The chalk stops. “My wingman was called Asen. I’ll tell you about him some other time.”',
      'He does not tell you.'
    ]), a: { type: 'lab', id: 'tactics', ok: 'quiz_tactics' } },
  quiz_tactics: { ch: 5, scene: 'sky_mig21', t: T('Изпит: тактика на въздушния бой', 'Exam: air combat tactics'), x: T(['Шест въпроса. На дъската Драганов е написал само едно изречение: „Първо виж. После мисли. Накрая дръпни.“'], ['Six questions. On the board Draganov has written a single sentence: “First see. Then think. Pull last.”']), a: { type: 'quiz', id: 'tactics', ok: 'mig21', fail: 'mig21' } },

  mig21: { ch: 5, scene: 'field_day_mig21', t: T('Двайсет и първи', 'The Twenty-one'),
    x: T([
      'МиГ-21 не се качва, той те облича. Раменете ти опират в стените. Отпред виждаш малко, отзад почти нищо, а крилата са толкова къси, че се чудиш кой е решил, че стигат.',
      'После отпускаш спирачките на форсаж и спираш да се чудиш.',
      'Отлепя се на 370. При кацане идва с 300 и не иска да чуе за по-малко. Не прощава дърпане, не прощава мързел. „Който се научи да каца с този – казва бай Тодор, – може да кацне и с кухненска печка.“',
      'Днес е последният учебен бой. Отсреща, на осем километра, е Драганов.'
    ], [
      'You don’t climb into a MiG-21, it puts you on like a glove. Your shoulders touch both walls. You see little ahead and almost nothing behind, and the wings are so short that you wonder who decided they would do.',
      'Then you release the brakes in afterburner and stop wondering.',
      'It lifts off at 370. It comes in to land at 300 and won’t hear of less. It does not forgive a snatched stick, it does not forgive laziness. “Whoever learns to land this one,” says Bai Todor, “can land a kitchen stove.”',
      'Today is the last training dogfight. Eight kilometres away, facing you, is Draganov.'
    ]), a: { type: 'sim', id: 'bfm', ok: 'intruder', fail: 'intruder' } },

  intruder: { ch: 5, scene: 'sky_mig21', t: T('Третият', 'The third one'),
    x: T([
      'Прибирате се в двойка, когато го виждаш. Едно блясване на юг, високо, където няма кой да бъде. Бял инверсионен след, който завива на север.',
      '> Ти: Вая, {call}-ти. Въздушна цел, единична, височина над дванайсет. Наша ли е?',
      '> РП: {call}-ти… нямаме такава. Нямаме нищо там.',
      'Гориво имаш за девет минути. Базата е на шест. Драганов мълчи, и в мълчанието му чуваш, че решението е твое. Без оръжие си. С камера в оръдието си.'
    ], [
      'You are heading home as a pair when you see it. A glint to the south, high up, where nobody should be. A white contrail bending north.',
      '> You: Vaya, {call}. Air contact, single, above twelve thousand. Is it ours?',
      '> Tower: {call}… we have no such contact. We have nothing there.',
      'You have nine minutes of fuel. The base is six away. Draganov is silent, and in his silence you hear that the decision is yours. You have no weapons. You have a camera in your gun.'
    ]),
    c: [[T('Набираш три минути и го снимаш', 'Climb for three minutes and film it'), 'intruder_film', { add: { nerve: 2 }, set: { film: true } }], [T('Предаваш курс и височина и се прибираш', 'Pass its course and height, and go home'), 'intruder_report', { add: { draganov: 1, honor: 1 } }]] },
  intruder_film: { ch: 5, scene: 'sky_high', t: T('Филмът', 'The film'),
    x: T([
      'На дванайсет хиляди небето е почти черно. Чуждият самолет е тъмносин, с жълт шеврон в черен кръг, а под корема му има обектив колкото варел. Снима вашите летища едно след друго, спокойно, като турист.',
      'Държиш спусъка четири секунди. Пилотът те вижда, обръща глава и вдига ръка до шлема си. Козирува ти. После дава форсаж и го няма.',
      'Кацаш с мотор, който изсмуква последните литри по рулежката. Драганов не те наказва. Взема касетата и я носи лично в щаба. Седмица по-късно ти казват, че касетата е осветена. Капитан Лазаров много съжалява. Случва се.'
    ], [
      'At twelve thousand the sky is nearly black. The stranger is dark blue, with a yellow chevron in a black circle and, under its belly, a lens as big as a barrel. It is photographing your airfields one after another, calmly, like a tourist.',
      'You hold the trigger for four seconds. The pilot sees you, turns his head and raises a hand to his helmet. He salutes you. Then he lights his afterburner and is gone.',
      'You land with an engine sucking up its last litres on the taxiway. Draganov does not punish you. He takes the cassette and carries it to headquarters himself. A week later you are told that the film was fogged. Captain Lazarov is very sorry. These things happen.'
    ]), c: [[T('Към вечерта преди изпита', 'To the night before the exam'), 'exam_eve', { set: { fogged: true } }]] },
  intruder_report: { ch: 5, scene: 'field_dusk_mig21', t: T('Едно изречение в доклада', 'One sentence in the report'),
    x: T([
      'Предаваш курс, височина, скорост. Гледаш как следата се топи на север, докато стрелката на горивото върви към червеното.',
      'Кацаш с 180 литра. Драганов чака до крилото. „Добре направи. Самолет без гориво вижда много и не разказва нищо.“',
      'Доклада ви приема капитан Лазаров. Чете го внимателно, подчертава едно изречение и го слага в папка. Когато след месец питаш какво е станало, папката я няма. Лазаров вдига рамене. „Сигурно е било метеорологичен балон.“ Балоните не правят завои.'
    ], [
      'You pass its course, height and speed. You watch the trail melt away to the north while the fuel needle walks towards the red.',
      'You land with 180 litres. Draganov is waiting by the wing. “You did well. An aircraft without fuel sees a great deal and tells nobody.”',
      'Captain Lazarov receives your report. He reads it carefully, underlines one sentence and puts it in a folder. When you ask a month later what came of it, there is no folder. Lazarov shrugs. “It must have been a weather balloon.” Balloons do not make turns.'
    ]), c: [[T('Към вечерта преди изпита', 'To the night before the exam'), 'exam_eve', { set: { fogged: true } }]] },

  exam_eve: { ch: 6, scene: 'field_night', t: T('Асен', 'Asen'),
    x: T([
      'Драганов седи сам на края на полосата. Не те кани, но отмества термоса, за да има място.',
      '„Седемдесет и четвърта. Нощен полет, облаци до триста метра. Асен ми докладва, че авиохоризонтът му отказва. Аз бях водач. Казах му: дръж се за моите светлини. – Пие. – После аз завих, за да изляза на глисадата. Четирийсет градуса. Плавно. Само че не му казах, че завивам. Той видя светлините ми да се накланят и помисли, че пада той.“',
      'Дълго се чуват само щурците.',
      '„От тогава казвам всичко. Дори очевидното. Особено очевидното. – Обръща се към теб. – Утре ще те питат сто неща. Аз ще ти дам отговора само на едно. Говори с хората си.“'
    ], [
      'Draganov is sitting alone at the end of the runway. He doesn’t invite you, but he moves the thermos to make room.',
      '“Seventy-four. Night flight, cloud down to three hundred metres. Asen reported that his attitude indicator was failing. I was the leader. I told him: hold on to my lights.” He drinks. “Then I turned, to join the glide path. Forty degrees. Smoothly. Only I didn’t tell him I was turning. He saw my lights tilt and thought it was he who was falling.”',
      'For a long time there are only crickets.',
      '“Since then I say everything. Even the obvious. Especially the obvious.” He turns to you. “Tomorrow they’ll ask you a hundred things. I’ll give you the answer to just one. Talk to your people.”'
    ]), c: [[T('Към изпита', 'To the exam'), 'quiz_exam', { set: { asen: true }, add: { draganov: 1 } }]] },
  quiz_exam: { ch: 6, scene: 'field_morning', t: T('Държавен изпит', 'State examination'), x: T(['Дълга маса, зелено сукно, петима полковници. Прозорецът е отворен и отвън, както винаги, някой излита. Десет въпроса от всичко, на което са те учили.'], ['A long table, green baize, five colonels. The window is open and outside, as always, someone is taking off. Ten questions on everything you have been taught.']), a: { type: 'quiz', id: 'exam', ok: 'result', fail: 'result' } },
  result: { ch: 6, scene: 'field_day', t: T('Дипломата', 'The diploma'), x: T(['Председателят на комисията чете бавно и без никаква мимика. Това е последното нещо, което школата може да ти причини.'], ['The chairman of the board reads slowly and without expression. It is the last thing the school can do to you.']), a: { type: 'report', id: 'part1', ok: 'graduation', fail: 'fail' } },

  fail: { ch: 6, scene: 'field_dusk', t: T('Под чертата', 'Below the line'),
    x: T([
      '„Успехът не е достатъчен за изтребителна авиация.“ Изречението е късо. Пътят от зелената маса до вратата е дълъг.',
      'Драганов те настига на стълбите. „Слушай ме. Комисията разрешава поправителна сесия. Ще се явиш пак на това, което не стига, и ще го направиш, както трябва. Или…“ Гледа към полето, където бай Тодор се е качил на крилото на един самолет и бърше стъклото с яката си. „Или има и други начини да си част от това. Не са втора ръка. Само са други.“'
    ], [
      '“The result is not sufficient for fighter aviation.” The sentence is short. The way from the green table to the door is long.',
      'Draganov catches up with you on the stairs. “Listen. The board allows resits. You’ll sit again for whatever fell short, and you’ll do it properly. Or…” He looks towards the field, where Bai Todor is up on the wing of an aircraft, wiping the glass with his collar. “Or there are other ways to be part of this. They’re not second best. Only different.”'
    ]), a: { type: 'retake', id: 'part1', ok: 'result' },
    c: [[T('Отиваш при бай Тодор', 'Go to Bai Todor'), 'end_ground', {}], [T('Приемаш място в селскостопанската авиация', 'Take a post in agricultural aviation'), 'end_an2', {}]] },

  graduation: { ch: 6, scene: 'field_day_flypast', t: T('Пагони', 'Epaulettes'),
    x: T([
      'Четирийсет и един. Драганов е сгрешил с един човек и цял ден се преструва, че това го ядосва.',
      'Целувате знамето. Пагоните са толкова нови, че стоят на раменете ти като чужди. Когато самолетите минават над плаца, забелязваш, че никой от вас вече не вдига глава като пред чудо. Гледате строя. Третият изостава.',
      'Родителите ти стоят до оградата. Баща ти не казва нищо. Само поправя яката ти, която няма нужда от поправяне, и ръцете му се бавят малко повече, отколкото трябва.',
      'Бай Тодор ти връща кутията цигари с твоето име. Неотворена. „Пази я. Ще ми я дадеш пак след първия истински полет.“'
    ], [
      'Forty-one. Draganov was wrong by one man and spends the whole day pretending it annoys him.',
      'You kiss the colours. The epaulettes are so new that they sit on your shoulders as if they belonged to someone else. When the aircraft pass over the parade ground you notice that none of you looks up as if at a miracle any more. You check the formation. Number three is lagging.',
      'Your parents are standing by the fence. Your father says nothing. He only straightens your collar, which does not need straightening, and his hands take a little longer than they have to.',
      'Bai Todor gives you back the pack of cigarettes with your name on it. Unopened. “Keep it. You’ll give it to me again after your first real flight.”'
    ]), c: [[T('Към бала', 'To the ball'), 'ball', { add: { honor: 1 } }]] },
  ball: { ch: 6, scene: 'field_night_mig21', t: T('Последният танц', 'The last dance'),
    x: T([
      'Две години по-късно. Равнец, край Бургас. Полкът дава бал в столовата, оркестърът е от музикантския взвод и свири всичко като марш. Виктор пристига с МиГ-29, с които полкът се превъоръжава, и е почти човек. Киро танцува със стол, докато чака да се престраши.',
      'Ти говориш с поручик Елена Радева, щурман по насочването. Познаваш гласа ѝ от стотици полети, а я виждаш за втори път. „Странно – казва тя. – В слушалките си по-висок.“',
      'В 22:17 музиката спира по средата на такта. Дежурният стои на вратата с лист хартия и не знае на кого да го подаде.',
      'Калдерийски конвой е потопен на границата на териториалните води. Триста и дванайсет загинали. Калдерия обвинява България. Ултиматумът изтича призори.'
    ], [
      'Two years later. Ravnets, near Burgas. The regiment is giving a ball in the mess, the orchestra is the military band and it plays everything like a march. Viktor has arrived with the MiG-29s the regiment is converting to, and he is almost human. Kiro dances with a chair while he gathers his courage.',
      'You are talking to Lieutenant Elena Radeva, fighter controller. You know her voice from hundreds of flights, and this is the second time you have seen her. “Strange,” she says. “In the headset you’re taller.”',
      'At 22:17 the music stops in the middle of a bar. The duty officer is standing in the doorway with a sheet of paper, not knowing whom to give it to.',
      'A Calderian convoy has been sunk on the edge of territorial waters. Three hundred and twelve dead. Calderia blames Bulgaria. The ultimatum expires at dawn.'
    ]), a: { type: 'part2', id: 'part2', ok: 'alert' } }
}
