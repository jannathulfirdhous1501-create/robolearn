import obstacleAvoider from './obstacleAvoider.js';
import lineFollower from './lineFollower.js';
import bluetoothCar from './bluetoothCar.js';

export const MODELS = [obstacleAvoider, lineFollower, bluetoothCar];
export const findModel = (config) => MODELS.find((m) => m.matches(config)) || null;
