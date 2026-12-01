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
import { useRouter, useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import createStyles from "../../Estilo/index";
import { useTheme } from "../../contexts/ThemeContext";
import api from "../../src/service/api";

const ONBOARDING_KEY = "ajudavc_onboarding_seen";
const REMEMBER_DATA_KEY = "ajudavc_remember_data";
const FORCE_ONBOARDING_DEV = false;

const WEB_CLIENT_ID =
  "818045939260-fim8itj3ajsogffhlmpejkbvatsrc2b0.apps.googleusercontent.com";

export default function WelcomeScreen() {
  const router = useRouter();
  const { fromOnboarding } = useLocalSearchParams();
  const { colors } = useTheme();
  const Estilos = useMemo(() => createStyles(colors), [colors]);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let active = true;

    const routeByGroup = async (token) => {
      api.defaults.headers.common.Authorization = `Bearer ${token}`;
      try {
        const res = await api.get("/groups/me");
        if (res.data?.id) {
          await AsyncStorage.setItem("activeGroupId", String(res.data.id));
          if (active) router.replace("/(tabs)/group");
          return true;
        }
      } catch (err) {
        if (err.response?.status === 404) {
          await AsyncStorage.removeItem("activeGroupId");
          if (active) router.replace("/groupRole");
          return true;
        }
        if (err.response?.status === 401) {
          return false; // Token expirou -> tentar renovar
        }
      }
      return false;
    };

    const renewSession = async () => {
      const raw = await SecureStore.getItemAsync(REMEMBER_DATA_KEY);
      if (!raw) return null;

      const saved = JSON.parse(raw);

      if (saved.provider === "LOCAL" && saved.email && saved.password) {
        const res = await api.post("/auth/login", {
          email: saved.email,
          password: saved.password,
        });
        return res.data?.token || null;
      }

      if (saved.provider === "GOOGLE") {
        const { GoogleSignin } = await import(
          "@react-native-google-signin/google-signin"
        );
        GoogleSignin.configure({
          webClientId: WEB_CLIENT_ID,
          offlineAccess: false,
        });

        const silentUser = await GoogleSignin.signInSilently();
        const idToken = silentUser?.data?.idToken || silentUser?.idToken;
        if (!idToken) return null;

        const res = await api.post("/auth/google", { idToken });
        return res.data?.token || null;
      }

      return null;
    };

    const bootstrap = async () => {
      try {
        // 1. Verifica Onboarding
        const seen = await SecureStore.getItemAsync(ONBOARDING_KEY);
        if (!active) return;

        if (
          (FORCE_ONBOARDING_DEV && fromOnboarding !== "true") ||
          (seen !== "true" && fromOnboarding !== "true")
        ) {
          router.replace("/onboarding");
          return;
        }

        // 2. Verifica "Lembrar Login"
        const [token, rememberMe] = await Promise.all([
          AsyncStorage.getItem("authToken"),
          AsyncStorage.getItem("rememberMe"),
        ]);

        if (rememberMe === "true") {
          // Tenta usar o JWT atual se ainda estiver dentro das 2h
          if (token) {
            const ok = await routeByGroup(token);
            if (ok) return;
          }

          // Se expirou (401), renova silenciosamente e redireciona
          const freshToken = await renewSession();
          if (freshToken) {
            await AsyncStorage.setItem("authToken", freshToken);
            const ok = await routeByGroup(freshToken);
            if (ok) return;
          }
        }
      } catch (error) {
        console.log("[Bootstrap] Falha ao restaurar sessão:", error?.message);
      }

      if (active) {
        setInitializing(false);
      }
    };

    bootstrap();

    return () => {
      active = false;
    };
  }, [router, fromOnboarding]);

  const handleExitApp = () => {
    if (Platform.OS === "android") {
      BackHandler.exitApp();
    } else {
      console.log("Botão sair clicado");
    }
  };

  if (initializing) {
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
      <View style={Estilos.logoCard}>
        <Image
          source={require("../../assets/images/logo.png")}
          style={Estilos.logo}
          resizeMode="contain"
        />
      </View>

      <View style={Estilos.buttonContainer}>
        <TouchableOpacity
          style={Estilos.primaryButton}
          activeOpacity={0.8}
          onPress={() => router.push("/login")}
        >
          <Text style={Estilos.primaryButtonText}>Entrar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={Estilos.primaryButton}
          activeOpacity={0.8}
          onPress={() => router.push("/register")}
        >
          <Text style={Estilos.primaryButtonText}>Registrar</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={Estilos.helpButton}
          onPress={() => router.push("/ajudaStart")}
        >
          <Text style={Estilos.helpButtonText}>Ajuda</Text>
        </TouchableOpacity>
      </View>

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

      <TouchableOpacity style={Estilos.exitButton} onPress={handleExitApp}>
        <Text style={Estilos.exitButtonText}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}