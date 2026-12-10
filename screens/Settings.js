import React, { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Camera } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Boton from '../components/boton';
import { useTheme } from '../ThemeContext';

const PORTFOLIO_URL = 'https://playmakerowo.github.io/portfolio-angular/';

const PERMISSIONS = [
    {
        id: 'camera',
        label: 'Camera',
        icon: 'camera-outline',
        get: () => Camera.getCameraPermissionsAsync(),
        request: () => Camera.requestCameraPermissionsAsync(),
    },
    {
        id: 'gallery',
        label: 'Gallery',
        icon: 'image-outline',
        get: () => ImagePicker.getMediaLibraryPermissionsAsync(),
        request: () => ImagePicker.requestMediaLibraryPermissionsAsync(),
    },
];

const THEME_OPTIONS = [
    { value: 'system', label: 'System' },
    { value: 'light', label: 'Claro' },
    { value: 'dark', label: 'Oscuro' },
];

const describePermission = (permission, theme) => {
    if (!permission) {
        return { text: 'Unknown', background: theme.primarySoft, color: theme.onPrimarySoft };
    }
    if (permission.granted) {
        const text = permission.accessPrivileges === 'limited' ? 'Limited' : 'Granted';
        return { text, background: theme.success, color: theme.onSuccess };
    }
    if (permission.canAskAgain === false) {
        return { text: 'Blocked', background: theme.danger, color: theme.onDanger };
    }
    return { text: 'Not granted', background: theme.primarySoft, color: theme.onPrimarySoft };
};

const openSystemSettings = async () => {
    try {
        await Linking.openSettings();
    } catch (error) {
        console.error('Error opening system settings:', error);
        Alert.alert('Unable to open settings', 'Open your device settings manually.');
    }
};

const openPortfolio = async () => {
    // No canOpenURL gate: Android 11+ package visibility can report false even with a browser installed.
    try {
        await Linking.openURL(PORTFOLIO_URL);
    } catch (error) {
        console.error('Error opening portfolio:', error);
        Alert.alert('Unable to open link', PORTFOLIO_URL);
    }
};

export default function Settings() {
    const { theme, preference, setPreference } = useTheme();
    const insets = useSafeAreaInsets();
    const [permissions, setPermissions] = useState({});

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

    const requestPermission = async ({ id, label, request }) => {
        try {
            const result = await request();
            setPermissions((previous) => ({ ...previous, [id]: result }));
            if (!result.granted && result.canAskAgain === false) {
                Alert.alert(
                    `${label} access is blocked`,
                    'Enable it from the system settings.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open settings', onPress: openSystemSettings },
                    ]
                );
            }
        } catch (error) {
            console.error(`Error requesting ${id} permission:`, error);
            Alert.alert('Permission error', `Could not request ${label.toLowerCase()} access.`);
        }
    };

    const cardStyle = [styles.card, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }];

    return (
        <ScrollView
            style={{ backgroundColor: theme.background }}
            contentContainerStyle={[styles.content, { paddingTop: insets.top + 20 }]}
        >
            <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">Settings</Text>

            <View style={cardStyle}>
                <Text style={[styles.cardTitle, { color: theme.text }]} accessibilityRole="header">Permissions</Text>
                {PERMISSIONS.map((item) => {
                    const permission = permissions[item.id];
                    const status = describePermission(permission, theme);
                    const canRequest = !permission?.granted && permission?.canAskAgain !== false;
                    return (
                        <View key={item.id} style={[styles.permission, { backgroundColor: theme.surfaceAlt }]}>
                            <View style={styles.permissionHeader}>
                                <MaterialCommunityIcons name={item.icon} size={22} color={theme.accent} />
                                <Text style={[styles.permissionLabel, { color: theme.text }]}>{item.label}</Text>
                                <View style={[styles.badge, { backgroundColor: status.background }]}>
                                    <Text style={[styles.badgeText, { color: status.color }]}>{status.text}</Text>
                                </View>
                            </View>
                            {permission?.canAskAgain === false && !permission.granted && (
                                <Text style={[styles.hint, { color: theme.subtext }]}>
                                    Access was permanently denied. Enable it from the system settings.
                                </Text>
                            )}
                            {canRequest && (
                                <View style={styles.action}>
                                    <Boton text={`Request ${item.label.toLowerCase()} access`} onPress={() => requestPermission(item)} />
                                </View>
                            )}
                        </View>
                    );
                })}
                <View style={styles.action}>
                    <Boton text="Open system settings" variant="secondary" onPress={openSystemSettings} />
                </View>
            </View>

            <View style={cardStyle}>
                <Text style={[styles.cardTitle, { color: theme.text }]} accessibilityRole="header">Theme</Text>
                <View style={[styles.segmented, { backgroundColor: theme.surfaceAlt }]} accessibilityRole="radiogroup">
                    {THEME_OPTIONS.map(({ value, label }) => {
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
                                <Text style={[styles.segmentText, { color: isSelected ? theme.onPrimary : theme.text }]}>{label}</Text>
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
                <Text style={[styles.footerLinkText, { color: theme.link }]}>Portafolio del desarrollador</Text>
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
