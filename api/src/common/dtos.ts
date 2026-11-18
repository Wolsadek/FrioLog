import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';
import { IncidentType } from '../database/entities';

export class CreateEquipmentDto {
  @IsString() @MinLength(3) code!: string;
  @IsString() @MinLength(2) name!: string;
  @IsOptional() @IsString() location?: string;
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 1 }) minTemperatureC!: number;
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 1 }) maxTemperatureC!: number;
  @IsOptional() @IsBoolean() active?: boolean;
}
export class UpdateEquipmentDto extends PartialType(CreateEquipmentDto) {}

export class CreateReadingDto {
  @IsString() @IsNotEmpty() freezerId!: string;
  @Type(() => Number) @IsNumber({ maxDecimalPlaces: 1 }) @Min(-60) @Max(80) temperaturaC!: number;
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
  @Type(() => Number) @IsInt() @Min(1) equipmentId!: number;
  @IsEnum(IncidentType) type!: IncidentType;
  @IsOptional() @IsString() description?: string;
}
export class ResolveIncidentDto { @IsString() @MinLength(3) resolutionNote!: string; }
