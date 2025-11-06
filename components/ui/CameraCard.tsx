import React from 'react';
import { Text, View } from 'react-native';

interface CameraCardProps {
  cameraId: string;
  isConnected: boolean;
  peopleCount?: number;
}

const CameraCard: React.FC<CameraCardProps> = ({
  cameraId,
  isConnected,
  peopleCount = 0,
}) => {
  return (
    <View
      style={{
        height: 200,
        margin: 10,
        backgroundColor: '#262626',
        borderRadius: 12,
        overflow: 'hidden',
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: isConnected
          ? 'rgba(124, 242, 81, 0.3)'
          : 'rgba(255, 68, 68, 0.3)',
      }}>
      {/* Camera Icon/Placeholder */}
      <Text style={{ fontSize: 48, marginBottom: 10 }}>📹</Text>
      <Text style={{ color: '#fff', fontSize: 16, fontWeight: 'bold' }}>
        {cameraId}
      </Text>
      <Text style={{ color: '#888', fontSize: 14, marginTop: 4 }}>
        {peopleCount} {peopleCount === 1 ? 'person' : 'people'}
      </Text>

      {/* Connection indicator */}
      <View
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: 'rgba(0,0,0,0.6)',
          paddingHorizontal: 8,
          paddingVertical: 4,
          borderRadius: 12,
        }}>
        <View
          style={{
            width: 8,
            height: 8,
            borderRadius: 4,
            backgroundColor: isConnected ? '#7cf251' : '#ff4444',
            marginRight: 6,
          }}
        />
        <Text style={{ color: '#fff', fontSize: 10 }}>
          {isConnected ? 'LIVE' : 'OFFLINE'}
        </Text>
      </View>

      {/* Camera label */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'rgba(0,0,0,0.7)',
          paddingHorizontal: 12,
          paddingVertical: 8,
        }}>
        <Text
          style={{
            color: '#f25151',
            fontSize: 12,
            fontWeight: 'bold',
            textAlign: 'center',
          }}>
          Tap to view live stream
        </Text>
      </View>
    </View>
  );
};

export default CameraCard;
