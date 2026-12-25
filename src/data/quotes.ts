export interface DailyQuote {
  text: string;
  author: string;
}

export const DAILY_QUOTES: DailyQuote[] = [
  { text: 'Plan a little. Grow a little. Live a lot.', author: 'Dear 2027' },
  { text: 'Small, gentle steps taken every day quietly move mountains.', author: 'Gentle Reminder' },
  { text: 'You do not have to win the whole year today—just tend to this one sunlit hour.', author: 'Morning Note' },
  { text: 'Consistency is simply returning to what matters, softly and without drama.', author: 'Daily Wisdom' },
  { text: 'Rest is not the opposite of progress; it is the soil where progress grows.', author: 'Autumn Journal' },
  { text: 'Every page you read and every problem you solve builds a steadier version of you.', author: 'Study Note' },
  { text: 'Enjoy the ordinary tea, the quiet desk, and the life happening right now.', author: 'Everyday Joy' },
  { text: 'Patience with yourself is the most productive habit you can keep.', author: 'Kindness Note' },
  { text: 'Show up for your future self in ways your present self can still smile about.', author: 'Dear 2027' },
  { text: 'A messy start beats a spotless someday.', author: 'Action Note' },
  { text: 'Let today be light enough to breathe in and meaningful enough to remember.', author: 'Golden Hour' },
  { text: 'Your effort counts even on the days nobody sees it.', author: 'Quiet Growth' },
  { text: 'Protect your mornings, soften your evenings, and let the middle flow.', author: 'Rhythm Note' },
  { text: 'Learning is not a race; it is a conversation between who you are and who you are becoming.', author: 'Reflection' },
  { text: 'Keep a tiny promise to yourself today. Trust grows from small proof.', author: 'Self-Trust' },
  { text: 'Some days are for sprinting, some days are for strolling, and all days count.', author: 'Steady Path' },
  { text: 'Your calm mind is one of your sharpest exam tools.', author: 'Study Calm' },
  { text: 'Notice one good thing before the day slips into night.', author: 'Gratitude' },
  { text: 'Progress rarely looks dramatic in the moment, only unmistakable in hindsight.', author: 'Long View' },
  { text: 'Take care of your body; it is the quiet home you carry into every dream.', author: 'Vitality' },
  { text: 'Do the honest bit of work in front of you, then release the rest.', author: 'Simplicity' },
  { text: 'You are allowed to be ambitious and peaceful at the exact same time.', author: 'Balance' },
  { text: 'Write down the little memories—they become the warmest chapters later.', author: 'Journal Note' },
  { text: 'Mistakes in a mock test are just lamps lighting the path ahead.', author: 'SSC CGL Note' },
  { text: 'Forty-five quiet minutes of practice a day can change a whole career.', author: 'Craft Note' },
  { text: 'Drink a glass of water, drop your shoulders, and begin again.', author: 'Reset' },
  { text: 'Nothing worth building asks for perfection—only warmth and return.', author: 'Patience' },
  { text: 'Leave a little room in every schedule for curiosity and laughter.', author: 'Living Well' },
  { text: 'Slow growth has the deepest roots.', author: 'Nature Note' },
  { text: 'You have already survived hard days; you are more capable than your worries say.', author: 'Courage' },
  { text: 'Good routines feel like kindness sent forward in time.', author: 'Habit Note' },
  { text: 'Even ten minutes of honest revision keeps the thread alive.', author: 'Momentum' },
  { text: 'Make your space gentle enough that you actually want to sit down and try.', author: 'Desk Note' },
  { text: 'Happiness hides inside small rituals done with attention.', author: 'Cozy Living' },
  { text: 'Forgive yesterday’s blank page; today is warm and unwritten.', author: 'Fresh Start' },
  { text: 'What you repeat becomes what you trust.', author: 'Steady Rhythm' },
  { text: 'A clear plan saves energy for living.', author: 'Dear 2027' },
  { text: 'Celebrate finishing the chapter, even if the day still feels imperfect.', author: 'Small Wins' },
  { text: 'Keep learning because it widens the world, not just your resume.', author: 'Curiosity' },
  { text: 'The best afternoon is one where you tried your best and still felt human.', author: 'Warm Reminder' },
  { text: 'Focus on one subject, one tab, one calm breath at a time.', author: 'Deep Work' },
  { text: 'Kind discipline carries you further than harsh pressure ever will.', author: 'Growth' },
  { text: 'Every photograph you save is a small love letter to your future self.', author: 'Memories' },
  { text: 'Take the long road home inside your own thoughts—there is no rush.', author: 'Unwind' },
  { text: 'Build a life that feels good on the inside, not only neat on a checklist.', author: 'Dear 2027' },
  { text: 'When energy is low, shrink the step instead of dropping the dream.', author: 'Grace' },
  { text: 'Your curiosity is a compass worth following.', author: 'Wonder' },
  { text: 'Consistency loves simplicity.', author: 'Minimalism' },
  { text: 'One honest hour of revision outweighs three hours of anxious scrolling.', author: 'Clarity' },
  { text: 'Let gratitude soften the sharp edges of an ambitious day.', author: 'Evening Note' },
];

export const JOURNAL_PROMPTS: string[] = [
  'What small moment made today feel warm or worthwhile?',
  'What did I learn today—about a subject, or about myself?',
  'Where did my energy feel highest, and what drained it?',
  'What is one gentle thing I am proud of completing today?',
  'If I could bottle one feeling from today, what would it be?',
  'What needs a little more kindness or simplicity tomorrow?',
  'What tiny step moved me closer to my 2027 vision?',
  'Describe something ordinary you noticed and appreciated today.',
];

export function getQuoteForDate(dateStr: string): DailyQuote {
  const [y, m, d] = dateStr.split('-').map(Number);
  const utc = Date.UTC(y, (m || 1) - 1, d || 1);
  const dayNum = Math.floor(utc / 86400000);
  const idx = Math.abs(dayNum) % DAILY_QUOTES.length;
  return DAILY_QUOTES[idx];
}
