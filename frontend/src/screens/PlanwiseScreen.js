import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ScrollView, Modal } from "react-native";
import { Feather } from "@expo/vector-icons";
import axios from "axios";

const { width } = Dimensions.get("window");

export default function PlanwiseScreen() {
  const [tab, setTab] = useState("Schemes");
  const [userName] = useState("Amit");
  const [companyName] = useState("Acme Corp");
  const [modalVisible, setModalVisible] = useState(false);
  const [schemesData, setSchemesData] = useState([]);
  const [loadingSchemes, setLoadingSchemes] = useState(false);
  const [errorSchemes, setErrorSchemes] = useState(null);
  const [loansData, setLoansData] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(false);
  const [errorLoans, setErrorLoans] = useState(null);
  const [servicesData] = useState([
    {
      id: 1,
      name: 'Credit Counseling',
      description: 'Personalized advice to improve your credit score and financial health.',
      features: [
        'One-on-one sessions',
        'Actionable improvement plan',
        'Follow-up support',
      ],
      eligibility: 'All registered users',
    },
    {
      id: 2,
      name: 'GST Filing',
      description: 'Fast and secure verification of your financial documents for loan processing.',
      features: [
        'Digital upload',
        'Instant feedback',
        'Secure storage',
      ],
      eligibility: 'Loan applicants',
    },
    {
      id: 3,
      name: 'Financial Planning',
      description: 'Get a custom financial plan to achieve your business and personal goals.',
      features: [
        'Goal-based planning',
        'Expert recommendations',
        'Progress tracking',
      ],
      eligibility: 'All users',
    },
  ]);

  useEffect(() => {
    if (tab === 'Schemes') {
      setLoadingSchemes(true);
      axios.get('https://flask-app-546873713889.asia-south1.run.app/schemes')
        .then(res => {
          setSchemesData(res.data);
          setErrorSchemes(null);
        })
        .catch(err => {
          setErrorSchemes('Failed to load schemes');
          setSchemesData([]);
        })
        .finally(() => setLoadingSchemes(false));
    } else if (tab === 'Loans') {
      setLoadingLoans(true);
      axios.get('https://flask-app-546873713889.asia-south1.run.app/loans')
        .then(res => {
          setLoansData(res.data);
          setErrorLoans(null);
        })
        .catch(err => {
          setErrorLoans('Failed to load loans');
          setLoansData([]);
        })
        .finally(() => setLoadingLoans(false));
    }
  }, [tab]);

  const tabs = ["Schemes", "Loans", "Services"];


  return (
    <View style={styles.bg}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.avatarIconBox}>
            <Feather name="user" size={38} color="#222" />
          </View>
          <View style={{ flex: 1, marginLeft: 14, justifyContent: "center" }}>
            <Text style={styles.greeting}>Hello {userName || "..."},</Text>
            <Text style={styles.companyName}>{companyName}</Text>
          </View>
          <TouchableOpacity style={styles.bellBtn} onPress={() => navigation.replace("Splash")}>
            <Feather name="log-out" size={28} color="#222" />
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

        {/* Cards for each tab */}
        {tab === 'Schemes' && (
          loadingSchemes ? (
            <Text style={{ textAlign: 'center', marginVertical: 20 }}>Loading schemes...</Text>
          ) : errorSchemes ? (
            <Text style={{ color: 'red', textAlign: 'center', marginVertical: 20 }}>{errorSchemes}</Text>
          ) : (
            <View>
              {schemesData.map(scheme => (
                <View key={scheme.id} style={styles.cardBox}>
                  <Text style={styles.cardTitle}>{scheme.name}</Text>
                  <Text style={styles.cardDesc}>{scheme.description}</Text>
                  <Text style={styles.cardLabel}>Benefits:</Text>
                  {scheme.benefits.map((b, i) => (
                    <Text key={i} style={styles.cardBenefit}>- {b}</Text>
                  ))}
                  <Text style={styles.cardLabel}>Eligibility: {scheme.eligibility}</Text>
                  <TouchableOpacity style={styles.applyBtn} onPress={() => {/* handle apply action here */}}>
                    <Text style={styles.applyBtnText}>Apply Now</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )
        )}
        {tab === 'Loans' && (
          loadingLoans ? (
            <Text style={{ textAlign: 'center', marginVertical: 20 }}>Loading loans...</Text>
          ) : errorLoans ? (
            <Text style={{ color: 'red', textAlign: 'center', marginVertical: 20 }}>{errorLoans}</Text>
          ) : (
            <View>
              {loansData.map(loan => (
                <View key={loan.id} style={styles.cardBox}>
                  <Text style={styles.cardTitle}>{loan.loan_type}</Text>
                  <Text style={styles.cardDesc}>Bank: {loan.bank_name}</Text>
                  <Text style={styles.cardLabel}>Amount: Rs {loan.amount}</Text>
                  <Text style={styles.cardLabel}>Interest: {loan.interest}%</Text>
                  <Text style={styles.cardLabel}>Tenure: {loan.tenure} months</Text>
                  <TouchableOpacity style={styles.applyBtn} onPress={() => {/* handle apply action here */}}>
                    <Text style={styles.applyBtnText}>Apply Now</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )
        )}
        {/* Services Tab */}
        {tab === 'Services' && (
          <View>
            {servicesData.map(service => (
              <View key={service.id} style={styles.cardBox}>
                <Text style={styles.cardTitle}>{service.name}</Text>
                <Text style={styles.cardDesc}>{service.description}</Text>
                <Text style={styles.cardLabel}>Features:</Text>
                {service.features.map((f, i) => (
                  <Text key={i} style={styles.cardBenefit}>- {f}</Text>
                ))}
                <Text style={styles.cardLabel}>Eligibility: {service.eligibility}</Text>
                <TouchableOpacity style={styles.applyBtn} onPress={() => {/* handle service action here */}}>
                  <Text style={styles.applyBtnText}>Enroll</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>

    </View>
  );
}

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: "#F7F8FA",
  },
  container: {
    paddingTop: 65,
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
  cardLabel: {
    fontWeight: 'bold',
    color: '#7B6CF6',
    marginTop: 8,
    marginBottom: 2,
  },
  cardBenefit: {
    color: '#333',
    fontSize: 14,
    marginLeft: 8,
  },
  applyBtn: {
    marginTop: 14,
    backgroundColor: 'rgba(0,0,0,0.4)6',
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
