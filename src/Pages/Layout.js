import React, { useState, useEffect, Suspense } from "react";
import { Routes, Route, BrowserRouter, useLocation } from "react-router-dom";
import { Preloader } from "../Components/Preloader/Preloader";
import { Chat } from "./Chat/Chat";
import { Signup } from "./Authentication/Signup";
import { SignIn } from "./Authentication/SignIn";

const Layout = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  const [token, setToken] = useState(localStorage.getItem("token"));

  const location = useLocation();

  // Explicitly update the token state whenever the user changes pages so that we can navigate from page
  useEffect(() => {
    setToken(localStorage.getItem("token"));
  }, [location]);

  return (
    <>
      {loading ? (
        <Preloader />
      ) : (
        <div>
          <main>
            <Suspense>
              <Routes>
                {!token ? (
                  <>
                    <Route path="/" element={<SignIn />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/signin" element={<SignIn />} />
                    <Route path="*" element={<SignIn />} />
                  </>
                ) : (
                  <>
                  
                    <Route path="/" element={<Chat />} />
                    <Route path="*" element={<Chat />} />
                  </>
                )}
              </Routes>
            </Suspense>
          </main>
        </div>
      )}
    </>
  );
};

export default Layout;
