import { useState } from 'react';
import { DataProvider } from './context/DataContext';
import { Dashboard } from './components/Dashboard';
import { ConsultationList } from './components/ConsultationList';
import { NewcomerManager } from './components/NewcomerManager';
import { CategoryManager } from './components/CategoryManager';
import { ExportImport } from './components/ExportImport';

type Tab = 'dashboard' | 'consultations' | 'newcomers' | 'categories' | 'export';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');

  const tabs: { id: Tab; label: string }[] = [
    { id: 'dashboard', label: '分析ダッシュボード' },
    { id: 'consultations', label: '相談一覧' },
    { id: 'newcomers', label: '相談者管理' },
    { id: 'categories', label: 'カテゴリ管理' },
    { id: 'export', label: 'データ入出力' },
  ];

  return (
    <DataProvider>
      <div className="min-h-screen bg-gray-100">
        {/* ヘッダー */}
        <header className="bg-white shadow">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <h1 className="text-2xl font-bold text-gray-900">新人漫画家 相談管理システム</h1>
            <p className="text-sm text-gray-600 mt-1">相談内容を記録し、悩みの傾向を分析します</p>
          </div>
        </header>

        {/* タブナビゲーション */}
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4">
            <nav className="flex space-x-4 overflow-x-auto">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* メインコンテンツ */}
        <main className="max-w-7xl mx-auto px-4 py-6">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'consultations' && <ConsultationList />}
          {activeTab === 'newcomers' && <NewcomerManager />}
          {activeTab === 'categories' && <CategoryManager />}
          {activeTab === 'export' && <ExportImport />}
        </main>
      </div>
    </DataProvider>
  );
}

export default App;
