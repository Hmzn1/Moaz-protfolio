// Edit this file only: the page text, services, skills, projects, certificate and contact links.
// Do not add projects, certificates or links that are not real.
export const content = {
  pitch: "I'm Moaz, a web developer building fast, clear sites for clients and teams.",
  about: "I'm Moaz Amr Mohamed, a full-stack web developer. I build websites with HTML, CSS and JavaScript, and back ends with Node.js, Express and MongoDB. I study Communication and Electrical Engineering at BNU. If you need something built, message me.",
  statement: "I don't just build pages. I build the thing that gets you the next client.",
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
    { title: 'Cavo Kitchens', href: 'https://cavokitchen.com/', text: 'Website for a home kitchen design-and-build brand. React and Vite front end with a WhatsApp, Instagram and Facebook contact flow, video reviews, and an Express API.', image: require('./imgs/cavo.webp') },
    { title: 'TechnoClub Academy', text: 'Website for an academy teaching kids and teens robotics, electronics and coding. React (Vite) front end, light and dark themes, and an Express server that sends interview requests to Telegram.', image: require('./imgs/technoclub.webp') },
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
