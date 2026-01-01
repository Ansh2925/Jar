'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Footer, Card, CardHeader, CardTitle, CardContent, Button, FloatingNotesGlobal } from '../../components/ui';

const FeaturesPage: React.FC = () => {
  const features = [
    {
      icon: '🫙',
      title: 'Digital Gratitude Jar',
      description: 'Collect your grateful moments in a beautiful, interactive 3D jar that grows more radiant with each entry.',
      benefits: ['Visual progress tracking', 'Beautiful 3D animations', 'Personalized jar themes'],
    },
    {
      icon: '✨',
      title: 'Floating Notes Magic',
      description: 'Watch your gratitude entries float gracefully around your screen, creating a soothing ambient experience.',
      benefits: ['Customizable animations', 'Multiple display modes', 'Peaceful ambiance'],
    },
    {
      icon: '📱',
      title: 'Cross-Platform Sync',
      description: 'Access your gratitude journal anywhere - desktop, mobile, or tablet. Your grateful heart travels with you.',
      benefits: ['Real-time synchronization', 'Offline capability', 'Multi-device support'],
    },
    {
      icon: '🎨',
      title: 'Personalization',
      description: 'Customize your gratitude experience with themes, colors, and layouts that reflect your unique style.',
      benefits: ['Custom jar designs', 'Color schemes', 'Personal layouts'],
    },
    {
      icon: '📊',
      title: 'Mindfulness Analytics',
      description: 'Gain insights into your gratitude patterns with beautiful visualizations and progress tracking.',
      benefits: ['Mood tracking', 'Progress insights', 'Gratitude streaks'],
    },
    {
      icon: '🤝',
      title: 'Social Gratitude',
      description: 'Share your appreciation with friends and family, creating a network of positivity and connection.',
      benefits: ['Share grateful moments', 'Community features', 'Gratitude challenges'],
    },
  ];

  const comparisonData = [
    {
      feature: 'Digital Gratitude Jar',
      gratify: true,
      traditional: false,
      apps: 'Limited',
    },
    {
      feature: '3D Interactive Experience',
      gratify: true,
      traditional: false,
      apps: false,
    },
    {
      feature: 'Floating Ambient Notes',
      gratify: true,
      traditional: false,
      apps: false,
    },
    {
      feature: 'Cross-Platform Sync',
      gratify: true,
      traditional: false,
      apps: true,
    },
    {
      feature: 'Beautiful Animations',
      gratify: true,
      traditional: false,
      apps: 'Basic',
    },
    {
      feature: 'Offline Capability',
      gratify: true,
      traditional: true,
      apps: 'Limited',
    },
    {
      feature: 'Customizable Themes',
      gratify: true,
      traditional: false,
      apps: 'Basic',
    },
    {
      feature: 'Analytics & Insights',
      gratify: true,
      traditional: false,
      apps: true,
    },
  ];

  const renderFeatureValue = (value: boolean | string) => {
    if (value === true) return <span className="text-green-600 font-semibold">✓</span>;
    if (value === false) return <span className="text-red-400 font-semibold">✗</span>;
    return <span className="text-orange-600 font-medium">{value}</span>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-beige-50 via-white to-yellow-50">
      <FloatingNotesGlobal />
      
      {/* Hero Section */}
      <section className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Transform Your Life with
              <span className="block text-orange-500">Gratitude Magic</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Discover the revolutionary way to practice gratitude with our interactive 3D jar, 
              floating notes, and personalized gratitude journey that adapts to your lifestyle.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg">
                Start Your Journey 🚀
              </Button>
              <Button variant="outline" size="lg">
                Watch Demo ▶️
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Powerful Features for Mindful Living
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Every feature is designed to deepen your gratitude practice and make mindfulness 
              a natural part of your daily routine.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="h-full hover:shadow-xl transition-all duration-300 group">
                  <CardHeader>
                    <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300">
                      {feature.icon}
                    </div>
                    <CardTitle>{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 mb-6">{feature.description}</p>
                    <ul className="space-y-2">
                      {feature.benefits.map((benefit, i) => (
                        <li key={i} className="flex items-center text-sm text-gray-500">
                          <span className="text-orange-500 mr-2">✓</span>
                          {benefit}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gradient-to-r from-beige-100 to-yellow-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How Gratify Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Simple, intuitive, and designed for lasting habit formation.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: '1',
                title: 'Write Your Gratitude',
                description: 'Capture moments of appreciation with our intuitive note composer.',
                icon: '✍️',
              },
              {
                step: '2',
                title: 'Watch It Float',
                description: 'See your gratitude note gracefully float into your personal jar.',
                icon: '✨',
              },
              {
                step: '3',
                title: 'Grow Your Practice',
                description: 'Watch your jar fill up and your mindfulness practice flourish.',
                icon: '🌱',
              },
            ].map((step, index) => (
              <motion.div
                key={step.step}
                className="text-center"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <div className="relative mb-6">
                  <div className="w-16 h-16 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold text-xl mx-auto">
                    {step.step}
                  </div>
                  <div className="text-4xl mt-4">{step.icon}</div>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison Table */}
      <section className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose Gratify?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              See how Gratify compares to traditional journaling and other gratitude apps.
            </p>
          </motion.div>

          <motion.div
            className="overflow-hidden rounded-2xl shadow-xl"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <table className="w-full bg-white">
              <thead className="bg-orange-500 text-white">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Feature</th>
                  <th className="px-6 py-4 text-center font-semibold">Gratify</th>
                  <th className="px-6 py-4 text-center font-semibold">Traditional Journal</th>
                  <th className="px-6 py-4 text-center font-semibold">Other Apps</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-200">
                {comparisonData.map((row, index) => (
                  <motion.tr
                    key={row.feature}
                    className="hover:bg-beige-50 transition-colors duration-200"
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    viewport={{ once: true }}
                  >
                    <td className="px-6 py-4 font-medium text-gray-900">{row.feature}</td>
                    <td className="px-6 py-4 text-center">{renderFeatureValue(row.gratify)}</td>
                    <td className="px-6 py-4 text-center">{renderFeatureValue(row.traditional)}</td>
                    <td className="px-6 py-4 text-center">{renderFeatureValue(row.apps)}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-orange-500 to-orange-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
              Ready to Transform Your Mindset?
            </h2>
            <p className="text-xl text-orange-100 mb-8 max-w-2xl mx-auto">
              Join thousands of grateful hearts who have discovered the power of 
              interactive gratitude journaling with Gratify.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="xl" 
                className="bg-white text-orange-600 hover:bg-beige-50 shadow-lg"
              >
                Start Free Trial 🎉
              </Button>
              <Button 
                variant="outline" 
                size="xl"
                className="border-white text-white hover:bg-white hover:text-orange-600"
              >
                View Pricing 💎
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FeaturesPage;
