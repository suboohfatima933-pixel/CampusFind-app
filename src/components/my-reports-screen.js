
import React from 'react';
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
import { useReports } from '../context/reports-context';

export default function MyReportsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const {
    reports: allReports,
    markReturned,
    deleteReport,
  } = useReports();

  const reports = allReports.filter((report) => report.isOwner);

  const handleDelete = (id, name) => {
    Alert.alert(
      'Delete Report',
      `Are you sure you want to delete "${name}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteReport(id),
        },
      ]
    );
  };

  const openReportDetails = (report) => {
    router.push({
      pathname: '/report-details',
      params: {
        name: report.name,
        category: report.category,
        location: report.location,
        date: report.date,
        type: report.type,
        description: report.description,
        status: report.status,
        isOwner: 'true',
      },
    });
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <Text style={styles.headerTitle}>My Reports</Text>
        <Text style={styles.headerSubtitle}>
          Manage the items you have reported
        </Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{reports.length}</Text>
            <Text style={styles.summaryLabel}>Total Reports</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>
              {reports.filter((report) => report.status === 'Open').length}
            </Text>
            <Text style={styles.summaryLabel}>Open</Text>
          </View>

          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>
              {reports.filter((report) => report.status === 'Returned').length}
            </Text>
            <Text style={styles.summaryLabel}>Returned</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Your Reports</Text>

        {reports.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No Reports Yet</Text>
            <Text style={styles.emptyText}>
              The reports you submit will appear here.
            </Text>
          </View>
        ) : (
          reports.map((report) => (
            <View key={report.id} style={styles.reportCard}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => openReportDetails(report)}
              >
                <View style={styles.cardTopRow}>
                  <View style={styles.itemIcon}>
                    <Text style={styles.itemIconText}>
                      {report.category === 'ID Card'
                        ? 'ID'
                        : report.category === 'Wallet'
                          ? 'W'
                          : report.category === 'Keys'
                            ? 'K'
                            : report.category === 'Phone'
                              ? 'P'
                              : 'B'}
                    </Text>
                  </View>

                  <View style={styles.badges}>
                    <View
                      style={[
                        styles.typeBadge,
                        report.type === 'Lost'
                          ? styles.lostBadge
                          : styles.foundBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.typeText,
                          report.type === 'Lost'
                            ? styles.lostText
                            : styles.foundText,
                        ]}
                      >
                        {report.type}
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.statusBadge,
                        report.status === 'Returned'
                          ? styles.returnedBadge
                          : styles.openBadge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.statusText,
                          report.status === 'Returned'
                            ? styles.returnedText
                            : styles.openText,
                        ]}
                      >
                        {report.status}
                      </Text>
                    </View>
                  </View>
                </View>

                <Text style={styles.itemName}>{report.name}</Text>
                <Text style={styles.itemDescription}>
                  {report.description}
                </Text>

                <View style={styles.detailsRow}>
                  <Text style={styles.detailText}>{report.category}</Text>
                  <Text style={styles.detailText}>{report.location}</Text>
                  <Text style={styles.detailText}>{report.date}</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.divider} />

              <View style={styles.actionRow}>
                {report.status === 'Open' ? (
                  <TouchableOpacity
                    style={styles.returnButton}
                    onPress={() => markReturned(report.id)}
                    activeOpacity={0.85}
                  >
                    <Text style={styles.returnButtonText}>
                      Mark Returned
                    </Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.completedLabel}>
                    <Text style={styles.completedText}>
                      Item Returned
                    </Text>
                  </View>
                )}

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDelete(report.id, report.name)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.deleteButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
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

        <View style={styles.navItem}>
          <Text style={[styles.navIcon, styles.activeNavIcon]}>▤</Text>
          <Text style={[styles.navText, styles.activeNavText]}>
            My Reports
          </Text>
        </View>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() => router.push('/claims')}
        >
          <Text style={styles.navIcon}>♧</Text>
          <Text style={styles.navText}>Claims</Text>
        </TouchableOpacity>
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
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 25,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    paddingVertical: 17,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  summaryNumber: {
    color: '#1E3A8A',
    fontSize: 23,
    fontWeight: '800',
  },
  summaryLabel: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 5,
  },
  sectionTitle: {
    color: '#172554',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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
  badges: {
    alignItems: 'flex-end',
    gap: 7,
  },
  typeBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  lostBadge: {
    backgroundColor: '#FEE2E2',
  },
  foundBadge: {
    backgroundColor: '#DCFCE7',
  },
  typeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  lostText: {
    color: '#B91C1C',
  },
  foundText: {
    color: '#15803D',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  openBadge: {
    backgroundColor: '#DBEAFE',
  },
  returnedBadge: {
    backgroundColor: '#DCFCE7',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '700',
  },
  openText: {
    color: '#1E40AF',
  },
  returnedText: {
    color: '#15803D',
  },
  itemName: {
    color: '#172554',
    fontSize: 17,
    fontWeight: '800',
    marginTop: 14,
  },
  itemDescription: {
    color: '#64748B',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 5,
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12,
  },
  detailText: {
    color: '#64748B',
    fontSize: 10,
  },
  divider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginVertical: 15,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  returnButton: {
    flex: 1,
    backgroundColor: '#1E3A8A',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  returnButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  completedLabel: {
    flex: 1,
    paddingVertical: 12,
  },
  completedText: {
    color: '#15803D',
    fontSize: 12,
    fontWeight: '700',
  },
  deleteButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 10,
    backgroundColor: '#FEE2E2',
  },
  deleteButtonText: {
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
