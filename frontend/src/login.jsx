import { useContext, useState } from "react";
import { UserContext } from "./context/UserContext";
import { useForm } from "react-hook-form";

export const LogIn = () => {
  const { user, login, logout, registerUser } = useContext(UserContext);
  const [accountForm, setAccountForm] = useState("");

  //hook for log in
  const {
    register: registerLogin,
    handleSubmit: handleSubmitLogin,
    formState: { errors: errorsLogin },
  } = useForm();

  //hook for register
  const {
    register: registerSignUp,
    handleSubmit: handleSubmitSignUp,
    formState: { errors: errorsSignUp },
  } = useForm();

  const handleRegisterSubmit = async (data) => {
    // on react-form-hook, images come in data.avatar[0]
    const file = data.avatar ? data.avatar[0] : null;
    const result = await registerUser(data.username, file);

    if (!result.success) {
      alert(result.errors || "There was an error signing up");
    }
  };

  const handleLoginSubmit = async (data) => {
    const result = await login(data.username);
    if (!result.success) {
      alert(result.errors);
    }
  };

  return (
    <>
      {user ? (
        <>
          <div>
            <p>
              Welcome Back <span>{user.username}</span>
            </p>
            <img
              src={
                user.avatar.startsWith("/uploads")
                  ? `${import.meta.env.VITE_API_URL}${user.avatar}`
                  : user.avatar
              }
              alt={`${user.username}'s profile picture`}
            />
          </div>
          {console.log(user.avatar)}
          <div>
            <button onClick={logout}>Log Out</button>
          </div>
        </>
      ) : (
        <div>
          <p>
            <button type='button' onClick={() => setAccountForm("LogIn")}>
              Log In
            </button>{" "}
            or
            <button type='button' onClick={() => setAccountForm("SignUp")}>
              Sign Up
            </button>{" "}
            to join the conversation{" "}
          </p>
          {accountForm === "null" ? (
            <div></div>
          ) : (
            <>
              {accountForm === "LogIn" && (
                <form onSubmit={handleSubmitLogin(handleLoginSubmit)}>
                  <input
                    type='text'
                    placeholder='Username'
                    {...registerLogin("username", {
                      required: "Username is required",
                    })}
                  />
                  {errorsLogin.username && <p>{errorsLogin.username.message}</p>}
                  <button type='submit'>Log In</button>
                </form>
              )}
              {accountForm === "SignUp" && (
                <form onSubmit={handleSubmitSignUp(handleRegisterSubmit)}>
                  <input
                    type='text'
                    placeholder='Username'
                    {...registerSignUp("username", {
                      required: "Username is required",
                    })}
                  />
                  {errorsSignUp.username && <p>{errorsSignUp.username.message}</p>}

                  <label>Choose profile picture</label>
                  <input type='file' accept='image/*' {...registerSignUp("avatar")} />

                  <button type='submit'>Register</button>
                </form>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
};
