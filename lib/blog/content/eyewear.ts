import type { ArticleSource } from "../types.ts";
import { theoRamsey } from "./authors.ts";
import { cover, h2, h3, ol, p, quote, ul } from "./blocks.ts";

export const eyewearArticles: readonly ArticleSource[] = [
  {
    slug: "choosing-frames-for-your-face-shape",
    title: "Choosing Frames for Your Face Shape",
    summary:
      "A relaxed guide to finding frames that balance your features, suit your style and feel comfortable all day.",
    category: "eyewear",
    tags: ["frames", "fit-and-style", "eye-comfort"],
    publishedAt: "2026-02-11",
    author: theoRamsey,
    cover: cover(
      "choosing-frames-for-your-face-shape",
      "Abstract rounded and angular outlines in green tones, like frame shapes side by side",
    ),
    popularity: 88,
    related: ["understanding-lens-options", "eyewear-for-an-active-weekend", "caring-for-your-glasses"],
    content: [
      p(
        "Choosing a new pair of glasses is one of the more enjoyable parts of looking after your vision. Frames sit at the centre of your face every day, so it is natural to want them to feel like you. There are no strict rules, but a few ideas about shape, size and fit can make the search easier and more fun.",
      ),
      h2("Start with fit, then think about style"),
      p(
        "A frame that looks great but pinches, slips or leaves marks will end up in a drawer. Comfort comes first. Before you think about colour or shape, check the basics: the frame should rest evenly on the bridge of your nose, the arms should reach your ears without squeezing, and the lenses should sit in front of your eyes rather than too high or low. A skilled optician can adjust many of these details, so ask for help if something feels slightly off.",
      ),
      h2("Face shapes as a starting point"),
      p(
        "Many people find it helpful to think about their face shape as a starting point, with the idea of choosing frames that offer a pleasant contrast. Treat this as inspiration rather than a rulebook. Most faces are a mixture of shapes, and personal taste matters far more than any chart.",
      ),
      h3("Round faces"),
      p(
        "Angular or rectangular frames add definition and make a pleasing contrast to soft curves. Frames that are slightly wider than they are tall are often a good place to start.",
      ),
      h3("Square faces"),
      p(
        "Softer, rounded or oval frames can balance strong lines at the jaw and forehead. Thin or lightweight materials keep the overall look gentle.",
      ),
      h3("Oval faces"),
      p(
        "Oval faces are often described as versatile, as many frame shapes work well. This is a good chance to follow your instincts about colour and character.",
      ),
      h3("Heart-shaped faces"),
      p(
        "Frames that are a little lighter at the top, or that are wider at the bottom, can feel balanced. Rimless and lightly coloured styles often work nicely.",
      ),
      h2("Size, colour and material"),
      p(
        "Beyond shape, a few other qualities change the character of a frame. Larger frames feel bold and make a statement, while smaller ones feel quiet and precise. Warm tones such as tortoiseshell and soft brown often flatter many complexions, while clear and pale frames feel light. Metal frames are slim and sleek. Acetate offers rich colour and a more substantial look.",
      ),
      h2("Think about your day"),
      p(
        "Consider how and where you will wear your glasses. Frames for a desk job may differ from frames for a busy family life, a long commute or an active weekend. Think about whether you will wear them all day, and whether you need them to fold into a bag or stay put during exercise. Your prescription also plays a part: stronger lenses can be thicker, and some frame shapes handle that better than others. Your optician can explain the options in plain language.",
      ),
      h2("A simple try-on routine"),
      ol(
        "Pick three or four frames that appeal, from a range of shapes.",
        "Try each one, looking straight ahead and then turning your head gently from side to side.",
        "Check the fit at the nose, the ears and the temples.",
        "Take photos or ask someone you trust for a second opinion.",
        "Choose the pair that you keep reaching for, not the one you feel you should pick.",
      ),
      quote(
        "The right frame is the one you forget you are wearing, and then catch sight of in a mirror and smile.",
        "Theo Ramsey, Optician and Frame Stylist",
      ),
      p(
        "Take your time, enjoy the process and remember that frames can be adjusted. If something is not quite right after a few days of wearing them, come back and we will happily fine-tune the fit.",
      ),
    ],
  },
  {
    slug: "understanding-lens-options",
    title: "Understanding Your Lens Options",
    summary:
      "A plain-language tour of common lens types, materials and coatings, and the questions that help you choose well.",
    category: "eyewear",
    tags: ["lenses", "prescriptions", "screen-time", "sun-protection"],
    publishedAt: "2026-04-06",
    author: theoRamsey,
    cover: cover(
      "understanding-lens-options",
      "Abstract overlapping lens-shaped circles in layered greens",
    ),
    popularity: 76,
    related: ["reading-your-prescription-card", "choosing-frames-for-your-face-shape", "digital-eye-comfort-at-your-desk"],
    content: [
      p(
        "When you pick up new glasses, the frame is what people see, but the lenses do the real work. Lenses come in many types, materials and finishes, and the choices can feel like a lot at the counter. This guide explains the most common options in everyday language, so that you can arrive at your visit with a clearer idea of what to ask.",
      ),
      h2("Lens designs"),
      p(
        "The design of a lens describes how it is shaped to help you see at different distances. Your prescription and your daily routine decide which one is most suitable, so it is worth describing both to the team.",
      ),
      h3("Single vision"),
      p(
        "A single vision lens has one power across the whole lens. It is the most common design and is used for seeing at one distance, such as distance, reading or computer work. Some people have separate pairs for different tasks.",
      ),
      h3("Bifocal and varifocal"),
      p(
        "Some lenses combine more than one power in the same pair of glasses, so that you can look at different distances without changing glasses. Bifocals have a visible dividing line between two areas. Varifocals, sometimes called progressives, blend the areas smoothly with no line. Varifocals can take a little time to get used to, as you learn to move your head and eyes to find the clearest zone. The team can walk you through what to expect.",
      ),
      h3("Task-focused lenses"),
      p(
        "Some lenses are designed with particular activities in mind, such as extended work at a computer or reading at close range. If you spend a long time at a desk, ask whether an option designed for that distance would suit you.",
      ),
      h2("Lens materials"),
      p(
        "Materials affect weight, thickness, durability and look. The common options include:",
      ),
      ul(
        "Standard plastic, which is light, affordable and suitable for many prescriptions",
        "High-index plastic, which allows thinner and lighter lenses when a prescription is stronger",
        "Polycarbonate and similar impact-resistant materials, which are popular for children, sport and safety eyewear",
        "Glass, which is scratch resistant but heavier and less common today",
      ),
      h2("Coatings and treatments"),
      p(
        "Coatings are thin layers added to the surface of a lens. They can make everyday life a little more comfortable, but they are not all necessary for everyone.",
      ),
      ul(
        "Anti-reflective coating reduces reflections on the lens, which can make night driving and screen use more comfortable and makes your eyes more visible in photos",
        "Scratch-resistant coating adds a hard layer to help the surface last",
        "Ultraviolet filtering protects your eyes from sunlight that you cannot see",
        "Water and smudge repellent coating makes the lenses easier to clean",
        "Light-adaptive lenses darken outdoors and clear up again inside",
        "Tints add colour for sunglasses or a particular look",
      ),
      h2("Questions to ask"),
      p("A few helpful questions can turn a long list into a clear choice:"),
      ol(
        "How will I mainly use these glasses, at a desk, outdoors, driving, or all day?",
        "How thick and heavy will the lenses be in this frame?",
        "What care do the coatings need, and how long should they last?",
        "Is there an option I could try and return to the team about if it feels unusual?",
        "Does my frame choice limit any lens options?",
      ),
      h2("Frames and lenses work together"),
      p(
        "Frame size and shape have an influence on the lens. Very large frames can make some lenses thicker at the edge, and wrap-around styles suit only some prescriptions. It is much easier to choose both at the same time, so ask your optician to guide you through the combination.",
      ),
      h2("Adjusting to new lenses"),
      p(
        "A new prescription or a new lens design can feel strange at first. Straight lines might look a little different, or you may notice that you need to move your head more. Give your eyes a few days to adjust, and wear the glasses as recommended. If something still feels uncomfortable after that, get in touch with the team. That is what aftercare is for, and small adjustments are often all that is needed.",
      ),
      p(
        "Choosing lenses is a conversation, not a test. Share how you live, ask plenty of questions, and let the team put the options in simple terms. The best lens is the one that suits your day and feels natural from the first morning.",
      ),
      quote(
        "Tell us about your day and we will help match the lens to it, rather than the other way around.",
        "Theo Ramsey, Optician and Frame Stylist",
      ),
    ],
  },
  {
    slug: "caring-for-your-glasses",
    title: "Caring for Your Glasses",
    summary:
      "Simple cleaning, storage and adjustment habits that keep your lenses clear and your frames comfortable for years.",
    category: "eyewear",
    tags: ["eyewear-care", "lenses", "frames", "daily-habits"],
    publishedAt: "2026-06-22",
    author: theoRamsey,
    cover: cover(
      "caring-for-your-glasses",
      "Abstract cloth-like waves and a small circle in pale green and cream",
    ),
    popularity: 64,
    related: ["packing-your-eyewear-for-travel", "understanding-lens-options"],
    content: [
      p(
        "Your glasses are something you wear every day, so a little care goes a long way. A few small habits keep lenses clear, protect their coatings and help frames hold their shape. None of this takes more than a minute.",
      ),
      h2("Cleaning your lenses"),
      p(
        "Dust and grit cause the most damage when they are rubbed across a dry lens, so the first step is always to rinse. Hold the glasses under lukewarm running water, add a small drop of mild washing-up liquid if needed, and rub gently with your fingertips. Then dry with a clean, soft microfibre cloth.",
      ),
      p("Some things are best avoided because they can harm lenses and coatings:"),
      ul(
        "Wiping dry lenses with your shirt, tissues or kitchen paper",
        "Household glass cleaners and strong solvents",
        "Very hot water",
        "Breathing on the lenses and rubbing them hard",
      ),
      h2("Storing your glasses"),
      p(
        "When you are not wearing them, keep your glasses in a case. Fold the arms in and avoid putting them lens-down on a surface. A bag, pocket or car dashboard without a case invites scratches, bends and heat. Having a case in every place where you usually take your glasses off, such as the bedside or the desk drawer, makes this a habit.",
      ),
      h2("Taking them on and off"),
      p(
        "Use both hands to put on and remove glasses. Pulling them off with one hand slowly stretches the frame out of shape and loosens the arms. If your glasses often sit crooked or slide down your nose, they probably need an adjustment rather than a push back into place.",
      ),
      h2("Check your fit"),
      p(
        "Frames can shift over time, and a gentle professional adjustment makes a big difference to comfort. Drop in any time and the team can tighten screws, adjust nose pads and straighten arms, usually while you wait. A visit to check on your glasses every so often is a good habit.",
      ),
      h2("Small repairs and spares"),
      p(
        "A loose screw or a bent nose pad is quick to put right, so do not wait until the lens pops out. Keep a spare pair of glasses, if you can, for the day something goes wrong. Many people also keep a small lens cloth in each bag and coat, which makes it easy to clean your glasses properly wherever you are, instead of reaching for whatever is nearby.",
      ),
      p(
        "With simple care, your glasses will stay clearer and more comfortable for longer, and they will look good too.",
      ),
    ],
  },
  {
    slug: "reading-your-prescription-card",
    title: "Reading Your Prescription Card",
    summary:
      "A guide to the abbreviations, numbers and columns on a glasses prescription, and what to ask when something is unclear.",
    category: "eyewear",
    tags: ["prescriptions", "lenses", "eye-exams"],
    publishedAt: "2026-09-14",
    author: theoRamsey,
    cover: cover(
      "reading-your-prescription-card",
      "Abstract grid of small squares and horizontal bars like columns on a card",
    ),
    popularity: 79,
    related: ["understanding-lens-options", "what-to-expect-at-your-eye-exam"],
    content: [
      p(
        "After an eye exam, you may be handed a small card or printout covered in abbreviations and numbers. It can look like a secret code, but each part has a simple meaning. This guide explains the common layout so that you can follow what is written. Prescriptions vary between countries and clinics, so your own copy may look a little different.",
      ),
      h2("The two rows"),
      p(
        "Most prescriptions have one row for each eye. The right eye is often shown as OD, from the Latin for right eye, and the left eye as OS. You may also see RE and LE for right and left. Sometimes a third abbreviation, OU, refers to both eyes together.",
      ),
      h2("The columns"),
      p(
        "Each column describes a different part of the lens power. Here is what the usual columns mean:",
      ),
      ul(
        "Sphere, often written SPH, is the main power of the lens. A plus sign and a minus sign point in different optical directions, and the number shows how strong the power is.",
        "Cylinder, written CYL, is an additional power used when the surface of the eye is shaped a little more like a rugby ball than a football.",
        "Axis tells the lab the angle at which the cylinder power is placed. It is a number between 1 and 180 degrees.",
        "Add is an extra power for close work that is used in reading, bifocal or varifocal lenses.",
        "Prism and base are used for some people whose eyes need help working together. Not every prescription includes them.",
      ),
      h2("Pupillary distance"),
      p(
        "You may also see a measurement called pupillary distance, often written PD. This is the distance between the centres of your pupils, in millimetres. It tells the lab where to centre the lenses in the frame so that you look through the middle of them. A PD can be measured at the studio, and the team will usually do so when you choose frames.",
      ),
      h2("Things that are not on the card"),
      p(
        "A prescription tells the lab about the power of your lenses, but it does not tell the whole story. Lens materials, coatings and designs are all separate decisions. It also does not replace the conversation you had at your exam. If you would like to know more about your results, ask for a clear explanation.",
      ),
      h2("Expiry dates and copies"),
      p(
        "Prescriptions usually show the date of the exam and often an expiry date. Keep a copy in a safe place, and take a photo as a backup. Ask the team whether the copy you hold is suitable to share with another supplier, as practices on this vary.",
      ),
      h2("Questions worth asking"),
      ol(
        "Has my prescription changed since last time, and what does that mean for my day?",
        "Which of these numbers are for distance and which are for close work?",
        "Do I need different glasses for different tasks?",
        "When should I come back for my next visit?",
      ),
      p(
        "A prescription is simply a record of how your lenses should be made, and you are always welcome to ask for it to be explained.",
      ),
    ],
  },
];
