import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";

export default function TermsOfUseModal() {
return (
        <View style={styles.container}>
            <ScrollView style={styles.container}>
                <View style={styles.contentArea}>
                    <Text style={styles.title}>Termos de Uso - RepLog</Text>

                    <Text style={styles.text}>
                        Última atualização: [coloque a data]
                    </Text>

                    <Text style={styles.sectionTitle}>1. Aceitação dos Termos</Text>
                    <Text style={styles.text}>
                        Ao utilizar o aplicativo RepLog, você concorda com estes Termos de Uso.
                        Caso não concorde, recomendamos que não utilize o aplicativo.
                    </Text>

                    <Text style={styles.sectionTitle}>2. Sobre o Aplicativo</Text>
                    <Text style={styles.text}>
                        O RepLog é um aplicativo que permite registrar informações pessoais e
                        físicas, como peso, altura e dados relacionados à saúde, com o objetivo
                        de calcular métricas como o metabolismo basal e acompanhar a evolução do usuário.
                    </Text>

                    <Text style={styles.sectionTitle}>3. Dados Coletados</Text>
                    <Text style={styles.text}>
                        Para o funcionamento do aplicativo, coletamos e armazenamos:
                        {"\n"}- Nome
                        {"\n"}- E-mail
                        {"\n"}- URL da foto de perfil
                        {"\n"}- Peso
                        {"\n"}- Altura
                        {"\n"}- Informações relacionadas ao uso do aplicativo
                    </Text>

                    <Text style={styles.text}>
                        Esses dados são utilizados exclusivamente para fornecer e melhorar as funcionalidades do aplicativo.
                    </Text>

                    <Text style={styles.sectionTitle}>4. Uso das Informações</Text>
                    <Text style={styles.text}>
                        As informações fornecidas são utilizadas para:
                        {"\n"}- Cálculo de metabolismo basal
                        {"\n"}- Acompanhamento de evolução física
                        {"\n"}- Personalização da experiência do usuário
                    </Text>

                    <Text style={styles.sectionTitle}>5. Responsabilidade do Usuário</Text>
                    <Text style={styles.text}>
                        O usuário é responsável pela veracidade das informações fornecidas.
                        O RepLog não se responsabiliza por resultados incorretos decorrentes
                        de dados inseridos de forma inadequada.
                    </Text>

                    <Text style={styles.sectionTitle}>6. Limitação de Responsabilidade</Text>
                    <Text style={styles.text}>
                        O RepLog não substitui orientação médica ou nutricional profissional.
                        Os dados e sugestões fornecidos têm caráter informativo.
                    </Text>

                    <Text style={styles.sectionTitle}>7. Propriedade Intelectual</Text>
                    <Text style={styles.text}>
                        Todo o conteúdo do aplicativo, incluindo design, código e funcionalidades,
                        é de propriedade do RepLog, sendo proibida sua reprodução sem autorização.
                    </Text>

                    <Text style={styles.sectionTitle}>8. Segurança</Text>
                    <Text style={styles.text}>
                        Nos esforçamos para proteger seus dados, mas não podemos garantir segurança
                        absoluta contra falhas ou ataques externos.
                    </Text>

                    <Text style={styles.sectionTitle}>9. Alterações nos Termos</Text>
                    <Text style={styles.text}>
                        Estes Termos de Uso podem ser atualizados a qualquer momento.
                        O uso contínuo do aplicativo implica na aceitação das alterações.
                    </Text>

                    <Text style={styles.sectionTitle}>10. Contato</Text>
                    <Text style={styles.text}>
                        Para dúvidas ou suporte, entre em contato:
                        {"\n"}Email: [gabrielsilvafernandes1606@gmail.com]
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}


const styles = StyleSheet.create({
    container: {
        flex: 1,
        minHeight: '100%',
    },
    contentArea: {
        padding: 24,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 10,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        marginTop: 15,
    },
    text: {
        fontSize: 14,
        marginTop: 5,
        lineHeight: 20,
    },
});