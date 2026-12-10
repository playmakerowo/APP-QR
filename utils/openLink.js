import { Alert, Linking } from 'react-native';

// Opening a scanned link is always confirmed first: a QR can point anywhere.
export const confirmOpenUrl = (url, t) => {
    Alert.alert(
        t('links.openTitle'),
        t('links.openBody', { url }),
        [
            { text: t('common.cancel'), style: 'cancel' },
            {
                text: t('links.open'),
                onPress: async () => {
                    try {
                        await Linking.openURL(url);
                    } catch (error) {
                        console.error('Error opening link:', error, url);
                        Alert.alert(t('links.failedTitle'), t('links.failedBody'));
                    }
                },
            },
        ]
    );
};
