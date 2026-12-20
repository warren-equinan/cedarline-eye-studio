import type { ArticleSource } from "../types.ts";
import { priyaWhitcombe } from "./authors.ts";
import { cover, h2, ol, p, quote, ul } from "./blocks.ts";

export const studioUpdateArticles: readonly ArticleSource[] = [
  {
    slug: "meet-the-cedarline-team",
    title: "Meet the Cedarline Team",
    summary:
      "An introduction to the people behind the studio and the calm, unhurried way we like to look after our visitors.",
    category: "studio-updates",
    tags: ["studio", "eye-exams", "fit-and-style"],
    publishedAt: "2026-01-28",
    author: priyaWhitcombe,
    cover: cover(
      "meet-the-cedarline-team",
      "Abstract overlapping circles in soft green and cream suggesting a group of people",
    ),
    popularity: 48,
    related: ["what-to-expect-at-your-eye-exam", "how-our-visit-planner-works"],
    content: [
      p(
        "Every studio has its own personality, and ours comes from the people who work here. We are a small team with different skills, and we share one aim: to make looking after your eyes feel friendly, clear and unhurried. Here is a short introduction.",
      ),
      h2("Maya Linden, optometrist"),
      p(
        "Maya leads our eye exams. She is known for her patient explanations and for making every test feel simple. Visitors often say that she makes them feel at ease from the first question. She is happiest when someone leaves the room understanding something that had puzzled them.",
      ),
      h2("Theo Ramsey, optician and frame stylist"),
      p(
        "Theo helps visitors choose frames and lenses that suit their faces, their prescriptions and their routines. He enjoys the moment someone tries on a pair and smiles. He also looks after fittings and adjustments, so a quick drop-in to tighten a screw is always welcome.",
      ),
      h2("Priya Whitcombe, studio manager"),
      p(
        "Priya keeps the studio running smoothly, from the first welcome to the last follow-up. She writes about our news and looks after the day-to-day life of the studio, so she is the person behind the planner and the articles you read on this blog.",
      ),
      h2("How we like to work"),
      ul(
        "Explain things in everyday language and take questions at any point",
        "Never rush a visit or an exam",
        "Treat every visitor as an individual, not a number on a chart",
        "Offer honest advice about what you really need",
      ),
      h2("What visitors can expect"),
      p(
        "A visit to the studio is meant to feel more like a conversation than a procedure. We start by asking how you use your eyes in daily life, whether that is at a desk, behind the wheel, with a book or out on a trail. Then we talk through the options in plain terms, show you what is possible and leave the choices with you. There is no pressure to decide on the spot, and you are always welcome to take time to think.",
      ),
      h2("Say hello"),
      p(
        "We would love you to get to know us. Browse our services, try the visit planner on the home page, and read through the articles in this blog for general information about eyes and eyewear. We hope that you find them friendly, clear and useful.",
      ),
    ],
  },
  {
    slug: "how-our-visit-planner-works",
    title: "How Our Visit Planner Works",
    summary:
      "A quick tour of the service finder and visit planner on our website, and how to prepare a plan to bring to the studio.",
    category: "studio-updates",
    tags: ["studio", "visit-planning", "technology"],
    publishedAt: "2026-04-27",
    author: priyaWhitcombe,
    cover: cover(
      "how-our-visit-planner-works",
      "Abstract stepping stones and a path of connected dots in several greens",
    ),
    popularity: 55,
    related: ["what-to-expect-at-your-eye-exam", "meet-the-cedarline-team"],
    content: [
      p(
        "Our home page includes two small tools designed to make a visit easier to picture: the service finder and the visit planner. They are there to help you think through what you would like to do, so that you arrive with a clear idea and a few good questions. This is a sample studio, so no appointments are collected or confirmed, and nothing you choose is sent anywhere. Here is how the tools work.",
      ),
      h2("Finding the right service"),
      p(
        "The service finder lets you browse what the studio offers. You can read a short description of each service, see roughly how long it takes and compare services side by side. When one sounds right, you can choose it, and the planner picks it up from there. It is simply a way of exploring at your own pace.",
      ),
      h2("Shaping your visit"),
      p(
        "The visit planner helps you think about when and how you would like to come in. You can follow a few simple steps:",
      ),
      ol(
        "Choose the service you are interested in.",
        "Pick a day that suits you from the days the studio is open.",
        "Choose a part of the day, such as the morning or the afternoon.",
        "Work through the preparation checklist, ticking off what you have ready.",
        "Read the summary of your preferences at the end.",
      ),
      h2("Remembered on your own device"),
      p(
        "Your preferences are kept in your browser, on your own device, so that they are still there when you come back. They are not shared with the studio. You can change them whenever you like, and clearing your browser data removes them.",
      ),
      h2("Links that remember a service"),
      p(
        "The page address can carry the service you chose, so a link can open the planner with that service already selected. This is handy if you want to send yourself a reminder or show a friend what you have in mind. The link describes the service only. It holds no personal details.",
      ),
      quote(
        "A plan does not need to be perfect. It just gives you a calm place to start thinking about your visit.",
        "Priya Whitcombe, Studio Manager",
      ),
      h2("Using it as a checklist"),
      p(
        "Many people find the preparation list the most useful part. Bringing your current glasses, any recent prescription and a few written questions makes any eye care visit more relaxed, wherever it takes place. We hope the tools make planning feel light and simple.",
      ),
    ],
  },
  {
    slug: "holiday-season-at-the-studio",
    title: "The Holiday Season at the Studio",
    summary:
      "How to plan ahead for the busy end of the year, from thinking about your visit early to remembering a spare pair before you travel.",
    category: "studio-updates",
    tags: ["studio", "visit-planning", "eyewear-care", "fit-and-style"],
    publishedAt: "2026-12-10",
    author: priyaWhitcombe,
    cover: cover(
      "holiday-season-at-the-studio",
      "Abstract circles like lanterns on gently curving lines in green and cream",
    ),
    popularity: 41,
    related: ["packing-your-eyewear-for-travel", "how-our-visit-planner-works"],
    content: [
      p(
        "The last weeks of the year are busy for everyone. People tidy up loose ends, prepare for trips and think about gifts. A little planning helps everything run smoothly, and we want to share a few friendly tips for the season, whether or not you are planning to visit the studio.",
      ),
      h2("Plan ahead"),
      p(
        "If you would like to visit before the end of the year, think about it early. Use the visit planner on our home page to decide which service you are interested in and which day and part of the day you prefer. Check the studio hours shown beside the planner, as they can differ between weekdays, Saturdays and Sundays. Mornings and midweek days are often calmer than the days closest to a holiday.",
      ),
      h2("Before you travel"),
      p(
        "If you are going away, take a moment to check your eyewear. Is your glasses case sturdy? Do you have a spare pair, or at least a copy of your prescription? A quick adjustment before you leave can save a lot of trouble later. Our article on packing eyewear for travel is a good place to start.",
      ),
      h2("Thinking about a gift"),
      p(
        "Eyewear can be a thoughtful gift, though it is a very personal one, because frames and lenses need to fit the person who wears them. Many people prefer to choose their own, so consider offering the experience of a visit and a relaxed browse through frames rather than picking a pair for them. If you are not sure what would suit someone, a small accessory such as a good case or a soft cleaning cloth is always welcome.",
      ),
      h2("Keep your routine simple"),
      p(
        "Busy weeks are when small habits slip. Keep your glasses in their case at night, give the lenses a gentle rinse and wipe, and take short screen breaks if the holidays bring long evenings in front of a device. These little routines cost almost no time and keep your eyes feeling comfortable through a hectic stretch.",
      ),
      h2("A note of thanks"),
      p(
        "Thank you to everyone who read our articles and used the planner this year. We enjoyed sharing ideas about frames, lenses and everyday eye comfort, and we hope some of them proved useful. We wish you a calm and happy season and look forward to sharing more in the new year.",
      ),
    ],
  },
];
