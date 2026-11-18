#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <LiquidCrystal.h>
#include <WiFiClient.h>
#include "wifi-config.h"

// Ligações confirmadas do LCD1602:
// RS <- D1, E <- D4, D4 <- D5, D5 <- D6, D6 <- D7, D7 <- D0.
// LiquidCrystal(rs, enable, d4, d5, d6, d7)
LiquidCrystal lcd(D1, D4, D5, D6, D7, D0);

// Não use localhost: para o ESP, localhost é o próprio ESP.
// Troque pelo IP IPv4 da máquina que está rodando a API Nest.
const char* API_URL = "http://192.168.128.72:3011/leituras";
const char* FREEZER_ID = "freezer-01";

const int PINO_LM35 = A0;
const unsigned long READ_INTERVAL_MS = 2UL * 1000UL;
const unsigned long SEND_INTERVAL_MS = 30UL * 1000UL;
unsigned long lastReadAt = 0;
unsigned long lastSendAt = 0;
float temperatureC = 0;
int lastApiStatus = 0;

void showStatus(const char* firstLine, const char* secondLine) {
  lcd.clear();
  lcd.setCursor(0, 0);
  lcd.print(firstLine);
  lcd.setCursor(0, 1);
  lcd.print(secondLine);
}

void connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  showStatus("Conectando WiFi", "Aguarde...");

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    attempts++;
  }

  if (WiFi.status() != WL_CONNECTED) {
    showStatus("Falha no WiFi", "Tente novamente");
    return;
  }

  showStatus("WiFi conectado", WiFi.localIP().toString().c_str());
  delay(1200);
}

float readTemperature() {
  int analogReading = analogRead(PINO_LM35);
  // Válido para NodeMCU DevKit, cujo A0 mapeia 0–3,3 V.
  float voltage = (analogReading * 3.3) / 1023.0;
  return voltage * 100.0; // LM35: 10 mV por grau Celsius.
}

void updateDisplay() {
  char firstLine[17];
  snprintf(firstLine, sizeof(firstLine), "Temp: %.1f C", temperatureC);

  char secondLine[17];
  if (WiFi.status() != WL_CONNECTED) {
    snprintf(secondLine, sizeof(secondLine), "WiFi desconect.");
  } else if (lastApiStatus >= 200 && lastApiStatus < 300) {
    snprintf(secondLine, sizeof(secondLine), "API OK: %d", lastApiStatus);
  } else if (lastApiStatus < 0) {
    snprintf(secondLine, sizeof(secondLine), "API falhou: %d", lastApiStatus);
  } else {
    snprintf(secondLine, sizeof(secondLine), "Aguard. envio");
  }
  showStatus(firstLine, secondLine);
}

void sendReading() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWifi();
  }

  if (WiFi.status() != WL_CONNECTED) {
    lastApiStatus = -1;
    return;
  }

  WiFiClient client;
  HTTPClient http;
  http.begin(client, API_URL);
  http.addHeader("Content-Type", "application/json");

  String body = "{\"freezerId\":\"";
  body += FREEZER_ID;
  body += "\",\"temperaturaC\":";
  body += String(temperatureC, 1);
  body += "}";
  lastApiStatus = http.POST(body);
  http.end();

  Serial.print("POST API: ");
  Serial.println(lastApiStatus);
}

void setup() {
  lcd.begin(16, 2);
  showStatus("FrioLog", "Iniciando...");
  connectWifi();
  temperatureC = readTemperature();
  sendReading();
  updateDisplay();
  lastReadAt = millis();
  lastSendAt = millis();
}

void loop() {
  unsigned long now = millis();

  if (now - lastReadAt >= READ_INTERVAL_MS) {
    temperatureC = readTemperature();
    Serial.print("Temperatura: ");
    Serial.print(temperatureC, 1);
    Serial.println(" C");
    updateDisplay();
    lastReadAt = now;
  }

  if (now - lastSendAt >= SEND_INTERVAL_MS) {
    sendReading();
    updateDisplay();
    lastSendAt = now;
  }
}
