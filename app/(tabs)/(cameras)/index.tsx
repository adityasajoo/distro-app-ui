import ActiveTracks from '@/components/ui/ActiveTracks';
import SingleCamera from '@/components/ui/cameras/SingleCamera';
import DetailsCard from '@/components/ui/DetailsCard';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Switch, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const CAMERAS = [
  { id: '1', name: 'Camera 1' },
  { id: '2', name: 'Camera 2' },
  { id: '3', name: 'Camera 3' },
  { id: '4', name: 'Camera 4' },
];

const CameraScreen = () => {
  const [isListMode, setIsListMode] = useState(true);
  const router = useRouter();

  const toggleListMode = () => {
    setIsListMode(!isListMode);
  };

  const navigateToCameraDetails = () => {
    // Navigation logic to camera details screen
    router.push('/camera-details');
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#1a1a1a' }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          padding: 10,
          justifyContent: 'space-between',
          paddingHorizontal: 20,
        }}>
        <Text
          style={{
            color: '#f25151',
            fontSize: 24,
            fontWeight: 'bold',
            margin: 10,
          }}>
          Cameras
        </Text>

        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Text style={{ color: '#f3b3b3', marginRight: 10 }}>
            {isListMode ? 'List View' : 'Grid View'}
          </Text>
          <Switch
            value={isListMode}
            onValueChange={toggleListMode}
            trackColor={{ false: '#767577', true: '#f25151' }}
            thumbColor={isListMode ? '#fff' : '#f4f3f4'}
          />
        </View>
      </View>

      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
          marginVertical: 10,
        }}>
        <DetailsCard number={3} label='Total People' />
        <DetailsCard number={CAMERAS.length} label='Active Cameras' />
        <DetailsCard number={0} label='Alerts' />
      </View>

      {isListMode ? (
        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {CAMERAS.map(camera => (
            <TouchableOpacity key={camera.id} onPress={navigateToCameraDetails}>
              <SingleCamera />
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <ScrollView style={{ flex: 1 }}>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              padding: 10,
            }}>
            {CAMERAS.map(camera => (
              <TouchableOpacity
                key={camera.id}
                style={{ width: '48%', marginBottom: 10 }}
                onPress={navigateToCameraDetails}>
                <SingleCamera />
              </TouchableOpacity>
            ))}
          </View>
          <ActiveTracks />
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

export default CameraScreen;
