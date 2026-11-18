import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateEquipmentDto, ReadingQueryDto, UpdateEquipmentDto } from '../common/dtos';
import { EquipmentsService } from './equipments.service';

@ApiTags('Equipamentos') @Controller('equipamentos')
export class EquipmentsController {
  constructor(private readonly service: EquipmentsService) {}
  @Post() @ApiOperation({ summary: 'Criar equipamento' }) create(@Body() dto: CreateEquipmentDto) { return this.service.create(dto); }
  @Get() findAll() { return this.service.findAll(); }
  @Get(':id/ultima-leitura') latest(@Param('id', ParseIntPipe) id: number) { return this.service.latest(id); }
  @Get(':id/status') status(@Param('id', ParseIntPipe) id: number) { return this.service.status(id); }
  @Get(':id/historico') async history(@Param('id', ParseIntPipe) id: number, @Query() query: ReadingQueryDto) { const [data, total] = await this.service.history(id, query); return { data, total, page: query.page, limit: query.limit }; }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
  @Patch(':id') update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateEquipmentDto) { return this.service.update(id, dto); }
  @Delete(':id') deactivate(@Param('id', ParseIntPipe) id: number) { return this.service.deactivate(id); }
}
