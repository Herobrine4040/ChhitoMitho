import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';

const STATUS_STAGES = [
  { id: 'Pending', label: 'Order Placed', desc: 'Waiting for shop to accept' },
  { id: 'Accepted', label: 'Accepted', desc: 'Shop has accepted the order' },
  { id: 'Preparing', label: 'Preparing Food', desc: 'Your food is being prepared' },
  { id: 'Out for Delivery', label: 'Out for Delivery', desc: 'Food is on the way' },
  { id: 'Delivered', label: 'Delivered', desc: 'Enjoy your meal!' },
];

export default function OrderStatusScreen({ route }) {
  const { orderId } = route.params || { orderId: 'UNKNOWN' };
  
  // Real app: This would subscribe to Supabase realtime updates
  const [currentStatusId, setCurrentStatusId] = useState('Pending');

  useEffect(() => {
    // Mocking real-time updates for demonstration
    let timerId;
    const advanceStatus = (currentIndex) => {
      if (currentIndex < STATUS_STAGES.length - 1) {
        timerId = setTimeout(() => {
          setCurrentStatusId(STATUS_STAGES[currentIndex + 1].id);
          advanceStatus(currentIndex + 1);
        }, 5000); // advance every 5 seconds
      }
    };
    
    advanceStatus(0);
    return () => clearTimeout(timerId);
  }, []);

  const getCurrentIndex = () => {
    return STATUS_STAGES.findIndex(s => s.id === currentStatusId);
  };

  const currentIndex = getCurrentIndex();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Track Order</Text>
        <Text style={styles.orderId}>#{orderId}</Text>
      </View>

      <View style={styles.timelineContainer}>
        {STATUS_STAGES.map((stage, index) => {
          const isCompleted = index <= currentIndex;
          const isCurrent = index === currentIndex;
          const isLast = index === STATUS_STAGES.length - 1;

          return (
            <View key={stage.id} style={styles.stageRow}>
              {/* Timeline Graphic */}
              <View style={styles.timelineGraphic}>
                <View style={[
                  styles.circle,
                  isCompleted ? styles.circleCompleted : styles.circlePending,
                  isCurrent && styles.circleCurrent
                ]} />
                {!isLast && (
                  <View style={[
                    styles.line,
                    isCompleted && index < currentIndex ? styles.lineCompleted : styles.linePending
                  ]} />
                )}
              </View>

              {/* Timeline Text */}
              <View style={styles.stageTextContainer}>
                <Text style={[
                  styles.stageLabel,
                  isCompleted ? styles.stageLabelCompleted : styles.stageLabelPending
                ]}>
                  {stage.label}
                </Text>
                <Text style={styles.stageDesc}>{stage.desc}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    padding: 16,
  },
  header: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  orderId: {
    fontSize: 16,
    color: '#6B7280',
    marginTop: 4,
  },
  timelineContainer: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  stageRow: {
    flexDirection: 'row',
  },
  timelineGraphic: {
    alignItems: 'center',
    width: 30,
    marginRight: 16,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 3,
    borderColor: '#E5E7EB',
    backgroundColor: '#fff',
    zIndex: 1,
  },
  circleCompleted: {
    borderColor: '#FF5722',
    backgroundColor: '#FF5722',
  },
  circleCurrent: {
    backgroundColor: '#fff',
    borderColor: '#FF5722',
  },
  circlePending: {
    backgroundColor: '#fff',
  },
  line: {
    width: 2,
    flex: 1,
    minHeight: 40,
    backgroundColor: '#E5E7EB',
    marginTop: -5,
    marginBottom: -5,
    zIndex: 0,
  },
  lineCompleted: {
    backgroundColor: '#FF5722',
  },
  linePending: {
    backgroundColor: '#E5E7EB',
  },
  stageTextContainer: {
    flex: 1,
    paddingBottom: 40, // spacing between items
  },
  stageLabel: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  stageLabelCompleted: {
    color: '#1F2937',
  },
  stageLabelPending: {
    color: '#9CA3AF',
  },
  stageDesc: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
});
