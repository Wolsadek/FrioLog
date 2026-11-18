import dataSource from './data-source';
import { Equipment, Incident, IncidentStatus, IncidentType, Reading } from './entities';

async function seed() {
  await dataSource.initialize();
  const equipmentRepo = dataSource.getRepository(Equipment); const readingRepo = dataSource.getRepository(Reading); const incidentRepo = dataSource.getRepository(Incident);
  let equipment = await equipmentRepo.findOneBy({ code: 'freezer-01' });
  if (!equipment) equipment = await equipmentRepo.save(equipmentRepo.create({ code: 'freezer-01', name: 'Freezer 01', location: 'Cozinha', minTemperatureC: -22, maxTemperatureC: -16 }));
  if (await readingRepo.countBy({ equipmentId: equipment.id }) === 0) {
    const now = Date.now(); const gapStart = now - 4 * 60 * 60 * 1000; const gapEnd = gapStart + 28 * 60 * 1000; const rows: Reading[] = [];
    for (let time = now - 24 * 60 * 60 * 1000; time <= now; time += 30_000) { if (time >= gapStart && time <= gapEnd) continue; const outlier = Math.abs(time - (now - 6 * 60 * 60 * 1000)) < 60_000; const temperatureC = outlier ? -15.3 : Number((-18.4 + Math.sin(time / 2_100_000) * 0.45).toFixed(1)); rows.push(readingRepo.create({ equipmentId: equipment.id, temperatureC, measuredAt: new Date(time), receivedAt: new Date(time + 1200) })); }
    await readingRepo.save(rows);
    await incidentRepo.save(incidentRepo.create({ equipmentId: equipment.id, type: IncidentType.TEMPERATURE_OUT_OF_RANGE, status: IncidentStatus.RESOLVED, description: 'Desvio demonstrativo identificado no histórico.', resolutionNote: 'Freezer verificado pela equipe.', resolvedAt: new Date(now - 5.5 * 60 * 60 * 1000) }));
  }
  await dataSource.destroy();
}
seed().catch(async (error) => { console.error(error); if (dataSource.isInitialized) await dataSource.destroy(); process.exitCode = 1; });
