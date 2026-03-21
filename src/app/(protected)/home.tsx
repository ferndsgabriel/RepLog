import GreenButton from "@/src/components/ui/buttons/GreenButton";
import StylizedIcon from "@/src/components/ui/icons/stylizedIcon";
import LoadingData from "@/src/components/ui/loading/loadingData";
import ToFillProfilesModal from "@/src/components/ui/modal/childrens/toFillProfilesModal";
import DefaultCustomModal from "@/src/components/ui/modal/default/defaultCustomModal";
import CardContainer from "@/src/components/ui/others/CardContainer";
import CustomView from "@/src/components/ui/others/CustomView";
import ProgresBar from "@/src/components/ui/others/progressBar";
import { useThemeColor } from "@/src/hooks/use-theme-color";
import { ProfileTypes } from "@/src/types/profileTypes";
import { benefits } from "@/src/utils/data";
import { calculateMacros, getActivityLevelLabel, getGoalLabel, MacrosData } from "@/src/utils/profileCalculations";
import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import FontAwesome6 from '@expo/vector-icons/FontAwesome6';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import Octicons from '@expo/vector-icons/Octicons';
import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, useColorScheme, View } from "react-native";
import MainDark from "../../assets/svg/replog/mainDark.svg";
import MainLight from "../../assets/svg/replog/mainLight.svg";
import { getProfileByUser } from "../../lib/database/profiles";

export default function HomeScreen() {
    const [isLoading, setIsLoading] = useState(true);
    const [profile, setProfile] = useState<ProfileTypes | null>(null);
    const [macros, setMacros] = useState<MacrosData | null>(null);

    const theme = useColorScheme();
    const main = useThemeColor({}, 'main');
    const mainLight = useThemeColor({}, 'mainLight');
    const text = useThemeColor({}, 'text');
    const red = useThemeColor({}, 'red');
    const redLight = useThemeColor({}, 'redLight');
    const orange = useThemeColor({}, 'orange');
    const orangeLight = useThemeColor({}, 'orangeLight');
    const yellow = useThemeColor({}, 'main');
    const yellowLight = useThemeColor({}, 'mainLight');

    

    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        const getProfileData = async () => {
        try {
            setIsLoading(true);
            const profileData = await getProfileByUser();

            if (profileData) {
            const macrosData = calculateMacros({
                target_caloric: profileData.target_caloric,
                goal: profileData.goal
            });
            setMacros(macrosData);
            setProfile(profileData);
            } else {
            setProfile(null);
            setMacros(null);
            }
        } catch (error) {
            console.log(error);
            setProfile(null);
            setMacros(null);
        } finally {
            setIsLoading(false);
        }
        };

        getProfileData();
    }, []);


    const togleModal = useCallback(() => {
        setModalVisible(!modalVisible);
    }, [modalVisible, setModalVisible]);

    const returnToFillProfilesModal = useCallback((data: ProfileTypes | null) => {
        if (data && data.target_caloric && data.goal) {
        const macrosData = calculateMacros({
            target_caloric: data.target_caloric,
            goal: data.goal
        });

        setMacros(macrosData);
        setProfile(data);
        } else {
        setProfile(null);
        setMacros(null);
        }
    }, []);

    if (isLoading) {
        return <LoadingData />;
    }

return (
    <CustomView gap={24}>
        {profile ? (
            <>
            <CardContainer backgroundColor={theme === 'dark' ? '' : mainLight} align="flex-start" gap={26}>
                <View style={styles.targetTitleContainer}>
                <StylizedIcon
                    size={46}
                    iconSize={24}
                    Icon={Octicons}
                    name='flame'
                    backgroundColor={main}
                    color={'white'}
                />
                <Text style={[styles.targetTitle, { color: text }]}>Calorias diarias</Text>
                </View>

                <View style={styles.targetDatasContainer}>
                <View style={styles.targetCaloriesContainer}>
                    <Text style={[styles.targetCaloriesTitle, { color: main }]}>
                    {profile.target_caloric}
                    </Text>
                    <Text style={[styles.targetCaloriesUnit, { color: text }]}>
                    Kcal
                    </Text>
                </View>
                <Text style={{ color: text }}>
                    Meta diária para <Text style={{ color: main }}>{getGoalLabel(profile.goal)}</Text>
                </Text>
                </View>
            </CardContainer>

            {macros && (
                <CardContainer align="flex-start" gap={36}>
                <Text style={[styles.macrosTitle, { color: text }]}>
                    Macronutrientes
                </Text>

                <View style={styles.macrosContainer}>
                    {/* Proteina */}
                    <View style={styles.macroItemContainer}>
                    <View style={styles.macroItemRowOne}>
                        <View style={styles.macroIconAndTextContainer}>
                        <StylizedIcon
                            size={36}
                            iconSize={18}
                            Icon={MaterialCommunityIcons}
                            name='food-steak'
                            backgroundColor={redLight}
                            color={red}
                        />
                        <Text style={[styles.macroText, { color: text }]}>Proteína</Text>
                        </View>
                        <Text style={[styles.gramText, { color: text }]}>{macros.protein.grams}g</Text>
                    </View>
                    <ProgresBar backgroundColor={redLight} barColor={red} progress={macros.protein.percentage} />
                    <Text style={[styles.percentageText, { color: text }]}>{macros.protein.percentage}% das calorias</Text>
                    </View>

                    {/* Carbo */}
                    <View style={styles.macroItemContainer}>
                    <View style={styles.macroItemRowOne}>
                        <View style={styles.macroIconAndTextContainer}>
                        <StylizedIcon
                            size={36}
                            iconSize={16}
                            Icon={FontAwesome6}
                            name='wheat-awn'
                            backgroundColor={orangeLight}
                            color={orange}
                        />
                        <Text style={[styles.macroText, { color: text }]}>Carboidratos</Text>
                        </View>
                        <Text style={[styles.gramText, { color: text }]}>{macros.carbs.grams}g</Text>
                    </View>
                    <ProgresBar backgroundColor={orangeLight} barColor={orange} progress={macros.carbs.percentage} />
                    <Text style={[styles.percentageText, { color: text }]}>{macros.carbs.percentage}% das calorias</Text>
                    </View>

                    {/* Gordura */}
                    <View style={styles.macroItemContainer}>
                    <View style={styles.macroItemRowOne}>
                        <View style={styles.macroIconAndTextContainer}>
                        <StylizedIcon
                            size={36}
                            iconSize={16}
                            Icon={Feather}
                            name='droplet'
                            backgroundColor={yellowLight}
                            color={yellow}
                        />
                        <Text style={[styles.macroText, { color: text }]}>Gordura</Text>
                        </View>
                        <Text style={[styles.gramText, { color: text }]}>{macros.fat.grams}g</Text>
                    </View>
                    <ProgresBar backgroundColor={yellowLight} barColor={yellow} progress={macros.fat.percentage} />
                    <Text style={[styles.percentageText, { color: text }]}>{macros.fat.percentage}% das calorias</Text>
                    </View>
                </View>
                </CardContainer>
            )}

            <CardContainer align="flex-start" gap={36}>
                <Text style={[styles.profileTitle, { color: text }]}>Seu perfil</Text>

                <View style={styles.dataContainer}>
                {/* age */}
                <View style={styles.dataInfo}>
                    <Text style={[styles.dataTextInfo, { color: text }]}>Idade</Text>
                    <Text style={[styles.dataTextValue, { color: text }]}>{profile.age} anos</Text>
                </View>

                {/* sex */}
                <View style={styles.dataInfo}>
                    <Text style={[styles.dataTextInfo, { color: text }]}>Sexo</Text>
                    <Text style={[styles.dataTextValue, { color: text }]}>{profile.sex == 'male' ? 'Masculino' : 'Feminino'}</Text>
                </View>

                {/* height */}
                <View style={styles.dataInfo}>
                    <Text style={[styles.dataTextInfo, { color: text }]}>Altura</Text>
                    <Text style={[styles.dataTextValue, { color: text }]}>{profile.height} cm</Text>
                </View>

                {/* weight */}
                <View style={styles.dataInfo}>
                    <Text style={[styles.dataTextInfo, { color: text }]}>Peso</Text>
                    <Text style={[styles.dataTextValue, { color: text }]}>{profile.weight} kg</Text>
                </View>

                {/* activity level */}
                <View style={styles.dataInfo}>
                    <Text style={[styles.dataTextInfo, { color: text }]}>Nível de atividade</Text>
                    <Text style={[styles.dataTextValue, { color: text }]}>{getActivityLevelLabel(profile.activity_level)}</Text>
                </View>

                {/* goal */}
                <View style={styles.dataInfo}>
                    <Text style={[styles.dataTextInfo, { color: text }]}>Objetivo</Text>
                    <Text style={[styles.dataTextValue, { color: text }]}>{getGoalLabel(profile.goal)}</Text>
                </View>
                </View>
            </CardContainer>

            <GreenButton title="Atualizar informações" onPress={togleModal} />
            </>
        ) : (
            <>
            {theme === 'light' ?
                <MainLight width={60} height={60} /> :
                <MainDark width={60} height={60} />
            }

            <StylizedIcon Icon={FontAwesome5} name="calculator" size={110} color={main} iconSize={42} />

            <View style={styles.calculatorTextContainer}>
                <Text style={[styles.calculatorTitle, { color: text }]}>Calcule sua dieta</Text>
                <Text style={[styles.calculatorDescription, { color: text }]}>
                Preencha suas informações para calcular suas necessidades diárias de calorias e macronutrientes.
                </Text>
            </View>

            <CardContainer align="flex-start">
                <View style={styles.benefitsContainer}>
                {benefits && benefits.map((item, index: number) => (
                    <View key={index} style={styles.benefitItems}>
                    <StylizedIcon Icon={item.icon.icon} name={item.icon.name} size={32} color={main} iconSize={16} />
                    <Text style={[styles.benefitText, { color: text }]}>
                        {item.description}
                    </Text>
                    </View>
                ))}
                </View>
            </CardContainer>

            <GreenButton title="Preencher informações" onPress={togleModal} />
            </>
        )}

        <DefaultCustomModal title="Suas informações" visible={modalVisible} onRequestClose={togleModal}>
            <ToFillProfilesModal onClose={togleModal} onSaveDate={returnToFillProfilesModal} data={profile} />
        </DefaultCustomModal>
        </CustomView>
    );
}

const styles = StyleSheet.create({
    calculatorTextContainer: {
        display: 'flex',
        flexDirection: 'column',
        maxWidth: 300,
        gap: 4,
    },
    calculatorTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center'
    },
    calculatorDescription: {
        fontSize: 12,
        textAlign: 'center'
    },
    benefitsContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: 18,
    },
    benefitItems: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    benefitIconContainer: {
        backgroundColor: 'red',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        width: 28,
        height: 28,
        borderRadius: '100%',
    },
    benefitText: {
        fontSize: 14,
    },

    //if profiles
    targetTitleContainer: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    targetTitle: {
        fontSize: 16,
    },
    targetDatasContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 12,
        width: '100%',
    },
    targetCaloriesContainer: {
        display: 'flex',
        flexDirection: 'row',
        alignSelf: 'center',
        gap: 4,
    },
    targetCaloriesTitle: {
        fontSize: 42,
        fontWeight: 'bold',
    },
    targetCaloriesUnit: {
        fontSize: 16,
        opacity: 0.4,
        fontWeight: 'bold',
        marginTop: 16,
        alignSelf: 'center'
    },
    macrosTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    macrosContainer: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
    },
    macroItemContainer: {
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
    },
    macroItemRowOne: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 12,
    },
    macroIconAndTextContainer: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    macroText: {
        fontSize: 14,
    },
    gramText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    percentageText: {
        fontSize: 12,
        opacity: 0.6,
    },
    profileTitle: {
        fontSize: 16,
    },
    dataContainer: {
        display: 'flex',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    dataInfo: {
        display: 'flex',
        flexDirection: 'column',
        alignSelf: 'flex-start',
        justifyContent: 'space-between',
        width: '48%',
        gap: 2
    },
    dataTextInfo: {
        fontSize: 12,
        opacity: 0.7,
    },
    dataTextValue: {
        fontSize: 14,
        fontWeight: '500',
    }
})