import { logIn } from "../actions";
export const metadata = { title: "Admin Sign In | HavocX", robots: { index: false, follow: false } };
export default function Login() {
  return <main style={{ minHeight: "100vh", background: "#171916", color: "#F5F3EB", padding: "10vh 6vw" }}>
    <h1>HavocX content administration</h1>
    <p>Authorized editors only.</p>
    <form action={logIn} style={{ maxWidth: 440, display: "grid", gap: 16 }}>
      <label htmlFor="admin-pass">Admin password</label>
      <input id="admin-pass" type="password" name="password" required autoComplete="current-password" style={{ padding: 16, color: "#171916" }} />
      <button type="submit" style={{ padding: 16, background: "#F34D32", color: "#171916" }}>Sign in</button>
    </form>
    <p role="status">Invalid credentials return to this page without granting access.</p>
  </main>;
}
