import React, { useState } from "react";
import "./Signup.css";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useFormik } from "formik";
import { axiosInstance } from "../../axiosInstance";
import * as yup from "yup";

let validationSchema = yup.object({
  email: yup.string().email("Invalid email").required("Email is required"),
  password: yup
    .string()
    .required("Password is required")
    .max(10, "Password must not exceed 10 characters"),
});

export const SignIn = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: {
      email: "",
      password: "",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        setLoading(true);
        const response = await axiosInstance.post("/user/signin", values);
        if (response.data.status === "success" || response.status === 200) {
          toast.success(response.data.message || "Signin successfull");
          navigate("/");
          localStorage.setItem("token",response.data.token);
          localStorage.setItem("user_id",response.data?.data.id);
          localStorage.setItem("user_email",response.data?.data.email);
        }
      } catch (error) {
        console.log(error.response.data.message || "Failed to sigin");
        toast.error(error.response.data.message || "Failed to sigin");
      } finally {
        setLoading(false);
      }
    },
  });
  return (
    <>
      <Toaster />

      <div className="signup-container">
        <form onSubmit={formik.handleSubmit}>
          <div className="signin-card">
            <h2>Welcome Back</h2>
            <p>Access your ChatZone account</p>

            <div className="signup-input">
              <label>
                Email <span className="text-danger">*</span>
              </label>
              <input
                type="email"
                placeholder="Enter your email"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.email && formik.touched.email && (
                <div className="error-text">{formik.errors.email}</div>
              )}
            </div>

            <div className="signup-input">
              <label>
                Password <span className="text-danger">*</span>
              </label>
              <input
                type="password"
                placeholder="Enter password"
                name="password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.password && formik.touched.password && (
                <div className="error-text">{formik.errors.password}</div>
              )}
            </div>

            <div>
              Create account ?{" "}
              <Link to="/signup" className="alreadySignIn">
                Sign Up
              </Link>
            </div>

            <button className="signup-btn" type="submit">
              {loading ? "Submitting..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};
