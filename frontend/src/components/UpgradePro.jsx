import React, { useState } from 'react';
import api from '../api'; // Your custom axios instance with JWT attached

const UpgradePro = () => {
    const [loading, setLoading] = useState(false);

    // Function to load the Razorpay script dynamically
    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async () => {
        setLoading(true);
        const res = await loadRazorpayScript();

        if (!res) {
            alert('Razorpay SDK failed to load. Are you online?');
            setLoading(false);
            return;
        }

        try {
            // 1. Get the Order ID from our Django Backend
            const orderResponse = await api.post('/payments/create-order/');
            const { order_id, amount, currency, razorpay_key } = orderResponse.data;

            // 2. Configure the Razorpay Modal
            const options = {
                key: razorpay_key, 
                amount: amount.toString(),
                currency: currency,
                name: 'Intelligent Support Ops',
                description: 'Upgrade to Pro Tier',
                order_id: order_id,
                handler: async function (response) {
                    // 3. Send successful payment details back to Django to verify
                    try {
                        const verifyRes = await api.post('/payments/verify/', {
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_signature: response.razorpay_signature,
                        });
                        alert(verifyRes.data.message);
                        // Redirect to dashboard or update UI state here
                    } catch (err) {
                        alert('Payment Verification Failed!');
                    }
                },
                theme: {
                    color: '#6c5ce7', // Matches your Neumorphic purple theme
                },
            };

            // Open the Razorpay Payment Window
            const paymentObject = new window.Razorpay(options);
            paymentObject.open();

        } catch (error) {
            console.error(error);
            alert("Could not initiate payment. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
            <div style={{ backgroundColor: '#1e1e2d', padding: '40px', borderRadius: '12px', width: '400px', textAlign: 'center', boxShadow: '0 8px 24px rgba(0,0,0,0.2)' }}>
                <h2 style={{ color: '#fff', marginBottom: '10px' }}>Unlock Pro Support</h2>
                <p style={{ color: '#a0a0b0', marginBottom: '30px' }}>Get priority AI routing, faster resolution times, and 24/7 access.</p>
                <h1 style={{ color: '#fff', marginBottom: '30px' }}>₹499 <span style={{fontSize: '16px', color: '#a0a0b0'}}>/ lifetime</span></h1>
                
                <button 
                    onClick={handlePayment} 
                    disabled={loading}
                    style={{ 
                        padding: '15px 30px', 
                        borderRadius: '8px', 
                        border: 'none', 
                        backgroundColor: '#6c5ce7', 
                        color: '#fff', 
                        fontWeight: 'bold', 
                        cursor: loading ? 'not-allowed' : 'pointer',
                        width: '100%',
                        fontSize: '16px'
                    }}
                >
                    {loading ? 'Processing...' : 'Pay with Razorpay'}
                </button>
            </div>
        </div>
    );
};

export default UpgradePro;