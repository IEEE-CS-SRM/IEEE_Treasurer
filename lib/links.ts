// IEEE Important Links Database
// All IEEE Links - Updated

export interface LinkItem {
  id: string
  title: string
  url: string
  description?: string
  category: 'Main' | 'Drive' | 'Canva' | 'Figma' | 'Forms'
}

export const importantLinks: LinkItem[] = [
  // Main Links
  {
    id: '1',
    title: 'IEEE LinkTree',
    url: 'https://linktr.ee/IEEE_CS_SRMIST',
    description: 'All IEEE CS SRM links in one place',
    category: 'Main',
  },
  {
    id: '2',
    title: 'IEEE Website',
    url: 'https://www.ieeecssrm.in',
    description: 'Official IEEE CS SRM website',
    category: 'Main',
  },
  {
    id: '3',
    title: 'HIZE 2026 Website',
    url: 'https://hize2026.ieeecssrm.in',
    description: 'HIZE 2026 event website',
    category: 'Main',
  },
  {
    id: '4',
    title: 'Notion Invite',
    url: 'https://www.notion.so/invite/5906b839398d264d981a80abe7c826e4bc5fc9e1',
    description: 'IEEE CS SRM Notion workspace',
    category: 'Main',
  },

  // Drive Links
  {
    id: '5',
    title: 'Team Pics',
    url: 'https://drive.google.com/drive/folders/Profile_Pic_Folder',
    description: 'Team profile pictures folder',
    category: 'Drive',
  },
  {
    id: '6',
    title: 'HIZE 2026 QRs',
    url: 'https://drive.google.com/drive/folders/HIZE_2026_QRs',
    description: 'HIZE 2026 QR codes',
    category: 'Drive',
  },
  {
    id: '7',
    title: 'IEEE Old Files',
    url: 'https://drive.google.com/drive/folders/IEEE',
    description: 'Archive of IEEE old files',
    category: 'Drive',
  },
  {
    id: '8',
    title: 'IEEE Events MediaBase',
    url: 'https://drive.google.com/drive/folders/IEEE_Events_MediaBase',
    description: 'Media files for IEEE events',
    category: 'Drive',
  },
  {
    id: '9',
    title: 'Team Member Pics For WebPage & PPT',
    url: 'https://drive.google.com/drive/folders/PHOTOS_FOR_WEBSITE_PPT',
    description: 'Team photos for website and presentations',
    category: 'Drive',
  },
  {
    id: '10',
    title: 'QR Codes',
    url: 'https://drive.google.com/drive/folders/QR_IEEE',
    description: 'IEEE QR codes collection',
    category: 'Drive',
  },
  {
    id: '11',
    title: 'Printables',
    url: 'https://drive.google.com/drive/folders/Printable_Files_IEEE_Inauguration_2025',
    description: 'Printable files for IEEE Inauguration 2025',
    category: 'Drive',
  },
  {
    id: '12',
    title: 'IEEE Bills',
    url: 'https://drive.google.com/drive/folders/IEEE_Bills',
    description: 'IEEE bills and financial documents',
    category: 'Drive',
  },

  // Canva Links
  {
    id: '13',
    title: 'HIZE 2026 Brochure',
    url: 'https://www.canva.com/design/DAG9QoP3CUU/Qky66K9CFmS5l3OfUnDlgw/edit',
    description: 'HIZE 2026 event brochure design',
    category: 'Canva',
  },
  {
    id: '14',
    title: 'Poster Templates',
    url: 'https://www.canva.com/design/DAGyAbwJvRA/e-vEmSD8aCOviuvStl1UCQ/edit',
    description: 'IEEE poster design templates',
    category: 'Canva',
  },
  {
    id: '15',
    title: 'PPT For IEEE CS Inauguration',
    url: 'https://www.canva.com/design/DAGyHErqsgs/Rx_a4_gkLX52spqYSrDPiA/edit?utm_content=DAGyHErqsgs&utm_campaign=designshare&utm_medium=link2&utm_source=sharebutton',
    description: 'IEEE CS Inauguration presentation',
    category: 'Canva',
  },
  {
    id: '16',
    title: 'Student Member Brochure',
    url: 'https://www.canva.com/design/DAGbJCv-ECs/D1UAlx-xtAVUaics7NDURg/edit',
    description: 'Student membership brochure design',
    category: 'Canva',
  },

  // Figma Links
  {
    id: '17',
    title: 'Designs',
    url: 'https://www.figma.com/@ieeecssrm',
    description: 'IEEE CS SRM design files',
    category: 'Figma',
  },

  // Google Forms
  {
    id: '18',
    title: 'IEEE CS Inauguration Feedback Form',
    url: 'https://docs.google.com/forms/d/1b1RAmkBjXzoJKMYTaGq6DYzWRTnzIkykrIh6UwzoI5M/edit',
    description: 'Feedback form for IEEE CS Inauguration',
    category: 'Forms',
  },
  {
    id: '19',
    title: 'IEEE CS Recruitment Form',
    url: 'https://docs.google.com/forms/u/1/d/e/1FAIpQLScFjEw3ORtEOLjOZJ4MERI1WmEyvb1INJjG4K96dpFvveZVVA/viewform?usp=send_form',
    description: 'Recruitment form for IEEE CS SRM',
    category: 'Forms',
  },
]

// Category display order
export const categoryOrder: LinkItem['category'][] = [
  'Main',
  'Drive',
  'Canva',
  'Figma',
  'Forms',
]
