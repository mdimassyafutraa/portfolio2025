// English versions of the data files. The Indonesian originals stay untouched in
// projectData.js, workData.js and skillData.js; localize() lays these on top when lang is 'en'.

export const projectsEn = {
  1: {
    title: 'Customer Queue System',
    fullDesc:
      'Built a web-based customer queue application with React and Supabase. It helps staff manage queues and monitor service at the branch office. Separate access levels exist for security staff, customer service and admins, and queue status updates in realtime.',
    highlights: [
      'Queue number generation and customer data recording.',
      'Realtime monitoring of queues and service status.',
      'Account and access management based on user roles.',
      'An admin dashboard to monitor service activity.',
      'Supabase integration for data storage and realtime updates.',
    ],
  },
  2: {
    fullDesc:
      'Built a web application to support registration and participant management for the Open House at PT KAI UPT Balai Yasa Lahat. The system records registrants, manages visit quotas and helps the committee verify participants on arrival with QR codes.',
    highlights: [
      'Participant records and visit quota management.',
      'QR code generation as each participant’s ticket.',
      'QR code scanning to check tickets at check-in.',
      'Attendance recording throughout the event.',
      'Participant data summaries for administration and reporting.',
    ],
  },
  3: {
    fullDesc:
      'Built a prototype digital guestbook to record visits at PT KAI UPT Balai Yasa Lahat. It provides guest data management, visit logging, QR code features and Excel export so information is easier to find and summarise.',
    highlights: [
      'Recording and managing guest visit data.',
      'Generating and scanning QR codes to identify guests.',
      'Searching and managing recorded guest data.',
      'Exporting visit data to Excel.',
      'A responsive interface built with Tailwind CSS.',
    ],
  },
  4: {
    fullDesc:
      'Built a web application that helps users plan their daily activities and schedules. The project uses Laravel as the backend and integrates Google OAuth and the Google Calendar API, so users can connect their Google account and manage their schedule from the app.',
    highlights: [
      'Sign-in with Google OAuth.',
      'Google Calendar API connection for schedule management.',
      'Recording and organising daily activities.',
      'All schedules managed in one application.',
      'An application interface built with Tailwind CSS.',
    ],
  },
  5: {
    fullDesc:
      'Built a website for the travel business Kanagara Travel using WordPress. The site was tailored to the business, from page design and travel service information to booking features, so prospective customers can browse packages and contact the provider more easily.',
    highlights: [
      'Building and customising the WordPress website design.',
      'Presenting travel packages and service information.',
      'Integrating booking features and a contact form.',
      'Adapting the layout for desktop and mobile devices.',
      'Basic SEO setup to help the site’s visibility.',
    ],
  },
  6: {
    fullDesc:
      'Built and developed the official website of Digijockeys, a creative digital business focused on website development, design and digital solutions. The project covers the business’s digital identity, a company profile website, and presentation of its services and portfolio to strengthen its online presence. Developed independently as Founder and Web Developer.',
    highlights: [
      'Built the digital identity and official website of Digijockeys.',
      'Developed a company profile website for the business.',
      'Presented service information, portfolio and business profile.',
      'Implemented a responsive design for desktop and mobile.',
      'Built animations and interactions with Framer Motion.',
      'Optimised the user experience and site appearance.',
      'Managed development and deployment of the business website.',
    ],
  },
};

const months = { Okt: 'Oct', Agu: 'Aug', Mei: 'May', Des: 'Dec' };
export const periodEn = (p) => p.replace(/\b(Okt|Agu|Mei|Des)\b/g, (m) => months[m]);

export const workEn = {
  mandiri: {
    role: 'Sales Generalist & Mortgage Assistant',
    location: 'Tanjung Enim Branch Office',
    type: 'Banking & Loan Administration',
    summary:
      'Started at Bank Mandiri in banking product sales, then moved on to mortgage (KPR) and auto loan (KKB) administration. The experience covers prospect management, document checks, data processing and operational coordination.',
    careerStages: {
      1: {
        stageTitle: 'Consumer Sales Generalist',
        badge: 'Sales & Acquisition',
        desc: 'Began my banking career selling consumer credit products, managing prospects and serving customers’ financing needs.',
        responsibilities: [
          'Marketed Mandiri Multipurpose Loans (KSM), Credit Cards and Mortgages (KPR) according to each prospect’s needs.',
          'Found and developed prospects through canvassing, networking and referrals.',
          'Managed prospect data and followed up to track each application’s progress.',
          'Screened prospective borrowers’ profiles and checked their application documents.',
          'Explained product features, interest rates, requirements and repayment simulations to prospects.',
          'Maintained good customer relationships through professional communication and service.',
        ],
      },
      2: {
        badge: 'Loan Administration',
        desc: 'Continued in banking operations, focusing on mortgage and auto loan application administration, document checks and loan data management.',
        responsibilities: [
          'Supported the administration of Mortgage (KPR) and Auto Loan (KKB) applications.',
          'Checked prospective borrowers’ documents for completeness and accuracy against the requirements.',
          'Entered, updated and managed loan application data to keep administration in order.',
          'Coordinated with the sales team and applicants on documents and application follow-up.',
          'Monitored application progress and made sure administration followed procedure.',
          'Informed applicants about document requirements and the stages of the loan application.',
        ],
      },
    },
    skills: [
      'Banking Administration',
      'Mortgage & Auto Loan Administration',
      'Document Verification',
      'Customer Data Management',
      'Microsoft Excel',
      'Customer Service',
      'Loan Simulation',
      'Prospecting',
      'Canvassing',
      'Operational Coordination',
    ],
    gallery: [
      'Bank Mandiri Work Activities',
      'Branch Operations',
      'Service and Coordination',
      'Professional Activities',
      'Administrative Work',
      'Operations Team',
      'At the Branch Office',
      'Customer Service',
      'Daily Work',
      'Document Checks',
      'Internal Team Coordination',
      'Operational Workplace',
      'Final Days of Work',
    ],
  },
  kai: {
    location: 'UPT Balai Yasa Lahat, South Sumatra',
    type: 'Information Technology & Systems Development',
    summary:
      'Worked on an Open House participant management system built with Laravel and QR codes, a digital guestbook prototype, and technical support for the company’s IT infrastructure.',
    careerStages: {
      1: {
        badge: 'Systems Development & IT Support',
        desc: 'Gained hands-on experience in web application development, event data management and IT support at PT KAI.',
        responsibilities: [
          'Built the Open House participant management system with Laravel, Bootstrap and JavaScript, with QR code generation and scanning and participant quota management.',
          'Built a digital guestbook prototype to support guest recording and data management.',
          'Developed QR code, scanning and Excel export features to simplify administration and reporting.',
          'Helped monitor the system during the Open House, including QR scanning and attendance recording.',
          'Compiled participant data to support event documentation and reporting.',
          'Assisted IT staff with maintaining hardware, IT infrastructure and the company’s operational network.',
        ],
      },
    },
    skills: [
      'Laravel',
      'PHP',
      'JavaScript',
      'Bootstrap',
      'Tailwind CSS',
      'MySQL',
      'QR Code Integration',
      'Excel Export',
      'Database Management',
      'IT Support',
      'Network Troubleshooting',
    ],
    gallery: [
      'Balai Yasa Lahat',
      'IT Maintenance and Coordination',
      'The PT KAI Workplace',
      'Balai Yasa Operational Support',
      'System Rollout on Site',
      'System and Device Checks',
      'IT Support Assignment',
    ],
  },
};

export const skillsEn = {
  'React.js': 'Building interfaces and interactive web applications',
  Laravel: 'Backend development and REST APIs',
  'Tailwind CSS': 'Building responsive web layouts',
  JavaScript: 'Application logic and web interaction',
  MySQL: 'Database management and SQL queries',
  PHP: 'Server-side application development',
  WordPress: 'CMS management and custom themes',
  Supabase: 'PostgreSQL database, authentication and APIs',
  'Git & GitHub': 'Version control and code management',
  Bootstrap: 'Building interfaces with responsive components',
  Figma: 'UI design and prototyping',
  'Next.js': 'React framework for web development',
  Clerk: 'Authentication and user account management',
  'Verifikasi Dokumen Pembiayaan': ['Loan Document Verification', 'Checking mortgage and auto loan documents for completeness'],
  'Administrasi Perbankan': ['Banking Administration', 'Managing credit administration according to SOP'],
  'Pengelolaan Database Nasabah': ['Customer Database Management', 'Entering, updating and managing customer data'],
  'Microsoft Excel': 'Data processing, formulas and reports',
  'Data Entry & Pengarsipan': ['Data Entry & Archiving', 'Data entry and digital archive management'],
  'Microsoft Word & PowerPoint': 'Preparing documents and presentations',
  'Layanan Nasabah': ['Customer Service', 'Communicating with customers and explaining products'],
  'Koordinasi Operasional': ['Operational Coordination', 'Coordinating work and team needs'],
  'Attention to Detail': 'Care in checking data and documents',
  'Analytical Thinking': 'Analysing information and solving problems',
  'Komunikasi Bisnis': ['Business Communication', 'Communicating clearly and professionally'],
  'Time Management & Adaptability': 'Managing time and adapting to the work',
};

export const skillTabsEn = { all: 'All' };
