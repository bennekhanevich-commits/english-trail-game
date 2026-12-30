// Phonics, grammar sentences and reading passages. All English text here is original.

// ---- Phonics. A picture of '' means the word can only be asked by sound.
const PH_PIC = { cat: '🐱', dog: '🐶', pig: '🐷', hen: '🐔', fox: '🦊', bat: '🦇', bug: '🐛', hat: '🎩', cap: '🧢', bag: '👜', bed: '🛏️', cup: '☕', net: '🥅', nut: '🥜', bus: '🚌', map: '🗺️', leg: '🦵', sun: '☀️', box: '📦', pen: '🖊️', ten: '10', red: '#d8342b', milk: '🥛', fish: '🐟', moon: '🌙', lion: '🦁', rabbit: '🐰', ship: '🚢', sheep: '🐑', cheese: '🧀', cherry: '🍒', three: '3', tooth: '🦷', bath: '🛁', mouth: '👄' };
// Stage 1, opening sound: every first letter here makes its most common sound.
const PH_START = ['cat', 'dog', 'pig', 'hen', 'fox', 'bat', 'hat', 'net', 'bus', 'map', 'leg', 'sun', 'ten', 'red', 'milk', 'fish', 'moon', 'lion', 'rabbit', 'bed'];
// Letters that sound like (or too close to) the first letter are never offered next to it.
const PH_CLASH = { c: 'cgkqs', b: 'bpdv', p: 'pbt', d: 'dtb', t: 'tdp', m: 'mn', n: 'nm', f: 'fvs', s: 'scfz', h: 'h', l: 'lr', r: 'rl' };
// Stage 2, short words that differ in a single sound.
const PH_CVC = ['cat cut cot', 'pen pin pan', 'hat hit hot', 'bag big bug', 'bed bad bud', 'cup cap cub', 'sun fun run', 'dog dig dug', 'net nut not', 'pig big dig', 'fox fix fax', 'bus bun but', 'ten tin tan', 'map mop mat', 'leg log lag', 'bat bet bit', 'hen pen men', 'red rod rid', 'jam ham ram', 'sit set sat'].map(l => l.split(' '));
// Stage 3, two letters that make one sound.
const PH_DI = ['ship', 'shop', 'fish', 'sheep', 'shell', 'brush', 'chin', 'chip', 'cheese', 'cherry', 'lunch', 'much', 'thin', 'three', 'tooth', 'bath', 'mouth', 'think'];

// ---- Grammar: sentence | right answer | wrong | wrong, one block per level.
const SENTENCES = [
`I ___ happy.|am|is|are
This ___ a cat.|is|are|am
They ___ my friends.|are|is|am
I ___ a red ball.|have|has|having
She ___ a dog.|has|have|having
One cat, two ___.|cats|cat|cates
It is ___ apple.|an|a|two
We ___ at school.|are|is|am
He ___ my brother.|is|are|am
You ___ my friend.|are|is|am
It ___ a big dog.|is|are|am
I can ___.|swim|swims|swimming
I see three ___.|birds|bird|birdes
This is ___ egg.|an|a|two
We ___ a blue car.|have|has|having
He ___ two sisters.|has|have|having
___ are my friends.|They|It|He
___ is my mother.|She|They|We
The book is ___ the bag.|in|of|to
Look at ___!|me|I|my
This is ___ dog.|my|me|I
___ you like milk?|Do|Is|Are`,
`She ___ to school every day.|goes|go|going
We ___ playing now.|are|is|am
___ is your name?|What|Who|Where
___ are you from?|Where|What|Who
He doesn't ___ milk.|like|likes|liking
There ___ two books on the table.|are|is|be
The ball is ___ the box.|in|of|to
I am ___ than my brother.|taller|tall|tallest
He ___ like fish.|doesn't|don't|isn't
___ she speak English?|Does|Do|Is
They are ___ football.|playing|play|plays
I get up ___ seven o'clock.|at|on|in
My birthday is ___ May.|in|on|at
We have English ___ Monday.|on|in|at
She can ___ very fast.|run|runs|running
Where ___ my shoes?|are|is|am
This bag is ___ than that one.|bigger|big|biggest
It is the ___ mountain in the world.|highest|higher|high
Look! The baby ___.|is sleeping|sleep|sleeping
How ___ apples do you want?|many|much|old
Tom and I ___ friends.|are|am|is
The cat is ___ the table.|under|of|to`,
`Yesterday we ___ to the beach.|went|go|gone
This is the ___ day of my life.|best|good|better
I was ___ when you called.|sleeping|sleep|slept
We ___ finish the work tomorrow.|will|did|are
How ___ water do you drink?|much|many|few
You ___ eat here. It's forbidden.|mustn't|must|should
He ___ his homework last night.|did|does|done
There aren't ___ eggs left.|any|some|much
She ___ a cake yesterday.|made|make|makes
Have you ever ___ to London?|been|be|was
I have never ___ sushi.|eaten|ate|eat
They ___ TV when I came home.|were watching|was watching|are watching
If it rains, we ___ at home.|will stay|stayed|staying
He runs ___ than me.|faster|fast|fastest
She sings very ___.|well|good|better
There is ___ milk in the fridge.|some|many|a few
We didn't ___ the bus.|catch|caught|catches
You ___ wear a helmet. It's the law.|must|mustn't|can't
I am going ___ a new bike.|to buy|buy|buying
This is the man ___ lives next door.|who|which|where
I haven't seen him ___ Monday.|since|for|at
She has lived here ___ ten years.|for|since|from`,
`I have ___ here since 2015.|lived|live|lives
If I ___ rich, I would travel.|were|am|will be
The book ___ by a famous writer.|was written|wrote|has written
She asked me where I ___.|lived|do live|living
When we arrived, the film ___ already.|had started|has started|starts
He is used to ___ early.|waking up|wake up|woke up
___ it was raining, we went out.|Although|Despite|However
I wish I ___ more time.|had|have|will have
The bridge ___ in 1950.|was built|built|has built
If she had studied, she ___ the exam.|would have passed|will pass|passes
She said she ___ call me the next day.|would|had|was
I look forward to ___ you.|meeting|meet|met
She avoided ___ my question.|answering|to answer|answer
He managed ___ the door.|to open|opening|open
___ the rain, we enjoyed the trip.|Despite|Although|Because
The man ___ car was stolen called the police.|whose|who|which
You should ___ told me earlier.|have|has|had
I would rather ___ at home tonight.|stay|to stay|staying
Not only ___ late, but he also forgot the book.|was he|he was|he did
She suggested ___ a taxi.|taking|to take|takes
The more you read, the ___ you learn.|more|most|much
The news ___ surprising yesterday.|was|were|are`,
].map(b => b.split('\n').map(l => { const c = l.split('|'); return { q: c[0], a: c.slice(1) }; }));

// ---- Reading: first line is the text, then question | right | wrong | wrong. Levels 2-4.
// New passages go at the end of a level: saved progress uses the position.
const READING = { 2: [
`Maya has a small brown dog. His name is Rocky. Every morning they walk to the park.
Where do they go every morning?|To the park|To school|To the sea
What color is the dog?|Brown|Black|White`,
`It is raining today. Ben cannot play outside, so he reads a book in his room.
Why does Ben stay inside?|Because it is raining|Because he is sick|Because it is night
What does Ben do?|He reads a book|He plays football|He watches TV`,
`Lena is making a salad. She has two tomatoes and one cucumber. She needs some cheese too.
What does Lena still need?|Cheese|Tomatoes|Bread
How many tomatoes does Lena have?|Two|One|Three`,
`My grandfather lives near the sea. In summer, we visit him and swim every day.
When do they visit the grandfather?|In summer|In winter|In spring
Where does the grandfather live?|Near the sea|In the city|Near a forest`,
`Adam gets up at seven. He eats breakfast with his sister. Then they take the bus to school.
How do they get to school?|By bus|By car|By bike
Who does Adam eat with?|His sister|His friend|His teacher`,
`There is a new girl in our class. Her name is Sofia and she is from Brazil. She likes music and basketball.
Where is Sofia from?|Brazil|Spain|Italy
What does Sofia like?|Music and basketball|Art and tennis|Books and cats`,
], 3: [
`Last Saturday, Noam and his father built a wooden house for birds. They painted it green and put it in an old tree. For three days, no birds came. On the fourth day, Noam saw two small birds inside. He ran to tell his father.
When did the birds come?|On the fourth day|On the first day|After a month
Where did they put the bird house?|In an old tree|On the roof|Near the door`,
`Emma lost her phone on the train. She was very worried because all her photos were on it. The next day, a woman called Emma's mother. She had found the phone under a seat. Emma sent her flowers to thank her.
Where did the woman find the phone?|Under a seat|At the station|In Emma's bag
Why did Emma send flowers?|To thank the woman|To say sorry|For a birthday`,
`Our school started a small garden this year. Each class takes care of one kind of vegetable. My class grows carrots, and we water them twice a week. In June, we will cook a big soup for the whole school.
What does the writer's class grow?|Carrots|Tomatoes|Potatoes
What will happen in June?|They will cook soup|They will sell the carrots|They will plant trees`,
`Daniel wanted to learn the guitar. At first his fingers hurt and he wanted to stop. His teacher told him to practice for only ten minutes a day. After two months, he could play three songs.
What did the teacher tell Daniel?|To practice ten minutes a day|To stop playing|To buy a new guitar
Why did Daniel want to stop?|His fingers hurt|The songs were boring|He had no time`,
`Penguins are birds, but they cannot fly. They use their wings to swim. A thick layer of fat keeps them warm in cold water. Many penguins live in large groups.
How do penguins use their wings?|To swim|To fly|To build nests
What keeps penguins warm in the water?|A layer of fat|The sun|Hot food`,
`We planned a picnic on Friday. In the morning, the sky was dark and the wind was strong. My mother had an idea. We put a blanket on the living room floor and ate our sandwiches there. It was the best picnic ever.
Where did the family eat?|In the living room|In the park|In the kitchen
What was the weather like?|Dark and windy|Hot and sunny|Cold and snowy`,
], 4: [
`When Ruth opened her small bakery, few people came in. She noticed that many neighbors walked past on their way to work, looking at their watches. The next week, she put a table outside with coffee and fresh rolls. Each item had a clear price, and there was a box for the money. Customers could pay and leave in seconds. Within a month, she had to hire a helper. Ruth still says that her best teacher was the street.
Why did the table help the bakery?|People were in a hurry|The coffee was free|The shop was too small
What does Ruth mean by the last sentence?|She learned by watching people|She studied at a school nearby|A teacher bought her bread`,
`Many teenagers find it hard to wake up early. One reason is that the body clock changes during these years. The brain begins to feel sleepy later at night. As a result, a teenager who goes to bed at eleven may not fall asleep until midnight. Some schools have tried starting the day later. In several of them, students arrived on time more often and felt more awake in class. However, later hours can be difficult for parents and bus companies.
According to the text, why is it hard for teenagers to wake up early?|Their body clock changes|They eat too late|School is too far
Why might some parents dislike a later start?|It may not fit their work hours|Students would sleep less|Lessons would be shorter`,
`The museum was about to close when Omar, the guard, saw the boy. He was standing alone in front of a painting, holding two tickets. Omar asked if he needed help. "My grandpa always stands here the longest," the boy said. "So I knew where to wait." A minute later, an old man hurried around the corner, out of breath. He smiled when he saw the painting, and then the boy.
Why did the boy wait by the painting?|He knew his grandfather would come there|He wanted to buy it|The guard told him to
What had probably happened?|They had lost each other|They had argued|They had come on the wrong day`,
`Honey bees share information in a surprising way. When a bee finds good flowers, she returns to the hive and dances. The direction of the dance shows where the flowers are. The length of the dance shows how far away they are. Other bees follow her movements closely in the dark hive. Then they fly out and find the same flowers. A scientist named Karl von Frisch explained this dance in the twentieth century.
What does the length of the dance show?|How far away the flowers are|How many flowers there are|What color the flowers are
Why do the other bees probably stay so close to the dancer?|It is dark in the hive|They want to stop her|They are looking for food on her`,
`Tara promised herself she would not check the results until evening. She cleaned her desk, then cleaned it again. She made tea and forgot to drink it. At four o'clock, her phone made a sound, and she dropped a plate. It was only a message about a shoe sale. Tara laughed, picked up the pieces and opened the website at last. A moment later, she was calling her mother and jumping up and down.
How did Tara probably feel during the day?|Nervous|Bored|Angry
What can we understand about the results?|They were good|They were bad|They were not ready`,
`Our town wanted to cut down an old tree to build a parking lot. Some residents were angry, but others said the shops needed more space for cars. Instead of arguing, two students counted the empty parking spaces every day for a month. They showed that one lot behind the library was almost always half empty. The town put up signs that led drivers there. The tree is still standing. In summer, people eat lunch in its shade.
Why did the town want to cut down the tree?|To build a parking lot|Because it was sick|To build a library
Why was the new parking lot not needed?|There was already enough space|People stopped driving|The shops closed`,
] };
const READ_ITEMS = [];
for (const lv in READING) READING[lv].forEach((p, i) => { const [text, ...qs] = p.split('\n'); qs.forEach((l, k) => { const c = l.split('|'); READ_ITEMS.push({ id: `rd ${lv}.${i}.${k}`, level: +lv, text, q: c[0], a: c.slice(1) }); }); });
