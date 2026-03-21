import { useThemeColor } from "@/src/hooks/use-theme-color";
import AntDesign from '@expo/vector-icons/AntDesign';
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View } from "react-native";
import StylizedIcon from "../icons/stylizedIcon";


interface ProfileButtonProps extends TouchableOpacityProps{
    icon:React.ComponentType<any>;
    iconName: string;
    text: string;
    subtext: string;
    backgroundColor?: string;
    color?: string;
}


export default function ProfileButton({ icon, iconName, text, subtext, backgroundColor, color, ...props }: ProfileButtonProps) {
    const textColor = useThemeColor({}, 'text');
    const titleColor = color && typeof color === 'string' ? color : textColor;

    return (
        <TouchableOpacity style={styles.buttonContainer} {...props}>
            <View style={styles.buttonTextAndIconContainer}>
                <StylizedIcon Icon={icon} name={iconName} backgroundColor={backgroundColor} color={color}/>
                <View style={styles.buttonTextsContainer}>
                <Text style={[styles.buttonText, { color: titleColor }]}>{text}</Text>
                <Text style={[styles.buttonSubtext, { color: textColor }]}>{subtext}</Text>
                </View>
            </View>
            <AntDesign name="right" size={12} color={textColor} style={styles.buttonArrow}/>
        </TouchableOpacity>
    )
}


const styles = StyleSheet.create({
    buttonContainer:{
        flexDirection:'row',
        gap:12,
        alignItems:'flex-start',
        justifyContent:'space-between',
        width:'100%',
        paddingVertical:16,
        paddingHorizontal:4,
    },
    buttonTextAndIconContainer:{
        flexDirection:'row',
        gap:12,
        alignItems:'center',
    },
    buttonTextsContainer:{
        flexDirection:'column',
        gap:2,
    },
    buttonText:{
        fontSize:18,
    },
    buttonSubtext:{
        fontSize:12,
        opacity:0.7,
    },
    buttonArrow:{
        alignSelf:'center'
    }
});