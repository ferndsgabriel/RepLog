import ProfileButton from '@/src/components/ui/buttons/ProfileButton';
import TermsOfUseModal from '@/src/components/ui/modal/childrens/termsOfUseModal';
import DefaultCustomModal from '@/src/components/ui/modal/default/defaultCustomModal';
import CardContainer from '@/src/components/ui/others/CardContainer';
import CustomView from '@/src/components/ui/others/CustomView';
import { AuthContext } from '@/src/context/authContext';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import Ionicons from '@expo/vector-icons/Ionicons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useContext, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Toast } from 'react-native-toast-message-ts';



export default function ProfileScreen() {
  const text = useThemeColor({}, 'text');
  const main = useThemeColor({}, 'main');
  const { user, handleGoogleSingOut } = useContext(AuthContext);
  const red = useThemeColor({}, 'red');
  const redLight = useThemeColor({}, 'redLight');
  const [showTermsModal, setShowTermsModal] = useState(false);

  const togleTermsModal = useCallback (()=>{
    setShowTermsModal(prev => !prev);
  },[setShowTermsModal]);

  const handleDeleteAccount = () => {
    Toast.success('Success!', 'Your account has been deleted');
  };

  const testeToast = () => {
    Toast.info('Mantenha pressionado para excluir sua conta, a ação é irreversível.');
  };

  return (
    <CustomView gap={24}>
      <CardContainer align="flex-start" flexDirection='row' gap={24}>
          <Image style={[styles.img, { borderColor: main }]} source={{ uri: user?.photo }}  />
          <View style={styles.containerNameAndEmail} >
            <Text style={[styles.Name, { color: text }]}>{user?.name}</Text>
            <Text style={[styles.Email, { color: text }]}>{user?.email}</Text>
            <Text style={[styles.Status, { color: text }]}>Status da conta: {user?.is_verified ? 'Verificada' : 'Não verificada'}</Text>
          </View>
      </CardContainer>

      <CardContainer align='flex-start' gap={2}>
        <Text style={[styles.configTitle, { color: text }]}>Suporte</Text>
        <ProfileButton icon={Ionicons} iconName="document-text-outline" text="Política de privacidade" subtext="Políticas do app"
        onPress={togleTermsModal} />
      </CardContainer>

      <CardContainer align='flex-start' gap={2}>
        <Text style={[styles.configTitle, { color: text }]}>Conta</Text>
        <ProfileButton icon={MaterialIcons} iconName="logout" text="Sair da conta" subtext="Fazer logout do app" onPress={handleGoogleSingOut} />
        <ProfileButton icon={FontAwesome} iconName="trash-o" text="Excluir conta" subtext="Excluir permanentemente" 
        backgroundColor={redLight} color={red} onPress={testeToast} />
      </CardContainer>


      <DefaultCustomModal title="Termos de uso" visible={showTermsModal} onRequestClose={togleTermsModal}>
        <TermsOfUseModal/>
      </DefaultCustomModal>
    </CustomView>
  );
}

const styles = StyleSheet.create({
  img:{
    width:64,
    height:64,
    borderRadius:50,
    borderWidth:4,
  },
  containerNameAndEmail:{
    flexDirection:'column',
    gap:4
  },
  Name:{
    fontSize:18,
    fontWeight:'bold'
  },
  Email:{
    fontSize:12,
    opacity:0.7
  },
  Status:{
    fontSize:12,
    opacity:0.7
  },
  configTitle:{
    fontSize:16,
    fontWeight:'bold',
    opacity:0.6,
  },
});
