import React from 'react';

const TestComponent = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-green-600 mb-8">
          🌱 Crop Smart India - Test
        </h1>
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            App is Working! 🎉
          </h2>
          <p className="text-gray-600">
            If you can see this, the basic React app is working correctly.
            The issue was likely with the complex components.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TestComponent;
