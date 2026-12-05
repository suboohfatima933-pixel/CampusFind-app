
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const initialRequests = [
  {
    id: '1',
    itemName: 'Blue Water Bottle',
    claimant: 'Ali Ahmed',
    date: 'Dec 04, 2026',
    description:
      'I lost my blue water bottle near the library. It has a small sticker on the side.',
  },
  {
    id: '2',
    itemName: 'Blue Water Bottle',
    claimant: 'Sara Khan',
    date: 'Dec 04, 2026',
    description:
      'This is my bottle. It has my initials written on the bottom.',
  },
];

export default function ClaimsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [requests, setRequests] = useState(initialRequests);

  const handleRequest = (id, action, claimant) => {
    Alert.alert(
      `${action} Claim`,
      `Are you sure you want to ${action.toLowerCase()} ${claimant}'s claim?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: action,
          style: action === 'Reject' ? 'destructive' : 'default',
          onPress: () => {
            setRequests((current) =>
              current.filter((request) => request.id !== id)
            );
            Alert.alert(
              'Request Updated',
              `The claim has been ${action.toLowerCase()}ed.`
            );
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      {
        text: 'Cancel',
        style: 'cancel',
      },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => router.replace('/'),
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <Text style={styles.headerTitle}>Claim Requests</Text>
        <Text style={styles.headerSubtitle}>
          Review requests for your found items
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.summaryCard}>
          <Text style={styles.summaryNumber}>{requests.length}</Text>
          <Text style={styles.summaryLabel}>Pending Requests</Text>
        </View>

        <Text style={styles.sectionTitle}>Received Requests</Text>

        {requests.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Pending Requests</Text>
            <Text style={styles.emptyText}>
              New claim requests for your found items will appear here.
            </Text>
          </View>
        ) : (
          requests.map((request) => (
            <View key={request.id} style={styles.requestCard}>
              <View style={styles.itemHeader}>
                <View style={styles.itemIcon}>
                  <Text style={styles.itemIconText}>F</Text>
                </View>

                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{request.itemName}</Text>
                  <Text style={styles.itemLabel}>Found Item</Text>
                </View>

                <View style={styles.pendingBadge}>
                  <Text style={styles.pendingText}>Pending</Text>
                </View>
              </View>

              <View style={styles.divider} />

              <Text style={styles.detailLabel}>Claimant</Text>
              <Text style={styles.claimantName}>{request.claimant}</Text>

              <Text style={styles.detailLabel}>Claim Description</Text>
              <Text style={styles.description}>
                {request.description}
              </Text>

              <Text style={styles.dateText}>{request.date}</Text>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  style={styles.approveButton}
                  onPress={() =>
                    handleRequest(
                      request.id,
                      'Approve',
                      request.claimant
                    )
                  }
                  activeOpacity={0.85}
                >
                  <Text style={styles.approveButtonText}>Approve</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.rejectButton}
                  onPress={() =>
                    handleRequest(
                      request.id,
                      'Reject',
                      request.claimant
                    )
                  }
                  activeOpacity={0.85}
                >
                  <Text style={styles.rejectButtonText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.85}
        >
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </TouchableOpacity>
      </ScrollView>

      <View
        style={[
          styles.bottomNav,
          { paddingBottom: Math.max(insets.bottom, 5) },
        ]}
      >
        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.replace('/home')}
        >
          <Text style={styles.navIcon}>⌂</Text>
          <Text style={styles.navText}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/my-reports')}
        >
          <Text style={styles.navIcon}>▤</Text>
          <Text style={styles.navText}>My Reports</Text>
        </TouchableOpacity>

        <View style={styles.navItem}>
          <Text style={[styles.navIcon, styles.activeNavIcon]}>♧</Text>
          <Text style={[styles.navText, styles.activeNavText]}>
            Claims
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    backgroundColor: '#1E3A8A',
    paddingBottom: 27,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 25,
    fontWeight: '800',
  },
  headerSubtitle: {
    color: '#DBEAFE',
    fontSize: 13,
    marginTop: 6,
  },
  scrollContent: {
    padding: 18,
    paddingBottom: 25,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingVertical: 17,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 25,
  },
  summaryNumber: {
    color: '#1E3A8A',
    fontSize: 25,
    fontWeight: '800',
  },
  summaryLabel: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 5,
  },
  sectionTitle: {
    color: '#172554',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemIconText: {
    color: '#1E3A8A',
    fontSize: 17,
    fontWeight: '800',
  },
  itemInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    color: '#172554',
    fontSize: 15,
    fontWeight: '800',
  },
  itemLabel: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 4,
  },
  pendingBadge: {
    backgroundColor: '#FEF3C7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  pendingText: {
    color: '#92400E',
    fontSize: 10,
    fontWeight: '700',
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 15,
  },
  detailLabel: {
    color: '#64748B',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 10,
  },
  claimantName: {
    color: '#172554',
    fontSize: 14,
    fontWeight: '700',
    marginTop: 5,
  },
  description: {
    color: '#475569',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  dateText: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 12,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  approveButton: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  approveButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  rejectButton: {
    flex: 1,
    backgroundColor: '#FEE2E2',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  rejectButtonText: {
    color: '#B91C1C',
    fontSize: 12,
    fontWeight: '700',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyTitle: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '800',
  },
  emptyText: {
    color: '#64748B',
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
    lineHeight: 18,
  },
  logoutButton: {
    backgroundColor: '#FEE2E2',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 15,
  },
  logoutButtonText: {
    color: '#B91C1C',
    fontSize: 13,
    fontWeight: '800',
  },
  bottomNav: {
    minHeight: 65,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: {
    color: '#94A3B8',
    fontSize: 22,
  },
  activeNavIcon: {
    color: '#1E3A8A',
  },
  navText: {
    color: '#94A3B8',
    fontSize: 10,
    marginTop: 3,
  },
  activeNavText: {
    color: '#1E3A8A',
    fontWeight: '800',
  },
});
