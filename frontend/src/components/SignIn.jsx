
import { useState } from "react";
import CreateProfile from './CreateProfile';

function SignIn({ onSave }){
    const [user, setUser] = useState("");
    const [password, setPassword] = useState("");
    const [createProfile, setCreateProfile] = useState(false);
    const [loading, setLoading] = useState(false);

    async function signIn() {
        if (loading) return;

        setLoading(true);

        try{
            const response = await fetch("http://localhost:8000/users/signin",{
                method: "POST",
                headers: {"Content-Type": "application/json"},
                body: JSON.stringify({
                    input: user,
                    password: password
                })
            });

            if (!response.ok){
                if (response.status === 401) {
                    throw new Error("Invalid username/email or password");
                }

                throw new Error("Failed to sign in. Please try again.");
            }

            const data = await response.json();
            onSave(data.userid);

        } catch (error){
            console.error("Failed to sign in", error);
            alert(error.message);
        } finally {
            setLoading(false);
        }
    }

    return(
    <div className="signIn">
        <div className='appHeader'>
            <h1>✨ App Name</h1>
        </div>
    {createProfile === false && (
    <div className="centeredPage">
        <div className="cardNarrow">
            <h2 className="pageTitle">Sign In</h2>
            <p className="pageSubtitle">Sign in to find match with others!</p>
            <form className="formStack" onSubmit={(e) => {e.preventDefault(); signIn();}}>
                <label className="field">Username or Email
                    <input className="textInput"
                        type="text"
                        placeholder="USERNAME/EMAIL@EXAMPLE.COM"
                        value={user}
                        onChange={(e) =>{setUser(e.target.value)}}
                        autoComplete="username"
                        required
                    />
                </label>
                <label className="field">Password
                <input className="textInput"
                    type="password"
                    placeholder="PASSWORD"
                    value={password}
                    onChange={(e) =>{setPassword(e.target.value)}}
                    autoComplete="current-password"
                    required
                />
                </label>
                <button className="appButton btnPrimary"
                    type="submit"
                    disabled={loading}
                >
                    {loading ? "SIGNING IN..." : "SIGN IN"}
                </button>
            </form>
            <p className="helperText centerText">
                    Don't have an account?{" "}
                    <button className="appButton btnLink"
                        type="button"
                        onClick={() => setCreateProfile(true)}
                    >Create profile
                    </button>
            </p>
        </div>
    </div>)}
    {createProfile === true && (<CreateProfile onSave={onSave}/>)}
    </div>);
}

export default SignIn;
