import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, Switch, ScrollView, ActivityIndicator } from 'react-native';
import { LineChart, PieChart, StackedBarChart } from 'react-native-chart-kit';
import { useAuth } from '../../AuthContext';
import { BASE_URL } from "../api";
import axios from 'axios';

const { width } = Dimensions.get('window');

// A simple dropdown component


export default function AnalyticsScreen() {
  const { uid, bid } = useAuth();
  // const [lineChartData, setLineChartData] = useState(null);
  const [stackedBarData, setStackedBarData] = useState(null);
  const [pieChartData, setPieChartData] = useState([]);
  const [expensePieChartData, setExpensePieChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPastYear, setShowPastYear] = useState(true);

  // --- Line Chart Data Setup (Quarterly) ---
  const lineChartLabels = ["Q1", "Q2", "Q3", "Q4"];
  const actualData = [33000, 41000, 38000];
  const forecastData = [45000];
  const pastYearData = [29000, 35000, 32000, 38000];

  const lineChartData = {
    labels: lineChartLabels,
    datasets: [
      ...(showPastYear ? [{ data: pastYearData, color: () => '#ff6384', strokeWidth: 2, strokeDashArray: [] }] : []),
      {
        data: [...actualData.slice(0, actualData.length - 1), actualData[actualData.length - 1], ...forecastData],
        color: () => '#fdd835',
        strokeWidth: 2,
        strokeDashArray: [5, 5],
      },
      { data: actualData, color: () => '#7B6CF6', strokeWidth: 3 },
    ],
    legend: [...(showPastYear ? ['Past Year'] : []), 'Forecast', 'YTD'],
    legend: [...(showPastYear ? ['Past Year'] : []), 'Forecast', 'YTD'],
  };
  
  // --- Bar Chart Data ---
  // const stackedBarData = {
  //     labels: ["Q1", "Q2", "Q3", "Q4"],
  //     legend: ["Revenue", "Expense"],
  //     data: [
  //       [33000, 20000],
  //       [41000, 25000],
  //       [38000, 22000],
  //       [45000, 28000] // Using forecasted revenue for Q4
  //     ],
  //     barColors: ["#7B6CF6", "#ff6384"]
  //   };

    const pieColors = [
      '#7B6CF6', '#ff6384', '#fdd835', '#4BC0C0', '#36A2EB',
      '#FFCE56', '#8E24AA', '#009688', '#FF7043', '#26A69A',
      '#BA68C8', '#81C784', '#D4E157', '#7986CB', '#4DD0E1',
      '#FF8A65', '#A1887F', '#90CAF9', '#E57373', '#AED581',
    ];

  // --- Pie Chart Data Setup ---
  // const pieChartData = [
  //   { name: 'Online Sales', population: 45, color: '#7B6CF6', legendFontColor: '#000', legendFontSize: 14 },
  //   { name: 'In-Store', population: 30, color: '#ff6384', legendFontColor: '#000', legendFontSize: 14 },
  //   { name: 'Wholesale', population: 15, color: '#fdd835', legendFontColor: '#000', legendFontSize: 14 },
  //   { name: 'Affiliates', population: 10, color: '#4BC0C0', legendFontColor: '#000', legendFontSize: 14 },
  // ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
  
        const [lineRes, barRes, pieRes] = await Promise.all([
          axios.get(`${BASE_URL}/${uid}/demand_forecast/${bid}`),
          axios.get(`${BASE_URL}/${uid}/get_revenue_forecast/${bid}`),
          axios.get(`${BASE_URL}/${uid}/get_pie_chart/${bid}`)
        ]);

        const quarter = barRes.data.quarter || []
        const data = barRes.data.amt_list || [[]]
        const barData = {
          labels: quarter,
          legend: ["Revenue", "Expense"],
          data: data,
          barColors: ["#7B6CF6", "#ff6384"]
        }

        setStackedBarData(barData);
        
        const pieRaw = pieRes.data.revenue_fraction_by_category || {};
  
        // Convert pie data dynamically
        const pieFormatted = Object.entries(pieRaw).map(([key, val], i) => ({
          name: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          population: parseFloat((val * 100).toFixed(2)),
          color: pieColors[i % pieColors.length],
          legendFontColor: '#000',
          legendFontSize: 14,
        }));

        setPieChartData(pieFormatted);
        
        const expPieRaw = pieRes.data.expense_fraction_by_category || {}

        const expPieFormatted = Object.entries(expPieRaw).map(([key, val], i) => ({
          name: key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
          population: parseFloat((val * 100).toFixed(2)),
          color: pieColors[i % pieColors.length],
          legendFontColor: '#000',
          legendFontSize: 14,
        }));

        setExpensePieChartData(expPieFormatted);

      } catch (err) {
        console.error('Failed to fetch analytics data:', err);
      } finally {
        setLoading(false);
      }
    };
  
    fetchData();
  }, [uid, bid]);  

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#7B6CF6" />
        <Text>Loading analytics...</Text>
      </View>
    );
  }

  return (
    <View style={styles.bg}>
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        
        {/* Business Dropdown */}
        <Text style={styles.sectionTitle}>Analytics & Forecasting</Text>
        <Text> </Text>
        
        {/* Line Chart Section */}
        <Text style={styles.sectionTitle}>Revenue</Text>
        <View style={styles.chartBox}>
          <View style={styles.chartToggleContainer}>
            <Text style={styles.chartToggleLabel}>Show Past Year</Text>
            <Switch
              trackColor={{ false: "#767577", true: "#C6C0F9" }}
              thumbColor={showPastYear ? "#7B6CF6" : "#f4f3f4"}
              onValueChange={() => setShowPastYear(!showPastYear)}
              value={showPastYear}
            />
          </View>
          <LineChart
            data={lineChartData}
            width={width - 60}
            height={220}
            chartConfig={lineChartConfig}
            bezier
            style={styles.chart}
            withDots={false}
            withShadow={false}
            withInnerLines={false}
            withOuterLines={false}
            fromZero={true}
          />
        </View>

        


        {/* Pie Chart Section */}
        <Text style={styles.sectionTitle}>Revenue Division</Text>
        <View style={styles.chartBox}>
          <PieChart
            data={pieChartData}
            width={width - 64}
            height={220}
            chartConfig={pieChartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            center={[10, 0]}
            absolute
          />
        </View>

        <Text style={styles.sectionTitle}>Expense Division</Text>
        <View style={styles.chartBox}>
          <PieChart
            data={expensePieChartData}
            width={width - 64}
            height={220}
            chartConfig={pieChartConfig}
            accessor={"population"}
            backgroundColor={"transparent"}
            paddingLeft={"15"}
            center={[10, 0]}
            absolute
          />
        </View>


        {/* Bar Chart Section */}
        <Text style={styles.sectionTitle}>Cashflow</Text>
        <View style={styles.chartBox}>
          <StackedBarChart
            data={stackedBarData}
            width={width-60}
            height={220}
            chartConfig={barChartConfig}
            withHorizontalLabels={true}
            showLegend={true}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const lineChartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(123, 108, 246, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, // Changed to black
  style: {
    borderRadius: 16,
  },
  propsForDots: { r: '0' },
};

// const barChartConfig = {
//   backgroundGradientFrom: '#fff',
//   backgroundGradientTo: '#fff',
//   decimalPlaces: 0,
//   color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
//   labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, // Changed to black
//   style: {
//     borderRadius: 16,
//   },
//   propsForLabels: {
//     fontSize: 0,
//     fill: "transparent", // hide bar values
//   },
// };

const barChartConfig = {
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
  labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`, // Changed to black
  style: {
    borderRadius: 16,
  },
  propsForLabels: {
    fontSize: 0,
    fill: "transparent", // hide bar values
  },
};

const pieChartConfig = {
  color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
};

const styles = StyleSheet.create({
  bg: {
    flex: 1,
    backgroundColor: '#F7F8FA',
  },
  scrollContainer: {
    paddingHorizontal: 18,
    paddingVertical: 80,
  },
  pickerContainer: {
    marginBottom: 20,
    width: '100%',
  },
  pickerHeader: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  pickerHeaderText: {
    fontSize: 16,
    fontWeight: '600',
  },
  pickerHeaderIcon: {
    fontSize: 16,
  },
  pickerOptions: {
    backgroundColor: '#fff',
    borderRadius: 12,
    marginTop: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 3,
  },
  pickerOption: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    marginTop: 10,
    
  },
  chartBox: {
    backgroundColor: '#fff',
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
    width: '100%',
    marginBottom: 20,
  },
  chartToggleContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  chartToggleLabel: {
    color: '#888',
    fontSize: 14,
    marginRight: 10,
  },
  chart: {
    borderRadius: 16,
  },
});
