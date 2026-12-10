import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View, Linking } from 'react-native';
import { CameraView, Camera } from 'expo-camera';
import Boton from '../components/boton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from "expo-image-picker";
import validUrl from 'valid-url';
import { useTheme } from '../ThemeContext';
import * as Clipboard from 'expo-clipboard';
import { HISTORY_KEY_PREFIX } from '../storageKeys';
import { isWifiPayload } from '../utils/wifi';
import { ToastAndroid, Platform } from 'react-native';


export default function App() {
    const { theme } = useTheme();

    const [hasPermission, setHasPermission] = useState(null);
    const [scanned, setScanned] = useState(true);
    const [scannedData, setScannedData] = useState({ type: null, data: null, date: null });
    const [firstTime, setFirstTime] = useState(true);

    const copyToClipboard = async (data) => {
        if (data) {
            await Clipboard.setStringAsync(data);
            if (Platform.OS === 'android') {
                ToastAndroid.show('Copied!', ToastAndroid.SHORT);
            }
        }
    };

    useEffect(() => {
        (async () => {
            const { status } = await Camera.requestCameraPermissionsAsync();
            setHasPermission(status === 'granted');
        })();
    }, []);

    const handleBarCodeScanned = async ({ type, data }) => {
        setScanned(true);
        setFirstTime(false);
        setScannedData({ type, data });
        const key = `${HISTORY_KEY_PREFIX}${data}`;
        try {
            const currentDate = new Date();
            await AsyncStorage.setItem(key, JSON.stringify({ data, date: currentDate }));
        } catch (error) {
            console.error('Error storing data in AsyncStorage:', error);
        }
    };

    const isUrl = (url) => !isWifiPayload(url) && validUrl.isUri(url);

    const handleLinkPress = (url) => {
        if (isUrl(url)) Linking.openURL(url);
    };

    const pickImage = async () => {
        const permissionResult =
            await ImagePicker.requestMediaLibraryPermissionsAsync();

        if (!permissionResult.granted) {
            alert("Permission to access gallery is required!");
            return;
        }

        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: false,
            quality: 1,
        });

        if (result && result.assets?.[0]?.uri) {
            try {
                const scannedResults = await Camera.scanFromURLAsync(
                    result.assets[0].uri
                );

                const dataNeeded = scannedResults[0].data;
                setScanned(true);
                setFirstTime(false);
                setScannedData({ type: scannedResults[0].type, data: dataNeeded });

                const key = `${HISTORY_KEY_PREFIX}${dataNeeded}`;
                const currentDate = new Date();
                await AsyncStorage.setItem(key, JSON.stringify({ data: dataNeeded, date: currentDate }));

            } catch (error) {
                setScannedData({ type: null, data: "No QR Code Found" });
                setTimeout(() => setScannedData({ type: null, data: null }), 4000);
            }
        }
    };

    const renderCamera = () => {
        if (!scanned) {
            return (
                <View style={[styles.cameraContainer, { borderColor: theme.accent, backgroundColor: theme.surfaceAlt }]}>
                    <CameraView
                        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
                        barcodeScannerSettings={{ barcodeTypes: ['qr', 'pdf417'] }}
                        style={styles.camera}
                    />
                </View>
            );
        } else {
            return (
                <>
                    <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">Welcome to the Scanner App!</Text>
                    <Text style={[styles.paragraph, styles.intro, { color: theme.subtext }]}>Scan a QR code to start.</Text>
                    <View style={[styles.scanTextContainer, { backgroundColor: theme.card, borderColor: theme.border, shadowColor: theme.shadow }]}>
                        <Text style={[styles.cardTitle, { color: theme.text }]}>
                            {firstTime ? 'Welcome!' : 'Code has been scanned!'}
                        </Text>
                        <Text style={[styles.paragraph, { color: theme.subtext }]}>
                            {firstTime ? 'Press one button below to start scanning' : 'Data scanned: '}
                        </Text>
                        {isUrl(scannedData.data) ? (
                            <TouchableOpacity
                                style={[styles.dataBox, { backgroundColor: theme.surfaceAlt }]}
                                onPress={() => handleLinkPress(scannedData.data)}
                                accessibilityRole="link"
                            >
                                <Text style={[styles.link, { color: theme.link }]}>
                                    {scannedData.data}
                                </Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={scannedData.data ? [styles.dataBox, { backgroundColor: theme.surfaceAlt }] : null}
                                onPress={() => copyToClipboard(scannedData.data)}
                                accessible={Boolean(scannedData.data)}
                                accessibilityRole="button"
                                accessibilityHint="Copies the scanned text"
                            >
                                <Text style={[styles.dataText, { color: theme.text }]}>{scannedData.data}</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </>
            );
        }
    };

    if (hasPermission === null) return <View style={{ backgroundColor: theme.background, flex: 1 }} />;

    if (hasPermission === false) {
        return (
            <View style={[styles.container, { backgroundColor: theme.background }]}>
                <Text style={[styles.text, { color: theme.text }]}>Camera permission not granted</Text>
                <Boton
                    text="Grant Camera Permission"
                    onPress={async () => {
                        const { status } = await Camera.requestCameraPermissionsAsync();
                        setHasPermission(status === 'granted');
                    }}
                />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: theme.background }]}>
            {renderCamera()}
            {scanned && <Boton onPress={() => setScanned(false)} disabled={scanned} text='Open camera for a new scan' />}
            {!scanned && <Boton onPress={() => setScanned(true)} disabled={scanned} text='Close cam' variant='secondary' />}
            {scanned && <Boton onPress={pickImage} text='Select a code from gallery' variant='secondary' />}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    title: { fontSize: 26, fontWeight: '800', marginBottom: 8, paddingHorizontal: 24, textAlign: 'center' },
    intro: { paddingHorizontal: 24 },
    paragraph: { fontSize: 16, lineHeight: 22, marginBottom: 24, textAlign: 'center' },
    cameraContainer: { marginTop: '20%', width: '92%', aspectRatio: 0.7, overflow: 'hidden', marginBottom: 14, borderWidth: 2, borderRadius: 24 },
    scanTextContainer: { width: '86%', minHeight: 230, maxHeight: 320, overflow: 'hidden', borderRadius: 20, borderWidth: 1, padding: 20, marginBottom: 24, alignItems: 'center', justifyContent: 'center', elevation: 3, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.12, shadowRadius: 12 },
    cardTitle: { fontSize: 22, fontWeight: '700', marginBottom: 12, textAlign: 'center' },
    dataBox: { alignSelf: 'stretch', minHeight: 48, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, justifyContent: 'center' },
    dataText: { fontSize: 16, textAlign: 'center' },
    camera: { flex: 1 },
    text: { fontSize: 16, marginBottom: 16, paddingHorizontal: 24, textAlign: 'center' },
    link: { fontSize: 16, textAlign: 'center', textDecorationLine: 'underline' },
});