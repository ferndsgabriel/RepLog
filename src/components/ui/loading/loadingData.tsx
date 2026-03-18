import { useThemeColor } from '@/src/hooks/use-theme-color';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from "react-native";
import CustomView from "../CustomView";

    export default function LoadingData() {
    const spinValue = useRef(new Animated.Value(0)).current;
    const color = useThemeColor({}, 'main');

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
        <View style={styles.container}>
        <CustomView>
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <FontAwesome name="spinner" size={48} color={color} />
            </Animated.View>
        </CustomView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        justifyContent: 'center',
        alignItems: 'center',
        opacity:0.5
    }
});