import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput, Platform, ToastAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import ClearStorageButton from '../components/clearStorage';
import RefreshButton from '../components/refreshButton';
import * as Clipboard from 'expo-clipboard';
import { useFocusEffect } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';
import { useLanguage } from '../LanguageContext';
import { HISTORY_KEY_PREFIX } from '../storageKeys';
import { parseWifiQR } from '../utils/wifi';
import { toOpenableUrl } from '../utils/links';
import { confirmOpenUrl } from '../utils/openLink';

const getHistoryKeys = async () => {
    const keys = await AsyncStorage.getAllKeys();
    return keys.filter((key) => key.startsWith(HISTORY_KEY_PREFIX));
};

// Returns [key, entry], or null if the stored value is not a valid history entry.
const parseHistoryItem = ([key, value]) => {
    try {
        const entry = JSON.parse(value);
        if (typeof entry?.data !== 'string' || Number.isNaN(Date.parse(entry.date))) return null;
        return [key, entry];
    } catch {
        return null;
    }
};

const History = () => {
    const { theme } = useTheme();
    const { t, language } = useLanguage();

    const [storedData, setStoredData] = useState([]);
    const [searchText, setSearchText] = useState('');

    const filteredData = storedData.filter(([key, data]) =>
        data.data.toLowerCase().includes(searchText.toLowerCase())
    );

    const formatDateTime = (dateTimeString) => {
        const options = { year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' };
        return new Date(dateTimeString).toLocaleString(language, options);
    };

    const [copyTexts, setCopyTexts] = useState({}); // Usar un objeto para almacenar el texto de copia para cada elemento
    const [copied, setCopied] = useState(false);
    const handleCopy = (key, data) => {
        setCopyTexts((prevCopyTexts) => ({
            ...prevCopyTexts,
            [key]: data,
        }));
        setCopied(false);
        console.log('Copying data:', data);
    };

    const copyToClipboard = async (data) => {
        if (data) {
            await Clipboard.setStringAsync(data);
            if (Platform.OS === 'android') {
                ToastAndroid.show(t('common.copied'), ToastAndroid.SHORT);
            }
            setCopied(true);
        }
    };

    const handleLinkPress = (url) => {
        confirmOpenUrl(url, t);
    };


    useFocusEffect(
        React.useCallback(() => {
            const listStoredData = async () => {
                try {
                    const keys = await getHistoryKeys();
                    const items = await AsyncStorage.multiGet(keys);

                    const parsedItems = items
                        .map(parseHistoryItem)
                        .filter(Boolean)
                        .sort((a, b) => new Date(b[1].date) - new Date(a[1].date));

                    setStoredData(parsedItems);
                } catch (error) {
                    console.error('Error al listar elementos en AsyncStorage:', error);
                }
            };

            listStoredData();
        }, [])
    );

    const clearHistory = async () => {
        try {
            // Only history entries: other keys (e.g. settings) must survive.
            const keys = await getHistoryKeys();
            if (keys.length > 0) {
                await AsyncStorage.multiRemove(keys);
            }
            console.log('History has been cleared!');
            setStoredData([]);
        } catch (error) {
            console.error('Error clearing history:', error);
        }
    };

    return (
        <View  style={[styles.container, { backgroundColor: theme.background }]}>
            <View style={styles.buttonContainer}>
                <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">{t('history.title')}</Text>
                <View style={[styles.searchContainer, { backgroundColor: theme.card, borderColor: theme.inputBorder }]}>
                    <MaterialCommunityIcons name="magnify" size={22} color={theme.accent} />
                    <TextInput
                        style={[styles.searchInput, { color: theme.text }]}
                        placeholder={t('history.searchPlaceholder')}
                        placeholderTextColor={theme.subtext}
                        selectionColor={theme.accent}
                        accessibilityLabel={t('history.searchPlaceholder')}
                        value={searchText}
                        onChangeText={(text) => setSearchText(text)}
                    />
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollViewContent}>
                {filteredData.map(([key, data]) => {
                    const wifi = parseWifiQR(data.data);
                    const link = toOpenableUrl(data.data);
                    return (
                        <View key={key} style={[styles.dataContainer, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}>
                            {wifi ? (
                                <View style={[styles.wifiContainer, { backgroundColor: theme.wifiCard }]}>
                                    <Text style={[styles.wifiTitle, { color: theme.wifiText }]}>{t('history.wifiTitle')}</Text>
                                    {wifi.ssid !== '' && (
                                        <Text style={{ color: theme.text }}>{t('history.wifiName')}<Text style={styles.bold}>{wifi.ssid}</Text></Text>
                                    )}
                                    {wifi.type !== '' && (
                                        <Text style={{ color: theme.text }}>{t('history.wifiSecurity')}<Text style={styles.bold}>{wifi.type === 'nopass' ? t('history.wifiOpen') : wifi.type}</Text></Text>
                                    )}
                                    {wifi.hidden && <Text style={{ color: theme.text }}>{t('history.wifiHidden')}</Text>}
                                    {wifi.password !== '' && (
                                        <>
                                            <Text style={{ color: theme.text }}>{t('history.wifiPassword')}<Text style={styles.bold}>{wifi.password}</Text></Text>
                                            <TouchableOpacity
                                                style={[styles.copyButton, { backgroundColor: theme.success, borderColor: theme.success }]}
                                                onPress={() => copyToClipboard(wifi.password)}
                                                accessibilityRole="button"
                                            >
                                                <Text style={[styles.copyButtonText, { color: theme.onSuccess }]}>{t('history.copyPassword')}</Text>
                                            </TouchableOpacity>
                                        </>
                                    )}
                                </View>
                            ) : link ? (
                                <TouchableOpacity style={styles.linkTouchable} onPress={() => handleLinkPress(link)} accessibilityRole="link">
                                    <Text style={[styles.link, { color: theme.link }]}>
                                        {data.data}
                                    </Text>
                                </TouchableOpacity>
                            ) : (
                                <Text style={[styles.dataValue, { color: theme.text }]}>{data.data}</Text>
                            )}
                            <Text style={[styles.dateValue, { color: theme.subtext }]}>{formatDateTime(data.date)}</Text>
                            {(!wifi || !wifi.password) && (
                                <TouchableOpacity
                                    style={[styles.copyButton, { backgroundColor: theme.primarySoft, borderColor: theme.accent }]}
                                    onPress={() => copyToClipboard(data.data)}
                                    accessibilityRole="button"
                                >
                                    <Text style={[styles.copyButtonText, { color: theme.onPrimarySoft }]}>{t('common.copy')}</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    );
                })}
            </ScrollView>
            <ClearStorageButton clearAsyncStorage={clearHistory} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 16,
        marginTop: 20,
        textAlign: 'center',
    },
    dataContainer: {
        marginBottom: 12,
        padding: 14,
        borderWidth: 1,
        borderRadius: 16,
        elevation: 2,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
    },
    buttonContainer: {
        paddingTop: 30,
    },
    scrollViewContent: {
        flexGrow: 1,
        paddingBottom: 4,
    },
    dateValue: {
        fontSize: 13,
        marginTop: 6,
        marginBottom: 4,
    },
    dataValue: {
        fontSize: 16,
        lineHeight: 22,
    },
    linkTouchable: {
        minHeight: 44,
        justifyContent: 'center',
    },
    link: {
        fontSize: 16,
        lineHeight: 22,
        width: '100%',
        textDecorationLine: 'underline',
    },
    copyButton: {
        marginTop: 8,
        minHeight: 44,
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderWidth: 1,
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
    },
    copyButtonText: {
        fontSize: 15,
        fontWeight: '700',
    },
    wifiContainer: {
        padding: 12,
        borderRadius: 12,
        gap: 4,
    },
    wifiTitle: {
        fontWeight: '700',
        fontSize: 15,
        marginBottom: 4,
    },
    bold: {
        fontWeight: 'bold',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 50,
        marginBottom: 14,
        paddingHorizontal: 14,
        borderWidth: 1,
        borderRadius: 14,
        gap: 8,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        paddingVertical: 10,
    },
});

export default History;