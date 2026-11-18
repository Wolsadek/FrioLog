"use client";
import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { ApiTemperatureDataSource, type Equipment, type EquipmentStatus, type PeriodFilter, type TemperatureReading, periodStart } from "@/lib/temperature-data";
const TemperatureChart = dynamic(() => import("./temperature-chart").then((module) => module.TemperatureChart), { ssr: false, loading: () => <div className="chart-loading" aria-label="Carregando gráfico" /> });
const PERIODS: { value: PeriodFilter; label: string }[] = [{ value: "1h", label: "1 hora" }, { value: "6h", label: "6 horas" }, { value: "24h", label: "24 horas" }, { value: "7d", label: "7 dias" }];
const timeZone = "America/Sao_Paulo";
const formatTemperature = (value: number) => `${value.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} °C`;
const formatDateTime = (value: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone }).format(new Date(value));
const formatDate = (value: string) => new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone }).format(new Date(value));
const formatTime = (value: string) => new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone }).format(new Date(value));
function Header() { return <header className="topbar"><div className="brand"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><rect x="2" y="2" width="28" height="28" rx="8" fill="currentColor" /><path d="M16 8v10m0-10-3 3m3-3 3 3m-3 7 4 4m-4-4-4 4m4-4 4-2m-4 2-4-2" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /><circle cx="16" cy="22" r="2.1" fill="white" /></svg></span><span>Frio<span>Log</span></span></div><span className="demo-badge">API · dados de exemplo</span></header>; }
export function Dashboard() {
  const source = useMemo(() => new ApiTemperatureDataSource(), []); const [period, setPeriod] = useState<PeriodFilter>("24h"); const [equipments, setEquipments] = useState<Equipment[]>([]); const [selectedId, setSelectedId] = useState<number>(); const [readings, setReadings] = useState<TemperatureReading[]>([]); const [status, setStatus] = useState<EquipmentStatus>(); const [loading, setLoading] = useState(true); const [error, setError] = useState<string>();
  const selected = equipments.find((equipment) => equipment.id === selectedId);
  useEffect(() => { source.getEquipment().then((items) => { setEquipments(items); setSelectedId(items.find((item) => item.active)?.id); }).catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "Não foi possível carregar a API.")).finally(() => setLoading(false)); }, [source]);
  useEffect(() => {
    if (!selected) return;
    let active = true;
    const load = async (showLoading: boolean) => {
      if (showLoading) setLoading(true);
      setError(undefined);
      const now = new Date();
      try {
        const [items, currentStatus] = await Promise.all([source.getReadings({ freezerId: selected.code, from: periodStart(period, now), to: now }), source.getStatus(selected.id)]);
        if (active) { setReadings(items); setStatus(currentStatus); }
      } catch (cause: unknown) {
        if (active) setError(cause instanceof Error ? cause.message : "Não foi possível obter dados atuais.");
      } finally {
        if (active && showLoading) setLoading(false);
      }
    };
    void load(true);
    const interval = window.setInterval(() => void load(false), 10_000);
    return () => { active = false; window.clearInterval(interval); };
  }, [period, selected, source]);
  const latest = status?.lastReading; const state = status?.status; const stale = state === "STALE"; const outOfRange = state === "OUT_OF_RANGE"; const temperatures = readings.map((reading) => reading.temperatureC); const min = temperatures.length ? Math.min(...temperatures) : 0; const max = temperatures.length ? Math.max(...temperatures) : 0; const statusLabel = state === "NORMAL" ? "Temperatura na faixa" : outOfRange ? "Temperatura fora da faixa" : stale ? "Sem leituras recentes" : "Sem leituras";
  return <main className="shell"><Header /><section className="intro"><div><p className="eyebrow">MONITORAMENTO DE TEMPERATURA</p><h1>Visão do freezer</h1><p className="subtle">Leituras recebidas da API local do FrioLog.</p></div>{equipments.length > 0 && <label className="equipment-select">Equipamento<select value={selectedId} onChange={(event) => setSelectedId(Number(event.target.value))}>{equipments.map((equipment) => <option key={equipment.id} value={equipment.id}>{equipment.name}</option>)}</select></label>}</section>
    {loading && <section className="api-state"><b>Carregando dados atuais…</b><span>Aguarde enquanto consultamos a API.</span></section>}{error && <section className="api-state error"><b>Não foi possível obter dados atuais</b><span>{error} Confirme se a API Nest está em execução na porta 3001.</span></section>}{!loading && !error && !latest && <section className="api-state"><b>Nenhuma leitura registrada</b><span>Envie uma leitura para <code>POST /leituras</code>.</span></section>}
    {!loading && !error && latest && selected && <><section className="live-context" aria-label="Estado da conexão"><span className={`connection ${stale ? "stale" : outOfRange ? "alert" : "ok"}`}><i aria-hidden="true" />{stale ? "Sinal atrasado" : "Monitoramento ativo"}</span><span>Leitura esperada a cada 30 segundos</span><span>{selected.location ?? "Local não informado"}</span></section>{stale && <section className="incident-card" aria-label="Plano para comunicação interrompida"><div className="incident-icon" aria-hidden="true">⌁</div><div><p className="eyebrow">COMUNICAÇÃO INTERROMPIDA</p><h2>O valor exibido não representa a temperatura atual.</h2><p>{status?.message} Confira LCD, energia e Wi‑Fi antes de tomar uma decisão.</p><div className="incident-steps"><span><b>1</b> Confira a leitura local</span><span><b>2</b> Verifique energia e rede</span><span><b>3</b> Aguarde o reenvio ao reconectar</span></div><small>Leituras futuras armazenadas pelo ESP poderão ser reenviadas com seu horário original.</small></div></section>}
      <section className="summary-grid" aria-label="Resumo atual"><article className="reading-card"><div className="card-heading"><span>{stale ? "Última leitura" : "Leitura atual"}</span><span className={`status-pill ${stale ? "stale" : outOfRange ? "alert" : "ok"}`}>{statusLabel}</span></div><strong>{formatTemperature(latest.temperatureC)}</strong><p>{selected.name} <span aria-hidden="true">·</span> Recebida em {formatDateTime(latest.receivedAt)}</p><div className="range"><span>Faixa ilustrativa</span><b>{selected.minTemperatureC} °C a {selected.maxTemperatureC} °C</b></div></article><article className={`insight-card ${stale ? "stale" : outOfRange ? "alert" : "ok"}`}><span className="icon-circle" aria-hidden="true">{stale || outOfRange ? "!" : "✓"}</span><div><p className="card-label">Status do monitoramento</p><h2>{statusLabel}</h2><p>{status?.message}</p><div className="quick-stats"><span>Menor no período<b>{formatTemperature(min)}</b></span><span>Maior no período<b>{formatTemperature(max)}</b></span></div></div></article></section>
      <section className="panel chart-panel"><div className="panel-heading"><div><p className="eyebrow">HISTÓRICO</p><h2>Temperatura ao longo do tempo</h2></div><div className="period-buttons" role="group" aria-label="Filtrar período">{PERIODS.map((item) => <button key={item.value} onClick={() => setPeriod(item.value)} className={period === item.value ? "selected" : ""}>{item.label}</button>)}</div></div><TemperatureChart readings={readings} period={period} /></section>
      <section className="panel history-panel"><div className="panel-heading"><div><p className="eyebrow">REGISTROS</p><h2>Histórico de leituras</h2></div><span className="record-count">Últimos 30 registros do período</span></div><div className="table-scroll"><table><thead><tr><th>Temperatura</th><th>Data</th><th>Horário</th><th>Freezer</th></tr></thead><tbody>{readings.slice(0, 30).map((reading) => <tr key={reading.id}><td className={reading.temperatureC > selected.maxTemperatureC || reading.temperatureC < selected.minTemperatureC ? "temperature-alert" : ""}>{formatTemperature(reading.temperatureC)}</td><td>{formatDate(reading.receivedAt)}</td><td>{formatTime(reading.receivedAt)}</td><td>{selected.name}</td></tr>)}</tbody></table></div></section></>}
    <footer><span>Limites ilustrativos; confirme os critérios aplicáveis ao restaurante.</span><span>FrioLog · API em memória</span></footer></main>;
}
