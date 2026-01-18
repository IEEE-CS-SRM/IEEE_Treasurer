// IEEE Important Links Database
// Update this file to add/modify links

export interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
  category: 'Resources' | 'Official' | 'Membership' | 'Events' | 'Tools' | 'Social'
}

export const importantLinks: LinkItem[] = [
  // Resources
  {
    id: '1',
    title: 'All IEEE Links - Updated Live',
    url: 'https://docs.google.com/document/d/1z6SEAJaOig3UJv4oAEyZLOMWeFZABHMbIbGcwJg8ciY/edit?usp=sharing',
    description: 'Comprehensive list of all IEEE links and resources',
    category: 'Resources',
  },
  {
    id: '2',
    title: 'IEEE Xplore Digital Library',
    url: 'https://ieeexplore.ieee.org',
    description: 'Access to IEEE publications, journals, and research papers',
    category: 'Resources',
  },
  {
    id: '3',
    title: 'IEEE Standards',
    url: 'https://standards.ieee.org',
    description: 'IEEE standards and technical specifications',
    category: 'Resources',
  },
  {
    id: '4',
    title: 'IEEE Spectrum',
    url: 'https://spectrum.ieee.org',
    description: 'IEEE\'s flagship magazine covering technology and innovation',
    category: 'Resources',
  },
  
  // Official
  {
    id: '5',
    title: 'IEEE Computer Society SRM',
    url: 'https://ieeecssrm.in',
    description: 'Official IEEE CS SRM website',
    category: 'Official',
  },
  {
    id: '6',
    title: 'IEEE Official Website',
    url: 'https://www.ieee.org',
    description: 'Main IEEE organization website',
    category: 'Official',
  },
  {
    id: '7',
    title: 'IEEE Computer Society',
    url: 'https://www.computer.org',
    description: 'Official IEEE Computer Society website',
    category: 'Official',
  },
  {
    id: '8',
    title: 'IEEE India Council',
    url: 'https://www.ieee.org.in',
    description: 'IEEE India Council official website',
    category: 'Official',
  },
  
  // Membership
  {
    id: '9',
    title: 'IEEE Membership Portal',
    url: 'https://www.ieee.org/membership',
    description: 'IEEE membership management and benefits portal',
    category: 'Membership',
  },
  {
    id: '10',
    title: 'IEEE Collabratec',
    url: 'https://ieee-collabratec.ieee.org',
    description: 'IEEE professional networking and collaboration platform',
    category: 'Membership',
  },
  {
    id: '11',
    title: 'IEEE Student Membership',
    url: 'https://www.ieee.org/membership/students',
    description: 'Student membership information and benefits',
    category: 'Membership',
  },
  {
    id: '12',
    title: 'IEEE Membership Renewal',
    url: 'https://www.ieee.org/membership/renew',
    description: 'Renew your IEEE membership',
    category: 'Membership',
  },
  
  // Events
  {
    id: '13',
    title: 'IEEE Events',
    url: 'https://www.ieee.org/conferences',
    description: 'Find and register for IEEE conferences and events',
    category: 'Events',
  },
  {
    id: '14',
    title: 'IEEE Webinars',
    url: 'https://www.ieee.org/education/webinars',
    description: 'Access IEEE webinars and online learning',
    category: 'Events',
  },
  
  // Tools
  {
    id: '15',
    title: 'IEEE Author Center',
    url: 'https://www.ieee.org/publications/authors',
    description: 'Resources for IEEE authors and publication guidelines',
    category: 'Tools',
  },
  {
    id: '16',
    title: 'IEEE Citation Reference',
    url: 'https://www.ieee.org/content/dam/ieee-org/ieee/web/org/pubs/citation-ref.pdf',
    description: 'IEEE citation format reference guide',
    category: 'Tools',
  },
  
  // Social
  {
    id: '17',
    title: 'IEEE LinkedIn',
    url: 'https://www.linkedin.com/company/ieee',
    description: 'IEEE official LinkedIn page',
    category: 'Social',
  },
  {
    id: '18',
    title: 'IEEE Twitter',
    url: 'https://twitter.com/IEEEorg',
    description: 'IEEE official Twitter account',
    category: 'Social',
  },
]

// Category display order
export const categoryOrder: LinkItem['category'][] = [
  'Resources',
  'Official',
  'Membership',
  'Events',
  'Tools',
  'Social',
]
