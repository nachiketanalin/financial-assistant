// HomeScreen.js

import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import moment from "moment";
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, FlatList, Dimensions, ActivityIndicator } from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { LineChart } from "react-native-chart-kit";
import { BASE_URL } from "../api";
import CibilGauge from "../components/CibilGauge";
import { useAuth } from "../../AuthContext";

const { width } = Dimensions.get("window");

export default function HomeScreen() {
  const { uid, bid } = useAuth();
  const [userName, setUserName] = useState("Nachiketa");
  const [companyName, setCompanyName] = useState("Company");
  const [loans, setLoans] = useState([]);
  const [hasLoan, setHasLoan] = useState(false);
  const [cibilScore, setCibilScore] = useState(0);
  // const [analytics, setAnalytics] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loanCarouselRef = useRef(null);
  const analyticsCarouselRef = useRef(null);
  const licenseCarouselRef = useRef(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [analyticsIndex, setAnalyticsIndex] = useState(0);
  const [licenseIndex, setLicenseIndex] = useState(0);

  const [marketData, setMarketData] = useState([]);
  // [
  //   { title: "Revenue", value: "25,219.90", accent: "#7B6CF6" },
  //   { title: "Profit", value: "82,000", accent: "#1ecb92" },
  // ];

  const [licenseData, setLicenseData] = useState([]);
  
  
  // [
  //   { id: "LIC001", name: "FSSAI", status: "Active", expiry: "2025-12-31" },
  //   { id: "LIC002", name: "GST", status: "Pending", expiry: "2025-08-10" },
  //   { id: "LIC003", name: "Trade License", status: "Active", expiry: "2026-07-01" },
  // ];

  useEffect(() => {
    if (!uid || !bid) return;

    const fetchAllData = async () => {
      setLoading(true);
      try {
        const [cibilScoreRes, loanRes, licenseRes, revenueRes, profitRes, userRes, profileRes] = await Promise.all([
          axios.get(`${BASE_URL}/${uid}/health_score/${bid}`),
          axios.get(`${BASE_URL}/${uid}/get_loan_list/${bid}`),
          axios.get(`${BASE_URL}/${uid}/get_license_list/${bid}`),
          axios.get(`${BASE_URL}/${uid}/get_turnover/${bid}`),
          axios.get(`${BASE_URL}/${uid}/get_profit/${bid}`),
          axios.get(`${BASE_URL}/${uid}/get_name`),
          axios.get(`${BASE_URL}/${uid}/get_business_details/${bid}`)
        ]);
        
        setCibilScore(cibilScoreRes.data.health_score, 0);
        const loanList = loanRes.data.loans || [];
        setLoans(loanList);
        setHasLoan(loanList.length > 0);
        setLicenseData(licenseRes.data.licenses || []);
        setMarketData(
          [
            { title: "Revenue", value: revenueRes.data.turnover, accent: "#7B6CF6" },
            { title: "Profit", value: profitRes.data.profit, accent: "#1ecb92" }
          ], []);
        setUserName(userRes.data.name || 'User');
        setCompanyName(profileRes.data.business.name || 'Company');
      } catch (err) {
        console.error(err);
        setError('Failed to fetch data.');
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [uid, bid]);

  useEffect(() => {
    axios
      .get(`${BASE_URL}/user-profile`)
      .then((res) => setUserName(res.data.userName))
      .catch(() => setUserName("User"));
  }, []);

  useEffect(() => {
    if (!hasLoan || loans.length < 2) return;
    const interval = setInterval(() => {
      setCarouselIndex((prev) => {
        const next = (prev + 1) % loans.length;
        if (loanCarouselRef.current) {
          loanCarouselRef.current.scrollToIndex({ index: next, animated: true });
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [hasLoan, loans.length]);

  useEffect(() => {
    const interval = setInterval(() => {
      setAnalyticsIndex((prev) => {
        const next = (prev + 1) % marketData.length;
        if (analyticsCarouselRef.current) {
          analyticsCarouselRef.current.scrollToIndex({ index: next, animated: true });
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [marketData]);

  useEffect(() => {
    const interval = setInterval(() => {
      setLicenseIndex((prev) => {
        const next = (prev + 1) % licenseData.length;
        if (licenseCarouselRef.current) {
          licenseCarouselRef.current.scrollToIndex({ index: next, animated: true });
        }
        return next;
      });
    }, 5000);
    return () => clearInterval(interval);
  }, [licenseData]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#7B6CF6" />
        <Text>Loading your dashboard...</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.bg}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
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

        <View style={styles.cardBox}>
          <CibilGauge score={cibilScore} />
        </View>

        {/* ANALYTICS */}
        <Text style={styles.sectionTitle}>Analytics</Text>
        <View style={styles.sectionDivider} />
        <FlatList
          ref={analyticsCarouselRef}
          data={marketData}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          contentContainerStyle={{ paddingHorizontal: 8 }}
          pagingEnabled
          snapToAlignment="center"
          decelerationRate="fast"
          getItemLayout={(data, index) => ({
            length: 220 + 16,
            offset: (220 + 16) * index,
            index,
          })}
          renderItem={({ item }) => (
            <LinearGradient colors={["#7B6CF6", item.accent]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.analyticsCardCarousel}>
              <View style={styles.analyticsCardInner}>
                <Text style={styles.analyticsCardTitle}>{item.title}</Text>
                <Text> </Text>
                <Text style={styles.analyticsCardValue}>Rs {item.value}</Text>
              </View>
            </LinearGradient>
          )}
        />

        {/* LOANS */}
        <Text style={styles.sectionTitle}>Loans</Text>
        <View style={styles.sectionDivider} />
        <FlatList
          ref={loanCarouselRef}
          data={loans}
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          snapToAlignment="center"
          decelerationRate="fast"
          contentContainerStyle={{ paddingHorizontal: 8 }}
          renderItem={({ item }) => (
            <LinearGradient colors={["#7B6CF6", "#1ecb92"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.loanCarouselCard}>
              <View style={styles.loanCarouselCardInner}>
                <Text style={styles.loanCarouselName}>{item.type}</Text>
                {/* <View style={styles.loanCarouselDetailRow}>
                  <Text style={styles.loanCarouselLabel}>ID:</Text>
                  <Text style={styles.loanCarouselValue}>{item.id}</Text>
                </View> */}
                <View style={styles.loanCarouselDetailRow}>
                  <Text style={styles.loanCarouselLabel}>Premium:</Text>
                  <Text style={styles.loanCarouselValue}>{item.premium}</Text>
                </View>
                <View style={styles.loanCarouselDetailRow}>
                  <Text style={styles.loanCarouselLabel}>Amount Left:</Text>
                  <Text style={styles.loanCarouselValue}>{item.outstanding}</Text>
                </View>
                <View style={styles.loanCarouselDetailRow}>
                  <Text style={styles.loanCarouselLabel}>Installments:</Text>
                  <Text style={styles.loanCarouselValue}>{item.tenure}</Text>
                </View>
                <View style={styles.loanCarouselDetailRow}>
                  <Text style={styles.loanCarouselLabel}>Status:</Text>
                  <Text style={styles.loanCarouselValue}>{item.status}</Text>
                </View>
              </View>
            </LinearGradient>
          )}
        />

        {/* LICENSES */}
        <Text style={styles.sectionTitle}>Licenses</Text>
        <View style={styles.sectionDivider} />
        <FlatList
          ref={licenseCarouselRef}
          data={licenseData}
          horizontal
          keyExtractor={(item, index) => item.id?.toString() || index.toString()}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 8 }}
          renderItem={({ item }) => {
            const daysLeft = moment(item.expiry).diff(moment(), "days");
            const isExpiringSoon = daysLeft <= 30;

            return (
              <LinearGradient colors={["#7B6CF6", "#1ecb92"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.licenseCard}>
                <View style={styles.licenseInner}>
                  <Text style={styles.licenseName}>{item.name}</Text>
                  <Text style={styles.licenseStatus}>
                    Status: <Text style={{ fontWeight: "bold", color: item.status === "active" ? "#1ecb92" : "#f39c12" }}>{item.status}</Text>
                  </Text>
                  <Text style={styles.licenseExpiry}>
                    Expiry: <Text style={{ fontWeight: "600" }}>{moment(item.expiry_date).format("DD MMM YYYY")}</Text>
                  </Text>
                  {/* {isExpiringSoon && <Text style={styles.licenseWarning}>⚠️ Expiring Soon</Text>} */}
                </View>
              </LinearGradient>
            );
          }}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  bg: { flex: 1, backgroundColor: "#F7F8FA" },
  container: { paddingTop: 60, paddingHorizontal: 18, paddingBottom: 0 },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 6, marginTop: 8 },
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
  greeting: { color: "#888", fontSize: 15 },
  companyName: { color: "#1ecb92", fontWeight: "bold", fontSize: 14, marginTop: 2, letterSpacing: 0.2 },
  bellBtn: { padding: 8, borderRadius: 16, backgroundColor: "#fff", marginLeft: 8, elevation: 2 },
  cardBox: {
    backgroundColor: "#181818",
    borderRadius: 18,
    padding: 48,
    marginBottom: 12,
    marginTop: 28,
    alignItems: "flex-start",
    minHeight: 220,
    width: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  sectionTitle: { color: "#222", fontWeight: "bold", fontSize: 18, marginTop: 16, marginBottom: 4, marginLeft: 2 },
  sectionDivider: { height: 2, backgroundColor: "#f0f0f0", borderRadius: 2, marginTop: 2, marginBottom: 12, marginHorizontal: 2, width: "100%" },
  loanCarouselCard: {
    borderRadius: 22,
    padding: 2,
    marginRight: 16,
    width: 260,
    shadowColor: "#7B6CF6",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 16,
    elevation: 8,
    marginVertical: 8,
  },
  loanCarouselCardInner: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 20,
    padding: 18,
    flex: 1,
    justifyContent: "center",
    shadowColor: "#fff",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  loanCarouselName: { color: "#7B6CF6", fontWeight: "bold", fontSize: 18, marginBottom: 10 },
  loanCarouselDetailRow: { flexDirection: "row", marginBottom: 6 },
  loanCarouselLabel: { color: "#1ecb92", fontSize: 14, width: 100, fontWeight: "bold" },
  loanCarouselValue: { color: "#222", fontSize: 14, fontWeight: "bold" },
  analyticsCardCarousel: {
    borderRadius: 20,
    padding: 1.5,
    marginRight: 16,
    width: 220,
    marginVertical: 12,
    borderWidth: 1.5,
    borderColor: "black",
    backgroundColor: "transparent",
  },
  analyticsCardInner: {
    backgroundColor: "rgba(255, 255, 255, 0.85)",
    borderRadius: 18,
    padding: 16,
    flex: 1,
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
  analyticsCardTitle: { fontSize: 16, fontWeight: "bold", color: "#7B6CF6", marginBottom: 4 },
  analyticsCardValue: { fontSize: 20, fontWeight: "bold", color: "#222" },
  licenseCard: {
    borderRadius: 22,
    padding: 2,
    marginRight: 14,
    width: 200,
    shadowColor: "#7B6CF6",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
    elevation: 7,
    marginVertical: 10,
  },
  licenseInner: {
    backgroundColor: "rgba(255,255,255,0.92)",
    borderRadius: 18,
    padding: 16,
    minHeight: 160,
    justifyContent: "center",
  },
  licenseName: { fontSize: 17, fontWeight: "bold", color: "#7B6CF6", marginBottom: 6 },
  licenseStatus: { fontSize: 13, color: "#333" },
  licenseExpiry: { fontSize: 13, color: "#444", marginTop: 3 },
  licenseWarning: { fontSize: 13, color: "#e74c3c", fontWeight: "bold", marginTop: 6 },
});