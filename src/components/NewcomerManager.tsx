import { useState } from 'react';
import { useData } from '../context/DataContext';

export function NewcomerManager() {
  const { data, addNewcomer, updateNewcomer, deleteNewcomer } = useData();
  const [name, setName] = useState('');
  const [penName, setPenName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    if (editingId) {
      updateNewcomer(editingId, { name: name.trim(), penName: penName.trim() || undefined });
      setEditingId(null);
    } else {
      addNewcomer({ name: name.trim(), penName: penName.trim() || undefined });
    }
    setName('');
    setPenName('');
  };

  const handleEdit = (id: string) => {
    const newcomer = data.newcomers.find(n => n.id === id);
    if (newcomer) {
      setName(newcomer.name);
      setPenName(newcomer.penName || '');
      setEditingId(id);
    }
  };

  const handleCancel = () => {
    setName('');
    setPenName('');
    setEditingId(null);
  };

  // 相談数を計算
  const getConsultationCount = (newcomerId: string): number => {
    return data.consultations.filter(c => c.newcomerId === newcomerId).length;
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">相談者管理</h2>
      <p className="text-gray-600 mb-4">相談に来た新人漫画家さんを管理します</p>

      <form onSubmit={handleSubmit} className="mb-6 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              名前
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="本名またはニックネーム"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              ペンネーム（任意）
            </label>
            <input
              type="text"
              value={penName}
              onChange={e => setPenName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="漫画家としてのペンネーム"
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

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">名前</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">ペンネーム</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">相談回数</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">登録日</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {data.newcomers.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-gray-500">
                  相談者が登録されていません
                </td>
              </tr>
            ) : (
              data.newcomers.map(newcomer => (
                <tr key={newcomer.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">{newcomer.name}</td>
                  <td className="px-4 py-3 text-gray-500">{newcomer.penName || '-'}</td>
                  <td className="px-4 py-3 text-center">{getConsultationCount(newcomer.id)}回</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {new Date(newcomer.createdAt).toLocaleDateString('ja-JP')}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() => handleEdit(newcomer.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm mr-2"
                    >
                      編集
                    </button>
                    <button
                      onClick={() => deleteNewcomer(newcomer.id)}
                      className="text-red-600 hover:text-red-800 text-sm"
                    >
                      削除
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
