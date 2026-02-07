// 悩みのカテゴリ
export interface Category {
  id: string;
  name: string;
  color: string; // 表示色（例: "#3B82F6"）
  description?: string;
}

// 相談者（新人漫画家）
export interface Newcomer {
  id: string;
  name: string;
  penName?: string; // ペンネーム
  createdAt: string;
}

// 相談記録
export interface Consultation {
  id: string;
  newcomerId: string; // 相談者ID
  date: string; // 相談日
  title: string; // 相談タイトル（要約）
  content: string; // 相談内容（Notionからコピペ）
  categoryIds: string[]; // 関連カテゴリ（複数可）
  summary?: string; // 手動またはAIによる要約
  keywords?: string[]; // キーワード
  createdAt: string;
  updatedAt: string;
}

// アプリケーション全体のデータ
export interface AppData {
  categories: Category[];
  newcomers: Newcomer[];
  consultations: Consultation[];
}

// 統計データ
export interface CategoryStats {
  categoryId: string;
  categoryName: string;
  color: string;
  count: number;
  percentage: number;
}

// デフォルトカテゴリ
export const DEFAULT_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: 'ストーリー・ネーム', color: '#3B82F6', description: 'プロット、ストーリー構成、ネームの悩み' },
  { name: '画力・作画', color: '#10B981', description: '絵の技術、作画スピードの悩み' },
  { name: '編集者との関係', color: '#F59E0B', description: '担当編集者とのコミュニケーション' },
  { name: '収入・契約', color: '#EF4444', description: '原稿料、印税、契約関連' },
  { name: 'メンタル・モチベーション', color: '#8B5CF6', description: 'やる気、不安、プレッシャー' },
  { name: '連載・締め切り', color: '#EC4899', description: '連載ペース、締め切り管理' },
  { name: 'キャリア・将来', color: '#06B6D4', description: '今後のキャリア、方向性' },
  { name: 'その他', color: '#6B7280', description: '上記に当てはまらない相談' },
];
