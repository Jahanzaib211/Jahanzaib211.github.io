export type Facts = { params?: number; bytes?: number; twice?: string[]; experts?: { total: number; active: number }; context?: number; license?: string; precision?: string[]; released?: string; checked?: string; source?: string }
export type CostIn = { watts: number; idle?: number; hours: number; busy: number; pue?: number; tps: number; price: number; hw?: number; years?: number; upkeep?: number; api?: number | null }
export type CostOut = { error?: string; kwhDay: number; kwhMonth: number; kwhYear: number; costDay: number; costMonth: number; costYear: number; tokensDay: number; tokensMonth: number; tokensPerKwh: number; kwhPerMillion: number; powerPerMillion: number; powerPer1000: number; hwPerMillion: number; totalPerMillion: number; ownYear: number; apiMonth?: number; apiYear?: number; cheaper?: 'service' | 'own' }
export function runCost(i: CostIn): CostOut
export const SCENARIOS: [string, number][]
export const PRECISION: Record<string, string>
export function memNeed(f: Facts | undefined, p?: string): number | null
export function activeShare(f: Facts | undefined): number
export function fitVerdict(haveGB: number, needGB: number): 'roomy' | 'tight' | 'no' | 'unknown'
export function speedCeiling(bwGBs: number, f: Facts | undefined, p?: string): number | null
export function speedWord(t: number | null): 'fast' | 'steady' | 'slow' | 'unknown'
export type Rec = { setup: 'edge' | 'desk' | 'workstation' | 'server' | 'cluster'; cls: string[]; cloud: boolean; why: string[]; prepare: string[]; people: number }
export function recommend(a: Record<string, any>): Rec
export const SETUP: Record<string, string>
export const PER_CONVERSATION_GB: number
export const EFFICIENCY: { dense: number; moe: number }
export function realSpeed(t: number | null, f: Facts | undefined): number | null
export function unitOf(x: { id: string; tier: string; kind: string }): 'chip' | 'card' | 'system'
export type Plan = { n: number; unit: 'chip' | 'card' | 'system'; servers: number; mem: number; watts: number | null; total: number }
export function plan(x: { id: string; tier: string; kind: string; mem: number | null; watts: number | null }, needGB: number, people: number, setup: string): Plan | null
