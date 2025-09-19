import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../App.css';


const PrivacyPolicyPage = () => {
    const navigate = useNavigate();
    
    useEffect(() => {
        // Force the body to be scrollable for this page
        document.body.style.overflow = 'auto';
        document.body.style.height = 'auto';
        document.documentElement.style.overflow = 'auto';
        document.documentElement.style.height = 'auto';
        document.body.style.overflowX = 'hidden';
        document.documentElement.style.overflowX = 'hidden';
        
        return () => {
            // Reset when component unmounts
            document.body.style.overflow = '';
            document.body.style.height = '';
            document.documentElement.style.overflow = '';
            document.documentElement.style.height = '';
            document.body.style.overflowX = '';
            document.documentElement.style.overflowX = '';
        };
    }, []);

    return (
        <div className="custom-scrollbar bg-gray-900 text-white" style={{ overflowY: 'scroll', overflowX: 'hidden', height: 'auto', minHeight: '100vh' }}>
            <div className="container mx-auto px-4 py-8 md:py-12 max-w-4xl">
                <button 
                    onClick={() => navigate('/')}
                    className="mb-6 md:mb-8 flex items-center text-purple-500 hover:text-purple-400 transition-colors duration-[80ms]"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                    </svg>
                    Back to Home
                </button>

                <h1 className="text-3xl md:text-4xl font-bold text-purple-500 mb-6 md:mb-8">Privacy Policy</h1>
                
                <div className="space-y-6 text-gray-300">
                    <p className="text-lg">Last Updated: {new Date().toLocaleDateString()}</p>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">1. Introduction</h2>
                        <p>
                            Welcome to Learnify AI ("we," "our," or "us"). We are committed to protecting your privacy and handling your data with transparency and care. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you use our website and services.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">2. Information We Collect</h2>
                        <p>We collect information that you provide directly to us, including:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Account information (name, email, password)</li>
                            <li>Profile information</li>
                            <li>Content you upload (documents, notes)</li>
                            <li>Communications with us</li>
                            <li>Payment information (processed securely through third-party payment processors)</li>
                        </ul>
                        <p>We also automatically collect certain information when you use our services, including:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Device information</li>
                            <li>Usage information</li>
                            <li>Log data</li>
                            <li>Cookies and similar technologies</li>
                        </ul>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">3. How We Use Your Information</h2>
                        <p>We use your information for various purposes, including:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Providing and improving our services</li>
                            <li>Personalizing your experience</li>
                            <li>Communicating with you</li>
                            <li>Processing transactions</li>
                            <li>Analyzing usage patterns</li>
                            <li>Protecting our services and users</li>
                        </ul>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">4. Data Sharing and Disclosure</h2>
                        <p>We may share your information with:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Service providers who perform services on our behalf</li>
                            <li>Business partners with your consent</li>
                            <li>Legal authorities when required by law</li>
                            <li>In connection with a business transfer or merger</li>
                        </ul>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">5. Your Rights and Choices</h2>
                        <p>Depending on your location, you may have certain rights regarding your personal information, including:</p>
                        <ul className="list-disc pl-6 space-y-2">
                            <li>Accessing and updating your information</li>
                            <li>Deleting your account</li>
                            <li>Opting out of marketing communications</li>
                            <li>Managing cookie preferences</li>
                        </ul>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">6. Data Security</h2>
                        <p>
                            We implement appropriate technical and organizational measures to protect your personal information from unauthorized access, disclosure, alteration, and destruction. However, no method of transmission over the Internet or electronic storage is 100% secure, so we cannot guarantee absolute security.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">7. Children's Privacy</h2>
                        <p>
                            Our services are directed to children under the age of 18.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">8. Changes to This Privacy Policy</h2>
                        <p>
                            We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">9. Contact Us</h2>
                        <p>
                            If you have any questions about this Privacy Policy, please contact us at:
                            <a href="mailto:learnify.ai.05@gmail.com" className="text-purple-400 ml-1">learnify.ai.05@gmail.com</a>
                        </p>
                    </section>
                </div>
                
                <div className="mt-12 mb-8 text-center">
                    <button 
                        onClick={() => navigate('/')}
                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-colors duration-[80ms]"
                    >
                        Return to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PrivacyPolicyPage;
