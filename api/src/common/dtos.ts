import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { IncidentType } from '../database/entities';

export class CreateEquipmentDto {
  @ApiProperty({ example: 'freezer-02' })
  @IsString() @MinLength(3) code!: string;
  @ApiProperty({ example: 'Freezer de apoio' })
  @IsString() @MinLength(2) name!: string;
  @ApiPropertyOptional({ example: 'Despensa' })
  @IsOptional() @IsString() location?: string;
  @ApiProperty({ example: -22 })
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 1 }) minTemperatureC!: number;
  @ApiProperty({ example: -16 })
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 1 }) maxTemperatureC!: number;
  @ApiPropertyOptional({ example: true })
  @IsOptional() @IsBoolean() active?: boolean;
}
export class UpdateEquipmentDto extends PartialType(CreateEquipmentDto) {}

export class CreateReadingDto {
  @ApiProperty({ example: 'freezer-01', description: 'Código do equipamento configurado na API.' })
  @IsString() @IsNotEmpty() freezerId!: string;
  @ApiProperty({ example: -18.4, description: 'Temperatura em graus Celsius.' })
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 1 }) @Min(-60) @Max(80) temperaturaC!: number;
  @ApiPropertyOptional({ example: '2026-11-18T22:50:00.000Z', description: 'Horário original da medição; útil para leituras reenviadas pelo ESP.' })
  @IsOptional() @IsDateString() measuredAt?: string;
}

export class ReadingQueryDto {
  @IsOptional() @IsString() freezerId?: string;
  @IsOptional() @IsDateString() from?: string;
  @IsOptional() @IsDateString() to?: string;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) page = 1;
  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(25000) limit = 50;
}

export class CreateIncidentDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number) @IsInt() @Min(1) equipmentId!: number;
  @ApiProperty({ enum: IncidentType, example: IncidentType.COMMUNICATION_LOSS })
  @IsEnum(IncidentType) type!: IncidentType;
  @ApiPropertyOptional({ example: 'Sem comunicação há mais de dois minutos.' })
  @IsOptional() @IsString() description?: string;
}
export class ResolveIncidentDto {
  @ApiProperty({ example: 'Cabo de alimentação revisado e monitoramento normalizado.' })
  @IsString() @MinLength(3) resolutionNote!: string;
}
