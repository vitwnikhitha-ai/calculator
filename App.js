import React, { useState, useCallback } from 'react';
import {
    StyleSheet,
    Text,
    View,
    TouchableOpacity,
    Dimensions,
    Modal,
    ScrollView,
    SafeAreaView,
    Platform,
    Vibration,
    StatusBar
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Premium Color Palette
const COLORS = {
    bg: '#17171C',
    buttonDark: '#2E2F3E',
    buttonLight: '#4E505F',
    accent: '#4B5EFC',
    textMain: '#FFFFFF',
    textSecondary: '#747477',
    danger: '#D13B3B',
};

export default function App() {
    const [currentNumber, setCurrentNumber] = useState('');
    const [lastNumber, setLastNumber] = useState('');
    const [history, setHistory] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [isScientific, setIsScientific] = useState(false);

    const buttons = [
        ['AC', '()', '%', '/'],
        ['7', '8', '9', '*'],
        ['4', '5', '6', '-'],
        ['1', '2', '3', '+'],
        ['.', '0', '⌫', '=']
    ];

    const scientificButtons = [
        ['√', 'π', '^', '!'],
        ['sin', 'cos', 'tan', 'log'],
        ['ln', 'e', 'Inv', 'Rad']
    ];

    const handleInput = useCallback((btn) => {
        if (Platform.OS !== 'web') Vibration.vibrate(10);

        if (btn === 'AC') {
            setCurrentNumber('');
            setLastNumber('');
            return;
        }

        if (btn === '⌫') {
            setCurrentNumber(prev => prev.toString().slice(0, -1));
            return;
        }

        if (btn === '=') {
            if (currentNumber === '') return;
            calculate();
            return;
        }

        if (btn === '()') {
            const openCount = (currentNumber.match(/\(/g) || []).length;
            const closeCount = (currentNumber.match(/\)/g) || []).length;
            const lastChar = currentNumber.slice(-1);
            
            if (openCount > closeCount && !['+', '-', '*', '/', '('].includes(lastChar) && lastChar !== '') {
                setCurrentNumber(prev => prev + ')');
            } else {
                setCurrentNumber(prev => prev + '(');
            }
            return;
        }

        if (['+', '-', '*', '/'].includes(btn)) {
            const lastChar = currentNumber.slice(-1);
            if (['+', '-', '*', '/'].includes(lastChar)) {
                setCurrentNumber(prev => prev.slice(0, -1) + btn);
                return;
            }
        }

        if (['sin', 'cos', 'tan', 'log', 'ln', '√'].includes(btn)) {
            setCurrentNumber(prev => prev + btn + '(');
            return;
        }

        setCurrentNumber(prev => prev + btn);
    }, [currentNumber]);

    const handleCopy = async () => {
        if (currentNumber === '' || currentNumber === 'Error') return;
        if (Platform.OS === 'web') {
            navigator.clipboard.writeText(currentNumber);
        }
        alert('Copied to clipboard!');
    };

    const calculate = () => {
        try {
            let expression = currentNumber;
            expression = expression.replace(/×/g, '*').replace(/÷/g, '/');
            expression = expression.replace(/sin\(/g, 'Math.sin(');
            expression = expression.replace(/cos\(/g, 'Math.cos(');
            expression = expression.replace(/tan\(/g, 'Math.tan(');
            expression = expression.replace(/log\(/g, 'Math.log10(');
            expression = expression.replace(/ln\(/g, 'Math.log(');
            expression = expression.replace(/√\(/g, 'Math.sqrt(');
            expression = expression.replace(/π/g, 'Math.PI');
            expression = expression.replace(/e/g, 'Math.E');
            expression = expression.replace(/\^/g, '**');
            expression = expression.replace(/%/g, '/100');

            const factorial = (n) => {
                if (n < 0 || n > 170) return NaN;
                if (n === 0 || n === 1) return 1;
                let res = 1;
                for (let i = 2; i <= n; i++) res *= i;
                return res;
            };

            expression = expression.replace(/(\d+)!/g, (match, n) => factorial(parseInt(n)));
            if (expression.trim() === '') return;

            const result = eval(expression);
            if (isNaN(result) || !isFinite(result)) throw new Error();

            const formattedResult = Number.isInteger(result) ? result : parseFloat(result.toFixed(8));
            
            setLastNumber(currentNumber);
            setCurrentNumber(formattedResult.toString());
            setHistory(prev => [{
                id: Date.now(),
                expression: currentNumber,
                result: formattedResult,
                time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            }, ...prev].slice(0, 50));

        } catch (e) {
            setCurrentNumber('Error');
            setTimeout(() => setCurrentNumber(''), 1500);
        }
    };

    const renderButton = (btn, isScientificBtn = false) => {
        const isOperator = ['+', '-', '*', '/', '='].includes(btn);
        const isControl = ['AC', '⌫', '()', '%'].includes(btn);
        const isSpecial = btn === '=';

        let btnStyle = styles.button;
        let textStyle = styles.btnText;

        if (isOperator) {
            btnStyle = [styles.button, styles.operatorBtn];
            textStyle = [styles.btnText, styles.operatorText];
        }
        if (isControl) {
            btnStyle = [styles.button, styles.controlBtn];
            textStyle = [styles.btnText, styles.controlText];
        }
        if (isSpecial) {
            btnStyle = [styles.button, styles.specialBtn];
            textStyle = [styles.btnText, styles.specialText];
        }
        if (isScientificBtn) {
            btnStyle = [styles.button, styles.scientificBtn];
            textStyle = [styles.btnText, styles.scientificText];
        }

        return (
            <TouchableOpacity
                key={btn}
                activeOpacity={0.7}
                onPress={() => handleInput(btn)}
                onLongPress={btn === 'AC' ? () => setHistory([]) : null}
                style={[
                    btnStyle, 
                    isScientific && !isScientificBtn && { 
                        width: (width - 85) / 4, 
                        height: (width - 85) / 4, 
                        borderRadius: (width - 85) / 8 
                    }
                ]}
            >
                <Text style={[textStyle, isScientific && !isScientificBtn && { fontSize: 22 }]}>{btn}</Text>
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.root}>
            <StatusBar barStyle="light-content" backgroundColor={COLORS.bg} translucent={true} />
            <SafeAreaView style={styles.container}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => setIsScientific(!isScientific)}>
                        <Text style={styles.headerIcon}>{isScientific ? 'Standard' : 'Scientific'}</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setModalVisible(true)}>
                        <Text style={[styles.headerIcon, { fontSize: 22 }]}>🕒</Text>
                    </TouchableOpacity>
                </View>

                {/* Display Area */}
                <View style={[styles.displayContainer, isScientific && { paddingBottom: 10 }]}>
                    <TouchableOpacity 
                        activeOpacity={0.8} 
                        onPress={handleCopy}
                        style={styles.displayArea}
                    >
                        <Text style={[styles.historyText, isScientific && { fontSize: 18, marginBottom: 5 }]}>{lastNumber}</Text>
                        <Text 
                            style={[styles.resultText, isScientific && { fontSize: 45 }]} 
                            numberOfLines={1} 
                            adjustsFontSizeToFit
                        >
                            {currentNumber || '0'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Buttons Pad */}
                <View style={[styles.keypad, isScientific && { paddingTop: 5, paddingBottom: Platform.OS === 'ios' ? 20 : 15 }]}>
                    {isScientific && (
                        <View style={styles.sciPad}>
                            {scientificButtons.map((row, i) => (
                                <View key={`sci-row-${i}`} style={[styles.row, { marginBottom: 4 }]}>
                                    {row.map(btn => renderButton(btn, true))}
                                </View>
                            ))}
                        </View>
                    )}
                    <View style={styles.mainPad}>
                        {buttons.map((row, i) => (
                            <View key={`row-${i}`} style={[styles.row, isScientific && { marginBottom: 6 }]}>
                                {row.map(btn => renderButton(btn))}
                            </View>
                        ))}
                    </View>
                </View>

                {/* History Modal */}
                <Modal
                    animationType="slide"
                    transparent={true}
                    visible={modalVisible}
                    onRequestClose={() => setModalVisible(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>History</Text>
                                <TouchableOpacity onPress={() => setHistory([])}>
                                    <Text style={styles.clearText}>Clear</Text>
                                </TouchableOpacity>
                            </View>
                            
                            <ScrollView style={styles.historyList}>
                                {history.length === 0 ? (
                                    <Text style={styles.emptyText}>No history yet</Text>
                                ) : (
                                    history.map((item) => (
                                        <TouchableOpacity 
                                            key={item.id} 
                                            style={styles.historyItem}
                                            onPress={() => {
                                                setCurrentNumber(item.result.toString());
                                                setModalVisible(false);
                                            }}
                                        >
                                            <View>
                                                <Text style={styles.histExpression}>{item.expression}</Text>
                                                <Text style={styles.histResult}>{item.result}</Text>
                                            </View>
                                            <Text style={styles.histTime}>{item.time}</Text>
                                        </TouchableOpacity>
                                    ))
                                )}
                            </ScrollView>

                            <TouchableOpacity 
                                style={styles.closeBtn} 
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.closeBtnText}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>
            </SafeAreaView>
        </View>
    );
}

const styles = StyleSheet.create({
    root: {
        flex: 1,
        backgroundColor: COLORS.bg,
    },
    container: {
        flex: 1,
        paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 25) + 10 : 0,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 24,
        paddingBottom: 5,
        marginTop: Platform.OS === 'ios' ? 0 : 5,
        alignItems: 'center',
    },
    headerIcon: {
        color: COLORS.textSecondary,
        fontSize: 18,
        fontWeight: '600',
    },
    displayContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        paddingHorizontal: 24,
        paddingBottom: 25,
    },
    displayArea: {
        width: '100%',
        alignItems: 'flex-end',
        justifyContent: 'flex-end',
    },
    historyText: {
        fontSize: 24,
        color: COLORS.textSecondary,
        marginBottom: 10,
    },
    resultText: {
        fontSize: 70,
        color: COLORS.textMain,
        fontWeight: '300',
        textAlign: 'right',
        lineHeight: 80,
    },
    keypad: {
        backgroundColor: COLORS.bg,
        borderTopLeftRadius: 35,
        borderTopRightRadius: 35,
        paddingTop: 20,
        paddingBottom: Platform.OS === 'ios' ? 40 : 30, // Increased bottom padding for modern safe areas
        paddingHorizontal: 15,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 16,
    },
    button: {
        width: (width - 70) / 4,
        height: (width - 70) / 4,
        borderRadius: (width - 70) / 8,
        backgroundColor: COLORS.buttonDark,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
        elevation: 6,
    },
    btnText: {
        fontSize: 26,
        color: COLORS.textMain,
        fontWeight: '400',
    },
    operatorBtn: {
        backgroundColor: COLORS.buttonDark,
    },
    operatorText: {
        color: COLORS.accent,
        fontSize: 32,
        fontWeight: 'bold',
    },
    controlBtn: {
        backgroundColor: COLORS.buttonLight,
    },
    controlText: {
        color: COLORS.textMain,
    },
    specialBtn: {
        backgroundColor: COLORS.accent,
    },
    specialText: {
        color: COLORS.textMain,
        fontSize: 32,
    },
    scientificBtn: {
        width: (width - 100) / 4,
        height: (width - 170) / 4,
        backgroundColor: '#1C1C23',
        borderRadius: 15,
    },
    scientificText: {
        fontSize: 16,
        color: COLORS.textSecondary,
    },
    sciPad: {
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#2E2F3E',
        paddingBottom: 10,
    },
    mainPad: {},
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.8)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: '#2E2F3E',
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        height: height * 0.7,
        padding: 25,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.textMain,
    },
    clearText: {
        color: COLORS.danger,
        fontSize: 16,
    },
    historyList: {
        flex: 1,
    },
    historyItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#3E3F4F',
    },
    histExpression: {
        color: COLORS.textSecondary,
        fontSize: 16,
        marginBottom: 5,
    },
    histResult: {
        color: COLORS.textMain,
        fontSize: 20,
        fontWeight: '600',
    },
    histTime: {
        color: '#5E5F6F',
        fontSize: 12,
    },
    emptyText: {
        color: COLORS.textSecondary,
        textAlign: 'center',
        marginTop: 50,
        fontSize: 16,
    },
    closeBtn: {
        backgroundColor: COLORS.accent,
        padding: 15,
        borderRadius: 15,
        alignItems: 'center',
        marginTop: 20,
    },
    closeBtnText: {
        color: COLORS.textMain,
        fontSize: 18,
        fontWeight: 'bold',
    },
});
