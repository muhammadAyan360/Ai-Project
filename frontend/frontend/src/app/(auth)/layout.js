export const metadata = {
  title: { template: '%s — AI Fitness Coach', default: 'AI Fitness Coach' },
};

export default function AuthLayout({ children }) {
  return (
    <div className="auth-bg">
      {children}
    </div>
  );
}
