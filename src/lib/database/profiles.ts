import { ProfileTypes } from "@/src/types/profileTypes";
import { supabase } from "../supabase";

export async function getProfileByUser() {
    try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError) {
            console.log(authError);
            throw new Error('Erro ao buscar usuário atual');
        }
        
        if (!user) {
            throw new Error('Usuário não está logado');
        }

        const { data, error } = await supabase
            .from('user_profile')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle();

        if (error) {
            console.log(error);
            throw new Error('Erro ao buscar perfil do usuário');
        }

        return { data};
    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error: 'Erro desconhecido ao buscar perfil do usuário'
        };
    }
}

export async function createProfile(data: ProfileTypes) {
    try {
        const { data: profileData, error } = await supabase
            .from('user_profile')
            .insert(data)
            .select()
            .single();

        if (error) {
            console.log(error);
            throw new Error('Erro ao criar perfil');
        }

        return { data: profileData };
    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error: 'Erro desconhecido ao criar perfil'
        };
    }
}

export async function deleteCurrentUserAccount() {
    try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError) {
            console.log(authError.message);
            throw new Error('Erro ao buscar usuário');
        }
        
        if (!user) {
            throw new Error('Usuário não está logado');
        }

        const { data, error } = await supabase
            .from('user_profile')
            .delete()
            .eq('user_id', user.id)
            .select();

        if (error) {
            console.log(error.message);
            throw new Error('Erro ao deletar perfil');
        }

        return { data };
    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error: 'Erro desconhecido ao deletar perfil'
        };
    }
}

export async function updateProfileByUser(data: Partial<ProfileTypes>) {
    try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (authError) {
            console.log(authError.message);
            throw new Error('Erro ao buscar usuário');
        }
        
        if (!user) {
            throw new Error('Usuário não está logado');
        }

        const { data: updatedData, error } = await supabase
            .from('user_profile')
            .update(data)
            .eq('user_id', user.id)
            .select()
            .single();

        if (error) {
            console.log(error.message);
            throw new Error('Erro ao atualizar perfil');
        }

        return { data: updatedData };
    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error: 'Erro desconhecido ao atualizar perfil'
        };
    }
}