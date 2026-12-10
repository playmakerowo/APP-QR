//import { TouchableOpacity, StyleSheet, Text } from "react-native-web";
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { useTheme } from '../ThemeContext';


export default function Boton ({onPress, text="Boton", variant="primary"}){
    const { theme } = useTheme();
    const isSecondary = variant === 'secondary';

    return(
        <TouchableOpacity
            style={[
                styles.areatocable,
                isSecondary
                    ? { backgroundColor: theme.primarySoft, borderColor: theme.accent }
                    : [styles.elevated, { backgroundColor: theme.primary, borderColor: theme.primary, shadowColor: theme.shadow }],
            ]}
            onPress={onPress}
            activeOpacity={0.8}
            accessibilityRole="button"
        >
            <Text style={[styles.buttonText, { color: isSecondary ? theme.onPrimarySoft : theme.onPrimary }]}>{text}</Text>
        </TouchableOpacity>
    )
}

const styles = StyleSheet.create(
    {
        areatocable:{
            width: '80%',
            minHeight: 50,
            paddingHorizontal: 20,
            paddingVertical: 12,
            borderRadius: 14,
            borderWidth: 1,
            marginVertical: 6,
            alignItems: 'center',
            justifyContent: 'center',
        },
        elevated: {
            elevation: 3,
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.2,
            shadowRadius: 8,
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '700',
            textAlign: 'center',
        }
    }
)
