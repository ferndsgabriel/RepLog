import GreenButton from "@/src/components/ui/buttons/GreenButton";
import WhiteButton from "@/src/components/ui/buttons/WhiteButton";
import CustomInput from "@/src/components/ui/inputs/CustomInput";
import TermsOfUseModal from "@/src/components/ui/modal/childrens/termsOfUseModal";
import DefaultCustomModal from "@/src/components/ui/modal/default/defaultCustomModal";
import CardContainer from "@/src/components/ui/others/CardContainer";
import CustomView from "@/src/components/ui/others/CustomView";
import { AuthContext } from "@/src/context/authContext";
import { useThemeColor } from "@/src/hooks/use-theme-color";
import { deleteCurrentUserAccount } from "@/src/lib/database/user";
import AntDesign from '@expo/vector-icons/AntDesign';
import Feather from '@expo/vector-icons/Feather';
import Checkbox from 'expo-checkbox';
import { Redirect } from "expo-router";
import { useCallback, useContext, useState } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import Icon from "../../assets/svg/replog/IconGreen.svg";


export default function Validatecreen() {
  
  const color = useThemeColor({}, 'text');
  const main = useThemeColor({}, 'main');
  const { user } = useContext(AuthContext)
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [isChecked, setChecked] = useState(false);
  const [isLoadingCancel, setIsLoadingCancel] = useState(false);
  const [isLoadingValidate, setIsLoadingValidate] = useState(false);
  
  const {handleGoogleSingOut, handleValidateUser} = useContext(AuthContext)

  if (!user) {
    return <Redirect href="/(auth)/login"/>;
  }

  const togleTermsModal = useCallback (()=>{
    setShowTermsModal(prev => !prev);
  },[setShowTermsModal]);


  const handleCancel = async () =>{
    setIsLoadingCancel(true);
    try {
      await deleteCurrentUserAccount();
      await handleGoogleSingOut();
      
    } catch (error) {
      console.log('Erro ao fazer logout, tentando novamente...');
    } finally {
      setIsLoadingCancel(false);
    }
  }

  const handleValidate = async () =>{
    setIsLoadingValidate(true)
    try {
      await handleValidateUser();
    } catch (error) {
      console.log('Erro ao validar usuário, tente novamente.');
    } finally {
      setIsLoadingValidate(false)
    }
  }
  

  return(
    <CustomView gap={24}>

      <Icon width={100} height={100} />

      <View style={styles.containerTexts}>
        <Text style={[{ color }, styles.title]}>
          Confirme seu cadastro
        </Text>
        <Text style={[{ color }, styles.description]}>
          Verfique os termos e clique no botão abaixo para confirmar seu cadastro
        </Text>      
      </View>
      
      <CardContainer align="center" justify="center" gap={24}>
          <Image style={[styles.img, { borderColor: main }]} source={{ uri: user?.photo }}  />

          <View style={[{}, styles.inputs]}>
            <CustomInput label="Nome" value={user?.name || ''} pointerEvents="none" 
            icon={<Feather name="user" color={main} size={24} />} editable={false}/>

            <CustomInput label="Email" value={user?.email || ''} pointerEvents="none" 
            icon={<Feather name="mail" color={main} size={24} />} editable={false}/>
            
          </View>
      </CardContainer>

      <CardContainer gap={24} align="flex-start">
        <View style={styles.titleTermsContainer}>
          <Feather name="shield" size={24} color={main} />
          <Text style={[{ color }, styles.titleTerms]}>Termos</Text>
        </View>

        <View style={styles.termsContainer}>
          <View style={styles.termsRow}>
            <Checkbox value={isChecked}onValueChange={setChecked} style={[styles.termsCheckbox,{borderColor:main}]}
            color={isChecked ? main : ''} />
            <Text style={[styles.termsPropsText, {color}]}>
              Li e aceito os <Text style={{ color: main, textDecorationLine: 'underline' }} onPress={togleTermsModal}>Termos de uso</Text> do RepLog</Text>
          </View>
        </View>
      </CardContainer>

      <View style={styles.containerButtons}>

        <GreenButton title="Confirmar e criar conta" disabled={!isChecked || isLoadingCancel} 
        onPress={handleValidate} isLoading={isLoadingValidate}/>

        <WhiteButton title="Cancelar" icon={<AntDesign name="arrow-left" size={16} color={color} />} isLoading={isLoadingCancel} 
        onPress={handleCancel} disabled={isLoadingValidate}/>
        
      </View>
      
      <DefaultCustomModal title="Termos de uso" visible={showTermsModal} onRequestClose={togleTermsModal}>
        <TermsOfUseModal/>
      </DefaultCustomModal>
    </CustomView>
  )
}



const styles = StyleSheet.create({
  containerTexts:{
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  title:{
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  description:{
    fontSize: 14,
    fontWeight: 'normal',
    textAlign: 'center',
  },
  dataContainer:{
    display: 'flex',
    width: '100%',
    alignItems: 'center',
    gap: 16,
  },
  img:{
    width:80,
    height:80,
    borderRadius:50,
    borderWidth:4,
  },
  inputs:{
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  termsContainer:{
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  termsRow:{
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  termsCheckbox:{
    width:16,
    height:16,
  },
  titleTermsContainer:{
    display: 'flex',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  titleTerms:{
    fontSize: 16,
    fontWeight: 'bold',
  },
  termsPropsContainer:{
    display: 'flex',
    flexDirection: 'row',
    gap: 4,
  },
  termsPropsText:{
    fontSize: 12,
    fontWeight: 'normal',
  },
  testButton: {
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  testButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  containerButtons:{
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    width: '100%',
  }
})