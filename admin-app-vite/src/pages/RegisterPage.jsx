import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CircularProgress,
  Snackbar,
  Alert,
} from "@mui/material";
import {
  ArrowForward,
  ArrowBack,
  LockOutlined,
} from "@mui/icons-material";

import FormField from "../components/FormField";
import RegisterFields from "../configs/RegisterFields";

import "../styles/Register.css";

const RegisterPage = () => {
  const navigate = useNavigate();

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  // ✅ Dynamic initial form
  const initialForm = RegisterFields.reduce((acc, step) => {
    step.fields.forEach((field) => {
      acc[field.name] = field.type === "checkbox" ? [] : "";
    });
    return acc;
  }, {});

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  const steps = [
    { name: "Basic Info", desc: "Personal information" },
    { name: "Profile Details", desc: "Professional details" },
    { name: "Preferences", desc: "Expectations" },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      const currentValues = form[name] || [];
      const updatedValues = checked
        ? [...currentValues, value]
        : currentValues.filter((v) => v !== value);

      setForm({ ...form, [name]: updatedValues });
    } else {
      setForm({ ...form, [name]: value });

      if (errors[name]) {
        setErrors({ ...errors, [name]: "" });
      }
    }
  };

  // ✅ Validation (same logic preserved)
  const validateStep = () => {
    const newErrors = {};

    if (activeStep === 0) {
      if (!form.firstName.trim()) newErrors.firstName = "First name is required";
      if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
      if (!form.dateOfBirth) newErrors.dateOfBirth = "Date of birth is required";
      if (!form.gender) newErrors.gender = "Gender is required";
      if (!form.maritalStatus) newErrors.maritalStatus = "Marital status is required";
      if (!form.religion) newErrors.religion = "Religion is required";
      if (!form.subcaste) newErrors.subcaste = "Subcaste is required";
    } else if (activeStep === 1) {
      if (!form.phone) newErrors.phone = "Phone number is required";
      else if (!/^\d{10}$/.test(form.phone))
        newErrors.phone = "Enter valid 10-digit phone number";
      if (!form.occupation) newErrors.occupation = "Occupation is required";
    } else if (activeStep === 2) {
      if (!form.height) newErrors.height = "Height is required";
      else if (form.height < 100 || form.height > 250)
        newErrors.height = "Height must be between 100-250 cm";

      if (!form.weight) newErrors.weight = "Weight is required";
      else if (form.weight < 30 || form.weight > 200)
        newErrors.weight = "Weight must be between 30-200 kg";

      if (!form.education) newErrors.education = "Education is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      if (!completedSteps.includes(activeStep)) {
        setCompletedSteps([...completedSteps, activeStep]);
      }

      if (activeStep === steps.length - 1) {
        handleSubmit();
      } else {
        setActiveStep((prev) => prev + 1);
      }
    } else {
      setSnackbar({
        open: true,
        message: "Please fill all required fields correctly",
        severity: "warning",
      });
    }
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch("http://localhost:8000/api/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        setSnackbar({
          open: true,
          message: "Registration successful! Redirecting...",
          severity: "success",
        });
        setTimeout(() => navigate("/home"), 2000);
      } else {
        const data = await response.json();
        setSnackbar({
          open: true,
          message: data.message || "Registration failed",
          severity: "error",
        });
      }
    } catch {
      setSnackbar({
        open: true,
        message: "Something went wrong. Please try again.",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  // ✅ Get current step fields dynamically
  const currentFields =
    RegisterFields.find((s) => s.step === activeStep)?.fields || [];

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-content">
          <div className="register-scrollable">
            <div className="content-header">
              <h2 className="content-title">{steps[activeStep].name}</h2>
              <p className="content-subtitle">
                {activeStep === 0 && "Let's start with your basic information"}
                {activeStep === 1 && "Tell us more about your professional background"}
                {activeStep === 2 && "Almost done! Share your preferences"}
              </p>
            </div>

            {/* ✅ Dynamic Form */}
            <div className="form-section">
              <div className="form-grid">
                {currentFields.map((field) => (
                  <div
                    key={field.name}
                    className={field.fullWidth ? "input-group form-field-full" : "input-group"}
                  >
                    <FormField
                      {...field}
                      value={form[field.name]}
                      onChange={handleChange}
                    />

                    {errors[field.name] && (
                      <div className="field-error">{errors[field.name]}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Buttons */}
            <div className="button-group">
              <button
                className="btn-back"
                disabled={activeStep === 0 || loading}
                onClick={handleBack}
              >
                <ArrowBack style={{ fontSize: 18 }} />
                Back
              </button>

              <button
                className="btn-next"
                disabled={loading}
                onClick={handleNext}
              >
                {loading ? (
                  <CircularProgress size={20} style={{ color: "#fff" }} />
                ) : activeStep === steps.length - 1 ? (
                  <>
                    <LockOutlined style={{ fontSize: 18 }} />
                    Submit
                  </>
                ) : (
                  <>
                    Next
                    <ArrowForward style={{ fontSize: 18 }} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          sx={{ borderRadius: "12px" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default RegisterPage;