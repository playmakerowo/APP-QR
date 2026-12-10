import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';

const ClearStorageButton = ({ clearAsyncStorage }) => {
  const { theme } = useTheme();

  const handleClearStorage = () => {
    Alert.alert(
        'Confirmation',
        'Are you sure you want to clear storage?',
        [
            {
                text: 'Cancel',
                style: 'cancel',
            },
            {
                text: 'OK',
                onPress: clearAsyncStorage,
            },
        ],
        { cancelable: false }
    );
};


  return (
    <TouchableOpacity
      style={[styles.button, { backgroundColor: theme.danger }]}
      onPress={handleClearStorage}
      activeOpacity={0.8}
      accessibilityRole="button"
    >
      <MaterialCommunityIcons name="trash-can-outline" size={20} color={theme.onDanger} />
      <Text style={[styles.buttonText, { color: theme.onDanger }]}>Clear history</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    gap: 8,
    width: '100%',
    minHeight: 50,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 14,
    marginTop: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
});

export default ClearStorageButton;
