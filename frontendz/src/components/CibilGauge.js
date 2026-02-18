import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, G, Line } from 'react-native-svg';

const { width } = Dimensions.get('window');
const size = width * 0.7;
const center = size / 2;
const radius = size * 0.28;
const startAngle = -Math.PI; // -180deg
const endAngle = -0.3; // End before 0 to avoid SVG artifact

function polarToCartesian(cx, cy, r, angle) {
  return {
    x: cx + r * Math.cos(angle),
    y: cy + r * Math.sin(angle),
  };
}

function describeArc(cx, cy, r, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, r, endAngle);
  const end = polarToCartesian(cx, cy, r, startAngle);
  const largeArcFlag = endAngle - startAngle <= Math.PI ? '0' : '1';
  return [
    'M', start.x, start.y,
    'A', r, r, 0, largeArcFlag, 0, end.x, end.y,
  ].join(' ');
}

export default function CibilGauge({ score = 300 }) {
  // Clamp score between 300 and 900
  const minScore = 300;
  const maxScore = 900;
  const clamped = Math.max(minScore, Math.min(score, maxScore));
  // Map score to angle (-180deg to -0.3rad)
  const angle = startAngle + ((clamped - minScore) / (maxScore - minScore)) * (endAngle - startAngle);

  // Gauge segments (red, orange, yellow, green)
  const segments = [
    { color: '#e14c4c', from: startAngle, to: -Math.PI * 0.6, cap: 'round' },
    { color: '#e1a84c', from: -Math.PI * 0.6, to: -Math.PI * 0.3, cap: 'round' },
    { color: '#e1d44c', from: -Math.PI * 0.3, to: -Math.PI * 0.05, cap: 'round' },
    { color: '#7ed957', from: -Math.PI * 0.05, to: endAngle, cap: 'round' },
  ];

  // Needle
  const needleLength = radius * 0.95;
  const needle = polarToCartesian(center, center, needleLength, angle);

  return (
    <View style={styles.box}>
      <Svg width={size} height={size / 1.8}>
        <G>
          {/* Background arc to mask any overlap */}
          <Path
            d={describeArc(center, center, radius, startAngle, endAngle)}
            stroke="#181818"
            strokeWidth={18}
            fill="none"
            strokeLinecap="butt"
          />
          {segments.map((seg, i) => (
            <Path
              key={i}
              d={describeArc(center, center, radius, seg.from, seg.to)}
              stroke={seg.color}
              strokeWidth={18}
              fill="none"
              strokeLinecap={seg.cap || 'round'}
            />
          ))}
          {/* Needle */}
          <Line
            x1={center}
            y1={center}
            x2={needle.x}
            y2={needle.y}
            stroke="#fff"
            strokeWidth={5}
            strokeLinecap="round"
          />
          {/* Needle base */}
          <Circle
            cx={center}
            cy={center}
            r={14}
            fill="#fff"
            stroke="#222"
            strokeWidth={3}
          />
        </G>
      </Svg>
      <Text style={styles.scoreLabel}>CIBIL Score</Text>
      <Text style={styles.scoreValue}>{clamped}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: '#181818', // Ensure this matches the gauge background arc
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    margin: 0,
    width: size,
    alignSelf: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.10,
    shadowRadius: 6,
    borderWidth: 0,
    outlineWidth: 0,
  },
  scoreLabel: {
    color: '#bbb',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 2,
    textAlign: 'center',
  },
  scoreValue: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 0,
    textAlign: 'center',
  },
}); 