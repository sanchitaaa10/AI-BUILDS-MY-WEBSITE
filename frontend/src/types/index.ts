export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export interface Business {
  id: number;
  user_id: number;
  name: string;
  category: string;
  city: string;
  address?: string | null;
  description?: string | null;
  phone?: string | null;
  email?: string | null;
  website_url?: string | null;
  google_business_url?: string | null;
  status: 'draft' | 'researching' | 'researched' | 'generating' | 'ready';
  created_at: string;
  social_links?: SocialLink[];
  documents?: UploadedDocument[];
  sources?: ResearchSource[];
  conflicts?: FactConflict[];
  questions?: ClarificationQuestion[];
  websites?: Website[];
}

export interface SocialLink {
  id: number;
  business_id: number;
  platform: string;
  url: string;
  is_accessible: boolean;
}

export interface UploadedDocument {
  id: number;
  business_id: number;
  original_filename: string;
  file_size: number;
  document_type: string;
  extraction_status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message?: string | null;
  created_at: string;
}

export interface ResearchSource {
  id: number;
  business_id: number;
  source_url?: string | null;
  source_type: string;
  title?: string | null;
  retrieved_content?: string | null;
  verification_status: 'verified' | 'unverified' | 'restricted' | 'blocked';
  retrieved_at: string;
}

export interface FactConflict {
  id: number;
  business_id: number;
  field_name: string;
  value_a: string;
  source_a_description: string;
  value_b: string;
  source_b_description: string;
  resolution_status: 'pending' | 'resolved';
  resolved_value?: string | null;
}

export interface ClarificationQuestion {
  id: number;
  business_id: number;
  category: string;
  question: string;
  options?: string[];
  owner_answer?: string | null;
  is_answered: boolean;
}

export interface Website {
  id: number;
  business_id: number;
  user_id: number;
  theme_slug: string;
  title: string;
  slug: string;
  status: 'draft' | 'published' | 'archived';
  navigation?: { label: string; anchor: string }[];
  seo_metadata?: {
    title?: string;
    description?: string;
    keywords?: string[];
  };
  published_at?: string | null;
  created_at: string;
  sections?: WebsiteSection[];
  business?: Business;
  theme?: WebsiteTheme;
  versions?: WebsiteVersion[];
}

export interface WebsiteSection {
  id: number;
  website_id: number;
  section_id: string;
  section_type: string;
  heading: string;
  subheading?: string;
  content?: string;
  cta?: { label: string; url: string } | null;
  media?: { images: string[] };
  items?: any[];
  design_config?: any;
  source_citations?: string[];
  order_index: number;
  is_visible: boolean;
}

export interface WebsiteTheme {
  id: number;
  slug: string;
  name: string;
  description: string;
  color_palette: { primary: string; secondary: string; accent: string; bg: string };
  typography: { heading: string; body: string };
}

export interface WebsiteVersion {
  id: number;
  website_id: number;
  version_number: number;
  change_summary: string;
  created_at: string;
  snapshot_data: {
    website: Website;
    sections: WebsiteSection[];
  };
}
