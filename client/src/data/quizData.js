// ============================================================
// RoboLearn - Quiz Data
// Quiz questions for each robotics project, keyed by project slug
// ============================================================

const quizData = {
  'smart-obstacle-avoiding-robot': [
    {
      id: 1,
      question: 'What sensor is used to detect obstacles in a smart obstacle-avoiding robot?',
      options: [
        'A. IR Sensor',
        'B. HC-SR04 Ultrasonic Sensor',
        'C. LDR Sensor',
        'D. Temperature Sensor',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-SR04 ultrasonic sensor emits ultrasonic sound waves and measures the time taken for the echo to return, allowing it to calculate distance to obstacles.',
    },
    {
      id: 2,
      question: 'What motor driver is commonly used in obstacle-avoiding robots to control DC motors?',
      options: [
        'A. ULN2003',
        'B. A4988',
        'C. L298N Motor Driver',
        'D. TB6612',
      ],
      correctAnswer: 2,
      explanation:
        'The L298N is a dual H-bridge motor driver capable of controlling two DC motors simultaneously, making it ideal for robotics projects requiring forward, backward, and turning movements.',
    },
    {
      id: 3,
      question: 'What does the ultrasonic sensor measure to determine distance?',
      options: [
        'A. Light intensity',
        'B. Temperature difference',
        'C. Time between sending and receiving sound waves',
        'D. Magnetic field strength',
      ],
      correctAnswer: 2,
      explanation:
        'The ultrasonic sensor sends out a pulse of sound at 40kHz and times how long it takes for the echo to bounce back. Distance is calculated using the formula: Distance = (Time × Speed of Sound) / 2.',
    },
    {
      id: 4,
      question: 'What is the typical detection range of the HC-SR04 ultrasonic sensor?',
      options: [
        'A. 1cm to 10cm',
        'B. 2cm to 400cm',
        'C. 5cm to 50cm',
        'D. 10cm to 1000cm',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-SR04 has an effective range of 2cm to 400cm (approximately 1 inch to 13 feet), with a measuring angle of about 15 degrees.',
    },
    {
      id: 5,
      question: 'Which pin on the Arduino is typically used to trigger the ultrasonic sensor?',
      options: [
        'A. Analog pin only',
        'B. Any digital pin',
        'C. Only pin 13',
        'D. Only the TX pin',
      ],
      correctAnswer: 1,
      explanation:
        'The trigger and echo pins of the HC-SR04 can be connected to any available digital I/O pins on the Arduino. The trigger pin sends a 10μs pulse to initiate measurement.',
    },
    {
      id: 6,
      question: 'What happens when the obstacle-avoiding robot detects an obstacle within threshold distance?',
      options: [
        'A. It speeds up to pass quickly',
        'B. It stops and shuts down',
        'C. It changes direction to avoid the obstacle',
        'D. It sends a Bluetooth signal',
      ],
      correctAnswer: 2,
      explanation:
        'When an obstacle is detected within the threshold distance, the robot\'s algorithm commands the motors to stop and then turn (left or right) to find a clear path before moving forward again.',
    },
    {
      id: 7,
      question: 'What voltage does the HC-SR04 ultrasonic sensor require?',
      options: [
        'A. 3.3V',
        'B. 5V',
        'C. 9V',
        'D. 12V',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-SR04 operates at 5V DC, which is conveniently supplied directly from the Arduino\'s 5V output pin.',
    },
    {
      id: 8,
      question: 'How many DC motors are typically used in a basic obstacle-avoiding robot?',
      options: [
        'A. 1 motor',
        'B. 2 motors',
        'C. 4 motors',
        'D. 6 motors',
      ],
      correctAnswer: 1,
      explanation:
        'A basic obstacle-avoiding robot uses 2 DC gear motors — one for each wheel on either side. Differential drive steering is achieved by running them at different speeds or directions.',
    },
    {
      id: 9,
      question: 'Which Arduino function is used to read the echo pulse duration from the ultrasonic sensor?',
      options: [
        'A. analogRead()',
        'B. digitalRead()',
        'C. pulseIn()',
        'D. Serial.read()',
      ],
      correctAnswer: 2,
      explanation:
        'The pulseIn() function reads the duration of a HIGH or LOW pulse on a pin. For the ultrasonic sensor, it measures the duration of the echo pulse, which is proportional to distance.',
    },
    {
      id: 10,
      question: 'What is the purpose of the Enable pins (ENA, ENB) on the L298N motor driver?',
      options: [
        'A. To supply power to the module',
        'B. To control motor speed using PWM signals',
        'C. To connect to the ultrasonic sensor',
        'D. To program the motor driver',
      ],
      correctAnswer: 1,
      explanation:
        'The Enable pins (ENA and ENB) on the L298N accept PWM signals from the Arduino to control the speed of each motor. A higher duty cycle means faster motor rotation.',
    },
  ],

  'line-following-robot': [
    {
      id: 1,
      question: 'What type of sensor is used in a line-following robot to detect the line?',
      options: [
        'A. Ultrasonic sensor',
        'B. IR (Infrared) sensor',
        'C. Temperature sensor',
        'D. Pressure sensor',
      ],
      correctAnswer: 1,
      explanation:
        'IR sensors emit infrared light and measure the reflection. Dark surfaces (the line) absorb IR light and reflect less, while light surfaces reflect more, allowing the sensor to distinguish the line.',
    },
    {
      id: 2,
      question: 'How many IR sensors are typically used in a basic line-following robot?',
      options: [
        'A. 1 sensor',
        'B. 2 sensors',
        'C. 5 sensors',
        'D. 8 sensors',
      ],
      correctAnswer: 1,
      explanation:
        'A basic line-following robot uses 2 IR sensors placed side by side at the front, one on each side of the line. The difference in their readings determines which direction to steer.',
    },
    {
      id: 3,
      question: 'What color line does a standard line-following robot typically follow?',
      options: [
        'A. White line on dark surface',
        'B. Black line on white surface',
        'C. Red line on green surface',
        'D. Blue line on yellow surface',
      ],
      correctAnswer: 1,
      explanation:
        'Most line-following robots follow a black line on a white surface because the contrast in IR reflectivity is greatest between black (absorbs IR) and white (reflects IR) surfaces.',
    },
    {
      id: 4,
      question: 'What is differential drive steering?',
      options: [
        'A. Using a steering wheel mechanism',
        'B. Controlling direction by varying the speed of left and right wheels independently',
        'C. Using four-wheel drive',
        'D. A type of gear system',
      ],
      correctAnswer: 1,
      explanation:
        'Differential drive steering controls direction by running the left and right motors at different speeds. To turn left, the right motor runs faster; to turn right, the left motor runs faster.',
    },
    {
      id: 5,
      question: 'What does proportional control mean in the context of line following?',
      options: [
        'A. The motors always run at full speed',
        'B. The correction applied is proportional to how far the robot is from the line',
        'C. Both sensors must read the same value',
        'D. The robot follows the line at a constant speed',
      ],
      correctAnswer: 1,
      explanation:
        'Proportional control adjusts the motor speeds based on how far off-center the robot is from the line. A larger deviation results in a stronger correction, leading to smoother tracking.',
    },
    {
      id: 6,
      question: 'What happens when both IR sensors detect a white surface (no line)?',
      options: [
        'A. The robot moves forward',
        'B. The robot has lost the line and needs to search for it',
        'C. The robot stops permanently',
        'D. The sensors are malfunctioning',
      ],
      correctAnswer: 1,
      explanation:
        'When both sensors read white (no line detected), the robot has gone off the track. It typically continues with the last turning direction or executes a search pattern to find the line again.',
    },
    {
      id: 7,
      question: 'What is the role of the potentiometer on IR sensor modules?',
      options: [
        'A. To control the motor speed',
        'B. To adjust the sensor sensitivity threshold',
        'C. To change the LED color',
        'D. To set the battery voltage',
      ],
      correctAnswer: 1,
      explanation:
        'The potentiometer on IR sensor modules allows you to calibrate the detection threshold — adjusting how much reflected light is needed to trigger a HIGH or LOW output for different surface conditions.',
    },
    {
      id: 8,
      question: 'When the left IR sensor detects the line (black) and the right sensor detects white, the robot should:',
      options: [
        'A. Move straight',
        'B. Turn left',
        'C. Turn right',
        'D. Stop',
      ],
      correctAnswer: 1,
      explanation:
        'When the left sensor detects the line, it means the line is veering to the left of the robot. The robot should turn left to get back on track by slowing or stopping the left motor and running the right motor.',
    },
    {
      id: 9,
      question: 'What type of output does a typical IR sensor module provide?',
      options: [
        'A. Analog voltage only',
        'B. Digital HIGH or LOW signal',
        'C. PWM signal',
        'D. Serial data',
      ],
      correctAnswer: 1,
      explanation:
        'Most IR sensor modules provide a digital output — HIGH (1) when a reflective surface is detected and LOW (0) for a dark surface (or vice versa, depending on the module).',
    },
    {
      id: 10,
      question: 'What is the main advantage of using more IR sensors (e.g., 5 sensors) in a line-following robot?',
      options: [
        'A. Lower cost',
        'B. Simpler code',
        'C. Better accuracy and smoother line tracking',
        'D. Faster motor speed',
      ],
      correctAnswer: 2,
      explanation:
        'More sensors provide finer resolution of the line position, enabling more precise proportional control. This results in smoother tracking, especially on curves and intersections.',
    },
  ],

  'bluetooth-controlled-car': [
    {
      id: 1,
      question: 'What Bluetooth module is commonly used in Arduino-based Bluetooth cars?',
      options: [
        'A. ESP8266',
        'B. HC-05',
        'C. NRF24L01',
        'D. HC-SR04',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-05 is a Bluetooth Serial Port Protocol (SPP) module that enables wireless serial communication between the Arduino and a smartphone or computer.',
    },
    {
      id: 2,
      question: 'What type of communication does the HC-05 Bluetooth module use with Arduino?',
      options: [
        'A. I2C communication',
        'B. SPI communication',
        'C. Serial (UART) communication',
        'D. USB communication',
      ],
      correctAnswer: 2,
      explanation:
        'The HC-05 communicates with Arduino using Serial (UART) protocol through TX and RX pins. Data sent from a smartphone app is received on the Arduino serial port.',
    },
    {
      id: 3,
      question: 'What is the default baud rate for the HC-05 Bluetooth module?',
      options: [
        'A. 4800',
        'B. 9600',
        'C. 38400',
        'D. 115200',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-05 module has a default baud rate of 9600 bps (bits per second) in data mode. This must match the baud rate set in the Arduino Serial.begin() function.',
    },
    {
      id: 4,
      question: 'If the smartphone app sends the character "F", what action should the Bluetooth car perform?',
      options: [
        'A. Stop',
        'B. Move Forward',
        'C. Move Backward',
        'D. Turn Left',
      ],
      correctAnswer: 1,
      explanation:
        'In a typical Bluetooth car protocol, specific characters are mapped to actions: "F" for Forward, "B" for Backward, "L" for Left, "R" for Right, and "S" for Stop.',
    },
    {
      id: 5,
      question: 'What is the typical range of the HC-05 Bluetooth module?',
      options: [
        'A. 1-2 meters',
        'B. 10 meters (up to 30m in open space)',
        'C. 100 meters',
        'D. 1 kilometer',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-05 typically has a range of about 10 meters, and can reach up to 30 meters in an open area without obstructions. Walls and interference can reduce this range.',
    },
    {
      id: 6,
      question: 'Which Arduino function checks if data is available on the serial port from Bluetooth?',
      options: [
        'A. Serial.read()',
        'B. Serial.available()',
        'C. Serial.write()',
        'D. Serial.begin()',
      ],
      correctAnswer: 1,
      explanation:
        'Serial.available() returns the number of bytes available to read from the serial buffer. If it returns a value greater than 0, there is incoming data from the Bluetooth module to process.',
    },
    {
      id: 7,
      question: 'What is the operating voltage of the HC-05 Bluetooth module?',
      options: [
        'A. 3.3V only',
        'B. 3.3V to 6V (typically 5V)',
        'C. 9V',
        'D. 12V',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-05 module operates at 3.3V logic but has an onboard voltage regulator that allows it to be powered with 3.3V to 6V, commonly powered from the Arduino\'s 5V pin.',
    },
    {
      id: 8,
      question: 'What is the difference between HC-05 and HC-06 Bluetooth modules?',
      options: [
        'A. HC-05 is WiFi, HC-06 is Bluetooth',
        'B. HC-05 can be master or slave; HC-06 is slave only',
        'C. They are identical',
        'D. HC-06 has longer range',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-05 can be configured as either a master or slave device, while the HC-06 can only operate as a slave. For most robotics projects, either works since the phone acts as the master.',
    },
    {
      id: 9,
      question: 'To make the Bluetooth car turn left, which motor configuration is used?',
      options: [
        'A. Both motors forward at same speed',
        'B. Left motor stops or reverses, right motor forward',
        'C. Both motors stop',
        'D. Both motors reverse',
      ],
      correctAnswer: 1,
      explanation:
        'To turn left, the left motor is either stopped or reversed while the right motor continues forward. This creates a differential in wheel speeds causing the robot to pivot left.',
    },
    {
      id: 10,
      question: 'What should be done before connecting the HC-05 TX pin to Arduino RX pin?',
      options: [
        'A. Nothing special is needed',
        'B. Use a voltage divider (HC-05 TX is 3.3V, compatible, but RX needs level shifting)',
        'C. Add a capacitor',
        'D. Use an amplifier',
      ],
      correctAnswer: 1,
      explanation:
        'The HC-05 module operates at 3.3V logic. While Arduino can read 3.3V signals, sending 5V from Arduino TX to HC-05 RX can damage it. A voltage divider is recommended for the connection from Arduino TX to HC-05 RX.',
    },
  ],

  'gesture-controlled-robot': [
    {
      id: 1,
      question: 'What sensor is used to detect hand gestures in the gesture-controlled robot?',
      options: [
        'A. Ultrasonic sensor',
        'B. MPU6050 Accelerometer and Gyroscope',
        'C. IR sensor',
        'D. Flex sensor',
      ],
      correctAnswer: 1,
      explanation:
        'The MPU6050 is a 6-axis motion tracking device combining a 3-axis accelerometer and 3-axis gyroscope. It detects hand tilt angles and movement to generate gesture commands.',
    },
    {
      id: 2,
      question: 'What communication protocol does the MPU6050 use to communicate with Arduino?',
      options: [
        'A. SPI',
        'B. UART',
        'C. I2C',
        'D. Bluetooth',
      ],
      correctAnswer: 2,
      explanation:
        'The MPU6050 uses the I2C (Inter-Integrated Circuit) protocol for communication, connecting through the SDA (data) and SCL (clock) pins on the Arduino.',
    },
    {
      id: 3,
      question: 'What type of wireless communication is used between the transmitter (hand) and receiver (robot)?',
      options: [
        'A. WiFi',
        'B. Bluetooth',
        'C. RF (Radio Frequency)',
        'D. Infrared',
      ],
      correctAnswer: 2,
      explanation:
        'RF (Radio Frequency) modules are used for wireless communication between the transmitter on the hand and the receiver on the robot, providing reliable one-way data transmission.',
    },
    {
      id: 4,
      question: 'How many Arduino boards are needed for a gesture-controlled robot?',
      options: [
        'A. 1 Arduino',
        'B. 2 Arduinos',
        'C. 3 Arduinos',
        'D. No Arduino needed',
      ],
      correctAnswer: 1,
      explanation:
        'Two Arduinos are required — one on the transmitter side (hand glove with MPU6050 + RF transmitter) and one on the receiver side (robot with RF receiver + motor driver).',
    },
    {
      id: 5,
      question: 'What does the accelerometer in MPU6050 measure?',
      options: [
        'A. Magnetic field',
        'B. Linear acceleration along X, Y, and Z axes',
        'C. Temperature',
        'D. Sound frequency',
      ],
      correctAnswer: 1,
      explanation:
        'The accelerometer measures linear acceleration (including gravity) along three axes. By measuring the gravitational component, it can determine the tilt angle of the hand.',
    },
    {
      id: 6,
      question: 'If the hand is tilted forward (away from you), what should the robot do?',
      options: [
        'A. Move backward',
        'B. Move forward',
        'C. Turn left',
        'D. Stop',
      ],
      correctAnswer: 1,
      explanation:
        'Tilting the hand forward maps to the forward command. The accelerometer detects a change in the Y-axis acceleration, and this data is transmitted to the robot to drive both motors forward.',
    },
    {
      id: 7,
      question: 'What is the I2C address of the MPU6050 when the AD0 pin is connected to GND?',
      options: [
        'A. 0x68',
        'B. 0x76',
        'C. 0x3C',
        'D. 0x27',
      ],
      correctAnswer: 0,
      explanation:
        'The default I2C address of the MPU6050 is 0x68 when the AD0 pin is connected to GND. If AD0 is connected to VCC, the address changes to 0x69.',
    },
    {
      id: 8,
      question: 'What frequency do typical RF modules (like 433MHz) operate at?',
      options: [
        'A. 433 MHz',
        'B. 2.4 GHz',
        'C. 5 GHz',
        'D. 900 MHz',
      ],
      correctAnswer: 0,
      explanation:
        'Common RF modules used in robotics operate at 433 MHz (or 315 MHz in some regions). These are low-power, short-range wireless modules ideal for simple data transmission.',
    },
    {
      id: 9,
      question: 'What Arduino library is commonly used to work with the MPU6050?',
      options: [
        'A. Servo.h',
        'B. Wire.h (for I2C) and MPU6050 library',
        'C. SoftwareSerial.h',
        'D. EEPROM.h',
      ],
      correctAnswer: 1,
      explanation:
        'The Wire.h library handles I2C communication, and dedicated MPU6050 libraries (like the one by Jeff Rowberg) simplify reading accelerometer and gyroscope data.',
    },
    {
      id: 10,
      question: 'What is the role of the gyroscope in the MPU6050?',
      options: [
        'A. Measure distance',
        'B. Measure angular velocity (rotation rate)',
        'C. Measure temperature',
        'D. Measure light intensity',
      ],
      correctAnswer: 1,
      explanation:
        'The gyroscope measures angular velocity — how fast the sensor is rotating around each axis. Combined with accelerometer data, it provides accurate orientation tracking.',
    },
  ],

  'robotic-arm-controller': [
    {
      id: 1,
      question: 'What type of motor is used to control individual joints in a robotic arm?',
      options: [
        'A. DC motor',
        'B. Stepper motor',
        'C. Servo motor (SG90)',
        'D. Brushless motor',
      ],
      correctAnswer: 2,
      explanation:
        'SG90 servo motors are used because they can rotate to precise angles (0-180°) and hold their position. This precision is essential for controlling robotic arm joint positions.',
    },
    {
      id: 2,
      question: 'What signal does a servo motor use to determine its position?',
      options: [
        'A. Analog voltage level',
        'B. PWM (Pulse Width Modulation) signal',
        'C. I2C data',
        'D. Digital HIGH/LOW only',
      ],
      correctAnswer: 1,
      explanation:
        'Servo motors use PWM signals where the pulse width determines the angle. A pulse of 1ms corresponds to 0°, 1.5ms to 90°, and 2ms to 180° (approximately).',
    },
    {
      id: 3,
      question: 'What component is used as the input device to control servo positions manually?',
      options: [
        'A. Push buttons',
        'B. Touch screen',
        'C. Potentiometer',
        'D. Joystick only',
      ],
      correctAnswer: 2,
      explanation:
        'Potentiometers are used as analog input devices. As you rotate the potentiometer knob, the resistance changes, providing a variable voltage that the Arduino reads and maps to a servo angle.',
    },
    {
      id: 4,
      question: 'What Arduino function maps potentiometer values (0-1023) to servo angles (0-180)?',
      options: [
        'A. convert()',
        'B. scale()',
        'C. map()',
        'D. transform()',
      ],
      correctAnswer: 2,
      explanation:
        'The map() function re-maps a number from one range to another: map(analogValue, 0, 1023, 0, 180) converts the 10-bit ADC reading to a servo angle between 0 and 180 degrees.',
    },
    {
      id: 5,
      question: 'What does "degrees of freedom" mean in robotics?',
      options: [
        'A. The temperature range the robot can operate in',
        'B. The number of independent joints/axes that can move',
        'C. The number of motors used',
        'D. The angle range of a single motor',
      ],
      correctAnswer: 1,
      explanation:
        'Degrees of freedom (DOF) refers to the number of independent movements a robot can make. Each joint that can rotate or translate independently adds one degree of freedom.',
    },
    {
      id: 6,
      question: 'What is the typical rotation range of an SG90 servo motor?',
      options: [
        'A. 0° to 90°',
        'B. 0° to 180°',
        'C. 0° to 360°',
        'D. 0° to 270°',
      ],
      correctAnswer: 1,
      explanation:
        'The SG90 servo has a rotation range of 0° to 180° (half rotation). This is sufficient for most robotic arm joint movements. Continuous rotation servos exist for full 360° rotation.',
    },
    {
      id: 7,
      question: 'What Arduino library is used to control servo motors?',
      options: [
        'A. Motor.h',
        'B. Servo.h',
        'C. PWM.h',
        'D. Wire.h',
      ],
      correctAnswer: 1,
      explanation:
        'The Servo.h library provides simple functions like attach(), write(angle), and read() to control servo motors without manually generating PWM signals.',
    },
    {
      id: 8,
      question: 'Why is it important to consider torque when choosing servos for a robotic arm?',
      options: [
        'A. Higher torque means faster rotation',
        'B. The servo needs enough torque to hold and move the weight of the arm segments and load',
        'C. Torque determines the rotation angle',
        'D. Torque affects the communication protocol',
      ],
      correctAnswer: 1,
      explanation:
        'Torque is the rotational force the servo can exert. Joints closer to the base need higher torque because they must support and move the weight of all the arm segments above them plus any payload.',
    },
    {
      id: 9,
      question: 'How many wires does a standard servo motor have?',
      options: [
        'A. 2 wires',
        'B. 3 wires',
        'C. 4 wires',
        'D. 5 wires',
      ],
      correctAnswer: 1,
      explanation:
        'Standard servos have 3 wires: Power (red, typically 5V), Ground (brown or black), and Signal (orange or yellow) for the PWM control signal.',
    },
    {
      id: 10,
      question: 'What happens if you try to power multiple servos directly from the Arduino 5V pin?',
      options: [
        'A. Everything works perfectly',
        'B. The Arduino may reset or behave erratically due to excessive current draw',
        'C. The servos will spin faster',
        'D. The servos will only work one at a time',
      ],
      correctAnswer: 1,
      explanation:
        'Each SG90 servo can draw up to 700mA under load. Multiple servos can exceed the Arduino\'s 5V regulator capacity (500mA), causing brownouts. An external power supply is recommended for multiple servos.',
    },
  ],

  'smart-home-automation': [
    {
      id: 1,
      question: 'What component is used to switch high-power appliances on and off in a smart home system?',
      options: [
        'A. Transistor',
        'B. Relay module',
        'C. Voltage regulator',
        'D. Capacitor',
      ],
      correctAnswer: 1,
      explanation:
        'A relay module acts as an electrically controlled switch that allows the low-voltage Arduino (5V) to safely control high-voltage appliances (110V/220V AC) by isolating the circuits.',
    },
    {
      id: 2,
      question: 'What does LDR stand for, and what does it detect?',
      options: [
        'A. Light Detecting Receiver — detects radio waves',
        'B. Light Dependent Resistor — detects light intensity',
        'C. Linear Data Register — stores data',
        'D. Low Density Resistor — detects heat',
      ],
      correctAnswer: 1,
      explanation:
        'An LDR (Light Dependent Resistor) changes its resistance based on light intensity. In bright light, resistance is low (~1kΩ); in darkness, resistance is high (~10MΩ). This is used to automate lighting.',
    },
    {
      id: 3,
      question: 'How does a relay provide safety when controlling AC appliances with Arduino?',
      options: [
        'A. It increases voltage',
        'B. It electrically isolates the low-voltage Arduino circuit from the high-voltage AC circuit',
        'C. It reduces current',
        'D. It converts AC to DC',
      ],
      correctAnswer: 1,
      explanation:
        'The relay uses an electromagnetic coil (controlled by Arduino at 5V DC) to mechanically switch contacts in the AC circuit. This galvanic isolation protects the Arduino from dangerous AC voltages.',
    },
    {
      id: 4,
      question: 'What is the purpose of the buzzer in a smart home system?',
      options: [
        'A. To play music',
        'B. To provide audible alerts and notifications',
        'C. To measure sound levels',
        'D. To communicate with other devices',
      ],
      correctAnswer: 1,
      explanation:
        'The buzzer provides audible alerts for events like security breaches, temperature thresholds being exceeded, or system status notifications — acting as an alarm system.',
    },
    {
      id: 5,
      question: 'What type of signal does the Arduino send to control a relay module?',
      options: [
        'A. Analog signal',
        'B. Digital HIGH or LOW signal',
        'C. PWM signal',
        'D. Serial data',
      ],
      correctAnswer: 1,
      explanation:
        'Relay modules are controlled by digital signals — sending HIGH activates the relay (switches the appliance on) and LOW deactivates it (switches off). Some relays are active-LOW.',
    },
    {
      id: 6,
      question: 'What does IoT stand for?',
      options: [
        'A. Internet of Tools',
        'B. Internet of Things',
        'C. Integration of Technology',
        'D. Intelligent Operating Terminal',
      ],
      correctAnswer: 1,
      explanation:
        'IoT (Internet of Things) refers to the network of physical devices embedded with sensors, software, and connectivity that enables them to exchange data and be monitored or controlled remotely.',
    },
    {
      id: 7,
      question: 'Why are LEDs used in the smart home automation project?',
      options: [
        'A. As the main lighting source for the home',
        'B. As visual indicators for system status (e.g., sensor active, relay on/off)',
        'C. To power other components',
        'D. To measure distance',
      ],
      correctAnswer: 1,
      explanation:
        'LEDs serve as visual status indicators — for example, a green LED shows the system is active, a red LED indicates an alert, and a blue LED shows a particular sensor is reading correctly.',
    },
    {
      id: 8,
      question: 'What resistor value is typically used with LEDs to limit current in Arduino circuits?',
      options: [
        'A. 10Ω',
        'B. 220Ω',
        'C. 10kΩ',
        'D. 1MΩ',
      ],
      correctAnswer: 1,
      explanation:
        'A 220Ω resistor is commonly used with standard LEDs connected to 5V Arduino pins. It limits the current to approximately 15mA, protecting both the LED and the Arduino pin from damage.',
    },
    {
      id: 9,
      question: 'How does a temperature sensor help in home automation?',
      options: [
        'A. It controls WiFi speed',
        'B. It monitors room temperature and triggers cooling/heating devices automatically',
        'C. It measures humidity only',
        'D. It detects motion',
      ],
      correctAnswer: 1,
      explanation:
        'Temperature sensors continuously monitor room temperature. When the temperature exceeds a set threshold, the Arduino can automatically activate a fan or cooling system through a relay.',
    },
    {
      id: 10,
      question: 'What is the main advantage of a smart home automation system?',
      options: [
        'A. It makes the house look futuristic',
        'B. It automates routine tasks, saves energy, and improves comfort and security',
        'C. It replaces all manual switches permanently',
        'D. It only works with expensive appliances',
      ],
      correctAnswer: 1,
      explanation:
        'Smart home automation saves energy by intelligently controlling devices based on conditions, improves security through alerts, and increases comfort by automating repetitive tasks like lighting and climate control.',
    },
  ],

  'voice-controlled-robot': [
    {
      id: 1,
      question: 'What module is used for voice recognition in the voice-controlled robot?',
      options: [
        'A. HC-05 Bluetooth module',
        'B. Voice Recognition Module V3',
        'C. ESP32-CAM',
        'D. Sound sensor module',
      ],
      correctAnswer: 1,
      explanation:
        'The Voice Recognition Module V3 is a speaker-dependent voice recognition module that can store and recognize up to 80 voice commands after training.',
    },
    {
      id: 2,
      question: 'What does "speaker-dependent" mean in voice recognition?',
      options: [
        'A. It works with any speaker system',
        'B. It must be trained with the specific person\'s voice who will use it',
        'C. It requires an external speaker',
        'D. It can only understand one language',
      ],
      correctAnswer: 1,
      explanation:
        'Speaker-dependent means the module must be trained by the user who will give commands. It learns and stores the voice patterns of that specific person for accurate recognition.',
    },
    {
      id: 3,
      question: 'How does the Voice Recognition Module communicate with Arduino?',
      options: [
        'A. I2C protocol',
        'B. SPI protocol',
        'C. Serial (UART) communication',
        'D. Analog signal',
      ],
      correctAnswer: 2,
      explanation:
        'The Voice Recognition Module V3 communicates with Arduino through Serial UART communication, typically using SoftwareSerial on designated digital pins to keep hardware serial free for debugging.',
    },
    {
      id: 4,
      question: 'How many voice commands can the Voice Recognition Module V3 store?',
      options: [
        'A. 7 commands',
        'B. 15 commands',
        'C. 80 commands (7 active at a time)',
        'D. Unlimited commands',
      ],
      correctAnswer: 2,
      explanation:
        'The V3 module can store up to 80 voice commands in its memory, but can recognize up to 7 commands at a time in a single group. You can load different groups for different command sets.',
    },
    {
      id: 5,
      question: 'What is the training process for the voice recognition module?',
      options: [
        'A. Upload pre-recorded commands from a computer',
        'B. Speak each command twice when prompted, so the module learns the voice pattern',
        'C. Type the commands on a keyboard',
        'D. Download voice packs from the internet',
      ],
      correctAnswer: 1,
      explanation:
        'Training involves speaking each command twice when prompted. The module records the voice pattern and stores it. During operation, it compares incoming voice against these stored patterns.',
    },
    {
      id: 6,
      question: 'What happens when the voice module recognizes a trained command?',
      options: [
        'A. It plays back the command',
        'B. It sends the index number of the recognized command to Arduino via serial',
        'C. It directly controls the motors',
        'D. It sends the command as text',
      ],
      correctAnswer: 1,
      explanation:
        'When a command is recognized, the module sends the index (record number) of the matched command to the Arduino over serial. The Arduino code then maps this index to the corresponding motor action.',
    },
    {
      id: 7,
      question: 'Why is SoftwareSerial often used with the voice recognition module?',
      options: [
        'A. It is faster than hardware serial',
        'B. It allows serial communication on non-standard pins, keeping hardware serial (pins 0,1) free for debugging via USB',
        'C. It provides better voice quality',
        'D. It is required by the module',
      ],
      correctAnswer: 1,
      explanation:
        'SoftwareSerial creates additional serial ports on digital pins, freeing the hardware serial (pins 0 and 1) for USB communication with the computer for monitoring and debugging.',
    },
    {
      id: 8,
      question: 'What is the typical recognition accuracy of the Voice Recognition Module V3?',
      options: [
        'A. About 50%',
        'B. About 70%',
        'C. About 99% (in quiet environments with the trained speaker)',
        'D. 100% always',
      ],
      correctAnswer: 2,
      explanation:
        'In ideal conditions (quiet environment, same speaker who trained it, proper distance from microphone), the V3 module achieves approximately 99% recognition accuracy.',
    },
    {
      id: 9,
      question: 'What environmental factor most affects voice recognition accuracy?',
      options: [
        'A. Temperature',
        'B. Background noise',
        'C. Humidity',
        'D. Light level',
      ],
      correctAnswer: 1,
      explanation:
        'Background noise significantly reduces voice recognition accuracy. The module works best in quiet environments where it can clearly distinguish the voice command from ambient sounds.',
    },
    {
      id: 10,
      question: 'What is the advantage of voice control in robotics compared to other control methods?',
      options: [
        'A. It is always more reliable',
        'B. It enables hands-free, natural human-robot interaction',
        'C. It requires no programming',
        'D. It works underwater',
      ],
      correctAnswer: 1,
      explanation:
        'Voice control allows hands-free, intuitive interaction — users can command robots using natural speech rather than physical controllers, making it more accessible and convenient.',
    },
  ],
};

// Aliases for all 8 projects
quizData['human-following-robot'] = quizData['smart-obstacle-avoiding-robot'];
quizData['roboguard-rescue-rover'] = quizData['smart-obstacle-avoiding-robot'];
quizData['roboguard-resque-rover'] = quizData['smart-obstacle-avoiding-rover'] || quizData['smart-obstacle-avoiding-robot'];
quizData['rc-car'] = quizData['smart-obstacle-avoiding-robot'];
quizData['diy-power-bank'] = quizData['smart-obstacle-avoiding-robot'];
quizData['rovix-otto-diy-humanoid-robot'] = quizData['smart-obstacle-avoiding-robot'];
quizData['bluetooth-connected-vacuum-cleaner-car'] = quizData['bluetooth-controlled-car'] || quizData['smart-obstacle-avoiding-robot'];
quizData['obstacle-avoiding-robot'] = quizData['smart-obstacle-avoiding-robot'];

/**
 * Get quiz questions for a specific project by slug
 * @param {string} slug - The project slug
 * @returns {Array} Array of quiz question objects
 */
export const getQuizBySlug = (slug) => quizData[slug] || quizData['smart-obstacle-avoiding-robot'];

/**
 * Get all available quiz slugs
 * @returns {Array} Array of slug strings
 */
export const getAvailableQuizSlugs = () => Object.keys(quizData);

export { quizData };
export default quizData;
