/**
 * Every word on the page. Replace the placeholders: name, email, projects,
 * clients, packages. Media paths are optional — a project with no `poster`
 * or `video` shows a tinted placeholder frame.
 */

export const brand = {
  name: 'Yash Gorakh Jagtap',
  wordmark: 'YASH JAGTAP',
  email: 'yashjagtap9616@gmail.com',
  /** Country code and number, digits only, as wa.me links need it. */
  whatsapp: '919322956973',
};

export const socials = [
  {label: 'Instagram', handle: '@cinemeticuniverse', href: 'https://www.instagram.com/cinemeticuniverse/'},
  {label: 'Personal Instagram', handle: '@atr_yash', href: 'https://www.instagram.com/atr_yash/'},
  {label: 'LinkedIn', handle: 'jagtapyash', href: 'https://www.linkedin.com/in/jagtapyash'},
];

export const nav = [
  {label: 'About', href: '#about'},
  {label: 'Projects', href: '#reel'},
  {label: 'Services', href: '#services'},
  {label: 'Process', href: '#process'},
  {label: 'Packages', href: '#packages'},
  {label: 'Book', href: '#book'},
];

export const hero = {
  lead: 'Elegance behind',
  title: 'THE FRAMES',
  kicker: 'Filmmaker · Editor · Cinematographer',
  base: 'Based in Pune · Available across India',
};

export const reel = {
  eyebrow: 'Selected work',
  heading: 'Projects I’ve brought to life.',
  /** wide: true for landscape clips. Only the shoot category is shown under each video. */
  items: [
    {category: 'Product Shoot', video: '/reel/car-film.mp4', poster: '/reel/car-film.webp', wide: true},
    {category: 'Product Shoot', video: '/reel/spider-figure.mp4', poster: '/reel/spider-figure.webp', wide: false},
    {category: 'Product Shoot', video: '/reel/figure.mp4', poster: '/reel/figure.webp', wide: false},
    {category: 'AI Edits', video: '/reel/toyworld-intro.mp4', poster: '/reel/toyworld-intro.webp', wide: false},
    {category: 'Commercial Shoot', video: '/reel/store.mp4', poster: '/reel/store.webp', wide: false},
    {category: 'Education Shoot', video: '/reel/classroom.mp4', poster: '/reel/classroom.webp', wide: false},
    {category: 'Cinematic Shoot', video: '/reel/road-crew.mp4', poster: '/reel/road-crew.webp', wide: true},
  ],
};

export const marquee = ['Filmmaker', 'Video editor', 'Cinematographer', 'Videographer', 'Colourist'];

export const services = {
  eyebrow: 'What I shoot',
  heading: 'Every frame, made to sell.',
  items: [
    {title: 'Product films', body: 'Hero shots, macro detail and controlled light that make the product the star.'},
    {title: 'Commercials', body: 'Story-led spots for TV, web and paid social, from script to final grade.'},
    {title: 'Reels', body: 'Shoot-and-edit reel packages with captions, hashtags and content planning.'},
    {title: 'Lifestyle', body: 'People and products in real settings, so brands feel lived in.'},
    {title: 'Food', body: 'Texture, steam and colour for restaurants, cafés and food brands.'},
    {title: 'Behind the scenes', body: 'Candid process footage that builds trust and fills your feed.'},
  ],
};

export const posters = {
  eyebrow: 'Packages, in poster form',
  heading: 'Pick a stack of reels.',
  items: [
    {name: 'Basic', price: '₹7,499', src: '/posters/basic.jpg?v=3', alt: 'Basic package poster: 5 reels, shoot and edit, ₹7,499'},
    {name: 'Advanced', price: '₹11,999', src: '/posters/advanced.jpg?v=3', alt: 'Advanced package poster: 8 reels, shoot and edit, ₹11,999'},
    {name: 'Premium', price: '₹15,999', src: '/posters/premium.jpg?v=3', alt: 'Premium package poster: 12 reels, shoot and edit, ₹15,999'},
  ],
};

export const process = {
  eyebrow: 'Process',
  heading: 'From brief to final export, on one timeline.',
  steps: [
    {day: 'Day 1', title: 'Brief', body: 'We agree the goal, the audience, the deliverables and the date.'},
    {day: 'Day 2–4', title: 'Pre-production', body: 'Storyboard, shot list, casting, locations and a clear schedule.'},
    {day: 'Day 5–6', title: 'Shoot', body: 'A lean crew, controlled light and every shot on your list captured.'},
    {day: 'Day 7–12', title: 'Edit & grade', body: 'Cut, sound and colour, with revisions as per your package.'},
    {day: 'Day 14', title: 'Deliver', body: 'Masters and cut-downs for every platform, named and organised.'},
  ],
};

export const packages = {
  eyebrow: 'Packages',
  heading: 'Three ways to hire me.',
  note: 'Shoot + edit reel packages · prices in INR',
  items: [
    {name: 'Basic', reels: 5, price: 7499, lines: ['Algorithm-based captions', 'Hashtags provided', 'Creative content planning', 'Dedicated editing', 'Live captions'], cta: 'Book Basic'},
    {name: 'Advanced', reels: 8, price: 11999, lines: ['Scripting for all videos', 'Hashtags provided', 'Creative content planning', 'Dedicated editing and live captions', '2 revisions included', 'Performance guidance'], cta: 'Book Advanced'},
    {name: 'Premium', reels: 12, price: 15999, lines: ['All categories: lifestyle, product, food, behind the scenes', 'Hashtags and creative content planning', 'Advanced editing: transitions, effects, graphics', 'Live captions', '2 complimentary extra reels', '4 video revisions'], cta: 'Book Premium', featured: true},
  ],
};

export const book = {
  eyebrow: 'Book a shoot',
  heading: 'Tell me what you’re launching.',
  body: 'Send me the basics and I’ll reach out to you within 2 days.',
  nextLabel: 'What happens next',
  next: [
    {title: 'You send the brief', body: 'A few lines about your product and timeline are enough.'},
    {title: 'I reply within 2 days', body: 'With my questions and a quote.'},
    {title: 'We plan the shoot', body: 'We lock the concept and the date together.'},
  ],
};

export const about = {
  eyebrow: 'Behind the camera',
  statement: 'Finding the epic in every frame.',
  /** Words of the statement set in gold serif. */
  highlight: ['epic', 'frame.'],
  name: 'Yash Gorakh Jagtap',
  role: 'Filmmaker · Video editor · Cinematographer · Pune',
  paragraphs: [
    'Nothing is too small to be epic. A model car can feel like a street chase, a collectible figure can make a hero’s entrance, and a road crew working at night can look like a scene from a film.',
    'I’m Yash, a commercial and product filmmaker from Pune. I shape the concept, run the camera, cut the edit and grade the colour myself, so the idea you approve is the film you get.',
    'From toy shelves to classrooms to night roads, I look for the one angle that makes people pause. Bring me something ordinary, and let’s make it unforgettable, anywhere in India.',
  ],
  craft: [
    {title: 'Concept', body: 'The idea, the story and the shot list.'},
    {title: 'Shoot', body: 'Controlled light, macro detail and movement.'},
    {title: 'Edit', body: 'Pace, sound and captions that hold attention.'},
    {title: 'Grade', body: 'Colour that gives every frame its mood.'},
  ],
  facts: [
    {value: '4-in-1', label: 'Concept to colour grade'},
    {value: '14 days', label: 'Brief to final export'},
    {value: '1:1', label: 'You work directly with me'},
    {value: 'India', label: 'Where I shoot'},
  ],
};

export const shootTypes = ['Product shoot', 'Commercial shoot', 'AI edit', 'Education shoot', 'Cinematic shoot', 'Reels', 'Something else'];

export const editSuite = {
  eyebrow: 'In the edit',
  heading: 'Shot. Cut. Graded.',
  body: 'The camera is only half the story. I cut the footage, shape the sound and grade the colour until every second earns its place.',
  titles: ['Concept', 'Titles', 'Captions'],
};
