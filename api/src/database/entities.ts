import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

const decimal = { to: (value: number) => value, from: (value: string | number) => Number(value) };

export enum IncidentType { TEMPERATURE_OUT_OF_RANGE = 'TEMPERATURE_OUT_OF_RANGE', COMMUNICATION_LOSS = 'COMMUNICATION_LOSS' }
export enum IncidentStatus { OPEN = 'OPEN', RESOLVED = 'RESOLVED' }

@Entity('equipments')
export class Equipment {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ unique: true }) code!: string;
  @Column() name!: string;
  @Column({ nullable: true }) location!: string | null;
  @Column('decimal', { precision: 5, scale: 1, transformer: decimal }) minTemperatureC!: number;
  @Column('decimal', { precision: 5, scale: 1, transformer: decimal }) maxTemperatureC!: number;
  @Column({ default: true }) active!: boolean;
  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
  @OneToMany(() => Reading, (reading) => reading.equipment) readings!: Reading[];
  @OneToMany(() => Incident, (incident) => incident.equipment) incidents!: Incident[];
}

@Entity('readings')
export class Reading {
  @PrimaryGeneratedColumn() id!: number;
  @Column('decimal', { precision: 5, scale: 1, transformer: decimal }) temperatureC!: number;
  @Column({ type: 'datetime' }) measuredAt!: Date;
  @CreateDateColumn({ type: 'datetime' }) receivedAt!: Date;
  @Column() equipmentId!: number;
  @ManyToOne(() => Equipment, (equipment) => equipment.readings, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'equipmentId' }) equipment!: Equipment;
}

@Entity('incidents')
export class Incident {
  @PrimaryGeneratedColumn() id!: number;
  @Column({ type: 'enum', enum: IncidentType }) type!: IncidentType;
  @Column({ type: 'enum', enum: IncidentStatus, default: IncidentStatus.OPEN }) status!: IncidentStatus;
  @Column({ type: 'text', nullable: true }) description!: string | null;
  @Column({ type: 'text', nullable: true }) resolutionNote!: string | null;
  @CreateDateColumn({ type: 'datetime' }) openedAt!: Date;
  @Column({ type: 'datetime', nullable: true }) resolvedAt!: Date | null;
  @Column() equipmentId!: number;
  @ManyToOne(() => Equipment, (equipment) => equipment.incidents, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'equipmentId' }) equipment!: Equipment;
}
