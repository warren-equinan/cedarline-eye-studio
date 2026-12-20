import type { ArticleSource } from "../types.ts";
import { priyaWhitcombe, theoRamsey } from "./authors.ts";
import { cover, h2, ol, p, quote, ul } from "./blocks.ts";

export const lifestyleArticles: readonly ArticleSource[] = [
  {
    slug: "packing-your-eyewear-for-travel",
    title: "Packing Your Eyewear for Travel",
    summary:
      "A calm checklist for taking glasses, sunglasses and spares on the road, so a trip never starts with a missing pair.",
    category: "lifestyle",
    tags: ["travel", "eyewear-care", "frames", "sun-protection"],
    publishedAt: "2026-07-08",
    author: priyaWhitcombe,
    cover: cover(
      "packing-your-eyewear-for-travel",
      "Abstract suitcase-like rectangle and winding path in warm greens and cream",
    ),
    popularity: 59,
    related: ["caring-for-your-glasses", "protecting-your-eyes-from-the-sun", "eyewear-for-an-active-weekend"],
    content: [
      p(
        "Travel is a good moment to think about your eyewear. A broken pair or a missing case can interrupt a trip, and it is not always easy to find a replacement in an unfamiliar place. A little planning before you leave keeps your glasses safe and your days comfortable.",
      ),
      h2("Make a short eyewear checklist"),
      p("Before you close the bag, run through a quick list:"),
      ul(
        "Your main glasses, in a sturdy case that you can reach easily",
        "A pair of sunglasses, with your prescription if you use one",
        "A spare pair of glasses, or at least a copy of your prescription",
        "A lens cloth and a small bottle of lens cleaning spray that is suitable for your lenses",
        "A small screwdriver kit for loose screws, if you are comfortable using one",
      ),
      h2("Keep your glasses close"),
      p(
        "Carry your glasses with you rather than checking them into a hold bag. If you are wearing them during the journey, put them in their case whenever you fall asleep. Avoid leaving them loose in a coat pocket, a seat pocket or a bag where they can be crushed. A hard case offers more protection than a soft pouch.",
      ),
      h2("Keep a copy of your prescription"),
      p(
        "Store a photo of your prescription on your phone and keep a printed copy in your luggage. If something does go wrong, having your details to hand makes it far easier to arrange a replacement. Tell the team before you leave if you will be away for a long time, and they can suggest sensible backups.",
      ),
      h2("Think about the climate"),
      p(
        "Different places bring different conditions. Bright, reflective environments such as beaches and snow call for sunglasses with good coverage. A hot car or a humid climate can be hard on frames and coatings, so keep your glasses out of direct heat. Moving from a cold outdoors to a warm room can make lenses mist up briefly, which a soft cloth quickly clears.",
      ),
      h2("Enjoy the trip"),
      p(
        "With your eyewear organised, you can focus on enjoying the journey. Keep your case in the same pocket each time, make cleaning a part of your daily routine, and your glasses will return home in the same condition they left.",
      ),
    ],
  },
  {
    slug: "lighting-your-home-workspace",
    title: "Lighting Your Home Workspace",
    summary:
      "How to arrange lamps, windows and screens so that a home desk feels bright, balanced and comfortable to look at.",
    category: "lifestyle",
    tags: ["workspace", "eye-comfort", "screen-time", "daily-habits"],
    publishedAt: "2026-10-12",
    author: priyaWhitcombe,
    cover: cover(
      "lighting-your-home-workspace",
      "Abstract lamp-like circle casting soft bands of light across layered green shapes",
    ),
    popularity: 70,
    related: ["digital-eye-comfort-at-your-desk", "understanding-lens-options"],
    content: [
      p(
        "Working or studying from home often means making do with whatever corner is free. Lighting is easy to overlook, yet it shapes how comfortable it feels to look at your work for hours. You do not need a designer or a big budget. A handful of small changes can make a desk feel far more pleasant.",
      ),
      h2("Start with daylight"),
      p(
        "Natural light is a pleasure to work in, but it needs managing. Place your desk so that windows are to the side of your screen rather than directly behind or in front of it. A window behind the screen can cause glare on the display, and one in front of you can leave your eyes squinting against the brightness. Light curtains or blinds let you soften the light when the sun is low.",
      ),
      h2("Add a thoughtful lamp"),
      p(
        "A single bright ceiling light can leave shadows and uneven patches. A desk lamp gives you control. Choose one with an adjustable arm or head, and position it so that light falls on your work without shining into your eyes or reflecting off the screen. If you are right-handed, place the lamp on the left to avoid casting a shadow with your hand, and the reverse if you are left-handed.",
      ),
      h2("Balance the room"),
      p(
        "Your eyes feel most at ease when the brightness of your screen is similar to the brightness of the room around it. A bright screen in a dark room, or a dim screen in a sunny room, makes your eyes keep adjusting. Try these small tweaks:",
      ),
      ol(
        "Switch on a soft background light so the room is not much darker than the screen.",
        "Adjust screen brightness until white areas look neither glaring nor grey.",
        "Use a warmer light in the evening if you find it more relaxing.",
        "Avoid placing the screen in front of a bright wall or a window.",
      ),
      h2("Reduce reflections"),
      p(
        "Shiny surfaces create reflections that distract and tire your eyes. A matte desk surface, a screen that you can tilt and a lamp angled to the side all help. If you wear glasses, a coating that reduces reflections on the lenses may also add comfort, and it is worth asking about at your next visit.",
      ),
      quote(
        "A good workspace should feel quiet to the eyes. If you notice the light, it probably needs adjusting.",
        "Priya Whitcombe, Studio Manager",
      ),
      h2("Take a look around"),
      p(
        "Take a minute to sit at your desk at different times of day. Notice when glare appears, when shadows fall and when you find yourself leaning in. Make one change at a time and see how it feels. Comfortable lighting is a personal thing, so trust what feels right for you.",
      ),
    ],
  },
  {
    slug: "eyewear-for-an-active-weekend",
    title: "Eyewear for an Active Weekend",
    summary:
      "Ideas for keeping glasses and sunglasses secure and comfortable while you run, ride, hike or play.",
    category: "lifestyle",
    tags: ["active-life", "frames", "sun-protection", "fit-and-style"],
    publishedAt: "2026-11-05",
    author: theoRamsey,
    cover: cover(
      "eyewear-for-an-active-weekend",
      "Abstract diagonal lines and a rising hill shape in bright and deep greens",
    ),
    popularity: 52,
    related: ["protecting-your-eyes-from-the-sun", "choosing-frames-for-your-face-shape", "packing-your-eyewear-for-travel"],
    content: [
      p(
        "A weekend of movement is good for the mind and the body, but it can be hard on eyewear. Sweat, bumps and wind all test frames. With the right choices, you can enjoy your favourite activities without fussing with your glasses every few minutes.",
      ),
      h2("Look for a secure fit"),
      p(
        "The most important quality for an active frame is that it stays where you put it. Look for nose pads that grip comfortably and arms that curve gently around the ears. Some sport frames have soft, textured ends on the arms that help them hold on. A small adjustment by an optician often makes a big difference.",
      ),
      h2("Choose durable materials"),
      p(
        "Light, flexible frames cope with bumps and travel better than delicate ones. Impact-resistant lenses are a popular choice for sports, and the team can explain what is available for your prescription. Wrap-around shapes add coverage against wind and bright light, though they suit some prescriptions better than others.",
      ),
      h2("Small extras that help"),
      ul(
        "A retaining strap keeps glasses in place during fast movement",
        "A hard case in your bag protects them between activities",
        "A spare lens cloth handles sweat and splashes",
        "A hat with a brim shades your eyes and cuts glare",
      ),
      h2("Consider contact lenses or sports eyewear"),
      p(
        "Some people prefer other options for particular activities. If you are curious, bring it up at your next visit, and the team can talk through what might suit your sport and your eyes. Always follow the guidance you are given for wearing and caring for any eyewear.",
      ),
      h2("Look after them afterwards"),
      p(
        "Active days leave sweat, sunscreen and dust on lenses and frames. Rinse your glasses in lukewarm water at the end of the day, dry them with a clean cloth and check that the nose pads and arms still sit comfortably. Salt and moisture can build up on frames, so a regular gentle rinse keeps them fresh. If something feels loose or bent after a tumble, pop in and ask the team to look it over before your next outing.",
      ),
      h2("Match the eyewear to the plan"),
      p(
        "A quiet walk, a cycle ride and a game of football each ask something different of your eyewear. Before a big outing, think about the light, the speed and the likelihood of knocks, and choose the pair that handles them best. Keeping a dedicated pair for activities means that your everyday frames stay safe at home.",
      ),
      p(
        "Choose something that feels secure, comfortable and a little bit stylish, and spend your weekend looking at the view instead of your frames.",
      ),
    ],
  },
];
