import { useThemeColor } from '@/src/hooks/use-theme-color';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useEffect, useRef } from 'react';
import { Animated, Easing } from "react-native";
import CustomView from '../others/CustomView';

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
        <CustomView>
            <Animated.View style={{ transform: [{ rotate: spin }] }}>
                <FontAwesome name="spinner" size={48} color={color} />
            </Animated.View>
        </CustomView>
    );
}

