// Edit this file only: the page text, services, skills, projects, certificate and contact links.
// Do not add projects, certificates or links that are not real.
export const content = {
  pitch: "I turn ideas into fast, responsive, and user-friendly websites and web applications that help businesses grow.",
  about: "I'm a full-stack web developer and engineering student at BNU, passionate about solving real-world problems through technology.\n\nI build responsive websites and web applications using HTML, CSS, and JavaScript on the front end, and Node.js, Express, and MongoDB on the back end.\n\nMy engineering background shapes the way I approach every project, combining analytical thinking, creativity, and attention to detail to deliver practical and reliable solutions.\n\nHave a project in mind? Let's bring it to life.",
  statement: "An engineer's mindset. A developer's creativity.",
  services: [
    { title: 'Websites', text: 'Fast, responsive sites built to be understood in seconds.' },
    { title: 'Web apps', text: 'Interactive front ends that do one job well.' },
    { title: 'Back ends', text: 'APIs with Node.js, Express and MongoDB, secured with JWT.' },
    { title: 'Real-time features', text: 'Live updates and chat with Socket.io.' },
    { title: 'Mobile apps', text: 'Cross-platform apps with React Native.' },
    { title: 'Redesigns', text: 'Clean up an existing site without breaking what already works.' },
  ], // placeholder wording: edit to match what you really offer
  skills: ['HTML5', 'CSS3', 'JavaScript', 'Node.js', 'Express.js', 'MongoDB', 'JWT', 'Socket.io', 'React Native'],
  projects: [
    { title: 'Cavo Kitchens', href: 'https://cavokitchen.com/', text: 'Business website for a custom kitchen design and installation company. Visitors explore previous projects, watch customer testimonials, and reach the team through multiple channels. Features: interactive project gallery, video testimonials, WhatsApp integration, social media integration.', image: require('./imgs/cavo.webp') },
    { title: 'TechnoClub Academy', text: 'Educational website for a STEM academy specializing in robotics, coding, and electronics. Parents explore courses, discover student achievements, and request student interviews through an automated notification system. Features: course showcase, student interview requests, automated Telegram notifications, light and dark modes, student achievements and awards.', image: require('./imgs/technoclub.webp') },
  ], // { title, text, href, image: require('./imgs/x.webp') }
  certificates: [
    { title: 'Full-Stack Development (Node.js), 120 hours', issuer: 'MTEC – Modern Technology,', year: 'issued 15 Nov 2026', image: require('./imgs/mtec-certificate.webp') },
  ], // { title, issuer, year }
  contact: [
    { label: 'Email', href: 'mailto:eng.moaz00@gmail.com' },
    { label: 'Instagram', href: 'https://www.instagram.com/moazamr_12/' },
    { label: 'WhatsApp', href: 'https://wa.me/201128220781' }, // assumes Egypt (+20) for 011 28220781
  ],
};
