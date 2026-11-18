import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateIncidentDto, ResolveIncidentDto } from '../common/dtos';
import { IncidentsService } from './incidents.service';
@ApiTags('Incidentes') @Controller('incidentes')
export class IncidentsController { constructor(private readonly service: IncidentsService) {} @Get() findAll() { return this.service.findAll(); } @Post() create(@Body() dto: CreateIncidentDto) { return this.service.create(dto); } @Patch(':id/resolver') resolve(@Param('id', ParseIntPipe) id: number, @Body() dto: ResolveIncidentDto) { return this.service.resolve(id, dto); } }
