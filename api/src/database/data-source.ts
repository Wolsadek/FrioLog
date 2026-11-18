import 'reflect-metadata';
import { config } from 'dotenv';
import { DataSource } from 'typeorm';
import { Equipment, Incident, Reading } from './entities';

config();

export default new DataSource({
  type: 'mariadb', host: process.env.DB_HOST ?? '127.0.0.1', port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USERNAME ?? 'root', password: process.env.DB_PASSWORD ?? '', database: process.env.DB_DATABASE ?? 'friolog',
  entities: [Equipment, Reading, Incident], migrations: ['src/database/migrations/*{.ts,.js}'], synchronize: false,
});
