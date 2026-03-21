import LoadingData from '@/src/components/ui/loading/loadingData';
import CardContainer from '@/src/components/ui/others/CardContainer';
import { AuthContext } from '@/src/context/authContext';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useContext, useState } from 'react';
import { StyleSheet, Text, useColorScheme, View } from 'react-native';
import { Toast } from 'react-native-toast-message-ts';
import MainDark from "../../assets/svg/replog/mainDark.svg";
import MainLight from "../../assets/svg/replog/mainLight.svg";
import GoogleSignIn from '../../components/ui/buttons/GoogleSignIn';
import CustomView from '../../components/ui/others/CustomView';
import { useThemeColor } from '../../hooks/use-theme-color';

export default function LoginScreen() {


  const theme = useColorScheme();
  const mainColor = useThemeColor({}, 'main');
  const color = useThemeColor({}, 'text');
  const [isLoading, setIsLoading] = useState(false);
  const {handleGoogleSingIn} = useContext(AuthContext);

  const appList = [
    {
      atv: 'Calcular dieta',
    },
    {
      atv: 'Registrar cargas',
    },
    {
      atv: 'Acompanhar sua evolução',
    },
    {
      atv: 'Receber sugestões com IA',
    },
  ]

  const handleGoogleButton = async () =>{
    setIsLoading(true);
    try {
      await handleGoogleSingIn();
    } catch (error) {
      console.log('here', error);
      Toast.error(error as string);
    }finally{
      setIsLoading(false);
    }
  }

  return (
      <CustomView gap={36}>
        
        {isLoading && (
          <LoadingData/>
        )}
        
        {theme === 'light' ? 
          <MainLight width={200} height={200}/> : 
          <MainDark  width={200} height={200}/>
        }  

        <CardContainer>
          <View style={styles.Card}>
            <GoogleSignIn onPress={handleGoogleButton}/>
            <Text style={[styles.CardText, {color}]} >
              Toque em <Text style={{color:mainColor}}>"Continue com o Google"</Text> para fazer login. Se você ainda não possui uma conta, será direcionado para criá-la.
            </Text>
          </View>
        </CardContainer>

        <View style={styles.ContainerList}>

          <Text style={[styles.ListTitle, {color}]}>
            No <Text style={[{color:mainColor}]}>RepLog</Text> você pode:
          </Text>

          <View style={styles.ListItemsContainer}>
            {appList.map((item, index) => (
              <View key={index} style={styles.ListItems}>
                <MaterialCommunityIcons name="check-circle" color={mainColor} size={18} />
                <Text  style={[{color}]} >{item.atv}</Text>
              </View>
            ))}
          </View>

        </View>

      </CustomView>
    );
}

const styles = StyleSheet.create({
  Card:{
    display:'flex',
    flexDirection:'column',
    gap:16
  },
  CardText:{
    fontSize:13,
    textAlign:'center'
  },
  ContainerList:{
    width:'100%',
    display:'flex',
    flexDirection:'column',
    gap:20
  },
  ListTitle:{
    fontSize:14,
    fontWeight:'bold'
  },
  ListItemsContainer:{
    display:'flex',
    flexDirection:'column',
    gap:8
  },  
  ListItems:{
    display:'flex',
    flexDirection:'row',
    alignItems:'center',
    gap:8
  }
});