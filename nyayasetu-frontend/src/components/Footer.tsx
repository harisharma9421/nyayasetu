import { Link } from "react-router-dom";
import { Scale } from "lucide-react";

const Footer = () => (
  <footer className="border-t border-border bg-card">
    <div className="container py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-1">
          <Link to="/" className="flex items-center gap-2 font-bold text-lg mb-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Scale className="h-4 w-4 text-primary-foreground" />
            </div>
            NyayaSetu
          </Link>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Bridging the gap between citizens and civic awareness. Empowering informed civic participation.
          </p>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3">Explore</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/civic-issue" className="hover:text-foreground transition-colors">Civic Issue Navigator</Link></li>
            <li><Link to="/laws" className="hover:text-foreground transition-colors">Law Simplifier</Link></li>
            <li><Link to="/authority" className="hover:text-foreground transition-colors">Authority Finder</Link></li>
            <li><Link to="/quiz" className="hover:text-foreground transition-colors">Civic Quiz</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3">Resources</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/rights-duties" className="hover:text-foreground transition-colors">Rights & Duties</Link></li>
            <li><Link to="/pre-complaint" className="hover:text-foreground transition-colors">Pre-Complaint Guide</Link></li>
            <li><Link to="/evidence" className="hover:text-foreground transition-colors">Evidence Checklist</Link></li>
            <li><Link to="/case-timeline" className="hover:text-foreground transition-colors">Case Timeline</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold text-sm mb-3">About</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground transition-colors">Mission & Impact</Link></li>
            <li><Link to="/disclaimer" className="hover:text-foreground transition-colors">Disclaimer & Ethics</Link></li>
            <li><Link to="/anonymous" className="hover:text-foreground transition-colors">Anonymous Mode</Link></li>
          </ul>
        </div>
      </div>
      <div className="mt-10 pt-6 border-t border-border">
        <p className="text-xs text-muted-foreground text-center leading-relaxed">
          ⚖️ <strong>Disclaimer:</strong> NyayaSetu is an awareness-only platform. It does not provide legal advice, file complaints, or represent users in any legal capacity. Always consult a qualified legal professional for specific legal matters.
        </p>
        <p className="text-xs text-muted-foreground text-center mt-2">
          © 2026 NyayaSetu. Built for civic empowerment.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
