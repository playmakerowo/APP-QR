import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import React, { useState } from 'react';
import { useTheme } from '../ThemeContext';

export default function QRCodeGenerator() {
    const { theme } = useTheme();

    const [qrValue, setQRValue] = useState('');
    const [isActive, setIsActive] = useState(false);
    const [tempInputValue, setTempInputValue] = useState('');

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

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, width: '100%', backgroundColor: theme.background }}
            behavior="padding"
            keyboardVerticalOffset={80}
        >
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <View style={[styles.wrapper, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}>
                    <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">QR Maker</Text>
                    <View style={styles.qrCode}>
                        {tempInputValue && (
                            <View
                                style={[styles.qrFrame, { backgroundColor: theme.qrBackground, borderColor: theme.accent }]}
                                accessible
                                accessibilityRole="image"
                                accessibilityLabel="Generated QR code"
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
                            placeholder="Enter text or URL"
                            placeholderTextColor={theme.subtext}
                            selectionColor={theme.accent}
                            accessibilityLabel="Enter text or URL"
                            value={qrValue}
                            onChangeText={handleInputChange}
                        />
                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: theme.primary }]}
                            onPress={handleButtonPress}
                            activeOpacity={0.8}
                            accessibilityRole="button"
                        >
                            <Text style={[styles.buttonText, { color: theme.onPrimary }]}>Generate</Text>
                        </TouchableOpacity>
                    </View>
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
});
