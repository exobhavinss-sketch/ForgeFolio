/**
 * Centralized brand configuration for FolioForge
 */

export const brand = {
  name: "FolioForge",
  tagline: "Your Skills. Your Story. Your Portfolio.",
  alternativeHeadline: "Your talent deserves its own website.",
  description:
    "FolioForge helps students establish their professional online presence through beautifully designed personal portfolio websites that showcase their skills, projects, certifications, achievements, resume and professional identity.",
  currency: "INR",
  startingPrice: 999,
  businessPhone: "+919579111964",
  email: "bhavinshankur.tech@yahoo.com",
  socials: {
    instagram: "https://www.instagram.com/bhv.dev",
    linkedin: "https://www.linkedin.com/in/bhavin-shankur-8421a0371",
  },
};

export const navLinks = [
  { href: "/", label: "Home" },
  { href: "/features", label: "Features" },
  { href: "/examples", label: "Portfolio Examples" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

export const pricingPackages = {
  starter: {
    id: "starter",
    name: "Starter",
    price: 999,
    priceLabel: "₹999",
    features: [
      "Responsive portfolio website",
      "About Me section",
      "Skills section",
      "Projects section",
      "Education details",
      "Resume download",
      "GitHub and LinkedIn links",
      "Contact section",
      "Free deployment on a suitable hosting platform",
      "2 revision rounds",
    ],
    cta: "Choose Starter",
    popular: false,
  },
  professional: {
    id: "professional",
    name: "Professional",
    price: 1499,
    priceLabel: "₹1,499",
    features: [
      "Responsive portfolio website",
      "About Me section",
      "Skills section",
      "Projects section",
      "Education details",
      "Resume download",
      "GitHub and LinkedIn links",
      "Contact section",
      "Free deployment on a suitable hosting platform",
      "2 revision rounds",
      "Premium UI/UX design",
      "Advanced project showcase",
      "Smooth animations",
      "Dark/light theme",
      "Contact form",
      "Basic SEO optimization",
      "Custom sections",
    ],
    cta: "Choose Professional",
    popular: true,
  },
  premium: {
    id: "premium",
    name: "Premium",
    price: 2499,
    priceLabel: "₹2,499",
    features: [
      "Responsive portfolio website",
      "About Me section",
      "Skills section",
      "Projects section",
      "Education details",
      "Resume download",
      "GitHub and LinkedIn links",
      "Contact section",
      "Free deployment on a suitable hosting platform",
      "2 revision rounds",
      "Premium UI/UX design",
      "Advanced project showcase",
      "Smooth animations",
      "Dark/light theme",
      "Contact form",
      "Basic SEO optimization",
      "Custom sections",
      "Advanced animations",
      "Custom-designed layouts",
      "Advanced interactive elements",
      "Enhanced project presentations",
      "Additional personalization",
      "Priority development",
      "3 revision rounds",
    ],
    cta: "Choose Premium",
    popular: false,
  },
};

export const faqData = [
  {
    id: 1,
    question: "What is a personal portfolio website?",
    answer:
      "A personal portfolio website is a single-page or multi-page website that showcases your skills, projects, achievements, resume, and professional identity. It serves as your online presence and helps recruiters and companies discover your work.",
  },
  {
    id: 2,
    question: "Who can order a website from FolioForge?",
    answer:
      "Students and recent graduates from B.Tech, BCA, MCA, AIML, Data Science, and other engineering programs, as well as freelancers and job seekers, can order a personal portfolio website from FolioForge.",
  },
  {
    id: 3,
    question: "What information do I need to provide?",
    answer:
      "You'll need to provide your name, educational information, skills, projects, resume, and design preferences. We'll use this information to create a personalized website tailored to your needs.",
  },
  {
    id: 4,
    question: "How much does a portfolio website cost?",
    answer:
      "Packages start at ₹999 for the Starter plan. The Professional plan is ₹1,499 and the Premium plan is ₹2,499. Custom domain registration and paid third-party services may cost extra.",
  },
  {
    id: 5,
    question: "How long does development take?",
    answer:
      "Development timelines will be confirmed once an order is placed. Typical turnaround times range from 7-14 business days depending on the package and complexity of requirements.",
  },
  {
    id: 6,
    question: "Will my website work on mobile?",
    answer:
      "Yes, all FolioForge websites are fully responsive and optimized to work perfectly on mobile phones, tablets, laptops, and desktops.",
  },
  {
    id: 7,
    question: "Can I download my resume from my website?",
    answer:
      "Yes, all packages include a resume download feature. Visitors can download your resume directly from your portfolio website.",
  },
  {
    id: 8,
    question: "Can I connect my GitHub and LinkedIn?",
    answer:
      "Yes, all packages include GitHub and LinkedIn integration. You can showcase your GitHub repositories and link to your LinkedIn profile directly from your website.",
  },
  {
    id: 9,
    question: "Do I get a custom domain?",
    answer:
      "Custom domain registration is available at an additional cost. Starter and Professional packages can use a subdomain, while the Premium package includes custom domain setup.",
  },
  {
    id: 10,
    question: "Can I request changes after delivery?",
    answer:
      "Yes, all packages include revision rounds. Starter and Professional include 2 revisions, while Premium includes 3 revisions. Additional changes may be subject to extra charges.",
  },
  {
    id: 11,
    question: "How do I pay?",
    answer:
      "Payment is processed via WhatsApp after the enquiry form is submitted. We'll generate a professional message with your details and selected package for you to complete the payment securely.",
  },
  {
    id: 12,
    question: "Will I own my website?",
    answer:
      "Yes, once delivered, you fully own your website. The code, design, and all content are transferred to you. You can host it anywhere or make any modifications you desire.",
  },
];

export const testimonialPlaceholder = {
  name: "",
  role: "",
  comment: "Your experience could be featured here.",
  avatar: "/placeholder-avatar.svg",
};

export const heroData = {
  headline: "Your talent deserves its own website.",
  subheading:
    "Turn your skills, projects and achievements into a stunning personal portfolio website. Built professionally for students who want to stand out.",
  ctaPrimary: "Get My Portfolio",
  ctaSecondary: "Explore Examples",
  pricing: "Personal portfolio websites starting at ₹999.",
  trustPoints: [
    "Mobile-friendly websites",
    "Professional design",
    "Resume integration",
    "Custom personal branding",
  ],
};

export const whyChooseData = {
  heading: "More than just a resume.",
  subheading:
    "Your portfolio website is your professional identity online. Here's why students choose FolioForge:",
  cards: [
    {
      id: 1,
      title: "Showcase Your Projects",
      description:
        "Present your academic, personal and professional projects in one place with descriptions, images, and links.",
      icon: "Briefcase",
    },
    {
      id: 2,
      title: "Build Your Online Identity",
      description:
        "Give recruiters, companies and collaborators one professional link to discover your work.",
      icon: "Globe",
    },
    {
      id: 3,
      title: "Stand Out",
      description:
        "Present your skills and achievements in an organized and attractive format that captures attention.",
      icon: "Zap",
    },
    {
      id: 4,
      title: "Share Everything Easily",
      description:
        "Share one website link instead of sending multiple documents and links to every recruiter or collaborator.",
      icon: "Share",
    },
  ],
};

export const featuresData = {
  heading: "Everything you need. In one place.",
  features: [
    "Personalized homepage",
    "About Me section",
    "Professional profile section",
    "Technical skills",
    "Project showcase",
    "Certifications and achievements",
    "Education details",
    "Experience section",
    "Resume download",
    "GitHub integration",
    "LinkedIn integration",
    "Contact information",
    "Responsive mobile design",
    "Basic SEO setup",
    "Website deployment",
  ],
};

export const demoData = {
  developer: {
    title: "Developer Portfolio",
    theme: "Dark",
    category: "Developer",
    description:
      "A modern dark-themed portfolio showcasing technical skills, projects, and GitHub integration.",
    features: [
      "Modern typography",
      "Technical skills section",
      "Project showcase with filters",
      "GitHub integration",
      "Smooth animations",
    ],
  },
  aiml: {
    title: "AI/ML Student Portfolio",
    theme: "Light",
    category: "AI/ML",
    description:
      "A minimalist light-themed portfolio focusing on AI/ML projects, technical achievements, and certifications.",
    features: [
      "Minimalist design",
      "AI/ML project showcase",
      "Certifications section",
      "Research interests",
      "Clean layout",
    ],
  },
  creative: {
    title: "Creative Professional Portfolio",
    theme: "Editorial",
    category: "Creative",
    description:
      "A premium editorial-designed portfolio showcasing creative projects, experience, and personal brand.",
    features: [
      "Editorial design",
      "Personal introduction",
      "Creative project showcase",
      "Experience section",
      "Contact information",
    ],
  },
};

export const ctaData = {
  headline: "Want something like this? Build My Portfolio.",
  description:
    "Create your own professional portfolio website in just a few steps.",
};