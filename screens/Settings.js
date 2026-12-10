import React, { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Boton from '../components/boton';
import { useTheme } from '../ThemeContext';
import { useLanguage } from '../LanguageContext';
import { LANGUAGES, LANGUAGE_LABELS } from '../i18n';

const PORTFOLIO_URL = 'https://playmakerowo.github.io/portfolio-angular/';

// `id` doubles as the translation namespace: settings.<id>.*
const PERMISSIONS = [
    {
        id: 'camera',
        icon: 'camera-outline',
        get: () => Camera.getCameraPermissionsAsync(),
        request: () => Camera.requestCameraPermissionsAsync(),
    },
    {
        id: 'gallery',
        icon: 'image-outline',
        get: () => ImagePicker.getMediaLibraryPermissionsAsync(),
        request: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
    },
];

const THEME_OPTIONS = [
    { value: 'system', labelKey: 'settings.themeSystem' },
    { value: 'light', labelKey: 'settings.themeLight' },
    { value: 'dark', labelKey: 'settings.themeDark' },
];

const describePermission = (permission, theme, t) => {
    if (!permission) {
        return { text: t('settings.status.unknown'), background: theme.primarySoft, color: theme.onPrimarySoft };
    }
    if (permission.granted) {
        const text = permission.accessPrivileges === 'limited'
            ? t('settings.status.limited')
            : t('settings.status.granted');
        return { text, background: theme.success, color: theme.onSuccess };
    }
    if (permission.canAskAgain === false) {
        return { text: t('settings.status.blocked'), background: theme.danger, color: theme.onDanger };
    }
    return { text: t('settings.status.notGranted'), background: theme.primarySoft, color: theme.onPrimarySoft };
};

export default function Settings() {
    const { theme, preference, setPreference } = useTheme();
    const { t, language, setLanguage } = useLanguage();
    const insets = useSafeAreaInsets();
    const [permissions, setPermissions] = useState({});

    const openSystemSettings = useCallback(async () => {
        try {
            await Linking.openSettings();
        } catch (error) {
            console.error('Error opening system settings:', error);
            Alert.alert(t('settings.alerts.settingsTitle'), t('settings.alerts.settingsBody'));
        }
    }, [t]);

    const openPortfolio = useCallback(async () => {
        // No canOpenURL gate: Android 11+ package visibility can report false even with a browser installed.
        try {
            await Linking.openURL(PORTFOLIO_URL);
        } catch (error) {
            console.error('Error opening portfolio:', error);
            Alert.alert(t('settings.alerts.linkTitle'), PORTFOLIO_URL);
        }
    }, [t]);

    // Only reads the current status; it never prompts the user.
    const refreshPermissions = useCallback(async () => {
        const results = await Promise.allSettled(PERMISSIONS.map(({ get }) => get()));
        setPermissions((previous) => {
            const next = { ...previous };
            results.forEach((result, index) => {
                if (result.status === 'fulfilled') next[PERMISSIONS[index].id] = result.value;
            });
            return next;
        });
    }, []);

    useFocusEffect(
        useCallback(() => {
            refreshPermissions();
        }, [refreshPermissions])
    );

    // Picks up changes made in the system settings when the user comes back.
    useEffect(() => {
        const subscription = AppState.addEventListener('change', (state) => {
            if (state === 'active') refreshPermissions();
        });
        return () => subscription.remove();
    }, [refreshPermissions]);

    const requestPermission = async ({ id, request }) => {
        try {
            const result = await request();
            setPermissions((previous) => ({ ...previous, [id]: result }));
            if (!result.granted && result.canAskAgain === false) {
                Alert.alert(
                    t(`settings.${id}.blocked`),
                    t('settings.blockedHint'),
                    [
                        { text: t('settings.alerts.cancel'), style: 'cancel' },
                        { text: t('settings.alerts.openSettings'), onPress: openSystemSettings },
                    ]
                );
            }
        } catch (error) {
            console.error(`Error requesting ${id} permission:`, error);
            Alert.alert(t('settings.alerts.permissionErrorTitle'), t(`settings.${id}.failed`));
        }
    };

    const cardStyle = [styles.card, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }];

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}
        >
            <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">{t('settings.title')}</Text>

            <View style={cardStyle}>
                <Text style={[styles.cardTitle, { color: theme.text }]} accessibilityRole="header">{t('settings.permissions')}</Text>
                {PERMISSIONS.map((item) => {
                    const permission = permissions[item.id];
                    const status = describePermission(permission, theme, t);
                    const canRequest = !permission?.granted && permission?.canAskAgain !== false;
                    return (
                        <View key={item.id} style={[styles.permission, { backgroundColor: theme.surfaceAlt }]}>
                            <View style={styles.permissionHeader}>
                                <MaterialCommunityIcons name={item.icon} size={22} color={theme.accent} />
                                <Text style={[styles.permissionLabel, { color: theme.text }]}>{t(`settings.${item.id}.label`)}</Text>
                                <View style={[styles.badge, { backgroundColor: status.background }]}>
                                    <Text style={[styles.badgeText, { color: status.color }]}>{status.text}</Text>
                                </View>
                            </View>
                            {permission?.canAskAgain === false && !permission.granted && (
                                <Text style={[styles.hint, { color: theme.subtext }]}>
                                    {t('settings.blockedHint')}
                                </Text>
                            )}
                            {canRequest && (
                                <View style={styles.action}>
                                    <Boton text={t(`settings.${item.id}.request`)} onPress={() => requestPermission(item)} />
                                </View>
                            )}
                        </View>
                    );
                })}
                <View style={styles.action}>
                    <Boton text={t('settings.openSystemSettings')} variant="secondary" onPress={openSystemSettings} />
                </View>
            </View>

            <View style={cardStyle}>
                <Text style={[styles.cardTitle, { color: theme.text }]} accessibilityRole="header">{t('settings.language')}</Text>
                <View style={[styles.segmented, { backgroundColor: theme.surfaceAlt }]} accessibilityRole="radiogroup">
                    {LANGUAGES.map((value) => {
                        const isSelected = language === value;
                        return (
                            <TouchableOpacity
                                key={value}
                                style={[styles.segment, isSelected && { backgroundColor: theme.primary }]}
                                onPress={() => setLanguage(value)}
                                activeOpacity={0.8}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: isSelected }}
                            >
                                <Text style={[styles.segmentText, { color: isSelected ? theme.onPrimary : theme.text }]}>
                                    {LANGUAGE_LABELS[value]}
                                </Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            <View style={cardStyle}>
                <Text style={[styles.cardTitle, { color: theme.text }]} accessibilityRole="header">{t('settings.theme')}</Text>
                <View style={[styles.segmented, { backgroundColor: theme.surfaceAlt }]} accessibilityRole="radiogroup">
                    {THEME_OPTIONS.map(({ value, labelKey }) => {
                        const isSelected = preference === value;
                        return (
                            <TouchableOpacity
                                key={value}
                                style={[styles.segment, isSelected && { backgroundColor: theme.primary }]}
                                onPress={() => setPreference(value)}
                                activeOpacity={0.8}
                                accessibilityRole="radio"
                                accessibilityState={{ checked: isSelected }}
                            >
                                <Text style={[styles.segmentText, { color: isSelected ? theme.onPrimary : theme.text }]}>{t(labelKey)}</Text>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </View>

            <TouchableOpacity
                style={styles.footerLink}
                onPress={openPortfolio}
                accessibilityRole="link"
            >
                <Text style={[styles.footerLinkText, { color: theme.link }]}>{t('settings.developerPortfolio')}</Text>
                <MaterialCommunityIcons name="open-in-new" size={18} color={theme.link} />
            </TouchableOpacity>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    content: {
        flexGrow: 1,
        paddingHorizontal: 16,
        paddingBottom: 12,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 16,
        textAlign: 'center',
    },
    card: {
        marginBottom: 12,
        padding: 14,
        borderWidth: 1,
        borderRadius: 16,
        elevation: 2,
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: '700',
        marginBottom: 12,
    },
    permission: {
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
    },
    permissionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    permissionLabel: {
        flex: 1,
        fontSize: 16,
        fontWeight: '700',
    },
    badge: {
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 999,
    },
    badgeText: {
        fontSize: 13,
        fontWeight: '700',
    },
    hint: {
        fontSize: 14,
        lineHeight: 20,
        marginTop: 8,
    },
    action: {
        alignItems: 'center',
        marginTop: 4,
    },
    segmented: {
        flexDirection: 'row',
        padding: 4,
        gap: 4,
        borderRadius: 14,
    },
    segment: {
        flex: 1,
        minHeight: 44,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    segmentText: {
        fontSize: 15,
        fontWeight: '700',
    },
    footerLink: {
        marginTop: 'auto',
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
    },
    footerLinkText: {
        fontSize: 15,
        fontWeight: '700',
        textDecorationLine: 'underline',
    },
});
