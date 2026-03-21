import { signIn, signOut } from '@ademhatay/expo-google-signin';
import { useRouter } from 'expo-router';
import { createContext, useCallback, useEffect, useState } from "react";
import { Toast } from 'react-native-toast-message-ts';
import LoadingData from "../components/ui/loading/loadingData";
import { createUser, getUserByEmail, updateCurrentUserProfile } from "../lib/database/user";
import { supabase } from "../lib/supabase";
import { UserTypes } from "../types/userTypes";

interface AuthContextProps {
    isAuthenticated: boolean;
    user: UserTypes | null;
    loading: boolean;
    handleGoogleSingOut: () => Promise<void>;
    handleGoogleSingIn: () => Promise<void>;
    handleValidateUser: () => Promise<void>;
}

interface AuthProviderProps {
    children: React.ReactNode;
}

type GoogleAuthData = {
    displayName: string;
    id: string;
    idToken: string;
    profilePictureUrl: string;
};


export const AuthContext = createContext({} as AuthContextProps);

export default function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<UserTypes | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_, session) => {
            if (session?.user) {
                try {
                    const dbUser = await getUserByEmail(session.user.email!) as { data: UserTypes | null; error: string | null };
                    setUser(dbUser.data);
                } catch (error) {
                    console.log(error);
                    Toast.error('Erro ao buscar usuário');
                    return 
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return () => subscription.unsubscribe();
    }, []);

    const handleGoogleSingIn = useCallback(async () => {
        try {
            setLoading(true);

            const googleUser = await signIn({
                serverClientId: process.env.EXPO_PUBLIC_CLIENT_WEB || '',
                iosClientId: process.env.EXPO_PUBLIC_CLIENT_IOS || '',
            }) as GoogleAuthData;

            if (!googleUser.idToken) {
                throw new Error('Não foi possível obter o token do Google');
            }

            const { data: authData, error: authError} = await supabase.auth.signInWithIdToken({                                            
                provider: 'google',
                token: googleUser.idToken,
            });


            if (authError){
                throw new Error('Erro ao fazer login com Google');
            }

            const {data:getByDB, error:semcomentarios} = await getUserByEmail(googleUser.id);

            if (getByDB.data) {
                setUser(getByDB.data);
                router.replace(getByDB.data.is_verified ? '/(protected)/home' : '/(auth)/validate');
            } else {
                const newUser: UserTypes = {
                    name: googleUser.displayName || '',
                    photo: googleUser.profilePictureUrl || '',
                    created_at: new Date(),
                    updated_at: new Date(),
                    is_verified: false,
                    email: googleUser.id
                };

                const responseCreateUser = await createUser(newUser);
                
                if (responseCreateUser.data) {
                    setUser(newUser);
                    router.replace('/(auth)/validate');
                }else if (responseCreateUser.error){
                    throw new Error(responseCreateUser.error);
                }
                
            }
        } catch (error) {
            throw new Error('Erro ao fazer login com Google');
        } finally {
            setLoading(false);
        }
    }, [router]);

    const handleGoogleSingOut = useCallback(async () => {
        try {
            setLoading(true);
            await signOut(); 
            await supabase.auth.signOut(); 
            setUser(null);
            router.replace('/(auth)/login');
        } catch (error) {
            console.log('Erro ao deslogar:', error);
        } finally {
            setLoading(false);
        }
    }, [router]);

    const handleValidateUser = useCallback(async () => {
        if (!user) return;
        
        try {
            const data: Partial<UserTypes> = { is_verified: true, updated_at: new Date() };

            const response = await updateCurrentUserProfile(data) as any;
            const updatedUser = response?.data?.[0];
            
            if (updatedUser) {
                setUser(updatedUser);
            }
            router.replace('/(protected)/home');
        } catch (error) {
            console.log('Erro ao validar:', error);
        }
    }, [user, router]);

    if (loading) return <LoadingData />;

    return (
        <AuthContext.Provider value={{
            isAuthenticated: !!user && user.is_verified === true,
            user,
            loading,
            handleGoogleSingIn,
            handleGoogleSingOut,
            handleValidateUser,
        }}>
            {children}
        </AuthContext.Provider>
    );
}