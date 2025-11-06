import React from 'react';
import { Text, View } from 'react-native';

interface DetailsCardProps {
  number?: number;
  label?: string;
}

const DetailsCard = ({ number, label }: DetailsCardProps) => {
  return (
    <View
      style={{
        // backgroundColor: '#865858',
        padding: 5,
        borderRadius: 12,
        marginVertical: 5,
        alignItems: 'center',
        justifyContent: 'center',
        width: 120,
        borderColor: '#865858',
        borderWidth: 3,
      }}>
      <Text style={{ color: '#fff', fontSize: 24, fontWeight: '600' }}>
        {number}
      </Text>
      <Text style={{ color: '#9d9191' }}>{label}</Text>
    </View>
  );
};

export default DetailsCard;
