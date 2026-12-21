export interface Doc {
  id: string;
  title: string;
  text: string;
}

export interface Source {
  citation: number;
  doc_title: string;
  chunk_id: string;
  score: number;
  text: string;
}

export interface DebugInfo {
  documents: number;
  total_chunks: number;
  retrieved: number;
  chunk_size_chars: number;
  chunk_overlap_chars: number;
  retriever: string;
}

export interface Message {
  role: "user" | "assistant";
  text: string;
  mode?: string;
  note?: string;
  sources?: Source[];
  debug?: DebugInfo;
}

export interface ChatResponse {
  answer: string;
  mode: string;
  note: string;
  sources: Source[];
  debug: DebugInfo;
}
