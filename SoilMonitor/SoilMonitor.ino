#include <WiFi.h>
#include <WebServer.h>
#include <LittleFS.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// --- Wi-Fi Credentials ---
const char* ssid = "REPLACE_WITH_YOUR_SSID";
const char* password = "REPLACE_WITH_YOUR_PASSWORD";

WebServer server(80);

// --- Pin Definitions ---
#define ONE_WIRE_BUS 4
#define MOISTURE_PIN 32
#define PH_PIN 33

OneWire oneWire(ONE_WIRE_BUS);
DallasTemperature tempSensor(&oneWire);

float temperatureC = 0.0;
int moisturePercent = 0;
float phValue = 0.0;

// --- Sensor Reading ---
void readSensors() {
  tempSensor.requestTemperatures();
  temperatureC = tempSensor.getTempCByIndex(0);

  int moistureRaw = analogRead(MOISTURE_PIN);
  moisturePercent = map(moistureRaw, 4095, 1500, 0, 100); 
  if (moisturePercent > 100) moisturePercent = 100;
  if (moisturePercent < 0) moisturePercent = 0;

  int phRaw = analogRead(PH_PIN);
  float voltage = phRaw * (3.3 / 4095.0);
  phValue = 3.5 * voltage; // Adjust calibration here
}

void setup() {
  Serial.begin(115200);
  tempSensor.begin();

  // Initialize LittleFS to read the HTML file
  if(!LittleFS.begin(true)){
    Serial.println("An Error has occurred while mounting LittleFS");
    return;
  }

  // Connect to Wi-Fi
  WiFi.begin(ssid, password);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.print(".");
  }
  Serial.println("\nConnected! IP Address: ");
  Serial.println(WiFi.localIP());

  // Route 1: Serve the index.html file from flash memory
  server.on("/", HTTP_GET, []() {
    File file = LittleFS.open("/index.html", "r");
    if (!file) {
      server.send(500, "text/plain", "File not found. Did you upload the data folder?");
      return;
    }
    server.streamFile(file, "text/html");
    file.close();
  });

  // Route 2: Serve the live sensor data as JSON
  server.on("/data", HTTP_GET, []() {
    readSensors();
    String json = "{\"temperature\":" + String(temperatureC) + ", \"moisture\":" + String(moisturePercent) + ", \"ph\":" + String(phValue) + "}";
    server.send(200, "application/json", json);
  });

  server.begin();
}

void loop() {
  server.handleClient();
}
