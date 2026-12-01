export default function AtividadeModal(modalVisible, setModalVisible) {
    
      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        <View
          style={[Estilos.modalOverlay, { backgroundColor: colors.overlay }]}
        >
          <View
            style={[Estilos.modalContent, { backgroundColor: colors.card }]}
          >
            <View style={Estilos.modalHeader}>
              <Text style={[Estilos.modalTitle, { color: colors.text }]}>
                Criar Atividade
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={colors.muted} />
              </TouchableOpacity>
            </View>

            <Text style={[Estilos.label, { color: colors.text }]}>
              Título da Atividade
            </Text>
            <TextInput
              style={[
                Estilos.input,
                {
                  backgroundColor: colors.input,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Ex: Fisioterapia / Medicação"
              placeholderTextColor={colors.placeholder}
              value={title}
              onChangeText={setTitle}
            />

            <Text style={[Estilos.label, { color: colors.text }]}>
              Descrição / Local
            </Text>
            <TextInput
              style={[
                Estilos.input,
                {
                  backgroundColor: colors.input,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Ex: Trazer exames e acompanhante"
              placeholderTextColor={colors.placeholder}
              value={description}
              onChangeText={setDescription}
            />

            <View style={Estilos.pickerRow}>
              <View style={{ flex: 1 }}>
                <Text style={[Estilos.label, { color: colors.text }]}>
                  Data
                </Text>
                <TouchableOpacity
                  style={[
                    Estilos.pickerButton,
                    {
                      backgroundColor: colors.input,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Ionicons
                    name="calendar-outline"
                    size={18}
                    color={colors.primary}
                  />
                  <Text
                    style={[Estilos.pickerButtonText, { color: colors.text }]}
                  >
                    {eventDate.toLocaleDateString("pt-BR")}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={[Estilos.label, { color: colors.text }]}>
                  Horário
                </Text>
                <TouchableOpacity
                  style={[
                    Estilos.pickerButton,
                    {
                      backgroundColor: colors.input,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Ionicons
                    name="time-outline"
                    size={18}
                    color={colors.primary}
                  />
                  <Text
                    style={[Estilos.pickerButtonText, { color: colors.text }]}
                  >
                    {eventDate.toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {showDatePicker && (
              <DateTimePicker
                value={eventDate}
                mode="date"
                display="default"
                minimumDate={new Date()}
                onChange={onChangeDate}
              />
            )}

            {showTimePicker && (
              <DateTimePicker
                value={eventDate}
                mode="time"
                display="default"
                is24Hour={true}
                onChange={onChangeTime}
              />
            )}

            <Text style={[Estilos.label, { color: colors.text }]}>
              Categoria
            </Text>
            <TextInput
              style={[
                Estilos.input,
                {
                  backgroundColor: colors.input,
                  color: colors.text,
                  borderColor: colors.border,
                },
              ]}
              placeholder="Ex: TERAPIA, MEDICAÇÃO, CONSULTA"
              placeholderTextColor={colors.placeholder}
              value={eventCategory}
              onChangeText={setEventCategory}
              autoCapitalize="words"
              maxLength={60}
            />

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 12,
                marginBottom: 8,
              }}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <Text
                  style={[
                    Estilos.label,
                    { color: colors.text, marginBottom: 3 },
                  ]}
                >
                  Responsável pela atividade
                </Text>
                <Text style={{ color: colors.muted, fontSize: 12 }}>
                  {assignToCreator
                    ? "Atribuir a mim agora"
                    : "Criar como atividade voluntária"}
                </Text>
              </View>
              <Switch
                value={assignToCreator}
                onValueChange={setAssignToCreator}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={isDarkMode ? "#FFFFFF" : colors.onPrimary}
              />
            </View>

            <View style={Estilos.modalActions}>
              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={Estilos.cancelBtn}
              >
                <Text style={Estilos.cancelBtnText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={handleCreateEvent}
                style={Estilos.saveBtn}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={colors.onPrimary} size="small" />
                ) : (
                  <Text style={Estilos.saveBtnText}>Salvar</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
}