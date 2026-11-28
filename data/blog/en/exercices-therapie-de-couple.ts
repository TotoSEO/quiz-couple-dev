import type { BlogArticleData } from '@/types/blog';
import { AUTHORS } from '@/data/blog/authors';

const article: BlogArticleData = {
  slug: "couples-therapy-exercises",
  title: "10 couples therapy exercises to do at home",
  metaTitle: "Couples Therapy Exercises: 10 to Do at Home",
  metaDescription: "Ten couples therapy exercises to do at home: talking without interrupting, the twenty-minute break, the soft start-up, the weekly meeting... and how to do them.",
  featuredImage: "/blog/exercices-therapie-de-couple.webp",
  featuredImageAlt: "The two Quiz Couple characters on either side of a kitchen table, an hourglass and two mugs between them",
  publishedAt: "2026-12-10T08:30:00+01:00",
  author: AUTHORS['thomas'],
  excerpt: "Ten exercises that couples therapists give between sessions, explained step by step so you can do them at home, with or without therapy.",
  introduction: `<p>Couples therapy exercises are things to do together, at home, to learn to talk to each other differently. Therapists give them between sessions, because the relationship changes at home, not in the office. And <strong>most of them can be done without therapy</strong>, as long as you're both willing to try.</p>
<p>Here are ten of the most used, with how to go about them. Start with one. The one that speaks to you most, or the one that scares you most: it's often the same one.</p>`,
  quickSummary: [
    "The most effective exercises are very simple: taking turns to talk, repeating back, saying one positive thing a day.",
    "The twenty-minute break during an argument comes from the Gottman method: past a certain level of stress, you can't hear anything anymore.",
    "The way a difficult conversation starts often decides how it ends: you practise it like a move in sport.",
    "A fixed weekly slot, just to talk about the relationship, stops subjects piling up until they explode.",
    "An exercise done twice is no use. Pick one, keep it up for three weeks, and only then add another.",
  ],
  sections: [
    {
      id: "the-10-exercises",
      title: "The 10 exercises",
      content: `<ol class="blog-liste-reperes">
<li><a href="#taking-turns">Taking turns to talk, and repeating back</a></li>
<li><a href="#the-twenty-minute-break">The twenty-minute break</a></li>
<li><a href="#the-soft-start-up">The soft start-up</a></li>
<li><a href="#one-thing-a-day">One appreciated thing a day</a></li>
<li><a href="#the-stress-reducing-conversation">The stress-reducing conversation</a></li>
<li><a href="#the-reunion">The reunion ritual</a></li>
<li><a href="#the-questions">The questions you've stopped asking</a></li>
<li><a href="#the-weekly-meeting">The weekly meeting</a></li>
<li><a href="#the-phrases-that-defuse">The phrases that defuse</a></li>
<li><a href="#the-request-of-the-week">The request of the week</a></li>
</ol>`,
    },
    {
      id: "taking-turns",
      title: "1. Taking turns to talk, and repeating back",
      content: `<p>This is the basic exercise, the one almost every therapist has you do from the first session. Choose a subject that causes friction, not the worst, a medium one. One of you talks for three to five minutes, without being interrupted. Not a word, not a sigh, no "yes but". Then <strong>the other repeats back what they understood</strong>, in their own words: "if I've got it right, what hurt you was that I didn't let you know". The first confirms or corrects. And only then do you swap roles.</p>
<p>It sounds silly, and it's fiendishly hard. The first time, you'll cut each other off after forty seconds. And you'll discover you were often answering a sentence the other hadn't said. Therapists who use the speaker-listener technique have been doing it since the 1990s, precisely because it breaks that reflex.</p>`,
    },
    {
      id: "the-twenty-minute-break",
      title: "2. The twenty-minute break",
      content: `<p>When an argument heats up, the body follows: the heart speeds up, the hands clench, and past a certain point, you no longer hear what the other is saying, you only defend yourself. John Gottman measured this in his lab by putting sensors on <a href="/en/four-horsemen-quiz/">couples in the middle of an argument</a>. <strong>Past a certain heart rate, talking is useless.</strong></p>
<p>The exercise: agree, when calm, on a word or a gesture that means "break". When one of you does it, the discussion stops, no discussion. Each goes their own way for at least twenty minutes, and does something other than stew: walk, read, tidy. Then you pick it up again, and most of the time the conversation has become possible. What doesn't work is storming off without saying when you'll be back: for the other, that isn't a break, it's abandonment.</p>`,
      tip: "The break only works if the one who asks for it comes back. Say straight away \"we'll talk about it in half an hour\" or \"tonight after dinner\". A break with no return time is a walkout.",
    },
    {
      id: "the-soft-start-up",
      title: "3. The soft start-up",
      content: `<p>In his observations, Gottman noticed that the way a conversation begins predicts very well how it ends: a discussion that opens with an attack almost always ends badly, even if one of you makes an effort afterwards.</p>
<p>The exercise is to work on the first sentence the way you'd work on a move in sport. The form that works is always the same: <strong>what I feel, about what, and what I need</strong>. "I feel lonely when you come home and go straight to your phone. I'd need ten minutes with you first." Compare with "you're on your phone again, obviously". The subject is the same; what follows won't be.</p>
<p>Practise it when calm, on subjects that aren't touchy yet, so the form becomes a reflex on the day it counts.</p>`,
    },
    {
      id: "one-thing-a-day",
      title: "4. One appreciated thing a day",
      content: `<p>Couples who are doing well say far more positive things to each other than negative ones, even while arguing. Couples who are struggling have lost the habit: after a few years, you no longer notice what the other does well, only what they forget.</p>
<p>The exercise is as simple as it gets: every day, each of you tells the other one thing you appreciated. Small. "Thanks for getting the bread", "I liked that you called my mum", "you were funny tonight". No "but" after it. Do it for three weeks, and you'll find you start looking at the other differently, because you're hunting for something to say in the evening.</p>`,
    },
    {
      id: "the-stress-reducing-conversation",
      title: "5. The stress-reducing conversation",
      content: `<p>Another exercise from the Gottman method, and one of the easiest to set up. Every day, for fifteen to twenty minutes, each of you tells the other what stressed you out that day. Work, the commute, a colleague, the kids. With one rule: <strong>the other listens and supports, they don't give advice</strong>. No "you should just have told him that...". Just "that's a pain", "I get it", "he really did that?".</p>
<p>It changes two things. First, stress from outside no longer lands on the relationship. Second, you go back to telling each other about your lives, which a lot of couples have stopped doing without noticing. If you've got to the point of only talking about logistics, this is where to start, long before wondering <a href="/en/blog/when-to-go-to-couples-therapy/">whether it's time to see someone</a>.</p>`,
    },
    {
      id: "the-reunion",
      title: "6. The reunion ritual",
      content: `<p>The moment you see each other again in the evening says a lot about a couple. A "hi" without looking up from the screen, or two minutes of real attention?</p>
<p>The exercise: when one of you comes home, the other stops, comes over, and you take two minutes. A kiss that lasts more than a second, a question about the day, and that's it. Gottman even recommends a six-second kiss, long enough that you can't do it while thinking about something else. It makes you smile, but try it: six seconds is long, and it changes the tone of the whole evening.</p>`,
    },
    {
      id: "the-questions",
      title: "7. The questions you've stopped asking",
      content: `<p>After a few years, you think you know everything about the other, and you stop asking. Except that the other changes: their wishes, their fears, what they dream of doing in five years. Many couples find themselves in a session discovering things they had no idea about.</p>
<p>The exercise: once a week, a real question, one you don't know the answer to. "What made you proud this year?", "what are you afraid of right now?", "what would you change about our weekends?". The site has hundreds, sorted by theme, on the page of <a href="/en/couple-questions/">questions for couples to ask each other</a>, with a random draw for those who don't know where to start.</p>`,
    },
    {
      id: "the-weekly-meeting",
      title: "8. The weekly meeting",
      content: `<p>A lot of arguments explode because subjects have piled up for three weeks without being talked about. The exercise, which some therapists call the "state of the union" meeting, is to block <strong>a fixed slot every week, half an hour, just to talk about the relationship</strong>. Not logistics, the relationship: what went well this week, what got stuck, what you'd like for the week ahead.</p>
<p>It isn't very romantic, put like that. But couples who do it talk about their problems while they're small, and that's precisely what stops them getting big. And nothing stops you following it with dinner.</p>`,
    },
    {
      id: "the-phrases-that-defuse",
      title: "9. The phrases that defuse",
      content: `<p>In every argument, there are moments when one of you tries something to calm things down: a joke, a "hang on, I put that badly", a hand on the arm. Gottman calls these repair attempts, and he noticed that what sets solid couples apart isn't that they argue less, it's that <strong>these attempts get heard</strong>.</p>
<p>The exercise is done when calm, together. Each of you tells the other what helps you, in the middle of an argument, to come back down. For one, it's being told "I love you, even now". For the other, it's hearing the other admit a small share of blame. Write them down. And the next time things heat up, use them. It feels artificial the first couple of times, then it becomes natural.</p>`,
    },
    {
      id: "the-request-of-the-week",
      title: "10. The request of the week",
      content: `<p>A lot of reproaches are requests you never made. You resent the other for not guessing, when you never said anything. The exercise: every week, each of you makes the other <strong>one precise, doable, positive request</strong>. Not "be more present", but "I'd like us to have dinner without phones on Tuesday and Thursday". Not "stop moaning", but "I'd like you to tell me one thing you liked about my day".</p>
<p>The other has the right to negotiate. But if they say yes, they do it. After a month, you'll each have changed four small things, and that's often more than one big conversation about "us" would have produced.</p>`,
    },
    {
      id: "where-to-start",
      title: "Where to start, and when it isn't enough",
      content: `<p>Not all at once. Choose one exercise, just one, and keep it up for three weeks before adding another. The first two on the list are good starting points if you argue a lot; the fourth and fifth if you've drifted apart without arguing.</p>
<p>If you don't know where your relationship is stuck, there's a way to see it in black and white: the site offers a <a href="/en/relationship-assessment/" data-bilan-src="article-therapie">100-question relationship assessment, each of you on your own phone</a>, whose report shows area by area where you agree and where you don't. It lets you pick the exercise that's useful, instead of guessing.</p>
<p>And there are situations where exercises aren't enough: when one of you doesn't want to do them, when an affair has happened, when every attempt turns into an argument. That isn't a failure, it's a sign that a third person would help. The <a href="/en/blog/couples-therapy/">guide to couples therapy</a> explains how it works and how to find one. And if you're in the middle of a storm, there's first <a href="/en/blog/relationship-crisis-what-to-do/">what to do when the relationship is in crisis</a>.</p>
<a href="/en/blog/couples-therapy/" class="blog-read-also"><span class="blog-read-also-icon"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg></span><span class="blog-read-also-content"><span class="blog-read-also-label">Read also</span><span class="blog-read-also-title">Couples therapy: how it works, what it costs, and where to start</span></span><svg class="blog-read-also-arrow" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg></a>`,
    },
  ],
};

export default article;
