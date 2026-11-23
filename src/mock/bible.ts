export interface BibleVerse {
  verseNumber: number;
  text: string;
}

export interface BookInfo {
  name: string;
  testament: 'Old' | 'New';
  chapters: number;
  category: string;
}

export const ALL_BIBLE_BOOKS: BookInfo[] = [
  // Old Testament (39 books)
  { name: 'Genesis', testament: 'Old', chapters: 50, category: 'Law' },
  { name: 'Exodus', testament: 'Old', chapters: 40, category: 'Law' },
  { name: 'Leviticus', testament: 'Old', chapters: 27, category: 'Law' },
  { name: 'Numbers', testament: 'Old', chapters: 36, category: 'Law' },
  { name: 'Deuteronomy', testament: 'Old', chapters: 34, category: 'Law' },
  { name: 'Joshua', testament: 'Old', chapters: 24, category: 'History' },
  { name: 'Judges', testament: 'Old', chapters: 21, category: 'History' },
  { name: 'Ruth', testament: 'Old', chapters: 4, category: 'History' },
  { name: '1 Samuel', testament: 'Old', chapters: 31, category: 'History' },
  { name: '2 Samuel', testament: 'Old', chapters: 24, category: 'History' },
  { name: '1 Kings', testament: 'Old', chapters: 22, category: 'History' },
  { name: '2 Kings', testament: 'Old', chapters: 25, category: 'History' },
  { name: '1 Chronicles', testament: 'Old', chapters: 29, category: 'History' },
  { name: '2 Chronicles', testament: 'Old', chapters: 36, category: 'History' },
  { name: 'Ezra', testament: 'Old', chapters: 10, category: 'History' },
  { name: 'Nehemiah', testament: 'Old', chapters: 13, category: 'History' },
  { name: 'Esther', testament: 'Old', chapters: 10, category: 'History' },
  { name: 'Job', testament: 'Old', chapters: 42, category: 'Poetry' },
  { name: 'Psalms', testament: 'Old', chapters: 150, category: 'Poetry' },
  { name: 'Proverbs', testament: 'Old', chapters: 31, category: 'Poetry' },
  { name: 'Ecclesiastes', testament: 'Old', chapters: 12, category: 'Poetry' },
  { name: 'Song of Solomon', testament: 'Old', chapters: 8, category: 'Poetry' },
  { name: 'Isaiah', testament: 'Old', chapters: 66, category: 'Prophets' },
  { name: 'Jeremiah', testament: 'Old', chapters: 52, category: 'Prophets' },
  { name: 'Lamentations', testament: 'Old', chapters: 5, category: 'Prophets' },
  { name: 'Ezekiel', testament: 'Old', chapters: 48, category: 'Prophets' },
  { name: 'Daniel', testament: 'Old', chapters: 12, category: 'Prophets' },
  { name: 'Hosea', testament: 'Old', chapters: 14, category: 'Prophets' },
  { name: 'Joel', testament: 'Old', chapters: 3, category: 'Prophets' },
  { name: 'Amos', testament: 'Old', chapters: 9, category: 'Prophets' },
  { name: 'Obadiah', testament: 'Old', chapters: 1, category: 'Prophets' },
  { name: 'Jonah', testament: 'Old', chapters: 4, category: 'Prophets' },
  { name: 'Micah', testament: 'Old', chapters: 7, category: 'Prophets' },
  { name: 'Nahum', testament: 'Old', chapters: 3, category: 'Prophets' },
  { name: 'Habakkuk', testament: 'Old', chapters: 3, category: 'Prophets' },
  { name: 'Zephaniah', testament: 'Old', chapters: 3, category: 'Prophets' },
  { name: 'Haggai', testament: 'Old', chapters: 2, category: 'Prophets' },
  { name: 'Zechariah', testament: 'Old', chapters: 14, category: 'Prophets' },
  { name: 'Malachi', testament: 'Old', chapters: 4, category: 'Prophets' },

  // New Testament (27 books)
  { name: 'Matthew', testament: 'New', chapters: 28, category: 'Gospels' },
  { name: 'Mark', testament: 'New', chapters: 16, category: 'Gospels' },
  { name: 'Luke', testament: 'New', chapters: 24, category: 'Gospels' },
  { name: 'John', testament: 'New', chapters: 21, category: 'Gospels' },
  { name: 'Acts', testament: 'New', chapters: 28, category: 'History' },
  { name: 'Romans', testament: 'New', chapters: 16, category: 'Epistles' },
  { name: '1 Corinthians', testament: 'New', chapters: 16, category: 'Epistles' },
  { name: '2 Corinthians', testament: 'New', chapters: 13, category: 'Epistles' },
  { name: 'Galatians', testament: 'New', chapters: 6, category: 'Epistles' },
  { name: 'Ephesians', testament: 'New', chapters: 6, category: 'Epistles' },
  { name: 'Philippians', testament: 'New', chapters: 4, category: 'Epistles' },
  { name: 'Colossians', testament: 'New', chapters: 4, category: 'Epistles' },
  { name: '1 Thessalonians', testament: 'New', chapters: 5, category: 'Epistles' },
  { name: '2 Thessalonians', testament: 'New', chapters: 3, category: 'Epistles' },
  { name: '1 Timothy', testament: 'New', chapters: 6, category: 'Epistles' },
  { name: '2 Timothy', testament: 'New', chapters: 4, category: 'Epistles' },
  { name: 'Titus', testament: 'New', chapters: 3, category: 'Epistles' },
  { name: 'Philemon', testament: 'New', chapters: 1, category: 'Epistles' },
  { name: 'Hebrews', testament: 'New', chapters: 13, category: 'Epistles' },
  { name: 'James', testament: 'New', chapters: 5, category: 'Epistles' },
  { name: '1 Peter', testament: 'New', chapters: 5, category: 'Epistles' },
  { name: '2 Peter', testament: 'New', chapters: 3, category: 'Epistles' },
  { name: '1 John', testament: 'New', chapters: 5, category: 'Epistles' },
  { name: '2 John', testament: 'New', chapters: 1, category: 'Epistles' },
  { name: '3 John', testament: 'New', chapters: 1, category: 'Epistles' },
  { name: 'Jude', testament: 'New', chapters: 1, category: 'Epistles' },
  { name: 'Revelation', testament: 'New', chapters: 22, category: 'Prophecy' },
];

export const BIBLE_TRANSLATIONS = [
  { id: 'WEB', name: 'World English Bible (Open Source)', tag: 'Modern Clear' },
  { id: 'KJV', name: 'King James Version (Public Domain)', tag: 'Classic Poetic' },
  { id: 'BBE', name: 'Bible in Basic English', tag: 'Simple Language' },
];

export const VERSE_OF_THE_DAY = {
  reference: 'Philippians 4:6-7',
  text: 'Don’t be anxious about anything, but in everything by prayer and petition with thanksgiving, let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and thoughts in Christ Jesus.',
  translation: 'WEB',
  reflection:
    'True spiritual peace does not come from the absence of difficulty, but from the unshakeable presence of God when we release our burdens into His hands.',
};

export const READING_PLANS = [
  {
    id: 'gospels-30',
    title: 'Through the Gospels',
    durationDays: 30,
    category: 'Jesus’ Life & Ministry',
    description: 'Walk daily with Christ through the miracles, parables, and resurrection.',
    currentDay: 8,
    readings: [
      { day: 1, passage: 'John 1:1-28', done: true },
      { day: 2, passage: 'John 1:29-51', done: true },
      { day: 3, passage: 'John 2:1-25', done: true },
      { day: 4, passage: 'John 3:1-21', done: true },
      { day: 5, passage: 'John 4:1-42', done: true },
      { day: 6, passage: 'Matthew 5:1-26', done: true },
      { day: 7, passage: 'Matthew 5:27-48', done: true },
      { day: 8, passage: 'Matthew 6:1-34', done: false },
      { day: 9, passage: 'Matthew 7:1-29', done: false },
      { day: 10, passage: 'Luke 8:1-25', done: false },
    ],
  },
  {
    id: 'psalms-comfort',
    title: 'Psalms of Peace & Refuge',
    durationDays: 14,
    category: 'Comfort & Prayer',
    description: 'Ancient prayers of hope, restoration, and deliverance in seasons of trial.',
    currentDay: 4,
    readings: [
      { day: 1, passage: 'Psalm 1', done: true },
      { day: 2, passage: 'Psalm 23', done: true },
      { day: 3, passage: 'Psalm 91', done: true },
      { day: 4, passage: 'Psalm 121', done: false },
      { day: 5, passage: 'Psalm 46', done: false },
      { day: 6, passage: 'Psalm 27', done: false },
      { day: 7, passage: 'Psalm 103', done: false },
    ],
  },
  {
    id: 'romans-grace',
    title: 'The Gospel of Grace: Romans',
    durationDays: 16,
    category: 'Theological Foundation',
    description: 'Paul’s masterpiece on faith, justification, the Holy Spirit, and destiny.',
    currentDay: 8,
    readings: [
      { day: 1, passage: 'Romans 1', done: true },
      { day: 2, passage: 'Romans 2', done: true },
      { day: 3, passage: 'Romans 3', done: true },
      { day: 4, passage: 'Romans 4', done: true },
      { day: 5, passage: 'Romans 5', done: true },
      { day: 6, passage: 'Romans 6', done: true },
      { day: 7, passage: 'Romans 7', done: true },
      { day: 8, passage: 'Romans 8', done: false },
      { day: 9, passage: 'Romans 9', done: false },
      { day: 10, passage: 'Romans 10', done: false },
    ],
  },
];

export const HIGHLIGHT_PALETTES = [
  { id: 'gold', name: 'Gold', color: '#F7DF94', border: '#C59B27' },
  { id: 'burgundy', name: 'Burgundy', color: '#F5D3D8', border: '#8A1D31' },
  { id: 'emerald', name: 'Emerald', color: '#D1FAE5', border: '#10B981' },
  { id: 'sky', name: 'Sky', color: '#E0F2FE', border: '#0284C7' },
  { id: 'violet', name: 'Violet', color: '#EDE9FE', border: '#8B5CF6' },
];

export const MOCK_BIBLE_CHAPTERS: Record<string, BibleVerse[]> = {
  'Romans-8': [
    { verseNumber: 1, text: 'There is therefore now no condemnation to those who are in Christ Jesus, who don’t walk according to the flesh, but according to the Spirit.' },
    { verseNumber: 2, text: 'For the law of the Spirit of life in Christ Jesus made me free from the law of sin and of death.' },
    { verseNumber: 3, text: 'For what the law couldn’t do, in that it was weak through the flesh, God did: sending his own Son in the likeness of sinful flesh and for sin, he condemned sin in the flesh;' },
    { verseNumber: 4, text: 'that the ordinance of the law might be fulfilled in us, who walk not after the flesh, but after the Spirit.' },
    { verseNumber: 14, text: 'For as many as are led by the Spirit of God, these are children of God.' },
    { verseNumber: 15, text: 'For you didn’t receive the spirit of bond again to fear, but you received the Spirit of adoption, by whom we cry, "Abba! Father!"' },
    { verseNumber: 16, text: 'The Spirit himself testifies with our spirit that we are children of God;' },
    { verseNumber: 17, text: 'and if children, then heirs; heirs of God, and joint heirs with Christ; if indeed we suffer with him, that we may also be glorified with him.' },
    { verseNumber: 18, text: 'For I consider that the sufferings of this present time are not worthy to be compared with the glory which will be revealed in us.' },
    { verseNumber: 26, text: 'In the same way, the Spirit also helps our weaknesses, for we don’t know how to pray as we ought. But the Spirit himself makes intercession for us with groanings which can’t be uttered.' },
    { verseNumber: 28, text: 'We know that all things work together for good for those who love God, to those who are called according to his purpose.' },
    { verseNumber: 31, text: 'What then shall we say about these things? If God is for us, who can be against us?' },
    { verseNumber: 32, text: 'He who didn’t spare his own Son, but delivered him up for us all, how would he not also with him freely give us all things?' },
    { verseNumber: 37, text: 'No, in all these things, we are more than conquerors through him who loved us.' },
    { verseNumber: 38, text: 'For I am persuaded that neither death, nor life, nor angels, nor principalities, nor things present, nor things to come, nor powers,' },
    { verseNumber: 39, text: 'nor height, nor depth, nor any other created thing, will be able to separate us from the love of God, which is in Christ Jesus our Lord.' },
  ],
  'Psalms-23': [
    { verseNumber: 1, text: 'Yahweh is my shepherd: I shall lack nothing.' },
    { verseNumber: 2, text: 'He makes me lie down in green pastures. He leads me beside still waters.' },
    { verseNumber: 3, text: 'He restores my soul. He guides me in the paths of righteousness for his name’s sake.' },
    { verseNumber: 4, text: 'Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me. Your rod and your staff, they comfort me.' },
    { verseNumber: 5, text: 'You prepare a table before me in the presence of my enemies. You have anointed my head with oil. My cup runs over.' },
    { verseNumber: 6, text: 'Surely goodness and loving kindness shall follow me all the days of my life, and I will dwell in Yahweh’s house forever.' },
  ],
  'Psalms-91': [
    { verseNumber: 1, text: 'He who dwells in the secret place of the Most High will rest in the shadow of the Almighty.' },
    { verseNumber: 2, text: 'I will say of Yahweh, "He is my refuge and my fortress; my God, in whom I trust."' },
    { verseNumber: 3, text: 'For he will deliver you from the snare of the fowler, and from the deadly pestilence.' },
    { verseNumber: 4, text: 'He will cover you with his feathers. Under his wings you will take refuge. His faithfulness is your shield and rampart.' },
    { verseNumber: 11, text: 'For he will put his angels in charge of you, to guard you in all your ways.' },
    { verseNumber: 16, text: 'I will satisfy him with long life, and show him my salvation.' },
  ],
  'John-1': [
    { verseNumber: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
    { verseNumber: 2, text: 'The same was in the beginning with God.' },
    { verseNumber: 3, text: 'All things were made through him. Without him, nothing was made that has been made.' },
    { verseNumber: 4, text: 'In him was life, and the life was the light of men.' },
    { verseNumber: 5, text: 'The light shines in the darkness, and the darkness hasn’t overcome it.' },
    { verseNumber: 12, text: 'But as many as received him, to them he gave the right to become God’s children, to those who believe in his name:' },
    { verseNumber: 14, text: 'The Word became flesh, and lived among us. We saw his glory, such glory as of the one and only Son of the Father, full of grace and truth.' },
  ],
  'Matthew-5': [
    { verseNumber: 3, text: 'Blessed are the poor in spirit, for theirs is the Kingdom of Heaven.' },
    { verseNumber: 4, text: 'Blessed are those who mourn, for they shall be comforted.' },
    { verseNumber: 5, text: 'Blessed are the gentle, for they shall inherit the earth.' },
    { verseNumber: 6, text: 'Blessed are those who hunger and thirst after righteousness, for they shall be filled.' },
    { verseNumber: 7, text: 'Blessed are the merciful, for they shall obtain mercy.' },
    { verseNumber: 8, text: 'Blessed are the pure in heart, for they shall see God.' },
    { verseNumber: 9, text: 'Blessed are the peacemakers, for they shall be called children of God.' },
    { verseNumber: 14, text: 'You are the light of the world. A city located on a hill can’t be hidden.' },
    { verseNumber: 16, text: 'Even so, let your light shine before men, that they may see your good works and glorify your Father who is in heaven.' },
  ],
  'Matthew-6': [
    { verseNumber: 9, text: 'Pray like this: "Our Father in heaven, may your name be kept holy.' },
    { verseNumber: 10, text: 'May your Kingdom come. May your will be done on earth, as it is in heaven.' },
    { verseNumber: 11, text: 'Give us today our daily bread.' },
    { verseNumber: 12, text: 'Forgive us our debts, as we also forgive our debtors.' },
    { verseNumber: 13, text: 'Bring us not into temptation, but deliver us from the evil one. For yours is the Kingdom, the power, and the glory forever. Amen."' },
    { verseNumber: 33, text: 'But seek first God’s Kingdom and his righteousness; and all these things will be given to you as well.' },
    { verseNumber: 34, text: 'Therefore don’t be anxious for tomorrow, for tomorrow will be anxious for itself. Each day’s own evil is sufficient.' },
  ],
  'Philippians-4': [
    { verseNumber: 4, text: 'Rejoice in the Lord always! Again I will say, Rejoice!' },
    { verseNumber: 6, text: 'In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God.' },
    { verseNumber: 7, text: 'And the peace of God, which surpasses all understanding, will guard your hearts and thoughts in Christ Jesus.' },
    { verseNumber: 8, text: 'Finally, brothers, whatever things are true, whatever things are honorable, whatever things are just, whatever things are pure, whatever things are lovely, whatever things are of good report; if there is any virtue, and if there is any praise, think about these things.' },
    { verseNumber: 13, text: 'I can do all things through Christ, who strengthens me.' },
    { verseNumber: 19, text: 'My God will supply every need of yours according to his riches in glory in Christ Jesus.' },
  ],
  '1 Corinthians-13': [
    { verseNumber: 1, text: 'If I speak with the languages of men and of angels, but don’t have love, I have become sounding brass, or a clanging cymbal.' },
    { verseNumber: 4, text: 'Love is patient and is kind; love doesn’t envy. Love doesn’t brag, is not proud,' },
    { verseNumber: 5, text: 'doesn’t behave itself inappropriately, doesn’t seek its own way, is not provoked, takes no account of evil;' },
    { verseNumber: 7, text: 'bears all things, believes all things, hopes all things, endures all things.' },
    { verseNumber: 8, text: 'Love never fails.' },
    { verseNumber: 13, text: 'But now faith, hope, and love remain—these three. The greatest of these is love.' },
  ],
  'Genesis-1': [
    { verseNumber: 1, text: 'In the beginning, God created the heavens and the earth.' },
    { verseNumber: 2, text: 'The earth was formless and empty. Darkness was on the surface of the deep and God’s Spirit was hovering over the surface of the waters.' },
    { verseNumber: 3, text: 'God said, "Let there be light," and there was light.' },
    { verseNumber: 4, text: 'God saw the light, and saw that it was good. God divided the light from the darkness.' },
    { verseNumber: 26, text: 'God said, "Let’s make man in our image, after our likeness. Let them have dominion over the fish of the sea, and over the birds of the sky, and over the livestock, and over all the earth, and over every creeping thing that creeps on the earth."' },
    { verseNumber: 27, text: 'God created man in his own image. In God’s image he created him; male and female he created them.' },
    { verseNumber: 31, text: 'God saw everything that he had made, and, behold, it was very good. There was evening and there was morning, a sixth day.' },
  ],
  'Isaiah-40': [
    { verseNumber: 1, text: '"Comfort, comfort my people," says your God.' },
    { verseNumber: 8, text: 'The grass withers, the flower fades; but the word of our God stands forever.' },
    { verseNumber: 28, text: 'Haven’t you known? Haven’t you heard? The everlasting God, Yahweh, the Creator of the ends of the earth, doesn’t faint. He isn’t weary. His understanding is unsearchable.' },
    { verseNumber: 29, text: 'He gives power to the faint. He increases the strength of him who has no might.' },
    { verseNumber: 31, text: 'But those who wait for Yahweh will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint.' },
  ],
  'Hebrews-11': [
    { verseNumber: 1, text: 'Now faith is assurance of things hoped for, proof of things not seen.' },
    { verseNumber: 2, text: 'For by this, the elders obtained testimony.' },
    { verseNumber: 3, text: 'By faith, we understand that the universe has been framed by the word of God, so that what is seen has not been made out of things which appear.' },
    { verseNumber: 6, text: 'Without faith it is impossible to be well pleasing to him, for he who comes to God must believe that he exists, and that he is a rewarder of those who seek him.' },
  ],
  'James-1': [
    { verseNumber: 2, text: 'Count it all joy, my brothers, when you fall into various temptations,' },
    { verseNumber: 3, text: 'knowing that the testing of your faith produces endurance.' },
    { verseNumber: 5, text: 'But if any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach; and it will be given to him.' },
    { verseNumber: 17, text: 'Every good gift and every perfect gift is from above, coming down from the Father of lights, with whom can be no variation, nor turning shadow.' },
    { verseNumber: 22, text: 'But be doers of the word, and not only hearers, deluding your own selves.' },
  ],
  'Revelation-21': [
    { verseNumber: 1, text: 'I saw a new heaven and a new earth: for the first heaven and the first earth have passed away, and the sea is no more.' },
    { verseNumber: 3, text: 'I heard a loud voice out of heaven saying, "Behold, God’s dwelling is with people, and he will dwell with them, and they will be his people, and God himself will be with them as their God."' },
    { verseNumber: 4, text: 'He will wipe away every tear from their eyes. Death will be no more; neither will there be mourning, nor crying, nor pain, any more. The first things have passed away.' },
    { verseNumber: 6, text: 'He said to me, "It is done! I am the Alpha and the Omega, the Beginning and the End. I will give freely to him who is thirsty from the spring of the water of life."' },
  ],
  'Genesis-2': [
    { verseNumber: 1, text: 'The heavens and the earth were finished, and all their vast array.' },
    { verseNumber: 2, text: 'On the seventh day God finished his work which he had made; and he rested on the seventh day from all his work.' },
    { verseNumber: 3, text: 'God blessed the seventh day, and made it holy, because he rested in it from all his work which he had created.' },
    { verseNumber: 7, text: 'Yahweh God formed man from the dust of the ground, and breathed into his nostrils the breath of life; and man became a living soul.' },
    { verseNumber: 18, text: 'Yahweh God said, "It is not good that the man should be alone; I will make him a helper suitable for him."' },
  ],
  'Exodus-20': [
    { verseNumber: 1, text: 'God spoke all these words, saying,' },
    { verseNumber: 2, text: '"I am Yahweh your God, who brought you out of the land of Egypt, out of the house of bondage.' },
    { verseNumber: 3, text: 'You shall have no other gods before me.' },
    { verseNumber: 7, text: 'You shall not take the name of Yahweh your God in vain.' },
    { verseNumber: 8, text: 'Remember the Sabbath day, to keep it holy.' },
    { verseNumber: 12, text: 'Honor your father and your mother, that your days may be long in the land which Yahweh your God gives you.' },
  ],
  'Psalms-1': [
    { verseNumber: 1, text: 'Blessed is the man who doesn’t walk in the counsel of the wicked, nor stand in the way of sinners, nor sit in the seat of scoffers;' },
    { verseNumber: 2, text: 'but his delight is in Yahweh’s law. On his law he meditates day and night.' },
    { verseNumber: 3, text: 'He will be like a tree planted by the streams of water, that produces its fruit in its season, whose leaf also does not wither. Whatever he does shall prosper.' },
    { verseNumber: 6, text: 'For Yahweh knows the way of the righteous, but the way of the wicked will perish.' },
  ],
  'Psalms-103': [
    { verseNumber: 1, text: 'Praise Yahweh, my soul! All that is within me, praise his holy name!' },
    { verseNumber: 2, text: 'Praise Yahweh, my soul, and don’t forget all his benefits;' },
    { verseNumber: 3, text: 'who forgives all your sins; who heals all your diseases;' },
    { verseNumber: 4, text: 'who redeems your life from destruction; who crowns you with loving kindness and tender mercies;' },
    { verseNumber: 5, text: 'who satisfies your desire with good things, so that your youth is renewed like the eagle’s.' },
    { verseNumber: 11, text: 'For as the heavens are high above the earth, so great is his loving kindness toward those who fear him.' },
    { verseNumber: 12, text: 'As far as the east is from the west, so far has he removed our transgressions from us.' },
  ],
  'Psalms-121': [
    { verseNumber: 1, text: 'I will lift up my eyes to the hills. Where does my help come from?' },
    { verseNumber: 2, text: 'My help comes from Yahweh, who made heaven and earth.' },
    { verseNumber: 3, text: 'He will not allow your foot to be moved. He who keeps you will not slumber.' },
    { verseNumber: 5, text: 'Yahweh is your keeper. Yahweh is your shade on your right hand.' },
    { verseNumber: 7, text: 'Yahweh will keep you from all evil. He will keep your soul.' },
    { verseNumber: 8, text: 'Yahweh will keep your going out and your coming in, from this time forth, and forevermore.' },
  ],
  'Proverbs-3': [
    { verseNumber: 1, text: 'My son, don’t forget my teaching; but let your heart keep my commandments:' },
    { verseNumber: 3, text: 'Don’t let kindness and truth forsake you. Bind them around your neck. Write them on the tablet of your heart.' },
    { verseNumber: 5, text: 'Trust in Yahweh with all your heart, and don’t lean on your own understanding.' },
    { verseNumber: 6, text: 'In all your ways acknowledge him, and he will make your paths straight.' },
    { verseNumber: 9, text: 'Honor Yahweh with your substance, with the first fruits of all your increase:' },
    { verseNumber: 10, text: 'so your barns will be filled with plenty, and your vats will overflow with new wine.' },
  ],
  'Isaiah-53': [
    { verseNumber: 3, text: 'He was despised, and rejected by men; a man of suffering, and acquainted with disease. He was despised, and we didn’t respect him.' },
    { verseNumber: 4, text: 'Surely he has borne our sickness, and carried our suffering; yet we considered him plagued, struck by God, and afflicted.' },
    { verseNumber: 5, text: 'But he was pierced for our transgressions. He was crushed for our iniquities. The punishment that brought our peace was on him; and by his wounds we are healed.' },
    { verseNumber: 6, text: 'All we like sheep have gone astray. Everyone has turned to his own way; and Yahweh has laid on him the iniquity of us all.' },
  ],
  'Matthew-7': [
    { verseNumber: 7, text: 'Ask, and it will be given you. Seek, and you will find. Knock, and it will be opened for you.' },
    { verseNumber: 8, text: 'For everyone who asks receives. He who seeks finds. To him who knocks it will be opened.' },
    { verseNumber: 11, text: 'If you then, being evil, know how to give good gifts to your children, how much more will your Father who is in heaven give good things to those who ask him!' },
    { verseNumber: 24, text: 'Everyone therefore who hears these words of mine, and does them, I will liken him to a wise man, who built his house on a rock.' },
  ],
  'John-3': [
    { verseNumber: 3, text: 'Jesus answered him, "Most certainly, I tell you, unless one is born anew, he can’t see the Kingdom of God."' },
    { verseNumber: 16, text: 'For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.' },
    { verseNumber: 17, text: 'For God didn’t send his Son into the world to judge the world, but that the world should be saved through him.' },
    { verseNumber: 36, text: 'One who believes in the Son has eternal life, but one who disobeys the Son won’t see life, but the wrath of God remains on him.' },
  ],
  'John-14': [
    { verseNumber: 1, text: 'Don’t let your heart be troubled. Believe in God. Believe also in me.' },
    { verseNumber: 2, text: 'In my Father’s house are many homes. If it weren’t so, I would have told you. I am going to prepare a place for you.' },
    { verseNumber: 6, text: 'Jesus said to him, "I am the way, the truth, and the life. No one comes to the Father, except through me."' },
    { verseNumber: 27, text: 'Peace I leave with you. My peace I give to you; not as the world gives, give I to you. Don’t let your heart be troubled, neither let it be fearful.' },
  ],
  'Romans-12': [
    { verseNumber: 1, text: 'Therefore I urge you, brothers, by the mercies of God, to present your bodies a living sacrifice, holy, acceptable to God, which is your spiritual service.' },
    { verseNumber: 2, text: 'Don’t be conformed to this world, but be transformed by the renewing of your mind, so that you may prove what is the good, well-pleasing, and perfect will of God.' },
    { verseNumber: 9, text: 'Let love be without hypocrisy. Abhor that which is evil. Cling to that which is good.' },
    { verseNumber: 12, text: 'Rejoicing in hope; enduring in troubles; continuing steadfastly in prayer;' },
    { verseNumber: 21, text: 'Don’t be overcome by evil, but overcome evil with good.' },
  ],
  'Galatians-5': [
    { verseNumber: 1, text: 'Stand firm therefore in the liberty by which Christ has made us free, and don’t be entangled again with a yoke of bondage.' },
    { verseNumber: 22, text: 'But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness,' },
    { verseNumber: 23, text: 'gentleness, and self-control. Against such things there is no law.' },
    { verseNumber: 25, text: 'If we live by the Spirit, let’s also walk by the Spirit.' },
  ],
  'Ephesians-6': [
    { verseNumber: 10, text: 'Finally, be strong in the Lord, and in the strength of his might.' },
    { verseNumber: 11, text: 'Put on the whole armor of God, that you may be able to stand against the wiles of the devil.' },
    { verseNumber: 14, text: 'Stand therefore, having the utility belt of truth buckled around your waist, and having put on the breastplate of righteousness,' },
    { verseNumber: 16, text: 'above all, taking up the shield of faith, with which you will be able to quench all the fiery darts of the evil one.' },
    { verseNumber: 17, text: 'And take the helmet of salvation, and the sword of the Spirit, which is the word of God;' },
  ],
  'Revelation-22': [
    { verseNumber: 1, text: 'He showed me a river of water of life, clear as crystal, proceeding out of the throne of God and of the Lamb,' },
    { verseNumber: 2, text: 'in the middle of its street. On this side of the river and on that was the tree of life, bearing twelve kinds of fruits, yielding its fruit every month. The leaves of the tree were for the healing of the nations.' },
    { verseNumber: 13, text: 'I am the Alpha and the Omega, the First and the Last, the Beginning and the End.' },
    { verseNumber: 17, text: 'The Spirit and the bride say, "Come!" He who hears, let him say, "Come!" He who is thirsty, let him come. He who desires, let him take the water of life freely.' },
  ],
};

export const TOPICAL_SCRIPTURES: Record<string, { ref: string; book: string; ch: number; verse: number; text: string }[]> = {
  'Peace': [
    { ref: 'Philippians 4:6-7', book: 'Philippians', ch: 4, verse: 6, text: 'In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God. And the peace of God will guard your hearts.' },
    { ref: 'John 14:27', book: 'John', ch: 14, verse: 27, text: 'Peace I leave with you. My peace I give to you; not as the world gives, give I to you.' },
    { ref: 'Isaiah 26:3', book: 'Isaiah', ch: 26, verse: 3, text: 'You will keep him in perfect peace, whose mind is stayed on you, because he trusts in you.' },
  ],
  'Faith': [
    { ref: 'Hebrews 11:1', book: 'Hebrews', ch: 11, verse: 1, text: 'Now faith is assurance of things hoped for, proof of things not seen.' },
    { ref: 'Romans 10:17', book: 'Romans', ch: 10, verse: 17, text: 'So faith comes by hearing, and hearing by the word of God.' },
    { ref: 'Mark 11:24', book: 'Mark', ch: 11, verse: 24, text: 'Therefore I tell you, all things whatever you pray and ask for, believe that you have received them, and you shall have them.' },
  ],
  'Love': [
    { ref: '1 Corinthians 13:4-8', book: '1 Corinthians', ch: 13, verse: 4, text: 'Love is patient and is kind; love doesn’t envy. Love doesn’t brag, is not proud... Love never fails.' },
    { ref: 'John 3:16', book: 'John', ch: 3, verse: 16, text: 'For God so loved the world, that he gave his one and only Son, that whoever believes in him should not perish, but have eternal life.' },
    { ref: '1 John 4:19', book: '1 John', ch: 4, verse: 19, text: 'We love him, because he first loved us.' },
  ],
  'Healing': [
    { ref: 'Isaiah 53:5', book: 'Isaiah', ch: 53, verse: 5, text: 'He was pierced for our transgressions... and by his wounds we are healed.' },
    { ref: 'Psalms 103:2-3', book: 'Psalms', ch: 103, verse: 3, text: 'Who forgives all your sins; who heals all your diseases;' },
    { ref: 'James 5:15', book: 'James', ch: 5, verse: 15, text: 'The prayer of faith will save him who is sick, and the Lord will raise him up.' },
  ],
  'Strength': [
    { ref: 'Philippians 4:13', book: 'Philippians', ch: 4, verse: 13, text: 'I can do all things through Christ, who strengthens me.' },
    { ref: 'Isaiah 40:31', book: 'Isaiah', ch: 40, verse: 31, text: 'Those who wait for Yahweh will renew their strength. They will mount up with wings like eagles.' },
    { ref: 'Psalms 46:1', book: 'Psalms', ch: 46, verse: 1, text: 'God is our refuge and strength, a very present help in trouble.' },
  ],
  'Grace & Favor': [
    { ref: 'Romans 8:28', book: 'Romans', ch: 8, verse: 28, text: 'We know that all things work together for good for those who love God, to those who are called according to his purpose.' },
    { ref: '2 Corinthians 12:9', book: '2 Corinthians', ch: 12, verse: 9, text: 'He has said to me, "My grace is sufficient for you, for my power is made perfect in weakness."' },
    { ref: 'Ephesians 2:8', book: 'Ephesians', ch: 2, verse: 8, text: 'For by grace you have been saved through faith, and that not of yourselves; it is the gift of God.' },
  ],
};

export function getChapterVerses(book: string, chapter: number): BibleVerse[] {
  const key = `${book}-${chapter}`;
  if (MOCK_BIBLE_CHAPTERS[key]) {
    return MOCK_BIBLE_CHAPTERS[key];
  }

  const baseTexts = [
    `The word of the Lord came saying, "Blessed are those who walk blameless in the way of righteousness."`,
    `Great is Yahweh, and greatly to be praised in the assembly of the faithful throughout all generations.`,
    `Hear, O people, and receive instruction with an open heart, for God is faithful to His covenant of old.`,
    `Commit your works unto God, and your thoughts and purposes shall be established in wisdom and truth.`,
    `He makes His light to shine in the midst of darkness, and His tender mercies endure forever.`,
    `Let everyone who is thirsty come freely to the living fountain and drink of His everlasting grace.`,
    `Wait on the Lord; be of good courage, and He shall strengthen your heart in the day of trial.`,
    `Behold, He who watches over His flock neither slumbers nor sleeps; His right hand upholds the humble.`,
    `Let peace rule in your hearts, for unto this we were called as one body in love and thanksgiving.`,
    `To the only wise God, our Savior, be glory, majesty, dominion and power, both now and forever. Amen.`,
  ];

  return baseTexts.map((txt, index) => ({
    verseNumber: index + 1,
    text: `${txt} (${book} ${chapter}:${index + 1})`,
  }));
}
