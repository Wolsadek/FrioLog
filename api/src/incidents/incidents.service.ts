import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateIncidentDto, ResolveIncidentDto } from '../common/dtos';
import { IncidentStatus } from '../database/entities';
import { MockStoreService } from '../mock/mock-store.service';

@Injectable()
export class IncidentsService {
  constructor(private readonly store: MockStoreService) {}

  findAll() { return [...this.store.incidents].sort((a, b) => b.openedAt.getTime() - a.openedAt.getTime()); }

  create(dto: CreateIncidentDto) {
    this.store.getEquipment(dto.equipmentId);
    return this.store.addIncident({ equipmentId: dto.equipmentId, type: dto.type, status: IncidentStatus.OPEN, description: dto.description ?? null, resolutionNote: null, resolvedAt: null });
  }

  resolve(id: number, dto: ResolveIncidentDto) {
    const incident = this.store.incidents.find((item) => item.id === id);
    if (!incident) throw new NotFoundException('Incidente não encontrado.');
    incident.status = IncidentStatus.RESOLVED;
    incident.resolutionNote = dto.resolutionNote;
    incident.resolvedAt = new Date();
    return incident;
  }
}
