import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Dimensions, Modal, ScrollView, SafeAreaView, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function App() {
    const [currentNumber, setCurrentNumber] = useState('');
    const [lastNumber, setLastNumber] = useState('');
    const [history, setHistory] = useState([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [isScientific, setIsScientific] = useState(false);

    const buttons = [
        'AC', '%', ['(', ')'], '/',
        '7', '8', '9', '*',
        '4', '5', '6', '-',
        '1', '2', '3', '+',
        '0', '.', '⌫', '='
    ];

    const scientificButtons = [
        '√', 'π', '^', '!',
        'Deg', 'sin', 'cos', 'tan',
        'Inv', 'e', 'ln', 'log'
    ];

    const handleInput = (buttonPressed) => {
        if (buttonPressed === '+' || buttonPressed === '-' || buttonPressed === '*' || buttonPressed === '/') {
            setCurrentNumber(currentNumber + buttonPressed);
            return;
        }
        if (buttonPressed === 'AC') {
            setLastNumber('');
            setCurrentNumber('');
            return;
        }
        if (buttonPressed === '⌫') {
            setCurrentNumber(currentNumber.slice(0, -1));
            return;
        }
        if (buttonPressed === '=') {
            setLastNumber(currentNumber + ' =');
            calculator();
            return;
        }
        if (buttonPressed === '%') {
            // Handle percentage if currently typing a number
            // Simple implementation: modify the current number string?
            // Or just append it and let eval handle it if we replaced % with /100?
            // Let's do a simple eval-like approach for simplicity in this demo,
            // but 'eval' is dangerous in prod. For a calculator exercise, we can replace % with /100
            // provided we are careful.
            // Better: just append it? JS eval handles % as modulo.
            // User likely wants percent.
            // Let's safe-guard:
            // If we use eval (or Function), we handle precision.
            // Actually, let's treat '%' as ' / 100'.
            setCurrentNumber(currentNumber + '/100');
            return;
        }
        if (buttonPressed === '√' || buttonPressed === 'sin' || buttonPressed === 'cos' || buttonPressed === 'tan' || buttonPressed === 'ln' || buttonPressed === 'log') {
            setCurrentNumber(currentNumber + buttonPressed + '(');
            return;
        }
        if (buttonPressed === 'π' || buttonPressed === 'e' || buttonPressed === '^' || buttonPressed === '!') {
            setCurrentNumber(currentNumber + buttonPressed);
            return;
        }
        // Placeholders for now
        if (buttonPressed === 'Deg' || buttonPressed === 'Inv') {
            return;
        }

        setCurrentNumber(currentNumber + buttonPressed);
    };

    const calculator = () => {
        try {
            // Evaluate the expression.
            // Note: 'eval' is generally frowned upon but standard for simple calculator demos.
            // We can use Function to be slightly cleaner, but still eval-ish.
            // Replace visually nice chars if we had them (e.g. 'x' to '*')

            let expression = currentNumber;
            // Handle scientific functions replacement
            expression = expression.replace(/sin\(/g, 'Math.sin(');
            expression = expression.replace(/cos\(/g, 'Math.cos(');
            expression = expression.replace(/tan\(/g, 'Math.tan(');
            expression = expression.replace(/π/g, 'Math.PI');
            expression = expression.replace(/e/g, 'Math.E');
            expression = expression.replace(/√\(/g, 'Math.sqrt(');
            expression = expression.replace(/ln\(/g, 'Math.log(');
            expression = expression.replace(/log\(/g, 'Math.log10(');
            expression = expression.replace(/\^/g, '**');

            // Factorial handling (simplified for single numbers)
            // Implementation note: a true parser would be better, but regex can handle simple cases
            // or we could assume the user enters n! and we replace it.
            // JS doesn't have a factorial operator. 
            // We'll leave '!' as visually represented but maybe implement a small helper if we have time, 
            // or just not support it fully in 'eval' without complex parsing.
            // For this demo, let's skip strict '!' implementation in eval or do a basic replacement if possible.
            // A common trick is to define a factorial function and use it.

            const factorial = (n) => {
                if (n === 0 || n === 1) return 1;
                for (let i = n - 1; i >= 1; i--) {
                    n *= i;
                }
                return n;
            };

            // Very basic factorial replacement: number! -> factorial(number)
            // This is fragile with complex expressions, but sufficient for simple "5!"
            expression = expression.replace(/(\d+)!/g, 'factorial($1)');

            // We need to execute `factorial` inside eval, so we can define it or attach to window/global if needed.
            // But 'eval' scope might not see it easily unless we make it part of the eval string or global.
            // Let's attach to global helper for simplicity in this context or inline it.
            // Cleaner: new Function() with arguments ? 
            // Let's try to just pre-calc ! for simple integers found by regex.

            // Re-run the regex to calc numbers
            expression = expression.replace(/(\d+)!/g, (match, number) => {
                return factorial(parseInt(number));
            });


            let result = eval(expression).toString();
            setHistory([...history, { expression: currentNumber, result: result, timestamp: new Date() }]);
            setCurrentNumber(result);
            return;
        } catch (error) {
            setCurrentNumber('Error');
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar style="auto" />

            {/* Header for Controls */}
            <View style={styles.header}>
                <TouchableOpacity style={styles.controlButtonSmall} onPress={() => setModalVisible(true)}>
                    <Text style={styles.controlButtonText}>History</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.controlButtonSmall} onPress={() => setIsScientific(!isScientific)}>
                    <Text style={styles.controlButtonText}>{isScientific ? '⯅' : '⯆'}</Text>
                </TouchableOpacity>
            </View>

            <Modal
                animationType="slide"
                transparent={true}
                visible={modalVisible}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalView}>
                    <Text style={styles.modalTitle}>History</Text>
                    <ScrollView style={styles.historyList}>
                        {history.map((item, index) => (
                            <View key={index} style={styles.historyItem}>
                                <Text style={styles.historyDate}>{item.timestamp.toLocaleString()}</Text>
                                <Text style={styles.historyExpression}>{item.expression}</Text>
                                <Text style={styles.historyResult}>= {item.result}</Text>
                            </View>
                        ))}
                    </ScrollView>
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={() => setModalVisible(false)}
                    >
                        <Text style={styles.closeButtonText}>Close</Text>
                    </TouchableOpacity>
                </View>
            </Modal>

            <View style={styles.results}>
                <Text style={styles.historyText}>{lastNumber}</Text>
                <Text style={styles.resultText}>{currentNumber}</Text>
            </View>
            <View style={styles.buttons}>
                {isScientific && scientificButtons.map((btn) => (
                    <TouchableOpacity
                        key={btn}
                        style={[styles.button, styles.scientificButton]}
                        onPress={() => handleInput(btn)}
                    >
                        <Text style={styles.textButton}>{btn}</Text>
                    </TouchableOpacity>
                ))}
                {buttons.map((btn, index) =>
                    Array.isArray(btn) ? (
                        <View key={index} style={[styles.button, { flexDirection: 'row', padding: 0 }]}>
                            {btn.map((subBtn) => (
                                <TouchableOpacity
                                    key={subBtn}
                                    style={[styles.button, { width: '50%', borderWidth: 0, borderRightWidth: 0.5, borderColor: '#e5e5e5' }]}
                                    onPress={() => handleInput(subBtn)}
                                >
                                    <Text style={styles.textButton}>{subBtn}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    ) : btn === '' ? (
                        <View key="spacer" style={styles.button} /> // Empty spacer
                    ) : (
                        <TouchableOpacity
                            key={btn}
                            style={[
                                styles.button,
                                (btn === '/' || btn === '*' || btn === '-' || btn === '+' || btn === '=') ? styles.operationButton : null,
                                (btn === 'AC') ? styles.controlButton : null
                            ]}
                            onPress={() => handleInput(btn)}
                        >
                            <Text style={[
                                styles.textButton,
                                (btn === '/' || btn === '*' || btn === '-' || btn === '+' || btn === '=') ? styles.operationText : null,
                                (btn === 'AC') ? styles.controlText : null
                            ]}>{btn}</Text>
                        </TouchableOpacity>
                    ))}
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
        paddingTop: Platform.OS === 'android' ? 25 : 0, // Quick fix for status bar overlap on Android if SafeAreaView fails
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 10,
        height: 50,
        alignItems: 'center',
    },
    controlButtonSmall: {
        padding: 8,
        backgroundColor: '#e0e0e0',
        borderRadius: 15,
    },
    controlButtonText: {
        fontSize: 14,
        color: '#000',
        fontWeight: 'bold',
    },
    results: {
        flex: 1, // Takes available space
        justifyContent: 'flex-end',
        backgroundColor: '#f5f5f5',
        padding: 20,
        alignItems: 'flex-end',
    },
    resultText: {
        color: '#282F38',
        fontSize: 40,
        fontWeight: 'bold',
    },
    historyText: {
        color: '#7c7c7c',
        fontSize: 20,
        marginRight: 10,
        marginBottom: 10,
    },
    buttons: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        backgroundColor: '#fff',
    },
    button: {
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        width: '25%', // Responsive width
        aspectRatio: 1, // Prepare square buttons based on width
        borderWidth: 0.5,
        borderColor: '#e5e5e5',
    },
    textButton: {
        color: '#7c7c7c',
        fontSize: 24,
    },
    operationButton: {
        backgroundColor: '#fe9e09',
    },
    operationText: {
        color: 'white',
        fontWeight: 'bold',
    },
    controlButton: {
        backgroundColor: '#e0e0e0',
    },
    controlText: {
        color: '#000',
    },
    scientificButton: {
        backgroundColor: '#e8f0f2',
    },
    modalView: {
        margin: 20,
        marginTop: 100,
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 35,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
        flex: 1,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 15,
    },
    historyList: {
        width: '100%',
        marginBottom: 20,
    },
    historyItem: {
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
        paddingBottom: 5,
    },
    historyDate: {
        fontSize: 12,
        color: '#999',
        marginBottom: 2,
    },
    historyExpression: {
        fontSize: 18,
        color: '#555',
    },
    historyResult: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#000',
        textAlign: 'right',
    },
    closeButton: {
        backgroundColor: '#2196F3',
        borderRadius: 20,
        padding: 10,
        elevation: 2,
        paddingHorizontal: 30,
    },
    closeButtonText: {
        color: 'white',
        fontWeight: 'bold',
        textAlign: 'center',
    },
});
