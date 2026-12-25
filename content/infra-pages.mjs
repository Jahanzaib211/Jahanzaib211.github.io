// Words for the two AI infrastructure pages. English first.
// House style for visible copy. No colons, slashes or pipes. No prices. No partner claims.

export const INTEL = {
  path: 'ai-infrastructure-intelligence/',
  title: 'AI infrastructure explained, independent and evidence led, ALI LABS X',
  desc: 'Plain answers on GPUs, NPUs, memory, open models and running costs, from the edge to the data centre. Every figure shows its source and the date it was checked.',
  h1: 'AI infrastructure, explained',
  lead: 'Which chips, how much memory, which open model, and what it costs to run. Plain answers for decision makers, with the evidence one click away. We are independent and name no partners.',
  chips: {
    h: 'Three kinds of chip, one simple picture',
    items: [
      ['CPU, the manager', 'Every computer has one. It can do any job, a few at a time. Fine for light AI, slow for large models.'],
      ['GPU, the factory floor', 'Thousands of small workers doing the same step at once, which is exactly what AI needs. The usual choice from a desk to a data centre.'],
      ['NPU, the specialist', 'A small, power saving AI chip inside new laptops, phones and cameras. Right for light everyday AI on the device, not for serving a whole company.'],
      ['Data centre accelerators', 'GPUs and custom chips built for servers, with very large and very fast memory. They serve hundreds or thousands of people at once.'],
    ],
  },
  memory: {
    h: 'Memory decides what fits. Speed of memory decides how fast it answers',
    p: [
      'An AI model must sit in memory before it can work, like papers on a desk. A bigger desk holds a smarter model.',
      'Fitting is not enough. Generating each token involves reading the active model weights again, so memory bandwidth is an important limit on how quickly answers appear. Two machines with the same memory can differ ten times in speed.',
      'Graphics cards have small but very fast memory. Unified memory computers have large but slower memory, so big models fit on a desk and answer more slowly. Data centre accelerators have both, and cost and power to match.',
    ],
  },
  checker: {
    h: 'Will this model run on this machine',
    p: 'Pick a model and a machine. The answer comes from checked figures and a simple, published method. It is an estimate until we measure it, and we say so.',
  },
  costs: {
    h: 'What it costs to run',
    p: 'Enter your own electricity price and, if you like, what the machine cost you. We publish no prices, so the numbers are yours. Low, normal and high use are shown side by side.',
  },
  models: {
    h: 'The open models businesses run today',
    p: 'Chosen by hand from the main labs in the United States, Europe, China, the Gulf and elsewhere, from phones to clusters. Size and weight figures come from each maker’s own release.',
  },
  hardware: {
    h: 'Machines and accelerators, from the edge to the data centre',
    p: 'Each figure is read from the maker’s page and, where possible, an independent page. A figure we could not find in a source we are allowed to read is shown as not verified.',
  },
  method: {
    h: 'How we check',
    items: [
      'Model figures are read every day from each maker’s own release. Size and weight size count as checked twice when the file sizes agree with the count of numbers inside them.',
      'Machine figures count as checked twice when the maker and an independent page both state them near the product’s name. Otherwise they are the maker’s figure.',
      'Fit and speed are estimates from memory size and memory speed. The speed ceiling is estimated output tokens per second. Real use can be slower. Measured results are labelled separately.',
      'A source that cannot be read keeps its last checked value and date. Nothing is invented to fill a gap.',
    ],
  },
  next: { h: 'Ready to plan your own setup', p: 'Answer a few plain questions and get a first recommendation you can send to us.', go: 'Find what fits you' },
}

export const SOURCING = {
  path: 'ai-infrastructure-sourcing/',
  title: 'AI infrastructure sourcing and deployment, delivered working, ALI LABS X',
  desc: 'Tell us the problem. We design, source, build and hand over private AI infrastructure that works, from one workstation to data centre servers. No buy now listings, a proposal for you.',
  h1: 'AI infrastructure, delivered working',
  lead: 'From one workstation to racks of servers. We assess the work, design the setup, source it, install it, measure it and hand it over running, then stay for support.',
  fit: {
    h: 'Find what fits you',
    p: 'Plain questions, no jargon. You get a first recommendation now, and we confirm it in an assessment.',
  },
  deliver: {
    h: 'What we deliver',
    items: [
      ['Workstations', 'For developers and small teams, from one graphics card to high memory unified systems.'],
      ['Compact AI machines', 'Quiet desk machines with large memory for private AI in an office.'],
      ['GPU servers', 'One to eight accelerators per server, for teams, departments and customer facing services.'],
      ['Multi server clusters', 'For frontier models and thousands of users, with fast networking between servers.'],
      ['Edge systems', 'Small AI boxes for cameras, sites and vehicles, where there is no server room.'],
      ['Everything around it', 'Storage, networking, backup power, cooling and the private AI software, installed and tested.'],
    ],
  },
  steps: {
    h: 'How it works',
    items: [
      ['You tell us the problem', 'What AI should do, for how many people, and where the data must stay.'],
      ['We assess the work', 'Which models, how much memory, how many users at once, and the honest choice between owning and renting.'],
      ['We design the setup', 'Options with clear reasons, from the smallest that works to room to grow.'],
      ['We get supplier quotes', 'From suppliers we can verify, with lead times, warranty terms and delivery stated in writing.'],
      ['You get one clear proposal', 'Hardware, our work, shipping, taxes and support each listed separately.'],
      ['We buy, deliver and check', 'Inspected on arrival, installed, loaded with the models and measured.'],
      ['We hand it over working', 'You approve it against the agreed tests, and we stay for support and warranty claims.'],
    ],
  },
  ways: {
    h: 'Two honest ways to buy',
    items: [
      ['We supply it', 'We contract with you and invoice you for the hardware and the work. Our obligations are written into the agreement.'],
      ['You buy directly', 'You buy the hardware from the supplier, and pay us only for the assessment, sourcing and deployment.'],
    ],
    note: 'Either way, the manufacturer’s warranty stays the manufacturer’s. We never present it as ours unless a contract says so. Prices are set per proposal and never published.',
  },
  cta: { h: 'Talk to an engineer', p: 'Send your answers and we reply with questions or a first view. Every request is read by a person.', go: 'Send a request' },
}

// The fit questions. ids are stable, labels are words people use.
export const ASK = [
  { id: 'job', multi: true, q: 'What should AI do for you', a: [['chat', 'Answer customers or staff'], ['docs', 'Read, search and summarise documents'], ['write', 'Write and translate'], ['code', 'Write and review software'], ['agents', 'Carry out tasks in your systems'], ['speech', 'Turn calls and meetings into text'], ['vision', 'Understand images, scans and video'], ['image', 'Make images or video'], ['edge', 'Work on site, in cameras or devices']] },
  { id: 'people', q: 'How many people will use it at the same time', a: [['1', 'Just one person'], ['10', 'Up to 10'], ['50', 'Up to 50'], ['250', 'Up to 250'], ['1000', 'Up to 1,000'], ['more', 'More than 1,000']] },
  { id: 'data', q: 'Where must your data stay', a: [['building', 'Inside our own building'], ['country', 'Inside our country, a private cloud is fine'], ['any', 'No restriction']] },
  { id: 'quality', q: 'How good must the answers be', a: [['routine', 'Good for routine tasks'], ['high', 'High quality for demanding work'], ['best', 'The best open models available']] },
  { id: 'place', q: 'Where can the equipment go', a: [['desk', 'A desk or an office'], ['room', 'A small server room'], ['dc', 'A data centre, ours or rented space'], ['none', 'We have no space for it']] },
  { id: 'when', q: 'When do you need it', a: [['now', 'Within a month'], ['soon', 'In one to three months'], ['later', 'We are planning ahead']] },
]

// Request types added to the enquiry, so a brief arrives already sorted
export const REQUEST = {
  fit: 'AI hardware fit',
  sourcing: 'AI infrastructure sourcing',
  assessment: 'AI infrastructure assessment',
  costs: 'AI running cost assessment',
}
