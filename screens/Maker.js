import { useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Linking,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as MediaLibrary from 'expo-media-library';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../ThemeContext';
import { useLanguage } from '../LanguageContext';

const captureOptions = { format: 'png', quality: 1, result: 'tmpfile' };

export default function QRCodeGenerator() {
    const { theme } = useTheme();
    const { t } = useLanguage();

    const [qrValue, setQRValue] = useState('');
    const [isActive, setIsActive] = useState(false);
    const [tempInputValue, setTempInputValue] = useState('');
    const [busyAction, setBusyAction] = useState(null);
    const qrRef = useRef(null);

    const handleGenerateQRCode = () => {
        setIsActive(true);
    };

    const handleButtonPress = () => {
        setTempInputValue(qrValue);
        handleGenerateQRCode();
    };

    const handleInputChange = (text) => {
        setQRValue(text);
        setIsActive(false);
    };

    // view-shot may return a bare path on Android; native modules expect a file:// URI.
    const captureQr = async () => {
        const uri = await captureRef(qrRef, captureOptions);
        return uri.startsWith('file://') ? uri : `file://${uri}`;
    };

    const saveQr = async () => {
        if (!tempInputValue || busyAction) return;
        setBusyAction('save');
        try {
            // Write-only access is enough: the app only adds images, it never reads the library.
            const permission = await MediaLibrary.requestPermissionsAsync(true);
            if (!permission.granted) {
                Alert.alert(t('maker.permissionTitle'), t('maker.permissionBody'), [
                    { text: t('common.cancel'), style: 'cancel' },
                    {
                        text: t('settings.alerts.openSettings'),
                        onPress: () => Linking.openSettings().catch(() => {}),
                    },
                ]);
                return;
            }

            await MediaLibrary.Asset.create(await captureQr());
            Alert.alert(t('maker.saveSuccess'));
        } catch (error) {
            console.error('Error saving the QR image:', error);
            Alert.alert(t('maker.saveFailed'));
        } finally {
            setBusyAction(null);
        }
    };

    const shareQr = async () => {
        if (!tempInputValue || busyAction) return;
        setBusyAction('share');
        try {
            if (!(await Sharing.isAvailableAsync())) {
                Alert.alert(t('maker.shareUnavailable'));
                return;
            }

            await Sharing.shareAsync(await captureQr(), {
                mimeType: 'image/png',
                dialogTitle: t('maker.shareDialogTitle'),
                UTI: 'public.png',
            });
        } catch (error) {
            console.error('Error sharing the QR image:', error);
            Alert.alert(t('maker.shareFailed'));
        } finally {
            setBusyAction(null);
        }
    };

    const canExport = Boolean(tempInputValue) && !busyAction;
    const secondaryButton = {
        backgroundColor: theme.primarySoft,
        borderColor: theme.accent,
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, width: '100%', backgroundColor: theme.background }}
            behavior="padding"
            keyboardVerticalOffset={80}
        >
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <View style={[styles.wrapper, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}>
                    <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">{t('maker.title')}</Text>
                    <View style={styles.qrCode}>
                        {tempInputValue && (
                            <View
                                ref={qrRef}
                                collapsable={false}
                                style={[styles.qrFrame, { backgroundColor: theme.qrBackground, borderColor: theme.accent }]}
                                accessible
                                accessibilityRole="image"
                                accessibilityLabel={t('maker.qrLabel')}
                            >
                                <QRCode
                                    value={tempInputValue}
                                    size={220}
                                    color={theme.qrForeground}
                                    backgroundColor={theme.qrBackground}
                                />
                            </View>
                        )}
                    </View>
                    <View style={styles.inputButtonContainer}>
                        <TextInput
                            style={[styles.input, {
                                borderColor: theme.inputBorder,
                                color: theme.text,
                                backgroundColor: theme.surfaceAlt
                            }]}
                            placeholder={t('maker.inputPlaceholder')}
                            placeholderTextColor={theme.subtext}
                            selectionColor={theme.accent}
                            accessibilityLabel={t('maker.inputPlaceholder')}
                            value={qrValue}
                            onChangeText={handleInputChange}
                        />
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: theme.primary }]}
                            onPress={handleButtonPress}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                        >
                            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>{t('maker.generate')}</Text>
                        </TouchableOpacity>
                    </View>
                    {tempInputValue && (
                        <View style={styles.exportRow}>
                            <TouchableOpacity
                                style={[styles.exportButton, secondaryButton, !canExport && styles.exportButtonDisabled]}
                                onPress={saveQr}
                                disabled={!canExport}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                            >
                                {busyAction === 'save' ? (
                                    <ActivityIndicator size="small" color={theme.onPrimarySoft} />
                                ) : (
                                    <MaterialCommunityIcons name="download" size={18} color={theme.onPrimarySoft} />
                                )}
                                <Text style={[styles.exportButtonText, { color: theme.onPrimarySoft }]}>{t('maker.save')}</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.exportButton, secondaryButton, !canExport && styles.exportButtonDisabled]}
                                onPress={shareQr}
                                disabled={!canExport}
                                activeOpacity={0.8}
                                accessibilityRole="button"
                            >
                                {busyAction === 'share' ? (
                                    <ActivityIndicator size="small" color={theme.onPrimarySoft} />
                                ) : (
                                    <MaterialCommunityIcons name="share-variant" size={18} color={theme.onPrimarySoft} />
                                )}
                                <Text style={[styles.exportButtonText, { color: theme.onPrimarySoft }]}>{t('maker.share')}</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: '5%',
        width: '100%',
    },
    inputButtonContainer: {
        flexDirection: 'row',
        alignItems: 'stretch',
        gap: 8,
    },
    wrapper: {
        borderRadius: 20,
        borderWidth: 1,
        padding: 16,
        elevation: 3,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 20,
        width: '100%',
        justifyContent: 'center',
    },
    title: {
        fontSize: 30,
        fontWeight: '800',
        marginBottom: 12,
        textAlign: 'center',
    },
    input: {
        flex: 1,
        minHeight: 50,
        fontSize: 16,
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderWidth: 1,
        borderRadius: 14,
    },
    button: {
        minHeight: 50,
        paddingHorizontal: 18,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 14,
    },
    buttonText: {
        fontSize: 15,
        fontWeight: '700',
    },
    qrCode: {
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 260,
        marginBottom: 12,
    },
    qrFrame: {
        padding: 12,
        borderWidth: 2,
        borderRadius: 16,
    },
    exportRow: {
        flexDirection: 'row',
        gap: 8,
        marginTop: 10,
    },
    exportButton: {
        flex: 1,
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingHorizontal: 12,
        borderWidth: 1,
        borderRadius: 14,
    },
    exportButtonDisabled: {
        opacity: 0.5,
    },
    exportButtonText: {
        fontSize: 15,
        fontWeight: '700',
    },
});
