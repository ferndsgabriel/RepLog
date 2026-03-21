import { UserTypes } from "@/src/types/userTypes";
import { supabase } from "../supabase";

export async function getCurrentUserProfile() {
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
            .from('profiles')
            .select('*, user_profile(*)')  
            .eq('user_id', user.id)
            .maybeSingle();

        if (error) {
            console.log(error);
            throw new Error('Erro ao buscar usuário');
        }
        return { data};
    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error:'Erro desconhecido ao buscar perfil do usuário'
        };
    }
}

export async function getUserByEmail(email: string) {
    try {
        const { data, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('email', email)
            .maybeSingle();

        if (error) {
            console.log(error.message);
            throw new Error('Erro ao buscar usuário por email');
        }

        return {data};

    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error: 'Erro desconhecido ao buscar usuário por email'
        };
    }
}

export async function createUser(data: UserTypes) {
    try {
        const { data: userData, error } = await supabase
            .from('profiles')
            .insert(data)
            .select()
            .single();

        if (error) {
            console.log(error);
            throw new Error('Erro ao criar usuário');
        }

        return {data: userData};
    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error: 'Erro desconhecido ao criar usuário'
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
        
        const { error } = await supabase.auth.admin.deleteUser(user.id);
        
        if (error) {
            console.log(error.message);
            throw new Error('Erro ao deletar conta');
        }
        
        await supabase.auth.signOut();
        
        return { success: true};
    } catch (error) {
        console.log(error);
        return { 
            success: false, 
            error: 'Erro desconhecido ao deletar conta'
        };
    }
}

export async function updateCurrentUserProfile(data: Partial<UserTypes>) {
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
            .from('profiles')
            .update(data)
            .eq('user_id', user.id)
            .select()
            .single();

        if (error) {
            console.log(error.message);
            throw new Error('Erro ao atualizar perfil');
        }

        return { data: updatedData, error: null };
    } catch (error) {
        console.log(error);
        return { 
            data: null, 
            error: 'Erro desconhecido ao atualizar perfil'
        };
    }
}