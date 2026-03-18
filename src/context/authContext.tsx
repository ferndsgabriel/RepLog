import { GoogleSignin } from "@react-native-google-signin/google-signin";
import { useRouter } from 'expo-router';
import { createContext, useCallback, useEffect, useState } from "react";
import LoadingData from "../components/ui/loading/loadingData";
import { createUser, getUserByGoogleId, updateUser } from "../lib/database/user";
import { UserTypes } from "../types/userTypes";

interface AuthContextProps {
    isAuthenticated: boolean;
    user: UserTypes | null;
    loading: boolean;
    handleSingOut: () => Promise<void>;
    handleGoogleSingIn: () => Promise<void>;
    handleValidateUser: () => Promise<void>;
}

interface AuthProviderProps {
    children: React.ReactNode;
}

type GoogleAuthData = {
    idToken: string;
    scopes: string[];
    serverAuthCode: string;
    user: {
        email: string;
        familyName: string;
        givenName: string;
        id: string;
        name: string;
        photo: string;
    };
};

export const AuthContext = createContext({} as AuthContextProps);

export default function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<UserTypes | null>(null);
    const [isConnected, setIsConnected] = useState(false);
    const [loading, setLoading] = useState(true);

    const router = useRouter();
    
    // configuro as credenciais
    useEffect(() => {
        console.log('Configurando Google Sign-In...');
        try {
            GoogleSignin.configure({
                offlineAccess: true,
                iosClientId: process.env.EXPO_PUBLIC_CLIENT_IOS,
                webClientId: process.env.EXPO_PUBLIC_CLIENT_WEB,
            });
            setIsConnected(true);
        } catch (error) {
            console.log('Erro ao configurar as credenciais');
        }
    },[]);

    // verifico se o usuario existe
    const handleUserExists = useCallback(async (googleData: GoogleAuthData | null) => {

        if (!googleData) {
            console.log('Erro ao logar, tente novamente.');
            return;
        }

        try {
            const getByDB = await getUserByGoogleId(googleData.user.id);

            if (getByDB) {
                setUser(getByDB);
                if (getByDB.is_verified) {
                    router.replace('/(tabs)/test'); 
                } else {
                    router.replace('/(auth)/validate');
                }
            } else {
                const newUser: UserTypes = {
                    name: `${googleData.user.givenName} ${googleData.user.familyName}`,
                    photo: googleData.user.photo || '',
                    created_at: new Date(),
                    updated_at: new Date(),
                    google_id: googleData.user.id,
                    is_verified: false,
                    email: googleData.user.email
                };

                const responseCreateUser = await createUser(newUser);
                if (responseCreateUser?.status === 201) {
                    setUser(newUser);
                    router.replace('/(auth)/validate');
                }
            }
        } catch (error) {
            console.log('Erro ao processar usuário:', error);
            return;
        }
        
    },[setUser, router, getUserByGoogleId, createUser]);

    // fazer login ou registrar
    const handleGoogleSingIn = useCallback(async () => {

        const hasPlayServices = await GoogleSignin.hasPlayServices();

        if (!hasPlayServices) {
            console.log("Google Play Services indisponível");
            return;
        }
        try {
            const response = await GoogleSignin.signIn() as { data: GoogleAuthData };
            await handleUserExists(response.data);
        } catch (error) {
            console.log('Erro ao logar, tente novamente.');
            return;
        }


    }, [handleUserExists]);

    // função para quebrar o token e deslogar
    const handleSingOut = useCallback(async () => {
        console.log('Deslogando...');
        try {
            await GoogleSignin.revokeAccess();
            await GoogleSignin.signOut();
            router.replace('/(auth)/login');
        } catch (error) {
            console.log(error);
            console.log('erro ao deslogar');
        }
    },[router, setUser]);

    //função para verificar se o user está logado
    useEffect(() => {

        if (!isConnected) return;

        const handleUserLogged = async () => {
            try {
                const isThereUser = GoogleSignin.getCurrentUser();
                if (isThereUser === null){
                    setUser(null);
                    setLoading(false);
                    return
                }else{
                    const response = await GoogleSignin.signInSilently()  as { data: GoogleAuthData };
                    const getByDB = await getUserByGoogleId(response.data.user.id);
                    if (getByDB) {
                        setUser(getByDB);
                        if (getByDB.is_verified) {
                            router.replace('/(tabs)/test'); 
                        } else {
                            router.replace('/(auth)/validate');
                        }
                    }
                }
                
            } catch (error) {
                console.log('erro ao verificar login', error);
            }finally{
                setLoading(false);
            }
        }

        handleUserLogged();

    },[isConnected]);

    // validar o usuário
    const handleValidateUser = useCallback(async()=>{
        if (!user) return;

        const userId = user.user_id as string;

        const data:Partial<UserTypes> = {
            is_verified: true,
        }

        try {
            const response = await updateUser(userId, data) as any;
            const newUser = (response?.data?.[0]);
            if (newUser) {
                console.log('User updated', newUser);
                setUser(newUser);
            }
            router.replace('/(tabs)/test')
        } catch (error) {
            console.log(error);
        }
        
    },[user])

    if (loading) return <LoadingData />;

    return (
        <AuthContext.Provider value={{
            isAuthenticated: !!user && user.is_verified === true,
            user,
            loading,
            handleGoogleSingIn,
            handleSingOut,
            handleValidateUser,
        }}>
            {children}
        </AuthContext.Provider>
    );
}