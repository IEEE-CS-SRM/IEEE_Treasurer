export interface CommitteeMember {
  name: string
  email: string
  raNumber: string
  position: string
}

export const COMMITTEE_MEMBERS: CommitteeMember[] = [
  // Executive Committee
  { name: 'Keshav Gupta', email: 'kg9687@srmist.edu.in', raNumber: 'RA2311003010154', position: 'Chairperson' },
  { name: 'Ushnish Ghosal', email: 'ug9320@srmist.edu.in', raNumber: 'RA2311003010677', position: 'Vice - Chairperson' },
  { name: 'Iraa Jayakumar', email: 'ij0308@srmist.edu.in', raNumber: 'RA2311003010374', position: 'Secretary' },
  { name: 'Harsh Agarwal', email: 'ha1487@srmist.edu.in', raNumber: 'RA2311003012246', position: 'Treasurer' },
  { name: 'Krishna Aggarwal', email: 'ka2937@srmist.edu.in', raNumber: 'RA2311003010688', position: 'Technical Head' },
  { name: 'Akshit Ohri', email: 'ao1527@srmist.edu.in', raNumber: 'RA2311003010138', position: 'Web Development Head' },
  { name: 'Shubham Bhandari', email: 'sb1324@srmist.edu.in', raNumber: 'RA2311003012063', position: 'Operations & Resources Head' },
  { name: 'Vani Jaiswal', email: 'vj2445@srmist.edu.in', raNumber: 'RA2311003012069', position: 'Social-Media Head' },
  { name: 'Aayushman Kathayat', email: 'ak1320@srmist.edu.in', raNumber: 'RA2311003011227', position: 'Event Management Head' },
  { name: 'Manaswi Singh', email: 'ms5852@srmist.edu.in', raNumber: 'RA2311011059', position: 'Design Head' },
  { name: 'Saumya Singh', email: 'ss1807@srmist.edu.in', raNumber: 'RA2311026010194', position: 'Public Relations Head' },
  { name: 'Vanshika Sharma', email: 'vs9129@srmist.edu.in', raNumber: 'RA23110', position: 'Media & Outreach Head' },

  // Web Development Domain
  { name: 'Ayush Rudra', email: 'ar7105@srmist.edu.in', raNumber: 'RA2411003011283', position: 'Web Dev' },
  { name: 'MD Nayaj Mondal', email: 'mm9292@srmist.edu.in', raNumber: 'RA2411003011072', position: 'Web Dev' },
  { name: 'Nikita Deb', email: 'nd4157@srmist.edu.in', raNumber: 'RA2511003011567', position: 'Web Dev' },
  { name: 'Prithish Misra', email: 'pm4746@srmist.edu.in', raNumber: 'RA2511003011141', position: 'Web Dev' },
  { name: 'Rachana R', email: 'rachanaramkumar02@gmail.com', raNumber: 'RA2411003012486', position: 'Web Dev' },
  { name: 'Roudra Ghosal', email: 'rg9335@srmist.edu.in', raNumber: 'RA2411003011004', position: 'Web Dev' },
  { name: 'Shambhavi Mishra', email: 'sm7845@srmist.edu.in', raNumber: 'RA2411003011211', position: 'Web Dev' },
  { name: 'Shine Kaninwal', email: 'sk0075@srmist.edu.in', raNumber: 'RA2511003011809', position: 'Web Dev' },
  { name: 'Tanishi Agrawal', email: 'ta0118@srmist.edu.in', raNumber: 'RA2411003011895', position: 'Web Dev' },
  { name: 'Yatharth Gupta', email: 'reach2yatharth@gmail.com', raNumber: 'RA2411003011179', position: 'Web Dev' },
  { name: 'Astha Singh', email: 'asthaasingh011@gmail.com', raNumber: 'RA2411026010753', position: 'Web Dev' },

  // Technical Domain
  { name: 'Adhya Saxena', email: 'as3402@srmist.edu.in', raNumber: 'RA2511003011945', position: 'Technical' },
  { name: 'Bhoomika Khoiya', email: 'bk2168@srmist.edu.in', raNumber: 'RA2411026011293', position: 'Technical' },
  { name: 'Dipesh Kumar Pirojiwala', email: 'dp9111@srmist.edu.in', raNumber: 'RA2411003011342', position: 'Technical' },
  { name: 'Harish U', email: 'hu3036@srmist.edu.in', raNumber: 'RA2411003012459', position: 'Technical' },
  { name: 'Ishant Singh', email: 'is6896@srmist.edu.in', raNumber: 'RA2311003011117', position: 'Technical' },
  { name: 'Pragya Apoorva', email: 'pa5074@srmist.edu.in', raNumber: 'RA2311003010252', position: 'Technical' },
  { name: 'Premkumar Adesh Mali', email: 'premkumarmali0106@gmail.com', raNumber: 'RA2411026011277', position: 'Technical' },
  { name: 'Purav Agarwal', email: 'pa1383@srmist.edu.in', raNumber: 'RA2411026011282', position: 'Technical' },
  { name: 'Shreya', email: 'ss3367@srmist.edu.in', raNumber: 'RA2411031010017', position: 'Technical' },
  { name: 'Sneh Prasad', email: 'sp0701@srmist.edu.in', raNumber: 'RA2411026011311', position: 'Technical' },
  { name: 'Spandan Choubey', email: 'sc7414@srmist.edu.in', raNumber: 'RA2311003010392', position: 'Technical' },
  { name: 'Vedasree Ruttala', email: 'vr1457@srmist.edu.in', raNumber: 'RA2411003010784', position: 'Technical' },
  { name: 'Devangana Rameshan', email: 'dr0566@srmist.edu.in', raNumber: 'RA2411027010005', position: 'Technical' },
  { name: 'Prachi Gautam', email: 'pp8016@srmist.edu.in', raNumber: 'RA2532014010100', position: 'Technical' },
  { name: 'Boda Om', email: 'ob2723@srmist.edu.in', raNumber: 'RA2411042010044', position: 'Technical' },
  { name: 'Aanya Agrawal', email: 'aa5121@srmist.edu.in', raNumber: 'RA2411028010005', position: 'Technical' },
  { name: 'Altamash Tariq', email: 'at6367@srmist.edu.in', raNumber: 'RA2511003010947', position: 'Technical' },

  // Sponsorship & Finance Domain
  { name: 'A Yash', email: 'aa8735@srmist.edu.in', raNumber: 'RA2411056010262', position: 'Sponsorship & Finance' },
  { name: 'Neev Agarwal', email: 'na6896@srmist.edu.in', raNumber: 'RA2511003010693', position: 'Sponsorship & Finance' },
  { name: 'Seetharam H', email: 'sh3979@srmist.edu.in', raNumber: 'RA2411027010043', position: 'Sponsorship & Finance' },
  { name: 'Vishesh Jhabak', email: 'vj8711@srmist.edu.in', raNumber: 'RA2411003010006', position: 'Sponsorship & Finance' },

  // Public Relations Domain
  { name: 'Anwesha Sinha', email: 'as7881@srmist.edu.in', raNumber: 'RA2511027010065', position: 'Public Relations' },
  { name: 'Priyanshi Singh', email: 'ps9708@srmist.edu.in', raNumber: 'RA2511003010330', position: 'Public Relations' },
  { name: 'Samarth Periwal', email: 'samarthperiwal07@gmail.com', raNumber: 'RA2411031010001', position: 'Public Relations' },

  // Operations Domain
  { name: 'Aditya Kumar', email: 'ak1115@srmist.edu.in', raNumber: 'RA2511003011606', position: 'Operations' },
  { name: 'Arjun R', email: 'ar8893@srmist.edu.in', raNumber: 'RA2511003011154', position: 'Operations' },
  { name: 'Arya Sachin Phanase', email: 'ap0518@srmist.edu.in', raNumber: 'RA2411856010308', position: 'Operations' },
  { name: 'Chiraag Mutupuri', email: 'cm9662@srmist.edu.in', raNumber: 'RA2411026010941', position: 'Operations' },
  { name: 'Devika Santosh', email: 'ds0302@srmist.edu.in', raNumber: 'RA2411003012487', position: 'Operations' },
  { name: 'Dhruv Madhra', email: 'dm4818@srmist.edu.in', raNumber: 'RA2311013010019', position: 'Operations' },
  { name: 'Rojashree B', email: 'rb8565@srmist.edu.in', raNumber: 'RA2411031010040', position: 'Operations' },
  { name: 'Sarthak Mangalwedhekar', email: 'sm4454@srmist.edu.in', raNumber: 'RA2511033010095', position: 'Operations' },

  // Creatives & Design Domain
  { name: 'Danyaa Asokkumar', email: 'da3292@srmist.edu.in', raNumber: 'RA2512703010006', position: 'Creatives & Design' },
  { name: 'Narlapati Manoj Naga Venkata Siva', email: 'manoj79817@gmail.com', raNumber: 'RA2411033010104', position: 'Creatives & Design' },
  { name: 'Shivangi', email: 'sp5317@srmist.edu.in', raNumber: 'RA2411003010817', position: 'Creatives & Design' },

  // Faculty
  { name: 'Dr. Godfrey Winster S', email: '', raNumber: '', position: 'Associate Professor' },
  { name: 'Dr. M. Baskar', email: '', raNumber: '', position: 'Professor' },
]

export const ALLOWED_NAMES = COMMITTEE_MEMBERS.map(member => member.name)

// Normalize name for flexible matching (removes Dr., extra spaces, etc.)
function normalizeName(name: string): string {
  return name
    .toLowerCase()
    .replace(/^dr\.?\s*/i, '') // Remove "Dr." or "Dr" prefix
    .replace(/\s+/g, ' ') // Normalize multiple spaces to single space
    .trim()
}

// Extract name parts for flexible matching
function getNameParts(fullName: string): string[] {
  const normalized = normalizeName(fullName)
  const parts = normalized.split(/\s+/).filter(part => part.length > 0)
  return parts
}

// Check if input name matches any part of the member's name
function matchesName(inputName: string, memberName: string): boolean {
  if (!inputName || !memberName) return false
  
  const normalizedInput = normalizeName(inputName)
  const normalizedMember = normalizeName(memberName)
  
  // Exact match (case-insensitive)
  if (normalizedInput === normalizedMember) return true
  
  // Check if input is contained in member name
  if (normalizedMember.includes(normalizedInput)) return true
  
  // Check if any part of input matches any part of member name
  const inputParts = getNameParts(inputName)
  const memberParts = getNameParts(memberName)
  
  // If input has multiple parts, check if all parts are found in member name
  if (inputParts.length > 1) {
    return inputParts.every(part => 
      memberParts.some(memberPart => memberPart.includes(part) || part.includes(memberPart))
    )
  }
  
  // Single word input - check if it matches any part of member name
  return memberParts.some(part => 
    part.includes(normalizedInput) || normalizedInput.includes(part)
  )
}

export function getMemberByName(name: string): CommitteeMember | undefined {
  if (!name || typeof name !== 'string') return undefined
  
  // First try exact match
  const exactMatch = COMMITTEE_MEMBERS.find(
    member => member.name && typeof member.name === 'string' && member.name.toLowerCase() === name.toLowerCase()
  )
  if (exactMatch) return exactMatch
  
  // Then try flexible matching
  return COMMITTEE_MEMBERS.find(
    member => member.name && typeof member.name === 'string' && matchesName(name, member.name)
  )
}

export function getMemberByEmail(email: string): CommitteeMember | undefined {
  if (!email || typeof email !== 'string') return undefined
  return COMMITTEE_MEMBERS.find(
    member => member.email && typeof member.email === 'string' && member.email.toLowerCase() === email.toLowerCase()
  )
}
