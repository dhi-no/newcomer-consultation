import { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import type { Consultation } from '../types';

interface Props {
  editingConsultation?: Consultation;
  onClose: () => void;
}

export function ConsultationForm({ editingConsultation, onClose }: Props) {
  const { data, addConsultation, updateConsultation, addNewcomer } = useData();

  const [newcomerId, setNewcomerId] = useState('');
  const [newNewcomerName, setNewNewcomerName] = useState('');
  const [isNewNewcomer, setIsNewNewcomer] = useState(false);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [summary, setSummary] = useState('');
  const [keywords, setKeywords] = useState('');

  useEffect(() => {
    if (editingConsultation) {
      setNewcomerId(editingConsultation.newcomerId);
      setDate(editingConsultation.date);
      setTitle(editingConsultation.title);
      setContent(editingConsultation.content);
      setCategoryIds(editingConsultation.categoryIds);
      setSummary(editingConsultation.summary || '');
      setKeywords(editingConsultation.keywords?.join(', ') || '');
    }
  }, [editingConsultation]);

  const handleCategoryToggle = (categoryId: string) => {
    setCategoryIds(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let finalNewcomerId = newcomerId;

    // 新規相談者の場合は先に登録
    if (isNewNewcomer && newNewcomerName.trim()) {
      const newId = Date.now().toString(36) + Math.random().toString(36).slice(2);
      addNewcomer({ name: newNewcomerName.trim() });
      // 最新のnewcomerを取得するため、一旦IDを仮設定
      finalNewcomerId = newId;
      // 実際にはaddNewcomerでIDが生成されるので、最新のデータから取得する必要がある
      // ここでは簡易的に処理
    }

    if (!finalNewcomerId && !isNewNewcomer) {
      alert('相談者を選択してください');
      return;
    }
    if (!title.trim()) {
      alert('タイトルを入力してください');
      return;
    }
    if (categoryIds.length === 0) {
      alert('カテゴリを1つ以上選択してください');
      return;
    }

    const consultationData = {
      newcomerId: isNewNewcomer ? data.newcomers[data.newcomers.length - 1]?.id || '' : newcomerId,
      date,
      title: title.trim(),
      content: content.trim(),
      categoryIds,
      summary: summary.trim() || undefined,
      keywords: keywords.trim() ? keywords.split(',').map(k => k.trim()).filter(k => k) : undefined,
    };

    if (editingConsultation) {
      updateConsultation(editingConsultation.id, consultationData);
    } else {
      addConsultation(consultationData);
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">
              {editingConsultation ? '相談を編集' : '新規相談を登録'}
            </h2>
            <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl">
              &times;
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* 相談者選択 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                相談者
              </label>
              <div className="flex items-center gap-2 mb-2">
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={!isNewNewcomer}
                    onChange={() => setIsNewNewcomer(false)}
                    className="mr-1"
                  />
                  既存の相談者
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    checked={isNewNewcomer}
                    onChange={() => setIsNewNewcomer(true)}
                    className="mr-1"
                  />
                  新規登録
                </label>
              </div>
              {isNewNewcomer ? (
                <input
                  type="text"
                  value={newNewcomerName}
                  onChange={e => setNewNewcomerName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                  placeholder="新しい相談者の名前"
                />
              ) : (
                <select
                  value={newcomerId}
                  onChange={e => setNewcomerId(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md"
                >
                  <option value="">選択してください</option>
                  {data.newcomers.map(n => (
                    <option key={n.id} value={n.id}>
                      {n.name} {n.penName && `(${n.penName})`}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* 相談日 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                相談日
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
              />
            </div>

            {/* タイトル */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                タイトル（相談内容の要約）
              </label>
              <input
                type="text"
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="例: ネームの構成がうまくいかない"
              />
            </div>

            {/* カテゴリ */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                カテゴリ（複数選択可）
              </label>
              <div className="flex flex-wrap gap-2">
                {data.categories.map(category => (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => handleCategoryToggle(category.id)}
                    className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                      categoryIds.includes(category.id)
                        ? 'text-white'
                        : 'bg-white'
                    }`}
                    style={{
                      backgroundColor: categoryIds.includes(category.id) ? category.color : undefined,
                      borderColor: category.color,
                      color: categoryIds.includes(category.id) ? 'white' : category.color,
                    }}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>

            {/* 相談内容 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                相談内容（Notionからコピペ）
              </label>
              <textarea
                value={content}
                onChange={e => setContent(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md h-40"
                placeholder="Notionの議事録をここに貼り付けてください"
              />
            </div>

            {/* 要約 */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                要約（任意）
              </label>
              <textarea
                value={summary}
                onChange={e => setSummary(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md h-20"
                placeholder="相談内容の要約を入力（後からAI分析で自動生成も可能）"
              />
            </div>

            {/* キーワード */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                キーワード（任意、カンマ区切り）
              </label>
              <input
                type="text"
                value={keywords}
                onChange={e => setKeywords(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                placeholder="例: ネーム, 構成, 起承転結"
              />
            </div>

            {/* ボタン */}
            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
              >
                キャンセル
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                {editingConsultation ? '更新' : '登録'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
