export type BaseRow = {
  id: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
  image_url: string | null;
  sort_order: number;
};

export type Promotion = BaseRow & {
  title: string;
  description: string | null;
  discount_label: string | null;
  starts_at: string | null; // YYYY-MM-DD
  ends_at: string | null; // YYYY-MM-DD
};

export type Medication = BaseRow & {
  name: string;
  presentation: string | null;
  category: string | null;
  price: number;
  previous_price: number | null;
  is_featured: boolean;
};

export type MedicalService = BaseRow & {
  name: string;
  description: string | null;
  icon: string | null; // lucide-react icon name
  schedule: string | null;
  price_label: string | null;
};

export type Announcement = BaseRow & {
  title: string;
  summary: string | null;
  content: string | null;
  published_at: string; // YYYY-MM-DD
};
