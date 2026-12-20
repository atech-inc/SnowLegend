// Your chibi holding a present (the thing they tap on the final screen).
// Leave '' to show a placeholder until the artwork exists.
const SENDER = { image: 'assets/characters/Auta_chibi.svg' };

/* =========================================================
   THE MESSAGE EVERYONE FINDS WHEN THEY TAP THEIR SECRET STAR.
   It is the same for all, so it lives here once.
   ========================================================= */
const GROUP_SECRET = {
    title: 'A Little Something From Me To You All ❤️',
    text: `To all of you,

As this year comes to an end, I find myself reflecting on the people I have had the privilege of meeting, learning from and sharing experiences with. And I must say, I am genuinely grateful that our paths crossed.

Each of you has, in one way or another, contributed to my life and shaped the way I think, understand people and approach different situations. Through our conversations, experiences, teamwork, laughter and even the little disagreements, I have learnt to see things from different perspectives.

It is amazing how different people can leave different impressions on you. Some teach you through their resilience, others through their intelligence, some through their creativity, and others simply through the way they live their lives. I have been fortunate enough to experience a little of all these through each of you.

I am proud of how far you have all come this year. I hope you recognise your growth, celebrate your achievements and remain hopeful about everything that lies ahead. There is so much more waiting for each of you, and I sincerely hope you never allow life's circumstances to convince you otherwise.

I also want you to know that I am still learning from you. The way I see certain things today has been influenced by the people I have encountered, and each of you has contributed a little something to that. For that, I am grateful.

My prayer for you all is that God continues to guide your paths, strengthen you through difficult seasons and bless the work of your hands. May you find reasons to smile even on the days that seem difficult, and may you always have the courage to pursue the things that matter to you.

Thank you for being part of my year, for the memories, the lessons, the laughter and all the little moments that have made this journey worthwhile.

Merry Christmas to you all!

Keep growing, keep becoming and, above all, keep burning bright. No matter what life throws your way, never let your light go out. The world has so much more to see from each of you, and I cannot wait to witness it. ❤️🌹`
};

// each person's secret spot in the sky ('moon' or 's1' to 's10'), with the shared message
const secretAt = spot => ({ spot, title: GROUP_SECRET.title, text: GROUP_SECRET.text });

// the hidden line under the snow: their theme, their signature line, and a hint to their secret star
const scratchFor = (theme, quote, where) =>
    `${theme}\n\n“${quote}”\n\nOne more secret is waiting for you. Tap “Start again”, then on the very first screen look for ${where} Tap it.`;

/* =========================================================
   RECIPIENTS: one entry per person.
   Edit this file to add or change people; no other file
   needs to change. Keep every secretCode the SAME LENGTH
   and UNIQUE.
   ========================================================= */
const RECIPIENTS = [
{
    id: 'person1',
    displayName: 'Naomi',
    secretCode: 'K7M2QX',                     // replace with the real code
    theme: { primary: '', secondary: '', background: '' },   // later
    character: {
        welcome: 'assets/characters/Naomi_Chibi.svg',
        thinking: '',
        walking: 'assets/characters/Naomi_chibi_walking.svg',
        success: 'assets/characters/Naomi_chibi_celebration.svg',
        letterPoses: ['', '', '', '']         // four different poses of her chibi
    },
    animal: { name: 'Lioness', emoji: '🦁', image: '', why: 'Bold, regal and unshakable.' },
    profile: {
        title: 'The Unshakable Woman',
        stats: ['Kindness', 'Humour', 'Loyalty', 'Courage', 'Creativity']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your gift.',
        prompt: 'Guide your character through the maze to the gift.',
        goal: 'gift',                         // 'gift', 'star' or 'heart'
        layout: [
            '###########',
            '#S.*#.....#',
            '#.#.#.###~#',
            '#.#...#..~#',
            '#.#####.###',
            '#..~#...#G#',
            '###.#.#.#.#',
            '#...#.#*..#',
            '#.###~###.#',
            '#....~#..*#',
            '###########'
        ]
    },
    secret: secretAt('s1'),
    message: {
        kicker: 'To My Boss Lady ❤️',
        teaser: 'Psst, Naomi! I have something for you.',
        title: 'Dear Naomi,',
        body: `If there is one thing I have consistently admired about you, it is the strength and boldness with which you carry yourself. You have a personality that commands attention, a spirit that refuses to settle for less and a determination that makes it difficult for anything to keep you down for too long.

I love how you embrace life with that boss lady attitude of yours. You know what you want, you are not afraid to go after it, and even when things don't go as planned, you somehow find the strength to pick yourself up and keep moving. That resilience is something I admire more than you probably realise.

Looking back at this year, I am genuinely proud of how far you have come. I have watched you grow, overcome challenges and take steps towards becoming an even better version of yourself. And while I know there is still so much ahead of you, I hope you take a moment to appreciate the woman you have become. You have come a long way, and you deserve to acknowledge that.

But beyond all the strength, confidence and determination, I hope you always remember that you don't have to have everything figured out. You are allowed to have difficult days, to take a break, to be vulnerable and to simply breathe. You don't always have to fight every battle with a smile on your face. Even the strongest people deserve a little softness.

I am grateful that I get to be part of your journey, to witness your growth and to cheer you on through the different seasons of life. I look forward to seeing all the beautiful things you will accomplish, the dreams you will bring to life and the many reasons we will have to celebrate.

As we step into another year, my prayer is that God continues to order your steps, strengthen your heart and bless the work of your hands. May you never lack the courage to pursue your dreams, the wisdom to navigate life's challenges or the grace to appreciate every beautiful moment along the way.`,
        closing: 'Merry Christmas, my love.',
        finale: 'Keep that fire burning, keep wearing your crown and never forget that the world has not seen the best of you yet. I am proud of you, and I cannot wait to see you shine even brighter. ❤️',
        scratch: scratchFor(
            'The Unshakable Woman',
            'May the crown you carry never feel heavier than the strength within you.',
            'a glowing star high up in the far left corner of the sky.'
        )
    }
},
{
    id: 'person2',
    displayName: 'Favour',
    secretCode: 'R4T9WB',                     // replace with the real code
    theme: { primary: '', secondary: '', background: '' },   // later
    character: {
        welcome: 'assets/characters/Favour_chibi.svg',
        thinking: '',
        walking: 'assets/characters/Favour_chibi_walking.svg',
        success: 'assets/characters/Favour_chibi_celebrate.svg',
        letterPoses: ['', '', '', '']         // four different poses of her chibi
    },
    animal: { name: 'Phoenix', emoji: '🐦‍🔥', image: '', why: 'Always rises, always blooms again.' },
    profile: {
        title: 'The Resilient Queen',
        stats: ['Curiosity', 'Warmth', 'Wit', 'Determination', 'Style']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your star.',
        prompt: 'Guide your character through the maze to the star.',
        goal: 'star',                         // 'gift', 'star' or 'heart'
        layout: [
            '###########',
            '#S..#G....#',
            '###.###.#.#',
            '#.#...#*#.#',
            '#*###.###.#',
            '#.~~~~#...#',
            '#.#####.###',
            '#~~~..#...#',
            '#####.###.#',
            '#*.....~~.#',
            '###########'
        ]
    },
    secret: secretAt('moon'),
    message: {
        kicker: 'To The Unstoppable Woman 🌹',
        teaser: 'Psst, Favour! I have something for you.',
        title: 'Dear Favour,',
        body: `If there is one thing I want you to take away from this year, it is that you are so much stronger and more capable than you sometimes give yourself credit for.

Throughout this year, I have watched you have moments where you questioned yourself, doubted your abilities and perhaps wondered if you were doing enough. But alongside those moments, I have also witnessed something even more beautiful: your courage to keep going, your resilience to rise after difficult moments and your determination to never allow circumstances to have the final say.

And honestly, I smile every time I see you get back up. There is something incredibly satisfying about watching someone you admire find their footing again and remind the world what they are made of. I hope you never lose that spirit.

You are a go-getter, a boss lady, a little sassy when you want to be 😂, but beyond all that, you are a woman with so much strength, potential and grace. I also admire the faith you carry and the way you continue to hold on to God through the different seasons of your life.

One thing I hope you learn to do more often is believe in yourself as much as the people who see your potential believe in you. You don't always have to have all the answers, and you don't have to get everything right the first time. Growth comes with its uncertainties, but none of that takes away from the incredible person you are.

I want you to know that you are someone I genuinely adore and can proudly beat my chest about. I am grateful for the friendship we share, the teamwork, the conversations, the laughter and all the experiences that have allowed me to know you better. Having you around has been one of the beautiful parts of my year, and I am glad our paths crossed.

As you step into another year, I pray that God continues to strengthen you, give you clarity when things seem uncertain and remind you of the beautiful plans He has for your life. May you never run out of courage, may your efforts yield beautiful results, and may you always find reasons to be proud of yourself.`,
        closing: 'Merry Christmas, Favour!',
        finale: 'And please, never forget this: you are not defined by the moments you fall, but by the courage with which you rise. Keep your head up, keep that sass alive and keep becoming the incredible woman you are destined to be. Your light is far too beautiful to be dimmed. ❤️🌹',
        scratch: scratchFor(
            'The Resilient Queen',
            'May you never forget that even after the hardest storms, you have always found your way back to blooming.',
            'the moon, up in the top right corner of the sky.'
        )
    }
},
{
    id: 'person3',
    displayName: 'Jenifer',
    secretCode: 'H8D3NZ',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Jenifar_chibi.svg', thinking: '', walking: 'assets/characters/Jenifar_chibi_walking.svg', success: 'assets/characters/Jenifar_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Fox', emoji: '🦊', image: '', why: 'Quick-minded, fierce and endlessly adaptable.' },
    profile: {
        title: 'The Adaptable Force',
        stats: ['Imagination', 'Calm', 'Generosity', 'Patience', 'Sparkle']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your gift.',
        prompt: 'Guide your character through the maze to the gift.',
        goal: 'gift',
        layout: [
            '#############',
            '#S#.......#*#',
            '#.#.###.#.#.#',
            '#.#..*#.#...#',
            '#.#####.###.#',
            '#.......#*#.#',
            '#########.#.#',
            '#~........~~#',
            '#~###########',
            '#..........G#',
            '#############'
        ]
    },
    secret: secretAt('s2'),
    message: {
        kicker: 'To The Adaptable Force ✨',
        teaser: 'Psst, Jenifer! I have something for you.',
        title: 'Dear Jenifer,',
        body: `One thing I have always found fascinating about you is the way you approach situations. You have a mind that is quick to understand, a personality that knows how to adapt and an ability to navigate different circumstances that I genuinely admire.

You are smart, intelligent and someone who seems to understand that life doesn't always go according to plan. But rather than allowing unexpected situations to throw you off completely, you find ways to adjust, figure things out and keep moving. And I think that is one of the qualities that makes you stand out.

This year has been a beautiful demonstration of that ability. It has shown just how much you can handle, how much you can learn and how well you can find your footing even when things take an unexpected turn. I hope you recognise that about yourself because it is no small thing.

Beyond your intelligence, I admire the fierce spirit you carry. There is a certain strength in being able to face different situations without losing yourself in the process. You have your own way of figuring things out, and I hope you never lose that confidence in your ability to navigate whatever comes your way.

I am genuinely glad to have you as a friend and teammate. Every person we cross paths with has something to teach us, sometimes intentionally and sometimes without even knowing it. I can confidently say that having you around has contributed to how I see things and understand different situations, and I appreciate that.

As you step into another year, I hope you continue to challenge yourself, explore new possibilities and discover even more of what you are capable of. Never be afraid of unfamiliar paths, because you have already shown that you possess the mind and spirit to find your way through them.

My prayer is that God continues to grant you wisdom, clarity and strength. May you always have the courage to face the unknown, the grace to learn from every experience and the confidence to keep pursuing everything you set your mind to.`,
        closing: 'Merry Christmas, Jenifer!',
        finale: 'May your intelligence keep opening doors, your fierce spirit keep carrying you forward and your light continue to shine through every season. Never let the circumstances around you make you forget the strength within you. ❤️🌹',
        scratch: scratchFor(
            'The Adaptable Force',
            'May no circumstance ever be greater than the brilliance and strength you carry within.',
            'a glowing star near the very top of the sky, a little left of centre.'
        )
    }
},
{
    id: 'person4',
    displayName: 'Jaxel',
    secretCode: 'P2V6LC',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Jaxel_chibi.svg', thinking: '', walking: 'assets/characters/Jaxel_chibi_walking.svg', success: 'assets/characters/Jaxel_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Eagle', emoji: '🦅', image: '', why: 'Sharp-eyed, with a vision that goes higher.' },
    profile: {
        title: 'The Limitless Mind',
        stats: ['Energy', 'Laughter', 'Loyalty', 'Charm', 'Spontaneity', 'Big Hugs']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your heart.',
        prompt: 'Guide your character through the maze to the heart.',
        goal: 'heart',
        layout: [
            '#############',
            '#S..#.......#',
            '###.#.#####.#',
            '#.#.#.....#.#',
            '#.#.#.###.#.#',
            '#.#.#*#...#G#',
            '#.#.###.#####',
            '#.#...#...~~#',
            '#.###.#~###.#',
            '#.#...#~.*#.#',
            '#.#.#######.#',
            '#.*.........#',
            '#############'
        ]
    },
    secret: secretAt('s3'),
    message: {
        kicker: 'To The Limitless Mind 🔥',
        teaser: 'Psst, Jaxel! I have something for you.',
        title: 'Dear Jaxel,',
        body: `I must say, having you around has made this year quite interesting. Between the achievements, the random moments, the smiles and our little competition, you have certainly contributed to some memorable experiences. And honestly, I wouldn't have it any other way. 😂

You are one of those people whose drive is difficult to overlook. You are an overachiever, a man of great will and someone who constantly looks for ways to improve himself and the world around him. I admire your innovative mind, your willingness to help others and your determination to create a better future, not just for yourself but for the people around you.

There is something admirable about a person who refuses to settle for the ordinary. You have this ability to look beyond what currently exists and imagine what could be better. And I hope you never lose that curiosity and willingness to explore new possibilities.

I also admire your focus, sharpness and the intentionality with which you approach the things that matter to you. Beyond all that, I respect the place God holds in your life. I pray that as you continue to chase greatness, you never lose sight of the values and faith that keep you grounded.

I am glad our paths crossed, and I appreciate the friendship and the experiences we have shared. Having someone who challenges you, inspires you and occasionally gives you a little competition is never a bad thing. 😂

As you step into another year, I hope you continue to think bigger, dream fearlessly and pursue the ideas that set your mind on fire. May your efforts produce results beyond your expectations, and may you always have the courage to build the future you envision.`,
        closing: 'Merry Christmas, Jaxel!',
        finale: "Keep innovating, keep achieving and keep raising the bar. May your ambition remain fearless, your faith remain firm and your possibilities remain endless. And don't forget, our little competition isn't over yet. 😂🔥",
        scratch: scratchFor(
            'The Limitless Mind',
            'May your ambition remain fearless, your faith remain firm and your possibilities remain endless.',
            'a glowing star left of centre, a little way down from the top of the sky.'
        )
    }
},
{
    id: 'person5',
    displayName: 'Expensive',
    secretCode: 'F5J1YA',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Praise_chibi.svg', thinking: '', walking: 'assets/characters/Praise_chibi_walking.svg', success: 'assets/characters/Praise_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Black Cat', emoji: '🐈‍⬛', image: '', why: 'Quiet, independent and full of spice.' },
    profile: {
        title: 'The Quiet Flame',
        stats: ['Resilience', 'Wisdom', 'Honesty', 'Focus', 'Kindness']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your star.',
        prompt: 'Guide your character through the maze to the star.',
        goal: 'star',
        layout: [
            '###########',
            '#S#....~~~#',
            '#.#.#.###.#',
            '#~#G#.#*..#',
            '#.###.#####',
            '#...#.....#',
            '###.#####.#',
            '#*#...#...#',
            '#.###.#.#.#',
            '#.......#*#',
            '###########'
        ]
    },
    secret: secretAt('s4'),
    message: {
        kicker: 'To The Quiet Flame ❤️',
        teaser: 'Psst, Expensive! I have something for you.',
        title: 'Dear Expensive,',
        body: `I honestly don't think you realise just how much personality you bring into the lives of the people around you. You may be someone who prefers to keep to herself, enjoys her quiet moments and doesn't necessarily feel the need to say much, but there is so much more to you than meets the eye.

One thing I genuinely admire about you is the quiet strength you carry. You have this spirit of great will, and even though you may not always express it through words, your actions have a way of speaking for you. You are smart, beautiful, knowledgeable and someone who knows how to navigate things in her own way.

I also find it interesting how you can be someone who doesn't particularly enjoy stress, yet you are not afraid to challenge yourself, step outside your comfort zone and adapt when circumstances demand it. There is a certain determination in that, and I hope you recognise it.

But beyond all these qualities, I want you to know that I genuinely enjoy having you around. You are literally one of those people who adds a little extra spice to life. There is something about your presence that makes ordinary moments more interesting, and I honestly appreciate the time we get to share, even when we're just doing our own thing.

I hope you never feel pressured to be louder, more outgoing or anything other than who you naturally are. There is beauty in your quietness, strength in your determination and so much value in the person you are becoming.

As another year approaches, I pray that God continues to guide you, bless your efforts and give you the strength to face every challenge that comes your way. May you find happiness in the little things, fulfilment in your pursuits and countless reasons to smile.`,
        closing: 'Merry Christmas, Expensive!',
        finale: "Never underestimate the power of a quiet spirit with an extraordinary will. You don't always have to make noise to make an impression. Keep being your beautiful self, and never stop shining. ❤️🌹",
        scratch: scratchFor(
            'The Quiet Flame',
            'Never underestimate the power of a quiet spirit with an extraordinary will.',
            'a glowing star at the very top of the sky, right in the middle.'
        )
    }
},
{
    id: 'person6',
    displayName: 'Bernard',
    secretCode: 'M9S7EK',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Bernard_chibi.svg', thinking: '', walking: 'assets/characters/Bernard_chibi_walking.svg', success: 'assets/characters/Bernard_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Owl', emoji: '🦉', image: '', why: 'Calm, observant and wise beyond the years.' },
    profile: {
        title: 'The Rapidly Rising Star',
        stats: ['Boldness', 'Humour', 'Adventure', 'Confidence']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your gift.',
        prompt: 'Guide your character through the maze to the gift.',
        goal: 'gift',
        layout: [
            '#############',
            '#S#....*#...#',
            '#.#.#~###.#.#',
            '#.#G#.....#.#',
            '#.#########.#',
            '#........~..#',
            '###########~#',
            '#........*#~#',
            '#.#####.###.#',
            '#....*#.....#',
            '#############'
        ]
    },
    secret: secretAt('s5'),
    message: {
        kicker: 'To The Remarkable Mind 🌱',
        teaser: 'Psst, Bernard! I have something for you.',
        title: 'Dear Bernard,',
        body: `Sometimes, you come across people whose growth makes you pause and appreciate just how much a person can achieve within a relatively short period. You are certainly one of those people.

You have always struck me as someone who is calm, observant and incredibly sharp. You understand your surroundings quickly, pay attention to details and have a way of processing things that makes you stand out. Your brilliance is evident, but what I find even more impressive is how rapidly you continue to develop.

Looking at how far you have come this year, I honestly cannot help but feel proud. The level of growth I have witnessed in you is remarkable. It is the kind of progress that makes you wonder what someone could accomplish in ten years, only to realise that they have achieved so much of it within a fraction of that time.

And I hope you don't overlook that. Sometimes, we become so focused on the next goal that we forget to appreciate how far we have already travelled. I hope you take a moment to recognise your progress, celebrate your achievements and give yourself credit for the effort you have put into becoming better.

I admire the way you observe, learn and adapt. There is something special about someone who doesn't just acquire knowledge but continues to develop their understanding of the world around them. I hope that curiosity and willingness to grow remain part of you.

I am genuinely grateful to have you as a friend and teammate. Watching your journey has been inspiring, and I look forward to seeing the many things you will accomplish in the years ahead.

My prayer is that God continues to bless your efforts, grant you wisdom and open doors to opportunities that challenge you to become even greater. May your growth never stagnate, and may you always find the courage to pursue the next level.`,
        closing: 'Merry Christmas, Bernard!',
        finale: 'May your future be as remarkable as your growth, and may you never become so focused on how far you still have to go that you forget how incredible your journey has already been. Keep rising! 🌹',
        scratch: scratchFor(
            'The Rapidly Rising Star',
            'May your next chapter be as remarkable as the growth that brought you here.',
            'a glowing star right of centre, a little way down from the top of the sky.'
        )
    }
},
{
    id: 'person7',
    displayName: 'Lawrence',
    secretCode: 'B3X8UG',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Lawrence_chibi.svg', thinking: '', walking: 'assets/characters/Lawrence_chibi_walking.svg', success: 'assets/characters/Lawrence_chibi_celebration.png',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Dolphin', emoji: '🐬', image: '', why: 'Social, smart and always bringing good energy.' },
    profile: {
        title: 'The Complete Package',
        stats: ['Empathy', 'Humility', 'Creativity', 'Thoughtfulness', 'Warmth']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your heart.',
        prompt: 'Guide your character through the maze to the heart.',
        goal: 'heart',
        layout: [
            '#############',
            '#S....#....G#',
            '#####.###.###',
            '#..*#...#...#',
            '#.#####.###.#',
            '#~#~~...#...#',
            '#.#.#####.###',
            '#.#.#*......#',
            '#~#.#######.#',
            '#.#.....#...#',
            '#.#####.#.#.#',
            '#.........#*#',
            '#############'
        ]
    },
    secret: secretAt('s6'),
    message: {
        kicker: 'To The Complete Vibe 😎',
        teaser: 'Psst, Lawrence! I have something for you.',
        title: 'Dear Lawrence,',
        body: `One thing I appreciate about you is the balance you bring to the different sides of life. You are outgoing, social and someone who knows how to bring good energy into a room. You enjoy being around people, sharing moments and making the most of the experiences that come your way. And honestly, having a good vibe around is never a bad thing.

But beyond the fun and social side, there is another side of you that I genuinely respect. You carry yourself well. You are thoughtful, calm, observant and someone who pays attention to what is happening around him. You also have a remarkable ability to learn quickly, understand situations and pick up on things without needing too much explanation.

I think that combination is one of your greatest strengths. You know how to enjoy the moment without losing sight of what matters, and you have a way of navigating different environments that I admire.

This year has given me the opportunity to know you better, and I am glad that we have shared the experiences, conversations and teamwork that came with it. Every person we encounter adds something different to our lives, and I appreciate the perspectives and little lessons I have gained from having you around.

As you step into another year, I hope you continue to develop the different sides of yourself. Never lose that outgoing personality, but continue sharpening the mind behind it. Keep learning, keep exploring and never be afraid to take on opportunities that challenge you.

I pray that God continues to guide your decisions, bless your endeavours and surround you with people who bring out the best in you. May the coming year bring you meaningful experiences, genuine happiness and success in everything you set your mind to.`,
        closing: 'Merry Christmas, Lawrence!',
        finale: 'May you never lose the joy in your spirit or the sharpness in your mind. Keep being a whole vibe, but never stop becoming a better version of yourself. 😂🌹',
        scratch: scratchFor(
            'The Complete Package',
            'May you never lose the joy in your spirit or the sharpness in your mind.',
            'a glowing star on the left side of the sky, lower down.'
        )
    }
},
{
    id: 'person8',
    displayName: 'Kel',
    secretCode: 'W6Q4HT',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Kel_chibi.svg', thinking: '', walking: 'assets/characters/Kel_chibi_walking.svg', success: 'assets/characters/Kel_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Peacock', emoji: '🦚', image: '', why: 'Style, confidence and a whole lot of swag.' },

    profile: {
        title: 'The Stylish Achiever',
        stats: ['Strategy', 'Curiosity', 'Dry Wit', 'Ambition', 'Reliability', 'Style']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your star.',
        prompt: 'Guide your character through the maze to the star.',
        goal: 'star',
        layout: [
            '###########',
            '#S..#.....#',
            '###.#.###.#',
            '#.#.#..*#.#',
            '#*#.#.###.#',
            '#...#G#...#',
            '#.#####.#.#',
            '#.#~~~~~#.#',
            '#.#.#####.#',
            '#...#*....#',
            '###########'
        ]
    },
    secret: secretAt('s7'),
    message: {
        kicker: 'To The Swaggy Achiever 🔥',
        teaser: 'Psst, Kel! I have something for you.',
        title: 'Dear Kel,',
        body: `Where do I even begin? Between the swag, the outfits, the social energy, the athletic side and the academic brilliance, you are certainly someone who knows how to make an impression. 😂

But beyond all the vibes and the well-dressed appearances, I genuinely admire your intelligence and the way your mind works. You have a remarkable ability to pick up concepts, break them down and understand them properly. It is always interesting seeing how quickly you can grasp things and apply what you have learnt.

You are an overachiever, and I am particularly proud of the effort you put into your academics. It is one thing to be naturally smart, but it is another to consistently put that intelligence to work and produce results. You have shown that you can do both, and that is something worth celebrating.

I also appreciate your outgoing personality and the way you enjoy connecting with people. You bring a certain energy wherever you go, and I hope you never lose that part of yourself. Whether it is hanging out, doing your thing on TikTok, pursuing your athletic interests or simply showing up looking like you have somewhere important to be, you certainly know how to enjoy life. 😂

As you step into another year, I hope you continue to excel in every area of your life. Keep exploring your abilities, challenging yourself and finding new ways to stand out. Never become comfortable with what you have already achieved when there is still so much more you can accomplish.

I am glad to have you as a friend and teammate, and I hope you know that your efforts and achievements do not go unnoticed.

May God continue to grant you wisdom, strength and opportunities to excel. May your hard work yield beautiful results, and may you always have reasons to be proud of yourself.`,
        closing: 'Merry Christmas, Kel!',
        finale: 'Keep the grades high, the outfits clean, the swag intact and the achievements coming. May your intelligence take you places your style can only introduce you to. 😂🔥',
        scratch: scratchFor(
            'The Stylish Achiever',
            'Keep the swag, sharpen the mind and let your achievements do the talking.',
            'a glowing star low in the sky, a little left of centre.'
        )
    }
},
{
    id: 'person9',
    displayName: 'Dexter',
    secretCode: 'D1N5RV',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Dexter_chibi.svg', thinking: '', walking: 'assets/characters/Dexter_chibi_walking.svg', success: 'assets/characters/Dexter_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Wolf', emoji: '🐺', image: '', why: 'Principled, loyal and one of a kind.' },
    profile: {
        title: 'The Creative Original',
        stats: ['Optimism', 'Kindness', 'Playfulness', 'Courage', 'Generosity']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your gift.',
        prompt: 'Guide your character through the maze to the gift.',
        goal: 'gift',
        layout: [
            '#############',
            '#S#....G#...#',
            '#.###.###.#.#',
            '#...#.#...#.#',
            '###.#.#.###.#',
            '#*#.#...#...#',
            '#.#.#####.#.#',
            '#.#...#...#~#',
            '#.###.#.###~#',
            '#...*.~~#*..#',
            '#############'
        ]
    },
    secret: secretAt('s8'),
    message: {
        kicker: 'To The Creative Original 🎨',
        teaser: 'Psst, Dexter! I have something for you.',
        title: 'Dear Dexter,',
        body: `One thing I genuinely admire about you is the way you combine creativity with character. You are someone with a creative mind, particularly when it comes to digital skills and content creation, and I find it fascinating how you can turn ideas into something meaningful.

You have your own way of approaching things, and I respect the fact that you stand firmly by your principles. You are firm, disciplined and someone who knows what he believes in. Not everyone has that kind of conviction, and I hope you never lose the values that make you who you are.

I also appreciate your love for good company and the importance you place on mutual respect. You value people who understand the meaning of respect and give the same consideration they expect from others. I think that says something about the kind of relationships you appreciate and the standards you hold yourself and others to.

Beyond all that, there is something refreshing about the smile you carry. No matter what is happening, you always seem to find a way to wear it, and I hope life continues to give you countless reasons to do so.

I admire your intelligence, your creative abilities and your dedication to the things you do. I hope you never stop exploring your creativity, developing your skills and discovering new ways to express the ideas within your mind. The digital world is constantly evolving, and I believe there is so much more you can accomplish with your abilities.

I also pray that God continues to guide your steps, strengthen your convictions and open doors for you to explore the full extent of your potential. May you never have to compromise your principles to achieve greatness, and may your character always remain as remarkable as your talent.`,
        closing: 'Merry Christmas, Dexter!',
        finale: 'May your creativity know no limits, your principles remain unshaken and your smile never run out of reasons to exist. Keep creating, keep growing and keep being original. ❤️',
        scratch: scratchFor(
            'The Creative Original',
            'May your creativity know no limits and your principles never lose their foundation.',
            'a glowing star on the right side of the sky, lower down.'
        )
    }
},
{
    id: 'person10',
    displayName: 'Precious',
    secretCode: 'Z8C2PM',
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Precious_chibi.svg', thinking: '', walking: 'assets/characters/Precious_chibi_walking.svg', success: 'assets/characters/Precious_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Butterfly', emoji: '🦋', image: '', why: 'Free, colourful and beautifully herself.' },
    profile: {
        title: 'The Beautiful Free Spirit',
        stats: ['Dependability', 'Wisdom', 'Humour', 'Compassion']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your heart.',
        prompt: 'Guide your character through the maze to the heart.',
        goal: 'heart',
        layout: [
            '#############',
            '#S#.*.......#',
            '#.###.#####.#',
            '#.....#.....#',
            '#######.#####',
            '#....*#.#G..#',
            '#.#####.###.#',
            '#.#...~.#...#',
            '#~#.#####.###',
            '#~#.#*......#',
            '#~#.#######.#',
            '#~..........#',
            '#############'
        ]
    },
    secret: secretAt('s9'),
    message: {
        kicker: 'To The Beautiful Free Spirit 💃🏽',
        teaser: 'Psst, Precious! I have something for you.',
        title: 'Dear Precious,',
        body: `You are honestly one of those people who remind me that there is so much beauty in being different. Between your fashion sense, artistic side, dancing, skating and all the different interests you carry, you have a personality that is difficult to put into one box.

You are creative, intelligent, expressive and someone who clearly has an appreciation for the things that make life interesting. I admire how you embrace your interests and the different sides of yourself. There is something beautiful about someone who has so many ways of expressing who they are, and I hope you never lose that.

I also know that you are someone who feels deeply, values certain people and sometimes prefers the comfort of your own space. You have your own circle, your own pace and your own way of experiencing things. And I think that is perfectly fine. Not everyone needs to be everywhere or around everyone to be living a fulfilling life.

I hope you continue to embrace that emotional side of yourself without allowing it to become a burden. Being someone who feels deeply is not a weakness. It means you experience things with a certain depth, and I hope you learn to appreciate that part of yourself while also giving yourself the patience and kindness you deserve.

You have a wonderful mind, and I hope you never stop feeding it with knowledge, creativity and experiences that make you happy. Keep exploring your artistic side, discovering new interests and expressing yourself freely. The world would be a little less colourful if everyone were the same.

I am grateful to have crossed paths with you, and I hope the coming year gives you countless reasons to smile, dance, create, skate and enjoy the little things that make you happy.

May God continue to guide you, protect your heart and bless every beautiful thing you set out to do.`,
        closing: 'Merry Christmas, Precious!',
        finale: 'Never stop creating, feeling, expressing and being unapologetically yourself. May you always find beautiful ways to turn the things within you into something the world can see. Keep being your wonderful self! ❤️✨',
        scratch: scratchFor(
            'The Beautiful Free Spirit',
            'Never stop creating, feeling, expressing and being unapologetically yourself.',
            'a glowing star in the middle of the sky, a bit lower down.'
        )
    }
},
{
    id: 'person11',
    displayName: 'Ashley',
    secretCode: 'T7Y4KN',                       // replace with the real code
    theme: { primary: '', secondary: '', background: '' },
    character: {
        welcome: 'assets/characters/Ash_chibi.png', thinking: '', walking: 'assets/characters/Ash_chibi_walking.svg', success: 'assets/characters/Ash_chibi_celebration.svg',
        letterPoses: ['', '', '', '']
    },
    animal: { name: 'Horse', emoji: '🐴', image: '', why: 'Driven, graceful and built to go the distance.' },
    profile: {
        title: 'The Pursuit of Excellence',
        stats: ['Warmth', 'Wit', 'Courage', 'Creativity', 'Loyalty']
    },
    challenge: {
        type: 'maze',
        intro: 'Hi! Help me find my way to your star.',
        prompt: 'Guide your character through the maze to the star.',
        goal: 'star',
        layout: [
            '#############',
            '#S#.*.......#',
            '#.###.#####.#',
            '#.#.~.#G#...#',
            '#.#.###.#.###',
            '#.#.#*..#...#',
            '#.#.###.###.#',
            '#.#.#...#.~.#',
            '#.#.#.###.###',
            '#...#~~....*#',
            '#############'
        ]
    },
    secret: secretAt('s10'),
    message: {
        kicker: 'To The Determined Achiever 🌟',
        teaser: 'Psst, Ashley! I have something for you.',
        title: 'Dear Ashley,',
        body: `One thing I have come to appreciate about you is your ability to recognise what matters and give it your best. You enjoy socialising, spending time with people and experiencing the fun side of life, but when it is time to get serious about your education and responsibilities, you know how to show up.

You are someone who sets a standard for herself, and I admire the dedication you put into maintaining it. Your academic performance and the consistency with which you pursue excellence are things worth celebrating. It is not always easy to balance the different aspects of life, but you have shown that you know how to put your mind to something and work towards getting the results you desire.

I also understand that not every day comes easily. Sometimes things can get frustrating, and there are moments when you may feel overwhelmed or simply need some time to yourself. But what I find admirable is that those moments do not define you or stop you from pushing forward. You continue to strive for the best, and that says a lot about your character.

One thing I hope you remember is that you don't always have to be at your best to be doing well. You are allowed to have difficult days, make mistakes, feel frustrated and take a moment to catch your breath. None of those things takes away from your intelligence, your potential or the incredible things you are capable of achieving.

I am glad to have you as a friend, and I appreciate the opportunity to have crossed paths with you. I hope you continue to discover new things about yourself, build meaningful relationships and find happiness in the different experiences life brings your way.

As you step into another year, I pray that God continues to grant you wisdom, patience and strength. May your hard work produce beautiful results, may your efforts never be wasted, and may you find the courage to pursue everything you set your mind to.`,
        closing: 'Merry Christmas, Ashley!',
        finale: 'May you find joy in the journey, not just in the victories waiting at the finish line. Keep striving for excellence, keep believing in yourself and never forget that you are more than the results you achieve. Keep shining! ❤️🌹',
        scratch: scratchFor(
            'The Pursuit of Excellence',
            'May you find joy in the journey, not just in the victories waiting at the finish line.',
            'a glowing star on the far left edge of the sky, about a third of the way down.'
        )
    }
}
];