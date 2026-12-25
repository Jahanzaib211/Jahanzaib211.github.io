// Our own measurements, on our own machine. Each one says exactly what was run, when, and how many times.
// A single run is labelled as such until it is repeated.
const deepseek = {
  id: 'r1-14b-rtx3060', date: '2026-11-05', runs: 1,
  model: 'DeepSeek R1 Distill Qwen 14B',
  machine: 'GeForce RTX 3060 with 12 GB, Ryzen 5 3600, 30 GB of system memory, Ubuntu 26.04',
  runtime: 'llama.cpp 0.9.0-dev, CUDA, commit cd959bae9',
  contextTokens: 8192, kv: 'f16', generatedTokens: 32, generationTokensPerSecond: 33, gpuDeltaMiB: 10167,
  source: 'https://github.com/Ali-Labs-X/loco/blob/f14a966a75c7fd95e2942a07982bfb0c8be5a5b0/results/report.md',
}
export const MEASURED = [
  {
    ...deepseek,
    configuration: '8,192-token context with a 16 bit KV cache',
    results: [
      ['Generation speed', `About ${deepseek.generationTokensPerSecond} generated tokens per second in a ${deepseek.generatedTokens}-token completion`],
      ['GPU memory increase', `${deepseek.gpuDeltaMiB.toLocaleString('en-US')} MiB`],
      ['Separate context probe', 'A 16,384-token context ran with an 8 bit q8_0 KV cache. With a 16 bit KV cache it ran out of memory.'],
    ],
    lesson: 'This was one short completion, not a sustained or multi-user throughput test. Context capacity is not the same as the length of documents the model can use well.',
  },
]
