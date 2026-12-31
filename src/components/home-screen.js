
import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  FlatList,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useReports } from '../context/reports-context';
import BottomNav from './bottom-nav';
import options from '../data/options.json';
import { getCategoryIcon, parseReportDate } from '../utils/item-helpers';

const categories = ['All', ...options.categories];
const locations = ['All', ...options.locations];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { reports, isLoading, error, refreshReports } = useReports();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  const hasActiveFilters = Boolean(
    search.trim() ||
      selectedCategory !== 'All' ||
      selectedLocation !== 'All' ||
      selectedType !== 'All'
  );

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedLocation('All');
    setSelectedType('All');
  };

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase();

    return reports
      .filter((report) => {
        const matchesSearch =
          !query ||
          report.name.toLowerCase().includes(query) ||
          report.description.toLowerCase().includes(query) ||
          report.category.toLowerCase().includes(query) ||
          report.location.toLowerCase().includes(query);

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
      })
      .sort((a, b) => {
        const timeA = a.createdAt
          ? new Date(a.createdAt).getTime()
          : parseReportDate(a.reportDate || a.date);
        const timeB = b.createdAt
          ? new Date(b.createdAt).getTime()
          : parseReportDate(b.reportDate || b.date);
        return timeB - timeA;
      });
  }, [reports, search, selectedCategory, selectedLocation, selectedType]);

  const openReportDetails = (item) => {
    router.push({
      pathname: '/report-details',
      params: {
        id: item.id,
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
            {getCategoryIcon(item.category)}
          </Text>
        </View>

        <View style={styles.cardInfo}>
          <Text style={styles.itemName}>{item.name}</Text>
          <Text style={styles.itemCategory}>{item.category}</Text>
        </View>

        <View style={styles.badgeStack}>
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

          <View
            style={[
              styles.statusBadge,
              item.status === 'Returned'
                ? styles.returnedBadge
                : styles.openBadge,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                item.status === 'Returned'
                  ? styles.returnedText
                  : styles.openText,
              ]}
            >
              {item.status}
            </Text>
          </View>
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
      <View style={[styles.header, { paddingTop: insets.top + 18 }]}>
        <View style={styles.headerTextContainer}>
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
          returnKeyType="search"
        />
        {search ? (
          <TouchableOpacity
            style={styles.clearSearchButton}
            onPress={() => setSearch('')}
            accessibilityLabel="Clear search"
          >
            <Text style={styles.clearSearchText}>×</Text>
          </TouchableOpacity>
        ) : null}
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
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={isLoading && reports.length > 0}
            onRefresh={refreshReports}
            colors={['#1E3A8A']}
            tintColor="#1E3A8A"
          />
        }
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

        {isLoading && reports.length === 0 ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color="#1E3A8A" />
            <Text style={styles.stateText}>Loading reports...</Text>
          </View>
        ) : error && reports.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyTitle}>Could not load reports</Text>
            <Text style={styles.emptyText}>{error}</Text>
            <TouchableOpacity
              style={styles.retryButton}
              onPress={refreshReports}
              activeOpacity={0.85}
            >
              <Text style={styles.retryButtonText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <>
            {error ? (
              <View style={styles.inlineErrorBanner}>
                <Text style={styles.inlineErrorText}>{error}</Text>
                <TouchableOpacity onPress={refreshReports}>
                  <Text style={styles.inlineRetryText}>Try Again</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <FlatList
              data={filteredReports}
              renderItem={renderReport}
              keyExtractor={(item) => item.id}
              scrollEnabled={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyTitle}>
                    {hasActiveFilters
                      ? 'No reports match your search'
                      : 'No reports yet'}
                  </Text>
                  <Text style={styles.emptyText}>
                    {hasActiveFilters
                      ? 'Try changing your search text or selected filters.'
                      : 'Tap + to post the first one.'}
                  </Text>
                  {hasActiveFilters ? (
                    <TouchableOpacity
                      style={styles.retryButton}
                      onPress={clearFilters}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.retryButtonText}>Clear Filters</Text>
                    </TouchableOpacity>
                  ) : null}
                </View>
              }
            />
          </>
        )}

        <View style={styles.bottomSpace} />
      </ScrollView>

      <TouchableOpacity
        style={[
          styles.addButton,
          { bottom: 82 + Math.max(insets.bottom, 6) },
        ]}
        onPress={() => router.push('/report-form')}
      >
        <Text style={styles.addButtonText}>+</Text>
      </TouchableOpacity>

      <BottomNav activeRoute="home" />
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
    paddingBottom: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 12,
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
    minHeight: 52,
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
  clearSearchButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  clearSearchText: {
    fontSize: 18,
    color: '#64748B',
    lineHeight: 20,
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
    marginRight: 8,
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
  badgeStack: {
    alignItems: 'flex-end',
    gap: 5,
  },
  typeBadge: {
    paddingHorizontal: 11,
    paddingVertical: 5,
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
    paddingHorizontal: 10,
    paddingVertical: 4,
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
  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stateText: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 12,
  },
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEE2E2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 12,
    marginHorizontal: 20,
    marginBottom: 13,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 10,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12,
    color: '#B91C1C',
  },
  inlineRetryText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1E3A8A',
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 30,
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#172554',
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: '#1E3A8A',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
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
});
