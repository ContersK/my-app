import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";

import { useImageUpload } from "@/hooks/useImageUpload";
import {
  useCategories,
  useCreateProduct,
  useDeleteProduct,
  useUpdateProduct,
} from "@/hooks/useProducts";
import { supabase } from "@/lib/supabase";
import type { ProductFormData } from "@/types/database";

// ============================================
// Tela de Formulário de Produto (Create / Edit)
// ============================================

export default function ProductFormScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    name?: string;
    category_id?: string;
    base_price_usd?: string;
    image_url?: string;
    in_stock?: string;
  }>();

  const isEditing = !!params.id;

  // Hooks de mutação
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const { data: categories = [] } = useCategories();

  // Image upload
  const {
    localUri,
    uploading,
    error: uploadError,
    pickImage,
    clearImage,
  } = useImageUpload();

  // ============================================
  // Estado do formulário
  // ============================================
  const [name, setName] = useState(params.name ?? "");
  const [categoryId, setCategoryId] = useState<string | null>(
    params.category_id ?? null,
  );
  const [newCategoryName, setNewCategoryName] = useState("");
  const [priceStr, setPriceStr] = useState(params.base_price_usd ?? "");
  const [inStock, setInStock] = useState(
    params.in_stock === undefined ? true : params.in_stock === "true",
  );
  const [existingImageUrl, setExistingImageUrl] = useState<string | null>(
    params.image_url ?? null,
  );

  // Controle UI para categoria
  const [showNewCategory, setShowNewCategory] = useState(false);

  // Imagem para preview: localUri (nova seleção) ou existingImageUrl (edição)
  const previewUri = localUri ?? existingImageUrl;

  // ============================================
  // Validação
  // ============================================
  const isSaving =
    createProduct.isPending || updateProduct.isPending || uploading;

  const validate = useCallback((): string | null => {
    if (!name.trim()) return "Nome é obrigatório.";
    const price = parseFloat(priceStr.replace(",", "."));
    if (isNaN(price) || price <= 0) return "Preço deve ser um número positivo.";
    if (!categoryId && !newCategoryName.trim())
      return "Selecione ou crie uma categoria.";
    return null;
  }, [name, priceStr, categoryId, newCategoryName]);

  // ============================================
  // Salvar
  // ============================================
  const handleSave = useCallback(async () => {
    const validationError = validate();
    if (validationError) {
      Alert.alert("Erro", validationError);
      return;
    }

    try {
      // 1. Upload da imagem (se selecionou uma nova)
      let imageUrl = existingImageUrl;
      if (localUri) {
        imageUrl = await doUpload();
        if (imageUrl === null && localUri) {
          Alert.alert("Erro", "Falha no upload da imagem. Tente novamente.");
          return;
        }
      }

      const formData: ProductFormData = {
        name: name.trim(),
        category_id: showNewCategory ? null : categoryId,
        new_category_name: showNewCategory ? newCategoryName.trim() : undefined,
        base_price_usd: parseFloat(priceStr.replace(",", ".")),
        image_url: imageUrl,
        in_stock: inStock,
      };

      if (isEditing && params.id) {
        await updateProduct.mutateAsync({ id: params.id, data: formData });
      } else {
        await createProduct.mutateAsync(formData);
      }

      router.back();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erro ao salvar produto";
      Alert.alert("Erro", msg);
    }
  }, [
    validate,
    existingImageUrl,
    localUri,
    name,
    showNewCategory,
    categoryId,
    newCategoryName,
    priceStr,
    inStock,
    isEditing,
    params.id,
    updateProduct,
    createProduct,
    router,
  ]);

  // Upload helper — reimplementa a lógica de upload para obter a URL diretamente
  const doUpload = useCallback(async (): Promise<string | null> => {
    if (!localUri) return null;

    const ext = localUri.split(".").pop()?.toLowerCase() ?? "jpg";
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const contentType =
      ext === "png"
        ? "image/png"
        : ext === "webp"
          ? "image/webp"
          : "image/jpeg";

    if (Platform.OS === "web") {
      const response = await fetch(localUri);
      const blob = await response.blob();
      const { error } = await supabase.storage
        .from("product-images")
        .upload(fileName, blob, { contentType, upsert: true });
      if (error) throw error;
    } else {
      const FileSystem = await import("expo-file-system/legacy");
      const base64 = await FileSystem.readAsStringAsync(localUri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      const binaryStr = atob(base64);
      const bytes = new Uint8Array(binaryStr.length);
      for (let i = 0; i < binaryStr.length; i++) {
        bytes[i] = binaryStr.charCodeAt(i);
      }
      const { error } = await supabase.storage
        .from("product-images")
        .upload(fileName, bytes.buffer, { contentType, upsert: true });
      if (error) throw error;
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("product-images").getPublicUrl(fileName);
    return publicUrl;
  }, [localUri]);

  // ============================================
  // Excluir
  // ============================================
  const handleDelete = useCallback(() => {
    if (!params.id) return;

    Alert.alert(
      "Excluir produto",
      `Tem certeza que deseja excluir "${name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteProduct.mutateAsync(params.id!);
              router.back();
            } catch (err) {
              const msg =
                err instanceof Error ? err.message : "Erro ao excluir produto";
              Alert.alert("Erro", msg);
            }
          },
        },
      ],
    );
  }, [params.id, name, deleteProduct, router]);

  // ============================================
  // Render
  // ============================================
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#f8fafc" }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* ====== Imagem ====== */}
        <Text style={styles.label}>Imagem do Produto</Text>
        <Pressable onPress={pickImage} style={styles.imagePicker}>
          {previewUri ? (
            <Image
              source={{ uri: previewUri }}
              style={styles.imagePreview}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.imagePlaceholder}>
              <FontAwesome name="camera" size={28} color="#94a3b8" />
              <Text style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                Toque para selecionar
              </Text>
            </View>
          )}
        </Pressable>
        {previewUri && (
          <Pressable
            onPress={() => {
              clearImage();
              setExistingImageUrl(null);
            }}
            style={{ alignSelf: "center", marginTop: 4 }}
          >
            <Text style={{ fontSize: 12, color: "#ef4444" }}>
              Remover imagem
            </Text>
          </Pressable>
        )}
        {uploadError && <Text style={styles.errorText}>{uploadError}</Text>}

        {/* ====== Nome ====== */}
        <Text style={styles.label}>Nome</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: Ryzen 7 5800X"
          placeholderTextColor="#94a3b8"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
        />

        {/* ====== Categoria ====== */}
        <Text style={styles.label}>Categoria</Text>
        {!showNewCategory ? (
          <>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 8 }}
              contentContainerStyle={{ gap: 8 }}
            >
              {categories.map((cat) => (
                <Pressable
                  key={cat.id}
                  onPress={() => setCategoryId(cat.id)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 10,
                    backgroundColor:
                      categoryId === cat.id ? "#2563eb" : "#f1f5f9",
                    borderWidth: 1,
                    borderColor: categoryId === cat.id ? "#2563eb" : "#e2e8f0",
                  }}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: categoryId === cat.id ? "#fff" : "#475569",
                    }}
                  >
                    {cat.name}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
            <Pressable onPress={() => setShowNewCategory(true)}>
              <Text
                style={{ fontSize: 13, color: "#2563eb", fontWeight: "600" }}
              >
                + Criar nova categoria
              </Text>
            </Pressable>
          </>
        ) : (
          <>
            <TextInput
              style={styles.input}
              placeholder="Nome da nova categoria"
              placeholderTextColor="#94a3b8"
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              autoCapitalize="words"
            />
            <Pressable
              onPress={() => {
                setShowNewCategory(false);
                setNewCategoryName("");
              }}
            >
              <Text style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>
                ← Voltar para categorias existentes
              </Text>
            </Pressable>
          </>
        )}

        {/* ====== Preço USD ====== */}
        <Text style={[styles.label, { marginTop: 16 }]}>Preço em USD ($)</Text>
        <TextInput
          style={styles.input}
          placeholder="Ex: 199.99"
          placeholderTextColor="#94a3b8"
          value={priceStr}
          onChangeText={setPriceStr}
          keyboardType="decimal-pad"
        />

        {/* ====== Em estoque ====== */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: 16,
            paddingVertical: 12,
            paddingHorizontal: 16,
            backgroundColor: "#fff",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#e2e8f0",
          }}
        >
          <Text style={{ fontSize: 15, fontWeight: "500", color: "#0f172a" }}>
            Em estoque
          </Text>
          <Switch
            value={inStock}
            onValueChange={setInStock}
            trackColor={{ false: "#cbd5e1", true: "#93c5fd" }}
            thumbColor={inStock ? "#2563eb" : "#f1f5f9"}
          />
        </View>

        {/* ====== Botão Salvar ====== */}
        <Pressable
          onPress={handleSave}
          disabled={isSaving}
          style={{
            marginTop: 24,
            backgroundColor: isSaving ? "#93c5fd" : "#2563eb",
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: "center",
            flexDirection: "row",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {isSaving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <FontAwesome name="check" size={16} color="#fff" />
          )}
          <Text style={{ color: "#fff", fontSize: 16, fontWeight: "700" }}>
            {isSaving
              ? "Salvando..."
              : isEditing
                ? "Atualizar Produto"
                : "Criar Produto"}
          </Text>
        </Pressable>

        {/* ====== Botão Excluir (somente edição) ====== */}
        {isEditing && (
          <Pressable
            onPress={handleDelete}
            disabled={deleteProduct.isPending}
            style={{
              marginTop: 12,
              backgroundColor: "#fee2e2",
              borderRadius: 12,
              paddingVertical: 14,
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "center",
              gap: 8,
            }}
          >
            {deleteProduct.isPending ? (
              <ActivityIndicator size="small" color="#b91c1c" />
            ) : (
              <FontAwesome name="trash" size={16} color="#b91c1c" />
            )}
            <Text style={{ color: "#b91c1c", fontSize: 16, fontWeight: "700" }}>
              {deleteProduct.isPending ? "Excluindo..." : "Excluir Produto"}
            </Text>
          </Pressable>
        )}

        {/* Erros de mutação */}
        {(createProduct.error || updateProduct.error) && (
          <Text style={[styles.errorText, { marginTop: 12 }]}>
            {(createProduct.error ?? updateProduct.error)?.message}
          </Text>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ============================================
// Estilos inline
// ============================================
const styles = {
  label: {
    fontSize: 13,
    fontWeight: "600" as const,
    color: "#475569",
    marginBottom: 6,
    marginTop: 16,
  },
  input: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: "#0f172a",
  },
  imagePicker: {
    alignSelf: "center" as const,
    width: 140,
    height: 140,
    borderRadius: 16,
    overflow: "hidden" as const,
    borderWidth: 2,
    borderColor: "#e2e8f0",
    borderStyle: "dashed" as const,
  },
  imagePreview: {
    width: "100%" as const,
    height: "100%" as const,
  },
  imagePlaceholder: {
    flex: 1,
    alignItems: "center" as const,
    justifyContent: "center" as const,
    backgroundColor: "#f8fafc",
  },
  errorText: {
    fontSize: 12,
    color: "#ef4444",
    textAlign: "center" as const,
    marginTop: 4,
  },
};
