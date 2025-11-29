import { ref } from 'vue';

export function useMockESP32() {
  const isMockMode = ref(false);
  const mockInterval = ref(null);
  
  // State for mock mode
  const mockState = ref({
    isAutoMode: true,
    motorPosition: 0,
    servoPosition: 0
  });

  // Generate realistic dummy sensor data
  const generateDummyData = () => {
    // Simulate temperature varying between 25-32°C
    const temperature = 25 + Math.random() * 7;
    
    // Simulate humidity varying between 50-80%
    const humidity = 50 + Math.random() * 30;
    
    // Random light state (0 or 1)
    const light = Math.random() > 0.3 ? 1 : 0; // 70% chance of light
    
    // Random rain state (more likely to be dry)
    const rain = Math.random() > 0.8; // 20% chance of rain
    
    // Motor position - only auto-update if in AUTO mode
    if (mockState.value.isAutoMode) {
      if (light === 1 && !rain) {
        mockState.value.motorPosition = Math.floor(1200 + Math.random() * 800); // 1200-2000 when sunny
      } else {
        mockState.value.motorPosition = Math.floor(Math.random() * 400); // 0-400 when dark/rain
      }
      
      // Servo position based on rain (only in auto mode)
      mockState.value.servoPosition = rain ? 90 : 0;
    }
    // In manual mode, motor/servo positions are controlled by user commands
    
    return {
      temperature: parseFloat(temperature.toFixed(1)),
      humidity: parseFloat(humidity.toFixed(1)),
      light,
      rain,
      motorPosition: mockState.value.motorPosition,
      servoPosition: mockState.value.servoPosition,
      isAutoMode: mockState.value.isAutoMode
    };
  };

  const startMockData = (callback) => {
    console.log('[MOCK] Starting mock ESP32 data generator');
    isMockMode.value = true;
    
    // Reset to default state
    mockState.value = {
      isAutoMode: true,
      motorPosition: 0,
      servoPosition: 0
    };
    
    // Send initial data immediately
    callback(generateDummyData());
    
    // Send updated data every 10 seconds
    mockInterval.value = setInterval(() => {
      callback(generateDummyData());
    }, 10000); // Changed from 2000ms to 10000ms
  };

  const stopMockData = () => {
    console.log('[MOCK] Stopping mock ESP32 data generator');
    isMockMode.value = false;
    if (mockInterval.value) {
      clearInterval(mockInterval.value);
      mockInterval.value = null;
    }
  };

  const sendMockCommand = (action, value) => {
    console.log('[MOCK] Received command:', { action, value });
    
    // Handle different commands
    switch(action) {
      case 'setMode':
        mockState.value.isAutoMode = value === 'auto';
        console.log('[MOCK] Mode changed to:', value);
        break;
      case 'motorForward':
        mockState.value.motorPosition = Math.min(mockState.value.motorPosition + 200, 2000);
        console.log('[MOCK] Motor forward to:', mockState.value.motorPosition);
        break;
      case 'motorBackward':
        mockState.value.motorPosition = Math.max(mockState.value.motorPosition - 200, 0);
        console.log('[MOCK] Motor backward to:', mockState.value.motorPosition);
        break;
      case 'motorPosition':
        mockState.value.motorPosition = Math.max(0, Math.min(value, 2000));
        console.log('[MOCK] Motor position set to:', mockState.value.motorPosition);
        break;
      case 'servoOpen':
        mockState.value.servoPosition = 0;
        console.log('[MOCK] Servo opened (0°)');
        break;
      case 'servoClose':
        mockState.value.servoPosition = 90;
        console.log('[MOCK] Servo closed (90°)');
        break;
    }
    
    return true;
  };

  return {
    isMockMode,
    generateDummyData,
    startMockData,
    stopMockData,
    sendMockCommand
  };
}
