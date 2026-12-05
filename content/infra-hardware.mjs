// Hardware for the AI infrastructure pages, from the edge to the data centre.
// Each figure below is a claim, not a fact. scripts/infra-refresh.mjs reads every listed source and
// records where the figure was actually found. A figure found in two sources is checked twice; one found
// in one source is the maker's figure; one found in none is never shown.
// key is the product's own name as pages write it; a figure counts only when it appears near it.
// mem in GB, bw (memory bandwidth) in GB per second, watts is the maximum board or system power.
// Visible copy follows the house style. No colons, slashes or pipes.

const W = p => `https://en.wikipedia.org/api/rest_v1/page/html/${p}`

export const KINDS = {
  gpu: 'Graphics card (GPU)',
  unified: 'Unified memory computer',
  accel: 'Data centre accelerator',
  npu: 'AI chip for devices (NPU)',
}

export const TIERS = {
  edge: { name: 'Edge and devices', where: 'On site, in a camera, kiosk, vehicle or small box' },
  desk: { name: 'Desk and office', where: 'Under a desk or in a quiet office' },
  workstation: { name: 'Professional workstation', where: 'An office or a small equipment room' },
  server: { name: 'Data centre server', where: 'A server room with cooling and dedicated power' },
  cloud: { name: 'Cloud only', where: 'Rented from a cloud provider, not sold as a machine' },
}

export const HARDWARE = [
  // Edge
  { id: 'jetson-agx-thor', key: 'Thor', name: 'Jetson AGX Thor', maker: 'NVIDIA', kind: 'unified', tier: 'edge', mem: 128, bw: 273, watts: 130, sources: ['https://www.nvidia.com/en-us/autonomous-machines/embedded-systems/jetson-thor/', W('Nvidia_Jetson')] },
  { id: 'jetson-orin-nano-super', key: 'Orin Nano', name: 'Jetson Orin Nano Super', maker: 'NVIDIA', kind: 'unified', tier: 'edge', mem: 8, bw: 102, watts: 25, sources: ['https://www.nvidia.com/en-us/autonomous-machines/embedded-systems/jetson-orin/nano-super-developer-kit/', W('Nvidia_Jetson')] },
  // Desk and office
  { id: 'rtx-5090', key: '5090', name: 'GeForce RTX 5090', maker: 'NVIDIA', kind: 'gpu', tier: 'desk', mem: 32, bw: 1792, watts: 575, sources: ['https://www.nvidia.com/en-us/geforce/graphics-cards/50-series/rtx-5090/', W('GeForce_RTX_50_series')] },
  { id: 'radeon-ai-pro-r9700', key: 'R9700', name: 'Radeon AI PRO R9700', maker: 'AMD', kind: 'gpu', tier: 'desk', mem: 32, bw: 640, watts: 300, sources: ['https://www.amd.com/en/products/graphics/workstations/radeon-ai-pro/ai-9000-series/amd-radeon-ai-pro-r9700.html', W('Radeon_RX_9000_series')] },
  { id: 'dgx-spark', key: 'Spark', name: 'DGX Spark', maker: 'NVIDIA', kind: 'unified', tier: 'desk', mem: 128, bw: 273, watts: 240, sources: ['https://www.nvidia.com/en-us/products/workstations/dgx-spark/', W('Nvidia_DGX')] },
  { id: 'ryzen-ai-max-395', key: '395', name: 'Ryzen AI Max+ 395', maker: 'AMD', kind: 'unified', tier: 'desk', mem: 128, watts: 120, sources: ['https://www.amd.com/en/products/processors/laptop/ryzen/ai-300-series/amd-ryzen-ai-max-plus-395.html', W('List_of_AMD_Ryzen_processors')] },
  { id: 'mac-studio-m5-ultra', key: 'Mac Studio', name: 'Mac Studio with M5 Ultra', maker: 'Apple', kind: 'unified', tier: 'desk', mem: 512, watts: 480, sources: ['https://www.apple.com/mac-studio/specs/', W('Mac_Studio')] },
  // Professional workstation
  { id: 'rtx-pro-6000', key: 'PRO 6000', name: 'RTX PRO 6000 Blackwell', maker: 'NVIDIA', kind: 'gpu', tier: 'workstation', mem: 96, bw: 1792, watts: 600, sources: ['https://www.nvidia.com/en-us/products/workstations/professional-desktop-gpus/rtx-pro-6000/', W('Quadro')] },
  { id: 'dgx-station-gb300', key: 'GB300', name: 'DGX Station GB300', maker: 'NVIDIA', kind: 'unified', tier: 'workstation', mem: 748, bw: 7100, sources: ['https://www.nvidia.com/en-us/products/workstations/dgx-station/', W('Nvidia_DGX')] },
  // Data centre servers
  { id: 'l40s', key: 'L40S', name: 'L40S', maker: 'NVIDIA', kind: 'accel', tier: 'server', mem: 48, bw: 864, watts: 350, sources: ['https://www.nvidia.com/en-us/data-center/l40s/', W('Ada_Lovelace_(microarchitecture)')] },
  { id: 'h100-sxm', key: 'H100', name: 'H100 SXM', maker: 'NVIDIA', kind: 'accel', tier: 'server', mem: 80, bw: 3350, watts: 700, sources: ['https://www.nvidia.com/en-us/data-center/h100/', W('Hopper_(microarchitecture)')] },
  { id: 'h200-sxm', key: 'H200', name: 'H200 SXM', maker: 'NVIDIA', kind: 'accel', tier: 'server', mem: 141, bw: 4800, watts: 700, sources: ['https://www.nvidia.com/en-us/data-center/h200/', W('Hopper_(microarchitecture)')] },
  { id: 'dgx-b200', key: 'B200', name: 'DGX B200 server with eight GPUs', maker: 'NVIDIA', kind: 'accel', tier: 'server', mem: 1440, bw: 64000, watts: 14300, sources: ['https://www.nvidia.com/en-us/data-center/dgx-b200/', W('Blackwell_(microarchitecture)')] },
  { id: 'dgx-b300', key: 'B300', name: 'DGX B300 server with eight GPUs', maker: 'NVIDIA', kind: 'accel', tier: 'server', mem: 2100, watts: 14000, sources: ['https://www.nvidia.com/en-us/data-center/dgx-b300/', W('Blackwell_(microarchitecture)')] },
  { id: 'mi300x', key: 'MI300X', name: 'Instinct MI300X', maker: 'AMD', kind: 'accel', tier: 'server', mem: 192, bw: 5300, watts: 750, sources: ['https://www.amd.com/en/products/accelerators/instinct/mi300/mi300x.html', W('AMD_Instinct')] },
  { id: 'mi325x', key: 'MI325X', name: 'Instinct MI325X', maker: 'AMD', kind: 'accel', tier: 'server', mem: 256, bw: 6000, watts: 1000, sources: ['https://www.amd.com/en/products/accelerators/instinct/mi300/mi325x.html', W('AMD_Instinct')] },
  { id: 'mi355x', key: 'MI355X', name: 'Instinct MI355X', maker: 'AMD', kind: 'accel', tier: 'server', mem: 288, bw: 8000, watts: 1400, sources: ['https://www.amd.com/en/products/accelerators/instinct/mi350/mi355x.html', W('AMD_Instinct')] },
  { id: 'gaudi-3', key: 'Gaudi 3', name: 'Gaudi 3', maker: 'Intel', kind: 'accel', tier: 'server', mem: 128, bw: 3700, watts: 900, sources: ['https://www.intel.com/content/www/us/en/products/details/processors/ai-accelerators/gaudi.html', W('Habana_Labs')] },
  // Cloud only
  { id: 'tpu-v7', key: 'Ironwood', name: 'TPU v7 Ironwood', maker: 'Google', kind: 'accel', tier: 'cloud', mem: 192, bw: 7370, sources: ['https://cloud.google.com/tpu/docs/tpu7x', W('Tensor_Processing_Unit')] },
  { id: 'trainium2', key: 'Trainium2', name: 'Trainium2', maker: 'AWS', kind: 'accel', tier: 'cloud', mem: 96, bw: 2900, sources: ['https://aws.amazon.com/ai/machine-learning/trainium/', W('AWS_Trainium')] },
]
