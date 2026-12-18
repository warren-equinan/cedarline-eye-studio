export const preparationItems = [
  "Bring your current glasses, if you use them.",
  "Bring any recent prescription you want to discuss.",
  "Write down questions you would like to ask.",
] as const;

export const openingHours = [
  { days: "Monday–Friday", time: "9:00 AM–6:00 PM" },
  { days: "Saturday", time: "10:00 AM–4:00 PM" },
  { days: "Sunday", time: "Closed" },
] as const;
