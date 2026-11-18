import { Injectable, NotFoundException } from '@nestjs/common';
import { IncidentStatus, IncidentType } from '../database/entities';

export interface MemoryEquipment {
  id: number;
  code: string;
  name: string;
  location: string | null;
  minTemperatureC: number;
  maxTemperatureC: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemoryReading {
  id: number;
  temperatureC: number;
  measuredAt: Date;
  receivedAt: Date;
  equipmentId: number;
  equipment: MemoryEquipment;
}

export interface MemoryIncident {
  id: number;
  type: IncidentType;
  status: IncidentStatus;
  description: string | null;
  resolutionNote: string | null;
  openedAt: Date;
  resolvedAt: Date | null;
  equipmentId: number;
  equipment: MemoryEquipment;
}

@Injectable()
export class MockStoreService {
  readonly equipments: MemoryEquipment[];
  readonly readings: MemoryReading[] = [];
  readonly incidents: MemoryIncident[] = [];
  private nextEquipmentId = 2;
  private nextReadingId = 1;
  private nextIncidentId = 1;

  constructor() {
    const now = Date.now();
    const freezer: MemoryEquipment = { id: 1, code: 'freezer-01', name: 'Freezer 01', location: 'Cozinha', minTemperatureC: -22, maxTemperatureC: -16, active: true, createdAt: new Date(now), updatedAt: new Date(now) };
    this.equipments = [freezer];
    const examples = [
      [-18.6, 28], [-18.4, 27], [-18.5, 26], [-18.3, 25],
      [-15.3, 24], [-18.1, 23], [-18.2, 22],
      // A pausa entre 21 e 12 minutos atrás forma uma lacuna no gráfico.
      [-18.3, 11], [-18.5, 10], [-18.4, 9], [-18.3, 8], [-18.4, 7], [-18.5, 6], [-18.4, 5], [-18.3, 4], [-18.4, 3], [-18.5, 2], [-18.4, 1], [-18.4, 0],
    ];
    examples.forEach(([temperatureC, minutesAgo]) => this.addReading(freezer, temperatureC, new Date(now - minutesAgo * 60_000), new Date(now - minutesAgo * 60_000 + 900)));
    this.incidents.push({ id: this.nextIncidentId++, type: IncidentType.TEMPERATURE_OUT_OF_RANGE, status: IncidentStatus.RESOLVED, description: 'Desvio demonstrativo identificado no histórico.', resolutionNote: 'Freezer verificado pela equipe.', openedAt: new Date(now - 24 * 60_000), resolvedAt: new Date(now - 23 * 60_000), equipmentId: freezer.id, equipment: freezer });
  }

  addEquipment(input: Omit<MemoryEquipment, 'id' | 'createdAt' | 'updatedAt'>) {
    const now = new Date();
    const equipment = { ...input, id: this.nextEquipmentId++, createdAt: now, updatedAt: now };
    this.equipments.push(equipment);
    return equipment;
  }

  addReading(equipment: MemoryEquipment, temperatureC: number, measuredAt: Date, receivedAt = new Date()) {
    const reading: MemoryReading = { id: this.nextReadingId++, equipmentId: equipment.id, equipment, temperatureC, measuredAt, receivedAt };
    this.readings.push(reading);
    return reading;
  }

  addIncident(input: Omit<MemoryIncident, 'id' | 'openedAt' | 'equipment'> & { openedAt?: Date }) {
    const equipment = this.getEquipment(input.equipmentId);
    const incident: MemoryIncident = { ...input, id: this.nextIncidentId++, openedAt: input.openedAt ?? new Date(), equipment };
    this.incidents.push(incident);
    return incident;
  }

  getEquipment(id: number) {
    const equipment = this.equipments.find((item) => item.id === id);
    if (!equipment) throw new NotFoundException('Equipamento não encontrado.');
    return equipment;
  }
}
