import { logIn } from "../actions";
export const metadata = { title: "Admin Sign In | HavocX", robots: { index: false, follow: false } };
export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}) {
  const {error}=await searchParams;
  return <main style={{ minHeight: "100vh", background: "#0B0B0B", color: "#FFFFFF", padding: "10vh 6vw" }}>
    <h1>HavocX content administration</h1>
    <p>Authorized editors only.</p>
    <form action={logIn} style={{ maxWidth: 440, display: "grid", gap: 16 }}>
      <label htmlFor="admin-email">Account email (leave blank for owner recovery login)</label><input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} style={{padding:16,color:"#0B0B0B"}}/><label htmlFor="admin-pass">Password</label>
      <input id="admin-pass" type="password" name="password" required maxLength={256} autoComplete="current-password" style={{ padding: 16, color: "#0B0B0B" }} />
      <button type="submit" style={{ padding: 16, background: "#FF5200", color: "#0B0B0B" }}>Sign in</button>
    </form>
    {error&&<p role="alert">{error==="invalid"?"Invalid credentials.":"Sign-in temporarily unavailable. Try again later."}</p>}
  </main>;
}
