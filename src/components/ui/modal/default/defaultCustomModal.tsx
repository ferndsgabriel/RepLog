import { useThemeColor } from '@/src/hooks/use-theme-color';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Modal, ModalProps, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface DefaultCustomModalProps extends ModalProps{
    title:string;
    onRequestClose?: () => void;
    children?: React.ReactNode;
}


export default function DefaultCustomModal({ 
    title, 
    onRequestClose, 
    children, 
    visible,
    ...rest 
}: DefaultCustomModalProps) {
    
    const color = useThemeColor({}, 'text');
    const backgroundColor = useThemeColor({}, 'background');
    const borderColor = useThemeColor({}, 'borderColor');

    return (
        <Modal 
            visible={visible}
            transparent={true} 
            animationType="fade" 
            onRequestClose={onRequestClose}
            {...rest}>

            <TouchableOpacity style={styles.ModalBackground} onPress={onRequestClose}/>

            <View style={styles.modalContainer} >
                <View style={[styles.ModalFather, { borderColor: color, backgroundColor }]}>
                    <View style={[styles.header, { borderColor }]}>
                        <Text style={[styles.headerTitle, { color }]}>{title}</Text> 
                        <TouchableOpacity onPress={onRequestClose}>
                            <AntDesign name="close" size={16} color={color} style={{opacity:0.5}}/>
                        </TouchableOpacity>
                    </View>
                    <ScrollView  
                        showsVerticalScrollIndicator={true}
                    >
                        {children}
                    </ScrollView>
                </View>
            </View>
            
        </Modal>
    );
}



const styles = StyleSheet.create({
    modalContainer:{
        display:'flex',
        alignItems:'center',
        justifyContent:'center',
        height:'100%',
        position:'relative',
        padding:20,
    },

    ModalBackground:{
        height:'100%',
        width:'100%',
        backgroundColor:'rgba(0,0,0,0.5)',
        position:'absolute',
        top:0,
        left:0,
    },

    ModalFather:{
        width:'100%',
        height:'auto',
        maxHeight:'80%',
        borderRadius:10,
        overflow: 'hidden',
        flex: 1,
    },
    header:{
        flexDirection:'row',
        justifyContent:'space-between',
        alignItems:'center',
        padding:10,
        borderBottomWidth:1,
    },
    headerTitle:{
        fontSize:16,
        fontWeight:'bold',
    },
    content:{
        height:'auto',
    }
})