
let currentFrame = 'frame_1';   
let generatedCode = null;
let phoneVerified = false;


const frames = {
    frame_1: document.getElementById('frame_1'),
    frame_2: document.getElementById('frame_2'),
    frame_3: document.getElementById('frame_3'),
    frame_4: document.getElementById('frame_4'),
    frame_5: document.getElementById('frame_5')
};
const steps = document.querySelectorAll('.step');
const indicatorDiv = document.getElementById('global-indicator');


function showMessage(text, isError = true) {
    indicatorDiv.textContent = text;
    indicatorDiv.classList.remove('invisible', 'success-text');
    if (!isError) indicatorDiv.classList.add('success-text');
    else indicatorDiv.classList.remove('success-text');
    setTimeout(() => {
        if (indicatorDiv.textContent === text) indicatorDiv.classList.add('invisible');
    }, 3500);
}

function updateStepIndicator() {
    let stepNumber = 0;
    if (currentFrame === 'frame_2') stepNumber = 1;
    else if (currentFrame === 'frame_3') stepNumber = 2;
    else if (currentFrame === 'frame_4') stepNumber = 3;
    else if (currentFrame === 'frame_5') stepNumber = 3;
    
    steps.forEach((stepEl, idx) => {
        const val = idx + 1;
        stepEl.classList.remove('active', 'completed');
        if (val === stepNumber) stepEl.classList.add('active');
        else if (val < stepNumber) stepEl.classList.add('completed');
    });
    if (currentFrame === 'frame_1') steps.forEach(s => s.classList.remove('active', 'completed'));
}

function switchToFrame(frameId) {
    Object.values(frames).forEach(f => f.classList.add('invisible'));
    frames[frameId].classList.remove('invisible');
    currentFrame = frameId;
    updateStepIndicator();
    indicatorDiv.classList.add('invisible');
}


const phoneInput = document.getElementById('phoneNumber');
phoneInput.addEventListener('input', function(e) {
    let raw = this.value.replace(/\D/g, '');
    if (raw.length === 0) {
        this.value = '';
        return;
    }
    let formatted = '+';
    if (raw.length >= 1) formatted += raw[0];
    if (raw.length >= 2) formatted += raw[1];
    if (raw.length >= 3) formatted += ` (${raw.substring(2, 5)}`;
    if (raw.length >= 6) formatted += `) ${raw.substring(5, 8)}`;
    if (raw.length >= 9) formatted += `-${raw.substring(8, 10)}`;
    if (raw.length >= 11) formatted += `-${raw.substring(10, 12)}`;
    this.value = formatted;
});


const cardInput = document.getElementById('cardNumber');
cardInput.addEventListener('input', function(e) {
    let value = this.value.replace(/\s/g, '').replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0,16);
    let formatted = '';
    for (let i = 0; i < value.length; i++) {
        if (i > 0 && i % 4 === 0) formatted += ' ';
        formatted += value[i];
    }
    this.value = formatted;
});


const expiryInput = document.getElementById('expiry');
expiryInput.addEventListener('input', function(e) {
    let val = this.value.replace(/\D/g, '');
    if (val.length >= 2) {
        val = val.slice(0,2) + '/' + val.slice(2,4);
    }
    this.value = val.slice(0,5);
});


function validateStep1() {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('email').value.trim();
    const country = document.getElementById('country').value;
    const address = document.getElementById('address').value.trim();
    const pwd = document.getElementById('password').value;
    const pwd2 = document.getElementById('password2').value;
    
    if (!firstName || !lastName || !email || !country || !address || !pwd || !pwd2) {
        showMessage('Заполните все поля (*)');
        return false;
    }
    if (!email.includes('@') || !email.includes('.')) {
        showMessage('Введите корректный email');
        return false;
    }
    if (pwd.length < 4) {
        showMessage('Пароль должен быть не менее 4 символов');
        return false;
    }
    if (pwd !== pwd2) {
        showMessage('Пароли не совпадают');
        return false;
    }
    return true;
}


function generateCode() {
    return Math.floor(1000 + Math.random() * 9000).toString();
}


document.getElementById('sendCodeBtn').addEventListener('click', () => {
    let phone = phoneInput.value.trim();
    if (phone.length < 10) {
        showMessage('Введите полный номер телефона');
        return;
    }
    generatedCode = generateCode();
    alert(`[ДЕМО] Ваш код подтверждения: ${generatedCode}`);
    document.getElementById('codeSection').style.display = 'block';
    showMessage('Код отправлен! Введите его ниже.', false);
});


document.getElementById('verifyCodeBtn').addEventListener('click', () => {
    const entered = document.getElementById('smsCode').value.trim();
    if (!generatedCode) {
        showMessage('Сначала отправьте код на номер');
        return;
    }
    if (entered === generatedCode) {
        phoneVerified = true;
        showMessage('✅ Номер подтверждён!', false);
        document.getElementById('nextToStep3').disabled = false;
    } else {
        showMessage('❌ Неверный код');
        phoneVerified = false;
        document.getElementById('nextToStep3').disabled = true;
    }
});


function validateStep3() {
    const cardNum = document.getElementById('cardNumber').value.replace(/\s/g, '');
    const expiry = document.getElementById('expiry').value;
    const cvv = document.getElementById('cvv').value;
    const terms = document.getElementById('termsCheckbox').checked;
    
    if (cardNum.length !== 16) {
        showMessage('Номер карты должен содержать 16 цифр');
        return false;
    }
    if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        showMessage('Срок действия в формате ММ/ГГ (например 12/28)');
        return false;
    }
    const [month, year] = expiry.split('/');
    const curYear = new Date().getFullYear() % 100;
    const curMonth = new Date().getMonth() + 1;
    if (parseInt(year) < curYear || (parseInt(year) === curYear && parseInt(month) < curMonth)) {
        showMessage('Срок действия карты истёк');
        return false;
    }
    if (!/^\d{3}$/.test(cvv)) {
        showMessage('CVV должен состоять из 3 цифр');
        return false;
    }
    if (!terms) {
        showMessage('Необходимо согласиться с условиями');
        return false;
    }
    return true;
}

//  НАВИГАЦИЯ 
document.getElementById('startRegBtn').addEventListener('click', () => switchToFrame('frame_2'));
document.getElementById('cancelStep1').addEventListener('click', () => switchToFrame('frame_1'));
document.getElementById('nextToStep2').addEventListener('click', () => {
    if (validateStep1()) switchToFrame('frame_3');
});
document.getElementById('backToStep1').addEventListener('click', () => switchToFrame('frame_2'));
document.getElementById('nextToStep3').addEventListener('click', () => {
    if (phoneVerified) switchToFrame('frame_4');
    else showMessage('Сначала подтвердите номер телефона через код');
});
document.getElementById('backToStep2').addEventListener('click', () => switchToFrame('frame_3'));
document.getElementById('finishRegBtn').addEventListener('click', () => {
    if (validateStep3()) switchToFrame('frame_5');
});
document.getElementById('restartBtn').addEventListener('click', () => {
    
    document.getElementById('firstName').value = '';
    document.getElementById('lastName').value = '';
    document.getElementById('email').value = '';
    document.getElementById('country').value = '';
    document.getElementById('address').value = '';
    document.getElementById('password').value = '';
    document.getElementById('password2').value = '';
    phoneInput.value = '';
    document.getElementById('smsCode').value = '';
    document.getElementById('cardNumber').value = '';
    document.getElementById('expiry').value = '';
    document.getElementById('cvv').value = '';
    document.getElementById('termsCheckbox').checked = false;
    phoneVerified = false;
    generatedCode = null;
    document.getElementById('codeSection').style.display = 'none';
    document.getElementById('nextToStep3').disabled = true;
    switchToFrame('frame_1');
});