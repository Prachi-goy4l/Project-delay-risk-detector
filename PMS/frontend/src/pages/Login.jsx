import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import LoginForm from "../components/auth/LoginForm";
import { API_URL, saveSession } from "../utils/pms";
import axios from "axios";

export default function Login() {
    const navigate = useNavigate();
    useEffect(() => {
        document.title = "WorkSphere - Login";
    }, []);

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const trimmedEmail = email.trim();
        const trimmedPassword = password.trim();

        try {
            const response = await axios.post(`${API_URL}/auth/login`, {
                email: trimmedEmail,
                password: trimmedPassword
            });

            const { token, user } = response.data || {};
            if (!token || !user) {
                alert("The backend returned an invalid login response.");
                return;
            }

            const authenticatedUser = {
                ...user,
                role: user.role === "Manager" ? "Manager" : "Employee",
                projectIds: Array.isArray(user.projectIds) ? user.projectIds.map(String) : []
            };

            saveSession(token, authenticatedUser);
            navigate("/dashboard");
        } catch (error) {
            if (error.response?.status === 401 || error.response?.status === 400) {
                alert(error.response.data?.error || "Invalid email or password.");
                return;
            }
            console.error("Login request failed:", error);
            alert("Unable to connect to the backend API.");
        }
    }

    return (
        <AuthLayout
            pageClass="login-page"
            welcomeTitle="Welcome"
            welcomeHighlight="Back"
            welcomeDescription="Login to your account and continue managing your projects with ease."
            actionIcon="fa-check"
        >
            <LoginForm
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                onSubmit={handleSubmit}
            />
        </AuthLayout>
    );
}
