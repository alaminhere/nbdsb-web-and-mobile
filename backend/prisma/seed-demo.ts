import { prisma } from '../src/db/db.js';
import { hashPassword } from '../src/helpers/password.js';

const DEMO_PASSWORD = 'Demo@123456';

const avatars = [
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217255/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_myiu0z.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_myiu0z',
  },
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217385/user_girls1_ac5rdu.jpg',
    public_id: 'user_girls1_ac5rdu',
  },
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217432/user1_ppvxs9.jpg',
    public_id: 'user1_ppvxs9',
  },
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217479/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_2_isgi4f.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_2_isgi4f',
  },
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217529/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_1_vbj6am.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_1_vbj6am',
  },
];

const donationImages = [
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217588/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_3_l0tlop.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_3_l0tlop',
  },
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217644/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_5_epemae.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_5_epemae',
  },
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217670/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_4_bbobtg.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_4_bbobtg',
  },
];

const campaignImages = [
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217714/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_6_vjhxnt.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_6_vjhxnt',
  },
  {
    url: 'https://res.cloudinary.com/dcoqpsz6e/image/upload/v1797217739/bb3afa2d-152c-4dbf-acc0-853e5a2064b4_7_rs4bjp.jpg',
    public_id: 'bb3afa2d-152c-4dbf-acc0-853e5a2064b4_7_rs4bjp',
  },
];

const bloodGroups = [
  'A_POS',
  'B_POS',
  'O_POS',
  'AB_POS',
  'A_NEG',
  'B_NEG',
  'O_NEG',
  'AB_NEG',
  'O_POS',
] as const;

const locations = [
  ['Dhaka', 'Dhaka'],
  ['Chattogram', 'Chattogram'],
  ['Dhaka', 'Gazipur'],
  ['Rajshahi', 'Rajshahi'],
  ['Khulna', 'Khulna'],
  ['Mymensingh', 'Mymensingh'],
  ['Sylhet', 'Sylhet'],
  ['Rangpur', 'Rangpur'],
  ['Dhaka', 'Dhaka'],
];

const accounts = [
  {
    id: 'demo-user-01',
    name: 'Ayesha Rahman',
    email: 'demo.user1@nbdsb.test',
    phone: '01710000001',
    role: 'user' as const,
    gender: 'female' as const,
    avatar: avatars[0],
  },
  {
    id: 'demo-user-02',
    name: 'Nusrat Jahan',
    email: 'demo.user2@nbdsb.test',
    phone: '01710000002',
    role: 'user' as const,
    gender: 'female' as const,
    avatar: avatars[1],
  },
  {
    id: 'demo-user-03',
    name: 'Tanvir Ahmed',
    email: 'demo.user3@nbdsb.test',
    phone: '01710000003',
    role: 'user' as const,
    gender: 'male' as const,
    avatar: avatars[2],
  },
  {
    id: 'demo-user-04',
    name: 'Sakib Hasan',
    email: 'demo.user4@nbdsb.test',
    phone: '01710000004',
    role: 'user' as const,
    gender: 'male' as const,
    avatar: avatars[3],
  },
  {
    id: 'demo-user-05',
    name: 'Farhan Hossain',
    email: 'demo.user5@nbdsb.test',
    phone: '01710000005',
    role: 'user' as const,
    gender: 'male' as const,
    avatar: avatars[4],
  },
  {
    id: 'demo-user-06',
    name: 'Mim Akter',
    email: 'demo.user6@nbdsb.test',
    phone: '01710000006',
    role: 'user' as const,
    gender: 'female' as const,
    avatar: avatars[0],
  },
  {
    id: 'demo-user-07',
    name: 'Rakib Islam',
    email: 'demo.user7@nbdsb.test',
    phone: '01710000007',
    role: 'user' as const,
    gender: 'male' as const,
    avatar: avatars[2],
  },
  {
    id: 'demo-user-08',
    name: 'Sadia Islam',
    email: 'demo.user8@nbdsb.test',
    phone: '01710000008',
    role: 'user' as const,
    gender: 'female' as const,
    avatar: avatars[1],
  },
  {
    id: 'demo-moderator-01',
    name: 'Demo Moderator One',
    email: 'demo.moderator1@nbdsb.test',
    phone: '01710000011',
    role: 'moderator' as const,
    gender: 'male' as const,
    avatar: null,
  },
  {
    id: 'demo-moderator-02',
    name: 'Demo Moderator Two',
    email: 'demo.moderator2@nbdsb.test',
    phone: '01710000012',
    role: 'moderator' as const,
    gender: 'female' as const,
    avatar: null,
  },
  {
    id: 'demo-admin',
    name: 'Demo Admin',
    email: 'demo.admin@nbdsb.test',
    phone: '01710000013',
    role: 'admin' as const,
    gender: 'male' as const,
    avatar: null,
  },
  {
    id: 'demo-super-admin',
    name: 'Demo Super Admin',
    email: 'demo.superadmin@nbdsb.test',
    phone: '01710000014',
    role: 'superAdmin' as const,
    gender: 'male' as const,
    avatar: null,
  },
];

const requests = [
  [
    'demo-user-01',
    'A_POS',
    'Dhaka Medical College Hospital',
    'Dhaka',
    'Dhaka',
    'urgent',
  ],
  ['demo-user-02', 'B_POS', 'Square Hospital', 'Dhaka', 'Dhaka', 'critical'],
  [
    'demo-user-03',
    'O_POS',
    'Chittagong Medical College',
    'Chattogram',
    'Chattogram',
    'urgent',
  ],
  [
    'demo-user-04',
    'AB_POS',
    'Rajshahi Medical College',
    'Rajshahi',
    'Rajshahi',
    'normal',
  ],
  [
    'demo-user-05',
    'A_NEG',
    'Mymensingh Medical College',
    'Mymensingh',
    'Mymensingh',
    'critical',
  ],
  [
    'demo-user-06',
    'B_NEG',
    'Khulna Medical College',
    'Khulna',
    'Khulna',
    'urgent',
  ],
  [
    'demo-user-07',
    'O_NEG',
    'Sylhet MAG Osmani Medical',
    'Sylhet',
    'Sylhet',
    'normal',
  ],
  [
    'demo-user-08',
    'AB_NEG',
    'Rangpur Medical College',
    'Rangpur',
    'Rangpur',
    'urgent',
  ],
  [
    'demo-user-01',
    'O_POS',
    'Popular Diagnostic Center',
    'Dhaka',
    'Dhaka',
    'normal',
  ],
  ['demo-user-02', 'A_POS', 'Evercare Hospital', 'Dhaka', 'Dhaka', 'critical'],
  [
    'demo-user-03',
    'B_POS',
    'Imperial Hospital',
    'Chattogram',
    'Chattogram',
    'urgent',
  ],
  [
    'demo-user-04',
    'O_POS',
    'Islami Bank Hospital',
    'Rajshahi',
    'Rajshahi',
    'normal',
  ],
  ['demo-user-05', 'AB_POS', 'Green Life Hospital', 'Dhaka', 'Dhaka', 'urgent'],
  ['demo-user-06', 'A_NEG', 'United Hospital', 'Dhaka', 'Dhaka', 'critical'],
  ['demo-user-07', 'B_NEG', 'Labaid Hospital', 'Dhaka', 'Dhaka', 'normal'],
  [
    'demo-super-admin',
    'O_POS',
    'National Institute of Cardiovascular Diseases',
    'Dhaka',
    'Dhaka',
    'urgent',
  ],
  [
    'demo-super-admin',
    'A_POS',
    'Dhaka Medical College Hospital',
    'Dhaka',
    'Dhaka',
    'normal',
  ],
] as const;

const campaigns = [
  {
    id: 'demo-campaign-01',
    title: 'এক ব্যাগ রক্ত, একটি নতুন জীবন',
    slug: 'one-bag-one-life',
    content:
      'রক্তের অভাবে যেন কোনো প্রাণ ঝরে না যায়। স্বেচ্ছায় রক্তদানে এগিয়ে আসুন। আপনার এক ব্যাগ রক্ত কারও জীবনের আশা হতে পারে।',
    image: campaignImages[0],
    isFeatured: true,
  },
  {
    id: 'demo-campaign-02',
    title: 'জাতীয় স্বেচ্ছায় রক্তদান কর্মসূচি',
    slug: 'national-voluntary-blood-donation',
    content:
      'নিরাপদ রক্ত নিশ্চিত করতে সচেতনতা বাড়ানো এবং নতুন রক্তদাতা তৈরি করাই আমাদের লক্ষ্য।',
    image: campaignImages[1],
    isFeatured: true,
  },
  {
    id: 'demo-campaign-03',
    title: 'রক্তদানে সচেতনতা সপ্তাহ',
    slug: 'blood-donation-awareness-week',
    content:
      'রক্তদান সম্পর্কে সঠিক তথ্য জানুন, ভুল ধারণা দূর করুন এবং অন্যকে রক্তদানে উৎসাহিত করুন।',
    image: campaignImages[0],
    isFeatured: false,
  },
  {
    id: 'demo-campaign-04',
    title: 'নিরাপদ রক্ত, সুস্থ বাংলাদেশ',
    slug: 'safe-blood-healthy-bangladesh',
    content:
      'প্রতিটি মানুষের জন্য নিরাপদ রক্ত নিশ্চিত করতে নিয়মিত রক্তদানে অংশ নিন। সচেতনতা তৈরি করুন এবং মানবতার পাশে দাঁড়ান।',
    image: campaignImages[1],
    isFeatured: false,
  },
];

const messageContents = [
  'আসসালামু আলাইকুম, রক্তের প্রয়োজন আছে কি?',
  'জি, প্রয়োজন। আপনি কি রক্ত দিতে পারবেন?',
  'ইনশাআল্লাহ, বিস্তারিত লোকেশন পাঠান।',
  'ধন্যবাদ। আপনার সাথে যোগাযোগ করছি।',
];

const notificationTypes = [
  'blood_request_pending',
  'request_approved',
  'request_rejected',
  'new_blood_request',
  'new_campaign',
  'new_message',
] as const;

const demoUsers = [
  'demo-user-01',
  'demo-user-02',
  'demo-user-03',
  'demo-user-04',
  'demo-user-05',
  'demo-user-06',
  'demo-user-07',
  'demo-user-08',
  'demo-super-admin',
];

const date = (daysAgo: number) => {
  const value = new Date();
  value.setUTCHours(0, 0, 0, 0);
  value.setUTCDate(value.getUTCDate() - daysAgo);
  return value;
};

async function seedAccounts(passwordHash: string) {
  for (const account of accounts) {
    await prisma.user.upsert({
      where: { email: account.email },
      create: {
        id: account.id,
        name: account.name,
        email: account.email,
        phone: account.phone,
        passwordHash,
        role: account.role,
        status: 'active',
        avatar: account.avatar,
      },
      update: {
        name: account.name,
        phone: account.phone,
        passwordHash,
        role: account.role,
        status: 'active',
        avatar: account.avatar,
      },
    });
  }
}

async function seedDonorProfiles() {
  for (let i = 0; i < 9; i++) {
    const userId =
      i === 8
        ? 'demo-super-admin'
        : `demo-user-${String(i + 1).padStart(2, '0')}`;

    const [division, district] = locations[i];

    const gender = i === 8 ? 'male' : accounts[i].gender;

    await prisma.donorProfile.upsert({
      where: { userId },
      create: {
        userId,
        gender,
        bloodGroup: bloodGroups[i],
        division,
        district,
        about:
          i === 8
            ? 'আমি একজন স্বেচ্ছাসেবক হিসেবে নিয়মিত রক্তদান করতে আগ্রহী।'
            : 'আমি স্বেচ্ছায় রক্তদান করতে আগ্রহী।',
        donationCount: i === 8 ? 2 : i + 1,
        isAvailable: true,
        lastDonationDate: date(90 + i * 20),
      },
      update: {
        gender,
        bloodGroup: bloodGroups[i],
        division,
        district,
        about:
          i === 8
            ? 'আমি একজন স্বেচ্ছাসেবক হিসেবে নিয়মিত রক্তদান করতে আগ্রহী।'
            : 'আমি স্বেচ্ছায় রক্তদান করতে আগ্রহী।',
        donationCount: i === 8 ? 2 : i + 1,
        isAvailable: true,
        lastDonationDate: date(90 + i * 20),
      },
    });
  }
}

async function seedBloodRequests() {
  const statuses = [
    'pending',
    'approved',
    'completed',
    'rejected',
    'cancelled',
    'approved',
    'pending',
    'completed',
    'approved',
    'pending',
    'completed',
    'rejected',
    'approved',
    'pending',
    'completed',
    'approved',
    'pending',
  ] as const;

  for (let i = 0; i < requests.length; i++) {
    const [requesterId, bloodGroup, hospitalName, division, district, urgency] =
      requests[i];

    const id = `demo-request-${String(i + 1).padStart(2, '0')}`;

    await prisma.bloodRequest.upsert({
      where: { id },
      create: {
        id,
        requesterId,
        patientName: [
          'Rahim Uddin',
          'Karim Ahmed',
          'Fatema Begum',
          'Nusrat Jahan',
          'Abdul Hamid',
        ][i % 5],
        bloodGroup,
        unitsNeeded: (i % 3) + 1,
        hospitalName,
        division,
        district,
        contactPhone: `018100000${String(i + 1).padStart(2, '0')}`,
        details:
          'রোগীর জরুরি প্রয়োজনে রক্ত প্রয়োজন। আগ্রহী ডোনার যোগাযোগ করুন।',
        urgency,
        neededDate: date(-((i % 10) + 1)),
        status: statuses[i],
        createdAt: date(i + 1),
      },
      update: {
        requesterId,
        bloodGroup,
        hospitalName,
        division,
        district,
        urgency,
        status: statuses[i],
      },
    });
  }
}

async function seedDonations() {
  for (let i = 0; i < 17; i++) {
    const donorId =
      i === 16
        ? 'demo-super-admin'
        : `demo-user-${String((i % 8) + 1).padStart(2, '0')}`;

    const requestId = `demo-request-${String((i % 17) + 1).padStart(2, '0')}`;

    const id = `demo-donation-${String(i + 1).padStart(2, '0')}`;

    await prisma.donation.upsert({
      where: { id },
      create: {
        id,
        donorId,
        bloodRequestId: i < 12 ? requestId : null,
        donationDate: date(i * 5 + 5),
        units: 1,
        coverImage: donationImages[i % donationImages.length],
        place: locations[i % 9][1],
        donationCount: 1,
        note:
          i === 16
            ? 'আলহামদুলিল্লাহ, সুপার অ্যাডমিন অ্যাকাউন্ট থেকেও রক্তদানের অভিজ্ঞতা শেয়ার করছি।'
            : 'আলহামদুলিল্লাহ, একজন মানুষের পাশে দাঁড়াতে পেরে ভালো লাগছে।',
        createdAt: date(i * 5 + 5),
      },
      update: {
        donorId,
        bloodRequestId: i < 12 ? requestId : null,
        coverImage: donationImages[i % donationImages.length],
        place: locations[i % 9][1],
      },
    });
  }

  for (let i = 0; i < 17; i++) {
    const donationId = `demo-donation-${String(i + 1).padStart(2, '0')}`;

    for (let j = 1; j <= 2; j++) {
      const userId = demoUsers[(i + j) % demoUsers.length];

      await prisma.donationLike.upsert({
        where: {
          donationId_userId: { donationId, userId },
        },
        create: { donationId, userId },
        update: {},
      });
    }
  }
}

async function seedCampaigns() {
  for (let i = 0; i < campaigns.length; i++) {
    const campaign = campaigns[i];

    const authorId =
      campaign.id === 'demo-campaign-04' ? 'demo-super-admin' : 'demo-admin';

    await prisma.campaign.upsert({
      where: { slug: campaign.slug },
      create: {
        ...campaign,
        authorId,
        createdAt: date(i * 12 + 2),
      },
      update: {
        title: campaign.title,
        content: campaign.content,
        image: campaign.image,
        isFeatured: campaign.isFeatured,
        authorId,
      },
    });
  }
}

async function seedConversations() {
  const pairs = [
    ['demo-user-01', 'demo-user-02'],
    ['demo-user-01', 'demo-user-03'],
    ['demo-user-02', 'demo-user-04'],
    ['demo-user-03', 'demo-moderator-01'],
    ['demo-user-05', 'demo-user-06'],
    ['demo-user-07', 'demo-user-08'],
    ['demo-user-04', 'demo-moderator-02'],
    ['demo-user-01', 'demo-user-05'],

    // Super Admin conversations
    ['demo-super-admin', 'demo-user-01'],
    ['demo-super-admin', 'demo-user-03'],
    ['demo-super-admin', 'demo-moderator-01'],
  ];

  for (let i = 0; i < pairs.length; i++) {
    const [first, second] = [...pairs[i]].sort();

    const conversationId = `demo-conversation-${String(i + 1).padStart(2, '0')}`;

    await prisma.conversation.upsert({
      where: { id: conversationId },
      create: {
        id: conversationId,
        userOne: {
          connect: { id: first },
        },
        userTwo: {
          connect: { id: second },
        },
        lastMessage: messageContents[3],
        lastMessageAt: date(i),
        userOneLastReadAt: date(1),
        userTwoLastReadAt: date(2),
        createdAt: date(i + 10),
      },
      update: {
        userOne: {
          connect: { id: first },
        },
        userTwo: {
          connect: { id: second },
        },
        lastMessage: messageContents[3],
        lastMessageAt: date(i),
      },
    });

    for (let j = 0; j < 4; j++) {
      const senderId = j % 2 === 0 ? first : second;

      const messageId = `${conversationId}-message-${j + 1}`;

      await prisma.message.upsert({
        where: { id: messageId },
        create: {
          id: messageId,
          conversationId,
          senderId,
          content: messageContents[j],
          clientId: `demo-client-${i + 1}-${j + 1}`,
          createdAt: date(i + 10 - j),
        },
        update: {
          content: messageContents[j],
          senderId,
          conversationId,
        },
      });
    }
  }
}

async function seedNotifications() {
  for (let i = 0; i < 36; i++) {
    const userId = demoUsers[i % demoUsers.length];

    const type = notificationTypes[i % notificationTypes.length];

    const id = `demo-notification-${String(i + 1).padStart(2, '0')}`;

    await prisma.notification.upsert({
      where: { id },
      create: {
        id,
        userId,
        type,
        title: [
          'নতুন রক্তের অনুরোধ',
          'আপনার অনুরোধ অনুমোদিত হয়েছে',
          'অনুরোধের অবস্থা পরিবর্তিত হয়েছে',
          'নতুন রক্তদানের অনুরোধ',
          'নতুন ক্যাম্পেইন',
          'আপনার কাছে নতুন মেসেজ এসেছে',
        ][i % 6],
        body: 'NBDSB-তে আপনার জন্য একটি নতুন আপডেট রয়েছে। বিস্তারিত দেখতে ক্লিক করুন।',
        data: {
          demo: true,
          referenceId: `demo-request-${String((i % 17) + 1).padStart(2, '0')}`,
        },
        isRead: i % 4 === 0,
        createdAt: date(i % 10),
      },
      update: {
        type,
        isRead: i % 4 === 0,
      },
    });
  }
}

async function main() {
  console.log('Starting NBDSB demo seed...');

  const passwordHash = await hashPassword(DEMO_PASSWORD);

  await seedAccounts(passwordHash);
  console.log('Accounts completed.');

  await seedDonorProfiles();
  console.log('Donor profiles completed.');

  await seedBloodRequests();
  console.log('Blood requests completed.');

  await seedDonations();
  console.log('Donations and likes completed.');

  await seedCampaigns();
  console.log('Campaigns completed.');

  await seedConversations();
  console.log('Conversations and messages completed.');

  await seedNotifications();
  console.log('Notifications completed.');

  console.log('\nNBDSB demo seed completed successfully!');
  console.log(`Demo login password: ${DEMO_PASSWORD}`);
}

main()
  .catch(error => {
    console.error('Demo seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
