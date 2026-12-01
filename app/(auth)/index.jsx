import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  BackHandler,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import * as SecureStore from "expo-secure-store";
import createStyles from "../../Estilo/index";
import { useTheme } from "../../contexts/ThemeContext";

const ONBOARDING_KEY = "ajudavc_onboarding_seen";

export default function WelcomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const Estilos = useMemo(() => createStyles(colors), [colors]);
  const [checkingOnboarding, setCheckingOnboarding] = useState(true);

  useEffect(() => {
    let active = true;

    const checkFirstAccess = async () => {
      try {
        
        const seen = await SecureStore.getItemAsync(ONBOARDING_KEY);
        if (!active) return;

        if (seen !== "true") {
          router.replace("/onboarding");
          return;
        }
      } catch (error) {
        console.error("Erro ao verificar onboarding:", error);
      }

      if (active) {
        setCheckingOnboarding(false);
      }
    };

    checkFirstAccess();

    return () => {
      active = false;
    };
  }, [router]);

  // Função para fechar/sair da aplicação no Android
  const handleExitApp = () => {
    if (Platform.OS === "android") {
      BackHandler.exitApp();
    } else {
      console.log("Botão sair clicado");
    }
  };

  if (checkingOnboarding) {
    return (
      <View
        style={[
          Estilos.container,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={Estilos.container}>
      {/* Container da Logo - Adicionado subida extra ../.. */}
      <View style={Estilos.logoCard}>
        <Image
          source={require("../../assets/images/logo.png")}
          style={Estilos.logo}
          resizeMode="contain"
        />
      </View>

      {/* Seção de Botões Principais */}
      <View style={Estilos.buttonContainer}>
        {/* Botão Entrar */}
        <TouchableOpacity
          style={Estilos.primaryButton}
          activeOpacity={0.8}
          onPress={() => router.push("/login")}
        >
          <Text style={Estilos.primaryButtonText}>Entrar</Text>
        </TouchableOpacity>

        {/* Botão Registrar */}
        <TouchableOpacity
          style={Estilos.primaryButton}
          activeOpacity={0.8}
          onPress={() => router.push("/register")}
        >
          <Text style={Estilos.primaryButtonText}>Registrar</Text>
        </TouchableOpacity>

        {/* Botão Ajuda - Ajustado para /ajudaStart */}
        <TouchableOpacity
          style={Estilos.helpButton}
          onPress={() => router.push("/ajudaStart")}
        >
          <Text style={Estilos.helpButtonText}>Ajuda</Text>
        </TouchableOpacity>
      </View>

      {/* Rodapé de Informações */}
      <View style={Estilos.infoSection}>
        <Text style={Estilos.infoTitle}>Saiba mais:</Text>
        <View style={Estilos.linksRow}>
          <TouchableOpacity onPress={() => router.push("/info-avc")}>
            <Text style={Estilos.linkText}>AVC</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push("/info-ajudavc")}>
            <Text style={Estilos.linkText}>AjudAVC</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Botão Sair */}
      <TouchableOpacity style={Estilos.exitButton} onPress={handleExitApp}>
        <Text style={Estilos.exitButtonText}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}