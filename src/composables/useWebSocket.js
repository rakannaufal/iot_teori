import { ref, onUnmounted } from 'vue';

export function useWebSocket() {
  const RECONNECT_INTERVAL = 3000;
  
  const ws = ref(null);
  const reconnectTimeout = ref(null);
  const autoReconnect = ref(false);
  const connectionStatus = ref('disconnected');
  const wsUrl = ref('ws://localhost:81');

  const connect = (ip, port) => {
    const url = `ws://${ip}:${port}`;
    wsUrl.value = url;
    
    console.log('Attempting to connect to:', url);
    connectionStatus.value = 'connecting';

    // Close existing connection if any
    if (ws.value) {
      ws.value.close();
      ws.value = null;
    }

    try {
      ws.value = new WebSocket(url);

      ws.value.onopen = () => {
        console.log('WebSocket connected');
        connectionStatus.value = 'connected';
        autoReconnect.value = true;
        clearTimeout(reconnectTimeout.value);
      };

      ws.value.onerror = (error) => {
        console.error('WebSocket error:', error);
        connectionStatus.value = 'error';
      };

      ws.value.onclose = () => {
        console.log('WebSocket disconnected');
        connectionStatus.value = 'disconnected';
        if (autoReconnect.value) {
          scheduleReconnect(ip, port);
        }
      };

      return ws.value;
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      connectionStatus.value = 'error';
      if (autoReconnect.value) {
        scheduleReconnect(ip, port);
      }
      return null;
    }
  };

  const scheduleReconnect = (ip, port) => {
    clearTimeout(reconnectTimeout.value);
    reconnectTimeout.value = setTimeout(() => {
      console.log('Attempting to reconnect...');
      connect(ip, port);
    }, RECONNECT_INTERVAL);
  };

  const sendCommand = (action, value = null) => {
    if (ws.value && ws.value.readyState === WebSocket.OPEN) {
      const command = { action };
      if (value !== null) {
        command.value = value;
      }

      const message = JSON.stringify(command);
      ws.value.send(message);
      console.log('Sent command:', message);
      return true;
    } else {
      console.error('WebSocket not connected');
      return false;
    }
  };

  const disconnect = () => {
    autoReconnect.value = false;
    clearTimeout(reconnectTimeout.value);
    if (ws.value) {
      ws.value.close();
      ws.value = null;
    }
  };

  // Cleanup on unmount
  onUnmounted(() => {
    disconnect();
  });

  return {
    ws,
    connectionStatus,
    wsUrl,
    connect,
    sendCommand,
    disconnect
  };
}
