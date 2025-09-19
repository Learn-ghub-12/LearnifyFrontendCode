import React from 'react';
import { useEffect, useState } from 'react';
import { auth } from '../firebase';
import {
    Brain,
    Sparkles,
    Zap,
    GraduationCap,
    Clock,
    MessageSquare,
    Target,
    ArrowRight,
    Users,
    Upload,
    FileText,
    Lightbulb,
} from "lucide-react";
import { useNavigate } from 'react-router-dom';
import '../App.css';

const LandingPage = () => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged((user) => {
            setIsLoggedIn(!!user); // !! converts user to boolean
        });

        return () => unsubscribe();
    }, []);

    const handleClick = () => {
        const isMobile = window.innerWidth <= 1024; // Adjust threshold if needed
        if (isMobile) {
            setShowModal(true);
        } else {
            navigate(isLoggedIn ? "/learnifychat" : "/login");
        }
    };

    return (
        <div className="custom-scrollbar h-screen overflow-y-auto">
            {showModal && (
                <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-gray-800 rounded-lg shadow-lg w-[90%] max-w-md p-6 text-center">
                        <h2 className="text-[28px] font-semibold text-white mb-4 hyphens-auto"
                            style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                            Desktop Recommended
                        </h2>
                        <p className="text-white text-[20px] mb-6 hyphens-auto"
                            style={{ wordBreak: 'break-word', whiteSpace: 'normal', overflow: 'visible' }}>
                            It is <strong>HIGHLY</strong> recommended to use Learnify on a computer. <br></br>Trust me, it's worth the trouble of switching ;)
                        </p>

                        {/* Button Container */}
                        <div className="flex flex-col sm:flex-row gap-3 mt-4">
                            <button
                                onClick={() => setShowModal(false)}
                                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
                            >
                                Got it!
                            </button>
                            <button
                                onClick={() => navigate(isLoggedIn ? '/learnifychat' : '/login')}
                                className="flex-1 bg-gray-600 hover:bg-purple-700 text-white font-bold py-2 px-6 rounded transition-all"
                            >
                                Continue anyway
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex min-h-screen flex-col bg-black">
                <header className="sticky top-0 z-50 w-full border-b border-purple-900/20 bg-black/95 backdrop-blur">
                    <div className="flex h-16 items-center justify-between px-8 max-w-[2000px] mx-auto">
                        <div className="font-bold text-purple-500 text-xl">Learnify AI</div>
                        <button
                            className="bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded"
                            onClick={() => handleClick()}
                        >
                            {isLoggedIn ? "To Chat" : "Get Started"}
                        </button>
                    </div>
                </header>

                <main className="flex-1">
                    {/* Hero Section */}
                    <section className="min-h-[80vh] flex items-center justify-center relative py-32">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#3b0764_0%,_#1e1b4b_50%,_#000_100%)]" />

                        {/* Reduce dot background density */}
                        <div className="absolute inset-0 grid grid-cols-10 grid-rows-10 gap-4 place-items-center">
                            {[...Array(100)].map((_, i) => (
                                <div
                                    key={i}
                                    className="rounded-full bg-purple-300/20"
                                    style={{ width: "6px", height: "6px" }}
                                />
                            ))}
                        </div>

                        <div className="relative space-y-6 text-center max-w-4xl mx-auto px-6">
                            {/* Wrap h1 inside a div with overflow-visible */}
                            <div className="overflow-visible">
                                <h1 className="text-5xl font-bold tracking-tight lg:text-7xl bg-gradient-to-r from-white via-purple-200 to-white bg-clip-text text-transparent leading-[1.4] pb-4">
                                    Learnify AI
                                </h1>
                            </div>
                            <p className="mx-auto max-w-[800px] text-xl text-gray-300 leading-relaxed">
                                Transform the way you learn. No more endless textbooks or generic explanations.
                                Experience education that <strong>adapts</strong> to you, <strong>understands</strong> your pace, and <strong>speaks</strong> your language.
                            </p>
                            <button
                                className="inline-flex items-center rounded-lg bg-purple-600 hover:bg-purple-700 text-xl px-6 py-4 mt-8"
                                onClick={() => handleClick()}
                            >
                                Start Learning Now <ArrowRight className="ml-2 w-6 h-6" />
                            </button>
                        </div>
                    </section>



                    {/* AI Technology Section */}
                    <section className="py-32 relative overflow-hidden bg-black/80">
                        <div className="max-w-[2000px] mx-auto px-8">
                            <div className="max-w-6xl mx-auto space-y-12">
                                <h2 className="text-4xl lg:text-6xl font-bold text-white leading-tight text-center">
                                    Learning Shouldn't Be
                                    <span className="bg-gradient-to-r from-purple-400 to-purple-600 bg-clip-text text-transparent">
                                        {" "}
                                        Painful
                                    </span>
                                </h2>
                                <p className="text-xl text-gray-300 leading-relaxed text-center mb-16">
                                    We've all been there - staring at textbooks for hours, struggling to grasp concepts that seem to make sense to everyone else.
                                    Traditional learning methods treat everyone the same, but that's not how real learning works. Your mind is unique, and
                                    your learning experience should be too.
                                </p>
                                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-12">
                                    <div className="p-10 rounded-xl bg-purple-950/10 border border-purple-900/20 space-y-6">
                                        <h3 className="text-3xl font-semibold text-white">
                                            Your Content, Your Pace
                                        </h3>
                                        <p className="text-lg text-gray-300">
                                            Upload your own study materials: textbooks, notes, or research papers.
                                        </p>
                                    </div>
                                    <div className="p-10 rounded-xl bg-purple-950/10 border border-purple-900/20 space-y-6">
                                        <h3 className="text-3xl font-semibold text-white">
                                            Adaptive Understanding
                                        </h3>
                                        <p className="text-lg text-gray-300">
                                            Our AI adjusts explanations based on your learning pattern.
                                        </p>
                                    </div>
                                    <div className="p-10 rounded-xl bg-purple-950/10 border border-purple-900/20 space-y-6">
                                        <h3 className="text-3xl font-semibold text-white">
                                            Better than ChatGPT
                                        </h3>
                                        <p className="text-lg text-gray-300">
                                            Unlike general AI chatbots, Learnify provides personalized and structured explanations.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </section>

                    {/* Features Grid */}
                    <section className="py-12 px-6 relative overflow-hidden">
                        <div className="max-w-[1600px] mx-auto px-12 relative z-10">
                            <h2 className="text-4xl lg:text-5xl font-bold text-center mb-16 text-white">
                                Why Learnify?
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 place-items-center">
                                {[{
                                    icon: <Brain className="h-12 w-12 text-purple-400" />,
                                    title: "Adaptive Learning",
                                    description: "Understands your learning style and adjusts in real-time to explain concepts in ways that click with you."
                                }, {
                                    icon: <Upload className="h-12 w-12 text-purple-400" />,
                                    title: "Custom Content",
                                    description: "Upload your own study materials and let our AI create personalized learning paths."
                                }, {
                                    icon: <FileText className="h-12 w-12 text-purple-400" />,
                                    title: "Smart Notes",
                                    description: "Generate comprehensive study notes after each session, tailored to your learning style."
                                }, {
                                    icon: <Lightbulb className="h-12 w-12 text-purple-400" />,
                                    title: "Intuitive Explanations",
                                    description: "Complex topics broken down using analogies and examples that make sense to you."
                                }, {
                                    icon: <Target className="h-12 w-12 text-purple-400" />,
                                    title: "Progress Tracking",
                                    description: "Monitor your growth with adaptive conversations that evolve as you do."
                                }, {
                                    icon: <MessageSquare className="h-12 w-12 text-purple-400" />,
                                    title: "Natural Dialogue",
                                    description: "Have real conversations that flow naturally, just like talking to a human tutor."
                                }].map((feature, index) => (
                                    <div key={index} className="p-10 rounded-xl border border-purple-900/30 bg-black/80 backdrop-blur-sm hover:border-purple-500/50 transition-all duration-300 w-96">
                                        <div className="mb-4">{feature.icon}</div>
                                        <h3 className="text-2xl font-semibold mb-4 text-white">{feature.title}</h3>
                                        <p className="text-gray-400 text-lg leading-relaxed">{feature.description}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Learning Journey Section */}
                    <section className="py-32 bg-gradient-to-b from-black to-purple-950/10">
                        <div className="max-w-[2000px] mx-auto px-8">
                            <h2 className="text-5xl lg:text-6xl font-bold text-center mb-16 text-white">
                                Your Learning Journey
                            </h2>
                            <div className="grid md:grid-cols-3 gap-12 max-w-6xl mx-auto">
                                {[{
                                    step: "01",
                                    title: "Upload Your Content",
                                    description: "Start with your study materials - textbooks, notes, or any learning content you want to master."
                                }, {
                                    step: "02",
                                    title: "Interactive Learning",
                                    description: "Engage in natural conversations with your AI tutor that adapts to your understanding level."
                                }, {
                                    step: "03",
                                    title: "Generate Customized Notes",
                                    description: "Generate notes catered to your learning style to effortlessly learn and review content."
                                }].map((phase, index) => (
                                    <div key={index} className="relative p-10 rounded-xl bg-purple-950/20 border border-purple-900/30 flex flex-col">
                                        <div className="text-6xl font-bold text-purple-800/80 absolute top-4 right-4">
                                            {phase.step}
                                        </div>
                                        <h3 className="text-3xl font-bold text-white mb-4">
                                            {phase.title}
                                        </h3>
                                        <p className="text-gray-300 text-lg leading-relaxed">
                                            {phase.description}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Final CTA */}
                    <section className="py-32 relative overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 via-blue-600/20 to-purple-600/20 animate-gradient-x" />
                        <div className="max-w-[2000px] mx-auto px-8 relative">
                            <div className="max-w-4xl mx-auto text-center space-y-8">
                                <h2 className="text-6xl font-bold text-white">
                                    Start Your Journey Today.
                                </h2>
                                <p className="text-2xl text-gray-300">
                                    Discover a better way to learn.
                                </p>
                                <button
                                    size="lg"
                                    className="bg-purple-600 rounded-lg hover:bg-purple-700 text-xl px-8 py-4 text-2xl mt-8"
                                    onClick={() => handleClick()}
                                >
                                    Get Started Now
                                </button>
                                <p className="text-gray-400 text-lg">No credit card required</p>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-t border-purple-900/20 py-12 bg-black">
                    <div className="max-w-[2000px] mx-auto px-8 text-center">
                        <div className="flex items-center justify-center space-x-6">
                            <a href="/privacy" className="text-gray-400 hover:text-purple-500 transition-colors duration-[80ms]">Privacy Policy</a>
                            <span className="text-gray-600">|</span>
                            <a href="/terms" className="text-gray-400 hover:text-purple-500 transition-colors duration-[80ms]">Terms of Service</a>
                        </div>
                        <p className="text-gray-500 mt-4 text-sm"> {new Date().getFullYear()} Learnify AI. All rights reserved.</p>
                    </div>
                </footer>
            </div>
        </div>
    );
};

export default LandingPage;