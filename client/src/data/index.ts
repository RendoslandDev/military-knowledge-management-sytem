import type {
  Document, User, Course, Role, RbacEntry,
  KnowledgeStep, ActivityItem,
} from '../types';

export const DOCUMENTS: Document[] = [
  {
    id: 'FM-001', title: 'Urban Warfare Fundamentals', category: 'Tactics',
    author: 'MAJ James Harris', authorInitials: 'JH', date: '14 Jan 2026',
    views: 312, downloads: 89, status: 'published', classification: 'Unclassified',
    keywords: ['Urban', 'CQB', 'Tactical', 'Entry'], version: '3.2', lastUpdated: '14 Jan 2026',
    summary: 'Covers entry techniques, room clearing, fire and movement, and communication protocols in urban environments. Mandatory for all combat personnel entering urban deployment cycles.',
    body: 'Complete doctrine for urban warfare operations. Chapter 1: reconnaissance and planning for urban terrain. Chapter 2: building entry and room-clearing procedures. Chapter 3: fire and movement in restricted terrain. Chapter 4: communication protocols and chain of command in complex environments. All procedures comply with 2026 updated doctrine standards and incorporate lessons from recent operational theatre experience.',
  },
  {
    id: 'TM-022', title: 'Counter-IED Procedures', category: 'Combat',
    author: 'CPT Sofia Rivera', authorInitials: 'SR', date: '03 Feb 2026',
    views: 289, downloads: 67, status: 'published', classification: 'Restricted',
    keywords: ['IED', 'EOD', 'SOP', 'Safety'], version: '2.1', lastUpdated: '03 Feb 2026',
    summary: 'SOP for detecting, reporting, and neutralising improvised explosive devices. Includes zone-mapping protocols, detonation-safe corridors, and operational case studies.',
    body: 'Step-by-step IED detection, marking, reporting, and neutralisation procedures. Covers Route Clearance Patrol (RCP) procedures, safe standoff distances, 9-liner reporting, and detonation-safe corridor establishment. Case studies from recent theatre operations. Appendix A: visual recognition guide. Appendix B: ECP and TCP procedures.',
  },
  {
    id: 'SOP-007', title: 'Leadership Under Fire', category: 'Strategy',
    author: 'LTC Rafael Mendez', authorInitials: 'RM', date: '20 Nov 2025',
    views: 241, downloads: 102, status: 'published', classification: 'Unclassified',
    keywords: ['Leadership', 'Command', 'Doctrine', 'Decision'], version: '4.0', lastUpdated: '20 Nov 2025',
    summary: 'Command decision-making doctrine for hostile, ambiguous, and time-pressured conditions. Case studies from historical and modern conflict scenarios.',
    body: 'Mission command philosophy and subordinate initiative doctrine for all levels of command. Covers OODA loop in combat context, commander\'s intent communication, fragmentary orders, and battle rhythm management. Historical case studies from Fallujah, Mosul, and Helmand Province illustrate principles under real pressure. Final chapter addresses decision fatigue under sustained operations.',
  },
  {
    id: 'TR-040', title: 'Advanced Marksmanship', category: 'Training',
    author: 'SGM Maria Torres', authorInitials: 'MT', date: '10 Dec 2025',
    views: 198, downloads: 55, status: 'published', classification: 'Unclassified',
    keywords: ['Marksmanship', 'Weapons', 'Ballistics', 'Training'], version: '2.4', lastUpdated: '10 Dec 2025',
    summary: 'Precision shooting theory and practice — ballistics, breath control, positional shooting, and long-range engagement techniques. Required for Tier 1 qualification.',
    body: 'Comprehensive marksmanship training covering theoretical ballistics, trigger control, breath and heartbeat management, and positional shooting. Chapter 4: wind reading and holdover beyond 500m. Chapter 5: low-light and NVD employment. All exercises graded on standard qualification matrix. Tier 1 certification requires 90% across all modules.',
  },
  {
    id: 'LOG-011', title: 'Field Logistics & Supply Chain', category: 'Logistics',
    author: 'WO2 Yuki Nakamura', authorInitials: 'YN', date: '05 Oct 2025',
    views: 155, downloads: 44, status: 'published', classification: 'Unclassified',
    keywords: ['Logistics', 'Supply', 'Convoy', 'Resupply'], version: '1.8', lastUpdated: '05 Oct 2025',
    summary: 'End-to-end field supply chain procedures: requisitioning, air resupply, convoy security, and inventory management under austere conditions.',
    body: 'Complete supply chain from point of origin to forward operating base. Requisition procedures and priority codes. Air resupply LZ preparation and communication. Convoy planning, route selection, and security measures. Sustainment under contact and emergency resupply procedures.',
  },
  {
    id: 'INT-003', title: 'Intelligence Collection Methods', category: 'Intelligence',
    author: 'MAJ Lena Chen', authorInitials: 'LC', date: '18 Sep 2025',
    views: 143, downloads: 31, status: 'review', classification: 'Confidential',
    keywords: ['Intel', 'HUMINT', 'SIGINT', 'Collection'], version: '1.3', lastUpdated: '18 Sep 2025',
    summary: 'HUMINT, SIGINT, IMINT collection doctrine for platoon and company-level operations. Covers source handling, reporting formats, and dissemination procedures.',
    body: 'All-source intelligence gathering at tactical level. HUMINT source development and protection. SIGINT collection authorities and reporting. IMINT analysis and dissemination timelines. Intelligence cycle in dynamic operational environment. Source protection classified separately at SECRET level.',
  },
  {
    id: 'SOP-019', title: 'MEDEVAC & Casualty Evacuation', category: 'Medical',
    author: 'CPT James Williams', authorInitials: 'JW', date: '28 Jan 2026',
    views: 122, downloads: 38, status: 'published', classification: 'Unclassified',
    keywords: ['MEDEVAC', 'Medical', 'Casualty', '9-Line'], version: '3.1', lastUpdated: '28 Jan 2026',
    summary: '9-line MEDEVAC procedures, landing zone preparation, and casualty handling for all combat personnel.',
    body: 'Complete MEDEVAC from point of injury to definitive care. 9-line MEDEVAC request format with practice scenarios. LZ preparation, marking, and security. Casualty collection point and triage categories. Appendix A: Quick Reference Card for laminated field use.',
  },
  {
    id: 'FM-033', title: 'Night Operations Doctrine', category: 'Tactics',
    author: 'MAJ James Harris', authorInitials: 'JH', date: '15 Aug 2025',
    views: 98, downloads: 27, status: 'published', classification: 'Restricted',
    keywords: ['Night', 'NVG', 'Stealth', 'Infiltration'], version: '2.0', lastUpdated: '15 Aug 2025',
    summary: 'Planning and executing operations under limited visibility. Covers NVG employment, noise discipline, and coordination procedures.',
    body: 'Night operations doctrine for limited visibility conditions. Chapter 1: NVG limitations and employment. Chapter 2: noise and light discipline. Chapter 3: navigation in blackout. Chapter 4: fires and close air support at night. Appendix A: night operations checklist.',
  },
];

export const USERS: User[] = [
  { id: 'N-001032', name: 'Harris, James', rank: 'MAJ', unit: '2nd Trg Bn', role: 'Instructor', status: 'active', email: 'j.harris@mil.gov', coursesEnrolled: 14, coursesCompleted: 12, progress: 86, joined: 'Jan 2025', lastActive: 'Today', clearanceLevel: 'Restricted', initials: 'JH' },
  { id: 'N-001088', name: 'Rivera, Sofia', rank: 'CPT', unit: 'EOD Unit', role: 'Instructor', status: 'active', email: 's.rivera@mil.gov', coursesEnrolled: 9, coursesCompleted: 9, progress: 100, joined: 'Mar 2024', lastActive: 'Today', clearanceLevel: 'Confidential', initials: 'SR' },
  { id: 'N-000872', name: 'Okafor, Emeka', rank: 'SGT', unit: '3rd Trg Bn', role: 'Trainee', status: 'active', email: 'e.okafor@mil.gov', coursesEnrolled: 5, coursesCompleted: 3, progress: 60, joined: 'Sep 2025', lastActive: 'Today', clearanceLevel: 'Unclassified', initials: 'EO' },
  { id: 'N-001200', name: 'Torres, Maria', rank: 'SGM', unit: 'Weapons School', role: 'Instructor', status: 'active', email: 'm.torres@mil.gov', coursesEnrolled: 11, coursesCompleted: 11, progress: 100, joined: 'Jun 2023', lastActive: 'Yesterday', clearanceLevel: 'Restricted', initials: 'MT' },
  { id: 'N-001345', name: 'Nakamura, Yuki', rank: 'WO2', unit: 'Support Bn', role: 'Instructor', status: 'active', email: 'y.nakamura@mil.gov', coursesEnrolled: 7, coursesCompleted: 6, progress: 85, joined: 'Feb 2024', lastActive: '20 Mar', clearanceLevel: 'Unclassified', initials: 'YN' },
  { id: 'N-001401', name: 'Al-Rashid, Omar', rank: 'PFC', unit: 'Alpha Coy', role: 'Trainee', status: 'pending', email: 'o.alrashid@mil.gov', coursesEnrolled: 3, coursesCompleted: 0, progress: 0, joined: 'Mar 2026', lastActive: '19 Mar', clearanceLevel: 'Unclassified', initials: 'OA' },
  { id: 'N-001055', name: 'Mensah, Kwame', rank: 'CPL', unit: 'Bravo Coy', role: 'Trainee', status: 'inactive', email: 'k.mensah@mil.gov', coursesEnrolled: 4, coursesCompleted: 2, progress: 50, joined: 'Aug 2025', lastActive: '15 Mar', clearanceLevel: 'Unclassified', initials: 'KM' },
  { id: 'N-001502', name: 'Chen, Lena', rank: 'MAJ', unit: 'G2 Division', role: 'SME', status: 'active', email: 'l.chen@mil.gov', coursesEnrolled: 6, coursesCompleted: 5, progress: 83, joined: 'Apr 2024', lastActive: 'Today', clearanceLevel: 'Confidential', initials: 'LC' },
  { id: 'N-001610', name: 'Mendez, Rafael', rank: 'LTC', unit: 'HQ Cmd Staff', role: 'Instructor', status: 'active', email: 'r.mendez@mil.gov', coursesEnrolled: 22, coursesCompleted: 22, progress: 100, joined: 'Jan 2022', lastActive: 'Today', clearanceLevel: 'Confidential', initials: 'RM' },
  { id: 'N-001720', name: 'Williams, James', rank: 'CPT', unit: 'Medical Coy', role: 'Instructor', status: 'active', email: 'j.williams@mil.gov', coursesEnrolled: 8, coursesCompleted: 7, progress: 88, joined: 'Jul 2024', lastActive: '18 Mar', clearanceLevel: 'Restricted', initials: 'JW' },
];

export const COURSES: Course[] = [
  {
    id: 'CRS-001', title: 'Basic Combat Skills', category: 'Combat', moduleCount: 8,
    enrolled: 47, completed: 32, duration: '40h', status: 'active',
    instructor: 'MAJ Harris', nextSession: '25 Mar 2026',
    description: 'Foundational combat skills covering individual and collective tasks for all soldiers.',
    modules: [
      { id: 'm1', title: 'Weapon handling & safety', duration: '4h', completed: true },
      { id: 'm2', title: 'Individual movement techniques', duration: '6h', completed: true },
      { id: 'm3', title: 'Buddy aid & self-aid', duration: '4h', completed: false },
      { id: 'm4', title: 'Map reading & navigation', duration: '8h', completed: false },
    ],
  },
  {
    id: 'CRS-002', title: 'Urban Operations Fundamentals', category: 'Tactics', moduleCount: 6,
    enrolled: 31, completed: 18, duration: '24h', status: 'active',
    instructor: 'MAJ Harris', nextSession: '28 Mar 2026',
    description: 'Essential doctrine for operating in complex urban environments and built-up areas.',
    modules: [
      { id: 'm1', title: 'Urban terrain analysis', duration: '4h', completed: true },
      { id: 'm2', title: 'Building entry & clearance', duration: '6h', completed: true },
      { id: 'm3', title: 'Fire and movement', duration: '4h', completed: false },
    ],
  },
  {
    id: 'CRS-003', title: 'Field Leadership Programme', category: 'Leadership', moduleCount: 10,
    enrolled: 22, completed: 15, duration: '56h', status: 'active',
    instructor: 'LTC Mendez', nextSession: '01 Apr 2026',
    description: 'Comprehensive leadership development for junior and senior NCOs and officers.',
    modules: [
      { id: 'm1', title: 'Mission command fundamentals', duration: '6h', completed: true },
      { id: 'm2', title: 'Troop leading procedures', duration: '8h', completed: true },
      { id: 'm3', title: 'Decision making under stress', duration: '6h', completed: false },
    ],
  },
  {
    id: 'CRS-004', title: 'Counter-IED Awareness', category: 'Safety', moduleCount: 4,
    enrolled: 58, completed: 44, duration: '16h', status: 'active',
    instructor: 'CPT Rivera', nextSession: '22 Mar 2026',
    description: 'Mandatory awareness training on IED threats, recognition, and reporting procedures.',
    modules: [
      { id: 'm1', title: 'IED types and recognition', duration: '4h', completed: true },
      { id: 'm2', title: 'Reporting procedures', duration: '2h', completed: true },
      { id: 'm3', title: 'Safe standoff distances', duration: '4h', completed: false },
    ],
  },
  {
    id: 'CRS-005', title: 'Intelligence Fundamentals', category: 'Intelligence', moduleCount: 7,
    enrolled: 19, completed: 8, duration: '32h', status: 'draft',
    instructor: 'MAJ Chen', nextSession: 'TBD',
    description: 'Introduction to all-source intelligence collection and analysis at tactical level.',
    modules: [
      { id: 'm1', title: 'Intelligence cycle overview', duration: '4h', completed: false },
    ],
  },
  {
    id: 'CRS-006', title: 'Logistics & Supply Chain Ops', category: 'Logistics', moduleCount: 5,
    enrolled: 28, completed: 22, duration: '20h', status: 'active',
    instructor: 'WO2 Nakamura', nextSession: '30 Mar 2026',
    description: 'End-to-end supply chain management for field operations and sustainment.',
    modules: [
      { id: 'm1', title: 'Requisition procedures', duration: '4h', completed: true },
      { id: 'm2', title: 'Convoy security', duration: '6h', completed: true },
    ],
  },
  {
    id: 'CRS-007', title: 'Advanced Marksmanship Programme', category: 'Training', moduleCount: 9,
    enrolled: 35, completed: 21, duration: '48h', status: 'active',
    instructor: 'SGM Torres', nextSession: '24 Mar 2026',
    description: 'Precision shooting for qualified marksmen seeking Tier 1 certification.',
    modules: [
      { id: 'm1', title: 'Ballistics theory', duration: '4h', completed: true },
      { id: 'm2', title: 'Positional shooting', duration: '8h', completed: true },
      { id: 'm3', title: 'Long-range engagement', duration: '10h', completed: false },
    ],
  },
  {
    id: 'CRS-008', title: 'Night Vision & Operations', category: 'Tactics', moduleCount: 5,
    enrolled: 24, completed: 10, duration: '28h', status: 'active',
    instructor: 'MAJ Harris', nextSession: '02 Apr 2026',
    description: 'Operations under limited visibility using NVGs and other low-light equipment.',
    modules: [
      { id: 'm1', title: 'NVG employment', duration: '6h', completed: true },
      { id: 'm2', title: 'Noise and light discipline', duration: '4h', completed: false },
    ],
  },
];

export const ROLES: Role[] = [
  {
    id: 'instructor', title: 'Instructor', systemRole: 'Content Controller & Evaluator',
    tier: 'Operational', badgeClass: 'badge-green',
    description: 'Creates and manages all training content, designs learning paths, evaluates trainee performance, and provides structured feedback and guidance.',
    permissions: ['Create & upload training materials', 'Design courses & learning paths', 'Create quizzes and simulations', 'Grade trainee performance', 'Provide feedback & guidance', 'Monitor trainee progress & reports'],
  },
  {
    id: 'trainee', title: 'Trainee', systemRole: 'Knowledge Consumer & Participant',
    tier: 'Participant', badgeClass: 'badge-blue',
    description: 'Accesses assigned training materials, completes courses and assessments, participates in discussions, and tracks personal progress.',
    permissions: ['Access assigned training content', 'Complete courses & modules', 'Take quizzes & simulations', 'View personal progress & results', 'Submit assignments & reports', 'Participate in discussions'],
  },
  {
    id: 'admin', title: 'System Administrator', systemRole: 'System Controller & Security Manager',
    tier: 'Support', badgeClass: 'badge-red',
    description: 'Manages all user accounts, assigns roles and permissions, monitors system usage, ensures data security, and configures system-wide settings.',
    permissions: ['Create & manage user accounts', 'Assign roles & permissions', 'Control system access', 'Monitor activity logs', 'Ensure data security & backup', 'Configure system settings'],
  },
  {
    id: 'km', title: 'Knowledge Manager', systemRole: 'Knowledge Organiser & Quality Controller',
    tier: 'Management', badgeClass: 'badge-amber',
    description: 'Structures and categorises all knowledge content, maintains the repository, reviews and approves uploads, and defines knowledge standards and policies.',
    permissions: ['Structure & categorise knowledge', 'Maintain knowledge repository', 'Review & approve content', 'Remove outdated information', 'Define knowledge standards & policies'],
  },
  {
    id: 'sme', title: 'Subject Matter Expert', systemRole: 'Knowledge Validator & Specialist Contributor',
    tier: 'Operational', badgeClass: 'badge-teal',
    description: 'Provides expert-level content in specific domains, reviews and validates training materials, and ensures accuracy of sensitive information.',
    permissions: ['Provide expert-level content', 'Review & validate materials', 'Assist instructors in content creation', 'Update specialised knowledge', 'Ensure accuracy of military info'],
  },
  {
    id: 'field', title: 'Field Personnel', systemRole: 'Knowledge Contributor (Real-World Input)',
    tier: 'Operational', badgeClass: 'badge-gray',
    description: 'Submits field reports and mission experiences, shares lessons learned and case studies, and provides feedback on training effectiveness.',
    permissions: ['Submit field reports & debriefs', 'Share lessons learned', 'Provide training feedback', 'Upload real-world mission data', 'Share mission experiences & case studies'],
  },
  {
    id: 'it', title: 'IT Developer', systemRole: 'System Builder & Maintainer',
    tier: 'Support', badgeClass: 'badge-purple',
    description: 'Develops and updates system features, fixes technical issues, maintains databases and servers, and implements analytics features.',
    permissions: ['Develop & update system features', 'Fix bugs & technical issues', 'Maintain databases & servers', 'Implement AI & analytics features', 'Ensure system performance & uptime'],
  },
  {
    id: 'commander', title: 'Commander', systemRole: 'Strategic Knowledge User',
    tier: 'Strategic', badgeClass: 'badge-rose',
    description: 'Accesses high-level reports and analytics, reviews unit and trainee performance, and makes strategic decisions based on system insights.',
    permissions: ['Access high-level reports & analytics', 'Review trainee & unit performance', 'Make decisions from system insights', 'Approve training programmes & updates', 'Monitor operational readiness'],
  },
];

export const RBAC_MATRIX: RbacEntry[] = [
  { id: 'create-docs',    label: 'Create / upload documents',   category: 'Content',  instructor: 'W', trainee: '—', admin: '—', km: 'W', sme: 'W', field: 'W', it: '—', commander: '—' },
  { id: 'edit-docs',      label: 'Edit documents',              category: 'Content',  instructor: 'W', trainee: '—', admin: '—', km: 'W', sme: 'W', field: '—', it: '—', commander: '—' },
  { id: 'delete-docs',    label: 'Delete documents',            category: 'Content',  instructor: '—', trainee: '—', admin: 'A', km: 'A', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'approve-docs',   label: 'Approve & publish content',   category: 'Content',  instructor: '—', trainee: '—', admin: '—', km: 'A', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'read-all',       label: 'Read all documents',          category: 'Content',  instructor: 'R', trainee: '—', admin: 'R', km: 'R', sme: 'R', field: '—', it: 'R', commander: 'R' },
  { id: 'read-assigned',  label: 'Read assigned content only',  category: 'Content',  instructor: '—', trainee: 'R', admin: '—', km: '—', sme: '—', field: 'R', it: '—', commander: '—' },
  { id: 'design-courses', label: 'Design courses & modules',    category: 'Training', instructor: 'W', trainee: '—', admin: '—', km: '—', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'create-assess',  label: 'Create assessments',          category: 'Training', instructor: 'W', trainee: '—', admin: '—', km: '—', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'take-assess',    label: 'Take assessments',            category: 'Training', instructor: '—', trainee: 'W', admin: '—', km: '—', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'grade-trainees', label: 'Grade trainee performance',   category: 'Training', instructor: 'A', trainee: '—', admin: '—', km: '—', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'view-progress',  label: 'View own progress',           category: 'Training', instructor: '—', trainee: 'R', admin: '—', km: '—', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'strat-reports',  label: 'Access strategic reports',    category: 'Reports',  instructor: '—', trainee: '—', admin: 'R', km: 'R', sme: '—', field: '—', it: 'R', commander: 'R' },
  { id: 'audit-log',      label: 'View audit & activity log',   category: 'Reports',  instructor: '—', trainee: '—', admin: 'R', km: '—', sme: '—', field: '—', it: 'R', commander: '—' },
  { id: 'approve-prog',   label: 'Approve training programmes', category: 'Reports',  instructor: '—', trainee: '—', admin: '—', km: '—', sme: '—', field: '—', it: '—', commander: 'A' },
  { id: 'manage-users',   label: 'Create & manage accounts',    category: 'System',   instructor: '—', trainee: '—', admin: 'A', km: '—', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'assign-roles',   label: 'Assign roles & permissions',  category: 'System',   instructor: '—', trainee: '—', admin: 'A', km: '—', sme: '—', field: '—', it: '—', commander: '—' },
  { id: 'sys-config',     label: 'System configuration',        category: 'System',   instructor: '—', trainee: '—', admin: 'A', km: '—', sme: '—', field: '—', it: 'A', commander: '—' },
  { id: 'db-access',      label: 'Database & server access',    category: 'System',   instructor: '—', trainee: '—', admin: '—', km: '—', sme: '—', field: '—', it: 'A', commander: '—' },
  { id: 'field-reports',  label: 'Submit field reports',        category: 'System',   instructor: '—', trainee: '—', admin: '—', km: '—', sme: '—', field: 'W', it: '—', commander: '—' },
];

export const KNOWLEDGE_CHAIN: KnowledgeStep[] = [
  {
    level: 'Data', type: 'Raw input', gives: 'Nothing yet', color: '#9ca3af',
    description: 'Unprocessed field reports, sensor readings, mission logs, and test scores. No inherent meaning alone — becomes useful only when organised and contextualised.',
    outputs: ['Field reports', 'Sensor logs', 'Test scores', 'Mission data'],
    militaryContext: 'Raw patrol debriefs, GPS tracks, and radio intercepts not yet processed or analysed by any intelligence function.',
  },
  {
    level: 'Information', type: 'Processed', gives: 'Clarity', color: '#60a5fa',
    description: 'Data with structure, labels, and context. A categorised report, a ranked performance summary, a timeline of events. Shared understanding becomes possible.',
    outputs: ['Situational awareness', 'Structured reports', 'Shared context', 'Timelines'],
    militaryContext: 'The after-action report, the intelligence summary, the order of battle — organised so commanders and soldiers can read it and act on it.',
  },
  {
    level: 'Knowledge', type: 'Core asset', gives: 'Capability', color: '#2d7a4f',
    description: 'Information understood, validated, and retained. A trained soldier who knows the SOP. A commander who understands doctrine. Knowledge lives in people — and in systems that extend their reach.',
    outputs: ['Competence', 'Skill transfer', 'Institutional memory', 'Readiness'],
    militaryContext: 'The trained soldier who executes the SOP under pressure without consulting the manual — because it is internalised through training.',
  },
  {
    level: 'Decision', type: 'Applied', gives: 'Advantage', color: '#f59e0b',
    description: 'Knowledge applied under pressure, time constraint, or ambiguity. The better the knowledge, the faster and more accurate the decision — the difference between mission success and failure.',
    outputs: ['Reduced error rate', 'Speed of action', 'Mission readiness', 'Tactical edge'],
    militaryContext: 'The commander issuing correct fire control orders within seconds of contact — because their knowledge is accessible and ready.',
  },
  {
    level: 'Wisdom', type: 'Strategic asset', gives: 'Lasting power', color: '#7c3aed',
    description: 'Knowledge tested and refined by experience, crystallised into doctrine, policy, and culture. It survives individuals. It scales across the force. The organisation thinks for itself across generations.',
    outputs: ['Doctrine & policy', 'Organisational resilience', 'Strategic superiority', 'Cultural memory'],
    militaryContext: 'Hard-won lessons from operational theatres become the doctrine that prepares the next generation of soldiers before they ever deploy.',
  },
];

export const ACTIVITY_FEED: ActivityItem[] = [
  { time: '08:42', text: 'CPT Rivera uploaded FM-7 Urban Operations', dotColor: 'bg-p-400', type: 'upload' },
  { time: '07:55', text: 'MAJ Harris reviewed and approved TM-22', dotColor: 'bg-p-300', type: 'review' },
  { time: '07:30', text: 'SGT Okafor enrolled in Advanced Marksmanship', dotColor: 'bg-amber-400', type: 'enroll' },
  { time: '06:15', text: 'SOP-44 flagged for review — pending approval', dotColor: 'bg-red-400', type: 'flag' },
  { time: '05:00', text: 'System backup completed — 148 records secured', dotColor: 'bg-gray-300', type: 'system' },
  { time: '03:30', text: 'LTC Mendez approved CRS-003 Field Leadership', dotColor: 'bg-p-400', type: 'approve' },
];

export const CHART_DATA = [
  { label: 'Tactics', value: 38 },
  { label: 'Strategy', value: 24 },
  { label: 'Logistics', value: 19 },
  { label: 'Combat', value: 31 },
  { label: 'Intel', value: 16 },
  { label: 'Training', value: 20 },
  { label: 'Medical', value: 12 },
];

export const CURRENT_USER: User = {
  id: 'N-001032',
  name: 'Harris, James',
  rank: 'MAJ',
  unit: '2nd Trg Bn',
  role: 'Instructor',
  status: 'active',
  email: 'j.harris@mil.gov',
  coursesEnrolled: 14,
  coursesCompleted: 12,
  progress: 86,
  joined: 'Jan 2025',
  lastActive: 'Today',
  clearanceLevel: 'Restricted',
  initials: 'JH',
};

export const ROLE_COLS = ['instructor', 'trainee', 'admin', 'km', 'sme', 'field', 'it', 'commander'] as const;
export const ROLE_LABELS: Record<typeof ROLE_COLS[number], string> = {
  instructor: 'Instructor', trainee: 'Trainee', admin: 'Admin',
  km: 'KM', sme: 'SME', field: 'Field', it: 'IT Dev', commander: 'Cmd',
};
