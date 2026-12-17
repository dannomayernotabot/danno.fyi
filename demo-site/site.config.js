// Everything on your site lives in this one file.
// Change the words, links and look here, save, and the page updates.
// Leave a section empty ([] or '') and it disappears from the page.

export default {
  // Who you are
  name: 'Robin Park',
  tagline: 'product designer who also writes the code', // the line under your name
  role: 'product designer', // what you do, in a few words
  description: 'Robin Park designs and builds calm, useful software in Portland.', // for Google and link previews
  url: '', // your live address once you have one, like 'https://robinpark.com'

  // The look. Each one is a completely different site:
  //   'midnight'  dark, a moving 3D field of dots, a terminal that types itself
  //   'paper'     a printed magazine: big serif type, columns, ink and red
  //   'sunset'    bright and playful: tilting cards, stickers, floating color
  //   'retro'     an old green computer screen you can type commands into
  theme: 'midnight',
  motion: true, // false turns off the moving background in every look

  // The small line near your name. live: true adds a pulsing dot.
  status: { text: 'Portland, OR · Open to new projects', live: true },

  // Buttons under your name
  links: [
    { label: 'GitHub', href: 'https://github.com/' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    { label: 'Blog', href: 'https://example.com' },
  ],

  // A square photo in public/ (like '/photo.jpg'). Leave '' to show your initials.
  photo: '',

  // What you're up to right now
  now: [
    ['building', 'a tiny app for planning dinners with friends'],
    ['learning', 'ceramics, slowly'],
    ['reading', 'the design of everyday things, again'],
  ],

  // Your story so far, newest first: [year, where, what]
  timeline: [
    ['2023', 'Studio North', 'senior product designer'],
    ['2020', 'Fieldnote', 'designer, then design lead'],
    ['2018', 'Oregon State', 'B.S. graphic design'],
  ],

  // A short paragraph about you. [text](https://link) makes a link.
  bio: 'I design and build software that feels calm to use. Right now I lead product design at [Studio North](https://example.com), and on weekends I make small tools for the people around me.',

  // Up to 3 short cards
  highlights: [
    { label: 'Building', title: 'Dinner Club', text: 'A tiny app that picks a night and a place that works for everyone.' },
    { label: 'Writing', title: 'Notes on calm software', text: 'Short essays on interfaces that respect your attention.' },
    { label: 'Into', title: 'Clay and type', text: 'Wheel-thrown mugs and hand-drawn letters, both very imperfect.' },
  ],

  // Jobs, projects or anything you have made. href opens in a new tab.
  work: [
    { name: 'Studio North', description: 'Senior product designer', when: '2023 – now', href: 'https://example.com' },
    { name: 'Fieldnote', description: 'Designer, then design lead', when: '2020 – 2023', href: 'https://example.com' },
    { name: 'Dinner Club', description: 'Side project · iOS and web', when: '2025', href: 'https://example.com' },
  ],

  // Things you're good at
  skills: ['Product design', 'Figma', 'TypeScript', 'Design systems', 'User research'],

  contact: {
    line: 'Say hi, I read everything.',
    email: 'hello@example.com', // shown as a button; kept out of the page source so bots don't scrape it
    links: [
      { label: 'GitHub', href: 'https://github.com/' },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/' },
    ],
  },

  // A small "Build your own" link in the footer. Set to false to hide it.
  credit: true,
};
