// ============================================================
// RoboLearn - Projects Data
// Complete configuration for all 8 official robotics projects
// ============================================================

const projects = [
  {
    id: 'project-1',
    title: 'Human Following Robot',
    slug: 'human-following-robot',
    aliases: ['human-following-robot', 'human-follower'],
    description:
      'Build a smart autonomous rover equipped with ultrasonic sensing, dual IR detectors, and an Arduino motor shield that tracks and follows a person in real time.',
    longDescription:
      'In this project, you will engineer a robotic companion that tracks human motion and navigates forward while keeping a safe, constant distance. Using an Arduino Uno paired with a dedicated motor shield, front-facing HC-SR04 ultrasonic sensor mounted on a scanning servo, and dual side IR proximity sensors, the robot detects the orientation and movement of a person ahead. When you step forward or change direction, the microcontroller dynamically adjusts the 4-wheel drive system to follow smoothly. You will master sensor fusion, motor shield current management, and responsive tracking control loops.',
    difficulty: 'Intermediate',
    estimatedTime: '4-5 hours',
    image: '/assets/diagrams/human-following-robot.png',
    components: [
      'arduino-uno',
      'arduino-motor-shield',
      'ultrasonic-hcsr04',
      'servo-sg90',
      'ir-sensor',
      'dc-gear-motor',
      'toggle-switch',
      '9v-battery',
    ],
    learningObjectives: [
      'Understand sensor fusion combining ultrasonic distance measurement with infrared direction detection',
      'Interface and power multi-channel DC motors using an Arduino Motor Shield',
      'Implement real-time target tracking and following algorithms with deadband safety zones',
      'Configure servo sweeping routines to keep the primary sensor locked on a moving target',
      'Design reliable mobile power distribution with a switch-isolated battery pack',
    ],
    category: 'Autonomous Robots',
    tags: ['Arduino', 'Motor Shield', 'Human Following', 'IR Sensor', 'Ultrasonic', '4WD'],
  },
  {
    id: 'project-2',
    title: 'Roboguard Resque Rover',
    slug: 'roboguard-rescue-rover',
    aliases: ['roboguard-rescue-rover', 'roboguard-resque-rover', 'robiguard', 'roboguard'],
    description:
      'Develop an IoT-powered search, rescue, and hazard reconnaissance rover powered by ESP32 with dual ultrasonic distance sensors, DHT22 climate monitoring, MQ-2 gas leak detection, and MPU6050 tilt telemetry.',
    longDescription:
      'Roboguard Rescue Rover is an advanced disaster reconnaissance and environmental inspection rover built on the high-performance ESP32-WROOM-32D controller. Designed for hazardous search-and-rescue operations, the rover features front and rear HC-SR04 ultrasonic sensors for 360-degree obstacle awareness, an MQ-2 sensor for combustible gas and smoke leak detection, a DHT22 sensor for real-time ambient temperature and humidity tracking, and an MPU6050 6-axis gyro/accelerometer to report rover tilt angle and prevent rollovers. An onboard buzzer and Wi-Fi telemetry dashboard provide instantaneous operator alerts during critical missions.',
    difficulty: 'Advanced',
    estimatedTime: '5-6 hours',
    image: '/assets/diagrams/roboguard-rescue-rover.png',
    components: [
      'esp32',
      'ultrasonic-hcsr04',
      'dht22',
      'mq2-gas-sensor',
      'mpu6050',
      'buzzer',
      'l298n-motor-driver',
      'dc-gear-motor',
      'battery-18650-pack',
    ],
    learningObjectives: [
      'Program the ESP32 dual-core microcontroller for multi-sensor data acquisition and Wi-Fi streaming',
      'Calibrate and read analog gas concentrations from the MQ-2 sensor with safety thresholds',
      'Implement 6-DOF inertial measurement and tilt detection using the MPU6050 over I2C',
      'Coordinate front and rear ultrasonic obstacle safety monitoring with an audible alarm buzzer',
      'Control high-torque DC drive motors via L298N H-Bridge with pulse-width modulation speed control',
    ],
    category: 'IoT & Rescue Robotics',
    tags: ['ESP32', 'RoboGuard', 'Rescue', 'MQ-2 Gas', 'DHT22', 'MPU6050', 'IoT', 'Advanced'],
  },
  {
    id: 'project-3',
    title: 'Rc Car',
    slug: 'rc-car',
    aliases: ['rc-car', 'radio-controlled-car', 'wifi-control-car'],
    description:
      'Assemble a high-power 2.4GHz radio-controlled vehicle using a FlySky FS-iA6 6-channel receiver, dual 43A IBT-2 high-current motor drivers, step-down buck regulation, and 4 high-torque gear motors.',
    longDescription:
      'In this project, you will build an industrial-grade radio-controlled vehicle designed for heavy terrain and extreme torque. Featuring a FlySky FS-iA6 2.4GHz AFHDS 2A receiver, this rover communicates directly with professional hobby transmitters over wide operating ranges. Power is handled through two independent IBT-2 (BTS7960) 43A H-Bridge drivers for left and right drive tracks, with a 12V high-capacity battery stepped down to 5V logic power via an LM2596 buck converter. You will learn pulse-width modulation signal decoding, differential skid-steering mechanics, and heavy-current circuit isolation.',
    difficulty: 'Intermediate',
    estimatedTime: '4-5 hours',
    image: '/assets/diagrams/rc-car.png',
    components: [
      'fs-ia6-receiver',
      'ibt-2-driver',
      'buck-converter',
      'dc-gear-motor',
      'battery-18650-pack',
      'nodemcu-esp8266',
      'l298n-motor-driver',
    ],
    learningObjectives: [
      'Understand 2.4GHz RC receiver pulse-width modulation (PWM) channel signal decoding',
      'Wire and control high-current IBT-2 (BTS7960) 43A motor drivers safely without thermal throttling',
      'Step down high-voltage motor packs to stable 5V logic rails with an LM2596 buck regulator',
      'Implement smooth proportional skid-steering control for dual left/right motor banks',
      'Master high-current wiring safety, ground bonding, and noise suppression practices',
    ],
    category: 'RC & Teleoperation',
    tags: ['RC Car', 'FlySky', 'IBT-2', 'BTS7960', 'Buck Converter', '4WD', 'High Power'],
  },
  {
    id: 'project-4',
    title: 'Diy Power Bank',
    slug: 'diy-power-bank',
    aliases: ['diy-power-bank', 'power-bank'],
    description:
      'Construct a portable rechargeable 5V power bank utilizing dual 3.7V 18650 lithium-ion cells in parallel, integrated charging management, 5V boost circuitry, and over-current protection.',
    longDescription:
      'Understanding portable energy storage is foundational to modern robotics. In this project, you will build a safe, high-efficiency DIY Power Bank from the ground up. You will connect two matched 3.7V 18650 lithium-ion cells in parallel to double battery capacity while maintaining safe nominal voltage, and wire them to a multi-stage power bank management module. The module features micro-USB 5V charging input with CC/CV charging profiles, internal over-charge/over-discharge protection, and a synchronous boost converter supplying steady 5V DC over dual USB-A ports to run microcontrollers and charge portable devices.',
    difficulty: 'Beginner',
    estimatedTime: '2-3 hours',
    image: '/assets/diagrams/diy-power-bank.png',
    components: [
      '18650-cell',
      'power-bank-module',
    ],
    learningObjectives: [
      'Master parallel vs series cell topologies and battery capacity calculation (mAh)',
      'Understand lithium-ion constant-current/constant-voltage (CC/CV) charge and discharge cycles',
      'Learn how DC-DC synchronous step-up (boost) converters generate stable 5V output from 3.7V cells',
      'Identify critical safety protections: over-voltage, under-voltage cutoff, short-circuit protection',
      'Inspect polarity markings and solder high-current battery tabs securely',
    ],
    category: 'Power Systems',
    tags: ['Battery', '18650', 'Power Bank', 'Boost Converter', 'Electronics', 'Hardware'],
  },
  {
    id: 'project-5',
    title: 'Rovix Otto DIY Humanoid Robot',
    slug: 'rovix-otto-diy-humanoid-robot',
    aliases: ['rovix-otto-diy-humanoid-robot', 'rovix-otto', 'otto-humanoid-robot', 'otto-robot'],
    description:
      'Assemble and program an interactive bipedal humanoid robot powered by ESP32, featuring 4 SG90 servos for walking and dancing, an 8x8 MAX7219 LED facial expression matrix, ultrasonic eyes, and sound feedback.',
    longDescription:
      'The Rovix Otto DIY Humanoid Robot is an expressive, interactive bipedal robot designed to teach inverse kinematics, biomechanical motion, and digital facial expressions. Controlled by an ESP32 microcontroller, Otto walks, turns, and dances using four SG90 micro servos configured for left/right legs and feet. An 8x8 MAX7219 red LED matrix serves as an animated mouth and eyes displaying happy, surprised, and angry faces. Front ultrasonic eyes detect approaching obstacles, and a buzzer creates chiptune sound effects. Program Otto for autonomous obstacle avoidance or choreograph custom dance moves!',
    difficulty: 'Intermediate',
    estimatedTime: '4-5 hours',
    image: '/assets/diagrams/rovix-otto-diy-humanoid-robot.png',
    components: [
      'esp32',
      'max7219-matrix',
      'ultrasonic-hcsr04',
      'buzzer',
      'servo-sg90',
    ],
    learningObjectives: [
      'Program coordinated multi-servo bipedal gait cycles (walk forward, turn left/right, moonwalk, dance)',
      'Control an 8x8 MAX7219 LED dot matrix over SPI to display custom animated bitmap expressions',
      'Integrate HC-SR04 ultrasonic distance sensing to trigger obstacle reaction behaviors',
      'Generate musical tones and expressive frequency sweeps with a piezoelectric buzzer',
      'Structure clean state machine software architecture for interactive robotic behaviors',
    ],
    category: 'Humanoid & Bipeds',
    tags: ['ESP32', 'Humanoid', 'Biped', 'MAX7219', 'LED Matrix', 'Servos', 'Otto', 'Walking Robot'],
  },
  {
    id: 'project-6',
    title: 'Bluetooth Connected Vaccum Cleaner Car',
    slug: 'bluetooth-connected-vacuum-cleaner-car',
    aliases: [
      'bluetooth-connected-vacuum-cleaner-car',
      'bluetooth-connected-vaccum-cleaner-car',
      'bluetooth-vacuum-cleaner',
      'bluetooth-controlled-car',
    ],
    description:
      'Build a mobile wireless cleaning rover controlled from an Android smartphone via HC-05 Bluetooth module, Arduino Uno, L298N driver, 3-cell 18650 power pack, and cleaning suction mechanism.',
    longDescription:
      'In this project, you will construct a smart Bluetooth Connected Vacuum Cleaner Car that combines wireless teleoperation with autonomous debris clearing. Driven by an Arduino Uno and an L298N dual H-bridge motor driver powered by a 3x 18650 (11.1V-12.6V) lithium battery pack, the vehicle receives directional commands and speed parameters wirelessly through an HC-05 serial Bluetooth transceiver. The project covers serial command parsing, resistor voltage division for protecting 3.3V logic lines, master power switch isolation, and motor driving with dual gearboxes.',
    difficulty: 'Intermediate',
    estimatedTime: '4-5 hours',
    image: '/assets/diagrams/bluetooth-connected-vacuum-cleaner-car.png',
    components: [
      'arduino-uno',
      'bluetooth-hc05',
      'l298n-motor-driver',
      'dc-gear-motor',
      'battery-18650-pack',
      'toggle-switch',
      'resistor-220',
    ],
    learningObjectives: [
      'Configure and pair the HC-05 Bluetooth module using AT commands and UART serial communication',
      'Construct a voltage divider circuit to safely interface 5V Arduino TX with 3.3V HC-05 RX',
      'Build an Android remote control interface or use standard gamepad apps for vehicle teleoperation',
      'Manage high-capacity 3-cell 18650 battery packs with safe on/off switch isolation',
      'Implement real-time directional motor control logic (Forward, Backward, Left, Right, Spin, Stop)',
    ],
    category: 'Wireless & Smart Appliances',
    tags: ['Bluetooth', 'HC-05', 'Arduino', 'Vacuum Cleaner', 'L298N', 'Wireless', '18650 Pack'],
  },
  {
    id: 'project-7',
    title: 'Obstacle Avoiding Robot',
    slug: 'obstacle-avoiding-robot',
    aliases: ['obstacle-avoiding-robot', 'smart-obstacle-avoiding-robot'],
    description:
      'Construct a classic autonomous rover that scans its environment using a panoramic servo-mounted HC-SR04 ultrasonic sensor, makes navigational decisions, and steers clear of barriers.',
    longDescription:
      'The Obstacle Avoiding Robot is the quintessential robotics foundation project. Using an Arduino Uno, an HC-SR04 ultrasonic transducer mounted atop an SG90 micro-servo, and an L298N dual H-bridge driver powering two geared DC drive wheels, the robot drives continuously until an obstacle appears within 25 cm. It stops, pans the servo left and right to inspect the surroundings, computes the clearest path with maximum distance clearance, and executes a pivot turn toward the open route. Independent 9V battery rails ensure clean logic power for the Arduino while isolating noisy motor current spikes.',
    difficulty: 'Beginner',
    estimatedTime: '3-4 hours',
    image: '/assets/diagrams/obstacle-avoiding-robot.png',
    components: [
      'arduino-uno',
      'ultrasonic-hcsr04',
      'servo-sg90',
      'l298n-motor-driver',
      'dc-gear-motor',
      '9v-battery',
    ],
    learningObjectives: [
      'Understand ultrasonic echo timing physics to compute distance in centimeters',
      'Control an SG90 servo motor with PWM angles to create a rotating radar sensor turret',
      'Write reactive decision-making navigation algorithms with priority lookaround routines',
      'Interface the L298N dual motor driver for bi-directional differential steering',
      'Isolate microcontroller logic ground from high-inductance DC motor drive supplies',
    ],
    category: 'Autonomous Navigation',
    tags: ['Arduino', 'Obstacle Avoiding', 'Ultrasonic', 'Servo Turret', 'L298N', 'Beginner'],
  },
  {
    id: 'project-8',
    title: 'Line Following Robot',
    slug: 'line-following-robot',
    aliases: ['line-following-robot', 'line-follower'],
    description:
      'Create an autonomous guidance robot that detects and precisely follows contrast path lines using dual infrared reflectance sensors and high-speed differential drive steering.',
    longDescription:
      'Line Following Robots represent the backbone of automated guided vehicles (AGVs) used in modern smart warehouses and industrial assembly lines. In this project, you will build an autonomous ground vehicle utilizing two high-sensitivity infrared (IR) optical reflectance sensors positioned underneath the chassis. The Arduino reads optical surface reflectivity—distinguishing black guidance lines from white flooring—and executes real-time proportional steering corrections via an L298N dual H-bridge motor driver. You will explore optical reflectance principles, sensor calibration, and smooth line tracking logic.',
    difficulty: 'Beginner',
    estimatedTime: '3-4 hours',
    image: '/assets/diagrams/obstacle-avoiding-robot.png',
    components: [
      'arduino-uno',
      'ir-sensor',
      'l298n-motor-driver',
      'dc-gear-motor',
      '9v-battery',
      'battery-connector',
    ],
    learningObjectives: [
      'Calibrate analog and digital IR reflectance sensors for surface contrast detection',
      'Design differential steering algorithms for smooth trajectory correction along straightaways and sharp curves',
      'Understand closed-loop feedback control and reduce hunting/oscillations along the guidance track',
      'Program Arduino interrupts and high-speed sensor sampling routines for fast course completion',
      'Tune motor speed PWM duty cycles through L298N enable pins for optimal mechanical traction',
    ],
    category: 'Autonomous Navigation',
    tags: ['Arduino', 'Line Following', 'IR Sensor', 'L298N', 'Robotics Basics', 'Beginner'],
  },
];

/**
 * Get a project by its slug or ID or alias
 * @param {string} slug - The project slug or ID
 * @returns {Object|undefined} The project object or undefined
 */
export const getProjectBySlug = (slug) => {
  if (!slug) return projects[0];
  const normalized = String(slug).toLowerCase().trim();
  return (
    projects.find((p) => p.slug === normalized || p.id === normalized) ||
    projects.find((p) => p.aliases?.includes(normalized)) ||
    (normalized.includes('human') ? projects.find((p) => p.slug === 'human-following-robot') : null) ||
    (normalized.includes('rescue') || normalized.includes('resque') || normalized.includes('robiguard') || normalized.includes('roboguard') ? projects.find((p) => p.slug === 'roboguard-rescue-rover') : null) ||
    (normalized.includes('rc') || normalized.includes('wifi') ? projects.find((p) => p.slug === 'rc-car') : null) ||
    (normalized.includes('power') ? projects.find((p) => p.slug === 'diy-power-bank') : null) ||
    (normalized.includes('otto') || normalized.includes('rovix') ? projects.find((p) => p.slug === 'rovix-otto-diy-humanoid-robot') : null) ||
    (normalized.includes('vaccum') || normalized.includes('vacuum') || normalized.includes('bluetooth') ? projects.find((p) => p.slug === 'bluetooth-connected-vacuum-cleaner-car') : null) ||
    (normalized.includes('obstacle') ? projects.find((p) => p.slug === 'obstacle-avoiding-robot') : null) ||
    (normalized.includes('line') ? projects.find((p) => p.slug === 'line-following-robot') : null) ||
    projects[0]
  );
};

/**
 * Get projects filtered by difficulty level
 * @param {string} difficulty - 'Beginner', 'Intermediate', or 'Advanced'
 * @returns {Array} Filtered projects
 */
export const getProjectsByDifficulty = (difficulty) =>
  projects.filter((p) => p.difficulty === difficulty);

/**
 * Get projects filtered by category
 * @param {string} category - The category name
 * @returns {Array} Filtered projects
 */
export const getProjectsByCategory = (category) =>
  projects.filter((p) => p.category === category);

/**
 * Get all unique project categories
 * @returns {Array} Array of unique category strings
 */
export const getCategories = () => [...new Set(projects.map((p) => p.category))];

/**
 * Get all unique tags across all projects
 * @returns {Array} Array of unique tag strings
 */
export const getAllTags = () => [...new Set(projects.flatMap((p) => p.tags))];

export { projects };
export default projects;
