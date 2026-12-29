import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import AuthLayout from "../components/auth/AuthLayout";
import SignupForm from "../components/auth/SignupForm";
import { API_URL } from "../utils/pms";
import axios from "axios";

export default function Signup() {
    const navigate = useNavigate();
    useEffect(() => {
        document.title = "WorkSphere - Sign Up";
    }, []);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();

        const trimmedName = name.trim();
        const trimmedEmail = email.trim();

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            alert("Password must be at least 6 characters.");
            return;
        }

        try {
            await axios.post(`${API_URL}/auth/register`, {
                name: trimmedName,
                email: trimmedEmail,
                password
            });

            alert("Account created successfully!");
            navigate("/login");
        } catch (error) {
            if (error.response?.data?.error) {
                alert(error.response.data.error);
                return;
            }
            console.error("Signup error:", error);

            alert(
                "Unable to connect to the server.\n" +
                "Please make sure the backend server is running."
            );
        }
    }

    return (
        <AuthLayout
            pageClass="signup-page"
            welcomeTitle="Build Your"
            welcomeHighlight="Workspace"
            welcomeDescription="Create your account and start managing your projects today."
            actionIcon="fa-plus"
        >
            <SignupForm
                name={name}
                setName={setName}
                email={email}
                setEmail={setEmail}
                password={password}
                setPassword={setPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                showPassword={showPassword}
                setShowPassword={setShowPassword}
                showConfirmPassword={showConfirmPassword}
                setShowConfirmPassword={setShowConfirmPassword}
                onSubmit={handleSubmit}
            />
        </AuthLayout>
    );
}
