// ============================================================
// RoboLearn - Circuit Data & Component Library
// Complete configurations for all 8 official robotics projects
// ============================================================

export const componentLibrary = {
  'arduino-uno': {
    image: '/assets/components/arduino-uno.png',
    type: 'arduino',
    name: 'Arduino Uno',
    category: 'Microcontrollers',
    description: 'ATmega328P-based microcontroller board with 14 digital I/O pins, 6 analog inputs, USB connection, and power jack.',
    width: 120,
    height: 160,
    color: '#3B82F6',
    pins: [
      { id: 'D0', name: 'Digital 0 (RX)', x: 0, y: 20, side: 'left' },
      { id: 'D1', name: 'Digital 1 (TX)', x: 0, y: 35, side: 'left' },
      { id: 'D2', name: 'Digital 2', x: 0, y: 50, side: 'left' },
      { id: 'D3', name: 'Digital 3 (PWM)', x: 0, y: 65, side: 'left' },
      { id: 'D4', name: 'Digital 4', x: 0, y: 80, side: 'left' },
      { id: 'D5', name: 'Digital 5 (PWM)', x: 0, y: 95, side: 'left' },
      { id: 'D6', name: 'Digital 6 (PWM)', x: 0, y: 110, side: 'left' },
      { id: 'D7', name: 'Digital 7', x: 0, y: 125, side: 'left' },
      { id: 'D8', name: 'Digital 8', x: 120, y: 20, side: 'right' },
      { id: 'D9', name: 'Digital 9 (PWM)', x: 120, y: 35, side: 'right' },
      { id: 'D10', name: 'Digital 10 (PWM)', x: 120, y: 50, side: 'right' },
      { id: 'D11', name: 'Digital 11 (PWM)', x: 120, y: 65, side: 'right' },
      { id: 'D12', name: 'Digital 12', x: 120, y: 80, side: 'right' },
      { id: 'D13', name: 'Digital 13', x: 120, y: 95, side: 'right' },
      { id: 'GND', name: 'GND', x: 120, y: 110, side: 'right' },
      { id: '5V', name: '5V', x: 120, y: 125, side: 'right' },
      { id: 'A0', name: 'Analog A0', x: 30, y: 160, side: 'bottom' },
      { id: 'A1', name: 'Analog A1', x: 50, y: 160, side: 'bottom' },
      { id: 'A2', name: 'Analog A2', x: 70, y: 160, side: 'bottom' },
      { id: 'A3', name: 'Analog A3', x: 90, y: 160, side: 'bottom' },
      { id: 'SDA', name: 'SDA (A4)', x: 30, y: 0, side: 'top' },
      { id: 'SCL', name: 'SCL (A5)', x: 50, y: 0, side: 'top' },
      { id: 'VIN', name: 'VIN', x: 70, y: 0, side: 'top' },
      { id: 'GND2', name: 'GND', x: 90, y: 0, side: 'top' },
    ],
  },
  'esp32': {
    image: '/assets/components/esp32.png',
    type: 'microcontroller',
    name: 'ESP32-WROOM-32D',
    category: 'Microcontrollers',
    description: 'High-performance 32-bit dual-core MCU with Wi-Fi, Bluetooth BLE, and rich peripheral interfaces.',
    width: 110,
    height: 170,
    color: '#1E2024',
    pins: [
      { id: '3V3', name: '3.3V Power Out', x: 0, y: 22, side: 'left' },
      { id: 'EN', name: 'Enable / Reset', x: 0, y: 31, side: 'left' },
      { id: 'GPIO36', name: 'VP / GPIO36', x: 0, y: 40, side: 'left' },
      { id: 'GPIO39', name: 'VN / GPIO39', x: 0, y: 49, side: 'left' },
      { id: 'GPIO34', name: 'GPIO34 (Gas AO)', x: 0, y: 58, side: 'left' },
      { id: 'GPIO35', name: 'GPIO35', x: 0, y: 67, side: 'left' },
      { id: 'GPIO32', name: 'GPIO32 (Servo R Foot)', x: 0, y: 76, side: 'left' },
      { id: 'GPIO33', name: 'GPIO33 (Buzzer)', x: 0, y: 85, side: 'left' },
      { id: 'GPIO25', name: 'GPIO25 (ENA / L Leg)', x: 0, y: 94, side: 'left' },
      { id: 'GPIO26', name: 'GPIO26 (IN1 / R Leg)', x: 0, y: 103, side: 'left' },
      { id: 'GPIO27', name: 'GPIO27 (IN2 / L Foot)', x: 0, y: 112, side: 'left' },
      { id: 'GPIO14', name: 'GPIO14 (IN3 / Echo)', x: 0, y: 121, side: 'left' },
      { id: 'GPIO12', name: 'GPIO12 (IN4 / Trig)', x: 0, y: 130, side: 'left' },
      { id: 'GND', name: 'GND', x: 0, y: 139, side: 'left' },
      { id: 'GPIO13', name: 'GPIO13 (ENB / Buzzer)', x: 0, y: 148, side: 'left' },
      { id: 'VIN', name: 'VIN (5V Supply)', x: 110, y: 22, side: 'right' },
      { id: 'GND2', name: 'GND', x: 110, y: 31, side: 'right' },
      { id: 'GPIO23', name: 'GPIO23 (DIN / Echo)', x: 110, y: 40, side: 'right' },
      { id: 'GPIO22', name: 'GPIO22 (I2C SCL)', x: 110, y: 49, side: 'right' },
      { id: 'GPIO21', name: 'GPIO21 (I2C SDA)', x: 110, y: 58, side: 'right' },
      { id: 'GPIO19', name: 'GPIO19 (Trig Rear)', x: 110, y: 67, side: 'right' },
      { id: 'GPIO18', name: 'GPIO18 (CLK / Echo)', x: 110, y: 76, side: 'right' },
      { id: 'GPIO5', name: 'GPIO5 (CS / Trig)', x: 110, y: 85, side: 'right' },
      { id: 'GPIO4', name: 'GPIO4 (DHT22 DATA)', x: 110, y: 94, side: 'right' },
      { id: 'GPIO2', name: 'GPIO2', x: 110, y: 103, side: 'right' },
      { id: 'GPIO15', name: 'GPIO15', x: 110, y: 112, side: 'right' },
    ],
  },
  'nodemcu-esp8266': {
    image: '/assets/components/nodemcu-esp8266.png',
    type: 'microcontroller',
    name: 'NodeMCU ESP8266',
    category: 'Microcontrollers',
    description: 'Wi-Fi enabled IoT microcontroller board with 10 GPIOs and integrated TCP/IP stack.',
    width: 100,
    height: 140,
    color: '#18181B',
    pins: [
      { id: 'D1', name: 'GPIO5 (D1)', x: 0, y: 25, side: 'left' },
      { id: 'D2', name: 'GPIO4 (D2)', x: 0, y: 40, side: 'left' },
      { id: 'D3', name: 'GPIO0 (D3)', x: 0, y: 55, side: 'left' },
      { id: 'D4', name: 'GPIO2 (D4)', x: 0, y: 70, side: 'left' },
      { id: '3V3', name: '3.3V', x: 0, y: 85, side: 'left' },
      { id: 'GND', name: 'GND', x: 0, y: 100, side: 'left' },
      { id: 'VIN', name: 'VIN (5V)', x: 100, y: 25, side: 'right' },
      { id: 'D5', name: 'GPIO14 (D5)', x: 100, y: 40, side: 'right' },
      { id: 'D6', name: 'GPIO12 (D6)', x: 100, y: 55, side: 'right' },
      { id: 'D7', name: 'GPIO13 (D7)', x: 100, y: 70, side: 'right' },
      { id: 'D8', name: 'GPIO15 (D8)', x: 100, y: 85, side: 'right' },
      { id: 'GND2', name: 'GND', x: 100, y: 100, side: 'right' },
    ],
  },
  'arduino-motor-shield': {
    image: '/assets/components/arduino-motor-shield.png',
    type: 'shield',
    name: 'Arduino Motor Shield',
    category: 'Motor Drivers',
    description: 'L293D motor driver shield supporting 4 DC motors, 2 stepper motors, and 2 servo motors.',
    width: 130,
    height: 130,
    color: '#0284C7',
    pins: [
      { id: 'M1_A', name: 'Motor 1 (+)', x: 0, y: 25, side: 'left' },
      { id: 'M1_B', name: 'Motor 1 (-)', x: 0, y: 38, side: 'left' },
      { id: 'M2_A', name: 'Motor 2 (+)', x: 0, y: 58, side: 'left' },
      { id: 'M2_B', name: 'Motor 2 (-)', x: 0, y: 71, side: 'left' },
      { id: 'EXT_PWR_POS', name: 'EXT PWR (+)', x: 0, y: 100, side: 'left' },
      { id: 'EXT_PWR_GND', name: 'EXT PWR (GND)', x: 0, y: 115, side: 'left' },
      { id: 'M3_A', name: 'Motor 3 (+)', x: 130, y: 25, side: 'right' },
      { id: 'M3_B', name: 'Motor 3 (-)', x: 130, y: 38, side: 'right' },
      { id: 'M4_A', name: 'Motor 4 (+)', x: 130, y: 58, side: 'right' },
      { id: 'M4_B', name: 'Motor 4 (-)', x: 130, y: 71, side: 'right' },
      { id: 'SERVO1', name: 'Servo 1 Sig', x: 45, y: 0, side: 'top' },
      { id: 'SERVO2', name: 'Servo 2 Sig', x: 60, y: 0, side: 'top' },
      { id: '5V', name: '5V Out', x: 40, y: 130, side: 'bottom' },
      { id: 'GND', name: 'GND', x: 65, y: 130, side: 'bottom' },
      { id: 'TRIG', name: 'Trig (A0)', x: 80, y: 130, side: 'bottom' },
      { id: 'ECHO', name: 'Echo (A1)', x: 95, y: 130, side: 'bottom' },
      { id: 'IR_LEFT', name: 'Left IR (A2)', x: 110, y: 130, side: 'bottom' },
      { id: 'IR_RIGHT', name: 'Right IR (A3)', x: 120, y: 130, side: 'bottom' },
    ],
  },
  'ultrasonic-hcsr04': {
    image: '/assets/components/ultrasonic-hcsr04.png',
    type: 'sensor',
    name: 'HC-SR04 Ultrasonic',
    category: 'Sensors',
    description: 'Ultrasonic distance sensor with 2cm-400cm range using ultrasonic sound pulses.',
    width: 100,
    height: 60,
    color: '#10B981',
    pins: [
      { id: 'VCC', name: 'VCC (5V)', x: 15, y: 60, side: 'bottom' },
      { id: 'TRIG', name: 'Trigger', x: 40, y: 60, side: 'bottom' },
      { id: 'ECHO', name: 'Echo', x: 65, y: 60, side: 'bottom' },
      { id: 'GND', name: 'GND', x: 90, y: 60, side: 'bottom' },
    ],
  },
  'ir-sensor': {
    image: '/assets/components/ir-sensor.png',
    type: 'sensor',
    name: 'IR Proximity/Tracking Sensor',
    category: 'Sensors',
    description: 'Infrared reflective sensor module for line following and obstacle detection.',
    width: 60,
    height: 40,
    color: '#059669',
    pins: [
      { id: 'VCC', name: 'VCC (5V)', x: 0, y: 10, side: 'left' },
      { id: 'GND', name: 'GND', x: 0, y: 20, side: 'left' },
      { id: 'OUT', name: 'Digital Out', x: 0, y: 30, side: 'left' },
    ],
  },
  'dht22': {
    image: '/assets/components/dht22.png',
    type: 'sensor',
    name: 'DHT22 Temp & Humidity',
    category: 'Sensors',
    description: 'Precision digital temperature and humidity sensor with single-bus digital output.',
    width: 75,
    height: 100,
    color: '#F3F4F6',
    pins: [
      { id: 'VCC', name: 'VCC (3.3V-5V)', x: 15, y: 100, side: 'bottom' },
      { id: 'DATA', name: 'DATA Output', x: 35, y: 100, side: 'bottom' },
      { id: 'NC', name: 'NC (Empty)', x: 50, y: 100, side: 'bottom' },
      { id: 'GND', name: 'GND', x: 65, y: 100, side: 'bottom' },
    ],
  },
  'mq2-gas-sensor': {
    image: '/assets/components/mq2-gas-sensor.png',
    type: 'sensor',
    name: 'MQ-2 Gas Sensor',
    category: 'Sensors',
    description: 'Gas sensor for combustible gas and smoke detection with analog voltage output.',
    width: 90,
    height: 105,
    color: '#0284C7',
    pins: [
      { id: 'VCC', name: 'VCC (5V)', x: 18, y: 105, side: 'bottom' },
      { id: 'GND', name: 'GND', x: 38, y: 105, side: 'bottom' },
      { id: 'DO', name: 'Digital Out', x: 55, y: 105, side: 'bottom' },
      { id: 'AO', name: 'Analog Out', x: 75, y: 105, side: 'bottom' },
    ],
  },
  'max7219-matrix': {
    image: '/assets/components/max7219-matrix.png',
    type: 'display',
    name: '8x8 LED Matrix (MAX7219)',
    category: 'Displays',
    description: '8x8 red LED dot matrix display module with serial MAX7219 driver interface.',
    width: 100,
    height: 100,
    color: '#1E3A8A',
    pins: [
      { id: 'VCC', name: 'VCC (5V)', x: 20, y: 100, side: 'bottom' },
      { id: 'GND', name: 'GND', x: 38, y: 100, side: 'bottom' },
      { id: 'DIN', name: 'DIN (Data)', x: 55, y: 100, side: 'bottom' },
      { id: 'CS', name: 'CS (Chip Select)', x: 72, y: 100, side: 'bottom' },
      { id: 'CLK', name: 'CLK (Clock)', x: 88, y: 100, side: 'bottom' },
    ],
  },
  'l298n-motor-driver': {
    image: '/assets/components/l298n-motor-driver.png',
    type: 'motor-driver',
    name: 'L298N Motor Driver',
    category: 'Motor Drivers',
    description: 'Dual H-Bridge motor driver module for controlling speed and direction of 2 DC motors.',
    width: 110,
    height: 110,
    color: '#EF4444',
    pins: [
      { id: 'OUT1', name: 'Motor A Out 1', x: 0, y: 25, side: 'left' },
      { id: 'OUT2', name: 'Motor A Out 2', x: 0, y: 45, side: 'left' },
      { id: '12V', name: '12V Power In', x: 0, y: 70, side: 'left' },
      { id: 'GND_PWR', name: 'GND (Power)', x: 0, y: 85, side: 'left' },
      { id: '5V_OUT', name: '5V Logic Out', x: 0, y: 100, side: 'left' },
      { id: 'OUT3', name: 'Motor B Out 3', x: 110, y: 25, side: 'right' },
      { id: 'OUT4', name: 'Motor B Out 4', x: 110, y: 45, side: 'right' },
      { id: 'ENA', name: 'Enable A (PWM)', x: 20, y: 110, side: 'bottom' },
      { id: 'IN1', name: 'Input 1', x: 35, y: 110, side: 'bottom' },
      { id: 'IN2', name: 'Input 2', x: 50, y: 110, side: 'bottom' },
      { id: 'IN3', name: 'Input 3', x: 65, y: 110, side: 'bottom' },
      { id: 'IN4', name: 'Input 4', x: 80, y: 110, side: 'bottom' },
      { id: 'ENB', name: 'Enable B (PWM)', x: 95, y: 110, side: 'bottom' },
    ],
  },
  'ibt-2-driver': {
    image: '/assets/components/ibt-2-driver.png',
    type: 'motor-driver',
    name: 'IBT-2 43A Motor Driver',
    category: 'Motor Drivers',
    description: 'High-power 43A BTS7960 H-Bridge driver with aluminum heatsink for high current motors.',
    width: 105,
    height: 105,
    color: '#1E40AF',
    pins: [
      { id: 'B_POS', name: 'Battery (+)', x: 22, y: 0, side: 'top' },
      { id: 'B_NEG', name: 'Battery (GND)', x: 42, y: 0, side: 'top' },
      { id: 'M_POS', name: 'Motor (+)', x: 65, y: 0, side: 'top' },
      { id: 'M_NEG', name: 'Motor (-)', x: 85, y: 0, side: 'top' },
      { id: 'VCC', name: 'Logic 5V', x: 25, y: 105, side: 'bottom' },
      { id: 'GND', name: 'Logic GND', x: 40, y: 105, side: 'bottom' },
      { id: 'RPWM', name: 'RPWM (Forward)', x: 60, y: 105, side: 'bottom' },
      { id: 'LPWM', name: 'LPWM (Reverse)', x: 80, y: 105, side: 'bottom' },
    ],
  },
  'dc-gear-motor': {
    image: '/assets/components/dc-gear-motor.png',
    type: 'actuator',
    name: 'DC Gear Motor (TT Motor)',
    category: 'Actuators',
    description: 'Geared TT DC motor (3-6V) with high torque gearbox for mobile robot wheels.',
    width: 80,
    height: 50,
    color: '#F59E0B',
    pins: [
      { id: 'POS', name: 'Terminal +', x: 0, y: 15, side: 'left' },
      { id: 'NEG', name: 'Terminal -', x: 0, y: 35, side: 'left' },
    ],
  },
  'servo-sg90': {
    image: '/assets/components/servo-sg90.png',
    type: 'actuator',
    name: 'SG90 Micro Servo',
    category: 'Actuators',
    description: '9g micro servo motor with 180-degree rotation for angular positioning.',
    width: 70,
    height: 60,
    color: '#3B82F6',
    pins: [
      { id: 'GND', name: 'GND (Brown/Black)', x: 15, y: 60, side: 'bottom' },
      { id: 'VCC', name: 'VCC 5V (Red)', x: 35, y: 60, side: 'bottom' },
      { id: 'SIG', name: 'Signal (Orange/Yellow)', x: 55, y: 60, side: 'bottom' },
    ],
  },
  'bluetooth-hc05': {
    image: '/assets/components/bluetooth-hc05.png',
    type: 'communication',
    name: 'HC-05 Bluetooth Module',
    category: 'Communication',
    description: 'Serial Bluetooth 2.0 transceiver for wireless UART communication.',
    width: 70,
    height: 90,
    color: '#06B6D4',
    pins: [
      { id: 'STATE', name: 'State', x: 10, y: 90, side: 'bottom' },
      { id: 'RXD', name: 'RXD', x: 22, y: 90, side: 'bottom' },
      { id: 'TXD', name: 'TXD', x: 34, y: 90, side: 'bottom' },
      { id: 'GND', name: 'GND', x: 46, y: 90, side: 'bottom' },
      { id: 'VCC', name: 'VCC (5V)', x: 58, y: 90, side: 'bottom' },
    ],
  },
  'fs-ia6-receiver': {
    image: '/assets/components/fs-ia6-receiver.png',
    type: 'communication',
    name: 'FlySky FS-iA6 Receiver',
    category: 'Communication',
    description: '6-channel 2.4GHz AFHDS 2A receiver for high performance RC vehicle teleoperation.',
    width: 110,
    height: 70,
    color: '#18181B',
    pins: [
      { id: 'CH1_SIG', name: 'CH1 Signal (Steering)', x: 110, y: 20, side: 'right' },
      { id: 'CH2_SIG', name: 'CH2 Signal (Throttle)', x: 110, y: 35, side: 'right' },
      { id: 'VCC', name: 'Power (+5V)', x: 110, y: 50, side: 'right' },
      { id: 'GND', name: 'Ground (GND)', x: 110, y: 62, side: 'right' },
    ],
  },
  'buck-converter': {
    image: '/assets/components/buck-converter.png',
    type: 'power',
    name: 'LM2596 Buck Converter',
    category: 'Power',
    description: 'DC-DC step-down buck converter stepping 12V down to regulated 5V logic power.',
    width: 90,
    height: 60,
    color: '#0284C7',
    pins: [
      { id: 'IN_POS', name: 'IN+ (+12V)', x: 0, y: 18, side: 'left' },
      { id: 'IN_NEG', name: 'IN- (GND)', x: 0, y: 42, side: 'left' },
      { id: 'OUT_POS', name: 'OUT+ (+5V)', x: 90, y: 18, side: 'right' },
      { id: 'OUT_NEG', name: 'OUT- (GND)', x: 90, y: 42, side: 'right' },
    ],
  },
  'power-bank-module': {
    image: '/assets/components/power-bank-module.png',
    type: 'power',
    name: 'Power Bank Module',
    category: 'Power',
    description: 'Li-ion charging management board with synchronous 5V boost converter and dual USB output.',
    width: 120,
    height: 80,
    color: '#15803D',
    pins: [
      { id: 'B_POS', name: 'Battery Positive (B+)', x: 0, y: 22, side: 'left' },
      { id: 'B_NEG', name: 'Battery Negative (B-)', x: 0, y: 58, side: 'left' },
      { id: 'USB_5V', name: '5V USB Out (+)', x: 120, y: 26, side: 'right' },
      { id: 'USB_GND', name: 'USB Out (GND)', x: 120, y: 58, side: 'right' },
    ],
  },
  '18650-cell': {
    image: '/assets/components/18650-cell.png',
    type: 'power',
    name: '3.7V 18650 Li-ion Cell',
    category: 'Power',
    description: 'Rechargeable 3.7V cylindrical lithium-ion cell for high-capacity portable energy storage.',
    width: 40,
    height: 110,
    color: '#0284C7',
    pins: [
      { id: 'POSITIVE', name: 'Positive (+)', x: 20, y: 0, side: 'top' },
      { id: 'NEGATIVE', name: 'Negative (-)', x: 20, y: 110, side: 'bottom' },
    ],
  },
  'battery-18650-pack': {
    image: '/assets/components/battery-18650-pack.png',
    type: 'power',
    name: '3x 18650 Battery Pack',
    category: 'Power',
    description: '3-cell lithium-ion battery pack supplying 11.1V - 12.6V high-current motor power.',
    width: 100,
    height: 110,
    color: '#18181B',
    pins: [
      { id: 'POSITIVE', name: 'Positive (+ Red)', x: 20, y: 110, side: 'bottom' },
      { id: 'NEGATIVE', name: 'Negative (- Black)', x: 80, y: 110, side: 'bottom' },
    ],
  },
  'toggle-switch': {
    image: '/assets/components/toggle-switch.png',
    type: 'switch',
    name: 'Power Toggle Switch',
    category: 'Power',
    description: 'SPST toggle power switch for isolating battery power.',
    width: 50,
    height: 50,
    color: '#EF4444',
    pins: [
      { id: 'PIN1', name: 'Terminal 1', x: 15, y: 50, side: 'bottom' },
      { id: 'PIN2', name: 'Terminal 2', x: 35, y: 50, side: 'bottom' },
    ],
  },
  'mpu6050': {
    image: '/assets/components/mpu6050.png',
    type: 'sensor',
    name: 'MPU6050 IMU',
    category: 'Sensors',
    description: '6-axis motion tracking sensor with 3-axis gyroscope and 3-axis accelerometer.',
    width: 70,
    height: 50,
    color: '#8B5CF6',
    pins: [
      { id: 'VCC', name: 'VCC (3.3V-5V)', x: 0, y: 10, side: 'left' },
      { id: 'GND', name: 'GND', x: 0, y: 20, side: 'left' },
      { id: 'SCL', name: 'SCL (I2C Clock)', x: 0, y: 30, side: 'left' },
      { id: 'SDA', name: 'SDA (I2C Data)', x: 0, y: 40, side: 'left' },
    ],
  },
  'buzzer': {
    image: '/assets/components/buzzer.png',
    type: 'actuator',
    name: 'Active Buzzer',
    category: 'Actuators',
    description: 'Piezoelectric audio buzzer for sound alerts and musical feedback.',
    width: 50,
    height: 50,
    color: '#4B5563',
    pins: [
      { id: 'POS', name: 'Positive (+)', x: 15, y: 50, side: 'bottom' },
      { id: 'NEG', name: 'Negative (-)', x: 35, y: 50, side: 'bottom' },
    ],
  },
  '9v-battery': {
    image: '/assets/components/9v-battery.png',
    type: 'power',
    name: '9V Battery',
    category: 'Power',
    description: 'Standard 9V PP3 alkaline battery power source for logic or motors.',
    width: 50,
    height: 70,
    color: '#1F2937',
    pins: [
      { id: 'POSITIVE', name: 'Positive (+)', x: 15, y: 0, side: 'top' },
      { id: 'NEGATIVE', name: 'Negative (-)', x: 35, y: 0, side: 'top' },
    ],
  },
  'battery-connector': {
    image: '/assets/components/battery-connector.png',
    type: 'power',
    name: 'Battery Connector',
    category: 'Power',
    description: '9V battery snap connector with color-coded leads.',
    width: 45,
    height: 35,
    color: '#374151',
    pins: [
      { id: 'RED', name: 'Positive (Red)', x: 10, y: 35, side: 'bottom' },
      { id: 'BLACK', name: 'Negative (Black)', x: 35, y: 35, side: 'bottom' },
    ],
  },
  'breadboard': {
    image: '/assets/components/breadboard.png',
    type: 'breadboard',
    name: 'Half-Size Breadboard',
    category: 'Prototyping',
    description: '400-tie point solderless prototyping breadboard.',
    width: 140,
    height: 90,
    color: '#F8FAFC',
    pins: [],
  },
  'resistor-220': {
    image: '/assets/components/resistor-220.png',
    type: 'passive',
    name: '220Ω Resistor',
    category: 'Passives',
    description: '220 ohm current limiting resistor (1/4W, 5%).',
    width: 60,
    height: 25,
    color: '#D97706',
    pins: [
      { id: 'T1', name: 'Lead 1', x: 0, y: 12, side: 'left' },
      { id: 'T2', name: 'Lead 2', x: 60, y: 12, side: 'right' },
    ],
  },
};

/**
 * Configurations for the exact 8 projects matching the user requirements and reference diagrams.
 */
const circuitConfigurations = {
  // 1. Human following robot (PDF Page 8)
  'human-following-robot': {
    image: '/assets/components/arduino-motor-shield.png',
    referenceDiagram: '/assets/diagrams/human-following-robot.png',
    projectId: 'project-1',
    title: 'Human Following Robot Circuit',
    description:
      'Connect the Arduino Motor Shield, pan-tilt servo, HC-SR04 ultrasonic sensor, dual IR proximity sensors, and 4 DC drive motors.',
    initialComponents: [
      { id: 'comp-1', type: 'arduino-uno', x: 350, y: 200 },
      { id: 'comp-2', type: 'arduino-motor-shield', x: 350, y: 50 },
      { id: 'comp-3', type: 'servo-sg90', x: 170, y: 40 },
      { id: 'comp-4', type: 'ultrasonic-hcsr04', x: 360, y: 420 },
      { id: 'comp-5', type: 'ir-sensor', x: 680, y: 340 },
      { id: 'comp-6', type: 'ir-sensor', x: 680, y: 230 },
      { id: 'comp-7', type: 'dc-gear-motor', x: 60, y: 140 },
      { id: 'comp-8', type: 'dc-gear-motor', x: 60, y: 270 },
      { id: 'comp-9', type: 'dc-gear-motor', x: 740, y: 60 },
      { id: 'comp-10', type: 'dc-gear-motor', x: 740, y: 150 },
      { id: 'comp-11', type: 'toggle-switch', x: 210, y: 390 },
      { id: 'comp-12', type: '9v-battery', x: 70, y: 410 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-3', pinId: 'SIG' }, to: { componentId: 'comp-2', pinId: 'SERVO1' }, wireColor: 'yellow', description: 'Servo Signal to Motor Shield SERVO1 Header' },
      { from: { componentId: 'comp-3', pinId: 'VCC' }, to: { componentId: 'comp-2', pinId: '5V' }, wireColor: 'red', description: 'Servo VCC to 5V' },
      { from: { componentId: 'comp-3', pinId: 'GND' }, to: { componentId: 'comp-2', pinId: 'GND' }, wireColor: 'black', description: 'Servo GND to Common Ground' },
      { from: { componentId: 'comp-4', pinId: 'VCC' }, to: { componentId: 'comp-2', pinId: '5V' }, wireColor: 'red', description: 'Ultrasonic VCC to 5V' },
      { from: { componentId: 'comp-4', pinId: 'GND' }, to: { componentId: 'comp-2', pinId: 'GND' }, wireColor: 'black', description: 'Ultrasonic GND to Common Ground' },
      { from: { componentId: 'comp-4', pinId: 'TRIG' }, to: { componentId: 'comp-2', pinId: 'TRIG' }, wireColor: 'green', description: 'Ultrasonic TRIG to Shield A0' },
      { from: { componentId: 'comp-4', pinId: 'ECHO' }, to: { componentId: 'comp-2', pinId: 'ECHO' }, wireColor: 'blue', description: 'Ultrasonic ECHO to Shield A1' },
      { from: { componentId: 'comp-5', pinId: 'OUT' }, to: { componentId: 'comp-2', pinId: 'IR_LEFT' }, wireColor: 'purple', description: 'Left IR OUT to Shield A2' },
      { from: { componentId: 'comp-6', pinId: 'OUT' }, to: { componentId: 'comp-2', pinId: 'IR_RIGHT' }, wireColor: 'purple', description: 'Right IR OUT to Shield A3' },
      { from: { componentId: 'comp-7', pinId: 'POS' }, to: { componentId: 'comp-2', pinId: 'M1_A' }, wireColor: 'yellow', description: 'DC Motor 1 to Terminal M1+' },
      { from: { componentId: 'comp-7', pinId: 'NEG' }, to: { componentId: 'comp-2', pinId: 'M1_B' }, wireColor: 'green', description: 'DC Motor 1 to Terminal M1-' },
      { from: { componentId: 'comp-8', pinId: 'POS' }, to: { componentId: 'comp-2', pinId: 'M2_A' }, wireColor: 'yellow', description: 'DC Motor 2 to Terminal M2+' },
      { from: { componentId: 'comp-8', pinId: 'NEG' }, to: { componentId: 'comp-2', pinId: 'M2_B' }, wireColor: 'green', description: 'DC Motor 2 to Terminal M2-' },
      { from: { componentId: 'comp-9', pinId: 'POS' }, to: { componentId: 'comp-2', pinId: 'M3_A' }, wireColor: 'yellow', description: 'DC Motor 3 to Terminal M3+' },
      { from: { componentId: 'comp-9', pinId: 'NEG' }, to: { componentId: 'comp-2', pinId: 'M3_B' }, wireColor: 'green', description: 'DC Motor 3 to Terminal M3-' },
      { from: { componentId: 'comp-10', pinId: 'POS' }, to: { componentId: 'comp-2', pinId: 'M4_A' }, wireColor: 'yellow', description: 'DC Motor 4 to Terminal M4+' },
      { from: { componentId: 'comp-10', pinId: 'NEG' }, to: { componentId: 'comp-2', pinId: 'M4_B' }, wireColor: 'green', description: 'DC Motor 4 to Terminal M4-' },
      { from: { componentId: 'comp-12', pinId: 'POSITIVE' }, to: { componentId: 'comp-11', pinId: 'PIN1' }, wireColor: 'red', description: 'Battery (+) to Switch Pin 1' },
      { from: { componentId: 'comp-11', pinId: 'PIN2' }, to: { componentId: 'comp-2', pinId: 'EXT_PWR_POS' }, wireColor: 'red', description: 'Switch Pin 2 to Shield EXT PWR (+)' },
      { from: { componentId: 'comp-12', pinId: 'NEGATIVE' }, to: { componentId: 'comp-2', pinId: 'EXT_PWR_GND' }, wireColor: 'black', description: 'Battery (-) to Shield EXT PWR (GND)' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'power_on', description: 'Battery power switched on to Motor Shield and Arduino.' },
        { time: 1000, event: 'sensor_sweep', description: 'SG90 servo centers ultrasonic sensor; Left/Right IR sensors calibrated.' },
        { time: 2500, event: 'target_detected', description: 'Human target detected at 45cm forward. Control loop engaged.' },
        { time: 4000, event: 'following_forward', description: 'Motors M1-M4 drive forward maintaining target distance.' },
        { time: 5500, event: 'complete', description: 'Human following guidance active and responsive.' },
      ],
    },
  },

  // 2. Roboguard Rescue Rover (PDF Page 7)
  'roboguard-rescue-rover': {
    image: '/assets/components/esp32.png',
    referenceDiagram: '/assets/diagrams/roboguard-rescue-rover.png',
    projectId: 'project-2',
    title: 'Roboguard Rescue Rover Circuit',
    description:
      'Connect the ESP32-WROOM-32D with front and rear ultrasonic sensors, DHT22 climate sensor, MQ-2 gas sensor, MPU6050 IMU, buzzer, and L298N drive.',
    initialComponents: [
      { id: 'comp-1', type: 'esp32', x: 380, y: 220 },
      { id: 'comp-2', type: 'ultrasonic-hcsr04', x: 90, y: 40 },
      { id: 'comp-3', type: 'ultrasonic-hcsr04', x: 90, y: 160 },
      { id: 'comp-4', type: 'dht22', x: 280, y: 40 },
      { id: 'comp-5', type: 'mq2-gas-sensor', x: 440, y: 40 },
      { id: 'comp-6', type: 'mpu6050', x: 610, y: 40 },
      { id: 'comp-7', type: 'buzzer', x: 760, y: 50 },
      { id: 'comp-8', type: 'l298n-motor-driver', x: 150, y: 340 },
      { id: 'comp-9', type: 'dc-gear-motor', x: 40, y: 480 },
      { id: 'comp-10', type: 'dc-gear-motor', x: 320, y: 480 },
      { id: 'comp-11', type: 'battery-18650-pack', x: 580, y: 420 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-2', pinId: 'TRIG' }, to: { componentId: 'comp-1', pinId: 'GPIO5' }, wireColor: 'green', description: 'Front Ultrasonic TRIG to ESP32 GPIO 5' },
      { from: { componentId: 'comp-2', pinId: 'ECHO' }, to: { componentId: 'comp-1', pinId: 'GPIO18' }, wireColor: 'blue', description: 'Front Ultrasonic ECHO to ESP32 GPIO 18' },
      { from: { componentId: 'comp-3', pinId: 'TRIG' }, to: { componentId: 'comp-1', pinId: 'GPIO19' }, wireColor: 'green', description: 'Rear Ultrasonic TRIG to ESP32 GPIO 19' },
      { from: { componentId: 'comp-3', pinId: 'ECHO' }, to: { componentId: 'comp-1', pinId: 'GPIO23' }, wireColor: 'blue', description: 'Rear Ultrasonic ECHO to ESP32 GPIO 23' },
      { from: { componentId: 'comp-4', pinId: 'DATA' }, to: { componentId: 'comp-1', pinId: 'GPIO4' }, wireColor: 'purple', description: 'DHT22 DATA to ESP32 GPIO 4' },
      { from: { componentId: 'comp-4', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: '3V3' }, wireColor: 'red', description: 'DHT22 VCC to ESP32 3.3V' },
      { from: { componentId: 'comp-5', pinId: 'AO' }, to: { componentId: 'comp-1', pinId: 'GPIO34' }, wireColor: 'yellow', description: 'MQ-2 Gas AO to ESP32 GPIO 34 (ADC)' },
      { from: { componentId: 'comp-6', pinId: 'SDA' }, to: { componentId: 'comp-1', pinId: 'GPIO21' }, wireColor: 'green', description: 'MPU6050 SDA to ESP32 GPIO 21 (I2C)' },
      { from: { componentId: 'comp-6', pinId: 'SCL' }, to: { componentId: 'comp-1', pinId: 'GPIO22' }, wireColor: 'blue', description: 'MPU6050 SCL to ESP32 GPIO 22 (I2C)' },
      { from: { componentId: 'comp-7', pinId: 'POS' }, to: { componentId: 'comp-1', pinId: 'GPIO33' }, wireColor: 'red', description: 'Buzzer (+) to ESP32 GPIO 33' },
      { from: { componentId: 'comp-7', pinId: 'NEG' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Buzzer (-) to GND' },
      { from: { componentId: 'comp-8', pinId: 'ENA' }, to: { componentId: 'comp-1', pinId: 'GPIO25' }, wireColor: 'yellow', description: 'L298N ENA to ESP32 GPIO 25' },
      { from: { componentId: 'comp-8', pinId: 'IN1' }, to: { componentId: 'comp-1', pinId: 'GPIO26' }, wireColor: 'purple', description: 'L298N IN1 to ESP32 GPIO 26' },
      { from: { componentId: 'comp-8', pinId: 'IN2' }, to: { componentId: 'comp-1', pinId: 'GPIO27' }, wireColor: 'blue', description: 'L298N IN2 to ESP32 GPIO 27' },
      { from: { componentId: 'comp-8', pinId: 'IN3' }, to: { componentId: 'comp-1', pinId: 'GPIO14' }, wireColor: 'green', description: 'L298N IN3 to ESP32 GPIO 14' },
      { from: { componentId: 'comp-8', pinId: 'IN4' }, to: { componentId: 'comp-1', pinId: 'GPIO12' }, wireColor: 'yellow', description: 'L298N IN4 to ESP32 GPIO 12' },
      { from: { componentId: 'comp-8', pinId: 'ENB' }, to: { componentId: 'comp-1', pinId: 'GPIO13' }, wireColor: 'purple', description: 'L298N ENB to ESP32 GPIO 13' },
      { from: { componentId: 'comp-9', pinId: 'POS' }, to: { componentId: 'comp-8', pinId: 'OUT1' }, wireColor: 'yellow', description: 'Left Motor to L298N OUT1' },
      { from: { componentId: 'comp-9', pinId: 'NEG' }, to: { componentId: 'comp-8', pinId: 'OUT2' }, wireColor: 'green', description: 'Left Motor to L298N OUT2' },
      { from: { componentId: 'comp-10', pinId: 'POS' }, to: { componentId: 'comp-8', pinId: 'OUT3' }, wireColor: 'yellow', description: 'Right Motor to L298N OUT3' },
      { from: { componentId: 'comp-10', pinId: 'NEG' }, to: { componentId: 'comp-8', pinId: 'OUT4' }, wireColor: 'green', description: 'Right Motor to L298N OUT4' },
      { from: { componentId: 'comp-11', pinId: 'POSITIVE' }, to: { componentId: 'comp-8', pinId: '12V' }, wireColor: 'red', description: 'Battery (+) to L298N +12V' },
      { from: { componentId: 'comp-11', pinId: 'NEGATIVE' }, to: { componentId: 'comp-8', pinId: 'GND_PWR' }, wireColor: 'black', description: 'Battery (-) to L298N GND & ESP32 GND' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'esp32_boot', description: 'ESP32 system boots; Wi-Fi telemetry online.' },
        { time: 1000, event: 'sensors_ready', description: 'MQ-2 preheating complete; DHT22 reporting 24.5C, 48% RH.' },
        { time: 2500, event: 'sonar_active', description: 'Front & Rear Sonar scanning 360 degrees.' },
        { time: 4000, event: 'hazard_clear', description: 'No toxic gas detected. Rover ready for remote search navigation.' },
        { time: 5500, event: 'complete', description: 'Roboguard Rescue Rover active and transmitting live diagnostics.' },
      ],
    },
  },

  // 3. RC Car (PDF Page 6)
  'rc-car': {
    image: '/assets/components/ibt-2-driver.png',
    referenceDiagram: '/assets/diagrams/rc-car.png',
    projectId: 'project-3',
    title: 'RC Car High-Power Circuit',
    description:
      'Wire the FlySky FS-iA6 2.4GHz receiver, dual 43A IBT-2 motor drivers, LM2596 buck regulator, and 4 DC motors for radio control.',
    initialComponents: [
      { id: 'comp-1', type: 'fs-ia6-receiver', x: 180, y: 400 },
      { id: 'comp-2', type: 'ibt-2-driver', x: 260, y: 140 },
      { id: 'comp-3', type: 'ibt-2-driver', x: 570, y: 140 },
      { id: 'comp-4', type: 'buck-converter', x: 60, y: 260 },
      { id: 'comp-5', type: 'dc-gear-motor', x: 280, y: 15 },
      { id: 'comp-6', type: 'dc-gear-motor', x: 590, y: 15 },
      { id: 'comp-7', type: 'battery-18650-pack', x: 50, y: 70 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-7', pinId: 'POSITIVE' }, to: { componentId: 'comp-4', pinId: 'IN_POS' }, wireColor: 'red', description: '12V Battery (+) to Buck IN+' },
      { from: { componentId: 'comp-7', pinId: 'NEGATIVE' }, to: { componentId: 'comp-4', pinId: 'IN_NEG' }, wireColor: 'black', description: '12V Battery (-) to Buck IN-' },
      { from: { componentId: 'comp-7', pinId: 'POSITIVE' }, to: { componentId: 'comp-2', pinId: 'B_POS' }, wireColor: 'red', description: '12V Battery (+) to Left IBT-2 B+' },
      { from: { componentId: 'comp-7', pinId: 'NEGATIVE' }, to: { componentId: 'comp-2', pinId: 'B_NEG' }, wireColor: 'black', description: '12V Battery (-) to Left IBT-2 B-' },
      { from: { componentId: 'comp-7', pinId: 'POSITIVE' }, to: { componentId: 'comp-3', pinId: 'B_POS' }, wireColor: 'red', description: '12V Battery (+) to Right IBT-2 B+' },
      { from: { componentId: 'comp-7', pinId: 'NEGATIVE' }, to: { componentId: 'comp-3', pinId: 'B_NEG' }, wireColor: 'black', description: '12V Battery (-) to Right IBT-2 B-' },
      { from: { componentId: 'comp-4', pinId: 'OUT_POS' }, to: { componentId: 'comp-1', pinId: 'VCC' }, wireColor: 'red', description: 'Buck 5V OUT+ to Receiver VCC & Driver VCC' },
      { from: { componentId: 'comp-4', pinId: 'OUT_NEG' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Buck OUT- to Common Ground' },
      { from: { componentId: 'comp-1', pinId: 'CH1_SIG' }, to: { componentId: 'comp-3', pinId: 'RPWM' }, wireColor: 'blue', description: 'Receiver CH1 (Steering) to Right Driver' },
      { from: { componentId: 'comp-1', pinId: 'CH2_SIG' }, to: { componentId: 'comp-2', pinId: 'RPWM' }, wireColor: 'green', description: 'Receiver CH2 (Throttle) to Left Driver' },
      { from: { componentId: 'comp-2', pinId: 'M_POS' }, to: { componentId: 'comp-5', pinId: 'POS' }, wireColor: 'yellow', description: 'Left IBT-2 M+ to Left Motors' },
      { from: { componentId: 'comp-2', pinId: 'M_NEG' }, to: { componentId: 'comp-5', pinId: 'NEG' }, wireColor: 'green', description: 'Left IBT-2 M- to Left Motors' },
      { from: { componentId: 'comp-3', pinId: 'M_POS' }, to: { componentId: 'comp-6', pinId: 'POS' }, wireColor: 'yellow', description: 'Right IBT-2 M+ to Right Motors' },
      { from: { componentId: 'comp-3', pinId: 'M_NEG' }, to: { componentId: 'comp-6', pinId: 'NEG' }, wireColor: 'green', description: 'Right IBT-2 M- to Right Motors' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'buck_regulate', description: '12V battery stepped down to clean 5.0V by LM2596 buck regulator.' },
        { time: 1000, event: 'receiver_bind', description: 'FlySky FS-iA6 bound with 2.4GHz transmitter; AFHDS 2A locked.' },
        { time: 2500, event: 'throttle_input', description: 'Transmitter throttle applied; IBT-2 drivers deliver smooth PWM current.' },
        { time: 4000, event: 'skid_steer', description: 'Left and Right motor tracks responding to proportional joystick input.' },
        { time: 5500, event: 'complete', description: 'RC Car high-power drive train fully operational.' },
      ],
    },
  },

  // 4. DIY Power Bank (PDF Page 3)
  'diy-power-bank': {
    image: '/assets/components/power-bank-module.png',
    referenceDiagram: '/assets/diagrams/diy-power-bank.png',
    projectId: 'project-4',
    title: 'DIY Power Bank Circuit',
    description:
      'Wire two 3.7V 18650 Li-ion cells in parallel to the Power Bank Module with overcharge protection and dual 5V boost outputs.',
    initialComponents: [
      { id: 'comp-1', type: '18650-cell', x: 140, y: 160 },
      { id: 'comp-2', type: '18650-cell', x: 280, y: 160 },
      { id: 'comp-3', type: 'power-bank-module', x: 490, y: 170 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-1', pinId: 'POSITIVE' }, to: { componentId: 'comp-2', pinId: 'POSITIVE' }, wireColor: 'red', description: 'Cell 1 (+) in parallel with Cell 2 (+)' },
      { from: { componentId: 'comp-2', pinId: 'POSITIVE' }, to: { componentId: 'comp-3', pinId: 'B_POS' }, wireColor: 'red', description: 'Combined Positive (+) to Module B+' },
      { from: { componentId: 'comp-1', pinId: 'NEGATIVE' }, to: { componentId: 'comp-2', pinId: 'NEGATIVE' }, wireColor: 'black', description: 'Cell 1 (-) in parallel with Cell 2 (-)' },
      { from: { componentId: 'comp-2', pinId: 'NEGATIVE' }, to: { componentId: 'comp-3', pinId: 'B_NEG' }, wireColor: 'black', description: 'Combined Negative (-) to Module B-' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'cell_detect', description: 'Dual 3.7V 18650 cells connected in parallel (3.7V nominal, 5200mAh total).' },
        { time: 1000, event: 'protection_check', description: 'Module BMS verifies safe cell voltage (3.82V) and thermal boundaries.' },
        { time: 2500, event: 'boost_active', description: 'Synchronous boost regulator steps 3.7V up to steady 5.08V USB output.' },
        { time: 4000, event: 'device_charging', description: 'Dual USB ports supply 5V 2.1A charging current to connected devices.' },
        { time: 5500, event: 'complete', description: 'Power bank operational with active overcurrent & discharge protection.' },
      ],
    },
  },

  // 5. Rovix Otto DIY Humanoid Robot (PDF Page 4)
  'rovix-otto-diy-humanoid-robot': {
    image: '/assets/components/max7219-matrix.png',
    referenceDiagram: '/assets/diagrams/rovix-otto-diy-humanoid-robot.png',
    projectId: 'project-5',
    title: 'Rovix Otto DIY Humanoid Robot Circuit',
    description:
      'Connect the ESP32 brain with 8x8 MAX7219 LED mouth/eyes, HC-SR04 sonar eyes, audio buzzer, and 4 SG90 servos for legs and feet.',
    initialComponents: [
      { id: 'comp-1', type: 'esp32', x: 380, y: 190 },
      { id: 'comp-2', type: 'max7219-matrix', x: 120, y: 40 },
      { id: 'comp-3', type: 'ultrasonic-hcsr04', x: 380, y: 40 },
      { id: 'comp-4', type: 'buzzer', x: 670, y: 50 },
      { id: 'comp-5', type: 'servo-sg90', x: 90, y: 420 },
      { id: 'comp-6', type: 'servo-sg90', x: 280, y: 420 },
      { id: 'comp-7', type: 'servo-sg90', x: 480, y: 420 },
      { id: 'comp-8', type: 'servo-sg90', x: 680, y: 420 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-2', pinId: 'DIN' }, to: { componentId: 'comp-1', pinId: 'GPIO23' }, wireColor: 'purple', description: 'MAX7219 DIN to ESP32 GPIO 23' },
      { from: { componentId: 'comp-2', pinId: 'CLK' }, to: { componentId: 'comp-1', pinId: 'GPIO18' }, wireColor: 'blue', description: 'MAX7219 CLK to ESP32 GPIO 18' },
      { from: { componentId: 'comp-2', pinId: 'CS' }, to: { componentId: 'comp-1', pinId: 'GPIO5' }, wireColor: 'yellow', description: 'MAX7219 CS to ESP32 GPIO 5' },
      { from: { componentId: 'comp-2', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: 'VIN' }, wireColor: 'red', description: 'MAX7219 VCC to 5V' },
      { from: { componentId: 'comp-2', pinId: 'GND' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'MAX7219 GND to GND' },
      { from: { componentId: 'comp-3', pinId: 'TRIG' }, to: { componentId: 'comp-1', pinId: 'GPIO12' }, wireColor: 'yellow', description: 'Ultrasonic TRIG to ESP32 GPIO 12' },
      { from: { componentId: 'comp-3', pinId: 'ECHO' }, to: { componentId: 'comp-1', pinId: 'GPIO14' }, wireColor: 'green', description: 'Ultrasonic ECHO to ESP32 GPIO 14' },
      { from: { componentId: 'comp-3', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: 'VIN' }, wireColor: 'red', description: 'Ultrasonic VCC to 5V' },
      { from: { componentId: 'comp-3', pinId: 'GND' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Ultrasonic GND to GND' },
      { from: { componentId: 'comp-4', pinId: 'POS' }, to: { componentId: 'comp-1', pinId: 'GPIO13' }, wireColor: 'red', description: 'Buzzer (+) to ESP32 GPIO 13' },
      { from: { componentId: 'comp-4', pinId: 'NEG' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Buzzer (-) to GND' },
      { from: { componentId: 'comp-5', pinId: 'SIG' }, to: { componentId: 'comp-1', pinId: 'GPIO25' }, wireColor: 'yellow', description: 'Left Leg Servo SIG to ESP32 GPIO 25' },
      { from: { componentId: 'comp-6', pinId: 'SIG' }, to: { componentId: 'comp-1', pinId: 'GPIO26' }, wireColor: 'yellow', description: 'Right Leg Servo SIG to ESP32 GPIO 26' },
      { from: { componentId: 'comp-7', pinId: 'SIG' }, to: { componentId: 'comp-1', pinId: 'GPIO27' }, wireColor: 'yellow', description: 'Left Foot Servo SIG to ESP32 GPIO 27' },
      { from: { componentId: 'comp-8', pinId: 'SIG' }, to: { componentId: 'comp-1', pinId: 'GPIO32' }, wireColor: 'yellow', description: 'Right Foot Servo SIG to ESP32 GPIO 32' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'esp32_start', description: 'ESP32 controller initialized; 5V USB power stable.' },
        { time: 1000, event: 'matrix_animate', description: 'MAX7219 matrix displays cheerful animated greeting smile.' },
        { time: 2500, event: 'servos_home', description: 'All 4 biped servos (Legs & Feet) zeroed to 90 degrees standing position.' },
        { time: 4000, event: 'walk_cycle', description: 'Otto initiates walking forward gait cycle with smooth weight shifting.' },
        { time: 5500, event: 'complete', description: 'Rovix Otto humanoid robot is dancing and ready for interaction.' },
      ],
    },
  },

  // 6. Bluetooth Connected Vacuum Cleaner Car (PDF Page 2)
  'bluetooth-connected-vacuum-cleaner-car': {
    image: '/assets/components/bluetooth-hc05.png',
    referenceDiagram: '/assets/diagrams/bluetooth-connected-vacuum-cleaner-car.png',
    projectId: 'project-6',
    title: 'Bluetooth Connected Vacuum Cleaner Car Circuit',
    description:
      'Connect the Arduino Uno, HC-05 Bluetooth module, L298N driver, 3x 18650 battery pack with switch, and DC drive motors.',
    initialComponents: [
      { id: 'comp-1', type: 'arduino-uno', x: 380, y: 240 },
      { id: 'comp-2', type: 'bluetooth-hc05', x: 690, y: 50 },
      { id: 'comp-3', type: 'l298n-motor-driver', x: 400, y: 40 },
      { id: 'comp-4', type: 'dc-gear-motor', x: 230, y: 130 },
      { id: 'comp-5', type: 'dc-gear-motor', x: 570, y: 80 },
      { id: 'comp-6', type: 'battery-18650-pack', x: 70, y: 40 },
      { id: 'comp-7', type: 'toggle-switch', x: 220, y: 40 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-3', pinId: 'ENA' }, to: { componentId: 'comp-1', pinId: 'D5' }, wireColor: 'yellow', description: 'L298N ENA to Arduino D5 (PWM)' },
      { from: { componentId: 'comp-3', pinId: 'IN1' }, to: { componentId: 'comp-1', pinId: 'D7' }, wireColor: 'purple', description: 'L298N IN1 to Arduino D7' },
      { from: { componentId: 'comp-3', pinId: 'IN2' }, to: { componentId: 'comp-1', pinId: 'D8' }, wireColor: 'blue', description: 'L298N IN2 to Arduino D8' },
      { from: { componentId: 'comp-3', pinId: 'IN3' }, to: { componentId: 'comp-1', pinId: 'D9' }, wireColor: 'green', description: 'L298N IN3 to Arduino D9' },
      { from: { componentId: 'comp-3', pinId: 'IN4' }, to: { componentId: 'comp-1', pinId: 'D10' }, wireColor: 'yellow', description: 'L298N IN4 to Arduino D10' },
      { from: { componentId: 'comp-3', pinId: 'ENB' }, to: { componentId: 'comp-1', pinId: 'D6' }, wireColor: 'purple', description: 'L298N ENB to Arduino D6 (PWM)' },
      { from: { componentId: 'comp-2', pinId: 'TXD' }, to: { componentId: 'comp-1', pinId: 'D2' }, wireColor: 'green', description: 'HC-05 TXD to Arduino D2 (SoftSerial RX)' },
      { from: { componentId: 'comp-2', pinId: 'RXD' }, to: { componentId: 'comp-1', pinId: 'D3' }, wireColor: 'blue', description: 'HC-05 RXD to Arduino D3 (SoftSerial TX via divider)' },
      { from: { componentId: 'comp-2', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: '5V' }, wireColor: 'red', description: 'HC-05 VCC to 5V' },
      { from: { componentId: 'comp-2', pinId: 'GND' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'HC-05 GND to Common GND' },
      { from: { componentId: 'comp-6', pinId: 'POSITIVE' }, to: { componentId: 'comp-7', pinId: 'PIN1' }, wireColor: 'red', description: 'Battery (+) to Switch Pin 1' },
      { from: { componentId: 'comp-7', pinId: 'PIN2' }, to: { componentId: 'comp-3', pinId: '12V' }, wireColor: 'red', description: 'Switch Pin 2 to L298N +12V' },
      { from: { componentId: 'comp-6', pinId: 'NEGATIVE' }, to: { componentId: 'comp-3', pinId: 'GND_PWR' }, wireColor: 'black', description: 'Battery (-) to L298N GND' },
      { from: { componentId: 'comp-3', pinId: 'GND_PWR' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'L298N GND to Arduino GND (Common Ground)' },
      { from: { componentId: 'comp-3', pinId: '5V_OUT' }, to: { componentId: 'comp-1', pinId: '5V' }, wireColor: 'red', description: 'L298N 5V output powers the Arduino 5V pin' },
      { from: { componentId: 'comp-4', pinId: 'POS' }, to: { componentId: 'comp-3', pinId: 'OUT1' }, wireColor: 'yellow', description: 'Left Motor (+) to OUT1' },
      { from: { componentId: 'comp-4', pinId: 'NEG' }, to: { componentId: 'comp-3', pinId: 'OUT2' }, wireColor: 'green', description: 'Left Motor (-) to OUT2' },
      { from: { componentId: 'comp-5', pinId: 'POS' }, to: { componentId: 'comp-3', pinId: 'OUT3' }, wireColor: 'yellow', description: 'Right Motor (+) to OUT3' },
      { from: { componentId: 'comp-5', pinId: 'NEG' }, to: { componentId: 'comp-3', pinId: 'OUT4' }, wireColor: 'green', description: 'Right Motor (-) to OUT4' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'switch_on', description: 'Power switch engaged; 11.1V battery feeds L298N driver.' },
        { time: 1000, event: 'bluetooth_ready', description: 'HC-05 module paired with smartphone controller app.' },
        { time: 2500, event: 'cleaner_drive', description: 'Forward command received; dual DC motors spin forward at 80% PWM.' },
        { time: 4000, event: 'steering_active', description: 'Left turn command processed via differential motor speeds.' },
        { time: 5500, event: 'complete', description: 'Vacuum cleaner car teleoperation fully functional.' },
      ],
    },
  },

  // 7. Obstacle Avoiding Robot (PDF Page 1)
  'obstacle-avoiding-robot': {
    image: '/assets/components/ultrasonic-hcsr04.png',
    referenceDiagram: '/assets/diagrams/obstacle-avoiding-robot.png',
    projectId: 'project-7',
    title: 'Obstacle Avoiding Robot Circuit',
    description:
      'Connect the Arduino Uno, ultrasonic sensor, SG90 servo turret, L298N driver, dual DC motors, and dual 9V battery supplies.',
    initialComponents: [
      { id: 'comp-1', type: 'arduino-uno', x: 340, y: 190 },
      { id: 'comp-2', type: 'ultrasonic-hcsr04', x: 70, y: 50 },
      { id: 'comp-3', type: 'servo-sg90', x: 70, y: 220 },
      { id: 'comp-4', type: 'l298n-motor-driver', x: 630, y: 170 },
      { id: 'comp-5', type: 'dc-gear-motor', x: 740, y: 20 },
      { id: 'comp-6', type: 'dc-gear-motor', x: 740, y: 440 },
      { id: 'comp-7', type: '9v-battery', x: 180, y: 410 },
      { id: 'comp-8', type: '9v-battery', x: 800, y: 360 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-3', pinId: 'SIG' }, to: { componentId: 'comp-1', pinId: 'D3' }, wireColor: 'yellow', description: 'Servo Signal to Arduino D3 (PWM)' },
      { from: { componentId: 'comp-3', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: '5V' }, wireColor: 'red', description: 'Servo VCC to Arduino 5V' },
      { from: { componentId: 'comp-3', pinId: 'GND' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Servo GND to Arduino GND' },
      { from: { componentId: 'comp-2', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: '5V' }, wireColor: 'red', description: 'Ultrasonic VCC to Arduino 5V' },
      { from: { componentId: 'comp-2', pinId: 'GND' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Ultrasonic GND to Arduino GND' },
      { from: { componentId: 'comp-2', pinId: 'TRIG' }, to: { componentId: 'comp-1', pinId: 'D12' }, wireColor: 'green', description: 'Ultrasonic TRIG to Arduino D12' },
      { from: { componentId: 'comp-2', pinId: 'ECHO' }, to: { componentId: 'comp-1', pinId: 'D13' }, wireColor: 'blue', description: 'Ultrasonic ECHO to Arduino D13' },
      { from: { componentId: 'comp-4', pinId: 'ENA' }, to: { componentId: 'comp-1', pinId: 'D5' }, wireColor: 'yellow', description: 'L298N ENA to Arduino D5 (PWM)' },
      { from: { componentId: 'comp-4', pinId: 'IN1' }, to: { componentId: 'comp-1', pinId: 'D8' }, wireColor: 'green', description: 'L298N IN1 to Arduino D8' },
      { from: { componentId: 'comp-4', pinId: 'IN2' }, to: { componentId: 'comp-1', pinId: 'D9' }, wireColor: 'blue', description: 'L298N IN2 to Arduino D9' },
      { from: { componentId: 'comp-4', pinId: 'IN3' }, to: { componentId: 'comp-1', pinId: 'D10' }, wireColor: 'purple', description: 'L298N IN3 to Arduino D10' },
      { from: { componentId: 'comp-4', pinId: 'IN4' }, to: { componentId: 'comp-1', pinId: 'D11' }, wireColor: 'yellow', description: 'L298N IN4 to Arduino D11' },
      { from: { componentId: 'comp-4', pinId: 'ENB' }, to: { componentId: 'comp-1', pinId: 'D6' }, wireColor: 'purple', description: 'L298N ENB to Arduino D6 (PWM)' },
      { from: { componentId: 'comp-5', pinId: 'POS' }, to: { componentId: 'comp-4', pinId: 'OUT1' }, wireColor: 'yellow', description: 'Right Motor M1 to OUT1' },
      { from: { componentId: 'comp-5', pinId: 'NEG' }, to: { componentId: 'comp-4', pinId: 'OUT2' }, wireColor: 'green', description: 'Right Motor M1 to OUT2' },
      { from: { componentId: 'comp-6', pinId: 'POS' }, to: { componentId: 'comp-4', pinId: 'OUT3' }, wireColor: 'yellow', description: 'Left Motor M2 to OUT3' },
      { from: { componentId: 'comp-6', pinId: 'NEG' }, to: { componentId: 'comp-4', pinId: 'OUT4' }, wireColor: 'green', description: 'Left Motor M2 to OUT4' },
      { from: { componentId: 'comp-7', pinId: 'POSITIVE' }, to: { componentId: 'comp-1', pinId: 'VIN' }, wireColor: 'red', description: 'Arduino 9V (+) to VIN' },
      { from: { componentId: 'comp-7', pinId: 'NEGATIVE' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Arduino 9V (-) to GND' },
      { from: { componentId: 'comp-8', pinId: 'POSITIVE' }, to: { componentId: 'comp-4', pinId: '12V' }, wireColor: 'red', description: 'Motor 9V (+) to L298N +12V' },
      { from: { componentId: 'comp-8', pinId: 'NEGATIVE' }, to: { componentId: 'comp-4', pinId: 'GND_PWR' }, wireColor: 'black', description: 'Motor 9V (-) to L298N GND & Arduino GND' },
      { from: { componentId: 'comp-4', pinId: 'GND_PWR' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'L298N GND to Arduino GND (common ground for logic and motor supplies)' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'power_on', description: 'Dual 9V batteries provide isolated logic and motor power.' },
        { time: 1000, event: 'sensor_sweep', description: 'SG90 servo rotates ultrasonic radar; distance forward reads 145cm.' },
        { time: 2500, event: 'motors_forward', description: 'Path clear: DC motors spin forward at regulated speed.' },
        { time: 3800, event: 'obstacle_detected', description: 'Obstacle detected at 18cm. Robot halts and scans left/right.' },
        { time: 5500, event: 'turn_clear', description: 'Right path clear (92cm). Robot pivots right and resumes travel.' },
      ],
    },
  },

  // 8. Line Following Robot (Classic)
  'line-following-robot': {
    image: '/assets/components/ir-sensor.png',
    referenceDiagram: null, // no verified project-specific image yet: diagram is generated from the wiring data
    projectId: 'project-8',
    title: 'Line Following Robot Circuit',
    description:
      'Connect two IR optical reflectance sensors and an L298N motor driver to the Arduino to create an autonomous track follower.',
    initialComponents: [
      { id: 'comp-1', type: 'arduino-uno', x: 330, y: 200 },
      { id: 'comp-2', type: 'ir-sensor', x: 80, y: 70 },
      { id: 'comp-3', type: 'ir-sensor', x: 80, y: 190 },
      { id: 'comp-4', type: 'l298n-motor-driver', x: 620, y: 140 },
      { id: 'comp-5', type: 'dc-gear-motor', x: 760, y: 40 },
      { id: 'comp-6', type: 'dc-gear-motor', x: 760, y: 270 },
      { id: 'comp-7', type: '9v-battery', x: 120, y: 390 },
    ],
    requiredConnections: [
      { from: { componentId: 'comp-2', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: '5V' }, wireColor: 'red', description: 'Left IR VCC to 5V' },
      { from: { componentId: 'comp-2', pinId: 'GND' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Left IR GND to GND' },
      { from: { componentId: 'comp-2', pinId: 'OUT' }, to: { componentId: 'comp-1', pinId: 'D2' }, wireColor: 'green', description: 'Left IR OUT to Arduino D2' },
      { from: { componentId: 'comp-3', pinId: 'VCC' }, to: { componentId: 'comp-1', pinId: '5V' }, wireColor: 'red', description: 'Right IR VCC to 5V' },
      { from: { componentId: 'comp-3', pinId: 'GND' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'Right IR GND to GND' },
      { from: { componentId: 'comp-3', pinId: 'OUT' }, to: { componentId: 'comp-1', pinId: 'D4' }, wireColor: 'yellow', description: 'Right IR OUT to Arduino D4' },
      { from: { componentId: 'comp-4', pinId: 'ENA' }, to: { componentId: 'comp-1', pinId: 'D5' }, wireColor: 'blue', description: 'L298N ENA to Arduino D5 (PWM)' },
      { from: { componentId: 'comp-4', pinId: 'IN1' }, to: { componentId: 'comp-1', pinId: 'D6' }, wireColor: 'yellow', description: 'L298N IN1 to Arduino D6' },
      { from: { componentId: 'comp-4', pinId: 'IN2' }, to: { componentId: 'comp-1', pinId: 'D7' }, wireColor: 'purple', description: 'L298N IN2 to Arduino D7' },
      { from: { componentId: 'comp-4', pinId: 'IN3' }, to: { componentId: 'comp-1', pinId: 'D8' }, wireColor: 'green', description: 'L298N IN3 to Arduino D8' },
      { from: { componentId: 'comp-4', pinId: 'IN4' }, to: { componentId: 'comp-1', pinId: 'D9' }, wireColor: 'blue', description: 'L298N IN4 to Arduino D9' },
      { from: { componentId: 'comp-4', pinId: 'ENB' }, to: { componentId: 'comp-1', pinId: 'D10' }, wireColor: 'yellow', description: 'L298N ENB to Arduino D10 (PWM)' },
      { from: { componentId: 'comp-5', pinId: 'POS' }, to: { componentId: 'comp-4', pinId: 'OUT1' }, wireColor: 'yellow', description: 'Left Motor to OUT1' },
      { from: { componentId: 'comp-5', pinId: 'NEG' }, to: { componentId: 'comp-4', pinId: 'OUT2' }, wireColor: 'green', description: 'Left Motor to OUT2' },
      { from: { componentId: 'comp-6', pinId: 'POS' }, to: { componentId: 'comp-4', pinId: 'OUT3' }, wireColor: 'yellow', description: 'Right Motor to OUT3' },
      { from: { componentId: 'comp-6', pinId: 'NEG' }, to: { componentId: 'comp-4', pinId: 'OUT4' }, wireColor: 'green', description: 'Right Motor to OUT4' },
      { from: { componentId: 'comp-7', pinId: 'POSITIVE' }, to: { componentId: 'comp-4', pinId: '12V' }, wireColor: 'red', description: '9V Battery (+) to L298N +12V' },
      { from: { componentId: 'comp-7', pinId: 'NEGATIVE' }, to: { componentId: 'comp-4', pinId: 'GND_PWR' }, wireColor: 'black', description: '9V Battery (-) to L298N GND & Arduino GND' },
      { from: { componentId: 'comp-4', pinId: 'GND_PWR' }, to: { componentId: 'comp-1', pinId: 'GND' }, wireColor: 'black', description: 'L298N GND to Arduino GND (common ground)' },
      { from: { componentId: 'comp-4', pinId: '5V_OUT' }, to: { componentId: 'comp-1', pinId: '5V' }, wireColor: 'red', description: 'L298N 5V output powers the Arduino 5V pin' },
    ],
    simulationConfig: {
      steps: [
        { time: 0, event: 'power_on', description: 'Power supplied to Arduino and L298N driver.' },
        { time: 1000, event: 'sensors_calibrated', description: 'Dual IR sensors calibrated for black line on light surface.' },
        { time: 2500, event: 'tracking_straight', description: 'Both sensors over line: dual motors drive straight forward.' },
        { time: 4000, event: 'curve_correction', description: 'Right sensor detects edge: left motor accelerates into gentle steer.' },
        { time: 5500, event: 'complete', description: 'Line following navigation loop active with zero track loss.' },
      ],
    },
  },
};

// Aliases for seamless backward compatibility
circuitConfigurations['smart-obstacle-avoiding-robot'] = circuitConfigurations['obstacle-avoiding-robot'];
circuitConfigurations['roboguard-resque-rover'] = circuitConfigurations['roboguard-rescue-rover'];
circuitConfigurations['bluetooth-connected-vaccum-cleaner-car'] = circuitConfigurations['bluetooth-connected-vacuum-cleaner-car'];
circuitConfigurations['bluetooth-controlled-car'] = circuitConfigurations['bluetooth-connected-vacuum-cleaner-car'];
circuitConfigurations['rovix-otto'] = circuitConfigurations['rovix-otto-diy-humanoid-robot'];
circuitConfigurations['wifi-control-car'] = circuitConfigurations['rc-car'];

/**
 * Get the circuit configuration for a given project slug.
 * @param {string} slug - The project slug
 * @returns {Object|undefined} The circuit configuration object
 */
export const getCircuitBySlug = (slug) => {
  if (!slug) return circuitConfigurations['human-following-robot'];
  const normalized = String(slug).toLowerCase().trim();
  if (circuitConfigurations[normalized]) return circuitConfigurations[normalized];
  if (normalized.includes('human')) return circuitConfigurations['human-following-robot'];
  if (normalized.includes('rescue') || normalized.includes('resque') || normalized.includes('robiguard') || normalized.includes('roboguard'))
    return circuitConfigurations['roboguard-rescue-rover'];
  if (normalized.includes('rc') || normalized.includes('wifi'))
    return circuitConfigurations['rc-car'];
  if (normalized.includes('power'))
    return circuitConfigurations['diy-power-bank'];
  if (normalized.includes('otto') || normalized.includes('rovix'))
    return circuitConfigurations['rovix-otto-diy-humanoid-robot'];
  if (normalized.includes('vaccum') || normalized.includes('vacuum') || normalized.includes('bluetooth'))
    return circuitConfigurations['bluetooth-connected-vacuum-cleaner-car'];
  if (normalized.includes('obstacle'))
    return circuitConfigurations['obstacle-avoiding-robot'];
  if (normalized.includes('line'))
    return circuitConfigurations['line-following-robot'];
  return circuitConfigurations[Object.keys(circuitConfigurations)[0]];
};

/**
 * Get available components for a project (from its component list in projects.js)
 * @param {Array} componentIds - Array of component type IDs
 * @returns {Array} Array of component library entries
 */
export const getAvailableComponents = (componentIds = []) => {
  return componentIds
    .filter((id) => componentLibrary[id])
    .map((id) => ({ id, ...componentLibrary[id] }));
};

/**
 * Get a single component definition from the library
 * @param {string} typeId - The component type ID
 * @returns {Object|undefined} The component definition
 */
export const getComponentDef = (typeId) => componentLibrary[typeId];

/**
 * Get all component categories from the library
 * @returns {Array} Array of unique category names
 */
export const getComponentCategories = () => {
  return [...new Set(Object.values(componentLibrary).map((c) => c.category))];
};

export { circuitConfigurations, circuitConfigurations as circuitData };
export default circuitConfigurations;
