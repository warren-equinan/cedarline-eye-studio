import type { ArticleSource } from "../types.ts";
import { mayaLinden } from "./authors.ts";
import { cover, h2, h3, ol, p, quote, ul } from "./blocks.ts";

export const eyeCareArticles: readonly ArticleSource[] = [
  {
    slug: "what-to-expect-at-your-eye-exam",
    title: "What to Expect at Your Eye Exam",
    summary:
      "A friendly walk through a routine eye exam, from the first questions at the desk to the conversation about your results.",
    category: "eye-care",
    tags: ["eye-exams", "visit-planning", "prescriptions"],
    publishedAt: "2026-01-14",
    author: mayaLinden,
    cover: cover(
      "what-to-expect-at-your-eye-exam",
      "Abstract green circles and arcs suggesting an eye chart seen from a distance",
    ),
    featured: true,
    popularity: 95,
    related: ["reading-your-prescription-card", "how-our-visit-planner-works", "building-good-eye-habits-with-kids"],
    content: [
      p(
        "Walking into an eye exam for the first time, or the first time in a while, can feel like a small mystery. You sit in a chair, someone asks you to read letters, and a series of lights and lenses appear. This guide explains the usual shape of a routine visit so that nothing about it feels like a surprise. Every studio works a little differently, so treat this as a general picture rather than a script.",
      ),
      h2("Before you arrive"),
      p(
        "A little preparation makes the visit smoother. Think about what you would like to ask, and jot down anything you have noticed about how you see during a normal week. Do your eyes feel tired by the evening? Do you hold your phone closer or further away than you used to? Small observations like these give the person examining your eyes useful context.",
      ),
      p("It also helps to bring a few practical items with you:"),
      ul(
        "Your current glasses, sunglasses or contact lens details, if you have them",
        "A list of any questions or topics you would like to talk through",
        "Any previous prescription or exam paperwork you can find",
        "A pair of sunglasses for the journey home, as some tests can leave you a little sensitive to bright light",
      ),
      h2("The conversation"),
      p(
        "Most visits begin with a chat. You will be asked about your daily routine, such as how long you spend at a screen, whether you drive, and what you like to do in your free time. This is not small talk. The way you use your eyes every day shapes the kind of eyewear that will suit you, so honest answers are the most helpful ones.",
      ),
      p(
        "You will also be asked about general health and about any family history that you know of. If you are not sure about something, just say so. It is perfectly fine to answer that you do not know.",
      ),
      h2("The tests themselves"),
      p(
        "A routine exam is usually made of several short checks. None of them should hurt, and each one looks at a different aspect of how your eyes work together.",
      ),
      h3("Reading the chart"),
      p(
        "The familiar letter chart helps the examiner understand how clearly you see at different distances. You read the smallest line you can, and then you are guided through a comparison of lens choices, often with the simple question of which looks clearer, one or two. There are no wrong answers. If two options look the same, you can say so.",
      ),
      h3("Looking at how the eyes work together"),
      p(
        "Your eyes are a team. The examiner may ask you to follow a small light or object with your eyes, or to look at targets while different lenses are placed in front of you. These checks show how comfortably your eyes cooperate when you read, work or look into the distance.",
      ),
      h3("A closer look at the eye itself"),
      p(
        "Instruments with bright lights and magnifying lenses allow the examiner to look at the front and the inside of your eyes. You may be asked to rest your chin on a support and keep very still for a few seconds. Some tests use a gentle puff of air or a soft glow of light. They are over quickly.",
      ),
      h2("Talking through your results"),
      p(
        "At the end of the visit you will have a conversation about what was found. This is the moment to ask anything that is on your mind. A good examiner explains results in everyday language and is happy to repeat or rephrase. If something needs further attention, they will tell you what the sensible next step is and why.",
      ),
      quote(
        "There is no such thing as a silly question in an eye exam. If something puzzles you, it is worth asking about.",
        "Maya Linden, Optometrist",
      ),
      p(
        "If your prescription has changed, you will usually be given a copy, and you can take your time choosing frames and lenses. If nothing has changed, that is useful information too, and it may simply mean that your next visit can be planned for a later date.",
      ),
      h2("How long does it take?"),
      p(
        "Plan for a visit that is unhurried. A routine exam often takes around half an hour to an hour, and a little extra time is helpful if you would also like to browse frames afterwards. Arriving a few minutes early lets you settle in, fill in any forms and relax before the first test.",
      ),
      h2("A few ways to feel at ease"),
      ol(
        "Tell the team if you feel nervous. They see this often and will happily slow down.",
        "Ask what each test is for. Knowing the purpose usually makes it feel simpler.",
        "Say so if something is uncomfortable, and the examiner can pause or adjust.",
        "Keep your questions for the end if you prefer, but do not leave without asking them.",
      ),
      p(
        "An eye exam is a conversation about how you see and how you live. The more you share, the more helpful it will be, and the easier it is to leave with eyewear and advice that fit your everyday life.",
      ),
    ],
  },
  {
    slug: "digital-eye-comfort-at-your-desk",
    title: "Digital Eye Comfort at Your Desk",
    summary:
      "Practical, low-effort habits for keeping your eyes comfortable through long days of screen work, from breaks to posture.",
    category: "eye-care",
    tags: ["screen-time", "eye-comfort", "workspace", "daily-habits"],
    publishedAt: "2026-03-09",
    author: mayaLinden,
    cover: cover(
      "digital-eye-comfort-at-your-desk",
      "Abstract rectangles in soft greens standing for screens on a calm desk",
    ),
    popularity: 92,
    related: ["lighting-your-home-workspace", "understanding-lens-options"],
    content: [
      p(
        "Many of us look at a screen for much of the working day, and then look at another one in the evening. Your eyes are built to be flexible, but they like variety. A few simple habits can make long periods of near work feel more comfortable. None of them is complicated, and most take only a few seconds.",
      ),
      h2("Take short, regular breaks"),
      p(
        "The most useful habit is also the simplest: look away from your screen from time to time. A popular guideline is the twenty twenty twenty routine. Every twenty minutes, look at something about twenty feet away for around twenty seconds. You do not need to be exact. The point is to let your eyes focus on something far away and to give them a pause from close work.",
      ),
      p(
        "If remembering is the hard part, a gentle reminder on your phone or a sticky note on the monitor can help. Many people find it easiest to link a break to something they already do, such as finishing an email, standing up for water, or ending a call.",
      ),
      h2("Remember to blink"),
      p(
        "When we concentrate on a screen, we tend to blink less often. Blinking spreads moisture over the surface of the eye, so it is worth noticing. Try a few slow, full blinks every so often, especially when your eyes feel dry or tired. Staying hydrated and avoiding a direct draught from a fan or air vent can also make a room more pleasant for your eyes.",
      ),
      h2("Set up your screen thoughtfully"),
      p(
        "The way your screen is placed makes a real difference to comfort. These adjustments cost nothing and are quick to try:",
      ),
      ul(
        "Place the screen about an arm's length from your eyes",
        "Position the top of the screen at or just below eye level, so you look slightly downward",
        "Reduce glare by turning the screen away from windows or by using a matte surface",
        "Match the screen brightness to the room instead of leaving it at maximum",
        "Increase text size if you notice yourself leaning forward to read",
      ),
      h2("Check your posture too"),
      p(
        "Eyes and body work together. If your head is craned forward or your shoulders are tight, the whole experience of looking at a screen can feel more tiring. Keep your feet supported, your back comfortable and your arms relaxed. Stand up and stretch at least once an hour.",
      ),
      h2("Talk to us about your setup"),
      p(
        "If your eyes regularly feel strained at the end of the day, mention it at your next visit. Describe your usual screen distance, the number of hours you spend working and the kind of lighting you have. This helps the team suggest lens options and everyday adjustments that suit your routine. Comfortable seeing is a combination of good habits, a thoughtful workspace and eyewear that fits how you really live.",
      ),
    ],
  },
  {
    slug: "protecting-your-eyes-from-the-sun",
    title: "Protecting Your Eyes From the Sun",
    summary:
      "Why sunglasses are about more than style, and what to look for in lenses, coverage and everyday sun habits.",
    category: "eye-care",
    tags: ["sun-protection", "daily-habits", "active-life", "lenses"],
    publishedAt: "2026-05-18",
    author: mayaLinden,
    cover: cover(
      "protecting-your-eyes-from-the-sun",
      "Abstract sun disc and rays in light green and cream tones",
    ),
    popularity: 81,
    related: ["eyewear-for-an-active-weekend", "packing-your-eyewear-for-travel", "understanding-lens-options"],
    content: [
      p(
        "A good pair of sunglasses feels like a luxury on a bright day, yet they are also a practical part of looking after your eyes. Sunlight reaches us in every season, not just in summer, and it bounces off water, pavement, snow and glass. Here is a short guide to choosing and using sun protection for your eyes.",
      ),
      h2("Why sunlight matters to your eyes"),
      p(
        "Sunlight contains ultraviolet light, which we cannot see but our eyes and the skin around them are exposed to every day. Bright light can also simply make it uncomfortable to look around, causing squinting and tiredness. Sunglasses help with both: they cut down glare and they can block ultraviolet light when they are made to do so.",
      ),
      h2("What to look for in sunglasses"),
      p(
        "Colour and darkness of a lens do not tell you whether it blocks ultraviolet light. A very dark lens without proper protection can even be a poor choice, because your pupils open wider behind it. Look for clear labelling that states the level of protection, and ask the team if you are unsure.",
      ),
      ul(
        "A label that confirms ultraviolet protection, rather than relying on tint alone",
        "Frames that sit close enough to the face and wrap far enough around to limit light entering from the sides",
        "Lenses large enough to cover the whole area around your eyes",
        "A fit that is comfortable at the nose and ears, so that you actually keep them on",
      ),
      h2("Options for people who wear glasses"),
      p(
        "If you wear prescription glasses, you do not have to choose between seeing clearly and enjoying the sun. Prescription sunglasses are made with your own lens powers. Some everyday lenses also darken outdoors and become clear again indoors, which can be convenient. Clip-on tinted covers are another option. Each has its own advantages, so it is worth talking through how and where you spend your time outside.",
      ),
      h2("Everyday sun habits"),
      p(
        "Good sun habits are simple. Keep a pair of sunglasses in your bag or by the door so they are always close. Wear them on overcast days when the glare is still bright, and when you are near water or reflective surfaces. A wide-brimmed hat adds a useful extra layer of shade. Children enjoy their own pair of sunglasses, and choosing a pair they like helps them wear them.",
      ),
      h2("Caring for your sunglasses"),
      p(
        "Scratched or dirty lenses are uncomfortable and distracting. Rinse with lukewarm water, clean with a soft cloth and keep them in a case when they are not on your face. Leaving them on a car dashboard in the heat is best avoided. A little care keeps the lenses clear and the frames in shape for much longer.",
      ),
    ],
  },
  {
    slug: "building-good-eye-habits-with-kids",
    title: "Building Good Eye Habits With Kids",
    summary:
      "Gentle, practical ideas for helping children look after their eyes, from time outdoors to screen routines and first eye exams.",
    category: "eye-care",
    tags: ["children", "daily-habits", "eye-exams", "screen-time"],
    publishedAt: "2026-08-03",
    author: mayaLinden,
    cover: cover(
      "building-good-eye-habits-with-kids",
      "Abstract stacked blocks and a rising arc in friendly green shades",
    ),
    popularity: 84,
    related: ["what-to-expect-at-your-eye-exam", "digital-eye-comfort-at-your-desk", "protecting-your-eyes-from-the-sun"],
    content: [
      p(
        "Children learn habits by watching and joining in, and eye care is no different. The routines you build when they are young often stay with them for life. You do not need special equipment or a strict timetable. A few relaxed habits, repeated often, are enough. This article offers general ideas, and it is not a substitute for advice from a qualified eye care professional about your own child.",
      ),
      h2("Make outdoor time a regular thing"),
      p(
        "Time spent outside gives children's eyes plenty of variety. They look far into the distance, follow moving objects and take in changing light. A walk to school, a trip to the park or a weekend in the garden all count. It is also a good moment to teach sun habits, such as wearing a hat or a comfortable pair of sunglasses on bright days.",
      ),
      h2("Create a calm routine around screens"),
      p(
        "Screens are part of modern childhood, for homework as much as for play. Rather than focusing on banning them, build a routine that gives eyes regular rests. Agree on simple rules together and keep them consistent.",
      ),
      ul(
        "Take a short break every so often to look out of a window or across the room",
        "Keep screens at a comfortable distance and avoid using them in a dark room",
        "Switch off screens well before bedtime and keep devices out of the bedroom",
        "Mix screen time with reading on paper, drawing, building and active play",
      ),
      h2("Look out for signs that a child may be struggling"),
      p(
        "Children rarely say that they cannot see well, because they often assume that everyone sees the same way they do. Notice small behaviours instead. Does your child sit very close to the television, tilt their head, rub their eyes often or avoid reading? Do they complain of tired eyes or headaches after school? None of these tell you what is happening, but each is a good reason to book a visit and ask.",
      ),
      h2("Plan regular eye exams"),
      p(
        "An eye exam for a child looks a little different from an adult's visit. The tests use pictures, shapes and games, and the team takes time to make the visit feel friendly. It helps to explain beforehand what will happen, in simple words, and to book a time of day when your child is rested and cheerful. Ask the team how often they suggest visits for your child, as this can depend on age and individual circumstances.",
      ),
      h3("Helping a child feel confident"),
      p(
        "Describe the exam as a chance to find out how their eyes are doing, not as a test they can fail. Let them ask questions, and let them hold the frames. Children who feel involved are much more likely to look forward to the next visit.",
      ),
      h2("Choosing eyewear children will wear"),
      p(
        "If your child does need glasses, the best pair is the one they are happy to wear. Let them choose between a few options that fit well. Children's frames should sit comfortably at the nose and ears, stay in place when they move and be sturdy enough to survive a busy day. A flexible frame and a retaining strap for sport can help. Make cleaning and storing the glasses part of the routine so that they last.",
      ),
      quote(
        "The best pair of glasses for a child is the pair they actually want to put on in the morning.",
        "Maya Linden, Optometrist",
      ),
      h2("Be a good example"),
      p(
        "Children copy what they see. If they notice you taking screen breaks, wearing sunglasses and attending your own eye exams, those habits seem normal to them. Share what you are doing and why, in simple terms, and keep the tone light. Looking after our eyes can be a small, cheerful part of family life.",
      ),
    ],
  },
];
