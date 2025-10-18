export const islamicIcebreakers = [
  "What inspired you to start looking for marriage?",
  "How do you practice your faith daily?",
  "What role does family play in your life?",
  "What are your goals for the next 5 years, Insha'Allah?",
  "How do you envision your ideal Islamic household?",
  "What qualities are most important to you in a spouse?",
  "How do you balance your deen and worldly responsibilities?",
  "What's your favorite Surah and why?",
  "How do you handle disagreements in relationships?",
  "What does a successful marriage mean to you?",
  "How important is continued Islamic education to you?",
  "What are your thoughts on raising children in today's world?",
  "How do you spend your free time?",
  "What values are non-negotiable for you in marriage?",
  "How do you practice gratitude and patience?",
];

export const conversationStarters = [
  "Tell me about your family traditions",
  "What's a typical day like for you?",
  "What are you passionate about?",
  "What makes you laugh the most?",
  "What's one thing you're working on improving?",
  "What's your favorite way to give back to the community?",
  "What book or lecture has impacted you recently?",
  "What's your idea of a perfect weekend?",
];

export const getRandomIcebreaker = (): string => {
  const all = [...islamicIcebreakers, ...conversationStarters];
  return all[Math.floor(Math.random() * all.length)];
};

export const getRandomIcebreakers = (count: number = 3): string[] => {
  const all = [...islamicIcebreakers, ...conversationStarters];
  const shuffled = all.sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};
