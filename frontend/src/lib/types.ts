export type UserRole = "admin" | "researcher" | "user";

export interface User {
  id: string;
  email: string;
  full_name?: string;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  preferences: Record<string, any>;
  created_at: string;
}

export type DocumentStatus = "pending" | "parsing" | "embedding" | "completed" | "error";

export interface DocumentItem {
  id: string;
  user_id: string;
  title: string;
  file_name: string;
  file_type: string;
  file_size: number;
  s3_key: string;
  status: DocumentStatus;
  page_count: number;
  error_message?: string;
  metadata_json: Record<string, any>;
  created_at: string;
}

export type MessageRole = "user" | "assistant" | "system";

export interface CitationHighlight {
  chunk_id: string;
  document_id: string;
  page_number: number;
  quote: string;
  score: number;
}

export interface ChatMessageItem {
  id: string;
  chat_id: string;
  role: MessageRole;
  content: string;
  citations_json: CitationHighlight[];
  tokens_used: number;
  created_at: string;
}

export interface ChatSession {
  id: string;
  user_id: string;
  title: string;
  document_ids_json: string[];
  messages: ChatMessageItem[];
  created_at: string;
}

export type SummaryType =
  | "executive"
  | "detailed"
  | "bullet"
  | "chapter_wise"
  | "key_findings"
  | "limitations"
  | "future_work"
  | "keywords";

export interface SummaryItem {
  id: string;
  document_id: string;
  summary_type: SummaryType;
  content: string;
  structured_json: Record<string, any>;
  created_at: string;
}

export interface CitationItem {
  id: string;
  document_id: string;
  title?: string;
  authors: string[];
  doi?: string;
  journal?: string;
  publisher?: string;
  publication_year?: number;
  apa?: string;
  mla?: string;
  ieee?: string;
  bibtex?: string;
  ris?: string;
  created_at: string;
}

export interface SlideItem {
  title: string;
  layout: string;
  bullets: string[];
  notes?: string;
  chart_data?: Record<string, any>;
}

export interface PresentationDeck {
  id: string;
  user_id: string;
  document_id: string;
  title: string;
  slides_json: SlideItem[];
  s3_key?: string;
  theme: string;
  created_at: string;
}

export interface AIDetectionReportItem {
  id: string;
  document_id: string;
  ai_probability: number;
  human_probability: number;
  perplexity: number;
  burstiness: number;
  confidence: number;
  model_used: string;
  segment_analysis_json: Array<{
    segment_index: number;
    text: string;
    ai_score: number;
    human_score: number;
    flagged: boolean;
  }>;
  created_at: string;
}

export interface TranslationRecord {
  id: string;
  document_id: string;
  user_id: string;
  source_language: string;
  target_language: string;
  translated_content: string;
  s3_key?: string;
  created_at: string;
}

export interface AnnotationItem {
  id: string;
  document_id: string;
  user_id: string;
  page_number: number;
  selected_text?: string;
  comment?: string;
  color: string;
  position_json: Record<string, any>;
  created_at: string;
}
