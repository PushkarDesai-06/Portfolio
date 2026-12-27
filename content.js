export default {
  name: 'Pushkar Desai',
  fullName: 'Pushkar Jitendra Desai',
  initials: 'pd',
  repoStatsPlacement: 'art',
  role: 'Systems, software & a feel for design',
  headline: 'Backend · Linux · Web · Design',
  intro: 'I’m a CS student in Bengaluru. I build backend systems, developer tools and things I wish existed on Linux.',
  location: 'Bengaluru, India',
  email: 'pushkarjdesai@gmail.com',
  socials: [
    { label: 'X', handle: '@trulypushkar', url: 'https://x.com/trulypushkar', icon: 'x' },
    { label: 'LinkedIn', handle: '/in/pushkarjdesai', url: 'https://linkedin.com/in/pushkarjdesai/', icon: 'linkedin' },
    { label: 'GitHub', handle: 'PushkarDesai-06', url: 'https://github.com/PushkarDesai-06', icon: 'github' }
  ],
  about: [
    'I’m studying computer science at Scaler School of Technology and BITS Pilani, graduating in 2028. Systems and developer tools are where I’m most at home, but I also enjoy the visual side of making software.',
    'When my keyboard had no Linux RGB support, I built a controller for it. When I wanted to understand HTTP, I implemented it over TCP sockets. I learn best by taking a problem apart and building something that works.',
    'I also taught as a MERN Stack teaching assistant at Scaler, reviewing unfamiliar codebases, conducting vivas, and helping students debug their implementations.'
  ],
  aboutStickers: [
    [['developer tools', 'tools']],
    [['keyboard', 'kreo'], ['TCP sockets', 'http']],
    [['helping students', 'learnpath']]
  ],
  education: [
    { name: 'Scaler School of Technology', detail: 'Undergraduate Program in Computer Science', dates: '2024 – present', result: '9.34 CGR' },
    { name: 'BITS Pilani', detail: 'B.Sc. (Hons.) Computer Science', dates: '2024 – present', result: '8.36 CGPA' }
  ],
  experience: {
    title: 'Teaching Assistant, MERN Stack',
    organization: 'Scaler School of Technology',
    dates: 'Sep – Oct 2026',
    description: 'Reviewed student code, conducted assignment vivas, and resolved implementation doubts across MongoDB, Express, React, and Node.js.'
  },
  highlights: [
    { title: 'Winner, Hack with Vercel', description: 'Implemented fall detection on an ESP32-S3 watch and worked on the internet-connected emergency-alert pipeline.' },
    { title: 'National Semi-Finalist, Flipkart GRiD 8.0', description: 'July 2026' },
    { title: 'Dean’s List', description: 'Year 1 and Year 2, Scaler School of Technology' }
  ],
  stack: [
    { label: 'Languages', items: ['Java', 'Python', 'C++', 'TypeScript', 'SQL'] },
    { label: 'Backend', items: ['Spring Boot', 'FastAPI', 'Node.js', 'PostgreSQL', 'Redis'] },
    { label: 'Interfaces & tools', items: ['React', 'Next.js', 'Linux', 'Docker', 'Playwright'] }
  ],
  openSource: [
    {
      repoTitle: 'caelestia-dots/shell', about: 'A fluid, morphing shell for the Linux desktop', url: 'https://github.com/caelestia-dots/shell',
      repo: { slug: 'caelestia-dots/shell', stars: 13728, forks: 1051 },
      pulls: [
        { repo: 'caelestia-dots/shell', number: 2389, state: 'merged', title: 'Kept the utilities panel on screen when the sidebar is turned off' }
      ]
    },
    {
      repoTitle: 'vicinaehq/vicinae', about: 'A native, fast, extensible desktop launcher', url: 'https://github.com/vicinaehq/vicinae',
      repo: { slug: 'vicinaehq/vicinae', stars: 10891, forks: 378 },
      pulls: [
        { repo: 'vicinaehq/vicinae', number: 2270, state: 'merged', title: 'Stopped disabled extensions from keeping their global shortcuts bound' }
      ]
    },
    {
      repoTitle: 'Crown-OS', about: 'A Linux desktop built for smooth UI, from the compositor up', url: 'https://github.com/Crown-OS',
      pulls: [
        { repo: 'Crown-OS/crownpositor', number: 15, state: 'merged', title: 'Drew minimized windows in the SpaceControl overview' },
        { repo: 'Crown-OS/crownui', number: 9, state: 'merged', title: 'Added path bar, inline completion and pick-first search options to the widget kit' },
        { repo: 'Crown-OS/crownos-website', number: 2, state: 'merged', title: 'Built the intro loader, 3D laptop hero and responsive layout' },
        { repo: 'Crown-OS/crownos-files', number: 9, state: 'open', title: 'Moved the path above the files and made it editable in place' },
        { repo: 'Crown-OS/crownbar', number: 10, state: 'open', title: 'Kept bar panels and the notification center from overlapping' }
      ]
    }
  ],
  projects: [
    {
      id: 'kreo-linux', name: 'Kreo Hive 65', description: 'I traced USB traffic to control per-key RGB lighting on Linux.', type: 'Systems / open source', sticker: 'kreo', featured: true,
      diagram: { title: 'From command to key', steps: [['Linux CLI', 'Set colours and effects'], ['USB HID', 'Send device reports'], ['Kreo Hive 65', 'Apply per-key lighting']] },
      tags: ['Python', 'Linux', 'USB / HID', 'Reverse engineering'], status: 'Sole author · open source',
      summary: 'A Linux CLI for per-key RGB, gradients, colour sweeps, and audio-reactive lighting on the Kreo Hive 65. Built without pip dependencies, with a udev rule scoped to the keyboard.',
      problem: 'The Kreo Hive 65 had no Linux lighting support. The task was to understand its HID reports well enough to control it from Linux.',
      approach: 'Built on an existing SignalRGB plugin for the Portronics Hydra 10, which uses the same SinoWealth MCU. Verified the HID report descriptors with usbmon packet sniffing, then implemented the Linux control path.',
      decision: 'Reuse the same-MCU protocol work and verify the device behaviour directly. Keep installation small, with per-key addressing and PipeWire/PulseAudio reactive modes.',
      repo: { slug: 'PushkarDesai-06/Kreo-Hive65-Rgb-Linux', stars: 40, forks: 4 },
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/Kreo-Hive65-Rgb-Linux', language: 'Python' }]
    },
    {
      id: 'typeahead', name: 'TypeaheadHLD', description: 'Search autocomplete across three Redis shards.', type: 'Backend / distributed systems', sticker: 'typeahead', featured: true,
      diagram: { title: 'A prefix lookup', steps: [['Hash ring', 'Route the prefix'], ['Redis shard', 'Read cached top results'], ['Postgres', 'Load durable results on a cache miss']] },
      tags: ['TypeScript', 'Bun', 'PostgreSQL', 'Redis', 'Consistent hashing'], status: 'Sole author · systems project',
      summary: 'Postgres stores durable query counts. Three Redis shards cache each prefix’s top-K results behind a MurmurHash3 consistent-hash ring with 150 virtual nodes. Cache misses fall back to Postgres and rewarm.',
      problem: 'Build a low-latency autocomplete path while keeping writes efficient and distributing hot data more evenly across cache shards.',
      approach: 'Batched the write path, benchmarked through the load balancer, fixed concurrent-flush deadlocks with a global lock order, and replaced FNV-1a with MurmurHash3 to improve shard balance.',
      decision: 'Keep durable counts in Postgres and cache ranked prefixes in Redis. The load balancer still has no load shedding, a known limit under overload.',
      benchmark: {
        results: ['10,000 requests/s', 'p95 0.74 ms', 'p99 1.85 ms'],
        method: 'I measured sustained throughput and latency through the load balancer on a single i7-13620H machine. An open-loop generator sent a 70/20/10 mix of prefixes, typos and novel strings. The figures are the median of three runs on 2 Nov 2026.'
      },
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/TypeaheadHLD', language: 'TypeScript' }]
    },
    {
      id: 'learnpath', name: 'LearnPath', description: 'A learning platform that reorders lessons as you master each topic.', type: 'Full-stack / adaptive learning', sticker: 'learnpath', featured: true,
      diagram: { title: 'How the path adapts', steps: [['Diagnostic', 'Assess current understanding'], ['Mastery model', 'Track topics to practise'], ['Learning path', 'Reorder what comes next']] },
      tags: ['Next.js', 'TypeScript', 'MongoDB', 'REST APIs', 'JWT'], status: 'Sole author · end-to-end product',
      summary: 'An adaptive learning platform built end to end, with diagnostic assessments, a mastery model, a Socratic tutor, and deterministically reordered learning paths.',
      problem: 'A fixed course order does not reflect what a learner already understands or where they need more practice.',
      approach: 'Connected a Next.js client and MongoDB data layer through REST APIs, added bcrypt/JWT session authentication and a background worker, and used diagnostic results to feed the mastery model.',
      decision: 'Use the mastery model to reorder the path deterministically, with a Socratic tutor to support learning along the way.',
      links: [{ label: 'Open LearnPath', url: 'https://learnpathxyz.vercel.app', logo: 'learnpathMark' }]
    },
    {
      id: 'http-server', name: 'HTTP, from TCP up', description: 'An HTTP/1.1 server using the standard library', type: 'Networking / concurrency', sticker: 'http',
      diagram: { title: 'The life of a request', steps: [['TCP socket', 'Accept a connection'], ['Worker pool', 'Parse the HTTP request'], ['HTTP/1.1', 'Frame and stream the response']] },
      tags: ['Python', 'TCP sockets', 'ThreadPoolExecutor', 'HTTP/1.1'], status: 'Sole author · systems fundamentals',
      summary: 'An HTTP/1.1 server implemented directly on TCP sockets, with a worker pool, persistent connections, a 30-second idle timeout, streamed binary responses, host-header validation, and selected 4xx/5xx responses.',
      problem: 'Understand what a web framework normally hides: connections, request parsing, concurrency, and response framing.',
      approach: 'Used the Python standard library and ThreadPoolExecutor. Streamed binary responses with Content-Length, and added lexical path-traversal checks and host-header validation.',
      decision: 'Keep the implementation small enough to understand. It does not implement chunked transfer encoding, split-read request handling, or pipelining; lexical containment also does not prevent symlink escape.',
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/Multithreaded-HTTP-Server', language: 'Python' }]
    },
    {
      id: 'traffic-openenv', name: 'Traffic-OpenEnv', description: 'An evaluation environment for agents', type: 'Agent evaluation / co-built', sticker: 'traffic',
      diagram: { title: 'An evaluation step', steps: [['Typed action', 'Send through the runner'], ['Environment', 'Step the TrafficEnv session'], ['Reward', 'Give feedback and retain the raw score']] },
      tags: ['OpenEnv', 'Agent evaluation', 'Typed actions', 'Reward design'], status: 'Co-built with Shaikh Suja Rahaman',
      summary: 'An agent evaluation environment co-built with Shaikh Suja Rahaman. My work focused on the evaluation runner and reward/score design.',
      problem: 'Keep agent feedback useful without losing the raw reward information needed by the episode-level scoring formula.',
      approach: 'Moved the runner from stateless HTTP calls to a real TrafficEnv(base_url).sync() session with typed actions. Worked on per-step reward normalization while retaining raw rewards for episode scoring.',
      decision: 'Separate the feedback scale from the episode score. The normalized reward design was later moved to an open interval after review.',
      links: [{ label: 'View on GitHub', url: 'https://github.com/Shaikh-Suja-Rahaman/Traffic-OpenEnv', language: 'Python' }]
    },
    {
      id: 'portfolio', name: 'This portfolio', description: 'The site you’re on, and why it has a portal in it', type: 'Frontend / interaction design', sticker: 'portfolio',
      tags: ['Next.js', 'React', 'JavaScript', 'Canvas', 'SVG', 'CSS 3D'],
      letter: {
        title: 'I had a lot of fun making this one.',
        paragraphs: [
          'I filled it with things I like. The keyboard further down comes apart into keycaps, switches and a circuit board, because taking things apart is how I learn. The footer has a Nether portal you have to light yourself, because I had a crazy idea and wanted to see if a web page could hold it. The cats don’t have a reason. They’re just cats. 😼',
          'A lot of the work went into parts you might not notice, like how long this panel takes to open, or how the little card on my commit graph slides from one day to the next. I kept changing them until they felt right to me.',
          'If you came for the projects, they’re all on this list. If you have a minute, go light the portal.'
        ],
        link: { text: 'go light the portal', url: '#site-footer' },
        signature: '~Pushkar :)'
      },
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/Portfolio', language: 'JavaScript' }]
    },
    {
      id: 'browser-agent', name: 'Website Automation Agent', description: 'Natural-language tasks, real browser actions', type: 'AI tooling / browser automation', sticker: 'browser-agent',
      diagram: { title: 'From instruction to action', steps: [['Instruction', 'Take the task and conversation'], ['Model tools', 'Choose the next browser action'], ['Playwright', 'Carry it out in the browser']] },
      tags: ['Playwright', 'OpenAI Agents SDK', 'Tool calling', 'Llama 3.1', 'Qwen'], status: 'Personal project · source not public',
      summary: 'An AI browser agent that executes multi-step web tasks from natural language, using Playwright and the OpenAI Agents SDK with NVIDIA-hosted Llama 3.1 and Qwen.',
      problem: 'Translate a conversational instruction into a sequence of actions in a real browser.',
      approach: 'Combined browser tools, model tool calling, and conversational memory to carry out multi-step tasks.',
      decision: 'Give the agent explicit browser tools and conversational context. The source is not currently public.',
      links: []
    }
  ]
};
