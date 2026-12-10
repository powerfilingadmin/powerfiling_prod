import { useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { XCircle, RefreshCcw, LayoutDashboard, Home } from 'lucide-react';
import api from '../../api/axios';

const PaymentFailure = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const notifiedRef = useRef(false);

    const { errorMessage, planId, planName, serviceId, transactionId, amount, billingCycle } = location.state || {};

    useEffect(() => {
        if (!transactionId || notifiedRef.current) return;

        notifiedRef.current = true;
        api.post('/payments/notify-failed', {
            orderId: transactionId,
            reason: errorMessage,
        }).catch((err) => {
            console.error('Failed to send payment failure notification:', err);
        });
    }, [transactionId, errorMessage]);

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
            <div className="max-w-md w-full bg-white p-8 rounded-3xl shadow-xl border border-slate-100 text-center">
                <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <XCircle className="w-10 h-10 text-red-600" />
                </div>

                <h2 className="text-3xl font-bold text-slate-900 mb-2">Payment Not Completed</h2>
                <p className="text-slate-600 mb-6">
                    We couldn&apos;t complete your payment for{' '}
                    <span className="font-semibold">{planName || 'the service'}</span>.
                    No amount has been charged for this attempt.
                </p>

                {transactionId && (
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-4 inline-block w-full">
                        <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold mb-1">
                            Reference ID
                        </p>
                        <p className="text-slate-800 font-mono text-sm truncate">{transactionId}</p>
                    </div>
                )}

                {errorMessage && (
                    <div className="bg-red-50 p-4 rounded-xl border border-red-200 mb-8 inline-block w-full">
                        <p className="text-xs text-red-500 uppercase tracking-wide font-semibold mb-1">
                            Details
                        </p>
                        <p className="text-slate-800 font-medium">{errorMessage}</p>
                    </div>
                )}

                <div className="space-y-3">
                    <button
                        onClick={() => {
                            if (serviceId) {
                                navigate(`/services/${serviceId}`);
                            } else if (planId) {
                                navigate('/payment', {
                                    state: { serviceId, planId, planName, amount, billingCycle },
                                });
                            } else {
                                navigate('/services/individual');
                            }
                        }}
                        className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:bg-blue-700 transition-colors"
                    >
                        <RefreshCcw size={18} />
                        Try Again
                    </button>

                    <button
                        onClick={() => navigate('/dashboard')}
                        className="w-full flex items-center justify-center gap-2 bg-white border border-slate-200 text-slate-700 py-3 px-6 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
                    >
                        <LayoutDashboard size={18} />
                        Go to Dashboard
                    </button>

                    <button
                        onClick={() => navigate('/')}
                        className="text-slate-500 text-sm hover:text-slate-700 font-medium mt-2"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PaymentFailure;
