import { logIn } from "../actions";
import { brandAssets } from "@/src/components/brand/assets";

export const metadata = { title: "Admin Sign In", robots: { index: false, follow: false } };

export default async function Login({searchParams}:{searchParams:Promise<{error?:string}>}) {
  const {error}=await searchParams;
  return <main className="hx-admin-login">
    <div className="hx-admin-login-brand">
      <img src={brandAssets.logoDark} alt="HavocX Agency" width={180}/>
      <div><span className="hx-admin-kicker">Private workspace</span><h2>Built to work.<br/>Engineered to last.</h2><p>Manage the website, portfolio and client enquiries in one place.</p></div>
      <a href={process.env.SITE_URL||"https://havocxagency.site"}>Visit website</a>
    </div>
    <div className="hx-admin-login-panel">
      <section aria-labelledby="login-title">
        <span className="hx-admin-kicker">HavocX / Administration</span>
        <h1 id="login-title">Welcome back.</h1>
        <p>Sign in to your secure workspace.</p>
        {error&&<p role="alert">{error==="invalid"?"Invalid credentials. Please try again.":"Sign-in temporarily unavailable. Try again later."}</p>}
        <form action={logIn}>
          <label htmlFor="admin-email">Account email</label>
          <input id="admin-email" name="email" type="email" autoComplete="username" maxLength={254} placeholder="name@example.com"/>
          <small>Leave email blank for the owner recovery login.</small>
          <label htmlFor="admin-pass">Password</label>
          <input id="admin-pass" type="password" name="password" required maxLength={256} autoComplete="current-password"/>
          <button type="submit">Sign in</button>
        </form>
        <p className="hx-admin-login-help">Authorised access only. Contact the owner if you need an account.</p>
      </section>
    </div>
  </main>;
}
