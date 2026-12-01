
import { useEffect, useRef } from "react";
import {
  Animated,
  Pressable,
  Text,
  StyleSheet,
  View,
} from "react-native";

type Props = {
  opcoes: string[];
  onSelecionar: (pergunta: string) => void;
  cores: {
    text: string;
    border: string;
    card: string;
    surfaceAlt: string;
  };
  inverter?: boolean;
};

export default function CarrosselAnimado({
  opcoes,
  onSelecionar,
  cores,
  inverter = false,
}: Props) {
  const translateX = useRef(new Animated.Value(0)).current;

  // Duplica os itens para criar movimento contínuo
  const itens = [...opcoes, ...opcoes];

  useEffect(() => {
    const animacao = Animated.loop(
      Animated.timing(translateX, {
        toValue: inverter ? 100 : -100,
        duration: 12000,
        useNativeDriver: true,
      })
    );

    animacao.start();

    return () => animacao.stop();
  }, [translateX, inverter]);

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.linha,
          {
            transform: [{ translateX }],
          },
        ]}
      >
        {itens.map((pergunta, index) => (
          <Pressable
            key={`${pergunta}-${index}`}
            onPress={() => onSelecionar(pergunta)}
            style={({ pressed }) => [
              styles.chip,
              {
                borderColor: cores.border,
                backgroundColor: cores.card,
                opacity: pressed ? 0.65 : 1,
              },
            ]}
          >
            <Text style={[styles.texto, { color: cores.text }]}>
              {pergunta}
            </Text>
          </Pressable>
        ))}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: "hidden",
  },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 16,
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 24,
    justifyContent: "center",
  },
  texto: {
    fontSize: 13,
    fontWeight: "500",
  },
});
