import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.jsx";
import AuthPageLayout, {
  AuthError,
  AuthField,
  AuthSubmitButton,
} from "./AuthPageLayout.jsx";

export default function LoginPage() {
  const { login, bootstrapError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(values);
      navigate(location.state?.from?.pathname ?? "/dashboard", { replace: true });
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to sign in. Please try again.",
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
      title="Welcome back"
      description="Sign in to check your account request or access your LeadFlow workspace."
      footer={
        <>
          Don’t have an account?{" "}
          <Link className="font-semibold text-blue-700 hover:text-blue-800" to="/signup">
            Create an account
          </Link>
        </>
      }
    >
      <form className="space-y-4" onSubmit={submit}>
        <AuthError message={error || bootstrapError} />
        <AuthField
          label="Email address"
          name="email"
          type="email"
          value={values.email}
          onChange={update}
          autoComplete="email"
          maxLength={254}
        />
        <AuthField
          label="Password"
          name="password"
          type="password"
          value={values.password}
          onChange={update}
          autoComplete="current-password"
          maxLength={128}
        />
        <AuthSubmitButton busy={busy} label="Sign in" />
      </form>
    </AuthPageLayout>
  );
}
