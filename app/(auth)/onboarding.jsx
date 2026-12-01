import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as SecureStore from "expo-secure-store";
import { useRouter } from "expo-router";
import createStyles from "../../Estilo/onboarding";
import { useTheme } from "../../contexts/ThemeContext";
import { Ionicons } from "@expo/vector-icons";

const ONBOARDING_KEY = "ajudavc_onboarding_seen";

const SLIDES = [
  {
    id: "1",
    badge: <Ionicons name="people" size={50} />,
    title: "Rede de apoio em ordem",
    description:
      "Reúna familiares e cuidadores em um grupo para dividir responsabilidades sem sobrecarregar ninguém.",
  },
  {
    id: "2",
    badge: <Ionicons name="calendar" size={50} />,
    title: "Rotina e cuidados claros",
    description:
      "Acompanhe medicamentos, horários e tarefas diárias do paciente em um só lugar.",
  },
  {
    id: "3",
    badge: <Ionicons name="bar-chart" size={50} />,
    title: "Evolução pós-AVC",
    description:
      "Registre o progresso e mantenha informações essenciais sempre acessíveis para o cuidado contínuo.",
  },
  {
    id: "4",
    badge: <Ionicons name="checkmark" size={50} />,
    title: "Pronto para começar",
    description:
      "Entre na sua conta ou crie um grupo de apoio para iniciar o acompanhamento.",
  },
];

export default function Onboarding() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const listRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const isLastSlide = currentIndex === SLIDES.length - 1;

  const finishOnboarding = async () => {
    try {
      await SecureStore.setItemAsync(ONBOARDING_KEY, "true");
    } catch (error) {
      console.error("Erro ao salvar estado do onboarding:", error);
    }
    router.replace("/");
  };

  const handleNext = () => {
    if (!isLastSlide) {
      const nextIndex = currentIndex + 1;
      listRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      });
      setCurrentIndex(nextIndex);
    } else {
      finishOnboarding();
    }
  };

  const handleMomentumScrollEnd = (event) => {
    const offsetX = event.nativeEvent.contentOffset.x;
    const nextIndex = Math.round(offsetX / width);
    setCurrentIndex(nextIndex);
  };

  const renderItem = ({ item }) => (
    <View style={[styles.slide, { width }]}>
      <View style={styles.card}>
        <View style={styles.badgeCircle}>
          <Text style={styles.badgeText}>{item.badge}</Text>
        </View>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        {!isLastSlide ? (
          <TouchableOpacity
            style={styles.skipButton}
            onPress={finishOnboarding}
            hitSlop={12}
          >
            <Text style={styles.skipText}>Pular</Text>
          </TouchableOpacity>
        ) : (
          <View />
        )}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        bounces={false}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((slide, index) => (
            <View
              key={slide.id}
              style={[styles.dot, index === currentIndex && styles.activeDot]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.buttonPrimary}
          activeOpacity={0.8}
          onPress={handleNext}
        >
          <Text style={styles.buttonText}>
            {isLastSlide ? "Começar" : "Próximo"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}