import { StyleSheet, View, ViewProps } from "react-native";

import { useThemeColor } from "../../../hooks/use-theme-color";



interface CardContainerProps extends ViewProps{

    children:React.ReactNode;
    align?: "center" | "flex-start" | "flex-end" | "baseline" | "stretch";
    justify?: "center" | "flex-start" | "flex-end" | "space-between" | "space-around" | "space-evenly";
    gap?: number;
    backgroundColor?: string;
    flexDirection?: "row" | "column";

}

export default function CardContainer({children, align = 'center', justify = 'center', gap = 0, backgroundColor: customBackgroundColor, flexDirection = 'column', ...rest}:CardContainerProps){
    const themeBackgroundColor = useThemeColor({}, 'backgroundCard');
    const backgroundColor = customBackgroundColor || themeBackgroundColor;
    return(
        <View  style={[{backgroundColor, alignItems: align, justifyContent: justify, gap, flexDirection}, styles.container]}
        {...rest}>
            {children}
        </View>
    )
}



const styles = StyleSheet.create({
    container:{
        width:'100%',
        display:'flex',
        padding:24,
        boxShadow: [
            {
                offsetX: 0,
                offsetY: 4,
                blurRadius: 5.46,
                spreadDistance: 0,
                color: 'rgba(0, 0, 0, 0.04)',
            },
        ],
        elevation:4,
        borderRadius:12
    }
})