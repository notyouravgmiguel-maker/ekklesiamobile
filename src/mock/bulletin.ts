import { BulletinItem } from '../types';

export const mockBulletin: BulletinItem = {
  id: 'bulletin-current',
  dateStr: 'Sunday, 8 November 2026',
  theme: 'Walking in Divine Purpose',
  memoryVerse: {
    text: 'And we know that in all things God works for the good of those who love him, who have been called according to his purpose.',
    reference: 'Romans 8:28 (NIV)',
  },
  pastoralWord:
    'Beloved church family, as we gather in His sacred presence this glorious morning, remember that your life is not a series of random accidents. Before the foundations of the world were laid, God marked you out for a distinct glory and impact. May your eyes and heart be opened to perceive every divine door He is opening in your business, family, and spiritual walk this week.',
  orderOfService: [
    { time: '09:00 AM', activity: 'Opening Prayer & Call to Worship', leader: 'Elder Michael Obi' },
    { time: '09:15 AM', activity: 'High Praise & Intimate Worship', leader: 'Ekklesia Voices & Band' },
    { time: '09:45 AM', activity: 'Welcome First-Timers & Church News', leader: 'Sis. Funke Daniel' },
    { time: '09:55 AM', activity: 'Tithes, Offerings & Covenant Seed', leader: 'Deaconess Chidinma Eze' },
    { time: '10:10 AM', activity: 'The Word: "Walking in Purpose"', leader: 'Pastor Tunde Adeyemi' },
    { time: '10:55 AM', activity: 'Altar Call, Ministry & Benediction', leader: 'Pastoral Team' },
  ],
  announcements: [
    'Couples Fellowship holds this Friday at 7:00 PM. Kindly RSVP through your app or at the protocol desk.',
    'Water Baptismal Service holds next Saturday at 9:00 AM. Candidates should register with the pastoral office.',
    'First-time visitors are warmly invited to the Agape Lounge right after the benediction for a warm reception.',
    'Midweek Communion & Word holds this Wednesday at 6:30 PM physically and on Ekklesia Online.',
  ],
  prayerPoints: [
    'Grace to discern the sovereign will of God in every crossroad and dilemma this season.',
    'Supernatural speed and divine protection over every traveling family in our assembly.',
    'Mighty harvest of souls in our communities and wisdom for our evangelism outreaches.',
    'Health, vigor, and revelation power upon our senior pastors and pastoral team.',
  ],
  sermonOutline: {
    title: 'Walking in Purpose (Romans 8:28-30)',
    points: [
      'I. The Sovereign Initiator: God ordained your steps before your birth.',
      'II. The Crucible of Alignment: How God works in challenging situations.',
      'III. The Calling & Justification: Living boldly as an ambassador of Christ.',
      'IV. The Glorification: The unstoppable destiny reserved for the believer.',
    ],
  },
};

