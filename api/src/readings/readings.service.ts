import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateReadingDto, ReadingQueryDto } from '../common/dtos';
import { IncidentStatus, IncidentType } from '../database/entities';
import { MockStoreService } from '../mock/mock-store.service';

@Injectable()
export class ReadingsService {
  constructor(private readonly store: MockStoreService) {}

  create(dto: CreateReadingDto) {
    const equipment = this.store.equipments.find((item) => item.code === dto.freezerId && item.active);
    if (!equipment) throw new NotFoundException('Freezer não encontrado ou inativo.');
    const reading = this.store.addReading(equipment, dto.temperaturaC, dto.measuredAt ? new Date(dto.measuredAt) : new Date());
    if (reading.temperatureC < equipment.minTemperatureC || reading.temperatureC > equipment.maxTemperatureC) {
      const open = this.store.incidents.find((incident) => incident.equipmentId === equipment.id && incident.type === IncidentType.TEMPERATURE_OUT_OF_RANGE && incident.status === IncidentStatus.OPEN);
      if (!open) this.store.addIncident({ equipmentId: equipment.id, type: IncidentType.TEMPERATURE_OUT_OF_RANGE, status: IncidentStatus.OPEN, description: `Leitura ${reading.temperatureC} °C fora da faixa ${equipment.minTemperatureC} °C a ${equipment.maxTemperatureC} °C.`, resolutionNote: null, resolvedAt: null });
    }
    return reading;
  }

  findAll(query: ReadingQueryDto) {
    const data = this.filter(query);
    return { data: data.slice((query.page - 1) * query.limit, query.page * query.limit), total: data.length, page: query.page, limit: query.limit };
  }

  findOne(id: number) {
    const reading = this.store.readings.find((item) => item.id === id);
    if (!reading) throw new NotFoundException('Leitura não encontrada.');
    return reading;
  }

  outOfRange(query: ReadingQueryDto) {
    return this.filter(query).filter((reading) => reading.temperatureC < reading.equipment.minTemperatureC || reading.temperatureC > reading.equipment.maxTemperatureC).slice(0, query.limit);
  }

  private filter(query: ReadingQueryDto) {
    return this.store.readings.filter((reading) => (!query.freezerId || reading.equipment.code === query.freezerId) && (!query.from || reading.receivedAt >= new Date(query.from)) && (!query.to || reading.receivedAt <= new Date(query.to))).sort((a, b) => b.receivedAt.getTime() - a.receivedAt.getTime());
  }
}
