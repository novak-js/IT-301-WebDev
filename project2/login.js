const email = document.getElementById('email');
const password = document.getElementById('password');
const login = document.getElementById('login');
const message = document.getElementById('err');
const loginForm = document.getElementById('login_form');

// Sign in to Firebase
loginForm.addEventListener('submit', async function (event) {
    event.preventDefault();
    login.disabled = true;
    message.textContent = "";

    try {
        // Keep the user signed in when switching pages
        await auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL);
        await auth.signInWithEmailAndPassword(
            email.value.trim(), password.value);
        window.location.replace("index.html");
    } catch (error) {
        console.error("Firebase error:", error);
        message.textContent = "Login failed. Check your details.";
    } finally {
        login.disabled = false;
    }
});
