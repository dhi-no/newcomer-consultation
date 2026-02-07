import { useState } from 'react';
import { useData } from '../context/DataContext';
import { ConsultationForm } from './ConsultationForm';
import type { Consultation } from '../types';

export function ConsultationList() {
  const { data, deleteConsultation } = useData();
  const [showForm, setShowForm] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState<Consultation | undefined>();
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleEdit = (consultation: Consultation) => {
    setEditingConsultation(consultation);
    setShowForm(true);
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingConsultation(undefined);
  };

  // フィルタリング
  const filteredConsultations = data.consultations
    .filter(c => {
      if (filterCategory && !c.categoryIds.includes(filterCategory)) return false;
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const newcomer = data.newcomers.find(n => n.id === c.newcomerId);
        return (
          c.title.toLowerCase().includes(query) ||
          c.content.toLowerCase().includes(query) ||
          newcomer?.name.toLowerCase().includes(query) ||
          c.keywords?.some(k => k.toLowerCase().includes(query))
        );
      }
      return true;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getNewcomerName = (newcomerId: string) => {
    const newcomer = data.newcomers.find(n => n.id === newcomerId);
    return newcomer?.name || '不明';
  };

  const getCategoryNames = (categoryIds: string[]) => {
    return categoryIds.map(id => {
      const category = data.categories.find(c => c.id === id);
      return category;
    }).filter(Boolean);
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">相談一覧</h2>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
        >
          新規相談を登録
        </button>
      </div>

      {/* フィルター */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex-1 min-w-[200px]">
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="タイトル、内容、相談者名で検索..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          />
        </div>
        <div>
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="">全カテゴリ</option>
            {data.categories.map(category => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 相談一覧 */}
      {filteredConsultations.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          {data.consultations.length === 0
            ? '相談が登録されていません'
            : '該当する相談が見つかりません'}
        </p>
      ) : (
        <div className="space-y-4">
          {filteredConsultations.map(consultation => {
            const categories = getCategoryNames(consultation.categoryIds);
            const isExpanded = expandedId === consultation.id;

            return (
              <div key={consultation.id} className="border rounded-lg p-4 hover:bg-gray-50">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm text-gray-500">{consultation.date}</span>
                      <span className="font-medium">{getNewcomerName(consultation.newcomerId)}</span>
                    </div>
                    <h3 className="font-semibold text-lg mb-2">{consultation.title}</h3>
                    <div className="flex flex-wrap gap-1 mb-2">
                      {categories.map(category => category && (
                        <span
                          key={category.id}
                          className="px-2 py-0.5 rounded-full text-xs text-white"
                          style={{ backgroundColor: category.color }}
                        >
                          {category.name}
                        </span>
                      ))}
                    </div>
                    {consultation.keywords && consultation.keywords.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {consultation.keywords.map((keyword, i) => (
                          <span key={i} className="px-2 py-0.5 bg-gray-100 rounded text-xs text-gray-600">
                            #{keyword}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : consultation.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      {isExpanded ? '閉じる' : '詳細'}
                    </button>
                    <button
                      onClick={() => handleEdit(consultation)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      編集
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('この相談を削除しますか？')) {
                          deleteConsultation(consultation.id);
                        }
                      }}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      削除
                    </button>
                  </div>
                </div>

                {/* 展開時の詳細表示 */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t">
                    {consultation.summary && (
                      <div className="mb-4">
                        <h4 className="font-medium text-sm text-gray-700 mb-1">要約</h4>
                        <p className="text-gray-600">{consultation.summary}</p>
                      </div>
                    )}
                    <div>
                      <h4 className="font-medium text-sm text-gray-700 mb-1">相談内容</h4>
                      <div className="bg-gray-50 p-3 rounded-md whitespace-pre-wrap text-sm text-gray-600 max-h-60 overflow-y-auto">
                        {consultation.content || '（内容なし）'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* フォームモーダル */}
      {showForm && (
        <ConsultationForm
          editingConsultation={editingConsultation}
          onClose={handleCloseForm}
        />
      )}
    </div>
  );
}
