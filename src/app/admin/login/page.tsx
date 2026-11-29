import {hasDatabase} from '@/lib/env';
import {signIn} from './actions';
export const dynamic='force-dynamic';
export const metadata={title:'Administrator sign in',robots:{index:false,follow:false}};
const errors:Record<string,string>={credentials:'Unable to sign in. Check your email and password.',access:'This account does not have administrator access.',rate:'Too many sign-in attempts. Please try again in 15 minutes.',setup:'Administrator sign-in has not been connected yet.',unavailable:'Sign-in is temporarily unavailable. Please try again later.'};
export default async function Login({searchParams}:{searchParams:Promise<{error?:string;changed?:string}>}) {
  const {error,changed}=await searchParams;
  const configured=hasDatabase()&&Boolean(process.env.SUPABASE_SECRET_KEY);
  return <div className="container auth-container"><p className="eyebrow">PRIVATE WORKSPACE</p><h1>Welcome<br/><em>back.</em></h1><p>Sign in to your RE/MAX Elysium administration workspace.</p>
    {!configured?<div className="setup-notice"><h2>Secure connection required</h2><p>Administrator sign-in becomes available after the database, authentication and owner account have been configured. Follow the included setup guide.</p></div>:<>
      {error&&<p className="validation-error" role="alert">{errors[error]??errors.credentials}</p>}
      {changed&&<p role="status">Password updated. Sign in with your new password.</p>}
      <form action={signIn} className="auth-form"><label>Email address<input name="email" type="email" autoComplete="username" required maxLength={254}/></label><label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={256}/></label><button className="button primary" type="submit">Sign in securely</button></form>
    </>}
  </div>;
}
