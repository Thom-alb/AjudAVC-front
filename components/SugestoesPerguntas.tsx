
import { useMemo } from "react";
import {
    ScrollView,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import { useTheme } from "@/contexts/ThemeContext";
import CarrosselAnimado from "./CarrosselAnimado";

type Cores = ReturnType<typeof useTheme>["colors"];

type Props = {
    onSelecionar: (pergunta: string) => void;
};

const perguntas = [
    {
        categoria: "Recuperação",
        opcoes: [
            "Como ajudar na recuperação após um AVC?",
            "Quais exercícios podem auxiliar na reabilitação?",
            "Quanto tempo pode levar a recuperação de um AVC?",
        ],
    },
    {
        categoria: "Cuidados diários",
        opcoes: [
            "Quais cuidados devo ter com o paciente diariamente?",
            "Como adaptar a casa para evitar quedas?",
            "Como ajudar na higiene pessoal do paciente?",
        ],
    },
    {
        categoria: "Saúde e bem-estar",
        opcoes: [
            "Quais alimentos são recomendados após um AVC?",
            "Como lidar com as mudanças emocionais após um AVC?",
            "Quais sinais indicam que preciso procurar atendimento médico?",
        ],
    },
    {
        categoria: "Família e organização",
        opcoes: [
            "Como organizar a rotina de cuidados do paciente?",
            "Como dividir as responsabilidades entre familiares?",
            "Como organizar consultas e medicamentos?",
        ],
    },
];

export default function SugestoesPerguntas({
    onSelecionar,
}: Props) {
    const { colors } = useTheme();
    const styles = useMemo(() => createStyles(colors), [colors]);

    return (
        <View style={styles.container}>
            <View style={styles.cabecalho}>
                <Text style={styles.titulo}>
                    Como posso ajudar?
                </Text>
                <Text style={styles.descricao}>
                    Escolha um assunto para começar nossa conversa.
                </Text>
            </View>

            {perguntas.map((grupo, index) => (

                <View key={grupo.categoria} style={styles.grupo}>
                    <Text style={styles.categoria}>
                        {grupo.categoria}
                    </Text>

                    <CarrosselAnimado
                        opcoes={grupo.opcoes}
                        onSelecionar={onSelecionar}
                        cores={colors}
                        inverter={index % 2 !== 0}
                    />
                </View>
            ))}
        </View>
    );
}

const createStyles = (colors: Cores) =>
    StyleSheet.create({
        container: {
            gap: 22,
            paddingVertical: 12,
        },
        cabecalho: {
            gap: 6,
            paddingHorizontal: 16,
        },
        titulo: {
            fontSize: 22,
            fontWeight: "700",
            color: colors.text,
        },
        descricao: {
            fontSize: 14,
            lineHeight: 21,
            color: colors.textSoft,
        },
        grupo: {
            gap: 10,
        },
        categoria: {
            paddingHorizontal: 16,
            fontSize: 13,
            fontWeight: "600",
            color: colors.textSoft,
        },
        carrossel: {
            paddingHorizontal: 16,
            gap: 8,
        },
        chip: {
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            paddingHorizontal: 15,
            paddingVertical: 10,
            borderRadius: 24,
            justifyContent: "center",
        },
        chipPressionado: {
            opacity: 0.65,
            backgroundColor: colors.surfaceAlt,
        },
        chipTexto: {
            color: colors.text,
            fontSize: 13,
            fontWeight: "500",
        },
    });
