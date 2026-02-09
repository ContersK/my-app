import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { Platform } from "react-native";
import type { Database } from "@/types/database";

// ============================================
// CONFIGURAÇÃO DAS CHAVES
// ============================================
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Verificação de segurança para não quebrar se faltar a chave
if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error(
    "⚠️ ERRO CRÍTICO: Variáveis de ambiente do Supabase não encontradas.",
  );
}

// ============================================
// ADAPTADOR DE STORAGE (A CORREÇÃO DO ERRO WINDOW)
// ============================================
// Isso impede que o AsyncStorage tente rodar no servidor (Node.js)
// durante a renderização do site, evitando o erro "window is not defined".
const CustomStorage = {
  getItem: (key: string) => {
    if (Platform.OS === "web" && typeof window === "undefined") {
      return Promise.resolve(null);
    }
    return AsyncStorage.getItem(key);
  },
  setItem: (key: string, value: string) => {
    if (Platform.OS === "web" && typeof window === "undefined") {
      return Promise.resolve();
    }
    return AsyncStorage.setItem(key, value);
  },
  removeItem: (key: string) => {
    if (Platform.OS === "web" && typeof window === "undefined") {
      return Promise.resolve();
    }
    return AsyncStorage.removeItem(key);
  },
};

// ============================================
// CRIAÇÃO DO CLIENTE
// ============================================
export const supabase = createClient<Database>(
  SUPABASE_URL || "",
  SUPABASE_ANON_KEY || "",
  {
    auth: {
      storage: CustomStorage, // <--- AQUI ESTÁ O SEGREDO
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);
