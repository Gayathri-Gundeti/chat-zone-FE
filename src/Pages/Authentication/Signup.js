import React, { useState } from "react";
import "./Signup.css";
import { Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { useFormik } from "formik";
import { axiosInstance } from "../../axiosInstance";
import * as yup from "yup";

let validationSchema = yup.object({
  name: yup.string().required("Full name is required"),
  email: yup.string().email("Invalid Email").required("Email is required"),
  password: yup
    .string()
    .required("Password is required")
    .max(10, "Password must not exceed 10 characters"),
  confirm_password: yup
    .string()
    .required("Confirm password is required")
    .max(10, "Confirm password must not exceed 10 characters"),
  bio: yup.string().max(500, "Bio must not exceed 500 characters"),
});

export const Signup = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      password: "",
      confirm_password: "",
      bio: "",
    },
    validationSchema: validationSchema,
    onSubmit: async (values, { resetForm }) => {
      try {
        setLoading(true);
        const response = await axiosInstance.post("/user/signup", values);
        if (response.data.status === "success" || response.status === 200) {
          toast.success(response.data.message || "Signup successfull");
          resetForm();
          setTimeout(() => {
            navigate("/");
          }, 1000);
        }
      } catch (error) {
        console.log(error.response?.data.message || "Failed to Signup");
        toast.error(error.response?.data.message || "Failed to Signup");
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
          <div className="signup-card">
            <h2>Create Account</h2>
            <p>Join ChatZone today</p>

            {/* <div className="profile-upload">
          <div className="signup-avatar">G</div>

          <input
            type="file"
            accept="image/*"
          />
        </div> */}

            <div className="signup-input">
              <label>
                Full Name <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter your name"
                name="name"
                value={formik.values.name}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.name && formik.touched.name && (
                <div className="error-text">{formik.errors.name}</div>
              )}
            </div>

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

            <div className="signup-input">
              <label>
                Confirm Password <span className="text-danger">*</span>
              </label>
              <input
                type="password"
                placeholder="Confirm password"
                name="confirm_password"
                value={formik.values.confirm_password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.errors.confirm_password &&
                formik.touched.confirm_password && (
                  <div className="error-text">
                    {formik.errors.confirm_password}
                  </div>
                )}
            </div>

            <div className="signup-input">
              <label>Bio</label>
              <textarea
                rows="3"
                placeholder="Tell us about yourself..."
                name="bio"
                value={formik.values.bio}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              <div className="bio-count">{formik.values.bio.length}/500</div>
                {formik.errors.bio && formik.touched.bio && (
                <div className="error-text">{formik.errors.bio}</div>
              )}
            </div>
            <div>
              Already have account ?{" "}
              <Link to="/signin" className="alreadySignIn">
                Sign In
              </Link>
            </div>

            <button className="signup-btn" type="submit">
              {loading ? "Submitting..." : "Create Account"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};
