"use client";

import { useState, type FormEvent } from "react";

export function LoginForm({ nextPath, error }: { nextPath: string; error: boolean }) {
  const [visible, setVisible] = useState(false);
  const [pending, setPending] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (pending) {
      event.preventDefault();
      return;
    }
    setPending(true);
  }

  return (
    <form className="login-form" method="POST" action="/api/auth/login" onSubmit={onSubmit}>
      <input type="hidden" name="next" value={nextPath} />
      <label className="login-username" htmlFor="username">
        Username
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          defaultValue="wade@artexdata.co"
          readOnly
        />
      </label>
      <label htmlFor="password">Password</label>
      <div className="login-password-row">
        <input
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          required
          readOnly={pending}
        />
        <button
          type="button"
          className="btn-outline login-toggle"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
      {error ? (
        <p className="login-error" role="alert" aria-live="polite">
          Incorrect password. Please try again.
        </p>
      ) : (
        <p className="login-error login-error-empty" role="alert" aria-live="polite" />
      )}
      <button type="submit" className="btn-primary login-submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}
