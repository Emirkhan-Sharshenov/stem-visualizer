// A short Arduino sketch for each part: how it is wired up in code.
import type { PartId } from './robotParts';

type T2 = { ru: string; en: string };

export const PART_CODE: Partial<Record<PartId, T2>> = {
  arduino: {
    ru: `void setup() {          // один раз при включении
  pinMode(13, OUTPUT);   // вывод 13 — выход (там светодиод)
  Serial.begin(9600);    // связь с компьютером
}

void loop() {            // по кругу, пока есть питание
  digitalWrite(13, HIGH);  // 5 В — светодиод горит
  delay(500);              // ждать 0,5 с
  digitalWrite(13, LOW);   // 0 В — погас
  delay(500);
}`,
    en: `void setup() {          // once, at power-on
  pinMode(13, OUTPUT);   // pin 13 is an output (an LED is there)
  Serial.begin(9600);    // talk to the computer
}

void loop() {            // round and round while powered
  digitalWrite(13, HIGH);  // 5 V: the LED is on
  delay(500);              // wait 0.5 s
  digitalWrite(13, LOW);   // 0 V: off
  delay(500);
}`,
  },
  driver: {
    ru: `const int ENA = 5, IN1 = 7, IN2 = 8;

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
}

// power: −255…255, знак — направление
void leftMotor(int power) {
  digitalWrite(IN1, power > 0);
  digitalWrite(IN2, power < 0);
  analogWrite(ENA, abs(power));   // ШИМ: доля времени, когда ток включён
}

void loop() {
  leftMotor(180);  delay(1000);   // вперёд на 70 %
  leftMotor(-180); delay(1000);   // назад
}`,
    en: `const int ENA = 5, IN1 = 7, IN2 = 8;

void setup() {
  pinMode(ENA, OUTPUT); pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT);
}

// power: −255…255, the sign is the direction
void leftMotor(int power) {
  digitalWrite(IN1, power > 0);
  digitalWrite(IN2, power < 0);
  analogWrite(ENA, abs(power));   // PWM: the share of time the current is on
}

void loop() {
  leftMotor(180);  delay(1000);   // forward at 70 %
  leftMotor(-180); delay(1000);   // back
}`,
  },
  motor: {
    ru: `// Энкодер: диск с прорезями на валу и оптопара.
// Каждая прорезь — импульс на выводе 2.
volatile long ticks = 0;
const int SLOTS = 20;        // прорезей на оборот
const float WHEEL = 20.4;    // см за оборот колеса

void count() { ticks++; }

void setup() {
  attachInterrupt(digitalPinToInterrupt(2), count, RISING);
  Serial.begin(9600);
}

void loop() {
  float cm = ticks / (float)SLOTS * WHEEL;
  Serial.println(cm);        // сколько проехало колесо
  delay(200);
}`,
    en: `// Encoder: a slotted disc on the shaft and an optical gate.
// Every slot is a pulse on pin 2.
volatile long ticks = 0;
const int SLOTS = 20;        // slots per turn
const float WHEEL = 20.4;    // cm per wheel turn

void count() { ticks++; }

void setup() {
  attachInterrupt(digitalPinToInterrupt(2), count, RISING);
  Serial.begin(9600);
}

void loop() {
  float cm = ticks / (float)SLOTS * WHEEL;
  Serial.println(cm);        // how far the wheel has rolled
  delay(200);
}`,
  },
  sonar: {
    ru: `const int TRIG = 2, ECHO = 3;

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

float distanceCm() {
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);  // щелчок
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECHO, HIGH, 30000);  // мкс до эха
  return t * 0.0343 / 2;                // s = v·t/2
}

void loop() {
  Serial.println(distanceCm());
  delay(100);                            // ~10 замеров в секунду
}`,
    en: `const int TRIG = 2, ECHO = 3;

void setup() {
  pinMode(TRIG, OUTPUT); pinMode(ECHO, INPUT);
  Serial.begin(9600);
}

float distanceCm() {
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);  // the click
  digitalWrite(TRIG, LOW);
  long t = pulseIn(ECHO, HIGH, 30000);  // µs to the echo
  return t * 0.0343 / 2;                // s = v·t/2
}

void loop() {
  Serial.println(distanceCm());
  delay(100);                            // ~10 readings a second
}`,
  },
  servo: {
    ru: `#include <Servo.h>
Servo head;

void setup() {
  head.attach(11);          // сигнальный провод на D11
}

void loop() {               // «радар»: качаем голову
  for (int a = 30; a <= 150; a += 5) { head.write(a); delay(30); }
  for (int a = 150; a >= 30; a -= 5) { head.write(a); delay(30); }
}`,
    en: `#include <Servo.h>
Servo head;

void setup() {
  head.attach(11);          // the signal wire on D11
}

void loop() {               // a "radar": sweep the head
  for (int a = 30; a <= 150; a += 5) { head.write(a); delay(30); }
  for (int a = 150; a >= 30; a -= 5) { head.write(a); delay(30); }
}`,
  },
  line: {
    ru: `void setup() { Serial.begin(9600); }

void loop() {
  int left  = analogRead(A0);   // 0…1023: чем темнее, тем больше
  int right = analogRead(A1);   // (у модуля TCRT5000 так)
  int e = left - right;         // ошибка для П-регулятора
  Serial.println(e);
  delay(20);
}`,
    en: `void setup() { Serial.begin(9600); }

void loop() {
  int left  = analogRead(A0);   // 0…1023: darker means higher
  int right = analogRead(A1);   // (that is how a TCRT5000 module reads)
  int e = left - right;         // the error for a P controller
  Serial.println(e);
  delay(20);
}`,
  },
  imu: {
    ru: `#include <Wire.h>
float angle = 0;
unsigned long last;

void setup() {
  Wire.begin();
  Wire.beginTransmission(0x68); Wire.write(0x6B); Wire.write(0);  // разбудить
  Wire.endTransmission();
  last = micros();
}

void loop() {
  Wire.beginTransmission(0x68); Wire.write(0x47); Wire.endTransmission(false);
  Wire.requestFrom(0x68, 2);
  int16_t raw = Wire.read() << 8 | Wire.read();   // ось Z гироскопа
  float w = raw / 131.0;                          // °/с
  float dt = (micros() - last) / 1e6;  last = micros();
  angle += w * dt;                                // угол = Σ ω·Δt
}`,
    en: `#include <Wire.h>
float angle = 0;
unsigned long last;

void setup() {
  Wire.begin();
  Wire.beginTransmission(0x68); Wire.write(0x6B); Wire.write(0);  // wake it up
  Wire.endTransmission();
  last = micros();
}

void loop() {
  Wire.beginTransmission(0x68); Wire.write(0x47); Wire.endTransmission(false);
  Wire.requestFrom(0x68, 2);
  int16_t raw = Wire.read() << 8 | Wire.read();   // the gyro's Z axis
  float w = raw / 131.0;                          // °/s
  float dt = (micros() - last) / 1e6;  last = micros();
  angle += w * dt;                                // angle = Σ ω·Δt
}`,
  },
  battery: {
    ru: `// Сколько осталось заряда: делитель напряжения 10 кОм + 10 кОм
// на A2 (6 В батареи → 3 В на входе, безопасно для 5-вольтового АЦП).
void loop() {
  float v = analogRead(A2) * 5.0 / 1023 * 2;   // ×2 — из-за делителя
  if (v < 4.6) Serial.println("Пора менять батарейки");
  delay(1000);
}`,
    en: `// How much charge is left: a 10 kΩ + 10 kΩ voltage divider
// into A2 (6 V from the battery → 3 V at the input, safe for a 5 V ADC).
void loop() {
  float v = analogRead(A2) * 5.0 / 1023 * 2;   // ×2 because of the divider
  if (v < 4.6) Serial.println("Time for new batteries");
  delay(1000);
}`,
  },
};
