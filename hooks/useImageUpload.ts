import { supabase } from "@/lib/supabase";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useState } from "react";
import { Alert, Platform } from "react-native";

// ============================================
// Hook: useImageUpload
// Upload híbrido (Web blob / Mobile FormData)
// ============================================

interface UseImageUploadReturn {
  /** URI local da imagem selecionada (preview) */
  localUri: string | null;
  /** Indica se o upload está em andamento */
  uploading: boolean;
  /** Erro do último upload, se houver */
  error: string | null;
  /** Abre o picker e seleciona uma imagem (não faz upload ainda) */
  pickImage: () => Promise<void>;
  /** Faz upload da imagem selecionada e retorna a URL pública */
  uploadImage: () => Promise<string | null>;
  /** Limpa a seleção atual */
  clearImage: () => void;
}

const BUCKET = "product-images";

/**
 * Gera um nome de arquivo único baseado em timestamp + random.
 */
function generateFileName(uri: string): string {
  const ext = uri.split(".").pop()?.toLowerCase() ?? "jpg";
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `${timestamp}_${random}.${ext}`;
}

/**
 * Detecta o MIME type a partir da extensão.
 */
function getMimeType(uri: string): string {
  const ext = uri.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "png":
      return "image/png";
    case "gif":
      return "image/gif";
    case "webp":
      return "image/webp";
    default:
      return "image/jpeg";
  }
}

export function useImageUpload(): UseImageUploadReturn {
  const [localUri, setLocalUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const clearImage = useCallback(() => {
    setLocalUri(null);
    setError(null);
  }, []);

  /**
   * Abre o image picker (câmera / galeria).
   * Pede permissão no mobile automaticamente.
   */
  const pickImage = useCallback(async () => {
    try {
      setError(null);

      // Pedir permissão no mobile
      if (Platform.OS !== "web") {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            "Permissão negada",
            "Precisamos de acesso à galeria para selecionar uma imagem.",
          );
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (result.canceled || !result.assets[0]) return;

      setLocalUri(result.assets[0].uri);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Erro ao selecionar imagem";
      setError(msg);
      console.error("[useImageUpload] pickImage error:", err);
    }
  }, []);

  /**
   * Faz upload da imagem para o Supabase Storage.
   * Trata a diferença entre Web (Blob) e Mobile (base64 → ArrayBuffer).
   */
  const uploadImage = useCallback(async (): Promise<string | null> => {
    if (!localUri) return null;

    setUploading(true);
    setError(null);

    try {
      const fileName = generateFileName(localUri);
      const contentType = getMimeType(localUri);

      if (Platform.OS === "web") {
        // ====== WEB: fetch blob e upload direto ======
        const response = await fetch(localUri);
        const blob = await response.blob();

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(fileName, blob, {
            contentType,
            upsert: true,
          });

        if (uploadError) throw uploadError;
      } else {
        // ====== MOBILE: ler como base64, converter para ArrayBuffer ======
        const FileSystem = await import("expo-file-system/legacy");
        const base64 = await FileSystem.readAsStringAsync(localUri, {
          encoding: FileSystem.EncodingType.Base64,
        });

        // Converter base64 para Uint8Array (ArrayBuffer)
        const binaryStr = atob(base64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(fileName, bytes.buffer, {
            contentType,
            upsert: true,
          });

        if (uploadError) throw uploadError;
      }

      // Retornar a URL pública
      const {
        data: { publicUrl },
      } = supabase.storage.from(BUCKET).getPublicUrl(fileName);

      return publicUrl;
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Erro ao fazer upload da imagem";
      setError(msg);
      console.error("[useImageUpload] upload error:", err);
      return null;
    } finally {
      setUploading(false);
    }
  }, [localUri]);

  return {
    localUri,
    uploading,
    error,
    pickImage,
    uploadImage,
    clearImage,
  };
}
