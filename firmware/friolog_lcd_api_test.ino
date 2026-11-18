#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <LiquidCrystal.h>
#include <WiFiClient.h>

// Mantém exatamente as ligações do LCD que já funcionaram no protótipo.
LiquidCrystal lcd(D1, D2, D5, D6, D7, D3);

const char* WIFI_SSID = "SEU_WIFI";
const char* WIFI_PASSWORD = "SUA_SENHA";

// Não use localhost: para o ESP, localhost é o próprio ESP.
// Troque pelo IP IPv4 da máquina que está rodando a API Nest.
const char* API_URL = "http://192.168.130.157:3011/leituras";
const char* FREEZER_ID = "freezer-01";

const unsigned long SEND_INTERVAL_MS = 30UL * 1000UL;
unsigned long lastSendAt = 0;
float testTemperatureC = -18.4;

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

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
  }

  showStatus("WiFi conectado", WiFi.localIP().toString().c_str());
  delay(1200);
}

void sendReading() {
  if (WiFi.status() != WL_CONNECTED) {
    connectWifi();
  }

  WiFiClient client;
  HTTPClient http;
  http.begin(client, API_URL);
  http.addHeader("Content-Type", "application/json");

  String body = "{\"freezerId\":\"";
  body += FREEZER_ID;
  body += "\",\"temperaturaC\":";
  body += String(testTemperatureC, 1);
  body += "}";
  int statusCode = http.POST(body);
  http.end();

  char firstLine[17];
  snprintf(firstLine, sizeof(firstLine), "Temp: %.1f C", testTemperatureC);

  char secondLine[17];
  if (statusCode >= 200 && statusCode < 300) {
    snprintf(secondLine, sizeof(secondLine), "API OK: %d", statusCode);
  } else {
    snprintf(secondLine, sizeof(secondLine), "API falhou: %d", statusCode);
  }
  showStatus(firstLine, secondLine);
}

void setup() {
  lcd.begin(16, 2);
  showStatus("FrioLog", "Iniciando...");
  connectWifi();
  sendReading();
  lastSendAt = millis();
}

void loop() {
  if (millis() - lastSendAt >= SEND_INTERVAL_MS) {
    sendReading();
    lastSendAt = millis();
  }
}
