import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/auth-context';
import { useReports } from '../context/reports-context';
import BottomNav from './bottom-nav';
import { ReportStatusBadge, TypeBadge } from './status-badges';
import options from '../data/options.json';
import { parseReportDate } from '../utils/item-helpers';
import {
  COLORS,
  GRADIENTS,
  RADIUS,
  SHADOWS,
  getCategoryIonicon,
} from '../constants/campus-theme';

const categories = ['All', ...options.categories];
const locations = ['All', ...options.locations];

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { reports, isLoading, error, refreshReports } = useReports();

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All');
  const [selectedType, setSelectedType] = useState('All');

  const firstName = useMemo(() => {
    const raw = String(user?.fullName || '').trim();
    if (!raw) {
      return 'Student';
    }
    return raw.split(/\s+/)[0];
  }, [user?.fullName]);

  const counts = useMemo(() => {
    const lost = reports.filter(
      (r) => r.type === 'Lost' && r.status === 'Open'
    ).length;
    const found = reports.filter(
      (r) => r.type === 'Found' && r.status === 'Open'
    ).length;
    return { lost, found, total: reports.length };
  }, [reports]);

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
      },
    });
  };

  const renderReport = ({ item }) => {
    const isLost = item.type === 'Lost';

    return (
      <TouchableOpacity
        style={styles.reportCard}
        activeOpacity={0.86}
        onPress={() => openReportDetails(item)}
      >
        <View style={styles.cardBody}>
          {item.imageUrl ? (
            <Image
              source={{ uri: item.imageUrl }}
              style={styles.thumbnail}
              contentFit="cover"
              transition={180}
            />
          ) : (
            <View
              style={[
                styles.placeholderThumb,
                {
                  backgroundColor: isLost ? COLORS.lostBg : COLORS.foundBg,
                  borderColor: isLost ? COLORS.lostBorder : COLORS.foundBorder,
                },
              ]}
            >
              <Ionicons
                name={getCategoryIonicon(item.category)}
                size={26}
                color={isLost ? COLORS.lostText : COLORS.foundText}
              />
            </View>
          )}

          <View style={styles.cardContent}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.itemName} numberOfLines={1}>
                {item.name}
              </Text>
              <TypeBadge type={item.type} compact />
            </View>

            <Text style={styles.description} numberOfLines={2}>
              {item.description}
            </Text>

            <View style={styles.metaRow}>
              <View style={styles.metaChip}>
                <Ionicons
                  name="pricetag-outline"
                  size={11}
                  color={COLORS.textSecondary}
                />
                <Text style={styles.metaText}>{item.category}</Text>
              </View>
              <View style={styles.metaChip}>
                <Ionicons
                  name="location-outline"
                  size={11}
                  color={COLORS.textSecondary}
                />
                <Text style={styles.metaText}>{item.location}</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.dateRow}>
            <Ionicons
              name="calendar-outline"
              size={12}
              color={COLORS.textMuted}
            />
            <Text style={styles.dateText}>{item.date}</Text>
          </View>
          <ReportStatusBadge status={item.status} compact />
        </View>
      </TouchableOpacity>
    );
  };

  const renderChips = (items, selected, onSelect, showCategoryIcons = false) => (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.chipList}
    >
      {items.map((item) => {
        const isActive = selected === item;
        return (
          <TouchableOpacity
            key={item}
            style={[styles.chip, isActive && styles.activeChip]}
            onPress={() => onSelect(item)}
            activeOpacity={0.8}
          >
            {showCategoryIcons && item !== 'All' ? (
              <Ionicons
                name={getCategoryIonicon(item)}
                size={13}
                color={isActive ? COLORS.textOnPrimary : COLORS.textSecondary}
              />
            ) : null}
            <Text
              style={[styles.chipText, isActive && styles.activeChipText]}
            >
              {item}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={GRADIENTS.header}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: Math.max(insets.top + 14, 34) }]}
      >
        <View style={styles.headerDecor} />

        <View style={styles.headerTop}>
          <View style={styles.headerTextContainer}>
            <Text style={styles.welcomeText}>Hello, {firstName}</Text>
            <Text style={styles.headerTitle}>CampusFind</Text>
          </View>

          <View style={styles.headerLogo}>
            <Ionicons name="compass" size={24} color={COLORS.primary} />
          </View>
        </View>

        <View style={styles.statsStrip}>
          <View style={styles.statPill}>
            <View style={[styles.statDot, { backgroundColor: '#FB7185' }]} />
            <Text style={styles.statNumber}>{counts.lost}</Text>
            <Text style={styles.statLabel}>Open Lost</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statPill}>
            <View style={[styles.statDot, { backgroundColor: '#34D399' }]} />
            <Text style={styles.statNumber}>{counts.found}</Text>
            <Text style={styles.statLabel}>Open Found</Text>
          </View>

          <View style={styles.statDivider} />

          <View style={styles.statPill}>
            <Text style={styles.statNumber}>{counts.total}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={19} color={COLORS.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search items, places, or categories..."
          placeholderTextColor={COLORS.textMuted}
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
            <Ionicons name="close" size={16} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ) : null}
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
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
      >
        <View style={styles.typeFilter}>
          {[
            { key: 'All', label: 'All Reports', icon: 'grid-outline' },
            { key: 'Lost', label: 'Lost', icon: 'alert-circle-outline' },
            { key: 'Found', label: 'Found', icon: 'checkmark-circle-outline' },
          ].map((tab) => {
            const isActive = selectedType === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                style={[
                  styles.typeFilterButton,
                  isActive && styles.activeTypeFilter,
                ]}
                onPress={() => setSelectedType(tab.key)}
                activeOpacity={0.82}
              >
                <Ionicons
                  name={tab.icon}
                  size={14}
                  color={isActive ? COLORS.primary : COLORS.textSecondary}
                />
                <Text
                  style={[
                    styles.typeFilterText,
                    isActive && styles.activeTypeFilterText,
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Categories</Text>
        </View>
        {renderChips(categories, selectedCategory, setSelectedCategory, true)}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Campus Locations</Text>
        </View>
        {renderChips(locations, selectedLocation, setSelectedLocation)}

        <View style={styles.reportHeading}>
          <Text style={styles.sectionTitle}>Recent Reports</Text>
          <View style={styles.reportCountRow}>
            {hasActiveFilters ? (
              <TouchableOpacity
                style={styles.clearAllButton}
                onPress={clearFilters}
              >
                <Text style={styles.clearAllText}>Reset</Text>
              </TouchableOpacity>
            ) : null}
            <View style={styles.countPill}>
              <Text style={styles.reportCount}>
                {filteredReports.length}{' '}
                {filteredReports.length === 1 ? 'item' : 'items'}
              </Text>
            </View>
          </View>
        </View>

        {isLoading && reports.length === 0 ? (
          <View style={styles.stateContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.stateText}>Loading campus reports...</Text>
          </View>
        ) : error && reports.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircleError}>
              <Ionicons
                name="cloud-offline-outline"
                size={26}
                color={COLORS.danger}
              />
            </View>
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
                <Ionicons
                  name="alert-circle-outline"
                  size={16}
                  color={COLORS.danger}
                />
                <Text style={styles.inlineErrorText}>{error}</Text>
                <TouchableOpacity onPress={refreshReports}>
                  <Text style={styles.inlineRetryText}>Retry</Text>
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
                  <View style={styles.emptyIconCircle}>
                    <Ionicons
                      name={
                        hasActiveFilters
                          ? 'search-outline'
                          : 'albums-outline'
                      }
                      size={26}
                      color={COLORS.primary}
                    />
                  </View>
                  <Text style={styles.emptyTitle}>
                    {hasActiveFilters
                      ? 'No reports match your search'
                      : 'No reports yet'}
                  </Text>
                  <Text style={styles.emptyText}>
                    {hasActiveFilters
                      ? 'Try adjusting your search keywords or clearing active filters.'
                      : 'Tap the + button below to post the first lost or found report.'}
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
          { bottom: 86 + Math.max(insets.bottom, 8) },
        ]}
        onPress={() => router.push('/report-form')}
        activeOpacity={0.88}
        accessibilityLabel="Post a new report"
      >
        <LinearGradient
          colors={GRADIENTS.accentButton}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.addButtonInner}
        >
          <Ionicons name="add" size={28} color="#FFFFFF" />
        </LinearGradient>
      </TouchableOpacity>

      <BottomNav activeRoute="home" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    overflow: 'hidden',
  },
  headerDecor: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    backgroundColor: 'rgba(217, 119, 6, 0.16)',
    top: -60,
    right: -45,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTextContainer: {
    flex: 1,
    paddingRight: 12,
  },
  welcomeText: {
    color: COLORS.textOnPrimaryMuted,
    fontSize: 13,
    fontWeight: '600',
  },
  headerTitle: {
    color: COLORS.textOnPrimary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 0.2,
    marginTop: 2,
  },
  headerLogo: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.card,
  },
  statsStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: RADIUS.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginTop: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  statPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },
  statDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  statNumber: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  statLabel: {
    color: COLORS.textOnPrimaryMuted,
    fontSize: 11,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  searchContainer: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 18,
    marginTop: -24,
    minHeight: 50,
    borderRadius: RADIUS.md,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.elevated,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
    paddingVertical: 10,
  },
  clearSearchButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    marginTop: 14,
  },
  typeFilter: {
    flexDirection: 'row',
    marginHorizontal: 18,
    marginBottom: 18,
    padding: 4,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  typeFilterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 9,
    borderRadius: RADIUS.sm,
  },
  activeTypeFilter: {
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  typeFilterText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    fontWeight: '600',
  },
  activeTypeFilterText: {
    color: COLORS.primary,
    fontWeight: '800',
  },
  sectionHeader: {
    marginHorizontal: 18,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    letterSpacing: 0.1,
  },
  chipList: {
    paddingHorizontal: 18,
    paddingBottom: 16,
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  activeChip: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  activeChipText: {
    color: COLORS.textOnPrimary,
    fontWeight: '700',
  },
  reportHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 18,
    marginTop: 2,
    marginBottom: 12,
  },
  reportCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearAllButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  clearAllText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.accent,
  },
  countPill: {
    backgroundColor: COLORS.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.primaryBorder,
  },
  reportCount: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  reportCard: {
    backgroundColor: COLORS.surface,
    marginHorizontal: 18,
    marginBottom: 12,
    borderRadius: RADIUS.lg,
    padding: 13,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  cardBody: {
    flexDirection: 'row',
    gap: 12,
  },
  thumbnail: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
  },
  placeholderThumb: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    flex: 1,
    justifyContent: 'space-between',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
  },
  description: {
    fontSize: 12,
    color: COLORS.textSecondary,
    lineHeight: 17,
    marginTop: 4,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 7,
  },
  metaChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  metaText: {
    fontSize: 10,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceAlt,
    marginTop: 11,
    paddingTop: 9,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dateText: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '500',
  },
  stateContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 44,
    marginHorizontal: 18,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stateText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    marginTop: 12,
  },
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.dangerSoft,
    borderColor: COLORS.dangerBorder,
    borderWidth: 1,
    borderRadius: RADIUS.md,
    marginHorizontal: 18,
    marginBottom: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 12,
    color: COLORS.danger,
  },
  inlineRetryText: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 34,
    paddingHorizontal: 24,
    marginHorizontal: 18,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...SHADOWS.card,
  },
  emptyIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.primarySoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyIconCircleError: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.dangerSoft,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 12,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  retryButton: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  bottomSpace: {
    height: 92,
  },
  addButton: {
    position: 'absolute',
    right: 20,
    borderRadius: 29,
    ...SHADOWS.fab,
  },
  addButtonInner: {
    width: 58,
    height: 58,
    borderRadius: 29,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
