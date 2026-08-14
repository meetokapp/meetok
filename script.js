/* =====================================================
   MEETOK
   script.js
===================================================== */


/* =====================================================
   STORAGE
===================================================== */

const ACCOUNTS_KEY = "meetok_accounts";
const CURRENT_ACCOUNT_KEY = "meetok_current_account";


/* =====================================================
   PAGE HELPERS
===================================================== */

const pages = [
    "loginPage",
    "signupPage",
    "forgotPasswordPage",
    "switchAccountPage",
    "termsPage",
    "privacyPage"
];


function hideAllPages() {
    pages.forEach(function (pageId) {
        const page = document.getElementById(pageId);

        if (page) {
            page.classList.add("hidden");
        }
    });
}


function showPage(pageId) {
    hideAllPages();

    const page = document.getElementById(pageId);

    if (page) {
        page.classList.remove("hidden");
    }
}


/* =====================================================
   LOGIN / SIGNUP NAVIGATION
===================================================== */

function showLogin() {
    showPage("loginPage");
}


function showSignup() {
    showPage("signupPage");
}


function showForgotPassword() {
    showPage("forgotPasswordPage");
}


function showTerms() {
    showPage("termsPage");
}


function showPrivacy() {
    showPage("privacyPage");
}


function showSwitchAccount() {
    renderAccounts();
    showPage("switchAccountPage");
}


/* =====================================================
   NOTIFICATION
===================================================== */

let notificationTimer;


function showNotification(message) {

    const notification =
        document.getElementById("notification");

    const messageElement =
        document.getElementById("notificationMessage");

    if (!notification || !messageElement) {
        return;
    }

    messageElement.textContent = message;

    notification.classList.add("show");

    clearTimeout(notificationTimer);

    notificationTimer = setTimeout(function () {
        notification.classList.remove("show");
    }, 3000);
}


/* =====================================================
   PASSWORD VISIBILITY
===================================================== */

function togglePassword(inputId, button) {

    const input = document.getElementById(inputId);

    if (!input) {
        return;
    }

    if (input.type === "password") {

        input.type = "text";

        button.textContent = "Hide";

    } else {

        input.type = "password";

        button.textContent = "Show";
    }
}


/* =====================================================
   GET ACCOUNTS
===================================================== */

function getAccounts() {

    try {

        const accounts =
            localStorage.getItem(ACCOUNTS_KEY);

        if (!accounts) {
            return [];
        }

        return JSON.parse(accounts);

    } catch (error) {

        console.error(
            "Could not load accounts:",
            error
        );

        return [];
    }
}


/* =====================================================
   SAVE ACCOUNTS
===================================================== */

function saveAccounts(accounts) {

    localStorage.setItem(
        ACCOUNTS_KEY,
        JSON.stringify(accounts)
    );
}


/* =====================================================
   SIGN UP
===================================================== */

function signup(event) {

    event.preventDefault();

    const fullName =
        document.getElementById("fullName").value.trim();

    const username =
        document.getElementById("username").value
            .trim()
            .toLowerCase();

    const email =
        document.getElementById("signupEmail").value
            .trim()
            .toLowerCase();

    const dateOfBirth =
        document.getElementById("dateOfBirth").value;

    const password =
        document.getElementById("signupPassword").value;

    const terms =
        document.getElementById("terms").checked;


    /* =========================
       VALIDATION
    ========================= */

    if (!fullName ||
        !username ||
        !email ||
        !dateOfBirth ||
        !password) {

        showNotification(
            "Please complete all fields."
        );

        return;
    }


    if (username.length < 3) {

        showNotification(
            "Username must be at least 3 characters."
        );

        return;
    }


    if (password.length < 8) {

        showNotification(
            "Password must contain at least 8 characters."
        );

        return;
    }


    if (!terms) {

        showNotification(
            "Please accept the Terms of Service."
        );

        return;
    }


    /* =========================
       CHECK EXISTING ACCOUNT
    ========================= */

    const accounts = getAccounts();

    const emailExists =
        accounts.some(function (account) {
            return account.email === email;
        });

    const usernameExists =
        accounts.some(function (account) {
            return account.username === username;
        });


    if (emailExists) {

        showNotification(
            "An account with this email already exists."
        );

        return;
    }


    if (usernameExists) {

        showNotification(
            "That username is already taken."
        );

        return;
    }


    /* =========================
       CREATE ACCOUNT
    ========================= */

    const account = {

        id:
            "user_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .substring(2, 8),

        fullName: fullName,

        username: username,

        email: email,

        dateOfBirth: dateOfBirth,

        /*
         * DEMO ONLY.
         *
         * Never store real passwords
         * like this in a production website.
         *
         * Supabase Authentication will
         * handle passwords later.
         */

        demoPassword: password,

        avatar: "",

        createdAt:
            new Date().toISOString()
    };


    accounts.push(account);

    saveAccounts(accounts);


    localStorage.setItem(
        CURRENT_ACCOUNT_KEY,
        account.id
    );


    /* =========================
       SUCCESS
    ========================= */

    showNotification(
        "Welcome to MEETOK, @" + username + "!"
    );


    document.getElementById(
        "signupForm"
    ).reset();


    /*
     * Give the notification time to appear,
     * then show the login screen.
     */

    setTimeout(function () {

        showLogin();

        document.getElementById(
            "loginEmail"
        ).value = email;

    }, 900);
}


/* =====================================================
   LOGIN
===================================================== */

function login(event) {

    event.preventDefault();


    const identifier =
        document.getElementById("loginEmail")
            .value
            .trim()
            .toLowerCase();

    const password =
        document.getElementById("loginPassword")
            .value;


    if (!identifier || !password) {

        showNotification(
            "Enter your email/username and password."
        );

        return;
    }


    const accounts = getAccounts();


    /*
     * Demo authentication.
     *
     * Real authentication will be handled
     * by Supabase later.
     */

    const account =
        accounts.find(function (user) {

            return (
                user.email === identifier ||
                user.username === identifier
            );

        });


    if (!account) {

        showNotification(
            "Account not found. Please sign up first."
        );

        return;
    }


    if (account.demoPassword !== password) {

        showNotification(
            "Incorrect password."
        );

        return;
    }


    /* =========================
       LOGIN SUCCESS
    ========================= */

    localStorage.setItem(
        CURRENT_ACCOUNT_KEY,
        account.id
    );


    showNotification(
        "Welcome back, @" +
        account.username +
        "!"
    );


    /*
     * Later this will redirect to:
     *
     * home.html
     *
     * where the MEETOK video feed will live.
     */

    setTimeout(function () {

        showNotification(
            "MEETOK home feed is coming next."
        );

    }, 1200);
}


/* =====================================================
   FORGOT PASSWORD
===================================================== */

function resetPassword(event) {

    event.preventDefault();


    const email =
        document.getElementById("resetEmail")
            .value
            .trim()
            .toLowerCase();


    if (!email) {

        showNotification(
            "Please enter your email."
        );

        return;
    }


    const accounts = getAccounts();


    const account =
        accounts.find(function (user) {
            return user.email === email;
        });


    if (!account) {

        /*
         * We don't reveal whether an email
         * exists in a real authentication system.
         */

        showNotification(
            "If that email is registered, a reset link will be sent."
        );

        return;
    }


    showNotification(
        "Password reset will be connected to email authentication next."
    );
}


/* =====================================================
   GOOGLE
===================================================== */

function continueWithGoogle() {

    showNotification(
        "Google sign-in will be connected with Supabase OAuth."
    );
}


/* =====================================================
   APPLE
===================================================== */

function continueWithApple() {

    showNotification(
        "Apple sign-in will be connected with Supabase OAuth."
    );
}


/* =====================================================
   FACEBOOK
   Optional future provider
===================================================== */

function continueWithFacebook() {

    showNotification(
        "Facebook sign-in will be connected later."
    );
}


/* =====================================================
   RENDER ACCOUNTS
===================================================== */

function renderAccounts() {

    const accountList =
        document.getElementById("accountList");

    if (!accountList) {
        return;
    }


    const accounts = getAccounts();


    accountList.innerHTML = "";


    if (accounts.length === 0) {

        const emptyMessage =
            document.createElement("p");

        emptyMessage.textContent =
            "No accounts have been added yet.";

        emptyMessage.style.color = "#888";
        emptyMessage.style.fontSize = "14px";
        emptyMessage.style.textAlign = "center";
        emptyMessage.style.padding = "20px 0";

        accountList.appendChild(
            emptyMessage
        );

        return;
    }


    accounts.forEach(function (account) {

        const accountButton =
            document.createElement("button");

        accountButton.type = "button";

        accountButton.className =
            "account-item";


        const avatar =
            document.createElement("div");

        avatar.className =
            "account-avatar";


        const firstLetter =
            account.fullName
                .charAt(0)
                .toUpperCase();


        avatar.textContent =
            firstLetter;


        const accountInfo =
            document.createElement("div");

        accountInfo.className =
            "account-info";


        const name =
            document.createElement("span");

        name.className =
            "account-name";

        name.textContent =
            account.fullName;


        const username =
            document.createElement("span");

        username.className =
            "account-username";

        username.textContent =
            "@" + account.username;


        accountInfo.appendChild(name);

        accountInfo.appendChild(username);


        accountButton.appendChild(avatar);

        accountButton.appendChild(accountInfo);


        accountButton.addEventListener(
            "click",
            function () {
                switchAccount(account.id);
            }
        );


        accountList.appendChild(
            accountButton
        );

    });
}


/* =====================================================
   SWITCH ACCOUNT
===================================================== */

function switchAccount(accountId) {

    const accounts = getAccounts();


    const account =
        accounts.find(function (user) {
            return user.id === accountId;
        });


    if (!account) {

        showNotification(
            "Account could not be found."
        );

        return;
    }


    localStorage.setItem(
        CURRENT_ACCOUNT_KEY,
        account.id
    );


    showNotification(
        "Switched to @" +
        account.username
    );


    setTimeout(function () {

        showLogin();

        document.getElementById(
            "loginEmail"
        ).value = account.email;

    }, 800);
}


/* =====================================================
   LOG OUT ALL ACCOUNTS
===================================================== */

function logoutAllAccounts() {

    localStorage.removeItem(
        CURRENT_ACCOUNT_KEY
    );

    localStorage.removeItem(
        ACCOUNTS_KEY
    );


    showNotification(
        "All MEETOK demo accounts have been logged out."
    );


    setTimeout(function () {

        showLogin();

    }, 800);
}


/* =====================================================
   GET CURRENT ACCOUNT
===================================================== */

function getCurrentAccount() {

    const currentId =
        localStorage.getItem(
            CURRENT_ACCOUNT_KEY
        );


    if (!currentId) {
        return null;
    }


    const accounts = getAccounts();


    return accounts.find(function (account) {

        return account.id === currentId;

    }) || null;
}


/* =====================================================
   CREATE DEMO ACCOUNT
   Useful for testing
===================================================== */

function createDemoAccount() {

    const accounts = getAccounts();


    const demoAccount = {

        id:
            "demo_" +
            Date.now(),

        fullName:
            "MEETOK User",

        username:
            "meetokuser",

        email:
            "demo@meetok.app",

        dateOfBirth:
            "2000-01-01",

        demoPassword:
            "Meetok123",

        avatar:
            "",

        createdAt:
            new Date().toISOString()
    };


    accounts.push(demoAccount);

    saveAccounts(accounts);


    showNotification(
        "Demo account created."
    );


    renderAccounts();
}


/* =====================================================
   KEYBOARD SHORTCUTS
===================================================== */

document.addEventListener(
    "keydown",
    function (event) {

        /*
         * Escape closes notifications.
         */

        if (event.key === "Escape") {

            const notification =
                document.getElementById(
                    "notification"
                );

            if (notification) {
                notification.classList.remove(
                    "show"
                );
            }
        }

    }
);


/* =====================================================
   INITIALIZATION
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        /*
         * Start on login page.
         */

        showLogin();


        /*
         * Make sure account list is ready.
         */

        renderAccounts();


        console.log(
            "MEETOK authentication system loaded."
        );

    }
);
