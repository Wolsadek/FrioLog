import { MigrationInterface, QueryRunner } from 'typeorm';

export class Initial1731800000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`CREATE TABLE equipments (id int NOT NULL AUTO_INCREMENT, code varchar(255) NOT NULL, name varchar(255) NOT NULL, location varchar(255) NULL, minTemperatureC decimal(5,1) NOT NULL, maxTemperatureC decimal(5,1) NOT NULL, active tinyint NOT NULL DEFAULT 1, createdAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updatedAt datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX IDX_equipment_code (code), PRIMARY KEY (id)) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE readings (id int NOT NULL AUTO_INCREMENT, temperatureC decimal(5,1) NOT NULL, measuredAt datetime NOT NULL, receivedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, equipmentId int NOT NULL, INDEX IDX_reading_equipment_received (equipmentId, receivedAt), PRIMARY KEY (id), CONSTRAINT FK_reading_equipment FOREIGN KEY (equipmentId) REFERENCES equipments(id) ON DELETE RESTRICT) ENGINE=InnoDB`);
    await queryRunner.query(`CREATE TABLE incidents (id int NOT NULL AUTO_INCREMENT, type enum ('TEMPERATURE_OUT_OF_RANGE', 'COMMUNICATION_LOSS') NOT NULL, status enum ('OPEN', 'RESOLVED') NOT NULL DEFAULT 'OPEN', description text NULL, resolutionNote text NULL, openedAt datetime NOT NULL DEFAULT CURRENT_TIMESTAMP, resolvedAt datetime NULL, equipmentId int NOT NULL, INDEX IDX_incident_equipment_status (equipmentId, status), PRIMARY KEY (id), CONSTRAINT FK_incident_equipment FOREIGN KEY (equipmentId) REFERENCES equipments(id) ON DELETE RESTRICT) ENGINE=InnoDB`);
  }
  async down(queryRunner: QueryRunner): Promise<void> { await queryRunner.query('DROP TABLE incidents'); await queryRunner.query('DROP TABLE readings'); await queryRunner.query('DROP TABLE equipments'); }
}
