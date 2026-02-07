import { useState } from 'react';
import { useData } from '../context/DataContext';

export function CategoryManager() {
  const { data, addCategory, updateCategory, deleteCategory } = useData();
  const [name, setName] = useState('');
  const [color, setColor] = useState('#3B82F6');
  const [description, setDescription] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      updateCategory(editingId, { name: name.trim(), color, description: description.trim() || undefined });
      setEditingId(null);
    } else {
      addCategory({ name: name.trim(), color, description: description.trim() || undefined });
    }
    setName('');
    setColor('#3B82F6');
    setDescription('');
  };

  const handleEdit = (id: string) => {
    const category = data.categories.find(c => c.id === id);
    if (category) {
      setName(category.name);
      setColor(category.color);
      setDescription(category.description || '');
      setEditingId(id);
    }
  };

  const handleCancel = () => {
    setName('');
    setColor('#3B82F6');
    setDescription('');
    setEditingId(null);
  };

  // カテゴリが使われている相談数を計算
  const getCategoryUsageCount = (categoryId: string): number => {
    return data.consultations.filter(c => c.categoryIds.includes(categoryId)).length;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">悩みカテゴリ管理</h2>
      <p className="text-gray-600 mb-4">相談内容を分類するためのカテゴリを管理します</p>

      <form onSubmit={handleSubmit} className="mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              カテゴリ名
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="例: ストーリー作り"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              表示色
            </label>
            <div className="flex gap-2">
              <input
                type="color"
                value={color}
                onChange={e => setColor(e.target.value)}
                className="w-12 h-10 border border-gray-300 rounded-md cursor-pointer"
              />
              <input
                type="text"
                value={color}
                onChange={e => setColor(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-md"
                placeholder="#3B82F6"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              説明（任意）
            </label>
            <input
              type="text"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="このカテゴリの説明"
            />
          </div>
        </div>
        <div className="flex gap-2">
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            {editingId ? '更新' : '追加'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              キャンセル
            </button>
          )}
        </div>
      </form>

      <div className="space-y-2">
        {data.categories.length === 0 ? (
          <p className="text-gray-500">カテゴリが登録されていません</p>
        ) : (
          data.categories.map(category => {
            const usageCount = getCategoryUsageCount(category.id);
            return (
              <div
                key={category.id}
                className="flex items-center justify-between p-3 border rounded-md hover:bg-gray-50"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <div>
                    <span className="font-medium">{category.name}</span>
                    {category.description && (
                      <span className="text-sm text-gray-500 ml-2">- {category.description}</span>
                    )}
                  </div>
                  <span className="text-sm text-gray-400">({usageCount}件)</span>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(category.id)}
                    className="text-blue-600 hover:text-blue-800 text-sm"
                  >
                    編集
                  </button>
                  <button
                    onClick={() => deleteCategory(category.id)}
                    className="text-red-600 hover:text-red-800 text-sm"
                    disabled={usageCount > 0}
                    title={usageCount > 0 ? '使用中のカテゴリは削除できません' : ''}
                  >
                    削除
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
