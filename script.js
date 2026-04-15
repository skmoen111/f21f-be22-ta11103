const firebaseConfig = {
  apiKey: "AIzaSyBltMYODzdAzfq4SNVVswSqSisoUI26h04",
  authDomain: "lmac-7b62b.firebaseapp.com",
  databaseURL: "https://lmac-7b62b-default-rtdb.firebaseio.com",
  projectId: "lmac-7b62b",
  storageBucket: "lmac-7b62b.firebasestorage.app",
  messagingSenderId: "549591931273",
  appId: "1:549591931273:web:faff7471d1ad095a8a2958",
  measurementId: "G-NGKW2Q82K1"
};

try {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
        if (typeof firebase.analytics === 'function') {
            firebase.analytics();
        }
    }
} catch (error) {
    console.error("Firebase Init Error:", error);
}
const database = firebase.database();


document.addEventListener('DOMContentLoaded', () => {
    let completedSteps = 0;
    const totalSteps = 3;
    const stepsStatus = {
        yt: false,
        discord: false,
        captcha: false
    };

    const btnYt = document.getElementById('btn-yt');
    const btnDiscord = document.getElementById('btn-discord');
    const btnUnlock = document.getElementById('btn-unlock');
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('progress-text');
    const progressPercent = document.getElementById('progress-percent');
    const notSubModal = document.getElementById('not-subscribed-modal');
    const bellModal = document.getElementById('bell-icon-modal');
    const btnTryAgain = document.getElementById('btn-try-again');
    const btnBellTryAgain = document.getElementById('btn-bell-try-again');
    const card = document.querySelector('.card');
    const ytStepTitle = document.querySelector('#step-yt h3');

    const btnCaptcha = document.getElementById('btn-captcha');
    const captchaModal = document.getElementById('captcha-modal');
    const captchaTitle = document.getElementById('captcha-title');
    const captchaStatus = document.getElementById('captcha-status');
    const captchaSpinner = document.getElementById('captcha-spinner');
    const captchaSuccessIcon = document.getElementById('captcha-success-icon');

    const passwordGate = document.getElementById('password-gate');
    const passwordInput = document.getElementById('gate-password-input');
    const btnSubmitPassword = document.getElementById('btn-submit-password');
    const gateErrorMessage = document.getElementById('gate-error-message');

    if (sessionStorage.getItem('site_authorized') === 'true') {
        passwordGate.style.display = 'none';
        document.body.style.overflow = '';
    } else {
        document.body.style.overflow = 'hidden';
    }

    btnSubmitPassword.addEventListener('click', verifyPassword);
    passwordInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') verifyPassword();
    });

    function verifyPassword() {
        const enteredPass = passwordInput.value.trim();
        if(!enteredPass) return;

        btnSubmitPassword.innerHTML = `<i class="fas fa-spinner fa-spin"></i>`;
        gateErrorMessage.style.display = 'none';

        try {
            database.ref('settings/password').once('value')
                .then((snapshot) => {
                    const correctPass = snapshot.val();
                    
                    if (correctPass === null) {
                        gateErrorMessage.innerText = "Firebase not fully configured. No password found in DB (path: settings/password).";
                        gateErrorMessage.style.display = 'block';
                        btnSubmitPassword.innerHTML = `<span>Submit</span> <i class="fas fa-arrow-right"></i>`;
                        return;
                    }

                    if (enteredPass === correctPass) {
                        sessionStorage.setItem('site_authorized', 'true');
                        passwordGate.style.opacity = '0';
                        setTimeout(() => {
                            passwordGate.style.display = 'none';
                            document.body.style.overflow = '';
                        }, 500);
                    } else {
                        gateErrorMessage.innerText = "Incorrect password. Try again!";
                        gateErrorMessage.style.display = 'block';
                        btnSubmitPassword.innerHTML = `<span>Submit</span> <i class="fas fa-arrow-right"></i>`;
                    }
                })
                .catch((error) => {
                    gateErrorMessage.innerText = "DB Permission Error. Check Firebase rules & config.";
                    gateErrorMessage.style.display = 'block';
                    btnSubmitPassword.innerHTML = `<span>Submit</span> <i class="fas fa-arrow-right"></i>`;
                    console.error(error);
                });
        } catch(err) {
            gateErrorMessage.innerText = "Verify Firebase SDK script is loaded and Config is valid.";
            gateErrorMessage.style.display = 'block';
            btnSubmitPassword.innerHTML = `<span>Submit</span> <i class="fas fa-arrow-right"></i>`;
        }
    }

    card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = (centerY - y) / 15;
        const rotateY = (x - centerX) / 15;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });

    card.addEventListener('mouseleave', () => {
        card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg)`;
    });

    let ytFakeFailureCount = 0;
    const ytMaxFakeFailures = 2;

    let bellFakeFailureCount = 0;
    const bellMaxFakeFailures = 2;

    let ytClickCount = 0;

    btnYt.addEventListener('click', () => {
        if (stepsStatus.yt) return;
        ytClickCount++;

        const cycleMessages = (msgs, finalDelay) => {
            const stepDelay = finalDelay / msgs.length;
            msgs.forEach((msg, index) => {
                setTimeout(() => {
                    if (!stepsStatus.yt) setVerifying(btnYt, msg);
                }, stepDelay * index);
            });
        };

        if (ytFakeFailureCount < ytMaxFakeFailures) {
            const delay = ytFakeFailureCount === 0 ? 8000 : 10000;
            const msgs = ytFakeFailureCount === 0
                ? ["Connecting to API...", "Searching Channel...", "Matching User..."]
                : ["Retrying Query...", "Cross-Checking...", "Verifying Privacy..."];

            cycleMessages(msgs, delay);
            ytFakeFailureCount++;

            setTimeout(() => {
                resetYtButton();
                showNotSubModal();
            }, delay);

        }
        else if (bellFakeFailureCount < bellMaxFakeFailures) {
            const delay = bellFakeFailureCount === 0 ? 8000 : 9000;
            const msgs = bellFakeFailureCount === 0
                ? ["Checking Bell...", "Syncing Status...", "Fetching State..."]
                : ["Refreshing Cache...", "Re-Verifying Bell...", "Final Check..."];

            cycleMessages(msgs, delay);
            bellFakeFailureCount++;

            setTimeout(() => {
                resetYtButton();
                showBellModal();
            }, delay);
        }
        else {
            cycleMessages(["Syncing Done.", "Validating...", "Unlocking Link..."], 4000);
            setTimeout(() => {
                completeStep('yt', 'step-yt', btnYt, 'Subscribed');
            }, 4000);
        }
    });

    btnTryAgain.addEventListener('click', () => {
        hideNotSubModal();
        resetYtButton();
    });

    btnBellTryAgain.addEventListener('click', () => {
        hideBellModal();
        resetYtButton();
    });

    btnDiscord.addEventListener('click', () => {
        if (stepsStatus.discord) return;
        setVerifying(btnDiscord, 'Joining...');
        setTimeout(() => {
            completeStep('discord', 'step-discord', btnDiscord, 'Joined');
        }, 3000);
    });

    btnCaptcha.addEventListener('click', () => {
        if (stepsStatus.captcha) return;

        captchaModal.style.display = 'flex';
        requestAnimationFrame(() => {
            captchaModal.classList.add('show');
        });
        document.body.style.overflow = 'hidden';

        setTimeout(() => { captchaStatus.innerText = "Checking IP & Network Quality..."; }, 1500);
        setTimeout(() => { captchaStatus.innerText = "Validating Browser Headers..."; }, 3000);
        setTimeout(() => { 
            captchaStatus.innerText = "Human Verification Successful!"; 
            captchaTitle.innerText = "Verified!";
            captchaSpinner.style.display = 'none';
            captchaSuccessIcon.style.display = 'inline-block';
            captchaSuccessIcon.style.color = '#10b981';
            
            setTimeout(() => {
                captchaModal.classList.remove('show');
                setTimeout(() => {
                    captchaModal.style.display = 'none';
                }, 300);
                document.body.style.overflow = '';
                
                completeStep('captcha', 'step-captcha', btnCaptcha, 'Verified');
            }, 1200);
        }, 4500);
    });

    function setVerifying(button, text = "Verifying...") {
        button.innerHTML = `<span>${text}</span> <i class="fas fa-spinner fa-spin"></i>`;
        button.style.pointerEvents = 'none';
        button.style.opacity = '0.7';
    }

    function resetYtButton() {
        let btnText = "Subscribe";
        if (ytFakeFailureCount >= ytMaxFakeFailures) {
            btnText = "Click All Notifications!";
            ytStepTitle.innerHTML = `Turn On Notifications! 🔔`;
        }
        btnYt.innerHTML = `<span>${btnText}</span> <i class="fas fa-chevron-right"></i>`;
        btnYt.style.pointerEvents = 'auto';
        btnYt.style.opacity = '1';
        btnYt.style.background = '';
    }

    function completeStep(type, elementId, button, successText) {
        stepsStatus[type] = true;
        completedSteps++;

        document.getElementById(elementId).classList.add('completed');
        button.innerHTML = `<span>${successText}</span> <i class="fas fa-check-circle"></i>`;
        button.style.background = '#10b981';
        button.style.opacity = '1';
        button.style.pointerEvents = 'none';

        updateProgress();
    }

    function showNotSubModal() {
        notSubModal.style.display = 'flex';
        requestAnimationFrame(() => {
            notSubModal.classList.add('show');
        });
        document.body.style.overflow = 'hidden';
    }

    function hideNotSubModal() {
        notSubModal.classList.remove('show');
        setTimeout(() => {
            notSubModal.style.display = 'none';
        }, 300);
        document.body.style.overflow = '';
    }

    function showBellModal() {
        bellModal.style.display = 'flex';
        requestAnimationFrame(() => {
            bellModal.classList.add('show');
        });
        document.body.style.overflow = 'hidden';
    }

    function hideBellModal() {
        bellModal.classList.remove('show');
        setTimeout(() => {
            bellModal.style.display = 'none';
        }, 300);
        document.body.style.overflow = '';
    }

    function updateProgress() {
        const percentage = (completedSteps / totalSteps) * 100;
        progressBar.style.width = `${percentage}%`;
        progressText.innerText = `Unlock Progress ${completedSteps}/${totalSteps}`;
        progressPercent.innerText = `${Math.round(percentage)}%`;

        if (completedSteps === totalSteps) {
            enableUnlock();
        }
    }

    function enableUnlock() {
        btnUnlock.disabled = false;
        btnUnlock.classList.remove('disabled');
        btnUnlock.classList.add('active');
        btnUnlock.innerHTML = `<i class="fas fa-unlock"></i> <span>Unlock Link Now</span> <i class="fas fa-external-link-alt"></i>`;

        btnUnlock.addEventListener('click', () => {
            btnUnlock.innerHTML = `<span>Fetching Link...</span> <i class="fas fa-spinner fa-spin"></i>`;
            btnUnlock.style.pointerEvents = 'none';

            database.ref('settings/secretLink').once('value')
                .then((snapshot) => {
                    const secretLink = snapshot.val();
                    
                    if (secretLink) {
                        window.open(secretLink, "_blank");
                        
                        btnUnlock.innerHTML = `<i class="fas fa-check-circle"></i> <span>Success! Opening...</span>`;
                        setTimeout(() => {
                            btnUnlock.innerHTML = `<i class="fas fa-unlock"></i> <span>Unlock Link Now</span> <i class="fas fa-external-link-alt"></i>`;
                            btnUnlock.style.pointerEvents = 'auto';
                        }, 5000);
                    } else {
                        alert("Error: Secret link not found in Firebase (path: settings/secretLink). Please check your database.");
                        resetUnlockButton();
                    }
                })
                .catch((error) => {
                    console.error("Firebase fetch error:", error);
                    alert("Database Error! Failed to fetch the link.");
                    resetUnlockButton();
                });
        });
    }

    function resetUnlockButton() {
        btnUnlock.innerHTML = `<i class="fas fa-unlock"></i> <span>Unlock Link Now</span> <i class="fas fa-external-link-alt"></i>`;
        btnUnlock.style.pointerEvents = 'auto';
    }

});
