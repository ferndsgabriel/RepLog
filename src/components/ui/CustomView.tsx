import React from 'react';
import { StyleSheet, View, ViewProps } from "react-native";
import { useThemeColor } from "../../hooks/use-theme-color";

interface CustomViewProps extends ViewProps{
    children:React.ReactNode;
    align?: "center" | "flex-start" | "flex-end" | "baseline" | "stretch";
    justify?: "center" | "flex-start" | "flex-end" | "space-between" | "space-around" | "space-evenly";
    gap?:number
}

export default function CustomView({children, align = 'center', justify = 'center', gap = 12,...rest}:CustomViewProps){

    const backgroundColor = useThemeColor({}, 'background');
    return(
        <View  style={[{backgroundColor, alignItems:align, justifyContent:justify, gap}, styles.container]}
        {...rest}>
            {children}
        </View>
    )
}

const styles = StyleSheet.create({
    container:{
        height:'100%',
        width:'100%',
        display:'flex',
        flexDirection:'column',
        padding:24
    }
})