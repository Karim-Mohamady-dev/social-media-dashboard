export type PlatformId = 'instagram' | 'x' | 'linkedin' | 'tiktok'

export interface Platform {
  id: PlatformId
  followers: number
  growth: number // followers gained this week (can be negative)
  engagement: number // percent
  spark: number[] // 7 daily follower-gain points for the sparkline
}

export const PLATFORMS: Platform[] = [
  { id: 'instagram', followers: 48200, growth: 1240, engagement: 4.6, spark: [420, 455, 448, 470, 512, 498, 530] },
  { id: 'x', followers: 31800, growth: 420, engagement: 2.1, spark: [300, 310, 295, 320, 305, 330, 318] },
  { id: 'linkedin', followers: 21500, growth: 860, engagement: 3.4, spark: [180, 195, 210, 205, 225, 240, 235] },
  { id: 'tiktok', followers: 67400, growth: 3120, engagement: 5.8, spark: [520, 560, 545, 610, 640, 625, 690] },
]

// Follower total: 48200 + 31800 + 21500 + 67400 = 168900 (verified by script, see README).
export const TOTAL_FOLLOWERS = PLATFORMS.reduce((s, p) => s + p.followers, 0)

export const PLATFORM_LIMITS: Record<PlatformId, number> = {
  instagram: 2200,
  x: 280,
  linkedin: 3000,
  tiktok: 2200,
}

export interface ScheduledPost {
  id: string
  platforms: PlatformId[]
  text: string
  date: string // ISO date
  time: string // HH:MM
}

export const SCHEDULED_POSTS: ScheduledPost[] = [
  { id: 'PST-01', platforms: ['instagram'], text: 'Behind the scenes: our morning routine in the studio — coffee, cameras, and a lot of sticky notes.', date: '2026-11-28', time: '09:00' },
  { id: 'PST-02', platforms: ['tiktok'], text: 'POV: you finally post the video you have been editing for three days.', date: '2026-11-28', time: '12:30' },
  { id: 'PST-03', platforms: ['x'], text: 'Quick thread: 5 small habits that doubled our engagement this month. Number 3 surprised us.', date: '2026-11-28', time: '18:00' },
  { id: 'PST-04', platforms: ['linkedin'], text: 'Hiring update: we are growing the content team. Here is what we look for in a creator.', date: '2026-11-29', time: '10:00' },
  { id: 'PST-05', platforms: ['instagram'], text: 'New reel drops tomorrow — guess the theme in the comments.', date: '2026-11-29', time: '17:00' },
  { id: 'PST-06', platforms: ['tiktok'], text: 'Day in the life of a social media manager (spoiler: it is mostly spreadsheets).', date: '2026-11-30', time: '11:00' },
  { id: 'PST-07', platforms: ['x'], text: 'Poll: what should we post next — tutorials, bloopers, or Q&A?', date: '2026-11-30', time: '15:00' },
  { id: 'PST-08', platforms: ['linkedin'], text: 'What our analytics taught us about posting on Sundays — a short case study.', date: '2026-12-01', time: '09:30' },
]

export interface PublishedPost {
  id: string
  platforms: PlatformId[]
  text: string
  date: string
  time: string
  likes: number
  comments: number
  shares: number
}

export const PUBLISHED_POSTS: PublishedPost[] = [
  { id: 'PUB-01', platforms: ['instagram'], text: 'Our most-liked post of the month — thank you for 10,000 likes!', date: '2026-11-25', time: '18:00', likes: 3420, comments: 412, shares: 188 },
  { id: 'PUB-02', platforms: ['tiktok'], text: 'The trend everyone is copying — our take on it.', date: '2026-11-26', time: '12:00', likes: 5210, comments: 689, shares: 402 },
  { id: 'PUB-03', platforms: ['x'], text: 'Monday motivation, but make it honest.', date: '2026-11-24', time: '09:00', likes: 980, comments: 121, shares: 64 },
]

export interface DayEngagement {
  date: string // ISO date
  likes: number
  comments: number
  shares: number
}

// 30 days of engagement, 2026-10-29 .. 2026-11-27. The chart aggregates these live.
export const DAILY_ENGAGEMENT: DayEngagement[] = [
  { date: '2026-10-29', likes: 1180, comments: 132, shares: 54 },
  { date: '2026-10-30', likes: 1240, comments: 141, shares: 58 },
  { date: '2026-10-31', likes: 1390, comments: 158, shares: 66 },
  { date: '2026-11-01', likes: 1310, comments: 149, shares: 61 },
  { date: '2026-11-02', likes: 1420, comments: 163, shares: 70 },
  { date: '2026-11-03', likes: 1280, comments: 146, shares: 59 },
  { date: '2026-11-04', likes: 1510, comments: 171, shares: 74 },
  { date: '2026-11-05', likes: 1470, comments: 168, shares: 71 },
  { date: '2026-11-06', likes: 1590, comments: 182, shares: 79 },
  { date: '2026-11-07', likes: 1620, comments: 189, shares: 82 },
  { date: '2026-11-08', likes: 1480, comments: 170, shares: 73 },
  { date: '2026-11-09', likes: 1550, comments: 176, shares: 76 },
  { date: '2026-11-10', likes: 1680, comments: 193, shares: 84 },
  { date: '2026-11-11', likes: 1610, comments: 185, shares: 80 },
  { date: '2026-11-12', likes: 1740, comments: 199, shares: 87 },
  { date: '2026-11-13', likes: 1690, comments: 194, shares: 83 },
  { date: '2026-11-14', likes: 1810, comments: 206, shares: 91 },
  { date: '2026-11-15', likes: 1720, comments: 197, shares: 86 },
  { date: '2026-11-16', likes: 1860, comments: 211, shares: 93 },
  { date: '2026-11-17', likes: 1790, comments: 204, shares: 89 },
  { date: '2026-11-18', likes: 1920, comments: 218, shares: 96 },
  { date: '2026-11-19', likes: 1880, comments: 213, shares: 94 },
  { date: '2026-11-20', likes: 1960, comments: 224, shares: 99 },
  { date: '2026-11-21', likes: 1840, comments: 214, shares: 96 },
  { date: '2026-11-22', likes: 2015, comments: 238, shares: 112 },
  { date: '2026-11-23', likes: 1760, comments: 198, shares: 88 },
  { date: '2026-11-24', likes: 2230, comments: 261, shares: 121 },
  { date: '2026-11-25', likes: 2480, comments: 289, shares: 134 },
  { date: '2026-11-26', likes: 2310, comments: 272, shares: 118 },
  { date: '2026-11-27', likes: 2650, comments: 301, shares: 142 },
]

export type HeatLevel = 'low' | 'medium' | 'high'

export interface HeatCell {
  day: number // 0 = Monday .. 6 = Sunday
  time: string
  level: HeatLevel
  avg: number // average engagement percent for that slot
}

export const HEAT_SLOTS = ['09:00', '12:00', '18:00', '21:00']

export const HEATMAP: HeatCell[] = [
  { day: 0, time: '09:00', level: 'low', avg: 1.8 },
  { day: 0, time: '12:00', level: 'medium', avg: 2.6 },
  { day: 0, time: '18:00', level: 'high', avg: 3.9 },
  { day: 0, time: '21:00', level: 'medium', avg: 2.4 },
  { day: 1, time: '09:00', level: 'medium', avg: 2.5 },
  { day: 1, time: '12:00', level: 'medium', avg: 2.9 },
  { day: 1, time: '18:00', level: 'high', avg: 4.2 },
  { day: 1, time: '21:00', level: 'low', avg: 1.9 },
  { day: 2, time: '09:00', level: 'low', avg: 1.6 },
  { day: 2, time: '12:00', level: 'high', avg: 3.7 },
  { day: 2, time: '18:00', level: 'high', avg: 4.0 },
  { day: 2, time: '21:00', level: 'medium', avg: 2.7 },
  { day: 3, time: '09:00', level: 'medium', avg: 2.8 },
  { day: 3, time: '12:00', level: 'medium', avg: 3.0 },
  { day: 3, time: '18:00', level: 'high', avg: 3.8 },
  { day: 3, time: '21:00', level: 'medium', avg: 2.5 },
  { day: 4, time: '09:00', level: 'low', avg: 2.0 },
  { day: 4, time: '12:00', level: 'high', avg: 3.6 },
  { day: 4, time: '18:00', level: 'medium', avg: 3.1 },
  { day: 4, time: '21:00', level: 'low', avg: 1.7 },
  { day: 5, time: '09:00', level: 'medium', avg: 2.9 },
  { day: 5, time: '12:00', level: 'high', avg: 4.1 },
  { day: 5, time: '18:00', level: 'medium', avg: 3.2 },
  { day: 5, time: '21:00', level: 'medium', avg: 2.6 },
  { day: 6, time: '09:00', level: 'low', avg: 1.9 },
  { day: 6, time: '12:00', level: 'medium', avg: 2.7 },
  { day: 6, time: '18:00', level: 'high', avg: 3.5 },
  { day: 6, time: '21:00', level: 'low', avg: 1.5 },
]

export interface Mention {
  id: string
  author: string
  platform: PlatformId
  text: string
  time: string
}

export const MENTIONS: Mention[] = [
  { id: 'MNT-01', author: 'Sara Ahmed', platform: 'instagram', text: 'Love this! How do you plan your content calendar?', time: '2h ago' },
  { id: 'MNT-02', author: 'Omar Khalid', platform: 'tiktok', text: 'This tutorial saved my week, thank you!', time: '3h ago' },
  { id: 'MNT-03', author: 'Layla Hassan', platform: 'x', text: 'Can you share the tool you used for the thumbnail?', time: '5h ago' },
  { id: 'MNT-04', author: 'Jonas Weber', platform: 'linkedin', text: 'Great insights — would love to collaborate.', time: '8h ago' },
  { id: 'MNT-05', author: 'Mia Chen', platform: 'instagram', text: 'The colours in this post are gorgeous.', time: '1d ago' },
  { id: 'MNT-06', author: 'Adam Doyle', platform: 'tiktok', text: 'Tried this and it actually worked.', time: '1d ago' },
  { id: 'MNT-07', author: 'Noor Ali', platform: 'x', text: 'When is the next live Q&A?', time: '2d ago' },
]
