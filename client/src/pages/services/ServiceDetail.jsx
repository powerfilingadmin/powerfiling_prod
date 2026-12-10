import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle, Clock, Shield, AlertCircle, Award, ArrowLeft, Phone } from 'lucide-react';
import { useEffect, useState } from 'react';
import Navbar from '../frontend/Navbar';
import Footer from '../frontend/Footer';
import RelatedLinks from '../../components/RelatedLinks';
import { serviceSeo } from '../../data/seoData';
import { individualServices, businessServices, registrationServices, otherServices } from '../../data/servicesData';
import { useAuth } from '../../context/AuthContext';
import { planMapping } from '../../data/planMapping';
import api from '../../api/axios';

// Module-level cache for plans to avoid refetching on every navigation
let cachedPlans = null;

const ServiceDetail = () => {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();

  const [loadingPlan, setLoadingPlan] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [hasActivePurchase, setHasActivePurchase] = useState(false);
  const [activePurchaseId, setActivePurchaseId] = useState(null);
  const [billingCycle, setBillingCycle] = useState("monthly"); // "monthly" | "yearly"

  const allServices = [
    ...individualServices,
    ...businessServices,
    ...registrationServices,
    ...otherServices
  ];

  const service = allServices.find(s => s.id === serviceId);

  useEffect(() => {
    const fetchPlanAndStatus = async () => {
      if (!serviceId) return;
      
      const mappedPlan = planMapping[serviceId];
      if (!mappedPlan) return;

      // Step 1: Resolve Plan (use cache or fetch)
      let currentPlan = cachedPlans ? cachedPlans.find(p => p.name === mappedPlan.name) : null;

      if (!currentPlan) {
        setLoadingPlan(true);
        try {
          const { data } = await api.get('/plans');
          if (data.success) {
            cachedPlans = data.data;
            currentPlan = data.data.find(p => p.name === mappedPlan.name);
          }
        } catch (error) {
          console.error("Plan loading error:", error);
        } finally {
          setLoadingPlan(false);
        }
      }

      if (currentPlan) {
        setSelectedPlan(currentPlan);
      }

      // Step 2: Check Purchase Status (only if logged in and plan resolved)
      if (isLoggedIn && currentPlan) {
        setCheckingStatus(true);
        try {
          const statusRes = await api.get('/payments/check-status', { 
            params: { planId: currentPlan._id } 
          });
          if (statusRes.data.success && statusRes.data.hasActivePlan) {
            setHasActivePurchase(true);
            setActivePurchaseId(statusRes.data.purchaseId);
          }
        } catch (e) {
          console.error("Status check error:", e);
        } finally {
          setCheckingStatus(false);
        }
      }
    };

    // Reset status when serviceId changes
    setHasActivePurchase(false);
    setActivePurchaseId(null);
    fetchPlanAndStatus();
  }, [serviceId, isLoggedIn]);

  const handleStartFiling = () => {
    if (!isLoggedIn) { navigate('/login', { state: { from: `/services/${serviceId}` } }); return; }
    if (hasActivePurchase && activePurchaseId) { navigate(`/services/userform?service=${serviceId}&purchaseId=${activePurchaseId}`); return; }
    if (!selectedPlan) { 
      console.error("Plan not resolved for service:", serviceId);
      alert("Plan currently unavailable. Please contact support."); 
      return; 
    }
    
    const selectedBillingCycle = hasYearlyOption ? billingCycle : 'monthly';

    navigate('/payment', { 
      state: { 
        serviceId, 
        planId: selectedPlan._id, 
        amount: activeNumericPrice || selectedPlan.price || 0, 
        planName: service.title,
        billingCycle: selectedBillingCycle
      } 
    });
  };

  if (!service) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Service Not Found</h1>
          <Link to="/" className="mt-4 inline-block bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold">Go Home</Link>
        </div>
      </div>
    );
  }

  const ServiceIcon = service.icon;
  const hasYearlyOption = !!service.yearlyNumericPrice;
  const activeNumericPrice =
    hasYearlyOption && billingCycle === "yearly"
      ? service.yearlyNumericPrice
      : service.numericPrice;
  const displayPrice = activeNumericPrice
    ? `₹${activeNumericPrice.toLocaleString("en-IN")}`
    : service.price;
  const priceSuffix =
    hasYearlyOption && billingCycle === "yearly"
      ? "/ year"
      : service.priceType === "month"
      ? "/ month"
      : service.priceType === "year"
      ? "/ year"
      : "/ filing";

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans">
      <Navbar />

      {/* Hero Banner */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-blue-100 text-slate-900 pt-8 pb-24 overflow-hidden" style={{ backgroundImage: "url('/card-img/card.png')", backgroundSize: 'cover', backgroundPosition: 'center' }}>
        <div className="absolute inset-0 " />
        <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-blue-500/30 to-transparent" />
        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-600 hover:text-slate-900 text-sm font-semibold mb-5 border border-slate-200 bg-white/70 px-3 py-1.5 rounded-lg transition-colors shadow-sm"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div className="grid lg:grid-cols-2 gap-10 items-center">
            {/* Left: Title + price + CTA */}
            <div>
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg px-3 py-1 text-xs font-bold uppercase tracking-widest mb-4">
                <ServiceIcon size={13} /> {service.title}
              </div>
              <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-3 text-slate-900">
                {serviceSeo[serviceId]?.h1 || service.title}
              </h1>
              <p className="text-slate-500 text-base mb-2 leading-relaxed">
                {service.description}
              </p>
              <div className="w-10 h-1 bg-blue-600 rounded-full mb-5" />

              {/* Billing toggle */}
              {hasYearlyOption && (
                <div className="inline-flex items-center bg-slate-100 border border-slate-200 rounded-full p-1 mb-4">
                  <button
                    onClick={() => setBillingCycle("monthly")}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                      billingCycle === "monthly"
                        ? "bg-blue-600 text-white shadow"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    onClick={() => setBillingCycle("yearly")}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                      billingCycle === "yearly"
                        ? "bg-blue-600 text-white shadow"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    Yearly
                    <span className="ml-1.5 text-xs font-bold text-green-600">Save ₹{(service.numericPrice * 12 - service.yearlyNumericPrice).toLocaleString("en-IN")}</span>
                  </button>
                </div>
              )}

              {/* Price */}
              <div className="flex items-baseline gap-2 mb-5">
                <span className="text-5xl font-black text-slate-900">{displayPrice}</span>
                <span className="text-slate-400 text-base font-medium">{priceSuffix}</span>
              </div>

              {hasActivePurchase && (
                <div className="mb-5 p-4 bg-green-50 border border-green-200 rounded-2xl flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-bold text-slate-800 text-sm">Active Plan Found</p>
                    <p className="text-slate-500 text-xs mt-0.5">You've already purchased this. Click below to continue.</p>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleStartFiling}
                  disabled={loadingPlan || !selectedPlan}
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white px-7 py-3.5 rounded-2xl font-extrabold text-sm hover:bg-blue-700 transition-all shadow-lg shadow-blue-200 disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                  {loadingPlan ? 'Checking...' : checkingStatus ? 'Verifying...' : hasActivePurchase ? 'Continue Filing' : `File Your ${service.title} Now`}
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                <a
                  href="https://wa.me/+919145890096"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 px-5 py-3 rounded-2xl font-semibold text-sm hover:bg-slate-50 transition-all shadow-sm"
                >
                  <Phone className="w-4 h-4 text-green-500" />
                  Talk to an Expert
                </a>
              </div>
            </div>

            {/* Right: Trust stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { icon: Award, label: "CA-Assisted Filing", sub: "Every return reviewed by a qualified CA" },
                { icon: Shield, label: "100% Secure", sub: "256-bit encrypted & SSL protected" },
                { icon: Clock, label: "Fast Turnaround", sub: "Filed within 2–5 business days" },
                { icon: CheckCircle, label: "Accurate & Compliant", sub: "Zero-error filing, guaranteed" },
              ].map((stat, i) => (
                <div key={i} className="bg-white/80 border-l-4 border-l-blue-500 border border-blue-100 rounded-2xl p-5 shadow-sm backdrop-blur-sm">
                  <stat.icon size={20} className="text-blue-600 mb-2" />
                  <p className="font-extrabold text-slate-800 text-sm leading-tight">{stat.label}</p>
                  <p className="text-slate-500 text-xs mt-1 leading-relaxed">{stat.sub}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 -mt-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">

        {/* What's Included — overlapping hero */}
          <div className="bg-white rounded-3xl shadow-lg border border-slate-100 p-8 mb-8 -mt-10 relative z-10">
              <h2 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
                  <CheckCircle size={16} className="text-blue-600" />
                </div>
                What's Included
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {service.features.map((feature, idx) => (
                  <div key={idx} className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/40 transition-all">
                    <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    </div>
                    <span className="text-slate-700 text-sm font-medium leading-snug">{feature}</span>
                  </div>
                ))}
              </div>
            </div>

          {/* Related services & calculators (internal linking) */}
          <RelatedLinks serviceId={serviceId} />

          {/* CTA Banner */}
          <div className="relative bg-blue-600 rounded-2xl overflow-hidden shadow-xl">
            <div className="absolute right-0 top-0 w-1/3 h-full opacity-10"
              style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '16px 16px' }}
            />
            {/* Mobile: stacked, Desktop: side by side */}
            <div className="relative flex flex-row items-stretch">
              <img
                src="/card-img/gst_image.png"
                alt="GST"
                className="hidden md:block w-44 h-44 object-contain object-bottom self-end flex-shrink-0 pl-4"
              />
              {/* Content */}
              <div className="flex-1 flex flex-col justify-center items-center text-center py-8 px-6 text-white">
                <h2 className="text-2xl md:text-3xl font-extrabold mb-1">Ready to Get Started?</h2>
                <p className="text-blue-100 text-sm mb-5">
                  Let's make tax filing simple and hassle-free for your business needs.
                </p>
                <div className="flex flex-col md:flex-row gap-3 w-full md:w-auto justify-center">
                  <button
                    onClick={handleStartFiling}
                    disabled={loadingPlan || !selectedPlan}
                    className="bg-white text-blue-600 px-7 py-3 rounded-full font-extrabold hover:bg-blue-50 transition-all shadow-md disabled:opacity-75 disabled:cursor-not-allowed text-sm flex items-center justify-center gap-2"
                  >
                    {loadingPlan ? 'Checking...' : checkingStatus ? 'Verifying...' : hasActivePurchase ? 'Continue Filing' : `Get Started — ${displayPrice}`}
                    <span>→</span>
                  </button>
                  <a
                    href="https://wa.me/+919784799904"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="border-2 border-white/60 text-white px-7 py-3 rounded-full font-semibold hover:bg-white/10 transition-all text-sm flex items-center justify-center gap-2"
                  >
                    <span>🎧</span>
                    Get Expert Consultation
                  </a>
                </div>
              </div>
            </div>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ServiceDetail;
