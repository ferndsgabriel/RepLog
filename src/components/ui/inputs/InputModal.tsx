import { useThemeColor } from "@/src/hooks/use-theme-color";
import { useState } from "react";
import { StyleSheet, Text, TextInput, TextInputProps, View } from "react-native";


interface InputModalProps extends TextInputProps {
    label: string;
    placeholder: string;
    icon?: React.ReactNode;
}

export default function InputModal({label, placeholder, icon, ...props}: InputModalProps) {
    
    const borderColor = useThemeColor({}, 'borderColor');
    const text = useThemeColor({}, 'text');
    const mainColor = useThemeColor({}, 'main');
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={styles.container}>

            <View style={styles.containerLabel}>
                {icon && <View>{icon}</View>}
                <Text style={{ color: text }}>{label}</Text>
            </View>

            <TextInput
                style={[styles.input, { borderColor: isFocused ? mainColor : borderColor, color: text, 
                    borderWidth: isFocused ? 2 : 1
                }]}
                placeholder={placeholder}
                placeholderTextColor={text}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                {...props}
            />

        </View>
    )
}



const styles = StyleSheet.create({
    container: {
        gap: 8,
        display:'flex',
        flexDirection:'column',
        width:'100%'
    },
    containerLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal:12,
        height:52
    }
})