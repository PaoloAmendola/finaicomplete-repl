import { useState, useEffect, useCallback } from 'react';

// Gerenciador centralizado de localStorage com sincronização automática

interface StorageConfig {
  key: string;
  version: number;
  ttl?: number; // Time to live em horas
  compress?: boolean;
}

interface StorageItem<T> {
  data: T;
  timestamp: number;
  version: number;
  checksum?: string;
}

class LocalStorageManager {
  private listeners: Map<string, Array<(data: any) => void>> = new Map();
  private syncInterval: NodeJS.Timeout | null = null;

  constructor() {
    // Inicializar sincronização automática
    this.startAutoSync();
    
    // Limpar dados expirados na inicialização
    this.cleanExpiredData();
  }

  // Salvar dados com versionamento e verificação
  save<T>(config: StorageConfig, data: T): boolean {
    try {
      const item: StorageItem<T> = {
        data,
        timestamp: Date.now(),
        version: config.version,
        checksum: this.generateChecksum(data)
      };

      const serialized = JSON.stringify(item);
      
      // Comprimir se solicitado
      const finalData = config.compress ? this.compress(serialized) : serialized;
      
      localStorage.setItem(config.key, finalData);
      
      // Notificar listeners
      this.notifyListeners(config.key, data);
      
      return true;
    } catch (error) {
      console.error(`Erro ao salvar ${config.key}:`, error);
      return false;
    }
  }

  // Carregar dados com validação
  load<T>(config: StorageConfig): T | null {
    try {
      const stored = localStorage.getItem(config.key);
      if (!stored) return null;

      // Descomprimir se necessário
      const serialized = config.compress ? this.decompress(stored) : stored;
      const item: StorageItem<T> = JSON.parse(serialized);

      // Verificar versão
      if (item.version !== config.version) {
        this.remove(config.key);
        return null;
      }

      // Verificar TTL
      if (config.ttl) {
        const hoursElapsed = (Date.now() - item.timestamp) / (1000 * 60 * 60);
        if (hoursElapsed > config.ttl) {
          this.remove(config.key);
          return null;
        }
      }

      // Verificar integridade
      if (item.checksum && item.checksum !== this.generateChecksum(item.data)) {
        console.warn(`Checksum inválido para ${config.key}, removendo dados corrompidos`);
        this.remove(config.key);
        return null;
      }

      return item.data;
    } catch (error) {
      console.error(`Erro ao carregar ${config.key}:`, error);
      this.remove(config.key);
      return null;
    }
  }

  // Atualizar dados existentes
  update<T>(config: StorageConfig, updater: (current: T | null) => T): boolean {
    const current = this.load<T>(config);
    const updated = updater(current);
    return this.save(config, updated);
  }

  // Remover dados
  remove(key: string): void {
    localStorage.removeItem(key);
    this.notifyListeners(key, null);
  }

  // Escutar mudanças
  subscribe<T>(key: string, callback: (data: T | null) => void): () => void {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, []);
    }
    
    this.listeners.get(key)!.push(callback);
    
    // Retornar função de unsubscribe
    return () => {
      const callbacks = this.listeners.get(key);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index > -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }

  // Sincronização em lote
  batchUpdate(operations: Array<{ config: StorageConfig; data: any }>): boolean {
    try {
      // Desabilitar listeners temporariamente para performance
      const originalListeners = new Map(this.listeners);
      this.listeners.clear();

      operations.forEach(({ config, data }) => {
        this.save(config, data);
      });

      // Restaurar listeners e notificar tudo de uma vez
      this.listeners = originalListeners;
      operations.forEach(({ config, data }) => {
        this.notifyListeners(config.key, data);
      });

      return true;
    } catch (error) {
      console.error('Erro na atualização em lote:', error);
      return false;
    }
  }

  // Backup completo dos dados
  createBackup(): string {
    const backup = {
      timestamp: Date.now(),
      data: {} as Record<string, any>
    };

    // Coletar todos os dados do localStorage que começam com 'finai_'
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('finai_')) {
        backup.data[key] = localStorage.getItem(key);
      }
    }

    return JSON.stringify(backup);
  }

  // Restaurar backup
  restoreBackup(backupString: string): boolean {
    try {
      const backup = JSON.parse(backupString);
      
      // Validar estrutura do backup
      if (!backup.timestamp || !backup.data) {
        throw new Error('Formato de backup inválido');
      }

      // Limpar dados existentes do finai
      this.clearAllFinaiData();

      // Restaurar dados
      Object.entries(backup.data).forEach(([key, value]) => {
        if (typeof value === 'string') {
          localStorage.setItem(key, value);
        }
      });

      return true;
    } catch (error) {
      console.error('Erro ao restaurar backup:', error);
      return false;
    }
  }

  // Estatísticas de uso
  getStorageStats(): {
    totalKeys: number;
    finaiKeys: number;
    totalSize: number; // em bytes
    finaiSize: number;
    lastUpdate: Date | null;
  } {
    let totalKeys = 0;
    let finaiKeys = 0;
    let totalSize = 0;
    let finaiSize = 0;
    let lastUpdate: Date | null = null;

    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;

      totalKeys++;
      const value = localStorage.getItem(key) || '';
      totalSize += new Blob([value]).size;

      if (key.startsWith('finai_')) {
        finaiKeys++;
        finaiSize += new Blob([value]).size;

        // Tentar extrair timestamp do item
        try {
          const item = JSON.parse(value);
          if (item.timestamp) {
            const itemDate = new Date(item.timestamp);
            if (!lastUpdate || itemDate > lastUpdate) {
              lastUpdate = itemDate;
            }
          }
        } catch {
          // Ignorar itens que não são JSON
        }
      }
    }

    return {
      totalKeys,
      finaiKeys,
      totalSize,
      finaiSize,
      lastUpdate
    };
  }

  // Métodos privados
  private generateChecksum(data: any): string {
    // Checksum simples baseado no conteúdo
    const str = JSON.stringify(data);
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  private compress(data: string): string {
    // Compressão simples (em produção usaria bibliotecas como lz-string)
    return btoa(data);
  }

  private decompress(data: string): string {
    return atob(data);
  }

  private notifyListeners(key: string, data: any): void {
    const callbacks = this.listeners.get(key);
    if (callbacks) {
      callbacks.forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`Erro em listener para ${key}:`, error);
        }
      });
    }
  }

  private startAutoSync(): void {
    // Auto-sync a cada 30 segundos
    this.syncInterval = setInterval(() => {
      this.syncCheck();
    }, 30000);
  }

  private syncCheck(): void {
    // Verificar se existem mudanças não sincronizadas
    const keys = ['finai_transactions', 'finai_bills', 'finai_credit_cards', 'finai_preferences'];
    
    keys.forEach(key => {
      const data = localStorage.getItem(key);
      if (data) {
        try {
          const item = JSON.parse(data);
          const hoursElapsed = (Date.now() - item.timestamp) / (1000 * 60 * 60);
          
          // Se dados foram alterados na última hora, marcar para sync
          if (hoursElapsed < 1) {
            // Em produção, aqui enviaria para API/cloud
            console.log(`Sincronizando ${key}...`);
          }
        } catch {
          // Ignorar erros de parsing
        }
      }
    });
  }

  private cleanExpiredData(): void {
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('finai_')) continue;

      try {
        const value = localStorage.getItem(key);
        if (!value) continue;

        const item = JSON.parse(value);
        
        // Verificar se tem TTL e se expirou
        if (item.ttl) {
          const hoursElapsed = (Date.now() - item.timestamp) / (1000 * 60 * 60);
          if (hoursElapsed > item.ttl) {
            keysToRemove.push(key);
          }
        }
      } catch {
        // Se não conseguir fazer parse, remover
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => this.remove(key));
    
    if (keysToRemove.length > 0) {
      console.log(`Removidos ${keysToRemove.length} itens expirados do localStorage`);
    }
  }

  private clearAllFinaiData(): void {
    const keysToRemove: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('finai_')) {
        keysToRemove.push(key);
      }
    }

    keysToRemove.forEach(key => this.remove(key));
  }

  // Cleanup
  destroy(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
    this.listeners.clear();
  }
}

// Instância singleton
export const storageManager = new LocalStorageManager();

// Configurações predefinidas para diferentes tipos de dados
export const storageConfigs = {
  transactions: {
    key: 'finai_transactions',
    version: 1,
    ttl: 24 * 7, // 7 dias
    compress: true
  },
  bills: {
    key: 'finai_bills',
    version: 1,
    ttl: 24 * 30, // 30 dias
    compress: false
  },
  creditCards: {
    key: 'finai_credit_cards',
    version: 1,
    ttl: 24 * 30, // 30 dias
    compress: false
  },
  preferences: {
    key: 'finai_preferences',
    version: 1,
    ttl: undefined, // Sem TTL - preferências persistem indefinidamente
    compress: false
  } as StorageConfig,
  analytics: {
    key: 'finai_analytics',
    version: 1,
    ttl: 24, // 1 dia (dados calculados podem ser refreshados)
    compress: true
  },
  recurring: {
    key: 'finai_recurring_costs',
    version: 1,
    ttl: 24 * 30,
    compress: false
  },
  insights: {
    key: 'finai_insights',
    version: 1,
    ttl: 24 * 7,
    compress: true
  },
  notifications: {
    key: 'finai_notifications',
    version: 1,
    ttl: 24 * 3, // 3 dias
    compress: true
  }
};

// Hooks customizados para usar com React
export const useLocalStorage = <T>(config: StorageConfig, defaultValue: T) => {
  const [data, setDataInternal] = useState<T>(() => {
    const loaded = storageManager.load<T>(config);
    return loaded !== null ? loaded : defaultValue;
  });

  const setData = useCallback((newData: T | ((prev: T) => T)) => {
    const finalData = typeof newData === 'function' ? (newData as Function)(data) : newData;
    
    setDataInternal(finalData);
    storageManager.save(config, finalData);
  }, [config, data]);

  const clearData = useCallback(() => {
    storageManager.remove(config.key);
    setDataInternal(defaultValue);
  }, [config.key, defaultValue]);

  // Escutar mudanças externas
  useEffect(() => {
    const unsubscribe = storageManager.subscribe<T>(config.key, (newData) => {
      if (newData !== null) {
        setDataInternal(newData);
      }
    });

    return unsubscribe;
  }, [config.key]);

  return [data, setData, clearData] as const;
};

// Hooks específicos para cada tipo de dados
export const useTransactionsStorage = () => {
  return useLocalStorage(storageConfigs.transactions, []);
};

export const useBillsStorage = () => {
  return useLocalStorage(storageConfigs.bills, []);
};

export const useCreditCardsStorage = () => {
  return useLocalStorage(storageConfigs.creditCards, []);
};

export const usePreferencesStorage = () => {
  return useLocalStorage(storageConfigs.preferences, {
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
  });
};

export const useAnalyticsStorage = () => {
  return useLocalStorage(storageConfigs.analytics, {
    lastCalculated: null,
    metrics: null,
    insights: []
  });
};

// Utilitários para sincronização
export const syncUtils = {
  // Forçar sincronização manual
  forcSync: async (): Promise<boolean> => {
    try {
      // Em produção, faria upload para cloud/API
      const backup = storageManager.createBackup();
      
      // Simular upload
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('Dados sincronizados com sucesso');
      return true;
    } catch (error) {
      console.error('Erro na sincronização:', error);
      return false;
    }
  },

  // Detectar conflitos entre dispositivos
  detectConflicts: (): Array<{ key: string; localTime: Date; cloudTime: Date }> => {
    // Simulação de detecção de conflitos
    return [];
  },

  // Resolver conflitos automaticamente
  resolveConflicts: (strategy: 'local' | 'cloud' | 'merge'): Promise<boolean> => {
    return new Promise((resolve) => {
      // Simulação de resolução
      setTimeout(() => resolve(true), 500);
    });
  },

  // Verificar saúde dos dados
  checkDataHealth: (): {
    corrupted: string[];
    missing: string[];
    outdated: string[];
    healthy: string[];
  } => {
    const health = {
      corrupted: [] as string[],
      missing: [] as string[],
      outdated: [] as string[],
      healthy: [] as string[]
    };

    Object.entries(storageConfigs).forEach(([name, config]) => {
      const data = storageManager.load(config);
      
      if (data === null) {
        health.missing.push(name);
      } else {
        const stored = localStorage.getItem(config.key);
        if (stored) {
          try {
            const item = JSON.parse(stored);
            
            // Verificar se está outdated (mais de 24h para dados temporários)
            if (config.ttl && config.ttl <= 24) {
              const hoursElapsed = (Date.now() - item.timestamp) / (1000 * 60 * 60);
              if (hoursElapsed > config.ttl * 0.8) { // 80% do TTL
                health.outdated.push(name);
              } else {
                health.healthy.push(name);
              }
            } else {
              health.healthy.push(name);
            }
          } catch {
            health.corrupted.push(name);
          }
        }
      }
    });

    return health;
  }
};

// Middleware para Context APIs
export const withLocalStoragePersistence = <T>(
  contextName: string,
  config: StorageConfig
) => {
  return {
    // Hook para carregar estado inicial
    useInitialState: (defaultValue: T): T => {
      const [initialState] = useState<T>(() => {
        const loaded = storageManager.load<T>(config);
        return loaded !== null ? loaded : defaultValue;
      });
      return initialState;
    },

    // Hook para auto-persist em mudanças de estado
    usePersistState: (state: T) => {
      useEffect(() => {
        storageManager.save(config, state);
      }, [state]);
    },

    // Hook para escutar mudanças externas
    useExternalChanges: (setState: (data: T) => void) => {
      useEffect(() => {
        const unsubscribe = storageManager.subscribe<T>(config.key, (newData) => {
          if (newData !== null) {
            setState(newData);
          }
        });

        return unsubscribe;
      }, [setState]);
    }
  };
};

// Cleanup automático ao fechar página
if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', () => {
    storageManager.destroy();
  });
}

export default storageManager;