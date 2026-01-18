export interface CommitteeMember {
  name: string
  position: string
  email: string
  raNumber: string
}

export const COMMITTEE_MEMBERS: CommitteeMember[] = [
  {
    name: 'Keshav Gupta',
    position: 'Chairperson',
    email: 'kg9687@srmist.edu.in',
    raNumber: 'RA2311003010154',
  },
  {
    name: 'Ushnish Ghosal',
    position: 'Vice-Chairperson',
    email: 'ug9320@srmist.edu.in',
    raNumber: 'RA2311003010677',
  },
  {
    name: 'Iraa Jayakumar',
    position: 'Secretary',
    email: 'ij0308@srmist.edu.in',
    raNumber: 'RA2311003010374',
  },
  {
    name: 'Harsh Agarwal',
    position: 'Treasurer',
    email: 'ha1487@srmist.edu.in',
    raNumber: 'RA2311003012246',
  },
  {
    name: 'Krishna Aggarwal',
    position: 'Technical Head',
    email: 'ka2937@srmist.edu.in',
    raNumber: 'RA2311003010688',
  },
  {
    name: 'Akshit Ohri',
    position: 'Web Development Head',
    email: 'ao1527@srmist.edu.in',
    raNumber: 'RA2311003010138',
  },
  {
    name: 'Shubham Bhandari',
    position: 'Operations & Resources Head',
    email: 'sb1324@srmist.edu.in',
    raNumber: 'RA2311003012063',
  },
  {
    name: 'Vani Jaiswal',
    position: 'Social-Media Head',
    email: 'vj2445@srmist.edu.in',
    raNumber: 'RA2311003012069',
  },
  {
    name: 'Aayushman Kathayat',
    position: 'Event Management Head',
    email: 'ak1320@srmist.edu.in',
    raNumber: 'RA2311003011227',
  },
  {
    name: 'Manaswi Singh',
    position: 'Design Head',
    email: 'ms5852@srmist.edu.in',
    raNumber: 'RA2311003011059',
  },
  {
    name: 'Saumya Singh',
    position: 'Public Relations Head',
    email: 'ss1807@srmist.edu.in',
    raNumber: 'RA2311026010194',
  },
  {
    name: 'Vanshika Sharma',
    position: 'Media & Outreach Head',
    email: 'vs9129@srmist.edu.in',
    raNumber: 'RA23110',
  },
]

export const ALLOWED_NAMES = COMMITTEE_MEMBERS.map(member => member.name)

export function getMemberByName(name: string): CommitteeMember | undefined {
  return COMMITTEE_MEMBERS.find(
    member => member.name.toLowerCase() === name.toLowerCase()
  )
}

export function getMemberByEmail(email: string): CommitteeMember | undefined {
  return COMMITTEE_MEMBERS.find(
    member => member.email.toLowerCase() === email.toLowerCase()
  )
}
