import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '../theme/colors';
import { Ionicons } from '@expo/vector-icons';
import { loginAndGetCode } from '../services/authService';

const { width } = Dimensions.get('window');

export default function OnboardingScreen({ navigation }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    
    // Form State
    const [name, setName] = useState('');
    const [gender, setGender] = useState('');
    const [ageRange, setAgeRange] = useState('');
    const [maritalStatus, setMaritalStatus] = useState('');

    const handleNext = async () => {
        if (step === 1 && !name.trim()) return;
        if (step === 2 && !gender) return;
        if (step === 3 && !ageRange) return;

        if (step < 4) {
            setStep(step + 1);
        } else {
            if (!maritalStatus) return;
            // Finish Onboarding
            setLoading(true);
            try {
                const profileData = { name, gender, ageRange, maritalStatus };
                const userData = await loginAndGetCode(profileData);
                navigation.replace('Pairing', { myUserData: userData });
            } catch(e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        }
    };

    const handleBack = () => {
        if (step > 1) {
            setStep(step - 1);
        } else {
            navigation.goBack();
        }
    };

    const renderOptions = (options, stateValue, setStateFunction) => {
        return options.map((opt, index) => {
            const isSelected = stateValue === opt;
            return (
                <TouchableOpacity 
                    key={index} 
                    style={[styles.optionBox, isSelected && styles.optionSelected]}
                    onPress={() => setStateFunction(opt)}
                >
                    <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>{opt}</Text>
                    {isSelected && <Ionicons name="checkmark-circle" size={24} color={colors.primary} style={{position: 'absolute', right: 20}}/>}
                </TouchableOpacity>
            )
        });
    }

    return (
        <View style={styles.container}>
            <LinearGradient colors={[colors.background, '#1a1024']} style={StyleSheet.absoluteFillObject} />
            
            <View style={styles.header}>
                <TouchableOpacity onPress={handleBack} style={{padding: 10, left: -10}}>
                    <Ionicons name="chevron-back" size={28} color={colors.textMain} />
                </TouchableOpacity>
                <View style={styles.progressBar}>
                    <View style={[styles.progressFill, { width: `${(step / 4) * 100}%` }]} />
                </View>
                <Text style={{color: colors.textMuted, fontSize: 13}}>Adım {step}/4</Text>
            </View>

            <View style={styles.content}>
                {step === 1 && (
                    <View style={styles.stepContainer}>
                        <Text style={styles.title}>Sizi nasıl çağıralım?</Text>
                        <Text style={styles.subtitle}>Eşinizin ekranında görünecek adınız.</Text>
                        <TextInput 
                            style={styles.input} 
                            placeholder="Adınız veya Baş Harfiniz" 
                            placeholderTextColor={colors.textMuted}
                            value={name} 
                            onChangeText={setName} 
                        />
                    </View>
                )}

                {step === 2 && (
                    <View style={styles.stepContainer}>
                        <Text style={styles.title}>Cinsiyetiniz</Text>
                        <Text style={styles.subtitle}>Size en uygun olanı seçin.</Text>
                        <View style={{marginTop: 30, gap: 15}}>
                            {renderOptions(['Erkek', 'Kadın', 'Belirtmek İstemiyorum'], gender, setGender)}
                        </View>
                    </View>
                )}

                {step === 3 && (
                    <View style={styles.stepContainer}>
                        <Text style={styles.title}>Yaş Aralığınız</Text>
                        <Text style={styles.subtitle}>Sizi daha iyi anlamamız için.</Text>
                        <View style={{marginTop: 30, gap: 15}}>
                            {renderOptions(['18 - 24', '25 - 34', '35 - 44', '45+'], ageRange, setAgeRange)}
                        </View>
                    </View>
                )}

                {step === 4 && (
                    <View style={styles.stepContainer}>
                        <Text style={styles.title}>İlişki Durumunuz</Text>
                        <Text style={styles.subtitle}>Uygulamayı hangi amaçla kullanacağımızı belirliyoruz.</Text>
                        <View style={{marginTop: 30, gap: 15}}>
                            {renderOptions(['Flört Ediyoruz', 'Sevgiliyiz', 'Nişanlıyız', 'Evliyiz'], maritalStatus, setMaritalStatus)}
                        </View>
                    </View>
                )}
            </View>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.primaryButton} activeOpacity={0.8} onPress={handleNext} disabled={loading}>
                    <LinearGradient colors={[colors.primary, colors.secondary]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.gradientButton}>
                        {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>{step === 4 ? "Profili Tamamla ve Sırrını Al" : "İleri"}</Text>}
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20 },
    progressBar: { flex: 1, height: 6, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 3, marginHorizontal: 20, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: colors.primary, borderRadius: 3 },
    content: { flex: 1, paddingHorizontal: 30, paddingTop: 40 },
    stepContainer: { flex: 1 },
    title: { color: colors.textMain, fontSize: 32, fontWeight: 'bold', marginBottom: 10 },
    subtitle: { color: colors.textMuted, fontSize: 15 },
    input: { backgroundColor: 'rgba(0,0,0,0.3)', color: colors.textMain, fontSize: 24, fontWeight: '600', borderRadius: 12, paddingVertical: 18, paddingHorizontal: 20, textAlign: 'center', marginTop: 50, borderWidth: 1, borderColor: 'rgba(255,75,114,0.3)' },
    optionBox: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, paddingVertical: 20, borderRadius: 15, borderWidth: 2, borderColor: 'transparent' },
    optionSelected: { borderColor: colors.primary, backgroundColor: 'rgba(255,75,114,0.05)' },
    optionText: { color: colors.textMain, fontSize: 18, fontWeight: '600' },
    optionTextSelected: { color: colors.primary },
    footer: { paddingHorizontal: 30, paddingBottom: 50 },
    primaryButton: { borderRadius: 15, overflow: 'hidden', elevation: 5 },
    gradientButton: { paddingVertical: 18, alignItems: 'center', justifyContent: 'center' },
    buttonText: { color: '#FFF', fontSize: 18, fontWeight: 'bold', letterSpacing: 0.5 }
});
