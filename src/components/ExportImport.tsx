import { useRef, useState } from 'react';
import { useData } from '../context/DataContext';

export function ExportImport() {
  const { data, exportData, importData } = useData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleExportJson = () => {
    const jsonString = exportData();
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `newcomer-consultation-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const rows: string[][] = [];

    // ヘッダー
    rows.push(['相談日', '相談者名', 'タイトル', 'カテゴリ', 'キーワード', '要約', '内容']);

    // データ
    data.consultations.forEach(consultation => {
      const newcomer = data.newcomers.find(n => n.id === consultation.newcomerId);
      const categories = consultation.categoryIds
        .map(id => data.categories.find(c => c.id === id)?.name)
        .filter(Boolean)
        .join(', ');

      rows.push([
        consultation.date,
        newcomer?.name || '',
        consultation.title,
        categories,
        consultation.keywords?.join(', ') || '',
        consultation.summary || '',
        consultation.content,
      ]);
    });

    const csvContent = rows
      .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const bom = '\uFEFF';
    const blob = new Blob([bom + csvContent], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `newcomer-consultation-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const success = importData(text);
      if (success) {
        setImportStatus('success');
        setErrorMessage('');
      } else {
        setImportStatus('error');
        setErrorMessage('データ形式が正しくありません');
      }
    } catch {
      setImportStatus('error');
      setErrorMessage('ファイルの読み込みに失敗しました');
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow p-6">
      <h2 className="text-xl font-bold mb-4">データの入出力</h2>

      <div className="space-y-6">
        {/* エクスポート */}
        <div>
          <h3 className="font-semibold mb-3">エクスポート（データ出力）</h3>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleExportJson}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              JSON形式でダウンロード
            </button>
            <button
              onClick={handleExportCsv}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
            >
              CSV形式でダウンロード（Excel対応）
            </button>
          </div>
          <p className="mt-2 text-sm text-gray-600">
            JSON形式は再インポートに使用できます。CSV形式はExcelで分析できます。
          </p>
        </div>

        {/* インポート */}
        <div>
          <h3 className="font-semibold mb-3">インポート（データ読込）</h3>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".json"
            className="hidden"
          />
          <button
            onClick={handleImportClick}
            className="px-4 py-2 bg-orange-600 text-white rounded-md hover:bg-orange-700"
          >
            JSONファイルを読み込む
          </button>
          <p className="mt-2 text-sm text-gray-600">
            以前エクスポートしたJSONファイルを読み込みます。現在のデータは上書きされます。
          </p>

          {importStatus === 'success' && (
            <div className="mt-3 p-3 bg-green-100 text-green-700 rounded-md">
              データのインポートが完了しました
            </div>
          )}
          {importStatus === 'error' && (
            <div className="mt-3 p-3 bg-red-100 text-red-700 rounded-md">
              エラー: {errorMessage}
            </div>
          )}
        </div>

        {/* データ統計 */}
        <div>
          <h3 className="font-semibold mb-3">現在のデータ</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-100 rounded-md">
              <div className="text-2xl font-bold">{data.consultations.length}</div>
              <div className="text-sm text-gray-600">相談数</div>
            </div>
            <div className="p-4 bg-gray-100 rounded-md">
              <div className="text-2xl font-bold">{data.newcomers.length}</div>
              <div className="text-sm text-gray-600">相談者数</div>
            </div>
            <div className="p-4 bg-gray-100 rounded-md">
              <div className="text-2xl font-bold">{data.categories.length}</div>
              <div className="text-sm text-gray-600">カテゴリ数</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
