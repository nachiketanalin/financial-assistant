import React, { useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView, Modal } from "react-native";
import { Feather } from "@expo/vector-icons";

const { width } = Dimensions.get("window");

export default function PlanwiseScreen() {
  const [tab, setTab] = useState("Schemes");
  const [userName] = useState("User");
  const [companyName] = useState("Acme Corp");
  const [modalVisible, setModalVisible] = useState(false);

  const tabs = ["Schemes", "Loans", "Services"];

  return (
    <View style={styles.bg}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.avatarIconBox}>
            <Feather name="user" size={38} color="#7B6CF6" />
          </View>
          <View style={{ flex: 1, marginLeft: 14, justifyContent: "center" }}>
            <Text style={styles.greeting}>Hello {userName || "..."},</Text>
            <Text style={styles.companyName}>{companyName}</Text>
          </View>
          <TouchableOpacity style={styles.bellBtn}>
            <Text style={{ fontSize: 20 }}>🔔</Text>
          </TouchableOpacity>
        </View>

        {/* Toggle Tabs */}
        <View style={styles.toggleRow}>
          {tabs.map((item) => (
            <TouchableOpacity key={item} style={[styles.toggleBtn, tab === item && styles.toggleActive]} onPress={() => setTab(item)}>
              <Text style={[styles.toggleText, tab === item && styles.toggleTextActive]}>{item}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Dummy Cards */}
        <View style={styles.cardBox}>
          <Text style={styles.cardTitle}>{tab} Options</Text>
          <Text style={styles.cardDesc}>Explore your {tab.toLowerCase()} benefits and details here.</Text>
          <View style={styles.cardBtns}>
            <TouchableOpacity style={styles.cardBtnPrimary}>
              <Text style={styles.cardBtnPrimaryText}>Request Service</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cardBtnSecondary} onPress={() => setModalVisible(true)}>
              <Text style={styles.cardBtnSecondaryText}>Know More</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Modal Popup */}
      <Modal visible={modalVisible} transparent={true} animationType="fade" onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Details about {tab}</Text>
            <Text style={styles.modalText}>This is some dummy information about your {tab.toLowerCase()}. You can add more detailed data here later.</Text>
            <TouchableOpacity style={styles.closeModalBtn} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeModalText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: "#F7F8FA",
  },
  container: {
    paddingTop: 32,
    paddingHorizontal: 18,
    paddingBottom: 0,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    marginTop: 8,
  },
  avatarIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#f3f3fa",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#7B6CF6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  greeting: {
    color: "#888",
    fontSize: 15,
  },
  companyName: {
    color: "#1ecb92",
    fontWeight: "bold",
    fontSize: 14,
    marginTop: 2,
    letterSpacing: 0.2,
  },
  bellBtn: {
    padding: 8,
    borderRadius: 16,
    backgroundColor: "#fff",
    marginLeft: 8,
    elevation: 2,
  },
  toggleRow: {
    flexDirection: "row",
    backgroundColor: "#F0F0F0",
    borderRadius: 16,
    marginBottom: 18,
    alignSelf: "center",
    width: 280,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    height: 44,
    borderRadius: 16,
  },
  toggleActive: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  toggleText: {
    color: "#888",
    fontWeight: "bold",
    fontSize: 15,
  },
  toggleTextActive: {
    color: "#222",
  },
  cardBox: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#222",
    marginBottom: 8,
  },
  cardDesc: {
    color: "#888",
    fontSize: 14,
    marginBottom: 16,
  },
  cardBtns: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  cardBtnPrimary: {
    backgroundColor: "#000", // changed to black
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  cardBtnPrimaryText: {
    color: "#fff",
    fontWeight: "bold",
  },
  cardBtnSecondary: {
    backgroundColor: "#f3f3fa",
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  cardBtnSecondaryText: {
    color: "#7B6CF6",
    fontWeight: "bold",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 24,
    width: width * 0.8,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
    color: "#333",
  },
  modalText: {
    fontSize: 14,
    color: "#666",
    marginBottom: 20,
  },
  closeModalBtn: {
    alignSelf: "flex-end",
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: "#7B6CF6",
    borderRadius: 8,
  },
  closeModalText: {
    color: "#fff",
    fontWeight: "bold",
  },
});
