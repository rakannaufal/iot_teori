import { ref } from 'vue';

export function useHistory() {
  const STORAGE_KEY = 'jemuran_history';
  const MAX_ENTRIES = 500;
  const history = ref([]);

  const loadHistory = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      history.value = stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading history:', error);
      history.value = [];
    }
  };

  const saveHistory = () => {
    try {
      // Keep only the latest maxEntries
      if (history.value.length > MAX_ENTRIES) {
        history.value = history.value.slice(-MAX_ENTRIES);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.value));
    } catch (error) {
      console.error('Error saving history:', error);
    }
  };

  const addEntry = (type, category, description, value = null, details = {}) => {
    const entry = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      type, // 'sensor' or 'action'
      category, // 'temperature', 'humidity', 'motor', etc.
      description,
      value,
      details
    };

    history.value.push(entry);
    saveHistory();
    return entry;
  };

  const getFilteredHistory = (filters = {}) => {
    let filtered = [...history.value];

    if (filters.type && filters.type !== 'all') {
      filtered = filtered.filter(item => item.type === filters.type);
    }

    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(item => item.category === filters.category);
    }

    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      filtered = filtered.filter(item =>
        item.description.toLowerCase().includes(searchLower) ||
        (item.value && String(item.value).toLowerCase().includes(searchLower))
      );
    }

    return filtered.reverse(); // Show newest first
  };

  const clearHistory = () => {
    history.value = [];
    saveHistory();
  };

  const exportToCSV = () => {
    const headers = ['Timestamp', 'Type', 'Category', 'Description', 'Value'];
    const rows = history.value.map(entry => [
      new Date(entry.timestamp).toLocaleString('id-ID'),
      entry.type,
      entry.category,
      entry.description,
      entry.value || ''
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csv;
  };

  // Load history on init
  loadHistory();

  return {
    history,
    addEntry,
    getFilteredHistory,
    clearHistory,
    exportToCSV
  };
}
