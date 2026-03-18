import { useThemeColor } from "@/src/hooks/use-theme-color";
import { FontAwesome } from "@expo/vector-icons";
import { useEffect, useRef } from "react";
import { Animated, Easing, StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View } from "react-native";

interface GreenButtonProps extends TouchableOpacityProps {
    title: string;
    icon?: React.ReactNode;
    isLoading?: boolean;
}

export default function GreenButton({title, icon, isLoading, disabled, ...rest}: GreenButtonProps){

    const main = useThemeColor({}, 'main');
    const spinValue = useRef(new Animated.Value(0)).current;


    useEffect(() => {
        const animation = Animated.loop(
            Animated.timing(spinValue, {
                toValue: 1,
                duration: 2000,
                easing: Easing.linear,
                useNativeDriver: true,
            })
        );
        
        animation.start();
        return () => {
        animation.stop();
        };
    }, []);

    const spin = spinValue.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg']
    });

    return (
        <>
            {isLoading ? (
                <View style={styles.loadingContainer}>
                    <Animated.View style={{ transform: [{ rotate: spin }] }}>
                        <FontAwesome name="spinner" size={24} color={main} />
                    </Animated.View>
                </View>
            ):(
                <TouchableOpacity {...rest} style={[styles.button, disabled && styles.buttonDisabled, { backgroundColor:main}]}>
                    {icon && <View>{icon}</View>}
                    <Text style={styles.text}>{title}</Text>
                </TouchableOpacity>
            )}
        </>
    )
}


const styles = StyleSheet.create({
    loadingContainer:{
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        padding: 16,
    },
    button:{
        padding: 16,
        borderRadius: 8,
        width: '100%',
        display: 'flex',
        flexDirection: 'row',
        gap: 16,
        alignItems: 'center',
        justifyContent: 'center',
    },
    buttonDisabled:{
        opacity: 0.6,
    },
    text:{
        fontWeight:'bold',
        color: 'white',
    }
})