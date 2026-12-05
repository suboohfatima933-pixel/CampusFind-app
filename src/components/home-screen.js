
import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  StyleSheet,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const reports = [
  {
    id: '1',
    name: 'Student ID Card',
    category: 'ID Card',
    location: 'Library',
    date: 'Dec 04, 2026',
    type: 'Lost',
    description: 'Blue university student ID card.',
    status: 'Open',
    isOwner: true,
  },
  {
    id: '2',
    name: 'Black Wallet',
    category: 'Wallet',
    location: 'Cafeteria',
    date: 'Dec 03, 2026',
    type: 'Found',
    description: 'Black leather wallet found near the cafeteria.',
    status: 'Open',
    isOwner: false,
  },
  {
    id: '3',
    name: 'Car Keys',
    category: 'Keys',
    location: 'Main Gate',
    date: 'Dec 02, 2026',
    type: 'Lost',
    description: 'A set of car keys with a small keychain.',
    status: 'Open',
    isOwner: true,
  },
  {
    id: '4',
    name: 'Samsung Phone',
    category: 'Phone',
    location: 'Classrooms',
    date: 'Dec 01, 2026',
    type: 'Found',
    description: 'Samsung phone found in a classroom.',
    status: 'Open',
    isOwner: false,
  },
  {
    id: '5',
    name: 'Black Backpack',
    category: 'Bag',
    location: 'Library',
    date: 'Nov 30, 2026',
    type: 'Lost',
    description: 'Black backpack containing notebooks.',
    status: 'Returned',
    isOwner: true,
  },
];

const categories = ['All', 'ID Card', 'Wallet', 'Keys', 'Phone', 'Bag', 'Other'];
const locations = ['All', 'Library', 'Cafeteria', 'Main Gate', 'Classrooms'];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  const filteredReports = useMemo(() => {
    return reports.filter((report) => {
      const matchesSearch =
        report.name.toLowerCase().includes(search.toLowerCase()) ||
        report.description.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' ||
        report.category === selectedCategory;

      const matchesLocation =
        selectedLocation === 'All' ||
        report.location === selectedLocation;

      const matchesType =
        selectedType === 'All' ||
        report.type === selectedType;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesType
      );
    });
  }, [search, selectedCategory, selectedLocation, selectedType]);

  const openReportDetails = (item) => {
    router.push({
      pathname: '/report-details',
      params: {
        name: item.name,
        category: item.category,
        location: item.location,
        date: item.date,
        type: item.type,
        description: item.description,
        status: item.status,
        isOwner: String(item.isOwner),
      },
    });
  };

  const renderReport = ({ item }) => (
    <TouchableOpacity
      style={styles.reportCard}
      activeOpacity={0.8}
      onPress={() => openReportDetails(item)}
    >
      <View style={styles.cardTop}>
        <View style={styles.itemIcon}>
          <Text style={styles.itemIconText}>
            {item.category === 'ID Card'
              ? 'ID'
              : item.category === 'Wallet'
                ? 'W'
                : item.category === 'Keys'
                  ? 'K'
                  : item.category === 'Phone'
                    ? 'P'
                    : 'B'}
          </Text>
        </View>

        <View style={styles.cardInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemCategory}>{item.category}</Text>
        </View>

        <View
          style={[
            styles.typeBadge,
            item.type === 'Lost' ? styles.lostBadge : styles.foundBadge,
          ]}
        >
          <Text
            style={[
              styles.typeText,
              item.type === 'Lost' ? styles.lostText : styles.foundText,
            ]}
          >
            {item.type}
          </Text>
        </View>
      </View>

      <Text style={styles.description}>{item.description}</Text>

      <View style={styles.cardFooter}>
        <Text style={styles.metaText}>Location: {item.location}</Text>
        <Text style={styles.metaText}>{item.date}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderChips = (items, selected, onSelect) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipList}
    >
      {items.map((item) => (
        <TouchableOpacity
          key={item}
          style={[
            styles.chip,
            selected === item && styles.activeChip,
          ]}
          onPress={() => onSelect(item)}
        >
          <Text
            style={[
              styles.chipText,
              selected === item && styles.activeChipText,
            ]}
          >
            {item}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Welcome to</Text>
          <Text style={styles.headerTitle}>CampusFind</Text>
          <Text style={styles.headerSubtitle}>
            Find what matters on campus.
          </Text>
        </View>

        <View style={styles.headerLogo}>
          <Text style={styles.headerLogoText}>CF</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search lost or found items..."
          placeholderTextColor="#94A3B8"
          value={search}
          onChangeText={setSearch}
        />
      </View>

      <View style={styles.typeFilter}>
        {['All', 'Lost', 'Found'].map((type) => (
          <TouchableOpacity
            key={type}
            style={[
              styles.typeFilterButton,
              selectedType === type && styles.activeTypeFilter,
            ]}
            onPress={() => setSelectedType(type)}
          >
            <Text
              style={[
                styles.typeFilterText,
                selectedType === type && styles.activeTypeFilterText,
              ]}
            >
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView
        style={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
        </View>

        {renderChips(
          categories,
          selectedCategory,
          setSelectedCategory
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Campus Locations</Text>
        </View>

        {renderChips(
          locations,
          selectedLocation,
          setSelectedLocation
        )}

        <View style={styles.reportHeading}>
          <Text style={styles.sectionTitle}>Recent Reports</Text>
          <Text style={styles.reportCount}>
            {filteredReports.length} items
          </Text>
        </View>

        <FlatList
          data={filteredReports}
          renderItem={renderReport}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>No reports found</Text>
              <Text style={styles.emptyText}>
                No reports match your search or selected filters.
              </Text>
            </View>
          }
        />

        <View style={styles.bottomSpace} />
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.addButton,
          { bottom: 83 + insets.bottom },
        ]}
        onPress={() => router.push('/report-form')}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      <View
        style={[
          styles.bottomNavigation,
          {
            height: 68 + insets.bottom,
            paddingBottom: Math.max(insets.bottom, 5),
          },
        ]}
      >
        <TouchableOpacity style={styles.navItem}>
          <Text style={styles.navIconActive}>⌂</Text>
          <Text style={styles.navTextActive}>Home</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            Alert.alert('My Reports', 'My Reports screen will be connected next.')
          }
        >
          <Text style={styles.navIcon}>▤</Text>
          <Text style={styles.navText}>My Reports</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.navItem}
          onPress={() =>
            Alert.alert('Claim Requests', 'Claim Requests screen will be connected next.')
          }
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
    paddingHorizontal: 24,
    paddingTop: 55,
    paddingBottom: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  welcomeText: {
    color: '#BFDBFE',
    fontSize: 14,
  },
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 3,
  },
  headerSubtitle: {
    color: '#DBEAFE',
    fontSize: 12,
    marginTop: 5,
  },
  headerLogo: {
    width: 52,
    height: 52,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerLogoText: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  searchContainer: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: 18,
    height: 52,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    elevation: 2,
  },
  searchIcon: {
    fontSize: 25,
    color: '#64748B',
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: '#172554',
  },
  typeFilter: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 17,
    gap: 10,
  },
  typeFilterButton: {
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeTypeFilter: {
    backgroundColor: '#1E3A8A',
    borderColor: '#1E3A8A',
  },
  typeFilterText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },
  activeTypeFilterText: {
    color: '#FFFFFF',
  },
  content: {
    flex: 1,
    marginTop: 20,
  },
  sectionHeader: {
    marginHorizontal: 20,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172554',
  },
  chipList: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 9,
  },
  chip: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  activeChip: {
    backgroundColor: '#DBEAFE',
    borderColor: '#1E3A8A',
  },
  chipText: {
    fontSize: 12,
    color: '#475569',
    fontWeight: '600',
  },
  activeChipText: {
    color: '#1E3A8A',
  },
  reportHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 13,
  },
  reportCount: {
    fontSize: 12,
    color: '#64748B',
  },
  reportCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 13,
    borderRadius: 15,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardTop: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  itemIcon: {
    width: 45,
    height: 45,
    borderRadius: 12,
    backgroundColor: '#DBEAFE',
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemIconText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#1E3A8A',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
  },
  itemName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#172554',
  },
  itemCategory: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 4,
  },
  typeBadge: {
    paddingHorizontal: 11,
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
  description: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 19,
    marginTop: 14,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    marginTop: 13,
    paddingTop: 11,
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 6,
  },
  metaText: {
    fontSize: 10,
    color: '#64748B',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172554',
  },
  emptyText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 7,
  },
  bottomSpace: {
    height: 85,
  },
  addButton: {
    position: 'absolute',
    bottom: 83,
    right: 23,
    width: 57,
    height: 57,
    borderRadius: 30,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '400',
    marginTop: -3,
  },
  bottomNavigation: {
    height: 68,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingBottom: 5,
  },
  navItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navIcon: {
    fontSize: 22,
    color: '#94A3B8',
  },
  navIconActive: {
    fontSize: 23,
    color: '#1E3A8A',
  },
  navText: {
    fontSize: 10,
    color: '#94A3B8',
    marginTop: 3,
  },
  navTextActive: {
    fontSize: 10,
    color: '#1E3A8A',
    fontWeight: '700',
    marginTop: 3,
  },
});
