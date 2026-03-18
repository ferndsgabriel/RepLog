import { UserTypes } from "@/src/types/userTypes";
import { supabase } from "../supabase";

export async function getUserByGoogleId(google_id: string) {
    const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('google_id', google_id)
        .maybeSingle()

    if (error) {
        console.log(error);
        return null;
    }

    return data;
}

export async function createUser(data:UserTypes) {
    try {
        const response = await supabase.from('users').insert(data).select();
        return response;
    } catch (error) {
        console.log(error);
        return null;
    }
}


export async function deleteUser(user_id: string) {
    try {
        const response = await supabase.from('users').delete().eq('user_id', user_id).select();
        console.log(response);
        return response;
    } catch (error) {
        console.log(error);
        return null;
    }
}

export async function updateUser(user_id:string, data:Partial<UserTypes>) {
    try {
        const response = await supabase.from('users').update(data).eq('user_id', user_id).select();
        console.log('update', response);
        return response;
    } catch (error) {
        console.log(error);
        return null;
    }
}