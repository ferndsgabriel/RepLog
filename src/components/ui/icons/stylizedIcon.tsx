import { useThemeColor } from "@/src/hooks/use-theme-color";
import { StyleSheet, View } from "react-native";


interface ContainerSize {
    size?: number;
    iconSize?: number;
    backgroundColor?: string;
    color?: string;
    Icon: React.ComponentType<any>;
    name: string; 
}

export default function StylizedIcon({
    size = 48,
    iconSize = 20,
    backgroundColor,
    color,  
    Icon,
    name
}: ContainerSize) {

    const background = backgroundColor || useThemeColor({}, 'mainLight');
    const iconColor = color || useThemeColor({}, 'main');

    return (
        <View style={[
            styles.container,
            { width: size, height: size, backgroundColor: background }
        ]}>
            <Icon name={name} size={iconSize} color={iconColor} />
        </View>
    );
}

const styles = StyleSheet.create({ 
    container: { 
        borderRadius: '100%', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        padding: 4,
    }, 
});