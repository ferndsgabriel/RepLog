interface calculateBasalProps{
    age:number;
    gender:string;
    height:number;
    weight:number;
}

interface calculateMacrosProps{
    target_caloric:number,
    goal:string,
}

export interface MacrosData {
    protein: {
        percentage: number;
        grams: number;
    };
    carbs: {
        percentage: number;
        grams: number;
    };
    fat: {
        percentage: number;
        grams: number;
    };
}


export function calculateBasal({age, gender, height, weight}: calculateBasalProps) {
    if (gender === "male") {
        return Math.round((10 * weight) + (6.25 * height) - (5 * age) + 5);
    } else if (gender === "female") {
        return Math.round((10 * weight) + (6.25 * height) - (5 * age) - 161);
    } else {
        throw new Error("O Genero deve ser 'male' ou 'female'");
    }
}


export const activityMultipliers = {
    sedentary: 1.2,          
    lightlyActive: 1.375,    
    moderatelyActive: 1.55,  
    veryActive: 1.725,       
    extraActive: 1.9        
};

export const goalAdjustments = {
    loseFat: -500,
    loseWeight: -300,
    maintainWeight: 0,
    gainMuscle: 300,
    gainWeight: 500,
};

export const macroDistribution = {
    loseFat: { protein: 35, carbs: 35, fat: 30 },
    loseWeight: { protein: 30, carbs: 40, fat: 30 },
    maintainWeight: { protein: 25, carbs: 45, fat: 30 },
    gainMuscle: { protein: 30, carbs: 50, fat: 20 },
    gainWeight: { protein: 25, carbs: 55, fat: 20 },
};

export function calculateMacros({target_caloric, goal}: calculateMacrosProps){
    const macro = macroDistribution[goal as keyof typeof macroDistribution];

    const macrosData = {
        protein:{
            percentage: macro.protein,
            grams: Math.round(target_caloric * macro.protein / 400),
        },
        carbs:{
            percentage: macro.carbs,
            grams: Math.round(target_caloric * macro.carbs / 400),
        },
        fat:{
            percentage: macro.fat,
            grams: Math.round(target_caloric * macro.fat / 900),
        }
    }
    
    return macrosData as MacrosData;
}

export function getGoalLabel(goal: string) {
    const goalLabels = {
        loseFat:'Perder gordura',
        loseWeight: 'Perder peso',
        maintainWeight: 'Manter peso',
        gainMuscle: 'Ganhar massa muscular',
        gainWeight: 'Ganhar peso'
    };
    
    return goalLabels[goal as keyof typeof goalLabels] || goal;
}

export function getActivityLevelLabel(activityLevel: string) {
    const activityLevelLabels = {
        sedentary:'Sedentário',
        lightlyActive:'Levemente ativo',
        moderatelyActive:'Moderadamente ativo',
        veryActive:'Muito ativo',
        extraActive:'Extremamente ativo'
    };
    
    return activityLevelLabels[activityLevel as keyof typeof activityLevelLabels] || activityLevel;
}


