import { AuthContext } from "@/src/context/authContext";
import { useThemeColor } from "@/src/hooks/use-theme-color";
import { ProfileTypes } from "@/src/types/profileTypes";
import { activityOptions, genderOptions, goalOptions } from "@/src/utils/data";
import { activityMultipliers, calculateBasal, goalAdjustments } from "@/src/utils/profileCalculations";
import Entypo from '@expo/vector-icons/Entypo';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useCallback, useContext, useEffect, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { createProfile, updateProfileByUser } from "../../../../lib/database/profiles";
import GreenButton from "../../buttons/GreenButton";
import WhiteButton from "../../buttons/WhiteButton";
import InputModal from "../../inputs/InputModal";
import SelectModal from "../../inputs/SelectModal";

interface ToFillProfilesModalProps {
    onClose: () => void;
    onSaveDate: (data: ProfileTypes | null) => void;
    data:ProfileTypes | null;
}


export default function ToFillProfilesModal({ onClose, onSaveDate, data }: ToFillProfilesModalProps) {

    const main = useThemeColor({}, 'main');
    const { user } = useContext(AuthContext);
    const [age, setAge] = useState<number>(18);
    const [height, setHeight] = useState<number>(175);
    const [weight, setWeight] = useState<number>(70);
    const [gender, setGender] = useState<string>(genderOptions[0].value);
    const [activityLevel, setActivityLevel] = useState<string>(activityOptions[0].value);
    const [goal, setGoal] = useState<string>(goalOptions[0].value);
    const [isLoadingCreate, setIsLoadingCreate] = useState<boolean>(false);

    useEffect(() => {
        if (data) {
            setAge(data.age);
            setHeight(data.height);
            setWeight(data.weight);
            setGender(data.sex);
            setActivityLevel(data.activity_level);
            setGoal(data.goal);
        }
    }, [data]);

    const handleSalve = useCallback(async() => {
        
        if (!user || !user.user_id) {
            return;
        }

        const BMR = calculateBasal({ height, weight, age, gender });
        const TDEE = BMR * activityMultipliers[activityLevel as keyof typeof activityMultipliers];
        const target_caloric = Math.round(TDEE + goalAdjustments[goal as keyof typeof goalAdjustments])

        const newProfile: ProfileTypes = {
            height,
            weight,
            age,
            sex: gender,
            activity_level: activityLevel,
            goal,
            target_caloric,
            created_at: new Date(),
            updated_at: new Date(),
            user_id: user.user_id,
        } 

        setIsLoadingCreate(true);
        try {

            if (data){
                const result = await updateProfileByUser(newProfile) as { data: ProfileTypes | null };
                return onSaveDate(newProfile);
            }else{
                const result = await createProfile(newProfile);
                const newData = result?.data?.[0] as ProfileTypes || null
                return onSaveDate(newData);
            }
        } catch (error) {
            console.log(error);
            return null;
        }finally{
            setIsLoadingCreate(false);
            onClose();
        }
        
    }, [onClose, user, height, weight, age, gender, activityLevel, goal, setIsLoadingCreate]);

    return (
        <View style={styles.container}>

            <ScrollView>

                <View style={styles.containerInputs} >

                    <InputModal
                        label="Idade"
                        placeholder="Ex: 25"
                        value={age ? age.toString() : ''}
                        keyboardType="number-pad"
                        onChangeText={(text) => {
                        const cleaned = text.replace(/[^0-9]/g, '');

                        if (cleaned === '') {
                            setAge(0); 
                        return;
                        }

                        let num = parseInt(cleaned);
                        if (num > 100) num = 100;

                        setAge(num);
                    }}
                    icon={<Feather name="user" size={16} color={main} />}
                    />

                    <SelectModal
                            options={genderOptions}
                            selectedValue={gender}
                            onValueChange={(value) => setGender(value)}
                            label="Gênero"
                            placeholder="Selecione"
                            icon={<FontAwesome name="venus-mars" size={16} color={main} />}
                        />
                        
                    <View style={styles.measuresContainer}>

                        <View style={styles.inputContainer}>

                            <InputModal
                                label="Altura (cm)"
                                placeholder="Ex: 175"
                                value={height ? height.toString() : ''}
                                keyboardType="number-pad"
                                onChangeText={(text) => {
                                    const cleaned = text.replace(/[^0-9]/g, '');
                                if (cleaned === '') {
                                setHeight(0);
                                return;
                                }

                                let num = parseInt(cleaned);
                                if (num > 300) num = 300;

                                setHeight(num);
                            }}
                            icon={<Entypo name="ruler" size={16} color={main} />}
                            />
                        </View>

                        <View style={styles.inputContainer}>
                            <InputModal
                                label="Peso (kg)"
                                placeholder="Ex: 70"
                                value={weight ? weight.toString() : ''}
                                keyboardType="number-pad"
                                onChangeText={(text) => {
                                const cleaned = text.replace(/[^0-9]/g, '');

                                if (cleaned === '') {
                                setWeight(0); 
                                return;
                                }

                                let num = parseInt(cleaned);
                                if (num > 500) num = 500;

                                setWeight(num);
                            }}
                            icon={<FontAwesome name="balance-scale" size={16} color={main} />}
                            />
                        </View>

                    </View>

                        <SelectModal
                            options={activityOptions}
                            selectedValue={activityLevel}
                            onValueChange={(value) => setActivityLevel(value)}
                            label="Nivel de atividade física"
                            placeholder="Selecione"
                            icon={<Feather name="activity" size={16} color={main} />}
                        />
                        
                        <SelectModal
                            options={goalOptions}
                            selectedValue={goal}
                            onValueChange={(value) => setGoal(value)}
                            label="Objetivo"
                            placeholder="Selecione"
                            icon={<Feather name="target" size={16} color={main} />}
                        />

                </View>

            </ScrollView>

            <View style={styles.buttonsContainer}>
                <GreenButton title="Calcular dieta" onPress={handleSalve} disabled={isLoadingCreate} isLoading={isLoadingCreate}/>
                <WhiteButton title="Cancelar" onPress={onClose} disabled={isLoadingCreate}/>
            </View>

        </View>
    )
}   


const styles = StyleSheet.create({
    container:{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 24,
    },
    containerInputs:{
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
    },
    measuresContainer: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
        justifyContent: 'space-between'
    },
    inputContainer: {
        flex: 1,
        maxWidth: '48%'
    },
    buttonsContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        marginTop: 12,
    }
})
