/* Part two: the war. Same format as part one. */
const T = (bg, en) => ({ bg, en })

export const PART2 = {
  alert: { ch: 7, scene: 'dawn_apron', t: T('Домикът', 'The alert hut'),
    x: T([
      'Готовност номер едно значи, че седиш в кабината, вързан, с включено захранване, и чакаш. Два часа. После те сменя друг и ти чакаш в домика. Войната, оказва се, е предимно чакане в неудобна поза.',
      'Ултиматумът изтече преди девет дни. Имаше речи. Имаше нощ, в която радарите видяха сто цели и нито една не беше истинска. Още никой не е стрелял по никого.',
      'На стълбата до борда ти стои бай Тодор. Излязъл е от пенсия с една чанта и никой не е посмял да го върне. „Борд {call}. Същият номер като твоя. Казах им, че е съвпадение.“',
      'Киро, в съседния самолет, ти показва с ръце, че му се ходи до тоалетна. Часът е 05:38.'
    ], [
      'Readiness one means that you sit in the cockpit, strapped in, power on, and wait. Two hours. Then someone relieves you and you wait in the hut. War, it turns out, is mostly waiting in an uncomfortable position.',
      'The ultimatum ran out nine days ago. There were speeches. There was a night when the radars saw a hundred targets and not one was real. Nobody has shot at anybody yet.',
      'Bai Todor is standing on the ladder by your cockpit. He has come out of retirement with one bag and nobody has dared send him back. “Number {call}. Same as yours. I told them it was a coincidence.”',
      'In the next aircraft Kiro is telling you with his hands that he needs the toilet. The time is 05:38.'
    ]), c: [[T('Проверяваш кислорода и маската', 'Check your oxygen and mask'), 'siren', { add: { nerve: 1 } }], [T('Питаш бай Тодор защо се върна', 'Ask Bai Todor why he came back'), 'todor_why', { add: { todor: 1 } }]] },
  todor_why: { ch: 7, scene: 'dawn_apron', t: T('Шейсет и една кутии', 'Sixty-one packs'),
    x: T(['Той мисли. Изтрива нещо несъществуващо от стъклото.', '„Имам едно сандъче. Знаеш го. Шейсет и една кутии с имена. Деветнайсет от тях няма на кого да ги върна. – Оглежда закопчалките ти една по една. – Омръзна ми да ги броя от къщи.“', 'И тогава червената лампа над домика светва.'], ['He thinks. He wipes something that isn’t there off the glass.', '“I’ve got a box. You know the one. Sixty-one packs with names on. Nineteen of them I have nobody to give back to.” He checks your buckles one by one. “I got tired of counting them from home.”', 'And then the red lamp above the hut comes on.']), c: [[T('Капакът се затваря', 'The canopy closes'), 'siren', {}]] },
  siren: { ch: 7, scene: 'dawn_apron', t: T('Въздух', 'Scramble'),
    x: T([
      '> РП: {call}-ти, въздух! Въздух!',
      'Стълбата я няма. Бай Тодор е вдигнал палец и вече тича назад. Двигателят хваща с вой, който усещаш в зъбите си.',
      '> Елена: {call}-ти, Янтар. Единична цел от изток, височина три и шест. Не отговаря на никоя честота. Осемнайсет минути до Бургас.',
      'Гласът ѝ е равен. Само на „Бургас“ спира за половин дъх. Майка ѝ живее там. Киро има отказ на хидравликата и остава на земята. Излиташ сам.'
    ], [
      '> Tower: {call}, scramble! Scramble!',
      'The ladder is gone. Bai Todor has raised a thumb and is already running back. The engine catches with a howl you feel in your teeth.',
      '> Elena: {call}, this is Yantar. Single contact from the east, altitude three point six. Not answering on any frequency. Eighteen minutes to Burgas.',
      'Her voice is level. Only at “Burgas” does it stop for half a breath. Her mother lives there. Kiro has a hydraulic failure and stays on the ground. You go alone.'
    ]), a: { type: 'sim', id: 'scramble', ok: 'decision', fail: 'decision_far', crash: 'crash_first' } },

  decision_far: { ch: 7, scene: 'sky_dawn', t: T('Отдалеч', 'From far off'),
    x: T(['Изтървал си момента. Целта е пресякла бреговата линия и сега я догонваш откъм сушата, с последното гориво, а под нея вече има покриви.', '> Елена: {call}-ти, от горе питат. Командният пункт иска решение. Какво виждаш?', 'Виждаш светла точка. Четири минути до центъра на града. Приближаваш, колкото можеш.'], ['You have missed the moment. The target has crossed the coastline and now you are chasing it from the land side on the last of your fuel, and there are roofs beneath it.', '> Elena: {call}, upstairs is asking. Command wants a decision. What do you see?', 'You see a point of light. Four minutes to the city centre. You close as much as you can.']), c: [[T('Още по-близо', 'Closer'), 'decision', { add: { nerve: -1 } }]] },
  decision: { ch: 7, scene: 'sky_airliner', t: T('Целта', 'The target'),
    x: T([
      'Голям е. Бял, доколкото утрото позволява да се каже. Прозорците му са тъмни, навигационните светлини не работят. По опашката има следа от сажди. Никакви опознавателни знаци, които да разчетеш.',
      '> Елена: {call}-ти… от горе казват, че миналата седмица техен бомбардировач е летял с транспондер на граждански. Имаш разрешение за огън. Повтарям, имаш разрешение. Решението е на пилота.',
      'Пръстът ти е върху предпазителя. Самолетът пред теб бавно, почти незабележимо, губи височина. Две минути до първите къщи.'
    ], [
      'It is large. White, as far as the dawn will let you say. Its windows are dark, its navigation lights are out. There is a smear of soot along the tail. No markings that you can make out.',
      '> Elena: {call}… they say that last week one of their bombers flew with a civil transponder. You are cleared to fire. I say again, you are cleared. The decision is the pilot’s.',
      'Your finger is on the safety. The aircraft ahead is slowly, almost imperceptibly, losing height. Two minutes to the first houses.'
    ]),
    c: [[T('Изравняваш се с кабината и светваш с фара', 'Draw level with the cockpit and flash your landing light'), 'escort', { add: { honor: 3, nerve: 1 }, set: { airliner: 'escort' } }], [T('Предупредителен откос пред носа', 'A warning burst across its nose'), 'warn', { add: { honor: 1 }, set: { airliner: 'warn' } }], [T('Откриваш огън на поражение', 'Open fire'), 'fire', { add: { honor: -6 } }]] },
  fire: { ch: 7, scene: 'sky_dawn', t: T('Кратък откос', 'A short burst'),
    x: T([
      'Половин секунда. Двайсет и осем снаряда. Дясното крило се сгъва бавно, като ръка, която маха.',
      'И тогава прозорците светват. Някой вътре е запалил аварийното осветление и в цяла редица жълти правоъгълници виждаш лица, долепени до стъклата.',
      '> Непознат глас, 121,5, със силни смущения: …Полет Калдер Еър две-едно-осем, пълен отказ на електрозахранването, моля… моля…',
      'Елена не казва нищо. Чуваш я как диша.'
    ], [
      'Half a second. Twenty-eight shells. The right wing folds slowly, like an arm waving.',
      'And then the windows light up. Somebody inside has switched on the emergency lighting, and in a whole row of yellow rectangles you see faces pressed to the glass.',
      '> Unknown voice, 121.5, heavy interference: …Calder Air two-one-eight, total electrical failure, please… please…',
      'Elena says nothing. You can hear her breathing.'
    ]), c: [[T('Нататък', 'Go on'), 'end_blackbox', {}]] },
  warn: { ch: 7, scene: 'sky_airliner', t: T('Пред носа', 'Across the nose'),
    x: T(['Трасиращите минават на петдесет метра пред кабината. Големият самолет трепва като ударено животно. И тогава, един по един, прозорците светват. Някой вътре е включил аварийното осветление. Виждаш лица.', '> Непознат глас, 121,5, със смущения: …Калдер Еър две-едно-осем, отказ на електрозахранването, сто и шест души на борда… не стреляйте… за бога, не стреляйте…', 'Пръстът ти изстива на спусъка. Обръщаш се, за да минеш от другата му страна, и чак сега виждаш, че под корема на пътническия самолет, залепени за сянката му, летят още два.'], ['The tracers pass fifty metres ahead of the cockpit. The big aircraft flinches like a struck animal. And then, one by one, the windows light up. Somebody inside has switched on the emergency lighting. You see faces.', '> Unknown voice, 121.5, interference: …Calder Air two-one-eight, electrical failure, one hundred and six on board… don’t shoot… for God’s sake don’t shoot…', 'Your finger goes cold on the trigger. You turn to pass on its other side, and only now do you see that beneath the airliner’s belly, glued to its shadow, two more aircraft are flying.']), c: [[T('Викаш Киро', 'Call Kiro'), 'shadow', {}]] },
  escort: { ch: 7, scene: 'sky_airliner', t: T('Двайсет метра', 'Twenty metres'),
    x: T(['Изравняваш се с кабината му на двайсет метра. Никой не те е учил на това. Фарът ти осветява двама мъже по ризи с навити ръкави. Командирът вдига към стъклото лист, на който с червило е написано: NO POWER. 106 SOULS.', '> Ти: Янтар, целта е граждански. Повтарям, граждански. Сто и шест души. Не стреляйте. Водя го към вас.', 'От другата страна мълчат, и после чуваш как Елена издишва девет дни наведнъж.', 'Командирът ти козирува. После лицето му се променя, сочи с пръст надолу, под собствения си корем. Поглеждаш. Залепени за сянката му, летят още два самолета.'], ['You draw level with the cockpit at twenty metres. Nobody ever taught you this. Your light picks out two men in shirtsleeves. The captain holds up to the glass a sheet on which someone has written in lipstick: NO POWER. 106 SOULS.', '> You: Yantar, the target is civilian. I say again, civilian. One hundred and six people. Do not shoot. I’m bringing it in.', 'Silence at the other end, and then you hear Elena let out nine days in a single breath.', 'The captain salutes you. Then his face changes, and he jabs a finger downwards, beneath his own belly. You look. Glued to his shadow, two more aircraft are flying.']), c: [[T('Викаш Киро', 'Call Kiro'), 'shadow', { add: { elena: 2 }, set: { airlinerSaved: true } }]] },
  shadow: { ch: 7, scene: 'sky_dawn', t: T('Сянката', 'The shadow'),
    x: T([
      'Два F-5, пясъчни на цвят, с жълтия шеврон. Летели са под пътническия самолет от самото начало, за да види радарът една цел вместо три. Ако го беше свалил, щяха да имат и война, и повод. Ако го беше пуснал, щяха да имат Бургас.',
      '> Киро: {call}-ти, излетях! С чуждия самолет, не питай! На четири километра зад теб съм!',
      'Двата F-5 се отлепят от сянката и завиват към теб. Няма вече решения. Има само азбука.'
    ], [
      'Two F-5s the colour of sand, with the yellow chevron. They have flown under the airliner from the very beginning so that radar would see one target instead of three. If you had shot it down they would have had both a war and a reason. If you had let it pass they would have had Burgas.',
      '> Kiro: {call}, I’m airborne! In somebody else’s aircraft, don’t ask! Four kilometres behind you!',
      'The two F-5s peel away from the shadow and turn towards you. No more decisions. Only the alphabet.'
    ]), a: { type: 'sim', id: 'ambush', ok: 'after_ambush', fail: 'after_ambush', crash: 'crash_first', save: { kiro: 'kiroOk' } } },
  crash_first: { ch: 7, scene: 'sea_canopy', t: T('Студена вода', 'Cold water'),
    x: T([
      'Не помниш да си дърпал ръчките. Помниш удара в гърба, после тишината, позната от Ан-2, и после морето, което е по-твърдо, отколкото изглежда.',
      'Два часа в спасителната лодка. Пръстите ти спират да са твои. Когато рибарската гемия излиза от мъглата, старецът на носа те гледа дълго. „Военен летец? – пита. – Внукът ми само за такива говори. Не му казвай колко е студено.“',
      'В болницата лекарят вдига снимката към светлината. „Две прешленни тела. Имате късмет. Може да летите пак. Може и да не можете. Зависи колко ще ме лъжете, че не боли.“ Прехванали са целта и без теб: Виктор я е довел, гражданска, със сто и шест души.'
    ], [
      'You don’t remember pulling the handles. You remember the blow in your back, then the silence you know from the An-2, and then the sea, which is harder than it looks.',
      'Two hours in the dinghy. Your fingers stop being yours. When a fishing boat comes out of the fog, the old man in the bow looks at you for a long time. “Air force pilot?” he asks. “My grandson talks of nothing else. Don’t tell him how cold it is.”',
      'In hospital the doctor holds the picture to the light. “Two vertebrae. You’re lucky. You may fly again. Or you may not. It depends how well you lie to me that it doesn’t hurt.” They intercepted the target without you: Viktor brought it in, civilian, a hundred and six on board.'
    ]),
    c: [[T('„Не боли, докторе.“', '“It doesn’t hurt, doctor.”'), 'after_ambush', { add: { nerve: 2 }, set: { spine: true, airlinerSaved: true, kiroOk: true } }], [T('Казваш истината', 'Tell the truth'), 'end_instructor', { add: { honor: 2 } }]] },
  after_ambush: { ch: 7, scene: 'dawn_apron', t: T('Първата кутия', 'The first pack'),
    x: T([
      'Полет 218 каца на чужда писта със сто и шест живи. Едно момиченце пита войника на стълбата дали тук раздават закуска. Снимката обикаля света и за три дни войната изглежда глупава на всички.',
      'После в Калдерия сменят министъра на отбраната. Новият се казва генерал Орд и не обича снимки.',
      'Даваш на бай Тодор кутията с твоето име. Той я слага в сандъчето и дълго не затваря капака. „Тази няма да я броя“ – казва. А Елена стои на прага на командния пункт с две кафета. Едното е за теб. Изстинало е, чакала е.'
    ], [
      'Flight 218 lands on a foreign runway with a hundred and six people alive. A little girl asks the soldier at the steps whether they serve breakfast here. The photograph goes round the world, and for three days the war looks foolish to everyone.',
      'Then Calderia changes its defence minister. The new one is called General Ord, and he does not like photographs.',
      'You give Bai Todor the pack with your name on it. He puts it in the box and does not close the lid for a long time. “I won’t count this one,” he says. And Elena is standing in the doorway of the command post with two coffees. One is for you. It has gone cold; she has been waiting.'
    ]), c: [[T('Пиеш студеното кафе', 'Drink the cold coffee'), 'raid', { add: { elena: 2 } }], [T('„После. Трябва да напиша доклада.“', '“Later. I have to write the report.”'), 'raid', { add: { nerve: 1, elena: -1 } }]] },

  raid: { ch: 7, scene: 'base_fire', t: T('05:12', '05:12'),
    x: T([
      'Първата бомба пада на пистата. Втората, на петдесет метра от домика. Знаели са точно кога се сменя дежурството. Знаели са кои укрития са пълни.',
      'Изскачаш навън в пушек, който има вкус на пари. Твоят самолет е цял, с работещ двигател: някой го е запалил. Рулежката до него е чиста, четиристотин метра повече от нищо, но по-малко, отколкото пише в книгите. Седемстотин и петдесет.',
      'Бай Тодор лежи под крилото на съседния и се опитва да откачи горящ резервоар с голи ръце. Кракът му е затиснат. „Излитай! – крещи. – Излитай, казах ти!“',
      'Чуваш ги как завиват за втори заход.'
    ], [
      'The first bomb hits the runway. The second lands fifty metres from the hut. They knew exactly when the alert crews changed over. They knew which shelters were full.',
      'You burst out into smoke that tastes of coins. Your aircraft is whole, its engine running: somebody has started it. The taxiway beside it is clear; it is better than nothing but shorter than the manual says. Seven hundred and fifty metres.',
      'Bai Todor is lying under the wing of the next one, trying to release a burning tank with his bare hands. His leg is trapped. “Take off!” he shouts. “Take off, I told you!”',
      'You can hear them turning for a second pass.'
    ]),
    c: [[T('Излиташ от рулежката', 'Take off from the taxiway'), 'raid_fly', { add: { nerve: 3 }, set: { raid: 'fly' } }], [T('Измъкваш бай Тодор', 'Drag Bai Todor out'), 'raid_todor', { add: { honor: 3, todor: 4 }, set: { raid: 'todor' } }]] },
  raid_fly: { ch: 7, scene: 'sky_low', t: T('Седемстотин и петдесет метра', 'Seven hundred and fifty metres'),
    x: T([
      'Форсаж. Рулежката е три пъти по-тясна от пистата. На шестстотния метър носът се вдига, на седемстотния колелата още търкалят, на седемстотин и петдесетия няма рулежка.',
      'Отлепяш. Косиш върховете на тръстиката с пламъка си. Единственият изстребител във въздуха си и те не са те очаквали: сваляш водача на второто звено, преди да е пуснал товара си. Другите изхвърлят бомбите в езерото и бягат.',
      'Спасил си половината полк. Когато кацаш в Балчик с червена лампа, ти казват за бай Тодор. Жив е. Левият му крак вече не е. Войник от кухнята го е измъкнал.'
    ], [
      'Afterburner. The taxiway is a third as wide as the runway. At six hundred metres the nose comes up, at seven hundred the wheels are still rolling, at seven hundred and fifty there is no taxiway.',
      'You lift. Your flame mows the tops of the reeds. You are the only fighter in the air and they did not expect you: you shoot down the leader of the second flight before he has dropped his load. The rest jettison their bombs in the lake and run.',
      'You have saved half the regiment. When you land at Balchik with a red lamp burning they tell you about Bai Todor. He’s alive. His left leg is gone. A soldier from the kitchen pulled him out.'
    ]), c: [[T('Отиваш в болницата', 'Go to the hospital'), 'brief', { set: { todorLeg: true } }]] },
  raid_todor: { ch: 7, scene: 'base_fire', t: T('Под крилото', 'Under the wing'),
    x: T([
      'Лост. Някакъв лост. Намираш дръжка на стълба и я пъхаш под балката. Кожата на дланите ти остава на метала. Бай Тодор ругае така, че дори горящият керосин изглежда смутен.',
      'Изваждаш го. Правите единайсет крачки. На дванайсетата крилото, под което лежеше, вече го няма, и вие двамата летите, без самолет, до насипа.',
      'Вторият заход поваля четири машини на земята. Твоята оцелява: взривната вълна я е обърнала с опашката към огъня. Командирът ти казва, че можеше да излетиш. „Можех“ – казваш. Той чака обяснение и не го получава.',
      'Бай Тодор, с двете си ръце в бинтове, ти се кара цяла вечер, че си изоставил техниката.'
    ], [
      'A lever. Any lever. You find a rung from a ladder and jam it under the beam. The skin of your palms stays on the metal. Bai Todor swears so hard that even the burning kerosene seems embarrassed.',
      'You get him out. The two of you take eleven steps. On the twelfth the wing he was lying under is no longer there, and you are both flying, without an aircraft, as far as the embankment.',
      'The second pass destroys four machines on the ground. Yours survives: the blast has swung its tail to the fire. The commander tells you that you could have taken off. “I could,” you say. He waits for an explanation and does not get one.',
      'Bai Todor, both hands in bandages, scolds you all evening for abandoning equipment.'
    ]), c: [[T('Към командния пункт', 'To the command post'), 'brief', {}]] },

  brief: { ch: 8, scene: 'night_apron', t: T('Остров Каста', 'The island of Casta'),
    x: T([
      'На стената е прожектирана снимка на залив, врязан в скалите като удар от нож. „Каста – казва полковник Рангелов. – Оттам излитат, оттам ни виждат и оттам, според Калдерия, е тръгнал конвоят, който ние сме потопили.“',
      '„Потопихме ли го?“ – пита Киро.',
      'Полковникът мълчи една секунда по-дълго от нужното. „Не. Но никой не ни вярва. Искам снимки на радара, на ракетните катери и на горивото. И искам да знам колко ракети има по рафтовете на тези катери.“',
      'Елена разгъва картата. Три пътя за влизане. Капитан Лазаров, преместен от школата в щаба на полка, записва избора в журнала.'
    ], [
      'Projected on the wall is a photograph of a bay cut into the rock like a knife wound. “Casta,” says Colonel Rangelov. “They take off from there, they see us from there, and it is from there, according to Calderia, that the convoy we sank set out.”',
      '“Did we sink it?” asks Kiro.',
      'The colonel is silent for a second longer than necessary. “No. But nobody believes us. I want photographs of the radar, the missile boats and the fuel. And I want to know how many missiles are on the racks of those boats.”',
      'Elena unrolls the map. There are three ways in. Captain Lazarov, transferred from the school to regimental headquarters, writes the choice in the log.'
    ]),
    c: [[T('През фиорда, под скалите', 'Up the fjord, beneath the cliffs'), 'recon', { set: { route: 'fjord' }, add: { nerve: 1 } }], [T('Ниско над водата от юг', 'Low over the water from the south'), 'recon', { set: { route: 'sea' } }], [T('Високо и бързо, над всичко', 'High and fast, over everything'), 'recon', { set: { route: 'high' }, add: { nerve: 2 } }]] },
  recon: { ch: 8, scene: 'sky_low', t: T('Без радио', 'Radio silence'),
    x: T(['Без ракети, за да си по-лек. С една камера и с Киро до крилото, докъдето му стига горивото. Преди да влезеш в кабината, бай Тодор е залепил нещо на таблото: лист от тетрадка. „НИСКО. ОЩЕ ПО-НИСКО.“', 'Водата е на осемдесет метра под теб и има цвят на оръжие.'], ['No missiles, to keep you light. One camera, and Kiro on your wing as far as his fuel will take him. Before you climbed in, Bai Todor stuck something to the panel, a page from an exercise book. “LOW. LOWER.”', 'The water is eighty metres below you and it is the colour of a weapon.']),
    a: { type: 'sim', id: 'recon', ok: 'ambushed', fail: 'ambushed_empty', crash: 'cell', save: { photos: 'photos' } } },
  ambushed_empty: { ch: 8, scene: 'sky_dawn', t: T('Един кадър', 'One frame'),
    x: T(['Връщаш се с един размазан кадър вместо с три. Мислиш как ще го кажеш на полковника, когато Киро вика в ефира, и всичко друго престава да има значение.'], ['You are going home with one blurred frame instead of three. You are thinking how to tell the colonel when Kiro shouts over the radio, and everything else stops mattering.']), c: [[T('Обръщаш глава', 'Turn your head'), 'ambushed', { set: { photosBad: true } }]] },
  ambushed: { ch: 8, scene: 'sky_mig21', t: T('Чакали са ви', 'They were waiting'),
    x: T([
      'Киро те чака на петдесет километра в морето, точно където е по план. И те го чакат. Четири Mirage, строени в кръг над празна точка, за която знаят само петима души на света.',
      '> Киро: Велев… четири са. Бях им в лист и половина преди да ги видя. Ударен съм. Дясното ми не слуша.',
      'Черният с белия номер едно се е отделил от групата и го следва отблизо, без да стреля. Не бърза. Имаш гориво за дома или за бой. Не и за двете. Нямаш ракети. В носа ти лежи касетата.'
    ], [
      'Kiro is waiting for you fifty kilometres out to sea, exactly where the plan says. And they are waiting for him. Four Mirages circling an empty point that only five people in the world know about.',
      '> Kiro: {name}… there are four of them. They had me before I even saw them. I’m hit. The right side isn’t answering.',
      'The dark one, with the white figure one, has left the group and is following him closely without firing. It is in no hurry. You have fuel for home or for a fight. Not for both. You have no missiles. The film is in your nose.'
    ]),
    c: [[T('Оставаш и минаваш между тях', 'Stay, and fly between them'), 'stay', { add: { honor: 3, kiro: 4, nerve: 1 }, set: { stayed: true } }], [T('Караш Киро да скочи до брега и носиш филма', 'Tell Kiro to eject near the shore and carry the film home'), 'home', { add: { honor: -1, kiro: -1 }, set: { stayed: false } }]] },
  stay: { ch: 8, scene: 'sky_dogfight', t: T('Между тях', 'Between them'),
    x: T([
      'Минаваш на трийсет метра пред черния. Ударната вълна го разтърсва и за миг виждаш козирката на шлема му, обърната към теб. Той вдига ръка. Същият жест. Дванайсет хиляди метра, филмът, който изгоря. Познавате се.',
      'Дава ти две минути. Не знаеш защо. Държи тримата си настрани, докато Киро се измъква към скалистия бряг на островчето, и чак тогава стреля. Точно, скъпо, по двигателя на Киро, не по кабината.',
      '> Киро: Скачам. Махни на брат ми!',
      'Купол. Бял. Отбелязваш мястото до минута и секунда. Кацаш в Балчик с двигател, спрял на рулежката. Филмът е цял. Киро е жив. И някой им беше казал къде ще ви чака.'
    ], [
      'You pass thirty metres in front of the dark one. The shock wave rattles him and for an instant you see the visor of his helmet, turned to you. He raises a hand. The same gesture. Twelve thousand metres, the film that burned. You know each other.',
      'He gives you two minutes. You don’t know why. He holds his three off while Kiro drags himself towards the rocky shore of the islet, and only then does he fire. Precisely, sparingly, into Kiro’s engine and not his cockpit.',
      '> Kiro: I’m jumping. Wave to my brother!',
      'A canopy. White. You mark the place to the minute and the second. You land at Balchik with an engine that dies on the taxiway. The film is whole. Kiro is alive. And somebody had told them where he would be waiting for you.'
    ]), c: [[T('Към тъмната стая', 'To the darkroom'), 'photos', { set: { karvelMet: true } }]] },
  home: { ch: 8, scene: 'sky_dogfight', t: T('Филмът', 'The film'),
    x: T([
      '> Ти: Киро, островчето е на два часа. Скачай над него. Чуваш ли? Скачай!',
      '> Киро: Чувам те. Носиш ли ги? Снимките?',
      '> Ти: Нося ги.',
      '> Киро: Тогава какво още правиш тук?',
      'Обръщаш. Не гледаш назад, защото знаеш, че ако погледнеш, ще останеш. Чуваш го да брои на глас, както броехте на вратата на Ан-2. На „три“ честотата свършва.',
      'Кацаш. Предаваш касетата. Пет дни никой не чува нищо от островчето. На шестия един оператор хваща слаб сигнал от аварийна станция „Комар“. Някой предава на морз, бавно и с грешки, една песен.'
    ], [
      '> You: Kiro, the islet is at your two o’clock. Jump over it. Do you hear me? Jump!',
      '> Kiro: I hear you. Have you got them? The pictures?',
      '> You: I’ve got them.',
      '> Kiro: Then what are you still doing here?',
      'You turn. You don’t look back, because you know that if you look you will stay. You hear him counting aloud, the way you counted at the door of the An-2. At “three” the frequency ends.',
      'You land. You hand over the cassette. For five days nobody hears anything from the islet. On the sixth an operator picks up a faint signal from a “Komar” survival radio. Someone is sending a song in Morse, slowly and with mistakes.'
    ]), c: [[T('Към тъмната стая', 'To the darkroom'), 'photos', {}]] },

  cell: { ch: 8, scene: 'cell', t: T('Стая без прозорец', 'A room without a window'),
    x: T([
      'Сламеник, лампа, кофа. Извадили са те от водата с кука за лодки. Третия ден вратата се отваря и влиза мъж с тъмносин летателен гащеризон. Носи две чаши чай. Слага едната пред теб и сяда на пода, срещу стената.',
      '„Майор Карвел – казва на бавен английски. – Дванайсет хиляди метра. Преди две години. Ти ме снима.“',
      'Мълчите. Чаят е с лимон.',
      '„Нашите искат да подпишеш, че ти си потопил конвоя. Аз не. На „Света Анна“ беше брат ми. Аз искам да знам кой.“ За пръв път те поглежда право в очите. „Летеше над залива ни. Какво видя?“'
    ], [
      'A straw mattress, a lamp, a bucket. They pulled you out of the water with a boat hook. On the third day the door opens and a man in a dark blue flying suit comes in. He is carrying two glasses of tea. He puts one in front of you and sits down on the floor against the wall.',
      '“Major Karvel,” he says in slow English. “Twelve thousand metres. Two years ago. You took my picture.”',
      'Neither of you speaks. The tea has lemon in it.',
      '“Our people want you to sign that you sank the convoy. I don’t. My brother was on the Santa Anna. I want to know who.” For the first time he looks you straight in the eye. “You flew over our bay. What did you see?”'
    ]),
    c: [[T('Казваш му: рафтовете на катерите са празни', 'Tell him: the racks on the boats are empty'), 'cell_talk', { add: { honor: 2 }, set: { karvelKnows: true, karvelMet: true } }], [T('Име, звание, номер', 'Name, rank, number'), 'cell_silent', { add: { nerve: 2 }, set: { karvelMet: true } }]] },
  cell_talk: { ch: 8, scene: 'cell', t: T('Празните рафтове', 'The empty racks'),
    x: T([
      '„Четири катера, шестнайсет контейнера. Седем са отворени, с нагар по капаците. Изстреляни. – Гледаш чая. – А ние не сме загубили нито един кораб, майоре. Нито един. Тогава по кого?“',
      'Лицето на Карвел не се променя. Само чашата в ръката му тихо се пука.',
      '„Имаше заповед да не излиза никой – казва след дълго време. – Подписана от Орд.“ Става. На вратата спира. „Нашите оставят ключовете за лодката на пристана. Навик, лош навик. Часовоят пуши в два и десет.“',
      'В два и десет часовоят пуши.'
    ], [
      '“Four boats, sixteen launchers. Seven are open, with burn marks on the covers. Fired.” You look at the tea. “And we haven’t lost a single ship, Major. Not one. So who were they fired at?”',
      'Karvel’s face does not change. Only the glass in his hand cracks quietly.',
      '“There was an order that nobody was to put to sea,” he says after a long time. “Signed by Ord.” He gets up. At the door he stops. “Our people leave the boat keys on the pier. A habit, a bad habit. The sentry smokes at ten past two.”',
      'At ten past two the sentry is smoking.'
    ]), c: [[T('Към лодката', 'To the boat'), 'escape', {}]] },
  cell_silent: { ch: 8, scene: 'cell', t: T('Име, звание, номер', 'Name, rank, number'),
    x: T(['„Разбирам – казва Карвел. – И аз бих направил така.“ Изпива си чая, оставя ти своя шал, защото през нощта е студено, и си тръгва.', 'На единайсетия ден ви водят към друг остров. Морето е лошо, катерът е стар, конвоят е от двама и единият го хваща морската болест. Правиш това, което би направил всеки, който е скачал от Ан-2. Броиш до три.'], ['“I understand,” says Karvel. “I would do the same.” He finishes his tea, leaves you his scarf because the nights are cold, and goes.', 'On the eleventh day they are taking you to another island. The sea is rough, the launch is old, there are two guards and one of them is seasick. You do what anyone would do who has jumped from an An-2. You count to three.']), c: [[T('В морето', 'Into the sea'), 'escape', { add: { nerve: 1 } }]] },
  escape: { ch: 8, scene: 'sea_canopy', t: T('Две утрини', 'Two mornings'),
    x: T([
      'На втората сутрин, когато вече говориш с чайките, над теб минава двойка МиГ-29. Водачът прави кръг, който не е по план, и друг, който не е по устав, и трети, докато хеликоптерът дойде.',
      '„Казах им, че съм видял мазно петно – обяснява Виктор на стоянката и ти подава яке. – Не съм видял нищо. Просто смятах теченията.“ Мълчи. „Две нощи.“',
      'Филма ти го няма. Но онова, което си видял, е в главата ти, и Елена вече седи срещу теб с лист и молив. „Отначало – казва. – Всичко. Дори очевидното.“ Киро е на онова островче. От него има сигнал.'
    ], [
      'On the second morning, when you are already talking to the gulls, a pair of MiG-29s passes overhead. The leader flies a circle that is not in the plan, then another that is not in regulations, then a third, until the helicopter comes.',
      '“I told them I’d seen an oil slick,” Viktor explains on the flight line, handing you a jacket. “I saw nothing. I just worked out the currents.” He is silent. “For two nights.”',
      'Your film is gone. But what you saw is in your head, and Elena is already sitting opposite you with paper and a pencil. “From the beginning,” she says. “Everything. Even the obvious.” Kiro is on that islet. There is a signal from him.'
    ]), c: [[T('Към схемите', 'To the sketches'), 'photos', { set: { photosBad: true, kiroOk: true, captured: true, viktorClear: true }, add: { viktor: 2, elena: 1 } }]] },

  photos: { ch: 8, scene: 'darkroom', t: T('Тъмната стая', 'The darkroom'),
    x: T([
      'Червена лампа. Образите изплуват от ваната като нещо, което си е спомнило, че съществува. Радар. Цистерни. Четири сиви катера.',
      'Елена слага лупата. „Преброй ги с мен.“ Седем от шестнайсетте ракетни контейнера са отворени. Обгорени. „Седем ракети са изстреляни. – Тя говори много тихо. – А ние от началото на войната не сме загубили нито един кораб. Нито лодка. Тогава по кого са стреляли?“',
      '„Те са потопили собствения си конвой“ – казваш бавно.',
      'Тя изгася лупата. „Има и друго. Знаеха кога се сменя дежурството. Знаеха къде ще чака Киро. На инструктажа бяхме петима: ти, аз, Киро, полковникът и Лазаров. А Виктор звъни всяка вечер от пощата в града. Не от базата. От града.“'
    ], [
      'A red lamp. The images surface in the bath like something that has remembered it exists. A radar. Tanks. Four grey boats.',
      'Elena lays down the magnifier. “Count them with me.” Seven of the sixteen missile launchers are open. Scorched. “Seven missiles have been fired.” She speaks very quietly. “And since the war began we haven’t lost a single ship. Not so much as a dinghy. So who did they fire at?”',
      '“They sank their own convoy,” you say slowly.',
      'She switches off the lamp on the magnifier. “There’s something else. They knew when the alert crews changed. They knew where Kiro would be waiting. There were five of us at the briefing: you, me, Kiro, the colonel and Lazarov. And every evening Viktor telephones from the post office in town. Not from the base. From town.”'
    ]),
    alt: [{ if: (s, f) => f.captured, x: T([
      'Филма го няма, затова рисуваш. Елена държи лампата, а ти държиш молива и затваряш очи. Радарът. Цистерните. Четирите сиви катера, един по един, както те учеше Лазаров: по едно нещо, което никога не лъже.',
      '„Капаците – казваш. – Седем бяха отворени. С нагар.“ Елена спира да пише. „Седем изстреляни ракети. А ние от началото на войната не сме загубили нито един кораб. Тогава по кого са стреляли?“',
      '„Те са потопили собствения си конвой.“',
      'Тя изгася лампата. „Има и друго. Знаеха кога се сменя дежурството. Знаеха къде ще чака Киро. На инструктажа бяхме петима: ти, аз, Киро, полковникът и Лазаров. А Виктор звъни всяка вечер от пощата в града. Не от базата. От града.“'
    ], [
      'The film is gone, so you draw. Elena holds the lamp, and you hold the pencil and close your eyes. The radar. The tanks. The four grey boats, one by one, the way Lazarov taught you: by the one thing that never lies.',
      '“The covers,” you say. “Seven were open. With burn marks.” Elena stops writing. “Seven missiles fired. And since the war began we haven’t lost a single ship. So who did they fire at?”',
      '“They sank their own convoy.”',
      'She switches off the lamp. “There’s something else. They knew when the alert crews changed. They knew where Kiro would be waiting. There were five of us at the briefing: you, me, Kiro, the colonel and Lazarov. And every evening Viktor telephones from the post office in town. Not from the base. From town.”'
    ]) }, { if: (s, f) => f.photosBad, x: T([
      'Червена лампа. Един-единствен кадър изплува от ваната, накриво и размазан. Четири сиви петна, които може да са катери. Елена слага лупата и дълго мълчи.',
      '„Има отворени контейнери. Пет, може би девет. Изстреляни са. – Изправя гръб. – А ние не сме загубили нито един кораб. Знам какво значи това. И ти знаеш. Но с тази снимка никой друг няма да го повярва.“',
      '„Те са потопили собствения си конвой“ – казваш. Изречението остава в стаята, без да може да излезе от нея.',
      '„Има и друго – казва тя. – Знаеха кога се сменя дежурството. Знаеха къде ще чака Киро. На инструктажа бяхме петима: ти, аз, Киро, полковникът и Лазаров. А Виктор звъни всяка вечер от пощата в града. Не от базата. От града.“'
    ], [
      'A red lamp. One single frame surfaces in the bath, crooked and blurred. Four grey smudges that may be boats. Elena lays down the magnifier and is silent for a long time.',
      '“There are open launchers. Five, perhaps nine. They’ve been fired.” She straightens her back. “And we haven’t lost a single ship. I know what that means. So do you. But with this picture nobody else will believe it.”',
      '“They sank their own convoy,” you say. The sentence stays in the room, with no way of leaving it.',
      '“There’s something else,” she says. “They knew when the alert crews changed. They knew where Kiro would be waiting. There were five of us at the briefing: you, me, Kiro, the colonel and Lazarov. And every evening Viktor telephones from the post office in town. Not from the base. From town.”'
    ]) }],
    c: [[T('Доказателствата са ясни. Докладваш за Виктор', 'The evidence is clear. Report Viktor'), 'jail', { add: { viktor: -5, honor: -2 }, set: { viktorJailed: true } }], [T('Чакаш Виктор пред пощата', 'Wait for Viktor outside the post office'), 'viktor_talk', { add: { viktor: 3, honor: 1 }, set: { viktorClear: true } }], [T('Предлагаш капан: пет версии на един план', 'Suggest a trap: five versions of one plan'), 'trap', { if: (s) => s.elena >= 2 || s.draganov >= 4, add: { elena: 1 }, set: { trap: true } }]] },
  jail: { ch: 8, scene: 'night_apron', t: T('Пагоните', 'The epaulettes'),
    x: T([
      'Двама от военното контраразузнаване го вземат от стоянката, още с шлем в ръка. Виктор не пита нищо. Гледа теб.',
      '„Знаеш ли – казва накрая, – когато беше за жицата, поне щях да съм виновен.“',
      'Лазаров оформя протокола лично. Чист, подреден, подписан във всички графи. Същата нощ бомбардират горивния склад, за който на инструктажа Виктор не е присъствал.',
      'Стоиш, гледаш огъня и броиш. Петима на инструктажа. Един в ареста. Полковникът. Киро, на скала насред морето. Елена. Ти. И човекът, който винаги благодари.'
    ], [
      'Two men from military counter-intelligence take him from the flight line, his helmet still in his hand. Viktor asks nothing. He looks at you.',
      '“You know,” he says at last, “when it was the wire, at least I would have been guilty.”',
      'Lazarov fills in the report himself. Clean, tidy, signed in every box. That same night they bomb the fuel store, at a briefing on which Viktor had not been present.',
      'You stand watching the fire and count. Five at the briefing. One under arrest. The colonel. Kiro, on a rock in the middle of the sea. Elena. You. And the man who always says thank you.'
    ]), c: [[T('Тръгваш към кабинета на Лазаров', 'Walk to Lazarov’s office'), 'lazarov', {}], [T('Мълчиш. Няма доказателства', 'Say nothing. There is no proof'), 'mig29', { add: { honor: -2 }, set: { leak: true } }]] },
  viktor_talk: { ch: 8, scene: 'field_night', t: T('Междуградски разговор', 'A long-distance call'),
    x: T([
      'Излиза от кабината в пощата с лице на човек, който е крещял шепнешком. Вижда те и за пръв път, откакто го познаваш, не знае какво да направи с ръцете си.',
      '„Баща ми – казва. – Генералът. От три седмици говори с хора от другата страна. Не с Орд, с тези, които искат да го махнат. Преговаря за примирие. Ако се разчуе, ще го разстрелят и двете армии. Аз съм му… пощенската кутия.“',
      '„Защо не ми каза?“ – „Защото един път ти каза, че шестиците са си мои. Не исках да разваля това.“',
      'Вървите мълчаливо. Преди портала той спира. „Планът на Киро. Аз не го знаех. Разбрах го от журнала, вечерта. Знаеш ли кой ми даде журнала да го подпиша, без да съм питал?“'
    ], [
      'He comes out of the booth at the post office with the face of a man who has been shouting in a whisper. He sees you, and for the first time since you have known him he doesn’t know what to do with his hands.',
      '“My father,” he says. “The general. For three weeks he’s been talking to people on the other side. Not Ord; the ones who want him gone. He’s negotiating a ceasefire. If it gets out both armies will shoot him. I’m his… letter box.”',
      '“Why didn’t you tell me?” “Because once you told me the marks were my own. I didn’t want to spoil that.”',
      'You walk in silence. Before the gate he stops. “Kiro’s plan. I didn’t know it. I found out from the log, that evening. Do you know who gave me the log to sign without my asking?”'
    ]), c: [[T('„Лазаров.“', '“Lazarov.”'), 'lazarov', { set: { peaceTalks: true } }]] },
  trap: { ch: 8, scene: 'night_apron', t: T('Пет версии', 'Five versions'),
    x: T([
      'Идеята е на Драганов, когато Елена му я разказва по телефона, а той я изслушва и казва само: „Кажете на всеки различно нещо. Дори очевидното.“',
      'Пет плана за един и същ несъществуващ полет. Пет часа. Пет точки в морето. Елена ги раздава с равния си глас.',
      'Призори радарът вижда четири Mirage да кръжат над празна вода, на координати, които е получил един-единствен човек. Елена сваля слушалките и ги оставя на масата много внимателно, все едно са от стъкло. „Капитан Лазаров“ – казва.'
    ], [
      'The idea becomes a plan when Elena explains it to Draganov by telephone, and he hears her out and says only: “Tell each of them something different. Even the obvious.”',
      'Five plans for one flight that does not exist. Five times. Five points in the sea. Elena hands them out in her level voice.',
      'At dawn the radar sees four Mirages circling over empty water, at coordinates that were given to one person only. Elena takes off her headset and puts it on the table very carefully, as if it were made of glass. “Captain Lazarov,” she says.'
    ]), c: [[T('Към кабинета му', 'To his office'), 'lazarov', { set: { viktorClear: true } }]] },
  lazarov: { ch: 8, scene: 'office', t: T('Чистата яка', 'The clean collar'),
    x: T([
      'Не бяга. Седи на бюрото си, а пред него има снимка на жена и две момичета на фона на залив, който познаваш. Каста.',
      '„Ожених се там, преди всичко това – казва Лазаров. – Когато затвориха границите, те останаха. После един човек ми донесе снимка. На пейката до училището им. Прясна.“ Гласът му е любезен както винаги. „Благодаря ви, че дойдохте вие, а не другите.“',
      '„Киро е на скала. Бай Тодор беше под горящо крило.“',
      '„Знам. Аз пиша списъците.“ Чак сега забелязваш, че яката му е накриво.'
    ], [
      'He doesn’t run. He is sitting at his desk, and in front of him is a photograph of a woman and two girls against a bay you recognise. Casta.',
      '“I married there, before all this,” says Lazarov. “When they closed the borders, they stayed. Then a man brought me a photograph. On the bench by their school. A recent one.” His voice is as polite as ever. “Thank you for coming yourself, and not the others.”',
      '“Kiro is on a rock. Bai Todor was under a burning wing.”',
      '“I know. I write the lists.” Only now do you notice that his collar is crooked.'
    ]),
    c: [[T('Предаваш го на контраразузнаването', 'Hand him over to counter-intelligence'), 'mig29', { set: { lazarov: 'arrested', viktorJailed: false, viktorClear: true }, add: { honor: 1 } }], [T('„Ще продължиш да им пишеш. Но каквото ти кажем ние.“', '“You’ll go on writing to them. But what we tell you.”'), 'double', { set: { lazarov: 'double', viktorJailed: false, viktorClear: true }, add: { nerve: 1 } }]] },
  double: { ch: 8, scene: 'office', t: T('Диктовка', 'Dictation'),
    x: T(['„А децата ми?“ – пита той.', 'Поглеждаш Елена. Тя поглежда към телефона. Виктор вече набира номер, който помни наизуст. „Баща ми познава хора от другата страна – казва. – Те искат нещо в замяна. Нека да е това.“', 'Лазаров взема молива. Ръката му трепери за пръв път. „Диктувайте“ – казва.'], ['“And my children?” he asks.', 'You look at Elena. She looks at the telephone. Viktor is already dialling a number he knows by heart. “My father knows people on the other side,” he says. “They want something in return. Let it be this.”', 'Lazarov picks up the pencil. For the first time his hand is shaking. “Dictate,” he says.']), c: [[T('Към новата машина', 'To the new machine'), 'mig29', { set: { double: true } }]] },

  mig29: { ch: 9, scene: 'hangar_mig29', t: T('Двайсет и деветият', 'The Twenty-nine'),
    x: T([
      'От дванайсет МиГ-21 са останали пет. Качват те на МиГ-29 след единайсет дни подготовка. В мирно време отнема година.',
      'Двигателите са два и не вият, а ръмжат. Самолетът прави това, което си помислиш, половин секунда преди да си го помислил. Обръщаш глава, прицелът на шлема свети на стъклото пред окото ти и ракетата обръща своята глава след твоята.',
      '„Не се влюбвай – казва инструкторът и сваля шлема. Драганов. Върнали са го на летателна работа. На петдесет и две. – Няма достатъчно летци. Пък и не мога да ви гледам от земята.“',
      'Същата вечер от островчето идва сигнал. Три букви на морз, после пак. К. И. Р. После само свистене.'
    ], [
      'Of twelve MiG-21s, five are left. They put you on the MiG-29 after eleven days’ conversion. In peacetime it takes a year.',
      'There are two engines, and they do not howl, they growl. The aircraft does what you think half a second before you have thought it. You turn your head, the helmet sight glows on the glass before your eye, and the missile turns its head after yours.',
      '“Don’t fall in love,” says the instructor, and takes off his helmet. Draganov. They have put him back on flying duty. At fifty-two. “There aren’t enough pilots. And I can’t bear watching you from the ground.”',
      'That same evening a signal comes from the islet. Three letters in Morse, then again. K. I. R. Then only a hiss.'
    ]),
    c: [[T('„Кога тръгваме?“', '“When do we leave?”'), 'rescue', { add: { kiro: 2 } }]] },
  rescue: { ch: 9, scene: 'sky_mig29', t: T('Вълнолом', 'Breakwater'),
    x: T([
      'Един Ми-17 с екипаж от доброволци. Записали са се единайсет души за три места. Ти и Драганов отгоре. Залез, защото здрачът скрива хеликоптери по-добре, отколкото скрива изтребители.',
      '> Ми-17: Ако ви кажа, че виждам огледалце, ще ми повярвате ли?',
      '> Драганов: Казвай всичко. Дори очевидното.',
      '> Ми-17: Тогава казвам. Жив е. И маха с двете ръце като вятърна мелница.',
      'На ръба на екрана светват две точки. Идват бързо.'
    ], [
      'One Mi-17 with a volunteer crew. Eleven men put their names down for three places. You and Draganov above. Sunset, because dusk hides helicopters better than it hides fighters.',
      '> Mi-17: If I told you I can see a signal mirror, would you believe me?',
      '> Draganov: Say everything. Even the obvious.',
      '> Mi-17: Then I’m saying it. He’s alive. And he’s waving both arms like a windmill.',
      'Two points light up at the edge of your screen. They are coming fast.'
    ]), a: { type: 'sim', id: 'rescue', ok: 'kiro_home', fail: 'kiro_lost', crash: 'kiro_eject', save: { heli: 'heliOk' } } },
  kiro_home: { ch: 9, scene: 'sky_dusk', t: T('Въжето', 'The line'),
    x: T([
      '> Киро: Кой е горе?',
      '> Ти: Познай.',
      '> Киро: Закъсня с шест дни. Свърших чайките.',
      'Смееш се в маската, докато стъклото ти се замъгли. После чуваш Драганов да вика нещо, което никога не е викал, твоя номер, без звание, без позивна. Ракетата идва отдолу, откъм катер, за който никой не е предупредил.',
      'Ударът е като врата, затворена от великан. Червени лампи. Левият двигател е мъртъв. Крилото свири през дупка, голяма колкото куфар.'
    ], [
      '> Kiro: Who’s up there?',
      '> You: Guess.',
      '> Kiro: You’re six days late. I’ve run out of gulls.',
      'You laugh into the mask until your glass fogs. Then you hear Draganov shouting something he has never shouted: your number, no rank, no callsign. The missile comes from below, from a boat nobody warned you about.',
      'The hit is like a door slammed by a giant. Red lamps. The left engine is dead. The wing whistles through a hole the size of a suitcase.'
    ]), c: [[T('Нататък', 'Go on'), 'crippled', { set: { kiroHome: true }, add: { kiro: 2 } }]] },
  kiro_lost: { ch: 9, scene: 'sky_dusk', t: T('Черен дим', 'Black smoke'),
    x: T([
      'Ми-17 пада бавно, както пада нещо, което не иска. Удря водата, преобръща се. Виждаш хора. Един, двама, трима. Четвъртият държи някого за яката.',
      '> Глас по аварийната: Четирима сме. Киро също. Имаме лодка. Не идвайте пак тази нощ. Не идвайте пак.',
      'Рибарите ги прибират след два дни. Киро е жив. Пилотът на хеликоптера, капитан Дамян Русев, не е. Черпенето, което обещаваше, го правите вие, всяка година, на една и съща дата.',
      'Но това е после. Сега нещо идва отдолу, откъм катера, и ударът е като затворена от великан врата. Левият двигател е мъртъв.'
    ], [
      'The Mi-17 falls slowly, the way a thing falls that does not want to. It hits the water and rolls over. You see people. One, two, three. The fourth is holding someone by the collar.',
      '> Voice on the emergency channel: Four of us. Kiro too. We’ve got a dinghy. Don’t come again tonight. Don’t come again.',
      'Fishermen pick them up two days later. Kiro is alive. The helicopter’s pilot, Captain Damyan Rusev, is not. The drinks he had promised you buy yourselves, every year, on the same date.',
      'But that is later. Now something comes from below, from the boat, and the hit is like a door slammed by a giant. The left engine is dead.'
    ]), c: [[T('Нататък', 'Go on'), 'crippled', { set: { kiroHome: true, rusev: true }, add: { nerve: -1 } }]] },
  kiro_eject: { ch: 9, scene: 'sea_canopy', t: T('К-36', 'K-36'),
    x: T([
      'Креслото те изхвърля в здрача с двайсет g. Висиш под купола и гледаш как самолетът ти, без теб, прави последен, почти красив завой и угасва в морето.',
      'И тогава, понеже войната понякога има чувство за хумор, Ми-17, дошъл за един, прибира двама.',
      '„Можеше просто да се обадиш“ – казва Киро от носилката. Мирише на риба и на дим. Държи те за ръкава през целия път и не го пуска дори когато заспива.'
    ], [
      'The seat throws you into the dusk at twenty g. You hang under the canopy and watch your aircraft, without you, fly one last, almost beautiful turn and go out in the sea.',
      'And then, because war sometimes has a sense of humour, the Mi-17 that came for one picks up two.',
      '“You could have just phoned,” says Kiro from the stretcher. He smells of fish and smoke. He holds you by the sleeve the whole way and does not let go even when he falls asleep.'
    ]), c: [[T('Към базата', 'To the base'), 'draganov_down', { set: { kiroHome: true, spine: true } }]] },
  crippled: { ch: 9, scene: 'sky_night_mig29', t: T('Един от два', 'One of two'),
    x: T([
      '> Драганов: До теб съм. Гледам ти дупката. Крилото държи. Горивото ти бяга.',
      '> Елена: {call}-ти, до Равнец са девет минути. Горивото ти е за осем. Имаш и вариант над морето, спасителите са вдигнати.',
      'МиГ-29 с един двигател се качва зле и слиза добре. Можеш да скочиш, ще те намерят, гърбът ти ще помни. А можеш и да върнеш на бай Тодор онова, което ти е дал назаем.'
    ], [
      '> Draganov: I’m beside you. I’m looking at your hole. The wing is holding. You’re losing fuel.',
      '> Elena: {call}, nine minutes to Ravnets. You have fuel for eight. There is the option over the sea; rescue is airborne.',
      'A MiG-29 on one engine climbs badly and descends well. You can jump; they will find you, and your back will remember. Or you can bring back to Bai Todor what he lent you.'
    ]),
    c: [[T('„Прибирам го.“', '“I’m bringing it home.”'), 'cripple_sim', { add: { nerve: 2, todor: 2 } }], [T('Катапултираш над спасителите', 'Eject above the rescue boats'), 'crippled_out', { set: { spine: true } }]] },
  crippled_out: { ch: 9, scene: 'sea_canopy', t: T('По правилата', 'By the rules'),
    x: T(['Направил си това, което пише в инструкцията, и инструкцията е права. Самолетите се строят, летците се отглеждат.', 'В лодката те чака одеяло и чаша, в която няма чай. Бай Тодор те посреща на кея и гледа зад теб, където няма нищо.', '„Един ми дължиш“ – казва. И чак тогава те прегръща.'], ['You did what the manual says, and the manual is right. Aircraft are built; pilots are raised.', 'In the boat there is a blanket and a mug that does not contain tea. Bai Todor meets you on the quay and looks behind you, where there is nothing.', '“You owe me one,” he says. And only then does he embrace you.']), c: [[T('Към базата', 'To the base'), 'draganov_down', {}]] },
  cripple_sim: { ch: 9, scene: 'sky_night_mig29', t: T('Светлините на Равнец', 'The lights of Ravnets'),
    x: T(['> Драганов: Ще летя до крилото ти до самата писта. Ще ти казвам всеки завой. Преди да го направя.', 'Пистата се появява като шепа разсипани копчета. Някой е запалил всичко, което свети: фарове на камиони, прожектори, факли. Целият полк стои отстрани с каквото има.'], ['> Draganov: I’ll fly on your wing all the way to the runway. I’ll tell you every turn. Before I make it.', 'The runway appears like a handful of spilled buttons. Somebody has lit everything that will burn: truck headlights, searchlights, torches. The whole regiment is standing alongside with whatever they have.']),
    a: { type: 'sim', id: 'cripple', ok: 'landed', fail: 'landed_hard', crash: 'landed_hard' } },
  landed: { ch: 9, scene: 'field_night_mig29', t: T('Подпис', 'Signature'),
    x: T(['Двигателят угасва на рулежката, от само себе си. Последният литър. Тишината е толкова голяма, че чуваш как изстива металът.', 'Бай Тодор обикаля самолета веднъж. Пъха ръка до рамото в дупката на крилото. Изважда я. Отваря журнала и ти подава молива.', '„Пиши. Върнат.“'], ['The engine goes out on the taxiway by itself. The last litre. The silence is so great that you can hear the metal cooling.', 'Bai Todor walks once round the aircraft. He puts his arm into the hole in the wing up to the shoulder. He takes it out. He opens the log and hands you the pencil.', '“Write. Returned.”']), c: [[T('Подписваш', 'Sign'), 'draganov_down', { set: { returned: true }, add: { todor: 3, honor: 1 } }]] },
  landed_hard: { ch: 9, scene: 'base_fire', t: T('Последните сто метра', 'The last hundred metres'),
    x: T(['Не достигнаха сто метра. Или десет километра в час. Или един двигател. Помниш гласа на Драганов: „Сега! Скачай сега!“ и ръцете ти, които за веднъж са по-бързи от главата.', 'Креслото К-36 спасява хора от нулева височина и нулева скорост. Пише го в инструкцията. Сега знаеш, че не лъже.', 'Лекарят гледа снимката на гърба ти и въздиша. „Можете да ходите. Можете дори да летите, ако ви питат вас. Мен ако питат, не.“'], ['It was a hundred metres short. Or ten kilometres an hour. Or one engine. You remember Draganov’s voice, “Now! Jump now!”, and your hands, for once faster than your head.', 'The K-36 seat saves people from zero height and zero speed. It says so in the manual. Now you know that it doesn’t lie.', 'The doctor looks at the picture of your back and sighs. “You can walk. You can even fly, if they ask you. If they ask me, no.”']), c: [[T('„Тогава нека питат мен.“', '“Then let them ask me.”'), 'draganov_down', { set: { spine: true }, add: { nerve: 1 } }], [T('Свалящ шлема', 'Take off the helmet'), 'end_instructor', { add: { honor: 1 } }]] },

  draganov_down: { ch: 9, scene: 'sky_dogfight', t: T('Асен, втори път', 'Asen, a second time'),
    x: T([
      'Двайсет и трети април. Облаци до триста метра. Връщате се с Драганов от бой над залива, в който никой не е спечелил. Вали.',
      '> Драганов: {call}-ти, авиохоризонтът ми отказа. И стъклото ми е в масло. Виждам само светлините ти.',
      'Чуваш как го казва. Спокойно, като на друг човек. И двамата знаете коя година е за него в този миг.',
      '> Драганов: Горивото ти свършва. Прибирай се. Това е заповед.'
    ], [
      'The twenty-third of April. Cloud down to three hundred metres. You and Draganov are coming back from a fight over the bay that nobody won. It is raining.',
      '> Draganov: {call}, my attitude indicator is gone. And there’s oil on my glass. All I can see is your lights.',
      'You hear how he says it. Calmly, as if about someone else. You both know what year it is for him at this moment.',
      '> Draganov: You’re running out of fuel. Go home. That’s an order.'
    ]),
    c: [[T('„Дръж се за светлините ми. Ще ти казвам всичко.“', '“Hold on to my lights. I’ll tell you everything.”'), 'shepherd', { if: (s, f) => !!f.asen, add: { draganov: 5, honor: 2 }, set: { draganovAlive: true } }], [T('Изпълняваш заповедта', 'Obey the order'), 'obey', { set: { draganovAlive: false } }]] },
  shepherd: { ch: 9, scene: 'field_night_mig29', t: T('Дори очевидното', 'Even the obvious'),
    x: T([
      '> Ти: Тъмно е. Вали. Аз съм от лявата ти страна, на петнайсет метра.',
      '> Ти: Сега ще завия надясно. Десет градуса. Още не съм почнал. Сега почвам.',
      '> Ти: Завивам. Ти си хоризонтален спрямо мен. Не падаш. Аз се накланям.',
      '> Ти: Спирам завоя. Прави сме.',
      'Единайсет минути. Казваш му всяко движение на ръката си. Казваш му, че червената ти лампа свети и че не ти пука. Казваш му, че пистата я има, преди да я има.',
      'Кацате на една дължина разстояние. Драганов дълго не отваря капака. Когато най-после слиза, гледа теб, но говори на друг. „Чу ли, Асене? – казва. – Така се прави.“'
    ], [
      '> You: It’s dark. It’s raining. I’m on your left side, at fifteen metres.',
      '> You: I am going to turn right. Ten degrees. I haven’t started yet. I’m starting now.',
      '> You: I’m turning. You are level with me. You’re not falling. It’s me that’s banking.',
      '> You: Stopping the turn. We’re straight.',
      'Eleven minutes. You tell him every movement of your hand. You tell him that your red lamp is on and that you don’t give a damn. You tell him the runway is there before it is there.',
      'You land one length apart. Draganov does not open his canopy for a long time. When he finally climbs down he looks at you, but speaks to someone else. “Did you hear, Asen?” he says. “That’s how it’s done.”'
    ]), c: [[T('Към последната нощ', 'To the last night'), 'eve', {}]] },
  obey: { ch: 9, scene: 'field_night_mig29', t: T('Заповед', 'An order'),
    x: T(['Изпълняваш я. Кацаш с празни резервоари и стоиш на дъжда, с глава, вдигната към облаците, и слушаш. Чува се един двигател. Чува се дълго. Обикаля, търси, връща се.', 'После не се чува.', 'Намират го на сутринта на три километра от пистата, в нива с рапица. Летял е хоризонтално. Липсвали са му четирийсет метра височина и един глас.', 'В чантата му има две дървени самолетчета на телчета. Едното е с твоето име, надраскано отдолу. От колко време, не знаеш.'], ['You obey it. You land with dry tanks and stand in the rain, head tilted to the clouds, listening. You can hear one engine. You hear it for a long time. It circles, searches, comes back.', 'Then you don’t hear it.', 'They find him in the morning three kilometres from the runway, in a field of rapeseed. He had been flying level. He was short of forty metres of height and one voice.', 'In his bag are two little wooden aircraft on wires. One has your name scratched underneath. For how long, you don’t know.']), c: [[T('Към последната нощ', 'To the last night'), 'eve', { add: { nerve: -1 } }]] },

  eve: { ch: 10, scene: 'field_night_mig29', t: T('Примирие от 06:00', 'Ceasefire at 06:00'),
    x: T([
      'Новината идва в полунощ. Генерал Станев и хората от другата страна са се разбрали. Примирие от 06:00 часа на девети май. Някой пуска радио. Никой не се смее още, страх ги е да не го изплашат.',
      'Не можеш да спиш. Елена също. Седите на бетона, облегнати на колелото, както някога стоеше един майор с цигара. „Какво ще правиш утре?“ – пита тя. Осъзнаваш, че от два месеца не си мислил, че има утре.',
      'В 05:31 тя вече е на пулта си и гласът ѝ е пак онзи, равният.',
      '> Елена: Всички, Янтар. Излитане от Каста. Три цели. Две тежки. Орд не е приел примирието. Идват към Бургас. Двайсет и девет минути до мира, четиринайсет до града.'
    ], [
      'The news comes at midnight. General Stanev and the people on the other side have reached an agreement. Ceasefire from 06:00 on the ninth of May. Somebody turns on a radio. Nobody laughs yet; they are afraid of scaring it away.',
      'You can’t sleep. Neither can Elena. You sit on the concrete, leaning on the wheel, the way a major with a cigarette once did. “What will you do tomorrow?” she asks. You realise that for two months you have not thought that there was a tomorrow.',
      'At 05:31 she is already at her console, and her voice is the level one again.',
      '> Elena: All stations, Yantar. Take-off from Casta. Three contacts. Two heavy. Ord has not accepted the ceasefire. They are heading for Burgas. Twenty-nine minutes to peace, fourteen to the city.'
    ]),
    c: [
      [T('Излитате с Виктор', 'Take off with Viktor'), 'duel', { if: (s, f) => !f.viktorJailed && s.viktor >= 1, set: { wing: true } }],
      [T('Излиташ сам', 'Take off alone'), 'duel', { set: { wing: false }, add: { nerve: 1 } }],
      [T('Излиташ с предпазител. Ще говориш с Карвел', 'Take off with weapons safe. You will talk to Karvel'), 'talk', { if: (s, f) => !!(f.karvelMet || f.film) && (f.photos >= 2 || f.karvelKnows || f.captured) }],
      [T('„Лазаров, пиши.“', '“Lazarov, write.”'), 'ghost', { if: (s, f) => !!f.double }]
    ] },
  ghost: { ch: 10, scene: 'dawn_apron', t: T('Последната диктовка', 'The last dictation'),
    x: T([
      'Предавателят на Лазаров е скрит в кутия за шевни принадлежности. Ръката му е спокойна.',
      '„ПИСТАТА В РАВНЕЦ ЧИСТА. ДВАНАЙСЕТ МИГ-29 ВЪВ ВЪЗДУХА ОТ 05:20. ЗНАЯТ МАРШРУТА.“ Има във въздуха един. Ти, на седем хиляди метра, с всички включени излъчватели, а Елена рисува на екраните им останалите единайсет от смущения и нахалство.',
      'Двата бомбардировача стигат до средата на морето. Летят още две минути, както летят хора, които си представят майките си. После първият завива. После вторият.',
      'Остава един. Тъмносин. Той не вярва на призраци.'
    ], [
      'Lazarov’s transmitter is hidden in a sewing box. His hand is steady.',
      '“RUNWAY AT RAVNETS CLEAR. TWELVE MIG-29 AIRBORNE SINCE 05:20. THEY KNOW THE ROUTE.” There is one airborne. You, at seven thousand metres with every emitter switched on, while Elena paints the other eleven on their screens out of jamming and cheek.',
      'The two bombers reach the middle of the sea. They fly on for another two minutes, the way people fly who are picturing their mothers. Then the first one turns. Then the second.',
      'One remains. Dark blue. He does not believe in ghosts.'
    ]), c: [[T('„Карвел, говори {call}-ти.“', '“Karvel, this is {call}.”'), 'talk', { set: { bombersGone: true } }]] },
  talk: { ch: 10, scene: 'sky_karvel', t: T('121,5', '121.5'),
    x: T([
      'Аварийната честота. Слушат я всички: кораби, пътнически самолети, радари от двете страни на морето. Точно затова.',
      '> Ти: Карвел. {call}-ти. Оръжието ми е на предпазител. Искам да се приближа.',
      '> Карвел: Имам те на екрана от четири минути. Знаеш ли колко хора биха стреляли на мое място?',
      '> Ти: Знам. Ти не си стрелял по кабината на Киро.',
      'Мълчание. После тъмносинята сянка пред теб намалява скоростта. Съвсем малко. Колкото да настигнеш.'
    ], [
      'The emergency frequency. Everyone listens to it: ships, airliners, the radars on both sides of the sea. That is exactly why.',
      '> You: Karvel. {call}. My weapons are safe. I want to come closer.',
      '> Karvel: I have had you on my screen for four minutes. Do you know how many people would have fired in my place?',
      '> You: I know. You didn’t fire at Kiro’s cockpit.',
      'Silence. Then the dark blue shadow ahead of you slows. Only a little. Enough for you to catch up.'
    ]), a: { type: 'sim', id: 'formation', ok: 'peace', fail: 'duel_late', crash: 'end_canopy' } },
  duel_late: { ch: 10, scene: 'sky_karvel', t: T('Твърде дълго', 'Too long'),
    x: T(['> Карвел: Говориш хубаво, {call}-ти. Но имам заповед и четири минути.', 'Той се завърта през крило. Предпазителят ти е още включен. Сваляш го.'], ['> Karvel: You talk well, {call}. But I have an order and four minutes.', 'He rolls away over one wing. Your safety is still on. You take it off.']), c: [[T('Към боя', 'To the fight'), 'duel', { set: { wing: false } }]] },
  duel: { ch: 10, scene: 'sky_karvel', t: T('Първи и мъртъв', 'The first and the dead'),
    x: T([
      'Слънцето излиза точно зад тях, както е излизало зад всеки, който е разбирал от занаята. Два тежки силуета и един малък, малко по-високо, малко по-напред.',
      'В таблото е пъхнато нещо. Едно дървено самолетче на телче, което не си слагал ти.',
      '„Енергията е пари – казва нечий глас в главата ти. – Височината е в банката. Говори с хората си.“',
      '> Ти: Янтар, {call}-ти. Виждам ги. Влизам в бой.'
    ], [
      'The sun is rising exactly behind them, as it has risen behind everyone who knew the trade. Two heavy silhouettes and one small one, a little higher, a little ahead.',
      'Something has been tucked into your panel. A little wooden aircraft on a wire that you did not put there.',
      '“Energy is money,” says somebody’s voice in your head. “Altitude is in the bank. Talk to your people.”',
      '> You: Yantar, {call}. I see them. Engaging.'
    ]), a: { type: 'sim', id: 'duel', ok: 'won', fail: 'bombers_through', crash: 'end_canopy', save: { karvel: 'karvelDead' } } },
  won: { ch: 10, scene: 'sky_dawn', t: T('05:58', '05:58'),
    x: T(['Няма нищо пред теб. Небето е толкова празно, че изглежда измито. Под теб морето е затворило, без да остави следа.', '> Елена: {call}-ти… екранът е чист. Чуваш ли ме? Чист е.', 'Ръцете ти започват да треперят чак сега. Оставяш ги. Две минути по-късно, без никакъв звук, без никой да е виждал как става, войната свършва.'], ['There is nothing in front of you. The sky is so empty that it looks washed. Beneath you the sea has closed without leaving a mark.', '> Elena: {call}… the screen is clear. Can you hear me? It’s clear.', 'Your hands begin to shake only now. You let them. Two minutes later, without a sound, without anybody seeing it happen, the war ends.']), c: [[T('Вземаш курс към дома', 'Set course for home'), 'home_route', {}]] },
  home_route: { ch: 10, scene: 'sky_dawn', t: T('Курс 280', 'Heading 280'), x: T(['Брегът се подава от мъглата, после градът, после полето с двете успоредни черти.', '> Ти: Вая, {call}-ти. На права. Разрешете кацане.'], ['The coast comes out of the mist, then the city, then the field with its two parallel lines.', '> You: Vaya, {call}. On final. Request landing.']),
    a: { type: 'route', cases: [{ if: (s, f) => !f.draganovAlive || f.rusev, to: 'end_chair' }, { to: 'end_ace' }] } },
  bombers_through: { ch: 10, scene: 'sky_dawn', t: T('Единайсет секунди', 'Eleven seconds'),
    x: T([
      'Единият е свален или повреден. Другият минава над брега с отворени люкове. Оръдието ти щрака на сухо. Ракети няма. Градът се буди: виждаш лампи в кухни.',
      '> Елена: {call}-ти… минава покрай пристанището… – Гласът ѝ за пръв път не е равен. – Направи нещо. Моля те.',
      'Остава ти едно оръжие. Тежи четиринайсет тона и ти седиш в него. Единайсет секунди.'
    ], [
      'One is down or damaged. The other crosses the coast with its bay doors open. Your gun clicks dry. There are no missiles. The city is waking: you can see lamps in kitchens.',
      '> Elena: {call}… it’s passing the harbour…” Her voice, for the first time, is not level. “Do something. Please.”',
      'You have one weapon left. It weighs fourteen tonnes and you are sitting in it. Eleven seconds.'
    ]),
    c: [[T('Удряш с крило опашката му', 'Strike its tail with your wing'), 'end_last', { add: { honor: 5 } }], [T('Минаваш пред носа му с пусната ударна вълна', 'Cut across its nose and hit it with your shock wave'), 'shock', { if: (s) => s.nerve >= 7 }], [T('Гледаш. Няма какво повече да се направи', 'Watch. There is nothing more to be done'), 'end_city', { add: { honor: -2 } }]] },
  shock: { ch: 10, scene: 'sky_dogfight', t: T('Между тях, втори път', 'Between them, a second time'),
    x: T(['Правил си го веднъж. На трийсет метра пред кабина. Сега е на девет.', 'Свръхзвуковата вълна го удря като длан на великан. Стъклата му се пръсват навътре. Самолетът се изправя на опашка, повисява и пада в залива, с пълен товар, на двеста метра от вълнолома. Вълната изхвърля лодки на кея.', 'Никой не загива в Бургас тази сутрин. Всички прозорци до морската градина са счупени. Години по-късно хората още пазят по едно стъкълце.'], ['You have done it once. Thirty metres in front of a cockpit. This time it is nine.', 'The supersonic wave hits it like a giant’s palm. Its windows burst inwards. The aircraft stands on its tail, hangs and falls into the bay, fully loaded, two hundred metres from the breakwater. The wave throws boats onto the quay.', 'Nobody dies in Burgas that morning. Every window as far as the Sea Garden is broken. Years later people still keep a sliver of the glass.']), c: [[T('Вземаш курс към дома', 'Set course for home'), 'home_route', {}]] },
  peace: { ch: 10, scene: 'sky_karvel', t: T('Крило до крило', 'Wing to wing'),
    x: T([
      '„Брат ми – казва Карвел по честота, която слуша половината свят – е бил на осемнайсет. Орд, чуваш ли ме? Осемнайсет.“',
      'Никой не отговаря. После, един след друг, на 121,5 се обаждат гласове. Капитан на танкер. Диспечер в чужда страна. Пилот на полет 218, същият, с червилото. „Аз познавам този човек – казва той. – {call}-ти. Той не лъже.“',
      '> Карвел: Връщам се у дома, {call}-ти. Имам да говоря с един генерал. – Пауза. – Как ти казваше твоят учител? Да говориш с хората си?',
      'Тъмносиният самолет се накланя, показва ти корема си, което никой летец не прави пред враг, и изчезва в слънцето. Часът е 05:52.'
    ], [
      '“My brother,” says Karvel, on a frequency that half the world is listening to, “was eighteen. Ord, can you hear me? Eighteen.”',
      'Nobody answers. Then, one after another, voices come up on 121.5. The master of a tanker. A controller in another country. The captain of flight 218, the same one, with the lipstick. “I know this man,” he says. “{call}. He doesn’t lie.”',
      '> Karvel: I am going home, {call}. I have to speak to a general.” A pause. “What was it your teacher used to say? Talk to your people?',
      'The dark blue aircraft banks and shows you its belly, which no pilot does before an enemy, and vanishes into the sun. The time is 05:52.'
    ]), c: [[T('Вземаш курс към дома', 'Set course for home'), 'end_cleared', {}]] }
}

/** kind: 'light' | 'bitter' | 'dark' | 'turn' — decides the seal and whether the epilogue follows. */
export const ENDINGS = {
  end_cleared: { kind: 'light', scene: 'field_dawn_mig29', epi: true, t: T('Разрешавам', 'Cleared to land'),
    x: T(['> Ти: Вая, {call}-ти. На права. Разрешете кацане.', 'Мълчание. После в ефира не е дежурният, а Елена. Не бива да е там. Чуваш как зад нея някой вика, някой пее и някой се опитва да я изтласка от микрофона.', '> Елена: {call}-ти. Вятър тих. Пистата е твоя. – Гласът ѝ не е равен. Никога вече няма да бъде равен. – Разрешавам.', 'На стоянката бай Тодор вече държи молива.'], ['> You: Vaya, {call}. On final. Request landing.', 'Silence. Then the voice on the air is not the duty officer but Elena. She shouldn’t be there. Behind her someone is shouting, someone is singing and someone is trying to push her off the microphone.', '> Elena: {call}. Wind calm. The runway is yours. (Her voice is not level. It will never be level again.) Cleared to land.', 'On the flight line Bai Todor is already holding the pencil.']) },
  end_ace: { kind: 'light', scene: 'field_dawn_mig29', epi: true, t: T('Асът', 'The ace'),
    x: T(['Кацаш в 06:09, девет минути след войната. Целият полк е на пистата. Вдигат те на ръце, преди да си слязъл от стълбата.', 'Ще напишат за теб във вестниците. Ще нарисуват звездички под кабината ти. Ще ти дават думата на тържества и всеки път, когато станеш, ще виждаш мъж в тъмносин гащеризон, който ти козирува на дванайсет хиляди метра.', 'Драганов те чака последен. Не те поздравява. „Как беше?“ – пита. „Беше добър“ – казваш. Той кима. Това е единственият разговор за войната, който имаш нужда да проведеш.'], ['You land at 06:09, nine minutes after the war. The whole regiment is on the runway. They lift you onto their shoulders before you are off the ladder.', 'They will write about you in the papers. They will paint little stars beneath your cockpit. They will ask you to speak at ceremonies, and every time you stand up you will see a man in a dark blue flying suit saluting you at twelve thousand metres.', 'Draganov waits until last. He doesn’t congratulate you. “How was he?” he asks. “He was good,” you say. He nods. It is the only conversation about the war you ever need to have.']) },
  end_chair: { kind: 'bitter', scene: 'field_dusk_mig21', epi: true, t: T('Празният стол', 'The empty chair'),
    x: T(['Войната свърши и вие я спечелихте, доколкото това нещо се печели.', 'В столовата слагат маса за всички. Един стол стои празен. Никой не го е нагласил, просто никой не сяда там. Чинията пред него е пълна, чашата също.', 'Киро, който не може да мълчи повече от минута, мълчи цяла вечер. После става, вдига чашата си към празния стол и казва само: „Чува.“', 'Отвън минава двойка на учебен полет. Третият го няма. Мястото му в строя е оставено.'], ['The war is over and you have won it, in so far as such a thing is ever won.', 'In the mess they lay a table for everyone. One chair stands empty. Nobody arranged it; it is just that nobody sits there. The plate in front of it is full, and so is the glass.', 'Kiro, who cannot keep quiet for more than a minute, is quiet all evening. Then he gets up, raises his glass to the empty chair and says only: “Listens.”', 'Outside, a training flight passes over. The third aircraft is missing. Its place in the formation has been kept.']) },
  end_canopy: { kind: 'bitter', scene: 'sea_canopy', epi: true, t: T('Белият купол', 'The white canopy'),
    x: T(['Креслото. Тишината. Морето отдолу, розово от изгрева. Висиш и гледаш как там, където беше ти, вече е Виктор, а след него още двама, а след тях целият полк, вдигнат с каквото има.', 'Не успяваш да видиш края. Чуваш го. Часът на ръката ти показва 06:00 и двигателите над теб сменят тона си, един по един, все едно някой е издишал.', 'Гемията те вади в седем. На борда има закуска. „Свърши ли?“ – питаш стареца. Той ти подава хляб. „От един час – казва. – Яж.“'], ['The seat. The silence. The sea below, pink with sunrise. You hang there and watch as, where you had been, there is now Viktor, and after him two more, and after them the whole regiment, airborne in whatever will fly.', 'You don’t manage to see the end. You hear it. The watch on your wrist says 06:00 and the engines above you change their note, one by one, as if somebody had breathed out.', 'The fishing boat pulls you in at seven. There is breakfast on board. “Is it over?” you ask the old man. He hands you some bread. “For an hour now,” he says. “Eat.”']) },
  end_last: { kind: 'dark', scene: 'sky_dawn', epi: true, legacy: true, t: T('Последният ред', 'The last line'),
    x: T(['Избираш лявото крило. Дясното още ти трябва, за да го завъртиш към водата, далеч от лампите в кухните.', '> Ти: Янтар, {call}-ти. Казвам всичко. Завивам наляво. Още не съм почнал. – Усмихваш се. – Сега почвам.', 'Градът се събужда от гръм в ясно небе. Прозорците дрънчат. Хората излизат по балконите и виждат два бели кръга, които бавно се разтварят над залива.', 'В летателната ти книжка последният ред е започнат. Дата и дума: „Излитане“. Бай Тодор не дава на никого да го довърши.'], ['You choose the left wing. You still need the right one, to swing the thing towards the water, away from the lamps in the kitchens.', '> You: Yantar, {call}. I’m telling you everything. I’m going to turn left. I haven’t started yet. (You smile.) I’m starting now.', 'The city is woken by thunder in a clear sky. The windows rattle. People come out on their balconies and see two white rings slowly opening above the bay.', 'In your logbook the last line has been begun. A date and a word: “Take-off”. Bai Todor will not let anyone finish it.']) },
  end_city: { kind: 'dark', scene: 'base_fire', t: T('Девети май', 'The ninth of May'),
    x: T(['Осем бомби. Пристанището, гарата, една улица с липи. Петнайсет минути след това войната свършва.', 'Никога няма да ти кажат, че можеше да направиш повече. Ще ти кажат обратното, и ще са искрени. Комисията пише: „Изчерпал всички възможности.“', 'Всяка година на девети май вървиш по улицата с липите. Засадили са нови. Броиш ги. Знаеш колко са, но ги броиш.'], ['Eight bombs. The harbour, the railway station, a street of lime trees. Fifteen minutes later the war is over.', 'Nobody will ever tell you that you could have done more. They will tell you the opposite, and mean it. The board writes: “Exhausted all possibilities.”', 'Every year on the ninth of May you walk down the street of lime trees. They have planted new ones. You count them. You know how many there are, but you count them.']) },
  end_blackbox: { kind: 'dark', scene: 'office', t: T('Черната кутия', 'The black box'),
    x: T(['Вадят я от морето след осем дни. Оранжева е. Винаги са оранжеви, само я наричат черна.', 'Трибуналът те оправдава. Имал си разрешение. Решението е било на пилота, но разрешението е било писмено. Калдерия вече има своя повод и войната, която можеше да не започне, започва същия следобед.', 'На записа, три секунди преди края, командирът на полет 218 казва на екипажа си: „Спокойно. Виждам изтребител. Дошъл е да ни помогне.“', 'Повече не сядаш в кабина. Никой не ти го забранява.'], ['They bring it up from the sea after eight days. It is orange. They are always orange; it is only the name that is black.', 'The tribunal acquits you. You had clearance. The decision was the pilot’s, but the clearance was in writing. Calderia now has its reason, and the war that might not have begun begins that same afternoon.', 'On the recording, three seconds before the end, the captain of flight 218 tells his crew: “Easy. I can see a fighter. He’s come to help us.”', 'You never sit in a cockpit again. Nobody forbids it.']) },
  end_instructor: { kind: 'turn', scene: 'field_day_l39', epi: true, t: T('Задната кабина', 'The back seat'),
    x: T(['Връщаш се в Каменец. Същият самолет, двайсет и шести, на същата стоянка. Сега сядаш отзад.', 'Първият ти курсант стиска ръчката така, сякаш иска да я удуши. „Не с ръка – казваш му. – С два пръста.“ Чуваш гласа си и той не е съвсем твой.', 'След четирийсет и един полета разкопчаваш коланите, без да спираш двигателя, слизаш и тръгваш по тревата. Не се обръщаш. Мъчно ти е колко трудно е да не се обърнеш.', 'Чуваш го как излита. Брои на глас. После запява, фалшиво и с пълно гърло.'], ['You go back to Kamenets. The same aircraft, number twenty-six, on the same stand. Now you sit in the back.', 'Your first cadet grips the stick as if he wants to strangle it. “Not with your hand,” you tell him. “With two fingers.” You hear your own voice, and it isn’t entirely yours.', 'After forty-one flights you unbuckle without stopping the engine, climb down and walk off across the grass. You don’t turn round. It hurts how hard it is not to turn round.', 'You hear him take off. He is counting aloud. Then he starts to sing, off key and at the top of his voice.']) },
  end_ground: { kind: 'turn', scene: 'field_morning_mig21', epi: true, t: T('Самолетът е мой', 'The aircraft is mine'),
    x: T(['„Дръж“ – казва бай Тодор и ти подава ключ седемнайсет. Това е цялата церемония.', 'Учиш се да чуваш лагер, който ще откаже след десет часа. Учиш се да познаваш летец по това как слиза от стълбата. Когато войната идва, твоите машини излитат единайсет пъти на ден и нито една не се връща заради техника.', 'Една сутрин Киро ти носи кутия цигари с името ти, написано с молив. „За после“ – казва. Качваш се на стълбата, проверяваш закопчалките му една по една и потупваш борда.', '„Чуй сега – казваш му. – Самолетът е мой. Давам ти го на заем.“'], ['“Hold this,” says Bai Todor, and hands you a seventeen spanner. That is the whole ceremony.', 'You learn to hear a bearing that will fail in ten hours’ time. You learn to know a pilot by the way he comes down the ladder. When the war comes, your machines take off eleven times a day and not one turns back because of its engineering.', 'One morning Kiro brings you a pack of cigarettes with your name on it in pencil. “For later,” he says. You climb the ladder, check his buckles one by one and pat the side.', '“Now listen,” you tell him. “The aircraft is mine. I’m lending it to you.”']) },
  end_an2: { kind: 'turn', scene: 'sky_an2', epi: true, t: T('Три метра над слънчогледа', 'Three metres above the sunflowers'),
    x: T(['Ан-2 каца на всяко място, на което може да легне крава. Летиш на три метра над слънчогледи, в пет сутринта, с отворен прозорец, и мирише на роса и на моторно масло.', 'Няма форсаж. Няма звездички под кабината. Има баба, която всяка пролет ти оставя до пистата щайга череши, и деца, които тичат под крилото ти и вярват, че ако махнат достатъчно силно, ще помахаш и ти.', 'Махаш. Винаги махаш.', 'Един ден над полето минава двойка МиГ-29 и водачът се отклонява, намалява, колкото може, и люлее криле. Киро. Настигнал те е, за да ти каже, че ти завижда.'], ['An An-2 will land anywhere a cow can lie down. You fly three metres above the sunflowers at five in the morning with the window open, and it smells of dew and engine oil.', 'There is no afterburner. There are no little stars under the cockpit. There is a grandmother who every spring leaves you a crate of cherries by the strip, and there are children who run beneath your wing and believe that if they wave hard enough you will wave back.', 'You wave. You always wave.', 'One day a pair of MiG-29s passes over the field, and the leader breaks away, slows as much as he can and rocks his wings. Kiro. He has caught up with you to tell you that he envies you.']) }
}

export const EPILOGUE = {
  scene: 'epilogue', t: T('Епилог. Много години по-късно', 'Epilogue. Many years later'),
  x: T([
    'Намираш я на горния рафт, зад зимните одеяла. Летателна книжка с изтъркан гръб.',
    '„Това твоята ли е?“ – пита детето ти от вратата. Вече не е дете. Не си забелязал кога е станало това.',
    'Сядате на пода. Прелиствате. Дата, машина, упражнение, време във въздуха. „А тук?“ – пита. – „Тук се уплаших.“ – „А тук?“ – „Тук пях.“ Чете дълго. Никога не си разказвал толкова много и никога не са те слушали така.',
    'На първата страница, с мастило, избледняло до кафяво, пише: „Когато се прибереш, запиши.“',
    '„Последният ред не е довършен – казва детето ти. – Пише само „Излитане“.“',
    'Подава ти химикалка. Навън, високо, някой чертае бяла линия през небето. И двамата вдигате глави.',
    'Пишеш: „Кацане. У дома.“'
  ], [
    'You find it on the top shelf, behind the winter blankets. A logbook with a worn spine.',
    '“Is this yours?” your child asks from the doorway. No longer a child. You didn’t notice when that happened.',
    'You sit down on the floor. You turn the pages. Date, machine, exercise, time in the air. “And here?” “Here I was frightened.” “And here?” “Here I was singing.” The reading takes a long time. You have never told so much, and nobody has ever listened to you like this.',
    'On the first page, in ink faded to brown, it says: “When you get home, write it down.”',
    '“The last line isn’t finished,” says your child. “It just says ‘Take-off’.”',
    'You are handed a pen. Outside, high up, someone is drawing a white line across the sky. You both look up.',
    'You write: “Landing. Home.”'
  ]),
  legacyX: T([
    'Детето ти я намира на горния рафт, зад зимните одеяла. Летателна книжка с изтъркан гръб. Вече не е дете.',
    'Сяда на пода и чете. Дата, машина, упражнение, време във въздуха. На първата страница, с мастило, избледняло до кафяво, пише: „Когато се прибереш, запиши.“ Последният ред е започнат. Само дата и „Излитане“.',
    'До него сяда един едър човек с посивяла коса и усмивка, която не е помръднала от четирийсет години. „Баща ти – казва Киро – пееше ужасно. Аз го научих.“ И разказва. Цяла вечер.',
    'Навън, високо, някой чертае бяла линия през небето. И двамата вдигат глави.',
    'Детето ти взема химикалката и довършва реда: „Помним. Чуваме те.“'
  ], [
    'Your child finds it on the top shelf, behind the winter blankets. A logbook with a worn spine. No longer a child.',
    'Sits down on the floor and reads. Date, machine, exercise, time in the air. On the first page, in ink faded to brown: “When you get home, write it down.” The last line has been begun. Only a date and “Take-off”.',
    'A big man with grey hair sits down alongside, with a smile that has not moved in forty years. “Your father,” says Kiro, “sang terribly. I taught him.” And he tells the story. All evening.',
    'Outside, high up, someone is drawing a white line across the sky. They both look up.',
    'Your child takes the pen and finishes the line: “We remember. We can hear you.”'
  ])
}
