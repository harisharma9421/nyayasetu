import { Link, useLocation, useNavigate } from "react-router-dom";
import { Scale, Menu, X, Shield } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { clearAuth, getStoredToken } from "@/lib/auth";

const navLinks = [
  { to: "/dashboard", label: "Dashboard" },
  { to: "/civic-issue", label: "Civic Issues" },
  { to: "/laws", label: "Laws" },
  { to: "/authority", label: "Authority" },
  { to: "/quiz", label: "Quiz" },
  { to: "/chat", label: "Chat" },
  { to: "/about", label: "About" }
];

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // Simple client-side check for presence of JWT
    setIsLoggedIn(!!getStoredToken());
  }, [location.pathname]);

  const handleLogout = () => {
    clearAuth();
    setIsLoggedIn(false);
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/80">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
            <Scale className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="text-foreground">NyayaSetu</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                location.pathname === link.to
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/anonymous">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Shield className="h-4 w-4" />
              Anonymous Mode
            </Button>
          </Link>
          {!isLoggedIn && (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Log in
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="sm" variant="secondary">
                  Sign up
                </Button>
              </Link>
            </>
          )}
          {isLoggedIn && (
            <Button size="sm" variant="ghost" onClick={handleLogout}>
              Log out
            </Button>
          )}
          <Link to="/dashboard">
            <Button size="sm">Get Started</Button>
          </Link>
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden p-2" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-card p-4 animate-fade-in">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className={`px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                  location.pathname === link.to
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                }`}
              >
                {link.label}
              </Link>
            ))}
              <div className="flex flex-col gap-2 mt-3 pt-3 border-t border-border">
                {!isLoggedIn && (
                  <div className="flex gap-2">
                    <Link to="/login" className="flex-1" onClick={() => setMenuOpen(false)}>
                      <Button variant="ghost" size="sm" className="w-full">
                        Log in
                      </Button>
                    </Link>
                    <Link to="/signup" className="flex-1" onClick={() => setMenuOpen(false)}>
                      <Button size="sm" className="w-full" variant="secondary">
                        Sign up
                      </Button>
                    </Link>
                  </div>
                )}
                {isLoggedIn && (
                  <Button size="sm" className="w-full" variant="ghost" onClick={() => { handleLogout(); setMenuOpen(false); }}>
                    Log out
                  </Button>
                )}
              <Link to="/anonymous" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button variant="outline" size="sm" className="w-full gap-1.5">
                  <Shield className="h-4 w-4" />
                  Anonymous
                </Button>
              </Link>
              <Link to="/dashboard" className="flex-1" onClick={() => setMenuOpen(false)}>
                <Button size="sm" className="w-full">Get Started</Button>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
