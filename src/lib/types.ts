export type ProjectType = 'reklam' | 'website';

export interface Project {
  id: number;
  type: ProjectType;
  title_en: string;
  title_ku: string | null;
  title_ar: string | null;
  description_en: string | null;
  description_ku: string | null;
  description_ar: string | null;
  client: string | null;
  category: string | null;
  year: number | null;
  video_url: string | null;
  thumbnail_url: string | null;
  website_url: string | null;
  is_private: boolean;
  featured: boolean;
  sort_order: number;
  created_at: string;
}

export interface Settings {
  id?: number;
  phone?: string | null;
  whatsapp?: string | null;
  email?: string | null;
  instagram?: string | null;
  facebook?: string | null;
  tiktok?: string | null;
  youtube?: string | null;
  address_en?: string | null;
  address_ku?: string | null;
  address_ar?: string | null;
  hours_en?: string | null;
  hours_ku?: string | null;
  hours_ar?: string | null;
  map_url?: string | null;
  updated_at?: string;
}

export interface Message {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  service: string | null;
  message: string;
  is_read: boolean;
  created_at: string;
}
