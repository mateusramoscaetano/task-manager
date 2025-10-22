export type Classification = "essential" | "useful" | "unnecessary";

export interface FormResponse {
  id?: number;
  nome: string;
  setor: string;
  data: string;
  responses: Record<string, Classification>;
  observations: Record<string, string>;
  created_at?: string;
}

export interface FormData {
  nome: string;
  setor: string;
  data: string;
  responses: Record<string, Classification>;
  observations: Record<string, string>;
}

export interface FormField {
  id: string;
  name: string;
  description: string;
  category: string;
  questions: string[];
}
