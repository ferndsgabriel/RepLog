
import { useThemeColor } from '@/src/hooks/use-theme-color';
import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import Octicons from '@expo/vector-icons/Octicons';

    

export const genderOptions = [
    { label: 'Masculino', value: 'male' },
    { label: 'Feminino', value: 'female' },
];

export const activityOptions = [
    { label: 'Sedentário', value: 'sedentary' },
    { label: 'Levemente ativo', value: 'lightlyActive' },
    { label: 'Moderadamente ativo', value: 'moderatelyActive' },
    { label: 'Muito ativo', value: 'veryActive' },
    { label: 'Extremamente ativo', value: 'extraActive' },
];

const benefitIconSize = 16;
const main = useThemeColor({}, 'main');

export const goalOptions = [
    { label: 'Perder gordura', value: 'loseFat' },
    { label: 'Perder peso', value: 'loseWeight' },
    { label: 'Manter peso', value: 'maintainWeight' },
    { label: 'Ganhar massa muscular', value: 'gainMuscle' },
    { label: 'Ganhar peso', value: 'gainWeight' },
];
export const benefits = [
    {
        description:'Cálculo preciso de calorias',
        icon:{
            icon:FontAwesome5,
            name:"calculator"
        }
    },
    {
        description:'Divisão de macronutrientes',
        icon:{
            icon:Feather,
            name:"target"
        }
    },
    {
        description:'Personalizado para seu objetivo',
        icon:{
            icon:Octicons,
            name:"goal"
        }
    }
]