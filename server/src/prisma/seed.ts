/**
 * MilKMS Database Seed
 * Run: npm run db:seed
 * Requires: DATABASE_URL set in .env + prisma generate + prisma db push
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const BCRYPT_ROUNDS = 10;

async function hash(pw: string) {
  return bcrypt.hash(pw, BCRYPT_ROUNDS);
}

async function main() {
  console.log('🌱  Seeding MilKMS database...\n');

  // ── 1. Users ────────────────────────────────────────────────────────────────
  console.log('  → Creating users...');

  const pw = await hash('MilKMS@2026!');

  const [admin, commander, km, instructor1, instructor2, sme, trainee1, trainee2, field] =
    await Promise.all([
      prisma.user.upsert({
        where:  { serviceNumber: 'ADM-000' },
        update: {},
        create: {
          serviceNumber: 'ADM-000', name: 'System Administrator',
          rank: 'CIV', unit: 'IT Division', email: 'admin@mil.gov',
          passwordHash: pw, role: 'ADMIN', status: 'ACTIVE',
          clearanceLevel: 'SECRET',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-000001' },
        update: {},
        create: {
          serviceNumber: 'N-000001', name: 'Mendez, Rafael',
          rank: 'LTC', unit: 'HQ Command Staff', email: 'r.mendez@mil.gov',
          passwordHash: pw, role: 'COMMANDER', status: 'ACTIVE',
          clearanceLevel: 'SECRET',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-000002' },
        update: {},
        create: {
          serviceNumber: 'N-000002', name: 'Chen, Lena',
          rank: 'MAJ', unit: 'G2 Division', email: 'l.chen@mil.gov',
          passwordHash: pw, role: 'KNOWLEDGE_MANAGER', status: 'ACTIVE',
          clearanceLevel: 'CONFIDENTIAL',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-001032' },
        update: {},
        create: {
          serviceNumber: 'N-001032', name: 'Harris, James',
          rank: 'MAJ', unit: '2nd Training Battalion', email: 'j.harris@mil.gov',
          passwordHash: pw, role: 'INSTRUCTOR', status: 'ACTIVE',
          clearanceLevel: 'RESTRICTED',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-001088' },
        update: {},
        create: {
          serviceNumber: 'N-001088', name: 'Rivera, Sofia',
          rank: 'CPT', unit: 'EOD Unit', email: 's.rivera@mil.gov',
          passwordHash: pw, role: 'INSTRUCTOR', status: 'ACTIVE',
          clearanceLevel: 'CONFIDENTIAL',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-001502' },
        update: {},
        create: {
          serviceNumber: 'N-001502', name: 'Nakamura, Yuki',
          rank: 'WO2', unit: 'Support Battalion', email: 'y.nakamura@mil.gov',
          passwordHash: pw, role: 'SME', status: 'ACTIVE',
          clearanceLevel: 'RESTRICTED',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-000872' },
        update: {},
        create: {
          serviceNumber: 'N-000872', name: 'Okafor, Emeka',
          rank: 'SGT', unit: '3rd Training Battalion', email: 'e.okafor@mil.gov',
          passwordHash: pw, role: 'TRAINEE', status: 'ACTIVE',
          clearanceLevel: 'UNCLASSIFIED',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-001401' },
        update: {},
        create: {
          serviceNumber: 'N-001401', name: 'Al-Rashid, Omar',
          rank: 'PFC', unit: 'Alpha Company', email: 'o.alrashid@mil.gov',
          passwordHash: pw, role: 'TRAINEE', status: 'PENDING',
          clearanceLevel: 'UNCLASSIFIED',
        },
      }),
      prisma.user.upsert({
        where:  { serviceNumber: 'N-002001' },
        update: {},
        create: {
          serviceNumber: 'N-002001', name: 'Mensah, Kwame',
          rank: 'CPL', unit: 'Bravo Company', email: 'k.mensah@mil.gov',
          passwordHash: pw, role: 'FIELD_PERSONNEL', status: 'ACTIVE',
          clearanceLevel: 'UNCLASSIFIED',
        },
      }),
    ]);

  console.log(`     ✓ ${9} users created`);

  // ── 2. Documents ─────────────────────────────────────────────────────────────
  console.log('  → Creating documents...');

  const docs = [
    {
      docId: 'FM-001', title: 'Urban Warfare Fundamentals', category: 'TACTICS' as const,
      classification: 'UNCLASSIFIED' as const, status: 'PUBLISHED' as const, version: '3.2',
      authorId: instructor1.id, reviewerId: km.id, publishedAt: new Date('2026-01-14'),
      views: 312, downloads: 89,
      keywords: ['Urban', 'CQB', 'Tactical', 'Entry'],
      summary: 'Covers entry techniques, room clearing, fire and movement, and communication protocols in urban environments. Mandatory for all combat personnel entering urban deployment cycles.',
      body: 'Chapter 1: Urban terrain analysis and planning. Chapter 2: Building entry and room-clearing procedures. Chapter 3: Fire and movement in restricted terrain. Chapter 4: Communication protocols and chain of command. All procedures comply with 2026 updated doctrine standards and incorporate lessons from recent operational theatre experience.',
    },
    {
      docId: 'TM-022', title: 'Counter-IED Procedures', category: 'COMBAT' as const,
      classification: 'RESTRICTED' as const, status: 'PUBLISHED' as const, version: '2.1',
      authorId: instructor2.id, reviewerId: km.id, publishedAt: new Date('2026-02-03'),
      views: 289, downloads: 67,
      keywords: ['IED', 'EOD', 'SOP', 'Safety'],
      summary: 'SOP for detecting, reporting, and neutralising improvised explosive devices. Includes zone-mapping protocols, detonation-safe corridors, and operational case studies.',
      body: 'Step-by-step IED detection, marking, reporting, and neutralisation procedures. Covers RCP procedures, safe standoff distances, 9-liner reporting, and detonation-safe corridor establishment. Appendix A: visual recognition guide. Appendix B: ECP and TCP procedures.',
    },
    {
      docId: 'SOP-007', title: 'Leadership Under Fire', category: 'STRATEGY' as const,
      classification: 'UNCLASSIFIED' as const, status: 'PUBLISHED' as const, version: '4.0',
      authorId: instructor1.id, reviewerId: km.id, publishedAt: new Date('2025-11-20'),
      views: 241, downloads: 102,
      keywords: ['Leadership', 'Command', 'Doctrine', 'Decision'],
      summary: 'Command decision-making doctrine for hostile, ambiguous, and time-pressured conditions. Case studies from historical and modern conflict scenarios.',
      body: 'Mission command philosophy and subordinate initiative doctrine for all levels of command. Covers OODA loop in combat context, commander\'s intent, fragmentary orders, and battle rhythm management. Historical case studies from major operational theatres.',
    },
    {
      docId: 'TR-040', title: 'Advanced Marksmanship', category: 'TRAINING' as const,
      classification: 'UNCLASSIFIED' as const, status: 'PUBLISHED' as const, version: '2.4',
      authorId: instructor1.id, reviewerId: km.id, publishedAt: new Date('2025-12-10'),
      views: 198, downloads: 55,
      keywords: ['Marksmanship', 'Weapons', 'Ballistics', 'Training'],
      summary: 'Precision shooting theory and practice — ballistics, breath control, positional shooting, and long-range engagement techniques. Required for Tier 1 qualification.',
      body: 'Comprehensive marksmanship training covering theoretical ballistics, trigger control, breath and heartbeat management, and positional shooting. Chapter 4: wind reading and holdover beyond 500m. Chapter 5: low-light and NVD employment.',
    },
    {
      docId: 'LOG-011', title: 'Field Logistics & Supply Chain', category: 'LOGISTICS' as const,
      classification: 'UNCLASSIFIED' as const, status: 'PUBLISHED' as const, version: '1.8',
      authorId: sme.id, reviewerId: km.id, publishedAt: new Date('2025-10-05'),
      views: 155, downloads: 44,
      keywords: ['Logistics', 'Supply', 'Convoy', 'Resupply'],
      summary: 'End-to-end field supply chain procedures: requisitioning, air resupply, convoy security, and inventory management under austere conditions.',
      body: 'Complete supply chain from point of origin to forward operating base. Requisition procedures and priority codes. Air resupply LZ preparation. Convoy planning, route selection, and security measures. Sustainment under contact and emergency resupply procedures.',
    },
    {
      docId: 'INT-003', title: 'Intelligence Collection Methods', category: 'INTELLIGENCE' as const,
      classification: 'CONFIDENTIAL' as const, status: 'REVIEW' as const, version: '1.3',
      authorId: instructor2.id, reviewerId: null, publishedAt: null,
      views: 143, downloads: 31,
      keywords: ['Intel', 'HUMINT', 'SIGINT', 'Collection'],
      summary: 'HUMINT, SIGINT, IMINT collection doctrine for platoon and company-level operations. Covers source handling, reporting formats, and dissemination procedures.',
      body: 'All-source intelligence gathering at tactical level. HUMINT source development. SIGINT collection authorities. IMINT analysis and dissemination timelines. Intelligence cycle in dynamic operational environment.',
    },
    {
      docId: 'SOP-019', title: 'MEDEVAC & Casualty Evacuation', category: 'MEDICAL' as const,
      classification: 'UNCLASSIFIED' as const, status: 'PUBLISHED' as const, version: '3.1',
      authorId: instructor1.id, reviewerId: km.id, publishedAt: new Date('2026-01-28'),
      views: 122, downloads: 38,
      keywords: ['MEDEVAC', 'Medical', 'Casualty', '9-Line'],
      summary: '9-line MEDEVAC procedures, landing zone preparation, and casualty handling for all combat personnel.',
      body: 'Complete MEDEVAC from point of injury to definitive care. 9-line request format with practice scenarios. LZ preparation, marking, and security. Casualty collection point and triage categories.',
    },
    {
      docId: 'FM-033', title: 'Night Operations Doctrine', category: 'TACTICS' as const,
      classification: 'RESTRICTED' as const, status: 'PUBLISHED' as const, version: '2.0',
      authorId: instructor1.id, reviewerId: km.id, publishedAt: new Date('2025-08-15'),
      views: 98, downloads: 27,
      keywords: ['Night', 'NVG', 'Stealth', 'Infiltration'],
      summary: 'Planning and executing operations under limited visibility. Covers NVG employment, noise discipline, and coordination procedures.',
      body: 'Night operations doctrine for limited visibility conditions. NVG limitations and employment. Noise and light discipline. Navigation in blackout. Fires and close air support at night.',
    },
  ];

  for (const doc of docs) {
    await prisma.document.upsert({
      where:  { docId: doc.docId },
      update: { views: doc.views, downloads: doc.downloads },
      create: {
        docId:          doc.docId,
        title:          doc.title,
        category:       doc.category,
        classification: doc.classification,
        status:         doc.status,
        version:        doc.version,
        authorId:       doc.authorId,
        reviewerId:     doc.reviewerId ?? undefined,
        publishedAt:    doc.publishedAt ?? undefined,
        views:          doc.views,
        downloads:      doc.downloads,
        keywords:       doc.keywords,
        summary:        doc.summary,
        body:           doc.body,
      },
    });
  }
  console.log(`     ✓ ${docs.length} documents created`);

  // ── 3. Courses ───────────────────────────────────────────────────────────────
  console.log('  → Creating courses...');

  const courseData = [
    {
      courseId: 'CRS-001', title: 'Basic Combat Skills', category: 'COMBAT' as const,
      status: 'ACTIVE' as const, duration: '40h', instructorId: instructor1.id,
      nextSession: new Date('2026-03-25'),
      description: 'Foundational combat skills covering individual and collective tasks for all soldiers.',
      modules: [
        { title: 'Weapon handling & safety', duration: '4h', order: 1 },
        { title: 'Individual movement techniques', duration: '6h', order: 2 },
        { title: 'Buddy aid & self-aid', duration: '4h', order: 3 },
        { title: 'Map reading & navigation', duration: '8h', order: 4 },
        { title: 'Communication procedures', duration: '4h', order: 5 },
        { title: 'Field craft & camouflage', duration: '6h', order: 6 },
        { title: 'Contact drills', duration: '4h', order: 7 },
        { title: 'Final assessment', duration: '4h', order: 8 },
      ],
    },
    {
      courseId: 'CRS-002', title: 'Urban Operations Fundamentals', category: 'TACTICS' as const,
      status: 'ACTIVE' as const, duration: '24h', instructorId: instructor1.id,
      nextSession: new Date('2026-03-28'),
      description: 'Essential doctrine for operating in complex urban environments and built-up areas.',
      modules: [
        { title: 'Urban terrain analysis', duration: '4h', order: 1 },
        { title: 'Building entry & clearance', duration: '6h', order: 2 },
        { title: 'Fire and movement in FIBUA', duration: '4h', order: 3 },
        { title: 'Cordon & search operations', duration: '4h', order: 4 },
        { title: 'Casualty handling in urban terrain', duration: '3h', order: 5 },
        { title: 'Urban operations assessment', duration: '3h', order: 6 },
      ],
    },
    {
      courseId: 'CRS-003', title: 'Field Leadership Programme', category: 'LEADERSHIP' as const,
      status: 'ACTIVE' as const, duration: '56h', instructorId: instructor1.id,
      nextSession: new Date('2026-04-01'),
      description: 'Comprehensive leadership development for junior and senior NCOs and officers.',
      modules: [
        { title: 'Mission command fundamentals', duration: '6h', order: 1 },
        { title: 'Troop leading procedures', duration: '8h', order: 2 },
        { title: 'Decision making under stress', duration: '6h', order: 3 },
        { title: 'Orders process & SMEAC', duration: '8h', order: 4 },
        { title: 'After action review facilitation', duration: '4h', order: 5 },
        { title: 'Leadership under fire', duration: '8h', order: 6 },
        { title: 'Ethical decision making', duration: '6h', order: 7 },
        { title: 'Final leadership exercise', duration: '6h', order: 8 },
        { title: 'Programme assessment', duration: '4h', order: 9 },
      ],
    },
    {
      courseId: 'CRS-004', title: 'Counter-IED Awareness', category: 'SAFETY' as const,
      status: 'ACTIVE' as const, duration: '16h', instructorId: instructor2.id,
      nextSession: new Date('2026-03-22'),
      description: 'Mandatory awareness training on IED threats, recognition, and reporting procedures.',
      modules: [
        { title: 'IED types and recognition', duration: '4h', order: 1 },
        { title: 'Safe standoff distances', duration: '2h', order: 2 },
        { title: '9-liner reporting procedures', duration: '3h', order: 3 },
        { title: 'Route clearance fundamentals', duration: '4h', order: 4 },
        { title: 'Counter-IED assessment', duration: '3h', order: 5 },
      ],
    },
    {
      courseId: 'CRS-005', title: 'Intelligence Fundamentals', category: 'INTELLIGENCE' as const,
      status: 'DRAFT' as const, duration: '32h', instructorId: instructor2.id,
      nextSession: undefined,
      description: 'Introduction to all-source intelligence collection and analysis at tactical level.',
      modules: [
        { title: 'Intelligence cycle overview', duration: '4h', order: 1 },
        { title: 'HUMINT collection basics', duration: '6h', order: 2 },
        { title: 'SIGINT awareness', duration: '4h', order: 3 },
        { title: 'IMINT analysis fundamentals', duration: '6h', order: 4 },
      ],
    },
    {
      courseId: 'CRS-006', title: 'Logistics & Supply Chain Operations', category: 'LOGISTICS' as const,
      status: 'ACTIVE' as const, duration: '20h', instructorId: sme.id,
      nextSession: new Date('2026-03-30'),
      description: 'End-to-end supply chain management for field operations and sustainment.',
      modules: [
        { title: 'Requisition procedures', duration: '4h', order: 1 },
        { title: 'Air resupply & LZ preparation', duration: '4h', order: 2 },
        { title: 'Convoy planning & security', duration: '6h', order: 3 },
        { title: 'Inventory management in field', duration: '3h', order: 4 },
        { title: 'Logistics assessment', duration: '3h', order: 5 },
      ],
    },
  ];

  for (const c of courseData) {
    const course = await prisma.course.upsert({
      where:  { courseId: c.courseId },
      update: {},
      create: {
        courseId:    c.courseId,
        title:       c.title,
        description: c.description,
        category:    c.category,
        status:      c.status,
        duration:    c.duration,
        instructorId: c.instructorId,
        nextSession: c.nextSession,
      },
    });

    // Create modules only if none exist
    const existingModules = await prisma.courseModule.count({ where: { courseId: course.id } });
    if (existingModules === 0) {
      await prisma.courseModule.createMany({
        data: c.modules.map(m => ({ ...m, courseId: course.id })),
      });
    }
  }
  console.log(`     ✓ ${courseData.length} courses + modules created`);

  // ── 4. Enrollments ───────────────────────────────────────────────────────────
  console.log('  → Creating enrollments...');

  const course1 = await prisma.course.findUnique({ where: { courseId: 'CRS-001' } });
  const course4 = await prisma.course.findUnique({ where: { courseId: 'CRS-004' } });

  if (course1 && course4) {
    const enrollments = [
      { userId: trainee1.id, courseId: course1.id, status: 'IN_PROGRESS' as const, progress: 60 },
      { userId: trainee2.id, courseId: course1.id, status: 'ENROLLED'    as const, progress: 0  },
      { userId: trainee1.id, courseId: course4.id, status: 'COMPLETED'   as const, progress: 100 },
    ];

    for (const e of enrollments) {
      await prisma.enrollment.upsert({
        where:  { userId_courseId: { userId: e.userId, courseId: e.courseId } },
        update: {},
        create: {
          userId:      e.userId,
          courseId:    e.courseId,
          status:      e.status,
          progress:    e.progress,
          completedAt: e.status === 'COMPLETED' ? new Date() : null,
        },
      });
    }
    console.log(`     ✓ ${enrollments.length} enrollments created`);
  }

  // ── 5. Field reports ─────────────────────────────────────────────────────────
  console.log('  → Creating field reports...');

  const reportData = [
    {
      reportId: 'FR-001', title: 'Urban Clearance Op — Sector 7',
      unit: 'Alpha Company', location: 'Sector 7, Grid 4412',
      category: 'TACTICS' as const, classification: 'RESTRICTED' as const,
      priority: 'HIGH' as const, status: 'PUBLISHED' as const,
      operationDate: new Date('2026-03-15'), authorId: field.id,
      summary: 'Alpha Company executed a successful urban clearance operation in Sector 7. Initial entry met light resistance at building 4. Room-clearing conducted per FM-001 procedures.',
      lessonsLearned: 'Communication between call signs broke down at building 4 due to structure interference. Relay procedures per SOP were not followed.',
      recommendations: 'Review communication relay procedures before FIBUA operations. Mandate that all section commanders have radios.',
    },
    {
      reportId: 'FR-002', title: 'Convoy Resupply Lessons — Route AMBER',
      unit: 'Support Battalion', location: 'Route AMBER, Checkpoint 3',
      category: 'LOGISTICS' as const, classification: 'UNCLASSIFIED' as const,
      priority: 'NORMAL' as const, status: 'SUBMITTED' as const,
      operationDate: new Date('2026-03-10'), authorId: field.id,
      summary: 'Logistics convoy experienced 2-hour delay at Checkpoint 3 due to vehicle breakdown. Alternate route plan was not available at section level.',
      lessonsLearned: 'All convoy commanders must carry alternate route cards. Vehicle mechanics must conduct PMCS before every convoy.',
      recommendations: 'Update convoy planning SOP to include mandatory alternate route briefing. Add vehicle fitness checks to pre-movement checklist.',
    },
  ];

  for (const r of reportData) {
    await prisma.fieldReport.upsert({
      where:  { reportId: r.reportId },
      update: {},
      create: r,
    });
  }
  console.log(`     ✓ ${reportData.length} field reports created`);

  // ── 6. Notifications ─────────────────────────────────────────────────────────
  console.log('  → Creating notifications...');

  const notifData = [
    { userId: instructor1.id, type: 'WARNING' as const, title: 'Document Pending Review', message: 'INT-003 Intelligence Collection Methods requires your review.', read: false },
    { userId: instructor1.id, type: 'SUCCESS' as const, title: 'Document Published', message: 'FM-001 Urban Warfare Fundamentals has been approved and published.', read: false },
    { userId: trainee1.id,    type: 'INFO'    as const, title: 'Course Enrolled',   message: 'You have been enrolled in Basic Combat Skills (CRS-001).', read: true },
    { userId: commander.id,   type: 'INFO'    as const, title: 'New Field Report',  message: 'FR-001 Urban Clearance Op has been submitted for review.', read: false },
    { userId: km.id,          type: 'WARNING' as const, title: 'Content Pending Approval', message: 'INT-003 is awaiting your approval before publishing.', read: false },
  ];

  for (const n of notifData) {
    await prisma.notification.create({ data: n }).catch(() => {/* skip if duplicate */});
  }
  console.log(`     ✓ ${notifData.length} notifications created`);

  // ── 7. Audit log seed ────────────────────────────────────────────────────────
  console.log('  → Creating audit log entries...');

  const auditData = [
    { userId: admin.id,       action: 'CREATE' as const, entity: 'User',     entityId: instructor1.id, metadata: { action: 'seed_user' } },
    { userId: instructor1.id, action: 'CREATE' as const, entity: 'Document', entityId: 'FM-001',       metadata: { docId: 'FM-001' } },
    { userId: km.id,          action: 'PUBLISH' as const, entity: 'Document', entityId: 'FM-001',      metadata: { docId: 'FM-001' } },
    { userId: trainee1.id,    action: 'LOGIN'  as const, entity: 'User',     entityId: trainee1.id,    metadata: {} },
    { userId: instructor2.id, action: 'CREATE' as const, entity: 'Document', entityId: 'TM-022',       metadata: { docId: 'TM-022' } },
  ];

  for (const a of auditData) {
    await prisma.auditLog.create({ data: a });
  }
  console.log(`     ✓ ${auditData.length} audit log entries created`);

  console.log('\n✅  Seeding complete!\n');
  console.log('Default credentials (all users):');
  console.log('  Password: MilKMS@2026!\n');
  console.log('Key accounts:');
  console.log('  Admin:      ADM-000');
  console.log('  Commander:  N-000001');
  console.log('  KM:         N-000002');
  console.log('  Instructor: N-001032  (MAJ Harris)');
  console.log('  Trainee:    N-000872  (SGT Okafor)');
  console.log('  Field:      N-002001  (CPL Mensah)\n');
}

main()
  .catch(e => { console.error('❌  Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
