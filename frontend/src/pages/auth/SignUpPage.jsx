import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import AuthPageLayout, {
  AuthError,
  AuthField,
  AuthSubmitButton,
} from "./AuthPageLayout.jsx";

export default function SignUpPage() {
  const { register, bootstrapError } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    if (values.password !== values.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const { confirmPassword, ...accountDetails } = values;
      await register(accountDetails);
      navigate("/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }

  function update(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <AuthPageLayout
      title="Create your account"
      description="Request access to LeadFlow. An administrator must approve your account before you can use the workspace."
      footer={
        <>
          Already have an account?{" "}
          <Link className="font-semibold text-blue-700 hover:text-blue-800" to="/login">
            Sign in
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <AuthError message={error || bootstrapError} />
        <AuthField
          label="Your name"
          name="name"
          value={values.name}
          onChange={update}
          autoComplete="name"
          maxLength={80}
        />
        <AuthField
          label="Email address"
          name="email"
          type="email"
          value={values.email}
          onChange={update}
          autoComplete="email"
          maxLength={254}
        />
        <div className="space-y-1.5">
          <AuthField
            label="Password"
            name="password"
            type="password"
            value={values.password}
            onChange={update}
            autoComplete="new-password"
            minLength={12}
            maxLength={128}
          />
          <AuthField
            label="Confirm password"
            name="confirmPassword"
            type="password"
            value={values.confirmPassword}
            onChange={update}
            autoComplete="new-password"
            maxLength={128}
          />
          <p className="text-xs leading-5 text-slate-500">
            Use at least 12 characters. Passwords are never stored as plain text.
          </p>
        </div>
        <AuthSubmitButton busy={busy} label="Create account" />
      </form>
    </AuthPageLayout>
  );
}
