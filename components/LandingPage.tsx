import React from 'react';

interface LandingPageProps {
    onStart: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onStart }) => {
    return (
        <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center text-white p-4">
            <div className="text-center space-y-6 max-w-2xl">
                <h1 className="text-5xl md:text-7xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-500">
                    MindFuX
                </h1>
                <p className="text-lg md:text-xl text-gray-300">
                    Visually organize your thoughts, ideas, and projects. Create stunning, interactive mind maps with ease and bring your concepts to life.
                </p>
                <button
                    onClick={onStart}
                    className="mt-8 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-lg font-semibold transition-transform transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
                >
                    Start Mapping
                </button>
            </div>
            <div className="absolute bottom-4 text-gray-500 text-sm">
                <p>&copy; {new Date().getFullYear()} MindFuX. All rights reserved.</p>
            </div>
        </div>
    );
};