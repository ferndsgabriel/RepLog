import { useThemeColor } from "@/src/hooks/use-theme-color";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { StyleSheet, Text, TouchableOpacity, TouchableOpacityProps, View } from "react-native";
import GoogleSVG from "../../../assets/svg/others/google.svg";

interface GoogleSignInProps extends TouchableOpacityProps{
}
export default function GoogleSignIn({...rest}:GoogleSignInProps){

    const color = useThemeColor({}, 'text');
    const borderColor = useThemeColor({}, 'borderColor');

    return(
        <TouchableOpacity {...rest} style={[styles.containerButton, {borderColor}]}>

            <View style={styles.logoAndText}>

                <GoogleSVG width={32} height={32}/>

                <Text style={[{color}, styles.TextStyle]}>
                    Continue com o Google
                </Text>

            </View>
            <MaterialIcons name="navigate-next" style={{color, opacity:0.5}} size={18} />

        </TouchableOpacity>
    )
}

const styles = StyleSheet.create({
    containerButton:{
        display:'flex',
        flexDirection:'row',
        alignItems:'center',
        justifyContent:'space-between',
        borderWidth:1,
        padding:16,
        borderRadius:8
    },
    logoAndText:{
        display:'flex',
        flexDirection:'row',
        alignItems:'center',
        gap:12
    },
    TextStyle:{
        fontSize:16
    }
})