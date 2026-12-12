import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, EventStatus, RegistrationStatus, ActivitySource, PlanTier } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding EventFlow database...');

  const org = await prisma.organization.upsert({
    where: { slug: 'srm-tech-society' },
    update: {},
    create: {
      name: 'SRM Tech Society',
      slug: 'srm-tech-society',
      plan: PlanTier.PRO,
      contactEmail: 'events@srmtechsociety.in',
      contactPhone: '+91 98765 43210',
      website: 'https://eventflow.app',
    },
  });

  const passwordHash = await bcrypt.hash('EventFlow@2026', 10);

  const user = await prisma.user.upsert({
    where: { email: 'demo@eventflow.in' },
    update: {},
    create: {
      name: 'Aarav Sharma',
      email: 'demo@eventflow.in',
      passwordHash,
      role: 'OWNER',
      organizationId: org.id,
    },
  });

  const hackathon = await prisma.event.upsert({
    where: { slug: 'buildfest-campus-2027' },
    update: {},
    create: {
      organizationId: org.id,
      createdById: user.id,
      title: 'BuildFest Campus Hackathon 2027',
      slug: 'buildfest-campus-2027',
      description:
        'A 24-hour student innovation sprint focused on FinTech, Developer Tools, and Campus Automation. Teams of 2-4 build live prototypes and pitch to industry mentors.',
      category: 'Hackathon',
      eventDate: new Date('2027-02-20T09:00:00.000Z'),
      startTime: '09:00',
      endTime: '21:00',
      venue: 'SRM University AP — Innovation Auditorium',
      registrationDeadline: new Date('2027-02-15T23:59:59.000Z'),
      capacity: 150,
      registrationFeeInr: 199,
      bannerUrl:
        'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  const workshop = await prisma.event.upsert({
    where: { slug: 'fullstack-ts-workshop-2027' },
    update: {},
    create: {
      organizationId: org.id,
      createdById: user.id,
      title: 'Full-Stack TypeScript & Systems Workshop',
      slug: 'fullstack-ts-workshop-2027',
      description:
        'Hands-on engineering bootcamp covering PostgreSQL schema design, REST APIs, and production deployment workflows.',
      category: 'Workshop',
      eventDate: new Date('2027-03-05T10:00:00.000Z'),
      startTime: '10:00',
      endTime: '16:30',
      venue: 'Block C Seminar Hall 204',
      registrationDeadline: new Date('2027-03-02T23:59:59.000Z'),
      capacity: 80,
      registrationFeeInr: 0,
      bannerUrl:
        'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
      status: EventStatus.PUBLISHED,
    },
  });

  await prisma.event.upsert({
    where: { slug: 'product-founders-meetup-draft' },
    update: {},
    create: {
      organizationId: org.id,
      createdById: user.id,
      title: 'Student Founders & Product Meetup',
      slug: 'product-founders-meetup-draft',
      description:
        'Roundtable on SaaS unit economics, B2B distribution, and pitching early-stage software products.',
      category: 'Meetup',
      eventDate: new Date('2027-04-10T15:00:00.000Z'),
      startTime: '15:00',
      endTime: '18:00',
      venue: 'Incubation Center Lounge',
      registrationDeadline: new Date('2027-04-08T23:59:59.000Z'),
      capacity: 60,
      registrationFeeInr: 0,
      status: EventStatus.DRAFT,
    },
  });

  const existingSessions = await prisma.eventSession.count({
    where: { eventId: hackathon.id },
  });

  if (existingSessions === 0) {
    await prisma.eventSession.createMany({
      data: [
        {
          eventId: hackathon.id,
          title: 'Check-in & Opening Keynote',
          description: 'Badge pickup, problem tracks briefing, and mentor introductions.',
          startTime: '09:00',
          endTime: '10:00',
          speaker: 'Dr. Kavitha Rao & Aarav Sharma',
          sortOrder: 1,
        },
        {
          eventId: hackathon.id,
          title: 'Architecture Sprint & Mentor Checkpoints',
          description: 'Teams validate problem scope, data models, and system architecture.',
          startTime: '11:30',
          endTime: '13:30',
          speaker: 'Engineering Mentor Panel',
          sortOrder: 2,
        },
        {
          eventId: hackathon.id,
          title: 'Final Demo Showcase & Awards',
          description: 'Top 10 teams present live demos to the judging panel.',
          startTime: '18:30',
          endTime: '20:30',
          speaker: 'Jury Panel',
          sortOrder: 3,
        },
      ],
    });
  }

  const existingWorkshopSessions = await prisma.eventSession.count({
    where: { eventId: workshop.id },
  });

  if (existingWorkshopSessions === 0) {
    await prisma.eventSession.createMany({
      data: [
        {
          eventId: workshop.id,
          title: 'Relational Schema Design with PostgreSQL & Prisma',
          description: 'Designing normalized tables, indexes, and foreign-key integrity.',
          startTime: '10:00',
          endTime: '12:30',
          speaker: 'Rohan Verma, Staff Backend Engineer',
          sortOrder: 1,
        },
        {
          eventId: workshop.id,
          title: 'Deploying Full-Stack TypeScript Services',
          description: 'Environment config, health checks, and CI/CD best practices.',
          startTime: '14:00',
          endTime: '16:00',
          speaker: 'Ananya Iyer, DevOps Lead',
          sortOrder: 2,
        },
      ],
    });
  }

  const sampleRegistrations = [
    {
      eventId: hackathon.id,
      participantName: 'Priya Nair',
      participantEmail: 'priya.nair@example.edu',
      participantPhone: '+91 98111 22334',
      affiliation: 'SRM University AP',
      status: RegistrationStatus.PAYMENT_PENDING,
      paymentNote: 'Offline payment pending (₹199 payable at check-in desk)',
    },
    {
      eventId: hackathon.id,
      participantName: 'Karthik Reddy',
      participantEmail: 'karthik.reddy@example.edu',
      participantPhone: '+91 98222 33445',
      affiliation: 'VIT-AP',
      status: RegistrationStatus.PAYMENT_PENDING,
      paymentNote: 'Offline payment pending (₹199 payable at check-in desk)',
    },
    {
      eventId: workshop.id,
      participantName: 'Sneha Kulkarni',
      participantEmail: 'sneha.k@example.edu',
      participantPhone: '+91 98333 44556',
      affiliation: 'IIIT Sri City',
      status: RegistrationStatus.CONFIRMED,
      paymentNote: 'Free event — confirmed immediately',
    },
  ];

  for (const reg of sampleRegistrations) {
    await prisma.registration.upsert({
      where: {
        eventId_participantEmail: {
          eventId: reg.eventId,
          participantEmail: reg.participantEmail,
        },
      },
      update: {},
      create: reg,
    });
  }

  const existingLogs = await prisma.activityLog.count({
    where: { organizationId: org.id },
  });

  if (existingLogs === 0) {
    await prisma.activityLog.createMany({
      data: [
        {
          organizationId: org.id,
          userId: user.id,
          eventId: hackathon.id,
          source: ActivitySource.DASHBOARD,
          action: 'EVENT_PUBLISHED',
          summary: `Published "${hackathon.title}" with 150 seat capacity`,
        },
        {
          organizationId: org.id,
          userId: user.id,
          eventId: workshop.id,
          source: ActivitySource.DASHBOARD,
          action: 'EVENT_PUBLISHED',
          summary: `Published "${workshop.title}" (Free entry)`,
        },
        {
          organizationId: org.id,
          eventId: hackathon.id,
          source: ActivitySource.PUBLIC,
          action: 'REGISTRATION_CREATED',
          summary: 'Priya Nair registered for BuildFest Campus Hackathon 2027 (Payment Pending)',
        },
      ],
    });
  }

  console.log('Seed complete! Demo login: demo@eventflow.in / EventFlow@2026');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
