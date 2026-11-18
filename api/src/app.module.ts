import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { IncidentsModule } from './incidents/incidents.module';
import { EquipmentsModule } from './equipments/equipments.module';
import { ReadingsModule } from './readings/readings.module';
import { MockStoreModule } from './mock/mock-store.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MockStoreModule,
    EquipmentsModule, ReadingsModule, IncidentsModule,
  ],
}) export class AppModule {}
