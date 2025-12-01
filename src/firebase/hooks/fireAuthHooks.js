
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from "firebase/auth";
import { useState } from "react";
import { doc, setDoc } from "firebase/firestore";
import { auth, dbFire } from "../config/firebase";

export const useLoginFire = (auth) => {
  const [error, setError] = useState(null);

  const login = async (email, password) => {
    try {
      setError(null);
      const res = await signInWithEmailAndPassword(auth, email, password);
      console.log("user logged in:", res.user);
      return res.user;
    } catch (err) {
      console.log(err);
      setError(err.message);

    }
  };

  return { error, login };
};

// ---------------------- SIGNUP HOOK ----------------------
export const useSignupFire = (auth) => {
  // יציג את השגיאה (אם יש) בהרשמה
  const [error, setError] = useState(null);

  const signup = async (email, password, fullName) => {
    try {
      setError(null);

      const res = await createUserWithEmailAndPassword(auth, email, password);

      await updateProfile(res.user, {
        displayName: fullName,
      });

      await setDoc(doc(dbFire, "users", res.user.uid), {
        fullName,
        email,
        createdAt: Date.now(),
      });

      console.log("user created:", res.user);
      return res.user;
    } catch (err) {
      console.log(err);
      setError(err.message);
    }
  };

  return { error, signup };
};

export const useLogoutFire = (auth) => {
  const logout = async () => {
    try {
      await signOut(auth);
      console.log("logged out");
      return "log out";
    } catch (err) {
      console.log(err.message);
    }
  };

  return { logout };
};

const logout = async () => {
  try {
    await signOut(auth)
    console.log("logged out");
    return "log out"
  } catch (err) {
    console.log(err.message);

  }


}