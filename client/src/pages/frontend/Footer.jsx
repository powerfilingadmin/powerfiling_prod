import { Mail, Phone, MapPin, X, Linkedin, Instagram, Facebook } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400">

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">

          {/* Brand Column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <img src="/favicon-32x32.png" alt="Powerfiling" className="w-8 h-8 rounded-lg" />
              <span className="text-xl font-bold text-white tracking-tight">Powerfiling</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-400 max-w-md">
              India's trusted platform for ITR filing, GST registration, company incorporation, and compliance — backed by expert CAs.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a href="https://x.com/PowerFiling" target="_blank" aria-label="Twitter" className="w-9 h-9 bg-slate-800 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-colors">
                <X size={15} />
              </a>
              <a href="http://www.linkedin.com/in/powerfiling" target="_blank" aria-label="LinkedIn" className="w-9 h-9 bg-slate-800 hover:bg-blue-600 rounded-xl flex items-center justify-center transition-colors">
                <Linkedin size={15} />
              </a>
              <a href="https://www.instagram.com/powerfiling?igsh=MWVib2YxemVkcHNycw%3D%3D&utm_source=qr" target="_blank" aria-label="Instagram" className="w-9 h-9 bg-slate-800 hover:bg-pink-600 rounded-xl flex items-center justify-center transition-colors">
                <Instagram size={15} />
              </a>
              <a href="https://www.facebook.com/share/1bdA8jcc6n/?mibextid=wwXIfr" target="_blank" aria-label="Facebook" className="w-9 h-9 bg-slate-800 hover:bg-blue-700 rounded-xl flex items-center justify-center transition-colors">
                <Facebook size={15} />
              </a>
            </div>
          </div>

          {/* Right side - 3 columns */}
          <div className="space-y-3">
            
            {/* Policy */}
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Legal</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
              <li><Link to="/refund" className="hover:text-white transition-colors">Refund Policy</Link></li>
              <li><Link to="/disclaimer" className="hover:text-white transition-colors">Disclaimer</Link></li>
              <li><Link to="/security" className="hover:text-white transition-colors">Security</Link></li>
              <li><Link to="/terms" className="hover:text-white transition-colors">Terms & Conditions</Link></li>
            </ul>
          </div>

          {/* Resources */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Resources</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/blog" className="hover:text-white transition-colors">Tax Blog</Link></li>
              <li><Link to="/calculators" className="hover:text-white transition-colors">Tax Calculators</Link></li>
              <li><Link to="/calculators/income-tax" className="hover:text-white transition-colors">Income Tax Calculator</Link></li>
              <li><Link to="/calculators/hra-calculator" className="hover:text-white transition-colors">HRA Calculator</Link></li>
            </ul>
          </div>

          {/* Contact Us */}
          <div className="space-y-3">
            <h4 className="text-white font-bold text-xs uppercase tracking-wider">Contact Us</h4>
            <div className="space-y-2.5 text-sm">
              <div className="flex items-start gap-2">
                <Mail size={13} className="mt-0.5 flex-shrink-0 text-blue-400" />
                <a href="mailto:support@powerfiling.com" className="hover:text-white transition-colors leading-tight">
                  support@powerfiling.com
                </a>
              </div>
              <div className="flex items-start gap-2">
                <Phone size={13} className="mt-0.5 flex-shrink-0 text-blue-400" />
                <a href="tel:+919145890096" className="hover:text-white transition-colors">
                  +91 91458 90096
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={13} className="mt-0.5 flex-shrink-0 text-blue-400" />
                <div>
                  <p className="font-semibold text-slate-300 text-xs mb-0.5">Address</p>
                  <p className="text-slate-500 text-xs leading-relaxed">
                    Jtm Mall, FF25, Jagatpura Rd, near Jagatpura Flyover, Model Town,
                    Malviya Nagar, Jaipur, Rajasthan 302017
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500">
          <p>© 2026 Powerfiling Pvt. Ltd. All rights reserved. Designed for Indian Taxpayers.</p>
          <div className="flex items-center gap-4">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy</Link>
            <Link to="/terms" className="hover:text-white transition-colors">Terms</Link>
            <Link to="/refund" className="hover:text-white transition-colors">Refunds</Link>
            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
          </div>
        </div>
      </div>

    </footer>
  );
};

export default Footer;
