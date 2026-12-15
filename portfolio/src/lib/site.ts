// Central site config: name, links and navigation.
export const site = {
  name: 'Paul Kimaru',
  nickname: 'Amaru',
  title: 'Paul Kimaru (Amaru) · Software engineer, designer and photographer',
  description:
    'Portfolio of Paul Kimaru (Amaru): full-stack and mobile development, AI integration, 2D and 3D design, and photography from Nairobi.',
  email: 'pmkimaru95@gmail.com',
  photographyUrl: 'https://tcoaphotography.pmkimaru95.workers.dev',
  github: 'https://github.com/amaru-01',
  linkedin: 'https://www.linkedin.com/in/paul-mwangi-7810b111b',
  // Put the CV at public/cv.pdf and set this to '/cv.pdf' to show "Download CV" links.
  cvUrl: '',
  // The hero shows a contribution calendar until a photo is set: put the image in public/ and use its path,
  // for example '/amaru.jpg'. A square crop around 720px works best.
  heroPhoto: '',
  heroPhotoAlt: 'Portrait of Paul Kimaru',
  // First year of building software, for the "years building" stat. Leave empty to hide the stat.
  buildingSince: '' as string | number,
};

export const nav = [
  { href: '/computer-science', label: 'Code' },
  { href: '/design', label: 'Design' },
  { href: '/photography', label: 'Photography' },
  { href: '/about', label: 'About' },
] as const;

/** What the services row offers, taken from the About page's own account of the work. */
export const services = [
  { icon: 'code', title: 'Full-stack web', text: 'Next.js, Laravel and Node.js apps with PostgreSQL, deployed to Vercel, Cloudflare or a VPS.' },
  { icon: 'phone', title: 'Mobile apps', text: 'Cross-platform Flutter apps with Firebase and Laravel back ends.' },
  { icon: 'spark', title: 'AI and chatbots', text: 'Botpress and Dialogflow assistants, plus computer-vision work with OpenCV and MediaPipe.' },
  { icon: 'shape', title: 'Design and photography', text: 'Graphic and 3D design, and photography under T.C.O.A Photography.' },
] as const;
