import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// Mock constants (replace later with your real server & camera data)
const SERVER = 'ws://localhost:8000';
const CAMS = [
  { id: 'cam1', name: 'Entrance' },
  { id: 'cam2', name: 'Lobby' },
  { id: 'cam3', name: 'Parking Lot' },
  { id: 'cam4', name: 'Backyard' },
];

// Helpers
const OFFLINE_TTL_MS = 5000;
const MAX_EVENTS = 120;

const relTime = (tsSec: number) => {
  const s = Math.max(1, Math.floor(Date.now() / 1000 - tsSec));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
};

// Mock DetailsCard component
function DetailsCard({ number, label }: { number: number; label: string }) {
  return (
    <View style={s.detailsCard}>
      <Text style={s.detailsNumber}>{number}</Text>
      <Text style={s.detailsLabel}>{label}</Text>
    </View>
  );
}

// Mock Button
function PrimaryButton({
  title,
  onPress,
  style,
}: {
  title: string;
  onPress?: () => void;
  style?: any;
}) {
  return (
    <TouchableOpacity onPress={onPress} style={[s.primaryBtn, style]}>
      <Text style={s.primaryBtnText}>{title}</Text>
    </TouchableOpacity>
  );
}

// Mock Empty State
function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={s.emptyBox}>
      <Text style={s.emptyTitle}>{title}</Text>
      <Text style={s.emptySubtitle}>{subtitle}</Text>
    </View>
  );
}

// Simulated alert system (fake WS feed)
function useAlerts(camIds: string[]) {
  const [events, setEvents] = useState<any[]>([]);
  const [restricted, setRestricted] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const camId = camIds[Math.floor(Math.random() * camIds.length)];
        const tsSec = Date.now() / 1000;
        const kind = Math.random() > 0.5 ? 'restricted' : 'camera_offline';
        const newEvent = {
          id: `${kind}-${camId}-${tsSec}`,
          ts: tsSec,
          camId,
          kind,
        };
        setEvents(prev => [newEvent, ...prev].slice(0, MAX_EVENTS));
        if (kind === 'restricted') setRestricted(prev => [newEvent, ...prev]);
      }
      setLoading(false);
    }, 2000);

    return () => clearInterval(interval);
  }, [camIds.join('|')]);

  return {
    events,
    restricted,
    loading,
    reset: () => {
      setEvents([]);
      setRestricted([]);
    },
  };
}

export default function SettingsScreen() {
  const cams = useMemo(() => CAMS, []);
  const allCamIds = useMemo(() => cams.map(c => c.id), [cams]);

  const [enabledMap, setEnabledMap] = useState(() => {
    const init: any = {};
    allCamIds.forEach(id => (init[id] = true));
    return init;
  });

  const activeCamIds = useMemo(
    () => allCamIds.filter(id => enabledMap[id]),
    [allCamIds, enabledMap]
  );
  const { events, restricted, loading, reset } = useAlerts(activeCamIds);
  const [filter, setFilter] = useState<'all' | 'restricted' | 'offline'>('all');

  const nameOf = (id: string) => cams.find(c => c.id === id)?.name || id;
  const allEnabled = allCamIds.every(id => enabledMap[id]);
  const anyEnabled = allCamIds.some(id => enabledMap[id]);

  const data = useMemo(() => {
    const base = events.filter(e => enabledMap[e.camId] !== false);
    if (filter === 'restricted')
      return base.filter(e => e.kind === 'restricted');
    if (filter === 'offline')
      return base.filter(e => e.kind === 'camera_offline');
    return base;
  }, [events, filter, enabledMap]);

  const renderEvent = ({ item }: any) => {
    const text =
      item.kind === 'restricted'
        ? `Person entered restricted area • ${relTime(item.ts)}`
        : `${nameOf(item.camId)} went offline • ${relTime(item.ts)}`;
    return (
      <View style={s.row}>
        <Text style={s.rowText}>{text}</Text>
        <Text style={s.metaText}>{nameOf(item.camId)}</Text>
      </View>
    );
  };

  const setAll = (val: boolean) => {
    const map: any = {};
    allCamIds.forEach(id => (map[id] = val));
    setEnabledMap(map);
  };

  return (
    <SafeAreaView style={s.wrap}>
      <Text style={s.h1 }>Settings</Text>

      <View style={s.cardRow}>
        <DetailsCard number={restricted.length} label='Restricted Zone' />
        <DetailsCard number={events.length} label='Total Events' />
      </View>

      <View style={s.sectionCard}>
        <Text style={s.sectionTitle}>Cameras</Text>
        <View style={s.toggleHeader}>
          <PrimaryButton
            title={allEnabled ? 'Disable All' : 'Enable All'}
            onPress={() => setAll(!allEnabled)}
          />
          {anyEnabled && !allEnabled && (
            <Text style={s.hintText}>Some cameras disabled</Text>
          )}
        </View>

        {cams.map(c => (
          <View key={c.id} style={s.toggleRow}>
            <Text style={s.toggleLabel}>{c.name}</Text>
            <Switch
              value={!!enabledMap[c.id]}
              onValueChange={val =>
                setEnabledMap((prev: any) => ({ ...prev, [c.id]: val }))
              }
              thumbColor={enabledMap[c.id] ? '#fff' : '#ccc'}
              trackColor={{ true: '#865858', false: '#334155' }}
            />
          </View>
        ))}
      </View>

      <View style={s.listCard}>
        <Text style={s.listTitle}>Recent Alerts</Text>

        <View style={s.filterRow}>
          {['all', 'restricted', 'offline'].map(k => (
            <TouchableOpacity
              key={k}
              onPress={() => setFilter(k as any)}
              style={[
                s.chip,
                {
                  borderColor: filter === k ? '#865858' : '#334155',
                  backgroundColor: filter === k ? '#1b1212' : '#0F172A',
                },
              ]}>
              <Text style={s.chipText}>{k.toUpperCase()}</Text>
            </TouchableOpacity>
          ))}
          <PrimaryButton
            title='Clear'
            onPress={reset}
            style={{ paddingVertical: 6 }}
          />
        </View>

        {loading ? (
          <ActivityIndicator color='#865858' style={{ marginTop: 20 }} />
        ) : (
          <FlatList
            data={data}
            keyExtractor={it => it.id}
            renderItem={renderEvent}
            ListEmptyComponent={
              <EmptyState
                title='No alerts yet'
                subtitle='Events will appear here in real time.'
              />
            }
            refreshControl={
              <RefreshControl refreshing={loading} onRefresh={() => {}} />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0B1220', padding: 12 },
  h1: { color: '#f25151', fontSize: 20, fontWeight: '800' },

  cardRow: { flexDirection: 'row', gap: 10, marginTop: 12, flexWrap: 'wrap' },
  detailsCard: {
    backgroundColor: '#0F172A',
    borderRadius: 10,
    padding: 12,
    borderWidth: 2,
    borderColor: '#865858',
    width: '47%',
    alignItems: 'center',
  },
  detailsNumber: { color: '#e2e8f0', fontWeight: '900', fontSize: 22 },
  detailsLabel: { color: '#9ca3af', fontWeight: '600', marginTop: 4 },

  sectionCard: {
    marginTop: 12,
    backgroundColor: '#0F172A',
    borderWidth: 3,
    borderColor: '#865858',
    borderRadius: 12,
    padding: 12,
  },
  sectionTitle: { color: '#e2e8f0', fontWeight: '800', marginBottom: 8 },
  toggleHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  hintText: { color: '#9d9191', fontSize: 12 },
  toggleRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1E293B',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleLabel: { color: '#cbd5e1', fontWeight: '700' },

  listCard: {
    marginTop: 12,
    backgroundColor: '#0F172A',
    borderWidth: 3,
    borderColor: '#865858',
    borderRadius: 12,
    padding: 12,
    flex: 1,
  },
  listTitle: { color: '#e2e8f0', fontWeight: '800', marginBottom: 8 },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { color: '#e2e8f0', fontWeight: '700' },
  row: {
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#1E293B',
  },
  rowText: { color: '#cbd5e1', fontWeight: '700' },
  metaText: { color: '#64748b', fontSize: 12, marginTop: 2 },

  primaryBtn: {
    backgroundColor: '#865858',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  primaryBtnText: { color: '#fff', fontWeight: '700' },

  emptyBox: { alignItems: 'center', padding: 30 },
  emptyTitle: { color: '#cbd5e1', fontWeight: '700', fontSize: 16 },
  emptySubtitle: { color: '#64748b', marginTop: 4 },
});
