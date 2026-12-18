import type { ProjectRecord, ProjectsSectionContent } from './types';
import { healthHackathonResult, projectStories } from './stories.ts';

export const projectsSectionContent: ProjectsSectionContent = {
  eyebrow: 'Selected Work',
  title: 'A pharmacy learning platform, rental marketplace, civic health app, camera rental platform, automata workspace, and job-search pipeline.',
  intro:
    'Explore the problems each project addressed, the contributions, and the results.',
  ctaLabel: 'Read the story',
};

export const projects: ProjectRecord[] = [
  {
    slug: 'rent-n-roll',
    title: 'Rent N Roll',
    category: 'Marketplace / Booking and Payments',
    listing: {
      capabilities: ['Web Development', 'Marketplace'],
      thumbnail: {
        src: '/project/rent-n-roll.jpg',
        alt:
          'Rent N Roll marketplace browse page with camera categories and featured equipment.',
        fit: 'cover',
        objectPosition: 'center'
      }
    },
    description:
      'A pre-launch camera rental marketplace that guides owners and renters through availability, identity verification, digital contracts, handoff confirmation, and PayMongo payment and deposit handling.',
    logo: '/project/rent-n-roll.jpg',
    technologies: ['Next.js', 'TypeScript', 'React', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'Zod', 'PayMongo'],
    completedAt: '2025-12',
    links: {
      liveUrl: 'https://rentnroll.store'
    },
    caseStudy: {
      summary:
        'A pre-launch camera rental marketplace built as a solo project. PayMongo events keep each booking up to date when a payment or deposit changes.',
      evidence: [
        {
          kind: 'live-product',
          linkLabel: 'Browse the marketplace',
          description:
            'See the public browse and listing pages, including equipment details, prices, deposits, and availability.'
        }
      ],
      roleScope: {
        role: 'Full-Stack Engineer',
        team: 'Solo project',
        status: 'Pre-launch',
        ownership: [
          'Built the listing, booking, identity verification, and digital contract flows, including how renters and owners confirm handoff and return.',
          'Added type checks to 24 database queries so mismatched fields could be caught during development.'
        ]
      },
      problem: {
        audience:
          'Camera owners listing equipment and renters looking for the right gear on specific dates.',
        challenge:
          'Both people need to know what gear is available, who has been verified, what has been signed and paid, and whether the equipment is ready for handoff or return.',
        stakes:
          'If the owner and renter see different information, one can show up for a handoff the other isn’t ready for.',
        constraints: [
          'The marketplace is still pre-launch, so the build proves feature coverage—not adoption or live rental volume.',
          'PayMongo confirms payment and deposit changes asynchronously through webhook events.',
          'The initial data layer contained 24 untyped database queries across a growing booking journey.'
        ]
      },
      solution: {
        summary:
          'Kept the required checks, payment status, and handoff in one booking so both sides could see what came next.',
        workflow: [
          'Owners publish equipment with photos, daily pricing, deposit details, and available dates.',
          'Renters choose available gear, complete the supported identity verification and contract steps, and request the booking.',
          'That booking carries PayMongo payment and deposit updates through handoff confirmation and return.'
        ]
      },
      learnings: {
        lessons: [
          'Each person needs enough information to prepare for the next handoff.'
        ],
        improvements: [
          'Before launch, walk owners and renters through a full rental, including payment failures and changes in plans.'
        ],
        unvalidated: [
          'Real rentals and live payments remain unverified.'
        ]
      },
      outcomeSummary: 'The pre-launch build covers the rental from browsing through return. Real rentals and live payments remain untested.',
      impact: [
        {
          kind: 'implementation',
          value: '24 queries',
          label: 'Database errors caught earlier',
          context:
            'Added type checks to 24 queries that previously lacked them.'
        },
        {
          kind: 'product',
          value: 'End-to-end booking',
          label: 'A complete rental flow',
          context:
            'The pre-launch build connects browsing, booking, payment, pickup, and return.'
        }
      ],
      decisions: [
        {
          title: 'Type the booking queries',
          constraint:
            'A change to a database field could leave the booking code expecting the old shape.',
          decision:
            'Moved the queries to typed Supabase RPC calls backed by generated types.',
          rationale:
            'The type checks flag errors in the database contract during development.',
          validation:
            'Migrated all 24 identified untyped database queries.'
        },
        {
          title: 'Let PayMongo confirm money movement',
          constraint:
            'Starting checkout doesn’t tell the app whether the payment went through.',
          decision:
            'Used PayMongo webhooks to update bookings when a payment or deposit changed.',
          rationale:
            'That way, both sides see a status backed by the provider’s confirmation.'
        }
      ],
      highlights: [
        'Integrated payment and deposit handling through PayMongo webhooks.',
        'Replaced 24 untyped database queries with typed Supabase RPC patterns and generated types.'
      ],
      visuals: [
        {
          kind: 'hero',
          src: '/project/rent-n-roll.jpg',
          alt:
            'Rent N Roll browse page showing DSLR, mirrorless, camcorder, and action-camera categories.',
          sourceLabel: 'Live product'
        },
        {
          kind: 'supporting',
          section: 'solution',
          src: '/project/rent-n-roll-listing.jpg',
          alt:
            'Rent N Roll equipment detail page with product photos, daily price, deposit amount, booking notice, and availability calendar.',
          caption:
            'A listing puts the daily rate and deposit next to the availability calendar.',
          sourceLabel: 'Live product'
        }
      ]
    }
  },
  {
    slug: 'health',
    title: 'HEALTH',
    category: 'Civic Health / Offline Mobile App',
    listing: {
      capabilities: ['Mobile App'],
      homepageRank: 2,
      thumbnail: {
        src: '/project/health-cover.png',
        alt: 'HEALTH cover with a person, location pin, and medical cross.',
        fit: 'contain',
        objectPosition: 'center'
      }
    },
    description:
      'A civic health mobile prototype for Naga City with symptom assessment, safety checks before Gemini, and offline care records. Built by a five-person semifinalist team.',
    logo: '/project/health.svg',
    technologies: ['TypeScript', 'React Native', 'Expo', 'Node.js', 'Prisma', 'PostgreSQL', 'SQLite', 'Gemini API'],
    completedAt: '2026-02',
    links: {
      githubUrl: 'https://github.com/jlescarlan11/health',
      announcementUrl: 'https://www.facebook.com/photo/?fbid=122119673397051230&set=pcb.122119673733051230'
    },
    caseStudy: {
      summary: projectStories.health.preview,
      evidence: [
        {
          kind: 'public-repository',
          linkLabel: 'View archived source',
          description:
            'The repository shows the symptom checks and which records the prototype stores offline.'
        },
        {
          kind: 'organizer-announcement',
          linkLabel: 'View semifinalist announcement',
          description: 'MyNaga App’s Facebook announcement lists Team CTRL+H and lists the team lead.'
        }
      ],
      roleScope: {
        role: 'Project and Technical Lead',
        team: 'Five-person hackathon team',
        status: 'Hackathon semi-finalist; repository archived',
        ownership: [
          'Led the team’s work on symptom assessment, nearby facility search, medication records, and YAKAP enrollment guidance.',
          'Designed the emergency checks that run before Gemini and decided which records the app could store offline.'
        ]
      },
      problem: {
        audience:
          'Naga City residents deciding whether symptoms call for emergency help, a nearby facility, or a lower-acuity next step.',
        challenge:
          'A resident in immediate danger needs emergency help. They may also need to look up a medication or facility when connectivity drops.',
        stakes:
          'Neither task should depend on whether an AI service or a network connection is available.',
        constraints: [
          'The product was built by a five-person team within a hackathon timeline.',
          'Offline support covers defined assessment, medication, and facility records—not every care scenario.',
          'Emergency and mental-health inputs must receive deterministic handling before any eligible request reaches Gemini.'
        ]
      },
      solution: {
        summary:
          'Separated the emergency path, the assisted symptom check, and the records someone might need offline.',
        workflow: [
          'Residents answer an immediate-danger and mental-health check before any AI request can run.',
          'Inputs that clear that check can receive Gemini-assisted triage and guidance toward local facilities.',
          'Supported assessments, medication records, and facility data stay in SQLite and use synchronization when connectivity returns.'
        ]
      },
      learnings: {
        lessons: [
          'An emergency response needs to be defined before choosing where AI can help.',
          'Users need to know which records they can open offline.'
        ],
        improvements: [
          'Ask clinicians and residents to review the guidance and try it under real conditions before using it in a care setting.'
        ],
        unvalidated: [
          'The team did not measure clinical effectiveness or resident adoption.'
        ]
      },
      outcomeSummary: 'The prototype checks for emergencies first and keeps selected health records available offline.',
      impact: [
        {
          kind: 'product',
          value: healthHackathonResult,
          label: 'Hackathon result',
          showInLead: true,
          context:
            `Team CTRL+H was a ${healthHackathonResult} at the 1st Naga City Mayoral Hackathon.`
        },
        {
          kind: 'product',
          value: 'Offline records',
          label: 'Care records available offline',
          context:
            'The prototype saved selected assessments, medication records, and facility details on the device.'
        }
      ],
      decisions: [
        {
          title: 'Route danger signals before calling Gemini',
          constraint:
            'Emergency and mental-health inputs needed a reliable response even if Gemini was unavailable.',
          decision:
            'Added deterministic checks before the Gemini call. A flagged response sends the resident to emergency or crisis guidance.',
          rationale:
            'The response for those inputs stays the same each time.'
        },
        {
          title: 'Keep a defined record set on the device',
          constraint:
            'The team had to choose which information was useful enough to keep on the device.',
          decision:
            'Used SQLite for selected assessments, medication records, and facility data, with synchronization when connectivity returns.',
          rationale:
            'That kept the supported records accessible during a network outage.'
        }
      ],
      highlights: [
        'Led Team CTRL+H, a five-person Health-track semifinalist team at the 1st Naga City Mayoral Hackathon.',
        'Gated emergency and mental-health inputs with deterministic checks before any Gemini request.',
        'Persisted assessments, medication records, and facility data locally, with synchronization when connectivity returns.'
      ],
      visuals: [
        {
          kind: 'hero',
          src: '/project/health-safety-check.png',
          alt:
            'HEALTH safety check warning residents to contact emergency services when someone is in immediate danger.',
          sourceLabel: 'Public repository'
        }
      ]
    }
  },
  {
    slug: 'camnook',
    title: 'CamNook',
    category: 'Camera Rental / Booking and Operations',
    listing: {
      capabilities: ['Web Development', 'Booking and Payments'],
      homepageRank: 1,
      thumbnail: {
        src: '/project/camnook-canon-eos-r50.jpg',
        alt: 'Canon EOS R50 camera with its kit lens and flip-out screen.',
        fit: 'cover',
        objectPosition: 'center'
      }
    },
    description:
      'Founded CamNook, a Canon EOS R50 camera rental service in Metro Cebu, and built its booking, receipt review, and deposit workflows.',
    logo: '',
    technologies: ['TypeScript', 'Next.js', 'Supabase', 'PostgreSQL', 'Resend'],
    completedAt: '2026-10',
    links: {
      liveUrl: 'https://camnook.shop'
    },
    caseStudy: {
      summary: projectStories.camnook.preview,
      evidence: [
        {
          kind: 'live-product',
          linkLabel: 'Visit CamNook'
        }
      ],
      roleScope: {
        role: 'Founder',
        status: 'Public site',
        ownership: [
          'Built the booking checklist so renters can sign rental agreements online, hold their dates, and upload downpayment receipts. The owner can review receipts, manage pickups and returns, and refund deposits.',
          'Added private messaging with photo attachments so renters and the owner can coordinate each rental.',
          'Used PostgreSQL transaction locks to prevent overlapping bookings and set up scheduled email reminders.'
        ]
      },
      problem: {
        audience: 'People renting a camera in Metro Cebu and the operator coordinating each rental.',
        challenge:
          'A single kit can only go out once on any given date. Renters need to know which dates are available, what they owe, and when to collect and return the kit.',
        stakes:
          'An overlapping reservation can leave a renter without a camera. Missing payment or return records can delay a deposit refund.',
        constraints: [
          'The calendar has to account for holds, bookings, and pickup and return hours.',
          'The operator reviews the downpayment receipt and approves the request before the booking is reserved.'
        ]
      },
      solution: {
        summary:
          'Built a booking checklist that guides renters from signing the rental agreement to a 50% downpayment and receipt review. The same rental record tracks the remaining rent and refundable security deposit at pickup, then the inspection and refund at return.',
        workflow: [
          'The renter checks available dates and signs the rental agreement online to start a hold.',
          'Once the hold starts, the renter pays a 50% downpayment and uploads the receipt by the deadline. The operator verifies payment and approves the reservation.',
          'At pickup, the renter shows ID and pays the remaining rent and a refundable security deposit. The operator inspects the kit at return and issues the deposit refund if everything is clear.'
        ]
      },
      learnings: {
        lessons: [
          'Separating the quote from the hold lets renters compare dates without blocking the kit for everyone else.'
        ],
        improvements: [
          'Test how easily renters can recover when a hold expires during payment.'
        ],
        unvalidated: [
          'Operator time savings remain unmeasured.'
        ]
      },
      outcomeSummary: 'The operator can handle bookings, payments, and returns in one place.',
      impact: [
        {
          kind: 'implementation',
          value: 'Time-limited holds',
          label: 'Protection against double-booking',
          context: 'PostgreSQL protects active holds and reservations, including when renters reschedule.'
        },
        {
          kind: 'product',
          value: 'One rental record',
          label: 'One record per rental',
          context: 'The operator can check verified payments, return inspections, and deposit refunds in one place.'
        }
      ],
      decisions: [
        {
          title: 'Reserve availability in PostgreSQL',
          constraint: 'Two people can request the same dates before either sees the other’s hold.',
          decision: 'Used transaction locks to check availability and write exclusive holds and reschedules.',
          rationale: 'The database can resolve competing requests against the latest rental state.'
        },
        {
          title: 'Verify funds before updating the ledger',
          constraint: 'An uploaded receipt still needs review.',
          decision: 'Separated private receipt uploads from verified ledger entries and recorded corrections and refunds explicitly.',
          rationale: 'The operator can trace how each verified payment was applied to rent or the security deposit.'
        }
      ],
      highlights: [
        'Built time-limited booking holds, receipt review, and pickup and return workflows.',
        'Added scheduled reminders and retryable email delivery through Resend.'
      ],
      visuals: [
        {
          kind: 'hero',
          src: '/project/camnook-canon-eos-r50.jpg',
          alt: 'Canon EOS R50 camera with its kit lens and flip-out screen.',
          sourceLabel: 'Live product'
        }
      ]
    }
  },
  {
    slug: 'regex2nfa',
    title: 'Regex2NFA',
    category: 'Computer Science Education / Interactive Visualization',
    listing: {
      capabilities: ['Web Development', 'Visualization'],
      thumbnail: {
        src: '/project/regex2nfa-workspace.jpg',
        alt:
          'Regex2NFA workspace showing a Thompson NFA graph and input simulation controls.',
        fit: 'contain',
        objectPosition: 'center'
      }
    },
    description:
      'An interactive automata workspace that converts regular expressions into Thompson NFAs, exposes epsilon transitions, and animates accepted or rejected input strings.',
    logo: '',
    technologies: ['Next.js', 'React', 'TypeScript', 'vis-network', 'Radix UI', 'Tailwind CSS'],
    completedAt: '2026-09',
    links: {
      liveUrl: 'https://regex2nfa.vercel.app',
      githubUrl: 'https://github.com/jlescarlan11/regex2nfa'
    },
    caseStudy: {
      summary:
        'Redesigned the workspace around the state machine graph so students could follow an input as it moved through the states. Kept the team’s existing parser and simulator.',
      evidence: [
        {
          kind: 'live-product',
          linkLabel: 'Try the simulator',
          description: 'Enter a(b|c)*d, then animate abd to see why it’s accepted.'
        },
        {
          kind: 'public-repository',
          linkLabel: 'View source',
          description: 'See the workspace code alongside the parser and simulation logic.'
        }
      ],
      roleScope: {
        role: 'Frontend Engineer and Product Designer',
        team: 'Four-person class project',
        status: 'Live',
        ownership: [
          'Designed and built the layout around the graph, with an expression drawer and simulation controls.',
          'Kept Thompson construction, epsilon closure, graph manipulation, PNG export, and shareable expression URLs working through the redesign.'
        ]
      },
      problem: {
        audience:
          'Students learning how regular expressions become nondeterministic finite automata and how those machines process strings.',
        challenge:
          'Students learning regular expressions need to see the state structure, which transitions consume input, and which states are active.',
        stakes:
          'A correct answer on its own doesn’t help with building intuition for why a string matches.',
        constraints: [
          'The graph must remain readable and interactive across desktop and mobile layouts.',
          'Start, accept, active, epsilon, and symbol transitions need distinct non-color cues.',
          'The redesign must retain the existing parser and simulator behavior rather than replacing it with a visual mock.'
        ]
      },
      solution: {
        summary:
          'Kept the expression at the top of the screen and gave the graph the rest of the space.',
        workflow: [
          'Choose an example or enter a custom regular expression from the expression drawer, then generate its Thompson NFA.',
          'Pan the full-canvas graph, distinguish start and accept rings, follow dashed epsilon edges, and recenter or export the result.',
          'Enter a test string and animate the input tape while active states progress to an accepted or rejected result.'
        ]
      },
      learnings: {
        lessons: [
          'Students need to see the graph and the current state together, even when using the controls.',
          'Rings, dashes, and labels distinguish state and transition types without relying on color.'
        ],
        improvements: [
          'Construction playback could show students what each operator adds to the graph.'
        ],
        unvalidated: [
          'The redesign has yet to be tested in a classroom study.'
        ]
      },
      outcomeSummary: 'Students can edit an expression, run an example, and follow what happens on the graph in the same workspace.',
      impact: [
        {
          kind: 'product',
          value: 'Full canvas',
          label: 'More room for the graph',
          context:
            'Students can edit expressions and run simulations while keeping the graph in view.'
        },
        {
          kind: 'implementation',
          value: '4 routes',
          label: 'Guidance alongside the workspace',
          context:
            'The redesign spans four routes, including a full-screen graph, a guide, and a redirect from the old About page.'
        }
      ],
      decisions: [
        {
          title: 'Give the graph the full window',
          constraint:
            'Side panels and toolbars left too little room for the graph, especially on small screens.',
          decision:
            'Moved the tools into floating controls and drawers.',
          rationale:
            'That made more room to follow long paths and branching transitions.',
          tradeoff:
            'Editing the expression takes an extra click to open its drawer.'
        },
        {
          title: 'Make it easy to run a string',
          constraint:
            'The playback controls made the first run harder to start.',
          decision:
            'Placed the Animate button beside the input and kept the speed control close by.',
          rationale:
            'Students can follow each character in the input while the graph shows which states are active.'
        }
      ],
      highlights: [
        'Converts custom and preset regular expressions into manipulable Thompson NFAs with visible epsilon transitions.',
        'Animates input processing through active states and communicates accepted or rejected completion in a compact live tape.',
        'Uses a responsive full-canvas interface with progressive-disclosure drawers, recentering, PNG export, and a unified field guide.'
      ],
      visuals: [
        {
          kind: 'hero',
          src: '/project/regex2nfa-workspace.jpg',
          alt:
            'Regex2NFA workspace showing a Thompson NFA graph, centered expression, floating utilities, and input simulation dock.',
          caption:
            'Dashed edges mark transitions that don’t consume an input character.',
          sourceLabel: 'Live product'
        }
      ]
    }
  },
  {
    slug: 'job-pipeline',
    title: 'Job Pipeline',
    category: 'AI-Assisted Job Search Automation',
    listing: {
      capabilities: ['Automation', 'AI Workflow'],
      thumbnail: {
        src: '/project/job-pipeline-workflows.png',
        alt:
          'Job Pipeline repository table listing seven scheduled automation workflows and their responsibilities.',
        fit: 'cover',
        objectPosition: 'center'
      }
    },
    description:
      'Seven n8n workflows that find and rank OnlineJobs.ph listings, prepare grounded application drafts with Groq, send Slack alerts, and leave review and submission manual.',
    logo: '',
    technologies: ['n8n', 'Node.js', 'JavaScript', 'Groq API', 'Google Sheets API', 'Google Apps Script', 'Slack Webhooks'],
    completedAt: '2026-07',
    links: {
      githubUrl: 'https://github.com/jlescarlan11/Job-Pipeline'
    },
    caseStudy: {
      summary:
        'Built and tested this n8n job search pipeline locally. It recognizes duplicate listings across overlapping runs and keeps drafts available for manual review.',
      evidence: [
        {
          kind: 'public-repository',
          linkLabel: 'View workflows and tests',
          description: 'The repository includes n8n exports and tests. Live integrations are disabled by default.'
        }
      ],
      roleScope: {
        role: 'Workflow Automation Engineer',
        team: 'Solo project',
        status: 'Validated; disabled by default',
        ownership: [
          'Split the work into seven n8n workflows, from finding roles and sending Slack alerts to archiving outcomes and producing recommendations.',
          'Defined an 89-field job record and wrote a migration that could add fields to the Google Sheet without replacing existing rows.',
          'Tested duplicate listings, expired claims, and overlapping reviews.'
        ]
      },
      problem: {
        audience:
          'A job candidate reviewing OnlineJobs.ph at scale who still wants to judge fit and submit every application personally.',
        challenge:
          'Before applying, a candidate has to find new roles, keep removing duplicates, and work out which jobs fit their experience.',
        stakes:
          'A retry can surface the same role twice, and a draft can claim unsupported experience. The candidate needs final judgment on what goes out.',
        constraints: [
          'The seven n8n workflows run independently and must handle retries, moved rows, unfinished work, and older records.',
          'Drafts and scoring must stay grounded in one versioned candidate profile and policy set.',
          'Live OnlineJobs.ph, Google Sheets, Groq, Slack, and n8n actions are disabled by default while deterministic checks run.'
        ]
      },
      solution: {
        summary:
          'Set up a queue for OnlineJobs.ph listings, with fit scores and a draft for the candidate to check.',
        workflow: [
          'Twenty-two evidence-linked searches find listings and compare them with active and archived history using a canonical job identity.',
          'Qualification and opportunity scores prioritize roles before Groq prepares experience-grounded application material and Slack alerts.',
          'The candidate performs manual review, submits outside the automation, records outcomes, and receives deduplicated analytics and recommendations.'
        ]
      },
      learnings: {
        lessons: [
          'Shared rules let the candidate profile change in one place across workflows.',
          'Spreadsheet row numbers are temporary because someone can move a row while a run is still processing it.'
        ],
        improvements: [
          'Verify each external service before turning on scheduled runs.'
        ],
        unvalidated: [
          'Performance with live services and the effect on application outcomes remain unmeasured.'
        ]
      },
      outcomeSummary: 'The workflow gathers listings and prepares drafts for manual review and submission. It was tested in simulation with live services turned off.',
      impact: [
        {
          kind: 'product',
          value: '7 workflows',
          label: 'Steps can run independently',
          context:
            'Seven workflows have separate schedules, from discovery through archiving.'
        },
        {
          kind: 'product',
          value: '22 queries',
          label: 'Search choices are documented',
          context:
            'The catalog explains why each of its 22 queries was included.'
        },
        {
          kind: 'implementation',
          value: '147 tests',
          label: 'Full run tested in simulation',
          context:
            'Ran 147 deterministic tests with live integrations disabled, including a simulation from discovery through archiving.'
        },
        {
          kind: 'product',
          value: 'Manual-only',
          label: 'The candidate stays in control',
          context:
            'The candidate must review and submit every application.'
        }
      ],
      decisions: [
        {
          title: 'Generate seven automations from one policy',
          constraint:
            'Editing the workflow exports by hand could leave the candidate profile or ranking rules out of sync.',
          decision:
            'Generated the workflow exports and Sheet setup from versioned configuration.',
          rationale:
            'Rule changes can be reviewed before they reach the exports.',
          validation:
            'The validation command checks that the exported files still match the checked-in rules.'
        },
        {
          title: 'Give every listing one durable identity',
          constraint:
            'Two scheduled runs can see the same job, or a retry can finish after a reviewer has changed its status.',
          decision:
            'Gave each listing one ID across active and archived rows. Claims and state checks keep overlapping runs from reprocessing the same job or overwriting a newer decision.',
          rationale:
            'An archive step confirms the new row before removing the original.',
          validation:
            'Tests cover duplicate listings, stale claims, and overlapping reviews, plus moved rows and partial archive writes.'
        },
        {
          title: 'Automate preparation, never submission',
          constraint:
            'A generated draft can sound right even when it misstates the candidate’s experience.',
          decision:
            'Gave Groq the versioned candidate profile as a source for drafts and left review and submission to the candidate.',
          rationale:
            'Past outcomes inform the analytics and recommendations for future reviews.',
          tradeoff:
            'The pipeline never applies for a job.'
        }
      ],
      highlights: [
        'Separates discovery, drafting, Slack alerts, manual review, archival, analytics, and recommendations across seven n8n workflows.',
        'Runs 22 evidence-linked searches, dual-score evaluation, instruction-aware application packs, and canonical cross-sheet reconciliation.',
        'Generates grounded application material while the candidate reviews, submits, and records every outcome manually; it never applies for a job.'
      ],
      visuals: [
        {
          kind: 'hero',
          src: '/project/job-pipeline-workflows.png',
          alt:
            'Job Pipeline repository table listing seven workflow exports with their schedules and responsibilities.',
          sourceLabel: 'Public repository'
        }
      ]
    }
  },
  {
    slug: 'pacu',
    title: 'PACU',
    category: 'Pharmacy Education / Web Platform',
    listing: {
      capabilities: ['WordPress', 'Airtable', 'Web Development'],
      homepageRank: 3,
      thumbnail: {
        src: '/project/pacu-logo.png',
        alt:
          'Orange PACU wordmark for Pharmacy and Acute Care University.',
        fit: 'contain',
        objectPosition: 'center'
      }
    },
    description:
      'Contract work on a pharmacy learning platform, including learning-progress fixes, certificate achievement records, and development-to-production content promotion.',
    logo: '/project/pacu-logo.png',
    technologies: ['WordPress', 'Airtable', 'React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    completedAt: '2026-08',
    client: 'Pharmacy & Acute Care University',
    links: {
      liveUrl: 'https://pharmacyacute.com'
    },
    caseStudy: {
      summary: projectStories.pacu.preview,
      evidence: [
        {
          kind: 'live-product',
          linkLabel: 'Public PACU site',
          description:
            'You can browse courses, board prep, and clinical resources. Progress and certificate records are behind sign-in, and content releases use an internal tool.'
        }
      ],
      roleScope: {
        role: 'Software Engineer (Contract)',
        team: 'PACU product team',
        status: 'Live client platform; contract completed',
        duration: 'February–August 2026',
        ownership: [
          'Worked with the PACU team on study tools, subscription access, and the WordPress and Airtable workflows they used to manage the site.',
          'Prevented duplicate certificate records and verified the changes with 51 tests, including access checks.'
        ]
      },
      problem: {
        audience:
          'Pharmacy professionals who need one place to discover courses, stay current with clinical literature, and prepare for board certification.',
        challenge:
          'Course progress could go past 100%, and learners could miss required readings or see the wrong status in FastTrack.',
        stakes:
          'That made it hard to tell what they still needed to finish.',
        constraints: [
          'The live platform needed targeted improvements without interrupting active learning and administrative workflows.',
          'WordPress, Airtable, custom application code, APIs, and PostgreSQL each owned a different part of the experience.',
          'Subscription access and personalized study state had to remain consistent across learner and administrator surfaces.'
        ]
      },
      solution: {
        summary:
          'Traced where the platform counted a reading or activity as complete.',
        workflow: [
          'Publish course, board-prep, literature, pricing, and resource information through the public WordPress experience.',
          'Support content and operational records in Airtable where the team needs fast, structured updates.',
          'Use custom React and TypeScript interfaces with Node.js APIs and PostgreSQL for personalized study programs, eBook reading, review reminders, subscription entitlements, and admin workflows.',
          'Trace production issues across the relevant layer, apply a targeted fix, verify it with tests, and support the rollout.'
        ]
      },
      learnings: {
        lessons: [
          'Planning for retries and failed writes early helps prevent duplicate or incomplete records.'
        ],
        improvements: [
          'Add a test that follows a required reading from completion to the learner’s progress screen.'
        ],
        unvalidated: [
          'Measuring the effect on course completion would take a follow-up with learner data.'
        ]
      },
      outcomeSummary: 'Repeated backend checks now share one rule, and the team can undo content updates.',
      impact: [
        {
          kind: 'implementation',
          value: '5 code paths',
          label: 'One rule for course completion',
          context: 'Five code paths now use the same backend check.'
        },
        {
          kind: 'implementation',
          value: '51 passing tests',
          label: 'Certificate changes verified',
          context: '51 tests passed, including checks on who can access certificate records.'
        },
        {
          kind: 'product',
          value: 'Release rollback',
          label: 'Course updates can be undone',
          context: 'The team can restore the previous version from a saved snapshot.'
        }
      ],
      decisions: [
        {
          title: 'Keep one record per certificate achievement',
          constraint: 'A request to save an achievement could be sent more than once.',
          decision: 'Made the write safe to retry, added a database rule to prevent duplicate records, and supported filling in past achievements.',
          rationale: 'The rule also applies if two requests arrive at the same time.',
          validation: '51 tests passed, including checks on who can access certificate records.'
        },
        {
          title: 'Keep content linked through a release',
          constraint: 'Content had to move from development to production with its IDs and relationships intact.',
          decision: 'Built a release tool that checks for missing content, saves a snapshot, and verifies the records after writing them.',
          rationale: 'The tool writes the changes together, so a failed write won’t leave half a release in production.'
        }
      ],
      highlights: [
        'Unified learning-progress completion checks across five code paths and implemented certificate achievement records validated with 51 passing tests.',
        'Built and maintained WordPress pages, Airtable-supported operations, and custom React, TypeScript, Node.js, and PostgreSQL features.',
        'Delivered personalized study programs, eBook and reader access, review reminders, subscription entitlements, and admin workflows.',
        'Diagnosed production issues across interfaces, APIs, database schemas, content assets, and access rules, then supported tested rollouts.'
      ],
      visuals: [
        {
          kind: 'hero',
          src: '/project/pacu-logo.png',
          alt:
            'Orange PACU wordmark for Pharmacy & Acute Care University with a medical caduceus integrated into the letter U.',
          sourceLabel: 'Live product'
        }
      ]
    }
  }
];
