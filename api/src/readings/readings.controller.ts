import { Body, Controller, Get, Param, ParseIntPipe, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateReadingDto, ReadingQueryDto } from '../common/dtos';
import { ReadingsService } from './readings.service';
@ApiTags('Leituras') @Controller('leituras')
export class ReadingsController {
  constructor(private readonly service: ReadingsService) {}
  @Post() @ApiOperation({ summary: 'Receber leitura do ESP' }) create(@Body() dto: CreateReadingDto) { return this.service.create(dto); }
  @Get('fora-da-faixa') outOfRange(@Query() query: ReadingQueryDto) { return this.service.outOfRange(query); }
  @Get() findAll(@Query() query: ReadingQueryDto) { return this.service.findAll(query); }
  @Get(':id') findOne(@Param('id', ParseIntPipe) id: number) { return this.service.findOne(id); }
}
