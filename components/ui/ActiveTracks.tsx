import React from 'react';
import { FlatList, Text, View } from 'react-native';

interface Track {
  id: string;
  gid: string;
  camId: string;
  zone: string;
  confidence: number;
  lastSeen: string;
}

interface ActiveTracksProps {
  tracks?: Track[];
}

const MOCK_TRACKS: Track[] = [
  {
    id: '1',
    gid: 'G102',
    camId: 'Camera 1',
    zone: 'Entrance',
    confidence: 0.93,
    lastSeen: '3s ago',
  },
  {
    id: '2',
    gid: 'G104',
    camId: 'Camera 2',
    zone: 'Lobby',
    confidence: 0.89,
    lastSeen: '7s ago',
  },
  {
    id: '3',
    gid: 'G108',
    camId: 'Camera 3',
    zone: 'Parking',
    confidence: 0.95,
    lastSeen: '10s ago',
  },
];

const ActiveTracks: React.FC<ActiveTracksProps> = ({
  tracks = MOCK_TRACKS,
}) => {
  const renderItem = ({ item }: { item: Track }) => (
    <View
      style={{
        backgroundColor: '#262626',
        borderWidth: 1,
        borderColor: 'rgba(242, 81, 81, 0.4)',
        borderRadius: 10,
        padding: 10,
        marginBottom: 10,
      }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
        <Text style={{ color: '#f25151', fontWeight: 'bold', fontSize: 16 }}>
          {item.gid}
        </Text>
        <Text style={{ color: '#f3b3b3', fontWeight: '600', fontSize: 12 }}>
          {item.zone}
        </Text>
      </View>

      <Text style={{ color: '#e0e0e0', marginTop: 4 }}>
        Camera:{' '}
        <Text style={{ color: '#ffffff', fontWeight: '600' }}>
          {item.camId}
        </Text>
      </Text>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          marginTop: 4,
        }}>
        <Text style={{ color: '#84ff9f', fontWeight: '600' }}>
          Confidence: {(item.confidence * 100).toFixed(0)}%
        </Text>
        <Text style={{ color: '#cfcfcf', fontSize: 12 }}>{item.lastSeen}</Text>
      </View>
    </View>
  );

  return (
    <View
      style={{
        backgroundColor: '#1f1f1f',
        borderTopWidth: 1,
        borderColor: 'rgba(242, 81, 81, 0.3)',
        borderRadius: 12,
        marginTop: 8,
        padding: 12,
      }}>
      <Text
        style={{
          color: '#f3b3b3',
          fontWeight: 'bold',
          fontSize: 16,
          marginBottom: 6,
        }}>
        Active Tracks ({tracks.length})
      </Text>

      <FlatList
        data={tracks}
        keyExtractor={t => t.id}
        renderItem={renderItem}
        scrollEnabled={false}
        contentContainerStyle={{ paddingBottom: 4 }}
      />
    </View>
  );
};

export default ActiveTracks;
