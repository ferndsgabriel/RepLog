import { useThemeColor } from "@/src/hooks/use-theme-color";
import { Picker } from '@react-native-picker/picker';
import { useState } from "react";
import { StyleSheet, Text, TextInputProps, View } from "react-native";

interface SelectOption<T = string> {
    label: string;
    value: T;
}

interface SelectModalProps<T = string> extends Omit<TextInputProps, 'value' | 'onChangeText'> {
    label: string;
    placeholder: string;
    icon?: React.ReactNode;
    options: SelectOption<T>[];
    selectedValue?: T;
    onValueChange?: (value: T, itemIndex: number) => void;
    enabled?: boolean;
    mode?: 'dialog' | 'dropdown';
    prompt?: string;
    error?: string;
    required?: boolean;
}

export default function SelectModal<T = string>({ 
    label, 
    placeholder, 
    icon, 
    options, 
    selectedValue,
    onValueChange,
    enabled = true,
    mode = 'dropdown',
    prompt,
    error,
    required = false,
    ...props 
}: SelectModalProps<T>) {
    
    const borderColor = useThemeColor({}, 'borderColor');
    const text = useThemeColor({}, 'text');
    const backgroundColor = useThemeColor({}, 'background');
    const mainColor = useThemeColor({}, 'main');
    const [isFocused, setIsFocused] = useState(false);

    return (
        <View style={styles.container}>

            <View style={styles.containerLabel}>
                {icon && <View>{icon}</View>}
                <Text style={{ color: text }}>{label}</Text>
            </View>

            <View style={[
                styles.pickerContainer,
                { 
                    borderColor: borderColor,
                    backgroundColor: enabled ? 'transparent' : 'rgba(0,0,0,0.05)'
                }
            ]}>
                <Picker
                    selectedValue={selectedValue}
                    onValueChange={(itemValue, itemIndex) => {
                        if (onValueChange) {
                            onValueChange(itemValue as T, itemIndex);
                        }
                    }}
                    enabled={enabled}
                    mode={mode}
                    prompt={prompt}
                    dropdownIconColor={text}
                    style={[
                        styles.selectContainer,
                        { color: selectedValue ? text : borderColor }
                    ]}
                    {...props as any} 
                >
                    
                    {options.map((option, index) => (
                        <Picker.Item 
                            key={`${option.value}-${index}`} 
                            label={option.label} 
                            value={option.value}
                            color={text}
                            style={{ backgroundColor }}
                        />
                    ))}
                </Picker>
            </View>
        </View>
    );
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
    selectContainer: {
        borderWidth: 1,
        borderRadius: 12,
        paddingHorizontal:12,
        height:52
    },
    pickerContainer: {
        borderWidth: 1,
        borderRadius: 12,
        overflow: 'hidden',
    },
    picker: {
        height: 50,
        width: '100%',
    },
    errorText: {
        fontSize: 12,
        marginTop: 2,
        marginLeft: 4,
    },
});

// Extensão de tipos úteis para casos comuns
export type StringSelectOption = SelectOption<string>;
export type NumberSelectOption = SelectOption<number>;
export type BooleanSelectOption = SelectOption<boolean>;

// Exemplo de uso:
// const [selectedCity, setSelectedCity] = useState('sp');
// 
// <SelectModal
//   label="Cidade"
//   placeholder="Selecione uma cidade"
//   options={[
//     { label: 'São Paulo', value: 'sp' },
//     { label: 'Rio de Janeiro', value: 'rj' }
//   ]}
//   selectedValue={selectedCity}
//   onValueChange={(value) => setSelectedCity(value)}
//   required
// />