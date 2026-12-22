/**
 * The portfolio's built-in starting content.
 * Whatever Kasthuri saves in the admin panel (/admin) replaces it on the site;
 * this file is what shows until then. See CONTENT-GUIDE.md.
 *
 * Rule of thumb: a value left as "" (or an empty list []) is simply not shown on the site,
 * so nothing unconfirmed ever appears in public.
 */

import profilePhoto from "@/assets/kasthuri-profile.jpg.asset.json";

// ---------------------------------------------------------------------------
// Types (defined with the content rules in src/lib/content-schema.ts)
// ---------------------------------------------------------------------------

import type {
  Certification,
  Education,
  Experience,
  ProjectGroup,
  ProjectGroupId,
  SiteContent,
  WorkCategory,
  WorkItem,
} from "@/lib/content-schema";

export type {
  Certification,
  Education,
  Experience,
  ProjectGroup,
  ProjectGroupId,
  WorkCategory,
  WorkItem,
};

// ---------------------------------------------------------------------------
// Personal details
// ---------------------------------------------------------------------------

export const personal: SiteContent["personal"] = {
  name: "Kasthuri Pirabakaran",
  initials: "KP",
  title: "Creative Designer | Video Editor | Digital Content Creator",
  roles: ["Creative Designer", "Video Editor", "Digital Content Creator"],
  location: "Jaffna, Sri Lanka",
  headline: ["Creative Ideas.", "Powerful Visual Stories."],
  intro:
    "I'm a creative designer and video editor passionate about transforming ideas into engaging digital experiences. With a background in Software Engineering, I combine creativity and technical knowledge to produce meaningful visual content.",
  /** URL of your profile photo. "" shows the monogram card instead. */
  photo: profilePhoto.url,
  /** URL of your CV (PDF). "" hides every Download CV button. */
  cvUrl: "",
};

export const contact = {
  email: "kasthuripirabakaran@gmail.com",
  /** e.g. "+94 77 123 4567". "" hides it. */
  phone: "",
  linkedin: "",
  behance: "",
  instagram: "",
  tiktok: "",
};

// ---------------------------------------------------------------------------
// About
// ---------------------------------------------------------------------------

export const about = {
  paragraphs: [
    "I'm a creative and technology-driven individual with a background in Software Engineering and an interest in visual communication, digital creativity, and content production.",
    "I enjoy creating engaging designs, editing videos, and developing digital content that communicates ideas effectively.",
    "My experience includes working with creative tools such as Canva, CapCut, and Filmora to produce promotional materials, social media content, and visual storytelling projects.",
    "Alongside my creative interests, my Software Engineering background has helped me develop analytical thinking, problem-solving abilities, and an understanding of modern digital technologies.",
    "I am continuously learning, improving my creative abilities, and exploring opportunities to grow professionally.",
  ],
  highlights: [
    {
      label: "Education",
      items: ["HND in Computing", "Specialisation in Software Engineering"],
    },
    {
      label: "Professional interests",
      items: ["Visual communication", "Digital creativity", "Content production"],
    },
    {
      label: "Strengths",
      items: ["Creativity", "Technical knowledge", "Adaptability"],
    },
    {
      label: "Career goals",
      items: [
        "Grow as a creative professional",
        "Keep learning across design, video and digital content",
      ],
    },
  ],
};

// ---------------------------------------------------------------------------
// Skills & tools (no proficiency levels on purpose)
// ---------------------------------------------------------------------------

export const creativeSkills = [
  {
    name: "Graphic Design",
    summary: "Visuals for brands, promotions and social feeds.",
    tools: ["Canva"],
    areas: [
      "Social Media Poster Design",
      "Promotional Graphics",
      "Banner Design",
      "Marketing Creatives",
      "Visual Content Creation",
    ],
  },
  {
    name: "Video Editing",
    summary: "Short-form edits built to hold attention.",
    tools: ["CapCut", "Filmora"],
    areas: [
      "Promotional Video Editing",
      "Social Media Reels",
      "Video Transitions",
      "Visual Effects",
      "Content Editing",
      "Basic Motion and Visual Storytelling",
    ],
  },
];

export const technicalSkills = {
  name: "Technical Knowledge",
  summary:
    "A Software Engineering background that supports the creative work with structure and problem-solving.",
  items: ["Python", "Java", "JavaScript", "HTML", "CSS", "Web Development", "Database Management"],
};

// ---------------------------------------------------------------------------
// Experience — add the period and tools once confirmed
// ---------------------------------------------------------------------------

export const experience: Experience[] = [
  {
    company: "Jenys Digital",
    position: "Creative Designer / Video Editing",
    period: "",
    responsibilities: [
      "Creative digital content",
      "Promotional video editing",
      "Social media creative materials",
      "Visual communication",
      "Marketing content production",
    ],
    tools: [],
    workIds: [],
  },
  {
    company: "Jaffna Hut",
    position: "Creative Content / Digital Marketing Support",
    period: "",
    responsibilities: [
      "Social media content creation",
      "Promotional graphic design",
      "Product promotional materials",
      "Marketing-oriented visual content",
      "Creative content development",
    ],
    tools: [],
    workIds: [],
  },
];

// ---------------------------------------------------------------------------
// Education & certifications
// ---------------------------------------------------------------------------

export const education: Education[] = [
  {
    qualification: "Higher National Diploma (HND) in Computing — Software Engineering",
    institution: "",
    period: "",
    result: "",
    notes:
      "Programming, web development and database management, alongside analytical thinking and problem-solving.",
  },
];

/** Empty for now: the Certifications section appears as soon as one entry is added. */
export const certifications: Certification[] = [];

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------

export const services = [
  {
    name: "Graphic Design",
    description: "Clean, on-brand visuals made to stand out in a busy feed.",
    items: ["Social media posts", "Promotional posters", "Marketing banners", "Digital creatives"],
  },
  {
    name: "Video Editing",
    description: "Edits with pace, clear storytelling and polished transitions.",
    items: ["Promotional videos", "Social media reels", "Product videos", "Creative video content"],
  },
  {
    name: "Digital Content Creation",
    description: "Content that presents products and ideas in an engaging way.",
    items: [
      "Social media content",
      "Product promotion",
      "Visual storytelling",
      "Marketing creatives",
    ],
  },
];

// ---------------------------------------------------------------------------
// Work: projects + gallery
// ---------------------------------------------------------------------------

export const workCategories: { id: WorkCategory; label: string }[] = [
  { id: "graphic-design", label: "Graphic Design" },
  { id: "video-editing", label: "Video Editing" },
  { id: "promotional", label: "Promotional Content" },
  { id: "social-media", label: "Social Media Designs" },
];

export const projectGroups: ProjectGroup[] = [
  {
    id: "promotional-design",
    title: "Promotional Design Projects",
    category: "graphic-design",
    description: "Posters, banners and promotional graphics.",
    skills: ["Graphic Design"],
    services: ["Graphic Design"],
  },
  {
    id: "social-campaigns",
    title: "Social Media Campaign Designs",
    category: "social-media",
    description: "Post series and creatives designed for social platforms.",
    skills: ["Graphic Design"],
    services: ["Graphic Design", "Digital Content Creation"],
  },
  {
    id: "video-editing",
    title: "Video Editing Projects",
    category: "video-editing",
    description: "Reels and edited video content.",
    skills: ["Video Editing"],
    services: ["Video Editing"],
  },
  {
    id: "product-videos",
    title: "Product Promotional Videos",
    category: "promotional",
    description: "Short videos that present a product.",
    skills: ["Video Editing"],
    services: ["Video Editing", "Digital Content Creation"],
  },
];

/**
 * YOUR WORK GOES HERE. Each entry appears in the Portfolio gallery; add `project`
 * to also feature it on the Projects page. Example entries (remove the // to use):
 *
 * {
 *   id: "jenys-reel-01",
 *   title: "Product launch reel",
 *   category: "video-editing",
 *   description: "Short promotional reel edited for Jenys Digital.",
 *   tools: ["CapCut"],
 *   link: "https://www.tiktok.com/@account/video/1234567890",   // or an Instagram reel/post link
 *   aspect: "portrait",
 *   project: "video-editing",
 * },
 * {
 *   id: "poster-01",
 *   title: "Festival offer poster",
 *   category: "graphic-design",
 *   description: "Promotional poster for a seasonal offer.",
 *   tools: ["Canva"],
 *   image: "https://.../poster.jpg",
 *   aspect: "portrait",
 *   project: "promotional-design",
 * },
 */
export const works: WorkItem[] = [];

/** Everything the admin panel can edit, as shown before anything is saved there. */
export const defaultContent: SiteContent = {
  personal,
  contact,
  about,
  creativeSkills,
  technicalSkills,
  experience,
  education,
  certifications,
  services,
  projectGroups,
  works,
};
