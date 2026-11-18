export type PeriodFilter = "1h" | "6h" | "24h" | "7d";
export type MonitoringState = "NORMAL" | "OUT_OF_RANGE" | "STALE" | "NO_READINGS";

export interface Equipment { id: number; code: string; name: string; location: string | null; minTemperatureC: number; maxTemperatureC: number; active: boolean; }
export interface TemperatureReading { id: number; freezerId: string; temperatureC: number; measuredAt: string; receivedAt: string; }
export interface EquipmentStatus { status: MonitoringState; message: string; minutesSinceLastReading?: number; lastReading: TemperatureReading | null; }

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3011";
type ApiReading = { id: number; temperatureC: number; measuredAt: string; receivedAt: string; equipment: Equipment };
function mapReading(value: ApiReading): TemperatureReading { return { id: value.id, freezerId: value.equipment.code, temperatureC: Number(value.temperatureC), measuredAt: value.measuredAt, receivedAt: value.receivedAt }; }

export class ApiTemperatureDataSource {
  private async request<T>(path: string): Promise<T> {
    const response = await fetch(`${API_URL}${path}`);
    if (!response.ok) throw new Error(`API indisponível (${response.status}).`);
    return response.json() as Promise<T>;
  }

  getEquipment() { return this.request<Equipment[]>("/equipamentos"); }
  async getReadings(input: { freezerId: string; from: Date; to: Date }) {
    const query = new URLSearchParams({ freezerId: input.freezerId, from: input.from.toISOString(), to: input.to.toISOString(), limit: "25000" });
    const result = await this.request<{ data: ApiReading[] }>(`/leituras?${query}`);
    return result.data.map(mapReading);
  }
  async getStatus(id: number): Promise<EquipmentStatus> {
    const value = await this.request<Omit<EquipmentStatus, "lastReading"> & { lastReading: ApiReading | null }>(`/equipamentos/${id}/status`);
    return { ...value, lastReading: value.lastReading ? mapReading(value.lastReading) : null };
  }
}

export function periodStart(period: PeriodFilter, now: Date) { return new Date(now.getTime() - ({ "1h": 1, "6h": 6, "24h": 24, "7d": 168 }[period] * 60 * 60 * 1000)); }
