
import React, { useState, createContext, useEffect } from "react";
import { useDispatch } from "react-redux";
import { setCartUser } from "../redux/cartSlice";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("userInfo")) || null;
        } catch {
            return null;
        }
    });

    const dispatch = useDispatch();

    // Get the logged-in user's ID
    const getUserId = (userData) => {
        return (
            userData?._id ||
            userData?.id ||
            userData?.user?._id ||
            userData?.user?.id ||
            null
        );
    };

    // Restore the correct cart when the app loads
    useEffect(() => {
        dispatch(setCartUser(getUserId(user)));
    }, [user, dispatch]);

    // Login
    const login = (userData) => {
        setUser(userData);

        localStorage.setItem(
            "userInfo",
            JSON.stringify(userData)
        );

        dispatch(setCartUser(getUserId(userData)));
    };

    // Logout
    const logout = () => {
        setUser(null);

        localStorage.removeItem("userInfo");

        dispatch(setCartUser(null));
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};
