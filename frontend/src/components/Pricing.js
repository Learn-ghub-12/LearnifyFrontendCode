import React from 'react';
import { useEffect } from 'react';

// DEVELOPMENT:
// const plans = [
//     {
//         link: 'https://buy.stripe.com/test_aEU5nv3pyarwc1O3cg',
//         priceId: 'price_1QlJ3uAU78XoCZ1HwPmlCjUJ',
//         price: 3.95,
//         duration: '/month',
//     }, {
//         link: 'https://buy.stripe.com/test_aEU7vD2lueHM4zm5kp',
//         priceId: 'price_1QlJ9JAU78XoCZ1H2jd9vCbx',
//         price: 12.95,
//         duration: '/year',
//     }
// ];

export const plans = [
    {
        link: '#',
        priceId: 'free_plan',
        price: 0,
        duration: '/month',
        name: 'Free Plan',
        description: 'No cost. Limited features.',
        features: [
            '5 Initial Chats + 3 chats/day',
            '650 Word Upload Limit',
            '4 MB PDF Upload Limit',
            '1 Initial Note Generation',
            '1 Summary Generation',
        ],
    },
    {
        link: 'https://buy.stripe.com/6oE9Bi9Ht6DG4ZW144',
        priceId: 'price_1R5bHNAU78XoCZ1H3eghulgL',
        price: 3.95,
        duration: '/month',
        name: 'Monthly Plan',
        description: 'Billed every month. Cancel anytime.',
        features: [
            'Unlimited Chatting with Learnify',
            'Unlimited Summary Generations',
            'View Generated Summaries',
            '3000 Word Upload Limit',
            '10 MB PDF Upload Limit',
            '5 Note Generations/day',
        ],
    },
    {
        link: 'https://buy.stripe.com/aEUeVCg5R1jmgIEfZ0',
        priceId: 'price_1R609UAU78XoCZ1HI25KpG8l',
        price: 29.95,
        duration: '/year',
        name: 'Yearly Plan',
        description: 'Billed annually. Cancel anytime.',
        features: [
            'All features from Monthly',
            'Save over 36% vs. Monthly',
        ],
    },
];

const Pricing = ({ loading, userEmail }) => {
    useEffect(() => {
        const adjustScale = () => {
            const container = document.querySelector(".pricing-container");
            if (!container) return;

            // Temporarily remove constraints to measure natural width and height
            container.style.width = "max-content"; // No constraints on width
            container.style.height = "auto"; // Allow height to be dynamic

            // Get the natural width and height
            const naturalWidth = container.getBoundingClientRect().width;
            const naturalHeight = container.getBoundingClientRect().height;

            // Restore width and height properties
            container.style.width = "";
            container.style.height = "";

            const parentWidth = window.innerWidth * 0.95; // 95% of viewport width
            const parentHeight = window.innerHeight * 0.85; // 85% of viewport height

            // Calculate scale factor based on both width and height
            const widthScaleFactor = parentWidth / naturalWidth;
            const heightScaleFactor = parentHeight / naturalHeight;

            // Apply scaling factor for both width and height (whichever is smaller)
            const scaleFactor = Math.min(widthScaleFactor, heightScaleFactor);

            // Apply scale factor to the container and limit it to 1 (no scaling up)
            container.style.setProperty("--scale-factor", Math.min(1, scaleFactor));
        };

        // Run on mount and resize
        adjustScale();
        window.addEventListener("resize", adjustScale);
        return () => window.removeEventListener("resize", adjustScale);
    }, []);

    return (
        <div className="pricing-container flex flex-col items-center justify-center w-full text-gray-200 px-4 py-8 md:py-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 md:mb-16 text-purple-500 text-center">Choose Your Plan</h1>

            {/* Mobile Pricing Tabs - Only visible on mobile */}
            <div className="md:hidden w-full max-w-md">
                {/* Compact mobile view to fit all plans on one screen */}
                <div className="flex flex-col space-y-3">
                    {plans.map((plan, index) => {
                        const isMiddle = index === Math.floor(plans.length / 2);

                        return (
                            <div
                                key={`mobile-${plan.priceId}`}
                                className={`p-4 rounded-xl shadow-lg ${isMiddle ? "bg-gray-800 border-purple-500" : "bg-gray-800 border-gray-700"
                                    } border`}
                            >
                                <div className="flex justify-between items-center mb-2">
                                    <h2 className={`text-lg font-bold ${isMiddle ? "text-purple-400" : "text-gray-200"}`}>{plan.name}</h2>
                                    <div className={`${isMiddle ? "bg-purple-700" : "bg-gray-700"} px-2 py-1 rounded text-white font-bold text-sm`}>
                                        {plan.price === 0 ?
                                            "$0" :
                                            `$${plan.price.toFixed(2)}`
                                        }
                                        <span className="text-xs font-medium text-gray-300"> {plan.duration}</span>
                                    </div>
                                </div>

                                <div className="mb-2">
                                    <ul className="text-xs text-gray-300">
                                        {plan.features.slice(0, 3).map((feature, idx) => (
                                            <li key={idx} className="flex items-start mb-1">
                                                <span className="text-purple-400 flex-shrink-0 mr-1 text-xs">✓</span>
                                                <span className="flex-1" dangerouslySetInnerHTML={{
                                                    __html: feature.includes("Unlimited") ?
                                                        feature.replace("Unlimited", "<span class='shine-text'>Unlimited</span>") :
                                                        index === 0 ?
                                                            feature :
                                                            feature.replace(/(\d+)/g, "<span style='color: #d0d402'>$1</span>")
                                                }}></span>
                                            </li>
                                        ))}
                                        {plan.features.length > 3 && (
                                            <details className="mt-1">
                                                <summary className="text-purple-400 cursor-pointer">More features...</summary>
                                                <ul className="pl-1 mt-1 space-y-1">
                                                    {plan.features.slice(3).map((feature, idx) => (
                                                        <li key={idx + 3} className="flex items-start">
                                                            <span className="text-purple-400 flex-shrink-0 mr-1 text-xs">✓</span>
                                                            <span className="flex-1" dangerouslySetInnerHTML={{
                                                                __html: feature.includes("Unlimited") ?
                                                                    feature.replace("Unlimited", "<span class='shine-text'>Unlimited</span>") :
                                                                    index === 0 ?
                                                                        feature :
                                                                        feature.replace(/(\d+)/g, "<span style='color: #d0d402'>$1</span>")
                                                            }}></span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </details>
                                        )}
                                    </ul>
                                </div>

                                {plan.price > 0 ? (
                                    <a
                                        href={`${plan.link}?prefilled_email=${userEmail}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`block w-full text-center py-2 px-4 rounded-lg text-xs font-medium 
                                            ${isMiddle ? "bg-purple-600" : "bg-gray-600"} hover:bg-purple-700 shadow-lg transition-colors`}
                                    >
                                        Subscribe Now
                                    </a>
                                ) : (
                                    <div className="block w-full bg-gray-600 text-white text-center py-2 px-4 rounded-lg text-xs font-medium cursor-default">
                                        Selected
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Desktop Pricing Cards - Hidden on mobile */}
            <div
                className="hidden md:grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 w-full max-w-6xl"
                style={{ transform: "scale(var(--scale-factor, 1))", transformOrigin: "top center" }}
            >
                {plans.map((plan, index) => {
                    const isMiddle = index === Math.floor(plans.length / 2);

                    return (
                        <div
                            key={plan.priceId}
                            className={`group relative flex flex-col justify-between p-6 md:p-8 rounded-2xl shadow-2xl bg-gray-800 border transition-transform 
                    transform duration-300 ease-in-out flex-grow
                    ${isMiddle ? "md:scale-105 border-purple-500 hover:md:scale-110 z-10" : "border-gray-600 hover:md:scale-105"}
                `}
                        >
                            {/* Most Popular Badge for the Middle Plan */}
                            {isMiddle && (
                                <div className="absolute top-0 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-purple-600 text-white px-4 py-1 text-xs font-bold rounded-full shadow-md whitespace-nowrap">
                                    ⭐ Most Popular
                                </div>
                            )}


                            {/* Plan Name */}
                            <h2 className="text-2xl md:text-3xl font-bold text-purple-500 mb-4 text-center">{plan.name}</h2>

                            {/* Price Section with Highlighted Box */}
                            <div className="flex justify-center">
                                <div className={`relative px-4 md:px-6 py-2 md:py-3 text-white text-xl md:text-2xl font-bold rounded-xl
                        ${isMiddle ? "bg-purple-700" : "bg-gray-700"}
                    `}>
                                    {plan.price === 0 ?
                                        "$0" :
                                        `$${plan.price.toFixed(2)}`
                                    }
                                    <span className="text-base md:text-lg font-medium text-gray-300"> {plan.duration}</span>
                                </div>
                            </div>

                            {/* Plan Description */}
                            <p className="text-sm text-gray-400 mt-4 mb-6 text-center">{plan.description}</p>

                            {/* Features List */}
                            <ul className="text-sm text-gray-300 space-y-2 flex-grow mb-4">
                                {plan.features.map((feature, idx) => (
                                    <li key={idx} className="flex items-center space-x-2">
                                        <span className="text-purple-400 flex-shrink-0">✔</span>
                                        <span dangerouslySetInnerHTML={{
                                            __html: feature.includes("Unlimited") ?
                                                feature.replace("Unlimited", "<span class='shine-text'>Unlimited</span>") :
                                                index === 0 ?
                                                    feature :
                                                    feature.replace(/(\d+)/g, "<span style='color: #d0d402'>$1</span>")
                                        }}></span>
                                    </li>
                                ))}
                            </ul>

                            {/* Call to Action Buttons */}
                            {plan.price > 0 ? (
                                <a
                                    href={`${plan.link}?prefilled_email=${userEmail}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`mt-4 block text-center py-3 px-4 rounded-lg text-sm font-medium transition-all 
                            bg-purple-600 hover:bg-purple-700 shadow-lg`}
                                >
                                    Subscribe Now
                                </a>
                            ) : (
                                <div className="mt-4 block bg-gray-600 text-white text-center py-3 px-4 rounded-lg text-sm font-medium cursor-default">
                                    Selected
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

        </div>
    );
};

export default Pricing;
