export default {
  name: 'Pushkar Desai',
  fullName: 'Pushkar Jitendra Desai',
  initials: 'pd',
  repoStatsPlacement: 'art',
  role: 'Systems, software & a feel for design',
  headline: 'Backend · Linux · Web · Design',
  intro: 'I study computer science in Bengaluru. I build backend systems and Linux tools, like the one that syncs my keyboard lights to music.',
  introLink: 'my keyboard lights',
  location: 'Bengaluru, India',
  email: 'pushkarjdesai@gmail.com',
  socials: [
    { label: 'X', handle: '@trulypushkar', url: 'https://x.com/trulypushkar', icon: 'x' },
    { label: 'LinkedIn', handle: '/in/pushkarjdesai', url: 'https://linkedin.com/in/pushkarjdesai/', icon: 'linkedin' },
    { label: 'GitHub', handle: 'PushkarDesai-06', url: 'https://github.com/PushkarDesai-06', icon: 'github' }
  ],
  about: [
    'With my keyboard, I wanted to know which bytes made a key light up. With HTTP, I had the opposite question. What arrives at a server before a framework turns it into a request?',
    'So I wrote a server on top of TCP sockets. There’s a particular satisfaction in seeing an image load in a browser when you’ve just figured out how to send it, byte by byte.',
    'I study computer science at Scaler School of Technology and BITS Pilani, graduating in 2028. As a teaching assistant at Scaler, I got to take things apart with other people. Debugging a student’s project starts with understanding what they wanted it to do.'
  ],
  aboutStickers: [
    [['keyboard', 'kreo']],
    [['TCP sockets', 'http']],
    [['teaching assistant', 'learnpath']]
  ],
  education: [
    { name: 'Scaler School of Technology', detail: 'Undergraduate Program in Computer Science', dates: '2024 – present', result: '9.34 CGR' },
    { name: 'BITS Pilani', detail: 'B.Sc. (Hons.) Computer Science', dates: '2024 – present', result: '8.36 CGPA' }
  ],
  experience: {
    title: 'Teaching Assistant, MERN Stack',
    organization: 'Scaler School of Technology',
    dates: 'Sep – Oct 2026',
    description: 'I reviewed code, led assignment vivas and helped students trace bugs across React, Node.js, Express and MongoDB.'
  },
  highlights: [
    { title: 'Winner, Hack with Vercel', description: 'I built fall detection for an ESP32-S3 watch and helped connect it to an emergency alert system.' },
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
      repoTitle: 'caelestia-dots/shell',
      preview: 'Kept the utilities panel on screen when the sidebar is hidden.',
      about: 'A desktop shell for Linux', url: 'https://github.com/caelestia-dots/shell',
      repo: { slug: 'caelestia-dots/shell', stars: 13728, forks: 1051 },
      pulls: [
        { repo: 'caelestia-dots/shell', number: 2389, state: 'merged', title: 'Kept the utilities panel on screen when the sidebar is turned off' }
      ]
    },
    {
      repoTitle: 'vicinaehq/vicinae',
      preview: 'Made disabled extensions release their keyboard shortcuts.',
      about: 'A desktop launcher with support for extensions', url: 'https://github.com/vicinaehq/vicinae',
      repo: { slug: 'vicinaehq/vicinae', stars: 10891, forks: 378 },
      pulls: [
        { repo: 'vicinaehq/vicinae', number: 2270, state: 'merged', title: 'Stopped disabled extensions from keeping their global shortcuts bound' }
      ]
    },
    {
      repoTitle: 'Crown-OS',
      preview: 'Worked on window previews, file navigation and the desktop UI.',
      about: 'A Linux desktop with its own compositor and UI toolkit', url: 'https://github.com/Crown-OS',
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
      id: 'kreo-linux', name: 'Kreo Hive 65', description: 'My keyboard had no RGB controls on Linux. I traced the USB traffic and wrote my own.', type: 'Systems / open source', sticker: 'kreo', featured: true,
      diagram: { title: 'From command to key', steps: [['Linux CLI', 'Set colours and effects'], ['USB HID', 'Send device reports'], ['Kreo Hive 65', 'Apply per-key lighting']] },
      tags: ['Python', 'Linux', 'USB / HID', 'Reverse engineering'], status: 'Sole author · open source',
      summary: 'I built a command-line tool for the Kreo Hive 65. It sets individual colours, runs gradients and sweeps, and reacts to audio from PipeWire or PulseAudio.',
      problem: 'What does the computer actually send over USB to change the colour of one key?',
      approach: 'The Portronics Hydra 10 uses the same SinoWealth chip. I started with its SignalRGB plugin, then captured USB traffic with usbmon to check the HID reports against my own keyboard.',
      decision: 'I kept the tool specific to the Hive 65. That let me scope the udev rule to this keyboard and ship a Python CLI with no pip dependencies.',
      repo: { slug: 'PushkarDesai-06/Kreo-Hive65-Rgb-Linux', stars: 40, forks: 4 },
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/Kreo-Hive65-Rgb-Linux', language: 'Python' }]
    },
    {
      id: 'typeahead', name: 'TypeaheadHLD', description: 'Autocomplete that looks up suggestions across three Redis shards.', type: 'Backend / distributed systems', sticker: 'typeahead', featured: true,
      diagram: { title: 'A prefix lookup', steps: [['Hash ring', 'Route the prefix'], ['Redis shard', 'Read cached top results'], ['Postgres', 'Load durable results on a cache miss']] },
      tags: ['TypeScript', 'Bun', 'PostgreSQL', 'Redis', 'Consistent hashing'], status: 'Sole author · systems project',
      summary: 'Every keystroke changes the search. I built a service that ranks suggestions for each prefix and keeps the most popular results in Redis. Postgres holds the query counts.',
      problem: 'Can I keep suggestions fast while new searches are changing the rankings?',
      approach: 'I batched writes and tested through the load balancer. Concurrent batches deadlocked, so I made them take locks in the same order. Switching from FNV-1a to MurmurHash3 spread the prefixes more evenly.',
      decision: 'I used a consistent hash ring with 150 virtual nodes. A cache miss costs a trip to Postgres but also refills Redis for the next lookup. The load balancer still can’t shed excess traffic.',
      benchmark: {
        results: ['10,000 requests/s', 'p95 0.74 ms', 'p99 1.85 ms'],
        method: 'I measured sustained throughput and latency through the load balancer on a single i7-13620H machine. An open-loop generator sent a 70/20/10 mix of prefixes, typos and novel strings. The figures are the median of three runs on 2 Nov 2026.'
      },
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/TypeaheadHLD', language: 'TypeScript' }]
    },
    {
      id: 'learnpath', name: 'LearnPath', description: 'A course that changes the order of your lessons as you learn.', type: 'Full-stack / adaptive learning', sticker: 'learnpath', featured: true,
      diagram: { title: 'How the path adapts', steps: [['Diagnostic', 'Assess current understanding'], ['Mastery model', 'Track topics to practise'], ['Learning path', 'Reorder what comes next']] },
      tags: ['Next.js', 'TypeScript', 'MongoDB', 'REST APIs', 'JWT'], status: 'Sole author · end-to-end product',
      summary: 'LearnPath starts with a diagnostic. It tracks what you know, moves the topics that need practice up the list and offers a tutor that asks questions as you work.',
      problem: 'Why should two people who know different things start a course with the same lesson?',
      approach: 'I connected a Next.js client to MongoDB through REST APIs. I added a background worker, used bcrypt for passwords and JWTs for sessions, and fed the diagnostic results into the mastery model.',
      decision: 'The tutor can ask open-ended questions, but the model follows fixed rules to pick the next topic. The same mastery scores always produce the same order.',
      links: [{ label: 'Open LearnPath', url: 'https://learnpathxyz.vercel.app', logo: 'learnpathMark' }]
    },
    {
      id: 'http-server', name: 'HTTP, from TCP up', description: 'A Python HTTP/1.1 server built directly on TCP sockets.', type: 'Networking / concurrency', sticker: 'http',
      diagram: { title: 'The life of a request', steps: [['TCP socket', 'Accept a connection'], ['Worker pool', 'Parse the HTTP request'], ['HTTP/1.1', 'Frame and stream the response']] },
      tags: ['Python', 'TCP sockets', 'ThreadPoolExecutor', 'HTTP/1.1'], status: 'Sole author · systems fundamentals',
      summary: 'I started with a socket and the Python standard library. The server parses requests, checks the Host header, handles selected 4xx and 5xx errors and keeps connections open until they’ve been idle for 30 seconds.',
      problem: 'How does a browser know where one response ends if the connection stays open?',
      approach: 'I sent the size in Content-Length, then streamed the binary data. A ThreadPoolExecutor lets one worker handle a connection while others serve requests.',
      decision: 'I kept this a learning project. It doesn’t handle chunked encoding, requests split across reads or pipelining. The path checks are lexical, so a symlink can still lead outside the served directory.',
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/Multithreaded-HTTP-Server', language: 'Python' }]
    },
    {
      id: 'traffic-openenv', name: 'Traffic-OpenEnv', description: 'A way to score an agent’s decisions across a traffic simulation.', type: 'Agent evaluation / co-built', sticker: 'traffic',
      diagram: { title: 'An evaluation step', steps: [['Typed action', 'Send through the runner'], ['Environment', 'Step the TrafficEnv session'], ['Reward', 'Give feedback and retain the raw score']] },
      tags: ['OpenEnv', 'Agent evaluation', 'Typed actions', 'Reward design'], status: 'Co-built with Shaikh Suja Rahaman',
      summary: 'Shaikh Suja Rahaman and I built an environment for evaluating agents. I worked on the runner and on how each action contributes to the final score.',
      problem: 'How do you give an agent useful feedback after each move without losing the raw scores for the whole run?',
      approach: 'I replaced separate HTTP calls with a TrafficEnv(base_url).sync() session. The runner sends typed actions through the session and records the reward for each step.',
      decision: 'We kept two values per step. The agent sees a normalised reward and the episode score uses the raw value. After review, the normalised scale changed to an open interval.',
      links: [{ label: 'View on GitHub', url: 'https://github.com/Shaikh-Suja-Rahaman/Traffic-OpenEnv', language: 'Python' }]
    },
    {
      id: 'portfolio', name: 'This portfolio', description: 'A short letter about the keyboard, the cats and the portal.', type: 'Frontend / interaction design', sticker: 'portfolio',
      tags: ['Next.js', 'React', 'JavaScript', 'Canvas', 'SVG', 'CSS 3D'],
      letter: {
        title: 'I had a lot of fun making this one.',
        paragraphs: [
          'The keyboard further down comes apart because that’s how I learn. The Nether portal is here because I wanted to see if I could fit one into the footer of a website. The cats? They’re just cats. 😼',
          'Try moving across the dots on my GitHub graph. See how the little date card slides along with you? I spent a surprising amount of time getting that movement to feel right. Same goes for the panel you just opened.',
          'Anyway, if you have a minute, go light the portal.'
        ],
        link: { text: 'go light the portal', url: '#site-footer' },
        signature: '~Pushkar :)'
      },
      links: [{ label: 'View on GitHub', url: 'https://github.com/PushkarDesai-06/Portfolio', language: 'JavaScript' }]
    },
    {
      id: 'browser-agent', name: 'Website Automation Agent', description: 'A browser agent that turns a request into a sequence of Playwright actions.', type: 'AI tooling / browser automation', sticker: 'browser-agent',
      diagram: { title: 'From instruction to action', steps: [['Instruction', 'Take the task and conversation'], ['Model tools', 'Choose the next browser action'], ['Playwright', 'Carry it out in the browser']] },
      tags: ['Playwright', 'OpenAI Agents SDK', 'Tool calling', 'Llama 3.1', 'Qwen'], status: 'Personal project · source not public',
      summary: 'I connected Playwright to the OpenAI Agents SDK and tried NVIDIA-hosted Llama 3.1 and Qwen models. The agent takes a request in everyday language and works through it in a browser.',
      problem: 'How can a model decide what to do next when a task takes several steps?',
      approach: 'I exposed browser actions as tools. The model picks an action, Playwright runs it and the result becomes part of the conversation for the next step.',
      decision: 'I chose a defined set of tools. Each action has to fit one of them, so the agent is limited to the browser operations I’ve made available. The source is private.',
      links: []
    }
  ]
};
