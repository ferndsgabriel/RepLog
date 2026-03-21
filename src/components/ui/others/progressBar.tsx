import { useThemeColor } from "@/src/hooks/use-theme-color";
import { StyleSheet, View } from "react-native";



interface ProgressBarProps {
    progress?: number;
    backgroundColor?: string;
    barColor?: string;
}

export default function ProgresBar({ progress = 50, backgroundColor: customBackgroundColor, barColor: customBarColor }: ProgressBarProps) {

    const backgroundColor = customBackgroundColor || useThemeColor({}, 'mainLight');
    const bar = customBarColor || useThemeColor({}, 'main');

    return (
        <View style={[styles.container, { backgroundColor }]}>
            <View style={[styles.bar, { width: `${progress}%`, backgroundColor: bar }]} />
        </View>
    );
}


const styles = StyleSheet.create({
    container:{
        height:8,
        borderRadius:5,
        position:'relative',
        overflow:'hidden',
    },
    bar:{
        height:'100%',
        position:'absolute',
        left:0,
        top:0,
    }
});