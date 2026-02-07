import { useData } from '../context/DataContext';
import type { CategoryStats } from '../types';

export function Dashboard() {
  const { data } = useData();

  // カテゴリ別統計を計算
  const categoryStats: CategoryStats[] = data.categories.map(category => {
    const count = data.consultations.filter(c => c.categoryIds.includes(category.id)).length;
    const percentage = data.consultations.length > 0
      ? Math.round((count / data.consultations.length) * 100)
      : 0;
    return {
      categoryId: category.id,
      categoryName: category.name,
      color: category.color,
      count,
      percentage,
    };
  }).sort((a, b) => b.count - a.count);

  // 月別相談数
  const monthlyStats = data.consultations.reduce((acc, c) => {
    const month = c.date.slice(0, 7); // YYYY-MM
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const sortedMonths = Object.keys(monthlyStats).sort().slice(-6);

  // よく出るキーワード
  const keywordCounts = data.consultations
    .flatMap(c => c.keywords || [])
    .reduce((acc, keyword) => {
      acc[keyword] = (acc[keyword] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

  const topKeywords = Object.entries(keywordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // リピート相談者
  const newcomerConsultationCounts = data.newcomers.map(n => ({
    name: n.name,
    count: data.consultations.filter(c => c.newcomerId === n.id).length,
  })).filter(n => n.count > 1).sort((a, b) => b.count - a.count);

  return (
    <div className="space-y-6">
      {/* サマリーカード */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-3xl font-bold text-blue-600">{data.consultations.length}</div>
          <div className="text-gray-600">総相談数</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-3xl font-bold text-green-600">{data.newcomers.length}</div>
          <div className="text-gray-600">相談者数</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-3xl font-bold text-purple-600">{data.categories.length}</div>
          <div className="text-gray-600">カテゴリ数</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-3xl font-bold text-orange-600">
            {data.newcomers.length > 0
              ? (data.consultations.length / data.newcomers.length).toFixed(1)
              : 0}
          </div>
          <div className="text-gray-600">平均相談回数</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* カテゴリ別統計 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold mb-4">悩みカテゴリ別の割合</h3>
          {categoryStats.length === 0 || data.consultations.length === 0 ? (
            <p className="text-gray-500">データがありません</p>
          ) : (
            <div className="space-y-3">
              {categoryStats.map(stat => (
                <div key={stat.categoryId}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{stat.categoryName}</span>
                    <span>{stat.count}件 ({stat.percentage}%)</span>
                  </div>
                  <div className="h-4 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{
                        width: `${stat.percentage}%`,
                        backgroundColor: stat.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 月別推移 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold mb-4">月別相談数の推移</h3>
          {sortedMonths.length === 0 ? (
            <p className="text-gray-500">データがありません</p>
          ) : (
            <div className="flex items-end gap-2 h-40">
              {sortedMonths.map(month => {
                const count = monthlyStats[month];
                const maxCount = Math.max(...Object.values(monthlyStats));
                const height = maxCount > 0 ? (count / maxCount) * 100 : 0;
                return (
                  <div key={month} className="flex-1 flex flex-col items-center">
                    <div className="text-xs font-medium mb-1">{count}</div>
                    <div
                      className="w-full bg-blue-500 rounded-t transition-all"
                      style={{ height: `${height}%`, minHeight: count > 0 ? '8px' : '0' }}
                    />
                    <div className="text-xs text-gray-500 mt-1">{month.slice(5)}</div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* よく出るキーワード */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold mb-4">よく出るキーワード</h3>
          {topKeywords.length === 0 ? (
            <p className="text-gray-500">キーワードが登録されていません</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {topKeywords.map(([keyword, count]) => (
                <span
                  key={keyword}
                  className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                >
                  #{keyword} <span className="text-gray-500">({count})</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* リピート相談者 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-bold mb-4">リピート相談者</h3>
          {newcomerConsultationCounts.length === 0 ? (
            <p className="text-gray-500">複数回相談に来た方はまだいません</p>
          ) : (
            <div className="space-y-2">
              {newcomerConsultationCounts.slice(0, 5).map(({ name, count }) => (
                <div key={name} className="flex justify-between items-center">
                  <span>{name}</span>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-sm">
                    {count}回
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 傾向まとめ */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-bold mb-4">悩みの傾向（自動分析）</h3>
        {data.consultations.length < 3 ? (
          <p className="text-gray-500">
            3件以上の相談データが登録されると、傾向分析が表示されます
          </p>
        ) : (
          <div className="space-y-4">
            {categoryStats.slice(0, 3).map((stat, index) => (
              <div key={stat.categoryId} className="flex items-start gap-3">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ backgroundColor: stat.color }}
                >
                  {index + 1}
                </div>
                <div>
                  <div className="font-medium">{stat.categoryName}</div>
                  <div className="text-sm text-gray-600">
                    {stat.count}件の相談（全体の{stat.percentage}%）
                    {index === 0 && ' - 最も多い悩み'}
                  </div>
                </div>
              </div>
            ))}
            <div className="mt-4 p-4 bg-blue-50 rounded-md">
              <p className="text-sm text-blue-800">
                <strong>傾向:</strong> 新人漫画家さんの悩みで最も多いのは「{categoryStats[0]?.categoryName}」に関するものです。
                {categoryStats[1] && ` 次いで「${categoryStats[1].categoryName}」`}
                {categoryStats[2] && `、「${categoryStats[2].categoryName}」`}と続きます。
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
