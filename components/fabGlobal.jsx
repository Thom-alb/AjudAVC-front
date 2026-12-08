import React, { useMemo, useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import ProfissionaisModal from "./ProfissionaisModal";
import CriarAtividadeModal from "./CriarAtividadeModal";
import createStyles from "../Estilo/fabGlobal";
import { useTheme } from "../contexts/ThemeContext";

export default function FabGlobal({ onEventCreated }) {
  const { isDarkMode, toggleTheme, colors } = useTheme();
  const Estilos = useMemo(() => createStyles(colors), [colors]);

  const [open, setOpen] = useState(false);
  const [createModalVisible, setCreateModalVisible] = useState(false);
  const [professionalsModalVisible, setProfessionalsModalVisible] =
    useState(false);

  const toggleMenu = () => setOpen(!open);

  return (
    <>
      {open && (
        <TouchableOpacity
          style={Estilos.backdrop}
          activeOpacity={1}
          onPress={() => setOpen(false)}
        />
      )}

      <View style={Estilos.fabContainer} pointerEvents="box-none">
        {open && (
          <View style={Estilos.optionsContainer}>
            <TouchableOpacity
              style={Estilos.optionBtn}
              onPress={() => {
                setOpen(false);
                setProfessionalsModalVisible(true);
              }}
            >
              <Text style={Estilos.optionText}>Profissionais</Text>
              <View style={Estilos.optionIconBox}>
                <Ionicons name="medkit-outline" size={20} color={colors.onPrimary} />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={Estilos.optionBtn}
              onPress={() => {
                setOpen(false);
                toggleTheme();
              }}
            >
              <Text style={Estilos.optionText}>
                {isDarkMode ? "Modo Claro" : "Modo Escuro"}
              </Text>
              <View style={Estilos.optionIconBox}>
                <Ionicons
                  name={isDarkMode ? "sunny-outline" : "moon-outline"}
                  size={20}
                  color={colors.onPrimary}
                />
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={Estilos.optionBtn}
              onPress={() => {
                setOpen(false);
                setCreateModalVisible(true);
              }}
            >
              <Text style={Estilos.optionText}>Criar Atividade</Text>
              <View style={Estilos.optionIconBox}>
                <Ionicons name="calendar-outline" size={20} color={colors.onPrimary} />
              </View>
            </TouchableOpacity>
          </View>
        )}

        <TouchableOpacity
          style={[Estilos.mainFab, open && Estilos.mainFabActive]}
          onPress={toggleMenu}
          activeOpacity={0.8}
        >
          <Ionicons name={open ? "close" : "add"} size={32} color={colors.onPrimary} />
        </TouchableOpacity>
      </View>

      <CriarAtividadeModal
        visible={createModalVisible}
        onClose={() => setCreateModalVisible(false)}
        onEventCreated={onEventCreated}
      />

      <ProfissionaisModal
        visible={professionalsModalVisible}
        onClose={() => setProfessionalsModalVisible(false)}
      />
    </>
  );
}   