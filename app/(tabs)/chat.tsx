import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import Markdown from "react-native-markdown-display";
import { fetch } from "expo/fetch";
import * as Crypto from "expo-crypto";
import { useTheme } from "@/contexts/ThemeContext";
import { API_URL } from "@/src/service/api";
import SugestoesPerguntas from "@/components/SugestoesPerguntas";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";   
import { SafeAreaView } from "react-native-safe-area-context";

type Mensagem = {
  id: string;
  tipo: "user" | "assistant";
  texto: string;
  erro?: boolean;
};

type Status = "idle" | "thinking" | "writing";
type Cores = ReturnType<typeof useTheme>["colors"];

export default function Chat() {
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const markdownStyles = useMemo(() => createMarkdownStyles(colors), [colors]);

  const [prompt, setPrompt] = useState("");
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [conversationId] = useState(() => Crypto.randomUUID());

  const lista = useRef<FlatList<Mensagem>>(null);
  const acompanharFim = useRef(true);
  const requisicao = useRef<AbortController | null>(null);

  useEffect(() => () => requisicao.current?.abort(), []);

  async function enviarPrompt() {
    const pergunta = prompt.trim();
    if (!pergunta || requisicao.current) return;

    const controller = new AbortController();
    requisicao.current = controller;
    acompanharFim.current = true;

    const idPergunta = Crypto.randomUUID();
    const idResposta = Crypto.randomUUID();

    setMensagens((anteriores) => [
      ...anteriores,
      { id: idPergunta, tipo: "user", texto: pergunta },
    ]);
    setPrompt("");
    setStatus("thinking");
    lista.current?.scrollToEnd({ animated: false });

    let texto = "";

    try {
      const apiUrl = API_URL;
      if (!apiUrl) throw new Error("Configure EXPO_PUBLIC_API_URL no .env.");

      const params = new URLSearchParams({ prompt: pergunta, conversationId });
      const token = await AsyncStorage.getItem("authToken");

      const response = await fetch(`${apiUrl}/ai?${params.toString()}`, {
        signal: controller.signal,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error(`A API retornou HTTP ${response.status}.`);
      if (!response.body) throw new Error("A API não enviou um corpo de resposta.");

      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();

      try {
        while (true) {
          const { value, done } = await reader.read();
          if (done || controller.signal.aborted) break;
          if (!value) continue;

          const primeiroTrecho = texto.length === 0;
          texto += value;

          if (primeiroTrecho) {
            setMensagens((anteriores) => [
              ...anteriores,
              { id: idResposta, tipo: "assistant", texto: value },
            ]);
            setStatus("writing");
          } else {
            setMensagens((anteriores) =>
              anteriores.map((mensagem) =>
                mensagem.id === idResposta
                  ? { ...mensagem, texto: mensagem.texto + value }
                  : mensagem,
              ),
            );
          }
        }
      } finally {
        reader.releaseLock();
      }

      if (!texto.trim() && !controller.signal.aborted) {
        throw new Error("A API retornou uma resposta vazia.");
      }
    } catch (error) {
      if (controller.signal.aborted) return;

      console.error("Erro no chat:", error);
      const mensagemErro: Mensagem = {
        id: Crypto.randomUUID(),
        tipo: "assistant",
        texto: texto.trim()
          ? "A resposta foi interrompida. Você pode enviar a pergunta novamente."
          : "Não foi possível gerar a resposta. Tente novamente.",
        erro: true,
      };

      setMensagens((anteriores) => [
        ...(texto.trim() ? anteriores : anteriores.filter((item) => item.id !== idResposta)),
        mensagemErro,
      ]);
    } finally {
      requisicao.current = null;
      if (!controller.signal.aborted) setStatus("idle");
    }
  }

  const ocupado = status !== "idle";
  const desabilitado = ocupado || !prompt.trim();

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView
        style={styles.layout}
        behavior="padding"
      >
        <FlatList
          ref={lista}
          style={styles.layout}
          data={mensagens}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.historico}

          ListEmptyComponent={
            <SugestoesPerguntas
              onSelecionar={(pergunta) => { setPrompt(pergunta); enviarPrompt() }}
            />
          }
          keyboardShouldPersistTaps="handled"
          onScroll={({ nativeEvent }) => {
            const { contentSize, contentOffset, layoutMeasurement } = nativeEvent;
            acompanharFim.current =
              contentSize.height - contentOffset.y - layoutMeasurement.height < 80;
          }}
          scrollEventThrottle={16}
          onContentSizeChange={() => {
            if (acompanharFim.current) lista.current?.scrollToEnd({ animated: false });
          }}
          renderItem={({ item }) => (
            <View
              style={[
                styles.mensagem,
                item.tipo === "user" ? styles.usuario : styles.assistente,
                item.erro && styles.erro,
              ]}
            >
              {item.erro ? (
                <Text style={styles.textoErro}>{item.texto}</Text>
              ) : item.tipo === "user" ? (
                <Text style={styles.textoUsuario} selectable>{item.texto}</Text>
              ) : (
                <Markdown style={markdownStyles}>{item.texto}</Markdown>
              )}
            </View>
          )}
        />

        <View style={styles.compositor}>
          {ocupado && (
            <View style={styles.status} accessibilityLiveRegion="polite">
              <ActivityIndicator size="small" color={colors.primary} />
              <Text style={styles.textoStatus}>
                {status === "thinking" ? "Pensando..." : "Gerando resposta..."}
              </Text>
            </View>
          )}
          <View style={styles.linha}>
            <TextInput
              style={styles.input}
              value={prompt}
              onChangeText={setPrompt}
              placeholder="Pergunte alguma coisa..."
              placeholderTextColor={colors.placeholder}
              accessibilityLabel="Digite sua pergunta"
              multiline
              submitBehavior="newline"
              textAlignVertical="top"
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Enviar pergunta"
              accessibilityState={{ disabled: desabilitado }}
              disabled={desabilitado}
              onPress={enviarPrompt}
              style={({ pressed }) => [
                styles.botao,
                (pressed || desabilitado) && styles.botaoAtenuado,
              ]}
            >
              <Ionicons name="chevron-up" size={24} color={colors.onPrimary} />
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const createStyles = (colors: Cores) =>
  StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: colors.background },
    layout: { flex: 1 },
    historico: { padding: 16, gap: 12 },
    mensagem: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 16 },
    usuario: { alignSelf: "flex-end", maxWidth: "85%", backgroundColor: colors.primary },
    assistente: {
      alignSelf: "stretch",
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    erro: { backgroundColor: colors.dangerSurface, borderColor: colors.dangerBorder },
    textoErro: { color: colors.dangerText, fontSize: 15, lineHeight: 22 },
    textoUsuario: { color: colors.onPrimary, fontSize: 15, lineHeight: 23 },
    compositor: {
      padding: 12,
      gap: 8,
      backgroundColor: colors.surface,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    status: { flexDirection: "row", alignItems: "center", gap: 8 },
    textoStatus: { color: colors.textSoft, fontSize: 13 },
    linha: { flexDirection: "row", alignItems: "flex-end", gap: 8 },
    input: {
      flex: 1,
      minHeight: 48,
      maxHeight: 128,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.border,
      paddingHorizontal: 14,
      paddingVertical: 12,
      backgroundColor: colors.input,
      color: colors.text,
      fontSize: 16,
    },
    botao: {
      width: 48,
      height: 48,
      borderRadius: 14,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    botaoAtenuado: { opacity: 0.45 },
    icone: { color: colors.onPrimary, fontSize: 24, fontWeight: "700" },
  });

const createMarkdownStyles = (colors: Cores) =>
  StyleSheet.create({
    body: { color: colors.text, fontSize: 15, lineHeight: 23 },
    link: { color: colors.tint },
    fence: { color: colors.text, backgroundColor: colors.surfaceAlt, borderColor: colors.border },
    code_block: { color: colors.text, backgroundColor: colors.surfaceAlt, borderColor: colors.border },
    code_inline: { color: colors.text, backgroundColor: colors.surfaceAlt, borderColor: colors.border },
    blockquote: { backgroundColor: colors.surfaceAlt, borderColor: colors.border },
    table: { borderColor: colors.border },
    tr: { borderColor: colors.border },
    hr: { backgroundColor: colors.border },
  });
