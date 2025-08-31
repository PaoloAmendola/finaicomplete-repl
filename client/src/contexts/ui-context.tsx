import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';

// Tipos para modals
export interface ModalState {
  isOpen: boolean;
  type: 'transaction' | 'bill' | 'card' | 'goal' | 'confirmation' | null;
  data?: any;
  mode?: 'create' | 'edit' | 'view';
}

export interface ToastPreferences {
  showSuccess: boolean;
  showWarnings: boolean;
  showErrors: boolean;
  position: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  duration: number;
}

export interface UserPreferences {
  theme: 'dark' | 'light' | 'system';
  currency: 'BRL' | 'USD' | 'EUR';
  language: 'pt-BR' | 'en-US';
  dateFormat: 'dd/MM/yyyy' | 'MM/dd/yyyy' | 'yyyy-MM-dd';
  numberFormat: 'pt-BR' | 'en-US';
  startOfWeek: 'sunday' | 'monday';
  defaultView: 'dashboard' | 'transactions' | 'cards';
  compactMode: boolean;
  animationsEnabled: boolean;
  soundEnabled: boolean;
  biometricEnabled: boolean;
  autoSaveEnabled: boolean;
}

export interface AppState {
  isLoading: boolean;
  error: string | null;
  connectionStatus: 'online' | 'offline';
  lastSync: Date | null;
  unsavedChanges: boolean;
  activeTab: string;
  drawerOpen: boolean;
  selectedItems: string[];
  bulkActionsVisible: boolean;
}

interface UIContextType {
  // Modal management
  modal: ModalState;
  openModal: (type: ModalState['type'], data?: any, mode?: ModalState['mode']) => void;
  closeModal: () => void;

  // User preferences
  preferences: UserPreferences;
  updatePreferences: (newPreferences: Partial<UserPreferences>) => void;
  resetPreferences: () => void;

  // App state
  appState: AppState;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setConnectionStatus: (status: 'online' | 'offline') => void;
  setLastSync: (date: Date) => void;
  setUnsavedChanges: (hasChanges: boolean) => void;
  setActiveTab: (tab: string) => void;
  toggleDrawer: () => void;

  // Selection management
  toggleItemSelection: (id: string) => void;
  clearSelection: () => void;
  selectAll: (ids: string[]) => void;
  toggleBulkActions: () => void;

  // Toast preferences
  toastPreferences: ToastPreferences;
  updateToastPreferences: (prefs: Partial<ToastPreferences>) => void;

  // Utility functions
  formatCurrency: (amount: number) => string;
  formatDate: (date: Date) => string;
  formatNumber: (number: number) => string;
  playSound: (type: 'success' | 'error' | 'notification') => void;
}

const UIContext = createContext<UIContextType | undefined>(undefined);

export const useUI = () => {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI deve ser usado dentro de UIProvider');
  }
  return context;
};

// Provider do Context
export const UIProvider = ({ children }: { children: ReactNode }) => {
  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    type: null
  });

  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    const saved = localStorage.getItem('finai_preferences');
    return saved ? JSON.parse(saved) : {
      theme: 'dark',
      currency: 'BRL',
      language: 'pt-BR',
      dateFormat: 'dd/MM/yyyy',
      numberFormat: 'pt-BR',
      startOfWeek: 'monday',
      defaultView: 'dashboard',
      compactMode: false,
      animationsEnabled: true,
      soundEnabled: true,
      biometricEnabled: false,
      autoSaveEnabled: true
    };
  });

  const [appState, setAppStateInternal] = useState<AppState>({
    isLoading: false,
    error: null,
    connectionStatus: 'online',
    lastSync: new Date(),
    unsavedChanges: false,
    activeTab: 'dashboard',
    drawerOpen: false,
    selectedItems: [],
    bulkActionsVisible: false
  });

  const [toastPreferences, setToastPreferences] = useState<ToastPreferences>(() => {
    const saved = localStorage.getItem('finai_toast_preferences');
    return saved ? JSON.parse(saved) : {
      showSuccess: true,
      showWarnings: true,
      showErrors: true,
      position: 'top-right',
      duration: 4000
    };
  });

  // Persistir preferências
  useEffect(() => {
    localStorage.setItem('finai_preferences', JSON.stringify(preferences));
  }, [preferences]);

  useEffect(() => {
    localStorage.setItem('finai_toast_preferences', JSON.stringify(toastPreferences));
  }, [toastPreferences]);

  // Modal management
  const openModal = useCallback((type: ModalState['type'], data?: any, mode: ModalState['mode'] = 'create') => {
    setModal({ isOpen: true, type, data, mode });
  }, []);

  const closeModal = useCallback(() => {
    setModal({ isOpen: false, type: null });
  }, []);

  // User preferences
  const updatePreferences = useCallback((newPreferences: Partial<UserPreferences>) => {
    setPreferences(prev => ({ ...prev, ...newPreferences }));
  }, []);

  const resetPreferences = useCallback(() => {
    const defaultPreferences: UserPreferences = {
      theme: 'dark',
      currency: 'BRL',
      language: 'pt-BR',
      dateFormat: 'dd/MM/yyyy',
      numberFormat: 'pt-BR',
      startOfWeek: 'monday',
      defaultView: 'dashboard',
      compactMode: false,
      animationsEnabled: true,
      soundEnabled: true,
      biometricEnabled: false,
      autoSaveEnabled: true
    };
    setPreferences(defaultPreferences);
  }, []);

  // App state management
  const setLoading = useCallback((loading: boolean) => {
    setAppStateInternal(prev => ({ ...prev, isLoading: loading }));
  }, []);

  const setError = useCallback((error: string | null) => {
    setAppStateInternal(prev => ({ ...prev, error }));
  }, []);

  const setConnectionStatus = useCallback((status: 'online' | 'offline') => {
    setAppStateInternal(prev => ({ ...prev, connectionStatus: status }));
  }, []);

  const setLastSync = useCallback((date: Date) => {
    setAppStateInternal(prev => ({ ...prev, lastSync: date }));
  }, []);

  const setUnsavedChanges = useCallback((hasChanges: boolean) => {
    setAppStateInternal(prev => ({ ...prev, unsavedChanges: hasChanges }));
  }, []);

  const setActiveTab = useCallback((tab: string) => {
    setAppStateInternal(prev => ({ ...prev, activeTab: tab }));
  }, []);

  const toggleDrawer = useCallback(() => {
    setAppStateInternal(prev => ({ ...prev, drawerOpen: !prev.drawerOpen }));
  }, []);

  // Selection management
  const toggleItemSelection = useCallback((id: string) => {
    setAppStateInternal(prev => ({
      ...prev,
      selectedItems: prev.selectedItems.includes(id)
        ? prev.selectedItems.filter(item => item !== id)
        : [...prev.selectedItems, id]
    }));
  }, []);

  const clearSelection = useCallback(() => {
    setAppStateInternal(prev => ({
      ...prev,
      selectedItems: [],
      bulkActionsVisible: false
    }));
  }, []);

  const selectAll = useCallback((ids: string[]) => {
    setAppStateInternal(prev => ({
      ...prev,
      selectedItems: ids,
      bulkActionsVisible: ids.length > 0
    }));
  }, []);

  const toggleBulkActions = useCallback(() => {
    setAppStateInternal(prev => ({ ...prev, bulkActionsVisible: !prev.bulkActionsVisible }));
  }, []);

  // Toast preferences
  const updateToastPreferences = useCallback((prefs: Partial<ToastPreferences>) => {
    setToastPreferences(prev => ({ ...prev, ...prefs }));
  }, []);

  // Utility functions
  const formatCurrency = useCallback((amount: number): string => {
    return new Intl.NumberFormat(preferences.numberFormat, {
      style: 'currency',
      currency: preferences.currency
    }).format(amount);
  }, [preferences.numberFormat, preferences.currency]);

  const formatDate = useCallback((date: Date): string => {
    const locale = preferences.language;
    switch (preferences.dateFormat) {
      case 'dd/MM/yyyy':
        return date.toLocaleDateString(locale, { 
          day: '2-digit', 
          month: '2-digit', 
          year: 'numeric' 
        });
      case 'MM/dd/yyyy':
        return date.toLocaleDateString('en-US', { 
          month: '2-digit', 
          day: '2-digit', 
          year: 'numeric' 
        });
      case 'yyyy-MM-dd':
        return date.toISOString().split('T')[0];
      default:
        return date.toLocaleDateString(locale);
    }
  }, [preferences.language, preferences.dateFormat]);

  const formatNumber = useCallback((number: number): string => {
    return new Intl.NumberFormat(preferences.numberFormat).format(number);
  }, [preferences.numberFormat]);

  const playSound = useCallback((type: 'success' | 'error' | 'notification') => {
    if (!preferences.soundEnabled) return;

    // Simular reprodução de som (em produção usaria Web Audio API)
    const frequency = {
      success: 800,
      error: 300,
      notification: 600
    }[type];

    // Usar vibração no mobile como feedback tátil
    if ('vibrate' in navigator) {
      navigator.vibrate(type === 'error' ? [100, 50, 100] : [50]);
    }

    console.log(`🔊 Playing ${type} sound at ${frequency}Hz`);
  }, [preferences.soundEnabled]);

  const contextValue: UIContextType = {
    modal,
    openModal,
    closeModal,
    preferences,
    updatePreferences,
    resetPreferences,
    appState,
    setLoading,
    setError,
    setConnectionStatus,
    setLastSync,
    setUnsavedChanges,
    setActiveTab,
    toggleDrawer,
    toggleItemSelection,
    clearSelection,
    selectAll,
    toggleBulkActions,
    toastPreferences,
    updateToastPreferences,
    formatCurrency,
    formatDate,
    formatNumber,
    playSound
  };

  return (
    <UIContext.Provider value={contextValue}>
      {children}
    </UIContext.Provider>
  );
};