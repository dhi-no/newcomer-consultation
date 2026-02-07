import { createContext, useContext, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import type { AppData, Category, Newcomer, Consultation } from '../types';
import { DEFAULT_CATEGORIES } from '../types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// デフォルトカテゴリにIDを付与
const initialCategories: Category[] = DEFAULT_CATEGORIES.map(cat => ({
  ...cat,
  id: generateId(),
}));

const initialData: AppData = {
  categories: initialCategories,
  newcomers: [],
  consultations: [],
};

interface DataContextType {
  data: AppData;
  // カテゴリ
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  // 相談者
  addNewcomer: (newcomer: Omit<Newcomer, 'id' | 'createdAt'>) => void;
  updateNewcomer: (id: string, newcomer: Partial<Newcomer>) => void;
  deleteNewcomer: (id: string) => void;
  // 相談
  addConsultation: (consultation: Omit<Consultation, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateConsultation: (id: string, consultation: Partial<Consultation>) => void;
  deleteConsultation: (id: string) => void;
  // エクスポート・インポート
  exportData: () => string;
  importData: (jsonString: string) => boolean;
}

const DataContext = createContext<DataContextType | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useLocalStorage<AppData>('newcomer-consultation-data', initialData);

  // カテゴリ
  const addCategory = (category: Omit<Category, 'id'>) => {
    setData(prev => ({
      ...prev,
      categories: [...prev.categories, { ...category, id: generateId() }],
    }));
  };

  const updateCategory = (id: string, category: Partial<Category>) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.map(c => (c.id === id ? { ...c, ...category } : c)),
    }));
  };

  const deleteCategory = (id: string) => {
    setData(prev => ({
      ...prev,
      categories: prev.categories.filter(c => c.id !== id),
    }));
  };

  // 相談者
  const addNewcomer = (newcomer: Omit<Newcomer, 'id' | 'createdAt'>) => {
    setData(prev => ({
      ...prev,
      newcomers: [...prev.newcomers, { ...newcomer, id: generateId(), createdAt: new Date().toISOString() }],
    }));
  };

  const updateNewcomer = (id: string, newcomer: Partial<Newcomer>) => {
    setData(prev => ({
      ...prev,
      newcomers: prev.newcomers.map(n => (n.id === id ? { ...n, ...newcomer } : n)),
    }));
  };

  const deleteNewcomer = (id: string) => {
    setData(prev => ({
      ...prev,
      newcomers: prev.newcomers.filter(n => n.id !== id),
    }));
  };

  // 相談
  const addConsultation = (consultation: Omit<Consultation, 'id' | 'createdAt' | 'updatedAt'>) => {
    const now = new Date().toISOString();
    setData(prev => ({
      ...prev,
      consultations: [...prev.consultations, { ...consultation, id: generateId(), createdAt: now, updatedAt: now }],
    }));
  };

  const updateConsultation = (id: string, consultation: Partial<Consultation>) => {
    setData(prev => ({
      ...prev,
      consultations: prev.consultations.map(c =>
        c.id === id ? { ...c, ...consultation, updatedAt: new Date().toISOString() } : c
      ),
    }));
  };

  const deleteConsultation = (id: string) => {
    setData(prev => ({
      ...prev,
      consultations: prev.consultations.filter(c => c.id !== id),
    }));
  };

  // エクスポート・インポート
  const exportData = (): string => {
    return JSON.stringify(data, null, 2);
  };

  const importData = (jsonString: string): boolean => {
    try {
      const parsed = JSON.parse(jsonString) as AppData;
      if (parsed.categories && parsed.newcomers && parsed.consultations) {
        setData(parsed);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  return (
    <DataContext.Provider
      value={{
        data,
        addCategory,
        updateCategory,
        deleteCategory,
        addNewcomer,
        updateNewcomer,
        deleteNewcomer,
        addConsultation,
        updateConsultation,
        deleteConsultation,
        exportData,
        importData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData(): DataContextType {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
