'use client';
export default function ErrorPage({reset}:{reset:()=>void}) {
  return <div className="container content-narrow"><h1>Let’s try that again.</h1><p>We could not load this page. Please try again or contact our team.</p><button className="button primary" onClick={reset} style={{marginTop:25}}>Try again</button></div>;
}
