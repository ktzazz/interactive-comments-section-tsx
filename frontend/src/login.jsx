import { useContext, useState } from "react";
import { UserContext } from "./context/UserContext";
import { useForm } from "react-hook-form";

export const LogIn = () => {
  const { user, login, logout, registerUser, newComment } = useContext(UserContext);
  const [accountForm, setAccountForm] = useState("null");
  const [authError, setAuthError] = useState(""); //authentication error

  //hook for log in
  const {
    register: registerLogin,
    handleSubmit: handleSubmitLogin,
    formState: { errors: errorsLogin },
    reset: resetLogin,
  } = useForm();

  //hook for register
  const {
    register: registerSignUp,
    handleSubmit: handleSubmitSignUp,
    formState: { errors: errorsSignUp },
    reset: resetSignUp,
  } = useForm();

  //hook for content
  const {
    register: registerComment,
    handleSubmit: handleSubmitComment,
    formState: { errors: errorsComment, isValid },
    reset: resetComment,
  } = useForm({
    mode: "onChange", //Validate on real time while the user is typing
  });

  const handleRegisterSubmit = async (data) => {
    // on react-form-hook, images come in data.avatar[0]
    const file = data.avatar ? data.avatar[0] : null;
    const result = await registerUser(data.username, data.password, file);
    setAuthError("");

    if (!result.success) {
      setAuthError(result.error || "There was an error signing up");
    }
  };

  const handleLoginSubmit = async (data) => {
    const result = await login(data.username, data.password);
    setAuthError("");

    if (!result.success) {
      setAuthError(result.error || "Invalid credentials");
    }
  };

  const handleLogOut = () => {
    logout();
    resetLogin();
    resetSignUp();
    setAccountForm("null");
    setAuthError("");
  };

  const submitComment = (data) => {
    //data is what the user wrote
    //user comes from userContext with the logged user
    newComment(data.content, user.username, user.avatar);
    resetComment();
  };

  return (
    <>
      {user ? (
        <>
          <div>
            <img
              src={
                user.avatar.startsWith("/uploads")
                  ? `${import.meta.env.VITE_API_URL}${user.avatar}`
                  : user.avatar
              }
              alt={`${user.username}'s profile picture`}
            />
          </div>
          <form onSubmit={handleSubmitComment(submitComment)}>
            <div>
              <input
                type='text'
                placeholder='Write new comment...'
                {...registerComment("content", {
                  required: true,
                })}
              />
              <button type='submit' disabled={!isValid}>
                Comment
              </button>
            </div>
            {errorsComment.content && <p>{errorsComment.content.message}</p>}
          </form>
          <div>
            <button onClick={handleLogOut}>Log Out</button>
          </div>
        </>
      ) : (
        <div>
          <p>
            <button type='button' onClick={() => (setAccountForm("LogIn"), resetSignUp())}>
              Log In
            </button>{" "}
            or
            <button type='button' onClick={() => (setAccountForm("SignUp"), resetLogin())}>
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
                  <input
                    type='password'
                    placeholder='Password'
                    {...registerLogin("password", {
                      required: "Password is required",
                    })}
                  />
                  {errorsLogin.password && <p>{errorsLogin.password.message}</p>}{" "}
                  {authError && <p>{authError}</p>}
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

                  <input
                    type='password'
                    placeholder='Password'
                    {...registerSignUp("password", {
                      required: "Password is required",
                    })}
                  />
                  {errorsSignUp.password && <p>{errorsSignUp.password.message}</p>}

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
