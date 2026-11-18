import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateEquipmentDto, ReadingQueryDto, UpdateEquipmentDto } from '../common/dtos';
import { MockStoreService } from '../mock/mock-store.service';

@Injectable()
export class EquipmentsService {
  constructor(private readonly store: MockStoreService) {}

  create(dto: CreateEquipmentDto) {
    this.assertRange(dto.minTemperatureC, dto.maxTemperatureC);
    if (this.store.equipments.some((equipment) => equipment.code === dto.code)) throw new BadRequestException('Já existe um equipamento com este código.');
    return this.store.addEquipment({ code: dto.code, name: dto.name, location: dto.location ?? null, minTemperatureC: dto.minTemperatureC, maxTemperatureC: dto.maxTemperatureC, active: dto.active ?? true });
  }

  findAll() { return [...this.store.equipments].sort((a, b) => a.name.localeCompare(b.name)); }
  findOne(id: number) { return this.store.getEquipment(id); }

  update(id: number, dto: UpdateEquipmentDto) {
    const equipment = this.findOne(id);
    this.assertRange(dto.minTemperatureC ?? equipment.minTemperatureC, dto.maxTemperatureC ?? equipment.maxTemperatureC);
    if (dto.code && dto.code !== equipment.code && this.store.equipments.some((item) => item.code === dto.code)) throw new BadRequestException('Já existe um equipamento com este código.');
    Object.assign(equipment, dto, { updatedAt: new Date() });
    return equipment;
  }

  deactivate(id: number) { return this.update(id, { active: false }); }

  latest(id: number) {
    this.findOne(id);
    return this.store.readings.filter((reading) => reading.equipmentId === id).sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime())[0] ?? null;
  }

  history(id: number, query: ReadingQueryDto) {
    this.findOne(id);
    const data = this.filterReadings(this.store.readings.filter((reading) => reading.equipmentId === id), query);
    return [data.slice((query.page - 1) * query.limit, query.page * query.limit), data.length] as const;
  }

  status(id: number) {
    const equipment = this.findOne(id);
    const lastReading = this.latest(id);
    if (!lastReading) return { status: 'NO_READINGS', message: 'Ainda não há leituras para este equipamento.', lastReading: null };
    const ageMs = Date.now() - lastReading.receivedAt.getTime();
    if (ageMs > 120_000) return { status: 'STALE', message: 'Sem leituras recentes; confira LCD, energia e Wi‑Fi.', minutesSinceLastReading: Math.floor(ageMs / 60_000), lastReading };
    if (lastReading.temperatureC < equipment.minTemperatureC || lastReading.temperatureC > equipment.maxTemperatureC) return { status: 'OUT_OF_RANGE', message: 'Temperatura fora da faixa ilustrativa.', lastReading };
    return { status: 'NORMAL', message: 'Recebendo leituras normalmente.', lastReading };
  }

  private filterReadings(records: typeof this.store.readings, query: ReadingQueryDto) {
    return records.filter((reading) => (!query.from || reading.receivedAt >= new Date(query.from)) && (!query.to || reading.receivedAt <= new Date(query.to))).sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
  }
  private assertRange(min: number, max: number) { if (min >= max) throw new BadRequestException('A temperatura mínima deve ser menor que a máxima.'); }
}
