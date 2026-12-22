
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const loginButton = document.getElementById("login-btn");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        loginMessage.textContent = "";
        loginMessage.style.color = "#ff7777";

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (!email || !password) {
            loginMessage.textContent =
                "Please enter email and password.";
            return;
        }

        if (!sb) {
            loginMessage.textContent =
                "Supabase connection unavailable.";
            return;
        }

        loginButton.disabled = true;
        loginButton.textContent = "Please wait...";

        try {
            // Step 1: Login with Supabase
            const { data, error } = await sb.auth.signInWithPassword({
                email: email,
                password: password
            });

            if (error) throw error;

            if (!data.user) {
                throw new Error("User verification failed.");
            }

            // Step 2: Verify admin permission
            const { data: adminRecord, error: adminError } = await sb
                .from("admin_users")
                .select("user_id")
                .eq("user_id", data.user.id)
                .maybeSingle();

            if (adminError) throw adminError;

            // Step 3: Reject non-admin users
            if (!adminRecord) {
                await sb.auth.signOut();
                throw new Error(
                    "This account is not authorized as admin."
                );
            }

            // Step 4: Redirect authorized admin
            loginMessage.style.color = "#39ff14";
            loginMessage.textContent = "Login successful!";

            window.location.href = "admin.html";

        } catch (error) {
            loginMessage.style.color = "#ff7777";
            loginMessage.textContent =
                error.message || "Login failed.";

        } finally {
            loginButton.disabled = false;
            loginButton.textContent = "Login to Dashboard";
        }
    });
}
