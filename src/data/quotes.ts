export interface DailyQuote {
  text: string;
  author: string;
}

/**
 * 120+ curated quotes spanning life philosophy, Carpe Diem, courage,
 * facing embarrassment, resilience, stoicism, wonder, love, creativity,
 * learning, rest, and ordinary everyday joy.
 */
export const DAILY_QUOTES: DailyQuote[] = [
  // Carpe Diem & Living Fully
  { text: 'Carpe diem — seize the day, trusting as little as possible in tomorrow.', author: 'Horace' },
  { text: 'How we spend our days is, of course, how we spend our lives.', author: 'Annie Dillard' },
  { text: 'Tell me, what is it you plan to do with your one wild and precious life?', author: 'Mary Oliver' },
  { text: 'Plan a little. Grow a little. Live a lot.', author: 'Dear 2027' },
  { text: 'Do not wait for your life to become easy before you decide to enjoy it.', author: 'Life Note' },
  { text: 'You only get this exact Tuesday once. Let a little sunlight touch it.', author: 'Carpe Diem' },
  { text: 'To live is the rarest thing in the world. Most people exist, that is all.', author: 'Oscar Wilde' },
  { text: 'Not every day has to be legendary. Some days just need to be lived with open eyes.', author: 'Everyday Philosophy' },
  { text: 'Collect mornings, slow walks, good meals, and honest laughter.', author: 'Living Well' },
  { text: 'One day you will look back and realize these ordinary days were the good ones.', author: 'Warm Reminder' },

  // Facing Embarrassment, Awkwardness & the World
  { text: 'The price of being seen trying is a few awkward moments. Pay it proudly.', author: 'Courage Note' },
  { text: 'Almost nobody is replaying your embarrassing moment tonight — they are busy thinking about their own.', author: 'Honest Truth' },
  { text: 'To be cringe is to be free. Laugh softly at yourself and walk right back in.', author: 'Modern Philosophy' },
  { text: 'You cannot grow a brave life if you refuse to look foolish for five minutes.', author: 'Fearless Note' },
  { text: 'Embarrassment is just the toll you pay on the road to becoming confident.', author: 'Life Note' },
  { text: 'Even the people you admire stumble over words, spill coffee, and start over.', author: 'Humanity' },
  { text: 'If you are brave enough to say the wrong answer out loud, you are brave enough to learn anything.', author: 'Courage' },
  { text: 'Do not shrink yourself to avoid being noticed. The world already has enough quiet apologies.', author: 'Presence' },
  { text: 'Shake off the awkwardness like dust off your sleeves. Tomorrow does not remember it.', author: 'Fresh Start' },
  { text: 'Confidence is not never feeling embarrassed; it is knowing you will survive it easily.', author: 'Self-Trust' },

  // Stoicism, Resilience & Facing Hard Days
  { text: 'We suffer more often in imagination than in reality.', author: 'Seneca' },
  { text: 'You have power over your mind — not outside events. Realize this, and you will find strength.', author: 'Marcus Aurelius' },
  { text: 'The obstacle is the way.', author: 'Marcus Aurelius' },
  { text: 'First say to yourself what you would be; and then do what you have to do.', author: 'Epictetus' },
  { text: 'He who has a why to live can bear almost any how.', author: 'Friedrich Nietzsche' },
  { text: 'No tree becomes rooted and sturdy unless many a wind assails it.', author: 'Seneca' },
  { text: 'Even the longest night cannot stop the morning from arriving.', author: 'Resilience' },
  { text: 'You have survived 100% of your hardest days so far. That is a solid track record.', author: 'Perspective' },
  { text: 'Fall seven times, stand up eight.', author: 'Japanese Proverb' },
  { text: 'When the storm feels huge, focus on taking the next honest step right under your feet.', author: 'Steadiness' },
  { text: 'Rock bottom is sometimes just solid ground to push back off from.', author: 'Starting Over' },
  { text: 'Hard seasons do not last forever, even when they pretend they will.', author: 'Hope' },

  // Life Philosophy & Meaning
  { text: 'The unexamined life is not worth living.', author: 'Socrates' },
  { text: 'Knowing yourself is the beginning of all wisdom.', author: 'Aristotle' },
  { text: 'In the midst of winter, I found there was, within me, an invincible summer.', author: 'Albert Camus' },
  { text: 'One must imagine Sisyphus happy — joy can live inside the effort itself.', author: 'Camus Note' },
  { text: 'Be patient toward all that is unsolved in your heart and try to love the questions themselves.', author: 'Rainer Maria Rilke' },
  { text: 'It is not the mountain we conquer, but ourselves.', author: 'Edmund Hillary' },
  { text: 'Happiness is not something ready made. It comes from your own actions.', author: 'Dalai Lama' },
  { text: 'The meaning of life is to find your gift. The purpose of life is to give it away.', author: 'Pablo Picasso' },
  { text: 'A life spent making mistakes is not only more honorable, but more useful than a life spent doing nothing.', author: 'George Bernard Shaw' },
  { text: 'What lies behind us and what lies before us are tiny matters compared to what lies within us.', author: 'Ralph Waldo Emerson' },

  // Starting Over & Self-Compassion
  { text: 'You are allowed to be both a masterpiece and a work in progress simultaneously.', author: 'Sophia Bush' },
  { text: 'Forgive yesterday’s blank page; today is warm and unwritten.', author: 'Fresh Start' },
  { text: 'You do not owe the world perfection — only honesty and effort.', author: 'Kindness' },
  { text: 'Talk to yourself the way you would talk to a tired friend coming home late.', author: 'Self-Compassion' },
  { text: 'A messy start beats a spotless someday.', author: 'Action Note' },
  { text: 'When energy is low, shrink the step instead of dropping the dream.', author: 'Grace' },
  { text: 'Rest is not the opposite of progress; it is the soil where progress grows.', author: 'Autumn Journal' },
  { text: 'Outgrowing old versions of yourself feels uncomfortable before it feels free.', author: 'Growth' },
  { text: 'You are never too late to begin again on an ordinary morning.', author: 'Beginning' },
  { text: 'Be gentle with the version of you that is still figuring things out.', author: 'Patience' },

  // Courage, Fear & Facing the World
  { text: 'Courage does not always roar. Sometimes it is the quiet voice saying: I will try again tomorrow.', author: 'Mary Anne Radmacher' },
  { text: 'Do one thing every day that scares you a little.', author: 'Eleanor Roosevelt' },
  { text: 'Ships are safe in harbor, but that is not what ships are built for.', author: 'John A. Shedd' },
  { text: 'Face the world with your shoulders back, your heart open, and your curiosity switched on.', author: 'Presence' },
  { text: 'People will forget what you said, and remember how warmly you showed up.', author: 'Warmth' },
  { text: 'Speak the truth even if your voice shakes a little.', author: 'Bravery' },
  { text: 'Walk into the room like you belong there — everyone else is figuring it out too.', author: 'World Note' },
  { text: 'You do not need everyone to understand your path in order to walk it.', author: 'Independence' },
  { text: 'Rejections hurt for an afternoon; never trying haunts you for a season.', author: 'Boldness' },
  { text: 'Let them underestimate you. Quiet builders do not need an audience.', author: 'Quiet Strength' },

  // Consistency, Discipline & Growth
  { text: 'We are what we repeatedly do. Excellence, then, is not an act, but a habit.', author: 'Will Durant' },
  { text: 'Small, gentle steps taken every day quietly move mountains.', author: 'Consistency' },
  { text: 'Slow growth has the deepest roots.', author: 'Nature Note' },
  { text: 'Do not despise the day of small beginnings.', author: 'Timeless Proverb' },
  { text: 'Consistency is simply returning to what matters, softly and without drama.', author: 'Daily Wisdom' },
  { text: 'Keep a tiny promise to yourself today. Self-trust grows from small proof.', author: 'Self-Trust' },
  { text: 'Progress rarely looks dramatic in the moment, only unmistakable in hindsight.', author: 'Long View' },
  { text: 'Forty-five quiet minutes a day can reshape an entire year.', author: 'Craft Note' },
  { text: 'Good routines feel like kindness sent forward in time.', author: 'Habit Note' },
  { text: 'Even ten honest minutes keeps the thread alive.', author: 'Momentum' },
  { text: 'Kind discipline carries you further than harsh pressure ever will.', author: 'Growth' },
  { text: 'What you repeat becomes what you trust.', author: 'Steady Rhythm' },

  // Curiosity, Learning & Craft
  { text: 'Live as if you were to die tomorrow. Learn as if you were to live forever.', author: 'Mahatma Gandhi' },
  { text: 'Keep learning because it widens the world, not just your resume.', author: 'Curiosity' },
  { text: 'Your curiosity is a compass worth following.', author: 'Wonder' },
  { text: 'Every expert was once a confused beginner who refused to quit.', author: 'Craft' },
  { text: 'Mistakes in a mock test are just lamps lighting the path ahead.', author: 'SSC CGL Note' },
  { text: 'A calm mind is one of your sharpest tools.', author: 'Focus' },
  { text: 'Confusion is simply the doorway right before understanding arrives.', author: 'Learning' },
  { text: 'Read books that make you pause and look out the window for a minute.', author: 'Reading' },
  { text: 'Focus on one subject, one tab, one calm breath at a time.', author: 'Deep Work' },
  { text: 'Never apologize for being deeply curious about simple things.', author: 'Wonder' },

  // Joy, Gratitude & Cozy Everyday Living
  { text: 'Enjoy the little things, for one day you may look back and realize they were the big things.', author: 'Robert Brault' },
  { text: 'Happiness hides inside small rituals done with attention.', author: 'Cozy Living' },
  { text: 'Notice one good thing before the day slips into night.', author: 'Gratitude' },
  { text: 'Enjoy the ordinary tea, the quiet desk, and the life happening right now.', author: 'Everyday Joy' },
  { text: 'Make your space gentle enough that you actually want to sit down and try.', author: 'Desk Note' },
  { text: 'Drink a glass of water, drop your shoulders, and begin again.', author: 'Reset' },
  { text: 'Sunlight through a window is free therapy.', author: 'Afternoon Note' },
  { text: 'Leave a little room in every schedule for laughter and detours.', author: 'Living Well' },
  { text: 'Cook something warm, put on a good song, and call it a victory.', author: 'Evening Joy' },
  { text: 'You are allowed to be ambitious and peaceful at the exact same time.', author: 'Balance' },
  { text: 'Let gratitude soften the sharp edges of an ambitious day.', author: 'Evening Note' },
  { text: 'The best afternoon is one where you tried your best and still felt human.', author: 'Warm Reminder' },

  // Time, Perspective & Impermanence
  { text: 'Do not worry about the year all at once. Just tend to this single hour.', author: 'Presence' },
  { text: 'The best time to plant a tree was twenty years ago. The second best time is today.', author: 'Proverb' },
  { text: 'In five years, most of today’s loud worries will feel tiny.', author: 'Perspective' },
  { text: 'You cannot pour from an empty cup — refill gently.', author: 'Balance' },
  { text: 'Nature does not hurry, yet everything is accomplished.', author: 'Lao Tzu' },
  { text: 'Nothing stays the same — which is why good days deserve savoring and hard days deserve patience.', author: 'Impermanence' },
  { text: 'Protect your mornings, soften your evenings, and let the middle flow.', author: 'Rhythm Note' },
  { text: 'Your pace is your pace. Comparing chapters ruins the book.', author: 'Perspective' },

  // Friendship, Kindness & Connection
  { text: 'Be the kind of person who makes someone feel lighter after talking to you.', author: 'Kindness' },
  { text: 'A small compliment can keep someone warm for an entire week.', author: 'Warmth' },
  { text: 'Call the person you miss before the month quietly ends.', author: 'Connection' },
  { text: 'Kindness is never wasted — even when it goes unthanked.', author: 'Grace' },
  { text: 'You do not have to carry everything alone to be strong.', author: 'Community' },

  // Humor, Lightness & Real Life
  { text: 'Take your dreams seriously and your bad hair days lightly.', author: 'Lightness' },
  { text: 'Not every plot twist is a tragedy; some just make the story funnier later.', author: 'Perspective' },
  { text: 'Drink water, fix your posture, unclench your jaw. Now keep going.', author: 'Reality Check' },
  { text: 'Sometimes the wisest move is closing the laptop and going to sleep.', author: 'Wisdom' },
  { text: 'A good laugh resets the brain better than ten productivity hacks.', author: 'Joy' },

  // Dreams, Writing & Memory-Keeping
  { text: 'Write down the little memories — they become the warmest chapters later.', author: 'Journal Note' },
  { text: 'Every photograph you save is a small love letter to your future self.', author: 'Memories' },
  { text: 'Build a life that feels good on the inside, not only neat on a checklist.', author: 'Dear 2027' },
  { text: 'Show up for your future self in ways your present self can still smile about.', author: 'Dear 2027' },
  { text: 'You are writing a year worth remembering — one quiet page at a time.', author: 'Dear 2027' },
  { text: 'Dare to live a story you would actually enjoy rereading.', author: 'Dear 2027' },
  { text: 'When you look back in December 2027, be glad you did not wait to feel ready.', author: 'Carpe Diem' },
];

export const JOURNAL_PROMPTS: string[] = [
  'What small moment made today feel warm or worthwhile?',
  'What did I learn today — about a subject, or about myself?',
  'Where did my energy feel highest, and what drained it?',
  'What is one gentle thing I am proud of completing today?',
  'If I could bottle one feeling from today, what would it be?',
  'What needs a little more kindness or simplicity tomorrow?',
  'What tiny step moved me closer to my 2027 vision?',
  'Describe something ordinary you noticed and appreciated today.',
  'What awkward or hard moment did I handle better than my fears expected?',
  'What made me laugh or smile today?',
];

export function getQuoteForDate(dateStr: string): DailyQuote {
  const [y, m, d] = dateStr.split('-').map(Number);
  const utc = Date.UTC(y, (m || 1) - 1, d || 1);
  const dayNum = Math.floor(utc / 86400000);
  const idx = Math.abs(dayNum) % DAILY_QUOTES.length;
  return DAILY_QUOTES[idx];
}
