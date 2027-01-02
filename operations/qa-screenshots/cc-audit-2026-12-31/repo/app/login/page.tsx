import { redirect } from "next/navigation";
import { LoginForm } from "@/components/LoginForm";
import { currentRequestHasValidSession, safeNextPath } from "@/lib/dashboard-auth";

export const dynamic = "force-dynamic";

const LOGIN_CRITICAL_CSS = `
.login-page{min-height:100vh;display:grid;place-items:center;padding:32px 16px;background:#F6F8FC;color:#0A101F}
html[data-theme="dark"] .login-page{background:#0A101C;color:#EEEFEF}
.login-stage{display:flex;flex-direction:column;align-items:center;gap:28px;width:min(100%,448px)}
.login-lockup{position:relative;display:inline-flex;align-items:center;justify-content:center;gap:16px;width:max-content;max-width:100%;overflow:hidden}
.login-lockup-prism{display:block;height:56px;width:auto}
.login-lockup-word{display:block;height:28px;width:auto}
.login-card{width:min(100%,448px);max-width:448px}
.login-lockup-word{fill:#0A101F}
html[data-theme="dark"] .login-lockup-word{fill:#EEEFEF}
.login-lockup-blade{fill:#0A101F}
html[data-theme="dark"] .login-lockup-blade{fill:#EEEFEF}
html[data-login-intro="play"] .login-lockup-word{animation:login-word-wipe 420ms cubic-bezier(.22,1,.36,1) 80ms both}
html[data-login-intro="play"] .login-lockup-sweep{animation:login-sweep 480ms cubic-bezier(.22,1,.36,1) 460ms both}
html[data-login-intro="play"] .login-lockup{animation:login-lockup-glide 1120ms cubic-bezier(.22,1,.36,1) both}
html[data-login-intro="play"] .login-card{animation:login-card-rise 420ms cubic-bezier(.22,1,.36,1) 700ms both}
html[data-login-intro="settled"] .login-lockup,
html[data-login-intro="settled"] .login-lockup-word,
html[data-login-intro="settled"] .login-card{animation:none;opacity:1;transform:none;clip-path:none}
html[data-login-intro="settled"] .login-lockup-sweep{animation:none;opacity:0}
@keyframes login-word-wipe{from{clip-path:inset(0 100% 0 0)}to{clip-path:inset(0 0 0 0)}}
@keyframes login-sweep{from{transform:translateX(-130%) rotate(18deg)}to{transform:translateX(130%) rotate(18deg)}}
@keyframes login-lockup-glide{0%,58%{transform:translateY(42px)}100%{transform:translateY(0)}}
@keyframes login-card-rise{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){
.login-lockup,.login-lockup-word,.login-card{animation:none!important;opacity:1!important;transform:none!important;clip-path:none!important}
.login-lockup-sweep{animation:none!important;opacity:0!important}
}
`;

const LOGIN_INTRO_SCRIPT = `(function(){try{var r=document.documentElement;if(window.__artexLoginIntro){r.setAttribute("data-login-intro","settled");return;}window.__artexLoginIntro=1;var reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;function settle(){r.setAttribute("data-login-intro","settled");}if(reduce){settle();return;}r.setAttribute("data-login-intro","play");window.setTimeout(settle,1120);window.addEventListener("keydown",function(e){if(e.key==="Escape")settle();});document.addEventListener("click",function(e){var t=e.target;if(t&&t.closest&&!t.closest(".login-card")&&!t.closest(".login-lockup"))settle();});}catch(e){}})();`;

function LoginLockup() {
  return (
    <div className="login-lockup" aria-label="ARTEX">
      <svg className="login-lockup-prism" viewBox="90 84 332 338" width="55" height="56" aria-hidden="true">
        <defs>
          <linearGradient id="login-deep-facet" x1="30%" y1="15%" x2="85%" y2="95%">
            <stop offset="0%" stopColor="#225BD4" />
            <stop offset="55%" stopColor="#1B4FBF" />
            <stop offset="100%" stopColor="#143B94" />
          </linearGradient>
          <linearGradient id="login-signal-wedge" x1="0%" y1="65%" x2="100%" y2="25%">
            <stop offset="0%" stopColor="#4285F4" />
            <stop offset="65%" stopColor="#5392F7" />
            <stop offset="100%" stopColor="#4285F4" />
          </linearGradient>
        </defs>
        <polygon points="284,84 422,422 340,422 256,216.3" fill="url(#login-deep-facet)" />
        <polygon points="284,84 290.9,301.8 256,216.3" fill="#1642A3" opacity="0.55" />
        <polygon className="login-lockup-blade" points="228,84 284,84 256,216.3 172,422 90,422" />
        <polygon points="212.8,322.1 365,282.5 387.9,338.5 184.5,391.4" fill="url(#login-signal-wedge)" />
        <polygon points="290.9,301.8 365,282.5 387.9,338.5 313.8,357.8" fill="#1B4FBF" opacity="0.22" />
        <polygon points="212.8,322.1 365,282.5 366.3,285.7 211.5,325.3" fill="#B9D0FA" opacity="0.82" />
      </svg>
      <svg className="login-lockup-word" viewBox="176.86 45.89 306.09 58.11" width="148" height="28" role="img" aria-label="ARTEX">
        <path d="M176.86 104.00 197.68 45.89H206.73L227.56 104.00H219.35L214.63 90.39H189.83L185.05 104.00ZM192.19 83.37H212.15L201.10 51.47H203.32Z" />
        <path d="M252.01 104.00V45.89H272.54Q278.32 45.89 282.69 48.08Q287.07 50.28 289.52 54.32Q291.97 58.37 291.97 63.87Q291.97 69.97 288.86 74.29Q285.75 78.61 280.44 80.48L293.94 104.00H285.04L270.81 78.81L275.92 81.77H259.71V104.00ZM259.71 74.75H272.80Q276.25 74.75 278.82 73.41Q281.40 72.08 282.83 69.61Q284.26 67.15 284.26 63.81Q284.26 60.46 282.83 58.02Q281.40 55.58 278.82 54.25Q276.25 52.91 272.80 52.91H259.71Z" />
        <path d="M329.87 104.00V52.91H314.14V45.89H353.14V52.91H337.58V104.00Z" />
        <path d="M377.59 104.00V45.89H415.44V52.91H385.29V71.36H413.88V78.38H385.29V96.98H415.44V104.00Z" />
        <path d="M436.44 104.00 455.36 74.50 436.91 45.89H445.65L461.34 70.30H458.07L473.69 45.89H482.42L464.00 74.50L482.95 104.00H474.21L458.07 78.75L461.34 78.77L445.06 104.00Z" />
      </svg>
      <span className="login-lockup-sweep" aria-hidden="true" />
    </div>
  );
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const nextPath = safeNextPath(params.next);
  if (await currentRequestHasValidSession()) {
    redirect(nextPath);
  }

  return (
    <main className="login-page">
      <style dangerouslySetInnerHTML={{ __html: LOGIN_CRITICAL_CSS }} />
      <script dangerouslySetInnerHTML={{ __html: LOGIN_INTRO_SCRIPT }} />
      <div className="login-stage">
        <LoginLockup />
        <section className="login-card glass" aria-labelledby="login-heading">
          <h1 id="login-heading" className="display">
            Sign in to ARTEX Command Center
          </h1>
          <LoginForm nextPath={nextPath} error={params.error === "1"} />
        </section>
      </div>
    </main>
  );
}
