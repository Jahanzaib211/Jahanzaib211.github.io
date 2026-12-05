// Our own measurements, on our own machine. Each one says exactly what was run, when, and how many times.
// A single run is labelled as such until it is repeated.
export const MEASURED = [
  {
    id: 'r1-14b-rtx3060', date: '2026-11-05', runs: 1,
    model: 'DeepSeek R1 Distill Qwen 14B', file: 'Compressed to 4 bits, a 9.0 GB file',
    machine: 'GeForce RTX 3060 with 12 GB, Ryzen 5 3600, 30 GB of system memory, Ubuntu 26.04', runtime: 'llama.cpp',
    results: [
      ['Writing speed', '33 words per second for one person'],
      ['Graphics memory used', 'About 10 GB with 8,192 tokens of conversation held in 16 bit form'],
      ['Longest conversation', '16,384 tokens only when the conversation memory is compressed to 8 bits. At 16 bits it ran out of memory'],
    ],
    lesson: 'The model fits on a 12 GB card, but only with short conversations. Fitting is not the same as being useful for long documents.',
  },
]
