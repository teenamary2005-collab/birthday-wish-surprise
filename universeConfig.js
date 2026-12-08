/**
 * ============================================================================
 * OUR LITTLE UNIVERSE — PERSONALIZATION CONFIGURATION
 * ============================================================================
 * Edit this file to personalize names, messages, music, and local photo paths.
 *
 * TIP: You can also upload and manage all photos, captions, and names directly
 * inside the website using the "Customize" button in the top-right corner!
 * Any changes made in the UI are saved locally in your browser.
 * ============================================================================
 */

export const universeConfig = {
  // His name — displayed in a glowing luxury font on the Birthday Surprise page
  boyfriendName: 'My Favorite Soul',

  // Your name — signed at the end of the final surprise letter
  yourName: 'Yours Forever',

  // Optional custom romantic background audio file placed directly in this project folder
  // Example: '/romantic-piano.mp3'
  // Leave as null to use the built-in romantic ambient Web Audio synthesizer.
  backgroundMusicUrl: null,

  // Page 1: Heart Game copy
  heartGame: {
    heading: 'Hey, You! Someone Created A Little Universe Just For You.',
    subtitle: 'Before entering, complete one little challenge.',
    instruction: 'Press and hold the glowing heart to awaken our universe',
    buttonText: 'ENTER OUR WORLD',
  },

  // Page 2: Birthday Surprise copy
  birthdaySurprise: {
    heading: 'HAPPY BIRTHDAY, MY FAVORITE PERSON!',
    buttonText: 'UNLOCK OUR MEMORIES',
    paragraphs: [
      'Happy Birthday to the most special person in my world.',
      'You are more than just someone I love. You are someone I admire, someone I feel lucky to have in my life, and someone whose presence makes even ordinary moments beautiful.',
      'I love your caring nature, your character, your kindness, your smile, and all those little things that make you uniquely YOU.',
      'You may not realize how special you are, but I hope this little surprise reminds you that you are appreciated more than words can explain.',
      'No matter how many birthdays come and go, I will always wish to see you happy, successful, and smiling.',
      'And remember...',
    ],
    quote:
      "'We are going to grow old together anyway, so why not keep falling in love with each other every single day until then?'",
    closingParagraphs: [
      'You are my favorite person, my sweetest memory, and a very special part of my world.',
      'Happy Birthday, My Love!',
    ],
  },

  // Page 3: Memory World gallery slots (minimum 6 memory display frames)
  // To use local files, place images directly in this project folder and set imageUrl: '/memory-1.jpg'
  // Leave imageUrl as null to display an elegant luxury museum placeholder until uploaded.
  memories: [
    {
      id: 'memory-1',
      title: 'The Beginning of Us',
      caption: 'The moment our paths crossed and everything quietly turned into magic.',
      dateLabel: 'Chapter I',
      imageUrl: null,
      accent: 'emerald',
    },
    {
      id: 'memory-2',
      title: 'Your Warmest Smile',
      caption: 'One smile from you is enough to brighten my darkest days.',
      dateLabel: 'Chapter II',
      imageUrl: null,
      accent: 'violet',
    },
    {
      id: 'memory-3',
      title: 'Golden Little Moments',
      caption: 'Even the simplest days feel unforgettable when I spend them with you.',
      dateLabel: 'Chapter III',
      imageUrl: null,
      accent: 'gold',
    },
    {
      id: 'memory-4',
      title: 'Endless Laughter',
      caption: 'Late talks, silly jokes, and the comfort of just being ourselves together.',
      dateLabel: 'Chapter IV',
      imageUrl: null,
      accent: 'emerald',
    },
    {
      id: 'memory-5',
      title: 'Safe in Your Presence',
      caption: 'In a noisy world, you will always be my calmest, safest place.',
      dateLabel: 'Chapter V',
      imageUrl: null,
      accent: 'violet',
    },
    {
      id: 'memory-6',
      title: 'Every Tomorrow Ahead',
      caption: 'So many dreams waiting for us, and I want to live every single one with you.',
      dateLabel: 'Chapter VI',
      imageUrl: null,
      accent: 'gold',
    },
  ],

  // Page 4: The Final Room — Our Biggest Memory
  // To use a local file, place it directly in this project folder and set imageUrl: '/our-favorite.jpg'
  finalMemory: {
    title: 'Our Favorite Memory Together',
    caption: 'This frame belongs to our favorite photograph together — the heart of our little universe.',
    imageUrl: null,
    quoteOne: 'Among all the beautiful moments in life, you will always be one of my favorites.',
    quoteTwo: 'One lifetime, countless memories, and endless reasons to choose you.',
    buttonText: 'OPEN YOUR FINAL SURPRISE',
  },

  // Final Surprise Message Modal
  finalSurprise: {
    eyebrow: 'THIS LITTLE UNIVERSE EXISTS JUST FOR YOU',
    title: 'Forever Grateful For You',
    message: [
      'If I could give you one gift today, it would be to see yourself through my eyes — to see how deeply you are loved, how effortlessly you bring warmth into my life, and how precious every second with you truly is.',
      'Thank you for being my favorite person, my quiet peace, my brightest adventure, and my home. Here is to celebrating you today, tomorrow, and for every birthday still to come.',
      'Happy Birthday, my love. Always yours.',
    ],
  },
};

