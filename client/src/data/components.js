// ============================================================
// RoboLearn - Electronic Components Data
// Complete specifications for all electronic components
// ============================================================

const components = [
  {
    id: 'arduino-uno',
    name: 'Arduino UNO R3',
    category: 'Microcontroller',
    image: '/images/components/arduino-uno.jpg',
    description:
      'The Arduino UNO R3 is the most popular open-source microcontroller board based on the ATmega328P chip. It serves as the brain of your robotics projects, reading inputs from sensors and controlling outputs like motors and LEDs.',
    workingPrinciple:
      'The Arduino UNO runs a single program (sketch) uploaded via USB. It reads analog and digital inputs through its GPIO pins, processes data using its ATmega328P microcontroller running at 16 MHz, and controls output devices. It uses a simplified C/C++ programming language and the Arduino IDE for development. The board includes a USB interface for programming and serial communication, a voltage regulator for stable 5V operation, and a 16 MHz crystal oscillator for precise timing.',
    pinInfo: [
      { name: 'Digital Pins 0-13', description: 'General-purpose digital input/output pins. Pins 3, 5, 6, 9, 10, 11 support PWM output (~).' },
      { name: 'Analog Pins A0-A5', description: '6 analog input pins with 10-bit ADC resolution (0-1023). Can also function as digital I/O.' },
      { name: 'VIN', description: 'Input voltage to the board when using an external power source (7-12V recommended).' },
      { name: '5V', description: 'Regulated 5V output pin. Can supply up to 500mA to external components.' },
      { name: '3.3V', description: 'Regulated 3.3V output from the onboard regulator. Max current draw is 50mA.' },
      { name: 'GND', description: 'Ground pins. Multiple GND pins are available on the board for circuit connections.' },
      { name: 'RESET', description: 'Bring this pin LOW to reset the microcontroller. Connected to the onboard reset button.' },
      { name: 'TX (Pin 1)', description: 'Serial transmit pin for UART communication.' },
      { name: 'RX (Pin 0)', description: 'Serial receive pin for UART communication.' },
      { name: 'SDA (A4)', description: 'I2C data line for communicating with I2C devices.' },
      { name: 'SCL (A5)', description: 'I2C clock line for communicating with I2C devices.' },
    ],
    specifications: {
      microcontroller: 'ATmega328P',
      operatingVoltage: '5V',
      inputVoltage: '7-12V (recommended)',
      digitalIOPins: '14 (6 provide PWM output)',
      analogInputPins: '6',
      dcCurrentPerPin: '20 mA',
      flashMemory: '32 KB (0.5 KB used by bootloader)',
      sram: '2 KB',
      eeprom: '1 KB',
      clockSpeed: '16 MHz',
      usbConnector: 'Type-B',
      dimensions: '68.6 x 53.4 mm',
      weight: '25 g',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-5', 'project-6', 'project-7'],
  },
  {
    id: 'ultrasonic-hcsr04',
    name: 'Ultrasonic Sensor HC-SR04',
    category: 'Sensor',
    image: '/images/components/ultrasonic-hcsr04.jpg',
    description:
      'The HC-SR04 ultrasonic distance sensor measures distances from 2cm to 400cm with high accuracy. It works by sending out ultrasonic pulses and measuring the time taken for the echo to return.',
    workingPrinciple:
      'The sensor emits a 40 kHz ultrasonic burst (8 pulses) from the transmitter when triggered. The sound wave travels through the air, hits an obstacle, and reflects back to the receiver. The sensor measures the time between sending and receiving the pulse. Since the speed of sound in air is approximately 343 m/s (at 20°C), the distance is calculated using the formula: Distance = (Time × Speed of Sound) / 2. The division by 2 accounts for the round-trip travel of the sound wave.',
    pinInfo: [
      { name: 'VCC', description: 'Power supply pin. Connect to 5V on Arduino.' },
      { name: 'Trig', description: 'Trigger input pin. Send a 10μs HIGH pulse to initiate distance measurement.' },
      { name: 'Echo', description: 'Echo output pin. Returns a HIGH pulse proportional to the measured distance.' },
      { name: 'GND', description: 'Ground pin. Connect to Arduino GND.' },
    ],
    specifications: {
      operatingVoltage: '5V DC',
      operatingCurrent: '15 mA',
      measuringRange: '2 cm - 400 cm',
      accuracy: '±3 mm',
      measuringAngle: '15°',
      triggerInputPulse: '10 μs TTL pulse',
      echoOutputSignal: 'TTL pulse proportional to distance',
      frequency: '40 kHz',
      dimensions: '45 x 20 x 15 mm',
    },
    usedInProjects: ['project-1'],
  },
  {
    id: 'ir-sensor',
    name: 'IR Sensor Module',
    category: 'Sensor',
    image: '/images/components/ir-sensor.jpg',
    description:
      'The IR (Infrared) sensor module detects the presence of objects and distinguishes between light and dark surfaces. It is widely used in line-following robots and obstacle detection applications.',
    workingPrinciple:
      'The module consists of an IR LED (transmitter) and a photodiode (receiver). The IR LED emits infrared light which reflects off surfaces. Dark surfaces absorb most of the IR light while light surfaces reflect it. The photodiode detects the reflected IR light. A built-in comparator (LM393) converts the analog signal to a digital output — LOW when a reflective surface is detected and HIGH when a non-reflective (dark) surface is detected. The sensitivity can be adjusted using the onboard potentiometer.',
    pinInfo: [
      { name: 'VCC', description: 'Power supply pin. Connect to 3.3V or 5V on Arduino.' },
      { name: 'GND', description: 'Ground pin. Connect to Arduino GND.' },
      { name: 'OUT', description: 'Digital output pin. LOW when object/reflective surface detected, HIGH otherwise.' },
    ],
    specifications: {
      operatingVoltage: '3.3V - 5V DC',
      detectionRange: '2 cm - 30 cm (adjustable)',
      outputType: 'Digital (HIGH/LOW)',
      adjustableSensitivity: 'Yes (onboard potentiometer)',
      comparatorChip: 'LM393',
      ledIndicator: 'Power LED + Signal LED',
      dimensions: '32 x 14 mm',
    },
    usedInProjects: ['project-2', 'project-6'],
  },
  {
    id: 'l298n-motor-driver',
    name: 'L298N Motor Driver Module',
    category: 'Motor Driver',
    image: '/images/components/l298n-motor-driver.jpg',
    description:
      'The L298N is a dual H-Bridge motor driver module capable of driving two DC motors or one stepper motor. It allows you to control the speed and direction of motors from an Arduino.',
    workingPrinciple:
      'The L298N uses an H-Bridge configuration — four switches (transistors) arranged in an H pattern around the motor. By activating different pairs of switches, current flows through the motor in either direction, allowing forward and reverse rotation. The Enable pins accept PWM signals for speed control. When ENA receives a PWM signal, the duty cycle determines Motor A speed. The IN1 and IN2 pins control the direction: IN1=HIGH, IN2=LOW for forward; IN1=LOW, IN2=HIGH for reverse; both LOW or both HIGH to stop. The same logic applies to Motor B with ENB, IN3, and IN4.',
    pinInfo: [
      { name: 'ENA', description: 'Enable pin for Motor A. Apply PWM signal here to control speed. Remove jumper for PWM control.' },
      { name: 'IN1', description: 'Input 1 for Motor A direction control.' },
      { name: 'IN2', description: 'Input 2 for Motor A direction control.' },
      { name: 'IN3', description: 'Input 3 for Motor B direction control.' },
      { name: 'IN4', description: 'Input 4 for Motor B direction control.' },
      { name: 'ENB', description: 'Enable pin for Motor B. Apply PWM signal here to control speed.' },
      { name: '+12V', description: 'Motor power supply input (5V - 35V). Powers the motors.' },
      { name: 'GND', description: 'Common ground. Must be shared with Arduino GND.' },
      { name: '+5V', description: '5V output when 12V jumper is in place, or 5V input when jumper is removed.' },
    ],
    specifications: {
      driverChip: 'L298N Dual H-Bridge',
      motorSupplyVoltage: '5V - 35V',
      logicVoltage: '5V',
      maxCurrent: '2A per channel (3A peak)',
      pwmFrequency: 'Up to 25 kHz',
      controlChannels: '2 (dual H-Bridge)',
      enablePins: '2 (ENA, ENB)',
      builtInRegulator: '5V (78M05)',
      dimensions: '43 x 43 x 27 mm',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-7'],
  },
  {
    id: 'dc-gear-motor',
    name: 'DC Gear Motor (3-6V)',
    category: 'Actuator',
    image: '/images/components/dc-gear-motor.jpg',
    description:
      'A small DC motor with built-in plastic gearbox that provides higher torque at lower speed, ideal for driving robot wheels. Commonly sold with a plastic wheel attachment.',
    workingPrinciple:
      'The DC motor converts electrical energy into mechanical rotation through electromagnetic interaction. When current flows through the motor coil inside a magnetic field, it experiences a force (Lorentz force) that causes rotation. The built-in plastic gearbox reduces the output speed while multiplying the torque, making it suitable for driving robot wheels. Reversing the polarity of the applied voltage reverses the rotation direction. Speed is controlled by varying the voltage or using PWM signals through a motor driver.',
    pinInfo: [
      { name: 'Motor Terminal (+)', description: 'Positive terminal. Connect to motor driver output. Polarity determines rotation direction.' },
      { name: 'Motor Terminal (-)', description: 'Negative terminal. Connect to motor driver output.' },
    ],
    specifications: {
      operatingVoltage: '3V - 6V DC',
      noLoadSpeed: '100 - 200 RPM (at 6V)',
      stallTorque: '0.8 kg·cm (at 6V)',
      noLoadCurrent: '70 mA (at 6V)',
      stallCurrent: '250 mA (at 6V)',
      gearRatio: '1:48',
      shaftDiameter: '5 mm (D-shaped)',
      weight: '30 g',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-7'],
  },
  {
    id: 'servo-sg90',
    name: 'Servo Motor SG90',
    category: 'Actuator',
    image: '/images/components/servo-sg90.jpg',
    description:
      'The SG90 is a micro servo motor that provides precise angular control from 0° to 180°. It is widely used in robotic arms, pan-tilt mechanisms, and hobby robotics projects.',
    workingPrinciple:
      'A servo motor contains a DC motor, a gear train, a potentiometer (position sensor), and a control circuit. The control circuit receives a PWM (Pulse Width Modulation) signal and compares the desired position (encoded in the pulse width) with the actual position (read from the internal potentiometer). If there is a difference, the motor is driven in the appropriate direction until the positions match. A 1ms pulse corresponds to 0°, a 1.5ms pulse to 90° (center), and a 2ms pulse to 180°. The PWM signal repeats every 20ms (50Hz).',
    pinInfo: [
      { name: 'Signal (Orange/Yellow)', description: 'PWM control input. Connect to any PWM-capable digital pin on Arduino.' },
      { name: 'VCC (Red)', description: 'Power supply. Connect to 5V. For multiple servos, use external power supply.' },
      { name: 'GND (Brown/Black)', description: 'Ground. Connect to Arduino GND.' },
    ],
    specifications: {
      operatingVoltage: '4.8V - 6V DC',
      stallTorque: '1.8 kg·cm (at 4.8V)',
      operatingSpeed: '0.1 sec/60° (at 4.8V)',
      rotationRange: '0° - 180°',
      pwmFrequency: '50 Hz (20ms period)',
      pulseWidthRange: '1ms (0°) to 2ms (180°)',
      deadBandWidth: '10 μs',
      weight: '9 g',
      gearType: 'Plastic',
      dimensions: '22.2 x 11.8 x 31 mm',
    },
    usedInProjects: ['project-5'],
  },
  {
    id: 'led-red',
    name: 'LED (Red)',
    category: 'Output',
    image: '/images/components/led-red.jpg',
    description:
      'A standard 5mm red light-emitting diode (LED) that emits bright red light when forward-biased. Used for status indicators, alerts, and visual feedback in circuits.',
    workingPrinciple:
      'An LED is a semiconductor device with a P-N junction. When forward voltage is applied (anode to positive, cathode to negative), electrons recombine with holes at the junction, releasing energy as photons (light). The color depends on the semiconductor material — red LEDs typically use Aluminum Gallium Arsenide (AlGaAs). A current-limiting resistor (typically 220Ω) must always be used to prevent excess current from damaging the LED.',
    pinInfo: [
      { name: 'Anode (+)', description: 'Longer leg. Connect to positive voltage through a current-limiting resistor (220Ω).' },
      { name: 'Cathode (-)', description: 'Shorter leg (flat side of lens). Connect to GND.' },
    ],
    specifications: {
      forwardVoltage: '1.8V - 2.2V',
      forwardCurrent: '20 mA (typical)',
      maxCurrent: '30 mA',
      wavelength: '620 - 625 nm',
      luminousIntensity: '200 - 300 mcd',
      viewingAngle: '25°',
      lensColor: 'Red diffused',
      diameter: '5 mm',
    },
    usedInProjects: ['project-6'],
  },
  {
    id: 'led-green',
    name: 'LED (Green)',
    category: 'Output',
    image: '/images/components/led-green.jpg',
    description:
      'A standard 5mm green light-emitting diode used for indicating normal operation, active status, or success signals in electronic circuits.',
    workingPrinciple:
      'Works on the same principle as all LEDs — a forward-biased P-N junction emits photons. Green LEDs use Gallium Phosphide (GaP) or Indium Gallium Nitride (InGaN) semiconductor material to produce green light. The forward voltage for green LEDs is slightly higher than red LEDs. Always use with a 220Ω current-limiting resistor.',
    pinInfo: [
      { name: 'Anode (+)', description: 'Longer leg. Connect to positive voltage through a current-limiting resistor (220Ω).' },
      { name: 'Cathode (-)', description: 'Shorter leg (flat side of lens). Connect to GND.' },
    ],
    specifications: {
      forwardVoltage: '2.0V - 3.2V',
      forwardCurrent: '20 mA (typical)',
      maxCurrent: '30 mA',
      wavelength: '520 - 525 nm',
      luminousIntensity: '150 - 200 mcd',
      viewingAngle: '25°',
      lensColor: 'Green diffused',
      diameter: '5 mm',
    },
    usedInProjects: ['project-6'],
  },
  {
    id: 'led-blue',
    name: 'LED (Blue)',
    category: 'Output',
    image: '/images/components/led-blue.jpg',
    description:
      'A standard 5mm blue light-emitting diode that emits bright blue light. Used for status indication, mood lighting, and decorative purposes in circuits.',
    workingPrinciple:
      'Blue LEDs use Indium Gallium Nitride (InGaN) semiconductor material. They were a significant breakthrough in LED technology (2014 Nobel Prize in Physics). Blue LEDs have a higher forward voltage than red or green LEDs. They operate on the same P-N junction forward-bias principle. Always use with a 220Ω current-limiting resistor to limit current to safe levels.',
    pinInfo: [
      { name: 'Anode (+)', description: 'Longer leg. Connect to positive voltage through a current-limiting resistor (220Ω).' },
      { name: 'Cathode (-)', description: 'Shorter leg (flat side of lens). Connect to GND.' },
    ],
    specifications: {
      forwardVoltage: '2.8V - 3.6V',
      forwardCurrent: '20 mA (typical)',
      maxCurrent: '30 mA',
      wavelength: '460 - 470 nm',
      luminousIntensity: '200 - 400 mcd',
      viewingAngle: '25°',
      lensColor: 'Blue diffused',
      diameter: '5 mm',
    },
    usedInProjects: ['project-6'],
  },
  {
    id: 'resistor-220',
    name: 'Resistor 220Ω',
    category: 'Passive Component',
    image: '/images/components/resistor-220.jpg',
    description:
      'A 220 ohm carbon film resistor commonly used as a current-limiting resistor for LEDs. The color band code is Red-Red-Brown-Gold.',
    workingPrinciple:
      'A resistor opposes the flow of electric current according to Ohm\'s Law (V = I × R). It converts excess electrical energy into heat. In LED circuits, a 220Ω resistor limits the current to safe levels: with a 5V supply and a red LED (2V drop), the current is (5-2)/220 ≈ 13.6mA, which is within the safe operating range of most LEDs. Resistance value is identified by colored bands printed on the body.',
    pinInfo: [
      { name: 'Terminal 1', description: 'Non-polarized. Can be connected in either direction.' },
      { name: 'Terminal 2', description: 'Non-polarized. Can be connected in either direction.' },
    ],
    specifications: {
      resistance: '220 Ω',
      tolerance: '±5% (Gold band)',
      powerRating: '0.25W (1/4 Watt)',
      colorCode: 'Red - Red - Brown - Gold',
      type: 'Carbon Film',
      temperatureCoefficient: '±200 ppm/°C',
    },
    usedInProjects: ['project-6'],
  },
  {
    id: 'resistor-10k',
    name: 'Resistor 10KΩ',
    category: 'Passive Component',
    image: '/images/components/resistor-10k.jpg',
    description:
      'A 10K ohm carbon film resistor commonly used as a pull-up or pull-down resistor in digital circuits, or in voltage divider configurations. Color code is Brown-Black-Orange-Gold.',
    workingPrinciple:
      'As a pull-up resistor, it holds a digital input pin at a defined HIGH state when no other signal is driving the pin, preventing floating input issues. In voltage dividers, two resistors in series divide the input voltage proportionally based on their ratio. A 10KΩ resistor paired with another 10KΩ creates a 50% voltage divider. It is also commonly used with sensors and switches to establish reference voltages.',
    pinInfo: [
      { name: 'Terminal 1', description: 'Non-polarized. Can be connected in either direction.' },
      { name: 'Terminal 2', description: 'Non-polarized. Can be connected in either direction.' },
    ],
    specifications: {
      resistance: '10,000 Ω (10KΩ)',
      tolerance: '±5% (Gold band)',
      powerRating: '0.25W (1/4 Watt)',
      colorCode: 'Brown - Black - Orange - Gold',
      type: 'Carbon Film',
      temperatureCoefficient: '±200 ppm/°C',
    },
    usedInProjects: ['project-4', 'project-5'],
  },
  {
    id: 'breadboard',
    name: 'Breadboard (830 Points)',
    category: 'Prototyping',
    image: '/images/components/breadboard.jpg',
    description:
      'A solderless breadboard with 830 tie points for building temporary electronic circuits. It allows you to quickly prototype and test circuits without soldering.',
    workingPrinciple:
      'A breadboard has internal metal clips arranged in rows and columns beneath the plastic surface. The terminal strips (main area) have rows of 5 connected holes — inserting a component leg into any hole in a row creates an electrical connection with all other legs in that same row. The power rails (bus strips) along the edges run the full length of the board and are used for distributing power (VCC) and ground (GND). The center channel separates the two halves electrically, accommodating DIP IC packages.',
    pinInfo: [
      { name: 'Power Rail (+)', description: 'Red-lined column running the length of the board. Connect to VCC/5V.' },
      { name: 'Ground Rail (-)', description: 'Blue-lined column running the length of the board. Connect to GND.' },
      { name: 'Terminal Strips', description: 'Rows of 5 connected holes (a-e and f-j). Each row is electrically connected.' },
      { name: 'Center Channel', description: 'Gap that separates left and right halves. Fits DIP IC packages.' },
    ],
    specifications: {
      totalTiePoints: '830',
      terminalStrips: '630 tie points (63 rows × 5 columns × 2 sides)',
      busStrips: '200 tie points (4 power rails × 50 points)',
      acceptedWireGauge: '20-29 AWG',
      material: 'ABS plastic with nickel-plated phosphor bronze clips',
      dimensions: '165 x 55 x 10 mm',
      spacingPitch: '2.54 mm (0.1 inch)',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-5', 'project-6', 'project-7'],
  },
  {
    id: 'jumper-wires-mm',
    name: 'Jumper Wires (Male-Male)',
    category: 'Connectivity',
    image: '/images/components/jumper-wires-mm.jpg',
    description:
      'Flexible insulated wires with male pin headers on both ends, used to make connections on breadboards and between breadboard-mounted components.',
    workingPrinciple:
      'Jumper wires are simple electrical conductors with pin headers at each end. Male-Male jumper wires have exposed pins on both ends that plug into breadboard holes or female header sockets. They carry electrical signals and power between components on the breadboard. Different colors are conventionally used to distinguish connections: red for power (VCC), black for ground (GND), and other colors for signal wires.',
    pinInfo: [
      { name: 'Male Pin (End 1)', description: 'Pin header that plugs into breadboard holes or female sockets.' },
      { name: 'Male Pin (End 2)', description: 'Pin header that plugs into breadboard holes or female sockets.' },
    ],
    specifications: {
      wireLength: '20 cm',
      wireGauge: '24 AWG',
      connectorType: 'Male-Male',
      insulationMaterial: 'PVC',
      conductorMaterial: 'Tinned copper',
      packQuantity: '40 wires (10 colors × 4 each)',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-5', 'project-6', 'project-7'],
  },
  {
    id: 'jumper-wires-mf',
    name: 'Jumper Wires (Male-Female)',
    category: 'Connectivity',
    image: '/images/components/jumper-wires-mf.jpg',
    description:
      'Flexible insulated wires with a male pin on one end and a female socket on the other, used to connect Arduino pins to breadboard or sensor modules.',
    workingPrinciple:
      'Male-Female jumper wires bridge the gap between components with male header pins (like Arduino) and components that need breadboard connections. The female end slides over male header pins on development boards and modules, while the male end plugs into breadboard holes. They are essential for connecting Arduino GPIO pins to circuits built on the breadboard.',
    pinInfo: [
      { name: 'Male Pin', description: 'Pin header that plugs into breadboard holes.' },
      { name: 'Female Socket', description: 'Socket that slides over male header pins on Arduino or sensor modules.' },
    ],
    specifications: {
      wireLength: '20 cm',
      wireGauge: '24 AWG',
      connectorType: 'Male-Female',
      insulationMaterial: 'PVC',
      conductorMaterial: 'Tinned copper',
      packQuantity: '40 wires (10 colors × 4 each)',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-5', 'project-6', 'project-7'],
  },
  {
    id: '9v-battery',
    name: '9V Battery',
    category: 'Power Supply',
    image: '/images/components/9v-battery.jpg',
    description:
      'A standard 9-volt alkaline battery used to provide portable power to Arduino projects and motor circuits. Connects via a snap-on battery connector.',
    workingPrinciple:
      'A 9V alkaline battery contains six 1.5V cells connected in series within a compact rectangular casing. Each cell generates voltage through a chemical reaction between a zinc anode and a manganese dioxide cathode in an alkaline (potassium hydroxide) electrolyte. The battery provides a nominal voltage of 9V which gradually decreases as the battery discharges. In Arduino projects, the 9V battery connects through the VIN pin or the barrel jack, and the onboard voltage regulator steps it down to 5V for the microcontroller.',
    pinInfo: [
      { name: 'Positive Terminal (+)', description: 'Smaller, solid circular snap terminal on top of the battery.' },
      { name: 'Negative Terminal (-)', description: 'Larger, hollow hexagonal snap terminal on top of the battery.' },
    ],
    specifications: {
      nominalVoltage: '9V',
      chemistry: 'Alkaline (Zinc-Manganese Dioxide)',
      capacity: '500 - 600 mAh',
      weight: '46 g',
      dimensions: '48.5 x 26.5 x 17.5 mm',
      shelfLife: '5 years',
      terminalType: 'Snap connectors',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-5', 'project-6', 'project-7'],
  },
  {
    id: 'battery-connector',
    name: '9V Battery Snap Connector',
    category: 'Power Supply',
    image: '/images/components/battery-connector.jpg',
    description:
      'A snap connector cable for 9V batteries with wire leads for easy integration into electronic circuits. Connects to the battery terminals and provides wire leads for power distribution.',
    workingPrinciple:
      'The connector snaps onto the 9V battery terminals — the female (hollow) connector mates with the battery positive terminal and the male (solid) connector mates with the negative terminal. The attached wires (typically red for positive and black for negative) distribute power to the circuit. This simple mechanical-electrical interface provides a secure, reversible power connection.',
    pinInfo: [
      { name: 'Red Wire (+)', description: 'Positive lead. Connect to VIN on Arduino or +12V on motor driver.' },
      { name: 'Black Wire (-)', description: 'Negative lead. Connect to GND.' },
    ],
    specifications: {
      connectorType: 'I-Type snap connector',
      wireLength: '150 mm',
      wireGauge: '26 AWG',
      compatibleBattery: '9V PP3 type',
      material: 'Plastic housing with metal snap terminals',
    },
    usedInProjects: ['project-1', 'project-2', 'project-3', 'project-4', 'project-5', 'project-6', 'project-7'],
  },
  {
    id: 'buzzer',
    name: 'Piezo Buzzer (Active)',
    category: 'Output',
    image: '/images/components/buzzer.jpg',
    description:
      'An active piezoelectric buzzer that produces a fixed-frequency tone when powered. Used for audio alerts, alarms, and feedback signals in electronic projects.',
    workingPrinciple:
      'An active buzzer has a built-in oscillation circuit, so it produces a tone simply by applying DC voltage. Inside, a piezoelectric ceramic disc is bonded to a metal diaphragm. When voltage is applied, the internal oscillator drives the piezoelectric element, causing it to vibrate at its resonant frequency (typically 2-4 kHz), producing an audible tone. Unlike passive buzzers, active buzzers do not require an external frequency signal — just power on/off control.',
    pinInfo: [
      { name: 'Positive (+)', description: 'Longer leg. Connect to Arduino digital pin or 5V through a transistor for louder sound.' },
      { name: 'Negative (-)', description: 'Shorter leg. Connect to GND.' },
    ],
    specifications: {
      operatingVoltage: '3V - 5V DC',
      ratedVoltage: '5V DC',
      maxCurrent: '30 mA',
      soundOutput: '85 dB at 10 cm',
      resonantFrequency: '2300 Hz ± 300 Hz',
      type: 'Active (built-in oscillator)',
      operatingTemperature: '-20°C to +45°C',
      dimensions: '12 x 9.5 mm',
    },
    usedInProjects: ['project-6'],
  },
  {
    id: 'bluetooth-hc05',
    name: 'Bluetooth Module HC-05',
    category: 'Communication',
    image: '/images/components/bluetooth-hc05.jpg',
    description:
      'The HC-05 is a Bluetooth SPP (Serial Port Protocol) module that enables wireless serial communication between Arduino and Bluetooth-enabled devices like smartphones and laptops.',
    workingPrinciple:
      'The HC-05 converts serial UART data to Bluetooth wireless signals and vice versa. It operates in two modes: Command Mode (AT mode) for configuration using AT commands, and Data Mode for transparent serial data transfer. In Data Mode, any data sent to the module\'s RX pin via UART is transmitted wirelessly over Bluetooth, and data received wirelessly is output on the TX pin. It supports both Master and Slave roles — as a slave, it waits for a master device (phone) to connect; as master, it can initiate connections. The default baud rate is 9600bps and the default pairing PIN is 1234.',
    pinInfo: [
      { name: 'VCC', description: 'Power supply. Connect to 5V (module has onboard 3.3V regulator).' },
      { name: 'GND', description: 'Ground. Connect to Arduino GND.' },
      { name: 'TXD', description: 'Transmit data pin. Connect to Arduino RX (or SoftwareSerial RX pin).' },
      { name: 'RXD', description: 'Receive data pin. Connect to Arduino TX through a voltage divider (5V to 3.3V).' },
      { name: 'STATE', description: 'Outputs HIGH when Bluetooth is connected, LOW when disconnected.' },
      { name: 'EN/KEY', description: 'Hold HIGH during power-on to enter AT Command mode for configuration.' },
    ],
    specifications: {
      bluetoothVersion: 'Bluetooth 2.0 + EDR',
      frequency: '2.4 GHz ISM band',
      defaultBaudRate: '9600 bps',
      supportedBaudRates: '1200 to 1382400 bps',
      range: 'Up to 10 meters',
      operatingVoltage: '3.6V - 6V (onboard 3.3V regulator)',
      operatingCurrent: '30 - 40 mA',
      defaultPIN: '1234',
      protocol: 'Bluetooth SPP (Serial Port Profile)',
      modes: 'Master / Slave / Loopback',
      dimensions: '27 x 13 x 2 mm',
    },
    usedInProjects: ['project-3'],
  },
  {
    id: 'mpu6050',
    name: 'MPU6050 Accelerometer & Gyroscope',
    category: 'Sensor',
    image: '/images/components/mpu6050.jpg',
    description:
      'The MPU6050 is a 6-axis motion tracking device combining a 3-axis accelerometer and 3-axis gyroscope on a single chip. It communicates via I2C protocol and is used for gesture recognition and motion sensing.',
    workingPrinciple:
      'The accelerometer uses MEMS (Micro-Electro-Mechanical Systems) technology — a tiny proof mass on microscopic springs. When acceleration occurs, the mass moves relative to the fixed structure, and capacitive sensors detect this displacement on X, Y, and Z axes. The gyroscope uses the Coriolis effect — vibrating MEMS structures experience a deflection perpendicular to their vibration when rotated, which is detected capacitively. The built-in DMP (Digital Motion Processor) can compute complex motion algorithms onboard. Data is read via the I2C bus (address 0x68 or 0x69).',
    pinInfo: [
      { name: 'VCC', description: 'Power supply. Connect to 3.3V or 5V (module has voltage regulator).' },
      { name: 'GND', description: 'Ground. Connect to Arduino GND.' },
      { name: 'SCL', description: 'I2C clock line. Connect to Arduino A5 (SCL).' },
      { name: 'SDA', description: 'I2C data line. Connect to Arduino A4 (SDA).' },
      { name: 'XDA', description: 'Auxiliary I2C data for connecting external sensors (e.g., magnetometer).' },
      { name: 'XCL', description: 'Auxiliary I2C clock for connecting external sensors.' },
      { name: 'AD0', description: 'I2C address select. LOW = 0x68, HIGH = 0x69. Allows two MPU6050s on one bus.' },
      { name: 'INT', description: 'Interrupt output. Signals data ready or motion detection events.' },
    ],
    specifications: {
      accelerometerRange: '±2g, ±4g, ±8g, ±16g (selectable)',
      gyroscopeRange: '±250, ±500, ±1000, ±2000 °/s (selectable)',
      communicationProtocol: 'I2C (up to 400 kHz)',
      i2cAddress: '0x68 (AD0=LOW) or 0x69 (AD0=HIGH)',
      adcResolution: '16-bit',
      operatingVoltage: '2.3V - 3.4V (module: 3V - 5V)',
      operatingCurrent: '3.9 mA (all sensors active)',
      dmp: 'Built-in Digital Motion Processor',
      temperatureSensor: 'Built-in (-40°C to +85°C)',
      dimensions: '20 x 16 x 1 mm',
    },
    usedInProjects: ['project-4'],
  },
  {
    id: 'rf-transmitter',
    name: 'RF Transmitter Module (433 MHz)',
    category: 'Communication',
    image: '/images/components/rf-transmitter.jpg',
    description:
      'A 433 MHz RF transmitter module for wireless data transmission. Used with a matching RF receiver for short-range one-way wireless communication between two Arduinos.',
    workingPrinciple:
      'The RF transmitter uses ASK (Amplitude Shift Keying) modulation to encode digital data onto a 433 MHz radio frequency carrier wave. A logic HIGH input on the data pin increases the carrier amplitude, while a logic LOW decreases it. The modulated signal is amplified and transmitted through the antenna. The module transmits data serially — the Arduino sends data through a digital pin, which is modulated and transmitted wirelessly. An antenna (17.3 cm wire for 433 MHz quarter-wave) significantly improves the transmission range.',
    pinInfo: [
      { name: 'VCC', description: 'Power supply. 3V - 12V (higher voltage = greater range). Typically use 5V.' },
      { name: 'Data', description: 'Serial data input. Connect to Arduino digital pin (through VirtualWire or RadioHead library).' },
      { name: 'GND', description: 'Ground. Connect to Arduino GND.' },
      { name: 'ANT', description: 'Antenna connection point. Solder a 17.3 cm wire for optimal range at 433 MHz.' },
    ],
    specifications: {
      frequency: '433 MHz',
      modulationType: 'ASK (Amplitude Shift Keying)',
      operatingVoltage: '3V - 12V DC',
      dataRate: 'Up to 10 kbps',
      range: '20m (indoor) - 200m (outdoor, with antenna)',
      operatingCurrent: '20 - 28 mA',
      antennaLength: '17.3 cm (quarter-wave)',
      dimensions: '19 x 19 mm',
    },
    usedInProjects: ['project-4'],
  },
  {
    id: 'rf-receiver',
    name: 'RF Receiver Module (433 MHz)',
    category: 'Communication',
    image: '/images/components/rf-receiver.jpg',
    description:
      'A 433 MHz RF receiver module that receives wireless data from a matching RF transmitter. Used for building wireless remote controls and inter-Arduino communication.',
    workingPrinciple:
      'The RF receiver listens for 433 MHz radio signals and demodulates the ASK-encoded data. The received radio signal is filtered to isolate the 433 MHz frequency, then the ASK demodulator extracts the original digital data by detecting the amplitude changes. The recovered serial data is output on the Data pin for the Arduino to read. The receiver uses a superheterodyne architecture for better sensitivity and noise rejection compared to simple super-regenerative designs. An antenna wire improves reception quality and range.',
    pinInfo: [
      { name: 'VCC', description: 'Power supply. Connect to 5V on Arduino.' },
      { name: 'Data', description: 'Serial data output (2 pins, either can be used). Connect to Arduino digital pin.' },
      { name: 'GND', description: 'Ground. Connect to Arduino GND.' },
      { name: 'ANT', description: 'Antenna connection. Solder a 17.3 cm wire for optimal reception at 433 MHz.' },
    ],
    specifications: {
      frequency: '433 MHz',
      modulationType: 'ASK (Amplitude Shift Keying)',
      operatingVoltage: '5V DC',
      dataRate: 'Up to 10 kbps',
      sensitivity: '-105 dBm',
      operatingCurrent: '5.5 mA',
      architecture: 'Superheterodyne',
      antennaLength: '17.3 cm (quarter-wave)',
      dimensions: '30 x 14 x 7 mm',
    },
    usedInProjects: ['project-4'],
  },
  {
    id: 'relay-module',
    name: 'Relay Module (5V, Single Channel)',
    category: 'Switching',
    image: '/images/components/relay-module.jpg',
    description:
      'A single-channel 5V relay module that allows an Arduino to control high-power devices like AC appliances, motors, and lights. It provides electrical isolation between the control and load circuits.',
    workingPrinciple:
      'A relay is an electromagnetic switch. When the control signal (from Arduino) activates the coil, it creates a magnetic field that pulls a metal armature, mechanically switching the contacts. The module includes an optocoupler for electrical isolation between the Arduino and the relay coil, a flyback diode to suppress voltage spikes when the coil de-energizes, a transistor driver (since the relay coil draws more current than an Arduino pin can supply), and an LED indicator. The relay has three output terminals: COM (Common), NO (Normally Open — disconnected when relay is off), and NC (Normally Closed — connected when relay is off).',
    pinInfo: [
      { name: 'VCC', description: 'Power supply for relay coil. Connect to 5V on Arduino.' },
      { name: 'GND', description: 'Ground. Connect to Arduino GND.' },
      { name: 'IN (Signal)', description: 'Control input. LOW activates relay (active-low). Connect to Arduino digital pin.' },
      { name: 'COM', description: 'Common terminal. Connect to one wire of the controlled device.' },
      { name: 'NO (Normally Open)', description: 'Open when relay is off, closed when relay is activated. Most common connection.' },
      { name: 'NC (Normally Closed)', description: 'Closed when relay is off, open when relay is activated.' },
    ],
    specifications: {
      controlVoltage: '5V DC',
      triggerType: 'Active LOW (with optocoupler isolation)',
      coilCurrent: '70 mA',
      maxSwitchingVoltage: '250V AC / 30V DC',
      maxSwitchingCurrent: '10A',
      contactType: 'SPDT (Single Pole Double Throw)',
      contactRating: '10A 250VAC, 10A 30VDC',
      operatingTime: '10 ms',
      releaseTime: '5 ms',
      isolation: 'Optocoupler isolated',
      indicator: 'Relay status LED',
      dimensions: '50 x 26 x 18.5 mm',
    },
    usedInProjects: ['project-6'],
  },
  {
    id: 'potentiometer',
    name: 'Potentiometer (10KΩ)',
    category: 'Input',
    image: '/images/components/potentiometer.jpg',
    description:
      'A 10KΩ rotary potentiometer (variable resistor) with a knob for manual analog input. Used to control servo positions, LED brightness, motor speed, and other variable parameters.',
    workingPrinciple:
      'A potentiometer is a three-terminal variable resistor. It has a resistive element (track) with a sliding contact (wiper) that moves along it when the knob is rotated. The two outer terminals are connected to the ends of the resistive track, providing the full 10KΩ resistance. The middle terminal (wiper) provides a variable voltage proportional to its position on the track. When connected between 5V and GND with the wiper connected to an Arduino analog pin, it provides a voltage between 0V and 5V (read as 0-1023 by the 10-bit ADC). This makes it ideal for manual input control.',
    pinInfo: [
      { name: 'Terminal 1 (Left)', description: 'Connect to 5V or GND. One end of the resistive track.' },
      { name: 'Wiper (Center)', description: 'Variable output. Connect to Arduino analog input pin (A0-A5).' },
      { name: 'Terminal 3 (Right)', description: 'Connect to GND or 5V. Other end of the resistive track.' },
    ],
    specifications: {
      resistance: '10 KΩ (B10K)',
      taper: 'Linear (B-type)',
      tolerance: '±20%',
      powerRating: '0.5W',
      rotationAngle: '270° (mechanical)',
      shaftDiameter: '6 mm (D-shaft)',
      mountingType: 'Panel mount (3-pin through-hole)',
      dimensions: '16.5 x 16.5 x 13 mm',
    },
    usedInProjects: ['project-5'],
  },
  {
    id: 'voice-recognition-v3',
    name: 'Voice Recognition Module V3',
    category: 'Input',
    image: '/images/components/voice-recognition-v3.jpg',
    description:
      'A speaker-dependent voice recognition module capable of storing up to 80 voice commands in groups of 7. It can recognize trained voice commands and output corresponding signals to Arduino.',
    workingPrinciple:
      'The Voice Recognition Module V3 uses template-matching voice recognition. During training, the user speaks each command twice, and the module stores the audio pattern as a template in onboard flash memory. During recognition, the incoming audio from the built-in microphone is compared against stored templates using pattern matching algorithms. When a match is found (above a confidence threshold), the module sends the corresponding command index to the Arduino via serial UART communication. The module can load up to 7 commands at a time for recognition from its library of 80 stored commands. Recognition accuracy is typically 99% for the trained speaker in quiet environments.',
    pinInfo: [
      { name: 'VCC', description: 'Power supply. Connect to 5V on Arduino.' },
      { name: 'GND', description: 'Ground. Connect to Arduino GND.' },
      { name: 'RXD', description: 'Serial receive. Connect to Arduino TX pin (or SoftwareSerial TX).' },
      { name: 'TXD', description: 'Serial transmit. Connect to Arduino RX pin (or SoftwareSerial RX).' },
    ],
    specifications: {
      recognitionType: 'Speaker-dependent (train required)',
      maxCommands: '80 (stored in flash)',
      activeCommands: '7 (loaded at a time)',
      recognitionAccuracy: '99% (trained speaker, quiet environment)',
      communicationProtocol: 'UART (serial, 9600 bps default)',
      operatingVoltage: '4.5V - 5.5V',
      operatingCurrent: '< 40 mA',
      microphone: 'Built-in electret microphone',
      trainingRequired: 'Yes (speak each command twice)',
      supportedBaudRates: '2400, 4800, 9600, 19200, 38400',
      flashMemory: 'Onboard for command storage',
      dimensions: '31 x 50 mm',
    },
    usedInProjects: ['project-7'],
  },
];

/**
 * Get all components
 * @returns {Array} Array of all component objects
 */
export const getAllComponents = () => components;

/**
 * Get a single component by its ID
 * @param {string} id - The component ID
 * @returns {Object|undefined} The component object or undefined
 */
export const getComponentById = (id) => components.find((c) => c.id === id);

/**
 * Get components for a specific project
 * @param {Array} componentIds - Array of component IDs
 * @returns {Array} Array of matching component objects
 */
export const getComponentsByIds = (componentIds) =>
  components.filter((c) => componentIds.includes(c.id));

/**
 * Get components by category
 * @param {string} category - The category name
 * @returns {Array} Filtered components
 */
export const getComponentsByCategory = (category) =>
  components.filter((c) => c.category === category);

/**
 * Get all unique component categories
 * @returns {Array} Array of unique category strings
 */
export const getComponentCategories = () => [...new Set(components.map((c) => c.category))];

/**
 * Get components used in a specific project
 * @param {string} projectId - The project ID
 * @returns {Array} Components used in the project
 */
export const getComponentsForProject = (projectId) =>
  components.filter((c) => c.usedInProjects.includes(projectId));

export { components };
export default components;
