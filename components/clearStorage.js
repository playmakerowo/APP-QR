import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Alert } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';
import { useLanguage } from '../LanguageContext';

const ClearStorageButton = ({ clearAsyncStorage }) => {
  const { theme } = useTheme();
  const { t } = useLanguage();

  const handleClearStorage = () => {
    Alert.alert(
        t('clearHistory.title'),
        t('clearHistory.message'),
        [
            {
                text: t('common.cancel'),
                style: 'cancel',
            },
            {
                text: t('clearHistory.confirm'),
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
      <Text style={[styles.buttonText, { color: theme.onDanger }]}>{t('clearHistory.button')}</Text>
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
