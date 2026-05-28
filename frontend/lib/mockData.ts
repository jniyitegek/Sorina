// ─── Mock Data for SORINA Worker Dashboard ────────────────────
// Replace with real API calls once backend is ready.

export const mockWorker = {
  id: 'w-001',
  name: 'Amahoro Nkurunziza',
  role: 'Verified Worker',
  specialization: 'Electrical Engineer',
  location: 'Kigali, Rwanda',
  memberSince: 'March 2023',
  verified: true,
  online: true,
  trustScore: 89,
  avatarSrc: undefined,
}

export const mockStats = {
  trustScore: 89,
  jobsCompleted: 147,
  activeRequests: 3,
  totalEarnings: '2,840,000',
}

export interface JobCard {
  id: string
  title: string
  client: string
  clientInitial: string
  date: string
  amount: string
  status: 'verified' | 'pending' | 'rejected' | 'active'
  category: string
}

export const mockRecentJobs: JobCard[] = [
  {
    id: 'job-001',
    title: 'Residential Electrical Wiring',
    client: 'Uwimana Claudine',
    clientInitial: 'UC',
    date: 'May 18, 2026',
    amount: 'RWF 180,000',
    status: 'verified',
    category: 'Electrical',
  },
  {
    id: 'job-002',
    title: 'Solar Panel Installation',
    client: 'Habimana Sébastien',
    clientInitial: 'HS',
    date: 'May 15, 2026',
    amount: 'RWF 340,000',
    status: 'verified',
    category: 'Solar Energy',
  },
  {
    id: 'job-003',
    title: 'Office Electrical Inspection',
    client: 'Kigali Ventures Ltd.',
    clientInitial: 'KV',
    date: 'May 12, 2026',
    amount: 'RWF 95,000',
    status: 'active',
    category: 'Inspection',
  },
  {
    id: 'job-004',
    title: 'Generator Maintenance',
    client: 'Mutabazi Pierre',
    clientInitial: 'MP',
    date: 'May 10, 2026',
    amount: 'RWF 120,000',
    status: 'pending',
    category: 'Maintenance',
  },
]

export interface ActivityItem {
  id: string
  type: 'review' | 'payment' | 'request' | 'badge'
  title: string
  description: string
  time: string
  icon: 'star' | 'coin' | 'bell' | 'shield'
}

export const mockActivity: ActivityItem[] = [
  {
    id: 'act-001',
    type: 'review',
    title: '5-star review received',
    description: 'Uwimana Claudine left a 5-star review for the wiring job.',
    time: '2 hours ago',
    icon: 'star',
  },
  {
    id: 'act-002',
    type: 'payment',
    title: 'Payment received',
    description: 'RWF 340,000 credited for solar panel installation.',
    time: 'Yesterday',
    icon: 'coin',
  },
  {
    id: 'act-003',
    type: 'request',
    title: 'New job request',
    description: 'Office electrical inspection request from Kigali Ventures Ltd.',
    time: '2 days ago',
    icon: 'bell',
  },
]

export const mockVerification = {
  status: 'verified' as const,
  nationalId: true,
  skills: true,
  background: true,
  references: true,
  verifiedDate: 'April 14, 2025',
}

export const mockAvailableJobs = [
  {
    id: 'avail-001',
    title: 'Complete House Wiring (New Build)',
    client: 'Gisa Construction',
    clientInitial: 'GC',
    location: 'Kabeza, Kigali',
    budget: 'RWF 850,000 - 1,200,000',
    posted: '2 hours ago',
    urgency: 'High',
    category: 'Electrical',
    description: 'Looking for a certified electrician to wire a newly built 4-bedroom house. Materials will be provided. Need someone to start next week.',
  },
  {
    id: 'avail-002',
    title: 'Washing Machine Repair',
    client: 'Nadine Umutoni',
    clientInitial: 'NU',
    location: 'Nyabugogo, Kigali',
    budget: 'RWF 25,000 - 40,000',
    posted: '5 hours ago',
    urgency: 'Medium',
    category: 'Appliance Repair',
    description: 'Samsung front-load washing machine is not draining water properly. Needs inspection and repair.',
  },
  {
    id: 'avail-003',
    title: 'Office Network Setup',
    client: 'TechHub Rwanda',
    clientInitial: 'TR',
    location: 'Kacyiru, Kigali',
    budget: 'RWF 300,000',
    posted: '1 day ago',
    urgency: 'Medium',
    category: 'IT Support',
    description: 'We are moving to a new office and need CAT6 cables pulled for 20 workstations and a server rack configured.',
  },
  {
    id: 'avail-004',
    title: 'Solar Water Heater Installation',
    client: 'Jean-Paul Habimana',
    clientInitial: 'JH',
    location: 'Gisozi, Kigali',
    budget: 'RWF 150,000',
    posted: '2 days ago',
    urgency: 'Low',
    category: 'Solar Energy',
    description: 'Need a professional to install a 200L solar water heater on a tile roof. The heater is already purchased.',
  },
]
