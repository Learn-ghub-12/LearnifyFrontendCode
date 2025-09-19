import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const TermsOfServicePage = () => {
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
        <div className="bg-gray-900 text-white custom-scrollbar" style={{ overflowY: 'scroll', overflowX: 'hidden', height: 'auto', minHeight: '100vh' }}>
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

                <h1 className="text-3xl md:text-4xl font-bold text-purple-500 mb-6 md:mb-8">Terms of Service</h1>
                
                <div className="space-y-6 text-gray-300">
                    <p className="text-lg">Last Updated: {new Date().toLocaleDateString()}</p>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">1. Agreement to Terms</h2>
                        <p>
                            By accessing or using Learnify AI ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of the terms, you may not access the Service.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">2. Description of Service</h2>
                        <p>
                            Learnify AI provides an AI-powered learning platform that helps users study more effectively through personalized summaries, notes, and chat assistance. The Service may include various features such as document uploading, note-taking, AI chat, and content summarization.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">3. User Accounts</h2>
                        <p>
                            To access certain features of the Service, you must register for an account. You agree to provide accurate, current, and complete information during the registration process and to update such information to keep it accurate, current, and complete.
                        </p>
                        <p>
                            You are responsible for safeguarding the password that you use to access the Service and for any activities or actions under your password. We encourage you to use "strong" passwords (passwords that use a combination of upper and lowercase letters, numbers, and symbols) with your account.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">4. User Content</h2>
                        <p>
                            Our Service allows you to post, link, store, share and otherwise make available certain information, text, graphics, videos, or other material ("Content"). You are responsible for the Content that you post on or through the Service, including its legality, reliability, and appropriateness.
                        </p>
                        <p>
                            By posting Content on or through the Service, you represent and warrant that: (i) the Content is yours (you own it) or you have the right to use it and grant us the rights and license as provided in these Terms, and (ii) the posting of your Content on or through the Service does not violate the privacy rights, publicity rights, copyrights, contract rights or any other rights of any person.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">5. Intellectual Property</h2>
                        <p>
                            The Service and its original content (excluding Content provided by users), features, and functionality are and will remain the exclusive property of Learnify AI and its licensors. The Service is protected by copyright, trademark, and other laws of both the United States and foreign countries. Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent of Learnify AI.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">6. Subscription and Payments</h2>
                        <p>
                            Some parts of the Service are billed on a subscription basis. You will be billed in advance on a recurring and periodic basis (such as monthly or annually), depending on the type of subscription plan you select when purchasing a subscription. Purchases are non-refundable and there are no refunds or credits for partially used periods.
                        </p>
                        <p>
                            At the end of each period, your subscription will automatically renew under the exact same conditions unless you cancel it or Learnify AI cancels it. You may cancel your subscription either through your online account management page or by contacting our customer support team.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">7. Limitation of Liability</h2>
                        <p>
                            In no event shall Learnify AI, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from (i) your access to or use of or inability to access or use the Service; (ii) any conduct or content of any third party on the Service; (iii) any content obtained from the Service; and (iv) unauthorized access, use or alteration of your transmissions or content, whether based on warranty, contract, tort (including negligence) or any other legal theory, whether or not we have been informed of the possibility of such damage.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">8. Disclaimer</h2>
                        <p>
                            Your use of the Service is at your sole risk. The Service is provided on an "AS IS" and "AS AVAILABLE" basis. The Service is provided without warranties of any kind, whether express or implied, including, but not limited to, implied warranties of merchantability, fitness for a particular purpose, non-infringement or course of performance.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">9. Governing Law</h2>
                        <p>
                            These Terms shall be governed and construed in accordance with the laws of the United States, without regard to its conflict of law provisions.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">10. Changes to Terms</h2>
                        <p>
                            We reserve the right, at our sole discretion, to modify or replace these Terms at any time. If a revision is material, we will try to provide at least 30 days' notice prior to any new terms taking effect. What constitutes a material change will be determined at our sole discretion.
                        </p>
                    </section>
                    
                    <section className="space-y-4">
                        <h2 className="text-2xl font-semibold text-white">11. Contact Us</h2>
                        <p>
                            If you have any questions about these Terms, please contact us at:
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

export default TermsOfServicePage;
