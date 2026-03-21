import { useThemeColor } from "@/src/hooks/use-theme-color";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";

interface CustomInputProps extends TextInputProps {
    label: string;
    value: string;
    icon?: React.ReactNode;
}

export default function CustomInput({ label, value, icon, ...rest }: CustomInputProps) {

    
    const secundary = useThemeColor({}, 'background');
    const borderColor = useThemeColor({}, 'borderColor');
    const color = useThemeColor({}, 'text');

    return (
        <View style={[{ backgroundColor: secundary, borderColor  }, styles.container]}>

            {icon && <View style={styles.iconContainer}>{icon}</View>}

            <View style={styles.inputContainer}>
                <Text style={[styles.label, { color }]}>{label}</Text>
                <TextInput {...rest} numberOfLines={1}
                value={value} style={[styles.input, { color }]} />
            </View>
        </View>
    )
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingHorizontal: 12,
        paddingVertical: 8,
        borderRadius: 8,
        overflow: 'hidden',
        borderWidth: 1,
    },
    iconContainer: {
        width: 24,
        height: 24,
        alignItems: 'center',
        justifyContent: 'center',
    },
    inputContainer: {
        flexDirection: 'column',
        height: 46, 
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
    },
    label: {
        fontSize: 12,
        opacity: 0.8,
    },
    input: {
        fontSize: 14,
        color: 'black',
        padding: 0,
        margin: 0,
    }
});