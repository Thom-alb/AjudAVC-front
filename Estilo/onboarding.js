import { StyleSheet } from "react-native";

// Fábrica de estilos do Onboarding: recebe a paleta ativa do ThemeContext.
const createStyles = (colors) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    // --- Cabeçalho e ação de pular ---
    header: {
      paddingHorizontal: 20,
      paddingTop: 16,
      paddingBottom: 8,
      flexDirection: "row",
      justifyContent: "flex-end",
      alignItems: "center",
    },
    skipButton: {
      paddingVertical: 6,
      paddingHorizontal: 10,
    },
    skipText: {
      color: colors.muted,
      fontSize: 15,
      fontWeight: "600",
    },
    // --- Conteúdo de cada slide ---
    slide: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingHorizontal: 24,
    },
    card: {
      width: "100%",
      minHeight: 280,
      height: 300,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 24,
      paddingVertical: 32,
      paddingHorizontal: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    badgeCircle: {
      width: 104,
      height: 104,
      borderRadius: 52,
      backgroundColor: colors.primarySurface,
      borderWidth: 1,
      borderColor: colors.border,
      justifyContent: "center",
      alignItems: "center",
      marginBottom: 24,
    },
    badgeText: {
      color: colors.primary,
      fontSize: 28,
      fontWeight: "bold",
    },
    title: {
      fontSize: 22,
      fontWeight: "600",
      color: colors.text,
      textAlign: "center",
      marginBottom: 12,
    },
    description: {
      color: colors.textSoft,
      fontSize: 15,
      lineHeight: 22,
      textAlign: "center",
    },
    // --- Rodapé, indicadores e botão principal ---
    footer: {
      paddingHorizontal: 24,
      paddingTop: 12,
      paddingBottom: 32,
      gap: 20,
    },
    dots: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      gap: 8,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.border,
    },
    activeDot: {
      width: 22,
      backgroundColor: colors.primary,
    },
    buttonPrimary: {
      backgroundColor: colors.primary,
      height: 48,
      borderRadius: 24,
      justifyContent: "center",
      alignItems: "center",
    },
    buttonText: {
      color: colors.onPrimary,
      fontSize: 18,
      fontWeight: "bold",
    },
  });
};

export default createStyles;